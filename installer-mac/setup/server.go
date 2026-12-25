package main

import (
	_ "embed"
	"fmt"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"time"

	"github.com/ElodineOfficial/GobboNet/installer-mac/page"
)

//go:embed wizard.html
var wizardHTML []byte

const minPassword = 8

// server is the worker: the page, and what its buttons do.
type server struct {
	dir     string
	payload payloadInfo
	say     func(string)
	done    chan struct{}
	once    sync.Once
	job     page.Job

	mu     sync.Mutex
	folder string
}

func newServer(say func(string)) (*server, error) {
	s := &server{dir: payloadDir(), say: say, done: make(chan struct{}), folder: "/Applications"}
	var err error
	s.payload, err = readPayload(s.dir)
	return s, err
}

func (s *server) finish() { s.once.Do(func() { close(s.done) }) }

func (s *server) serve() (url string, err error) {
	return page.Serve(wizardHTML, page.API{
		"state": s.apiState, "ready": s.apiReady, "folder": s.apiFolder, "browse": s.apiBrowse, "port": s.apiPort,
		"install": s.apiInstall, "progress": s.job.Progress, "finish": s.apiFinish, "cancel": s.apiCancel,
	})
}

func (s *server) places() []string { return []string{s.folder, "/Applications", homeApplications()} }

func (s *server) apiState(map[string]any) (any, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	ex := findExisting(s.places()...)
	if ex != nil && s.job.State() == "" {
		s.folder = ex.Folder
	} else if s.folder == "/Applications" && writable(s.folder) != nil {
		s.folder = homeApplications() // not an administrator
	}
	return map[string]any{
		"version": s.payload.Version, "arch": macArch(), "existing": ex, "folder": s.folder, "home_folder": homeApplications(),
		"needs": s.payload.Bytes[macArch()], "free": freeBytes(s.folder), "min_password": minPassword, "min_port": 1024, "max_port": 49151,
	}, nil
}

func (s *server) apiReady(map[string]any) (any, error) { s.say("READY"); return page.OK, nil }

func (s *server) setFolder(f string) (any, error) {
	if !filepath.IsAbs(f) {
		return nil, fmt.Errorf("Choose a folder.")
	}
	if err := writable(f); err != nil {
		return nil, fmt.Errorf("This account cannot install there. Choose \"Just me\" instead.")
	}
	s.mu.Lock()
	s.folder = filepath.Clean(f)
	s.mu.Unlock()
	return map[string]any{"folder": s.folder, "free": freeBytes(s.folder)}, nil
}

func (s *server) apiFolder(in map[string]any) (any, error) {
	f, _ := in["folder"].(string)
	return s.setFolder(f)
}

func (s *server) apiBrowse(map[string]any) (any, error) {
	if runtime.GOOS != "darwin" {
		return nil, fmt.Errorf("Browse needs a Mac.")
	}
	out, err := exec.Command("/usr/bin/osascript", "-e", `activate`,
		"-e", `POSIX path of (choose folder with prompt "Where should GobboNet go?" default location (path to applications folder))`).Output()
	if err != nil {
		return page.OK, nil // cancelled
	}
	return s.setFolder(strings.TrimSpace(string(out)))
}

func (s *server) apiPort(in map[string]any) (any, error) {
	p, _ := in["port"].(float64)
	ours := 0
	if ex := findExisting(s.places()...); ex != nil {
		ours = ex.Port
	}
	if err := checkPort(int(p), ours); err != nil {
		return nil, err
	}
	return page.OK, nil
}

func (s *server) apiInstall(in map[string]any) (any, error) {
	pw, _ := in["password"].(string)
	port, _ := in["port"].(float64)
	if pw != "" && len([]rune(pw)) < minPassword {
		return nil, fmt.Errorf("Use at least %d characters.", minPassword)
	}
	s.mu.Lock()
	folder := s.folder
	s.mu.Unlock()
	job := install{folder: folder, password: pw, port: int(port), log: s.job.Log, step: s.job.Step}
	s.say("BUSY")
	s.job.Start(func() error { return job.do(s.dir, s.payload) }, func() { s.say("IDLE") })
	return page.OK, nil
}

func (s *server) apiFinish(in map[string]any) (any, error) {
	launch, _ := in["launch"].(bool)
	phones, _ := in["phones"].(bool)
	if phones {
		if err := allowPhones(s.folder); err != nil {
			return nil, err
		}
	}
	if launch && runtime.GOOS == "darwin" {
		if err := exec.Command("/usr/bin/open", filepath.Join(s.folder, appName)).Run(); err != nil {
			return nil, fmt.Errorf("GobboNet is installed, but macOS did not open it. Open it from %s.", s.folder)
		}
	}
	return s.apiCancel(nil)
}

func (s *server) apiCancel(map[string]any) (any, error) {
	time.AfterFunc(200*time.Millisecond, func() { s.say("QUIT"); s.finish() }) // after the answer
	return page.OK, nil
}
