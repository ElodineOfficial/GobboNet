package server

// `gobbonet stop` and `gobbonet restart` (control.go, 1.8.5).

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/auth"
)

func TestControlStopsAndRestartsOnlyWithTheToken(t *testing.T) {
	srv, _ := newTestServer(t)
	// The password is on: the command line has no session, the token is enough.
	secret, err := auth.NewSecret("correct horse battery")
	if err != nil {
		t.Fatal(err)
	}
	srv.cfg.RequireAuth = true
	srv.secret = secret

	var stops, restarts atomic.Int32
	const token = "0123456789abcdef0123456789abcdef"
	do := func(method, path string, mod func(*http.Request)) int {
		req := httptest.NewRequest(method, path, nil)
		req.Host = "127.0.0.1:9066"
		req.RemoteAddr = "127.0.0.1:50000"
		req.Header.Set(ControlHeader, token)
		if mod != nil {
			mod(req)
		}
		rec := httptest.NewRecorder()
		srv.ServeHTTP(rec, req)
		return rec.Code
	}

	if c := do("POST", "/control/stop", nil); c != http.StatusNotFound {
		t.Errorf("before SetControl the route is off: %d", c)
	}
	srv.SetControl(token, func() { stops.Add(1) }, func() { restarts.Add(1) })

	refused := map[string]func(*http.Request){
		"no token":       func(r *http.Request) { r.Header.Del(ControlHeader) },
		"a wrong token":  func(r *http.Request) { r.Header.Set(ControlHeader, "0123456789abcdef0123456789abcdeX") },
		"a short token":  func(r *http.Request) { r.Header.Set(ControlHeader, "0123") },
		"another device": func(r *http.Request) { r.RemoteAddr = "192.168.1.20:50000"; r.Host = "192.168.1.5:9066" },
		"a web page":     func(r *http.Request) { r.Header.Set("Origin", "http://127.0.0.1:9066") },
		"a proxy":        func(r *http.Request) { r.Header.Set("X-Forwarded-For", "203.0.113.9") },
	}
	for what, mod := range refused {
		if c := do("POST", "/control/stop", mod); c != http.StatusNotFound {
			t.Errorf("%s: %d, want 404", what, c)
		}
	}
	if c := do("GET", "/control/stop", nil); c != http.StatusNotFound {
		t.Errorf("GET: %d", c)
	}
	time.Sleep(300 * time.Millisecond)
	if stops.Load() != 0 || restarts.Load() != 0 {
		t.Fatalf("a refused request acted: %d stops, %d restarts", stops.Load(), restarts.Load())
	}

	if c := do("POST", "/control/restart", nil); c != http.StatusAccepted {
		t.Fatalf("restart with the token: %d", c)
	}
	if c := do("POST", "/control/stop", nil); c != http.StatusAccepted {
		t.Fatalf("stop with the token: %d", c)
	}
	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) && (stops.Load() != 1 || restarts.Load() != 1) {
		time.Sleep(20 * time.Millisecond)
	}
	if stops.Load() != 1 || restarts.Load() != 1 {
		t.Errorf("each acted once, after answering: %d stops, %d restarts", stops.Load(), restarts.Load())
	}

	srv.SetControl("", nil, nil)
	if c := do("POST", "/control/stop", nil); c != http.StatusNotFound {
		t.Errorf("switched off again: %d", c)
	}
}

func TestRestartFromConfigOnlyOnThisPC(t *testing.T) {
	srv, _ := newTestServer(t)
	var restarts atomic.Int32
	req := func(method string, mod func(*cfReq)) *httptest.ResponseRecorder {
		c := cfReq{method: method, path: "/restart", remote: local, origin: searchOrigin}
		if mod != nil {
			mod(&c)
		}
		return c.do(srv)
	}
	if w := req("POST", nil); w.Code != http.StatusConflict {
		t.Errorf("no way to restart yet: %d %s", w.Code, w.Body)
	}
	srv.SetControl("", nil, func() { restarts.Add(1) })
	if w := req("GET", nil); w.Code != 200 || !strings.Contains(w.Body.String(), `"can_restart":true`) || !strings.Contains(w.Body.String(), `"on_this_pc":true`) {
		t.Errorf("GET on this PC: %d %s", w.Code, w.Body)
	}
	if w := req("GET", comfyFromPhone); !strings.Contains(w.Body.String(), `"on_this_pc":false`) {
		t.Errorf("GET from a phone: %s", w.Body)
	}
	if w := req("POST", comfyFromPhone); w.Code != http.StatusForbidden {
		t.Errorf("a phone restarted it: %d", w.Code)
	}
	if w := req("POST", func(c *cfReq) { c.origin = "http://evil.example" }); w.Code != http.StatusForbidden {
		t.Errorf("another website restarted it: %d", w.Code)
	}
	time.Sleep(400 * time.Millisecond)
	if restarts.Load() != 0 {
		t.Fatal("a refused request restarted it")
	}
	w := req("POST", nil)
	if w.Code != http.StatusAccepted || !strings.Contains(w.Body.String(), `"started":`) {
		t.Fatalf("POST on this PC: %d %s", w.Code, w.Body)
	}
	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) && restarts.Load() == 0 {
		time.Sleep(20 * time.Millisecond)
	}
	if restarts.Load() != 1 {
		t.Errorf("restarted %d times", restarts.Load())
	}
	h := cfReq{method: "GET", path: "/health-fileserver", remote: local, origin: searchOrigin}
	if w := h.do(srv); !strings.Contains(w.Body.String(), `"started":`) {
		t.Errorf("health does not say when it started: %s", w.Body)
	}
}
