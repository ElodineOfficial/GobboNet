package server

// Stopping and restarting a running GobboNet from the command line
// (`gobbonet stop`, `gobbonet restart`, 1.8.5).
//
// The running server writes a control file (cmd/gobbonet/control.go) that
// only its own user can read, holding a random token. POST /control/stop or
// /control/restart with that token in X-GobboNet-Control, from this PC,
// stops it the way Ctrl+C does, or restarts it the way RESTART NOW does.
// Nothing else can: a web page cannot read the file, another device is not
// this PC, and a request without the token is answered as if the route did
// not exist.

import (
	"crypto/subtle"
	"net/http"
	"os"
	"sync"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/httpx"
)

// ControlHeader carries the control file's token.
const ControlHeader = "X-GobboNet-Control"

type control struct {
	mu      sync.Mutex
	token   string
	stop    func()
	restart func()
}

// SetControl gives the server the token from the control file and what stop
// and restart do. An empty token switches the command-line routes off;
// CONFIG's RESTART still uses restart.
func (s *Server) SetControl(token string, stop, restart func()) {
	s.ctl.mu.Lock()
	s.ctl.token, s.ctl.stop, s.ctl.restart = token, stop, restart
	s.ctl.mu.Unlock()
}

// processStarted is when this program started; /health-fileserver says it.
var processStarted = time.Now()

// POST /restart: CONFIG > Basics > RESTART (1.8.5). The same restart as
// `gobbonet restart`, from GobboNet's own page on the PC it runs on, signed in
// like any other setting. Another device sees the button and is told to use
// the PC, as RESTART NOW does.
func (s *Server) handleRestart(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet || r.Method == http.MethodHead {
		// What the button shows before it is pressed.
		s.ctl.mu.Lock()
		can := s.ctl.restart != nil
		s.ctl.mu.Unlock()
		httpx.WriteJSON(w, r, http.StatusOK, map[string]any{"can_restart": can, "on_this_pc": fromThisPC(r)})
		return
	}
	if r.Method != http.MethodPost {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "GET or POST only")
		return
	}
	if !sameOriginStrict(r, true) {
		httpx.Error(w, r, http.StatusForbidden, "GobboNet can only be restarted from its own page, not from another website.")
		return
	}
	if !fromThisPC(r) {
		httpx.Error(w, r, http.StatusForbidden, "GobboNet can only be restarted from the PC it runs on (at http://localhost).")
		return
	}
	s.ctl.mu.Lock()
	restart := s.ctl.restart
	s.ctl.mu.Unlock()
	if restart == nil {
		httpx.Error(w, r, http.StatusConflict, "This GobboNet cannot restart itself. Close it and start it again.")
		return
	}
	httpx.WriteJSON(w, r, http.StatusAccepted, map[string]any{"restarting": true, "started": processStarted.UnixMilli()})
	if f, ok := w.(http.Flusher); ok {
		f.Flush()
	}
	go func() {
		time.Sleep(300 * time.Millisecond)
		restart()
	}()
}

// handleControl answers /control/stop and /control/restart. It runs before
// the sign-in gate, because the command line has no session: the token is
// what it shows instead.
func (s *Server) handleControl(w http.ResponseWriter, r *http.Request, path string) {
	s.ctl.mu.Lock()
	token, stop, restart := s.ctl.token, s.ctl.stop, s.ctl.restart
	s.ctl.mu.Unlock()
	got := r.Header.Get(ControlHeader)
	// A browser always sends Origin on a POST; the command line never does.
	if token == "" || r.Method != http.MethodPost || !fromThisPC(r) || r.Header.Get("Origin") != "" ||
		len(got) != len(token) || subtle.ConstantTimeCompare([]byte(got), []byte(token)) != 1 {
		httpx.Error(w, r, http.StatusNotFound, "not found")
		return
	}
	var act func()
	what := ""
	switch path {
	case "/control/stop":
		act, what = stop, "stopping"
	case "/control/restart":
		act, what = restart, "restarting"
	}
	if act == nil {
		httpx.Error(w, r, http.StatusNotFound, "not found")
		return
	}
	httpx.WriteJSON(w, r, http.StatusAccepted, map[string]any{"ok": true, "pid": os.Getpid(), "action": what})
	if f, ok := w.(http.Flusher); ok {
		f.Flush()
	}
	// After the answer has left: stopping ends this process.
	go func() {
		time.Sleep(150 * time.Millisecond)
		act()
	}()
}
