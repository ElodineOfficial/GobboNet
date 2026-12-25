// Package page serves a window's page to that window: the Installer's, and
// GobboNet.app's uninstaller. Both look like the Windows installer (look.css).
package page

import (
	"crypto/rand"
	"embed"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"path"
	"strings"
	"sync"
)

//go:embed look.css page.js goblin.svg dots-side.svg dots-head.svg
var files embed.FS

// Size is what the pages are drawn for: the Windows installer's window, 497 by
// 361, made 1.4 times bigger.
const Width, Height = 696, 505

// API is what the page's buttons do. An error is shown to the user.
type API map[string]func(in map[string]any) (any, error)

// OK is an answer with nothing to say.
var OK = map[string]bool{"ok": true}

// Serve serves the page on this Mac only, at an address nobody else knows.
func Serve(html []byte, api API) (url string, err error) {
	secret := make([]byte, 16)
	if _, err := rand.Read(secret); err != nil {
		return "", err
	}
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		return "", err
	}
	host, base := l.Addr().String(), "/"+hex.EncodeToString(secret)+"/"
	go func() {
		_ = http.Serve(l, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			name, found := strings.CutPrefix(r.URL.Path, base)
			if !found || r.Host != host { // a page elsewhere, by way of DNS
				http.NotFound(w, r)
				return
			}
			w.Header().Set("Cache-Control", "no-store")
			if call, is := strings.CutPrefix(name, "api/"); is {
				answer(w, r, api[call])
				return
			}
			body := html
			if name != "" {
				var err error
				if body, err = files.ReadFile(name); err != nil {
					http.NotFound(w, r)
					return
				}
			}
			w.Header().Set("Content-Type", map[string]string{"": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
				".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml"}[path.Ext(name)])
			_, _ = w.Write(body)
		}))
	}()
	return "http://" + host + base, nil
}

func answer(w http.ResponseWriter, r *http.Request, call func(map[string]any) (any, error)) {
	w.Header().Set("Content-Type", "application/json")
	var in map[string]any
	var out any
	err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<16)).Decode(&in)
	if r.Method != http.MethodPost || err != nil || call == nil {
		err = fmt.Errorf("unexpected request")
	} else {
		out, err = call(in)
	}
	if err != nil {
		w.WriteHeader(http.StatusBadRequest)
		out = map[string]string{"error": err.Error()}
	}
	_ = json.NewEncoder(w).Encode(out)
}

// Job is something long the page follows with api/progress.
type Job struct {
	mu       sync.Mutex
	lines    []string
	progress float64
	state    string // "", "running", "done", "failed"
	failure  string
}

func (j *Job) Log(l string)   { j.mu.Lock(); j.lines = append(j.lines, l); j.mu.Unlock() }
func (j *Job) Step(d float64) { j.mu.Lock(); j.progress = d; j.mu.Unlock() }
func (j *Job) State() string  { j.mu.Lock(); defer j.mu.Unlock(); return j.state }

// Start runs do unless it is already running, and then calls after.
func (j *Job) Start(do func() error, after func()) (started bool) {
	j.mu.Lock()
	defer j.mu.Unlock()
	if j.state == "running" {
		return false
	}
	j.state, j.failure, j.lines, j.progress = "running", "", nil, 0
	go func() {
		err := do()
		j.mu.Lock()
		j.state = "done"
		if err != nil {
			j.state, j.failure = "failed", err.Error()
			j.lines = append(j.lines, "Stopped: "+err.Error())
		}
		j.mu.Unlock()
		after()
	}()
	return true
}

// Progress is api/progress.
func (j *Job) Progress(in map[string]any) (any, error) {
	from, _ := in["from"].(float64)
	j.mu.Lock()
	defer j.mu.Unlock()
	n := max(0, min(int(from), len(j.lines)))
	lines := append([]string{}, j.lines[n:]...) // never null, and still ours after the lock
	return map[string]any{"lines": lines, "next": len(j.lines), "progress": j.progress, "state": j.state, "error": j.failure}, nil
}
