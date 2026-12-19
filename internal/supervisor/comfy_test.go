//go:build !windows

package supervisor

import (
	"context"
	"fmt"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"testing"
	"time"
)

// 1.8.4: GobboNet runs the ComfyUI it set up. ComfyUI here is this test
// binary: it records its arguments, can fail as ComfyUI does when a node
// will not load, and otherwise answers /system_stats on --port as ComfyUI
// does.
func TestComfyStandInHelper(t *testing.T) {
	if os.Getenv("GOBBONET_COMFY_HELPER") != "1" {
		return
	}
	args := os.Args[1:]
	for i, a := range args {
		if a == "--" {
			args = args[i+1:]
			break
		}
	}
	if path := os.Getenv("GOBBONET_COMFY_ARGS"); path != "" {
		f, _ := os.OpenFile(path, os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0o600)
		fmt.Fprintln(f, strings.Join(args, " "))
		f.Close()
	}
	if path := os.Getenv("GOBBONET_COMFY_FAIL"); path != "" {
		if _, err := os.Stat(path); err == nil {
			fmt.Fprintln(os.Stderr, "Traceback (most recent call last):")
			fmt.Fprintln(os.Stderr, "RuntimeError: Found no NVIDIA driver on your system.")
			os.Exit(1)
		}
	}
	port := ""
	for i, a := range args {
		if a == "--port" && i+1 < len(args) {
			port = args[i+1]
		}
	}
	fmt.Println("Starting server")
	http.HandleFunc("/system_stats", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte(`{"system":{"comfyui_version":"0.48.2"},"devices":[]}`))
	})
	if err := http.ListenAndServe("127.0.0.1:"+port, nil); err != nil {
		os.Exit(2)
	}
	os.Exit(0)
}

type comfyRig struct {
	r     *ComfyRunner
	dir   string
	args  string
	fail  string
	port  int
	opts  ComfyOptions
	built bool
}

func newComfyRig(t *testing.T, idle time.Duration) *comfyRig {
	t.Helper()
	t.Setenv("GOBBONET_COMFY_HELPER", "1")
	dir := t.TempDir()
	rig := &comfyRig{dir: dir, args: filepath.Join(dir, "args"), fail: filepath.Join(dir, "fail"), port: freePort(t)}
	t.Setenv("GOBBONET_COMFY_ARGS", rig.args)
	t.Setenv("GOBBONET_COMFY_FAIL", rig.fail)
	exe, err := os.Executable()
	if err != nil {
		t.Fatal(err)
	}
	python := filepath.Join(dir, "python")
	if err := os.WriteFile(python, []byte(fmt.Sprintf("#!/bin/sh\nexec %q -test.run=^TestComfyStandInHelper$ -- \"$@\"\n", exe)), 0o700); err != nil {
		t.Fatal(err)
	}
	app := filepath.Join(dir, "app")
	os.MkdirAll(app, 0o755)
	rig.opts = ComfyOptions{
		Python: python, AppDir: app, BaseDir: filepath.Join(dir, "base"),
		Env: os.Environ(), Port: rig.port, Manager: true, IdleAfter: idle,
		LogFile: filepath.Join(dir, "comfyui.log"), LoadTimeout: 10 * time.Second, IdlePoll: 50 * time.Millisecond,
	}
	rig.r, err = NewComfyRunner(rig.opts)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(rig.r.Shutdown)
	return rig
}

func (rig *comfyRig) answers(port int) bool {
	resp, err := http.Get("http://127.0.0.1:" + strconv.Itoa(port) + "/system_stats")
	if err != nil {
		return false
	}
	resp.Body.Close()
	return resp.StatusCode == http.StatusOK
}

func (rig *comfyRig) starts() int {
	b, _ := os.ReadFile(rig.args)
	return strings.Count(string(b), "\n")
}

func (rig *comfyRig) waitState(t *testing.T, want string, within time.Duration) ComfyStatus {
	t.Helper()
	deadline := time.Now().Add(within)
	for time.Now().Before(deadline) {
		if st := rig.r.Status(); st.State == want {
			return st
		}
		time.Sleep(10 * time.Millisecond)
	}
	t.Fatalf("waited %s for %q; status %+v", within, want, rig.r.Status())
	return ComfyStatus{}
}

func TestComfyArgs(t *testing.T) {
	got := strings.Join(ComfyArgs("/c/app", "/c/base", "127.0.0.1", "8189", true, true), " ")
	want := "-s /c/app/main.py --listen 127.0.0.1 --port 8189 --disable-auto-launch --base-directory /c/base --cpu --enable-manager"
	if got != want {
		t.Fatalf("ComfyArgs = %q\nwant      %q", got, want)
	}
	if got := strings.Join(ComfyArgs("/c/app", "", "127.0.0.1", "8189", false, false), " "); strings.Contains(got, "--cpu") || strings.Contains(got, "--enable-manager") || strings.Contains(got, "--base-directory") {
		t.Fatalf("only what is asked for: %q", got)
	}
}

func TestComfyRunnerStartsOnlyWhenNeeded(t *testing.T) {
	rig := newComfyRig(t, 0)
	time.Sleep(100 * time.Millisecond)
	if rig.starts() != 0 || rig.r.Status().State != ComfyOff {
		t.Fatal("ComfyUI started before anything needed it")
	}
	// Three requests at once share one start.
	errs := make(chan error, 3)
	for i := 0; i < 3; i++ {
		go func() { errs <- rig.r.Ensure(context.Background()) }()
	}
	for i := 0; i < 3; i++ {
		if err := <-errs; err != nil {
			t.Fatal(err)
		}
	}
	if n := rig.starts(); n != 1 {
		t.Fatalf("%d starts for three requests at once", n)
	}
	st := rig.r.Status()
	if st.State != ComfyRunning || st.URL != "http://127.0.0.1:"+strconv.Itoa(rig.port) || !rig.answers(rig.port) {
		t.Fatalf("after Ensure: %+v", st)
	}
	b, _ := os.ReadFile(rig.args)
	if !strings.Contains(string(b), "--port "+strconv.Itoa(rig.port)) || !strings.Contains(string(b), "--enable-manager") || !strings.Contains(string(b), "--disable-auto-launch") {
		t.Fatalf("ComfyUI was started with %q", b)
	}
	if log, _ := os.ReadFile(rig.opts.LogFile); !strings.Contains(string(log), "Starting server") {
		t.Errorf("comfyui.log lacks ComfyUI's output: %q", log)
	}
	// Running already: no second start.
	if err := rig.r.Ensure(context.Background()); err != nil || rig.starts() != 1 {
		t.Fatalf("Ensure while running started it again: %v, %d starts", err, rig.starts())
	}

	// STOP: off, the port is free, and the next picture starts it again.
	if err := rig.r.Stop(); err != nil {
		t.Fatal(err)
	}
	if st := rig.r.Status(); st.State != ComfyOff || rig.answers(rig.port) || rig.r.Running() {
		t.Fatalf("after Stop: %+v, answers=%v", st, rig.answers(rig.port))
	}
	if err := rig.r.Ensure(context.Background()); err != nil || rig.starts() != 2 {
		t.Fatalf("after Stop, Ensure: %v, %d starts", err, rig.starts())
	}
}

func TestComfyRunnerStandsDown(t *testing.T) {
	rig := newComfyRig(t, 300*time.Millisecond)
	if st := rig.r.Status(); st.IdleMinutes != 0 {
		t.Fatalf("idle minutes for 300ms: %d", st.IdleMinutes)
	}
	if err := rig.r.Ensure(context.Background()); err != nil {
		t.Fatal(err)
	}
	// Pictures keep it up.
	for i := 0; i < 6; i++ {
		time.Sleep(100 * time.Millisecond)
		rig.r.Touch()
	}
	if rig.r.Status().State != ComfyRunning {
		t.Fatal("it stood down while pictures were being made")
	}
	// Unused, it stands down by itself and frees the port.
	st := rig.waitState(t, ComfyStandby, 5*time.Second)
	if !strings.Contains(st.Detail, "starts again") || rig.answers(rig.port) {
		t.Fatalf("stood down: %+v answers=%v", st, rig.answers(rig.port))
	}
	if err := rig.r.Ensure(context.Background()); err != nil || rig.starts() != 2 {
		t.Fatalf("after standing down, the next picture: %v, %d starts", err, rig.starts())
	}
	// The chat model's stand-down takes it down too.
	rig.r.StandDown()
	if rig.r.Status().State != ComfyStandby || rig.answers(rig.port) {
		t.Fatal("StandDown left it running")
	}
	// And a stand-down while it is off does nothing.
	rig.r.Stop()
	rig.r.StandDown()
	if rig.r.Status().State != ComfyOff {
		t.Fatalf("StandDown of a stopped ComfyUI: %+v", rig.r.Status())
	}
}

func TestComfyRunnerStaysUpForAPicture(t *testing.T) {
	rig := newComfyRig(t, 200*time.Millisecond)
	if err := rig.r.Ensure(context.Background()); err != nil {
		t.Fatal(err)
	}
	release := rig.r.Hold()
	// Neither the chat model's stand-down nor the idle clock stops it while
	// a picture is being made.
	rig.r.StandDown()
	time.Sleep(700 * time.Millisecond)
	if rig.r.Status().State != ComfyRunning || !rig.answers(rig.port) {
		t.Fatalf("stood down during a picture: %+v", rig.r.Status())
	}
	release()
	release() // twice is once
	rig.waitState(t, ComfyStandby, 5*time.Second)
	// STOP still stops it, picture or not.
	if err := rig.r.Ensure(context.Background()); err != nil {
		t.Fatal(err)
	}
	release = rig.r.Hold()
	defer release()
	rig.r.Stop()
	if rig.r.Status().State != ComfyOff || rig.answers(rig.port) {
		t.Fatalf("STOP during a picture: %+v", rig.r.Status())
	}
}

func TestComfyRunnerReportsAFailedStart(t *testing.T) {
	rig := newComfyRig(t, 0)
	os.WriteFile(rig.fail, nil, 0o600)
	err := rig.r.Ensure(context.Background())
	if err == nil || !strings.Contains(err.Error(), "Found no NVIDIA driver") {
		t.Fatalf("a failed start says why: %v", err)
	}
	if st := rig.r.Status(); st.State != ComfyFailed || !strings.Contains(st.Detail, "NVIDIA driver") {
		t.Fatalf("status: %+v", st)
	}
	time.Sleep(200 * time.Millisecond)
	if rig.starts() != 1 {
		t.Fatalf("a failed start was retried by itself: %d starts", rig.starts())
	}
	// The next picture tries again, and works once the cause is gone.
	os.Remove(rig.fail)
	if err := rig.r.Ensure(context.Background()); err != nil {
		t.Fatalf("after the cause was fixed: %v", err)
	}
}

func TestComfyRunnerNoticesACrash(t *testing.T) {
	rig := newComfyRig(t, 0)
	if err := rig.r.Ensure(context.Background()); err != nil {
		t.Fatal(err)
	}
	rig.r.mu.Lock()
	proc := rig.r.cmd.Process
	rig.r.mu.Unlock()
	proc.Kill()
	st := rig.waitState(t, ComfyFailed, 5*time.Second)
	if !strings.Contains(st.Detail, "stopped unexpectedly") || !strings.Contains(st.Detail, "starts again when a picture is asked for") {
		t.Fatalf("a crash: %+v", st)
	}
	if err := rig.r.Ensure(context.Background()); err != nil || rig.starts() != 2 {
		t.Fatalf("after a crash, the next picture: %v, %d starts", err, rig.starts())
	}
}

func TestComfyRunnerUsesAComfyUIAlreadyThere(t *testing.T) {
	rig := newComfyRig(t, 0)
	// A ComfyUI GobboNet did not start, on the port.
	ln, err := net.Listen("tcp", "127.0.0.1:"+strconv.Itoa(rig.port))
	if err != nil {
		t.Fatal(err)
	}
	srv := &http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte(`{"system":{"os":"posix"}}`))
	})}
	go srv.Serve(ln)
	defer srv.Close()
	if err := rig.r.Ensure(context.Background()); err != nil {
		t.Fatal(err)
	}
	if st := rig.r.Status(); st.State != ComfyExternal || rig.starts() != 0 {
		t.Fatalf("a ComfyUI already there: %+v, %d starts", st, rig.starts())
	}
	// It is not GobboNet's to stand down.
	rig.r.StandDown()
	if rig.r.Status().State != ComfyExternal {
		t.Fatal("a ComfyUI GobboNet did not start was stood down")
	}
}

func TestComfyRunnerMovesPastAPortInUse(t *testing.T) {
	rig := newComfyRig(t, 0)
	// Something that is not ComfyUI holds the port.
	ln, err := net.Listen("tcp", "127.0.0.1:"+strconv.Itoa(rig.port))
	if err != nil {
		t.Fatal(err)
	}
	srv := &http.Server{Handler: http.NotFoundHandler()}
	go srv.Serve(ln)
	defer srv.Close()
	if err := rig.r.Ensure(context.Background()); err != nil {
		t.Fatal(err)
	}
	st := rig.r.Status()
	if st.State != ComfyRunning || st.URL == "http://127.0.0.1:"+strconv.Itoa(rig.port) {
		t.Fatalf("with its port taken: %+v", st)
	}
}

func TestComfyRunnerStopOvertakesAStart(t *testing.T) {
	rig := newComfyRig(t, 0)
	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()
	done := make(chan error, 1)
	go func() { done <- rig.r.Ensure(ctx) }()
	rig.waitState(t, ComfyStarting, 5*time.Second)
	if err := rig.r.Stop(); err != nil {
		t.Fatal(err)
	}
	select {
	case err := <-done:
		if err == nil && rig.r.Status().State == ComfyRunning {
			t.Fatal("the start won over the stop")
		}
	case <-time.After(10 * time.Second):
		t.Fatal("Stop waited for the start to finish")
	}
	if st := rig.r.Status(); st.State != ComfyOff {
		t.Fatalf("after a stop during a start: %+v", st)
	}
}

func TestComfyRunnerWithoutPython(t *testing.T) {
	if _, err := NewComfyRunner(ComfyOptions{}); err == nil {
		t.Fatal("a runner with nothing set up")
	}
	r, _ := NewComfyRunner(ComfyOptions{Python: "/nowhere/python", AppDir: t.TempDir(), Port: freePort(t)})
	defer r.Shutdown()
	err := r.Ensure(context.Background())
	if err == nil || !strings.Contains(err.Error(), "SET UP AGAIN") {
		t.Fatalf("a missing Python says what to press: %v", err)
	}
}
