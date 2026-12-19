package supervisor

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"
)

// ComfyRunner runs the ComfyUI that GobboNet set up itself (1.8.4).
//
// It is the third managed child, beside llama-server and the embedding
// server, and uses the same process group, Windows job and port checks
// (managed.go). Where it differs is when it runs. The chat model is wanted
// all the time and the embedding server with it; ComfyUI is wanted only
// while pictures are being made, and holds a gigabyte or more of the
// graphics card's memory once it has loaded a model. So:
//
//   - it starts when something needs it (Ensure: a picture, TEST, START),
//     never at GobboNet's start;
//   - it stands down after IdleAfter without a picture, and with the chat
//     model's own stand-down, and starts again the next time it is needed;
//   - a crash is reported and not retried in a loop: the next picture tries
//     again, which is soon enough for something nobody is waiting on.
type ComfyRunner struct {
	opts   ComfyOptions
	client *http.Client
	output *ringBuffer

	// opMu serializes starts and stops; never acquire it while holding mu.
	opMu sync.Mutex
	mu   sync.Mutex

	cmd     *exec.Cmd
	pgid    int
	exited  chan struct{}
	port    int
	gen     uint64
	lastUse time.Time
	// busy counts pictures being made: no stand-down while there are any.
	busy   int
	closed bool
	stop   chan struct{}
	status ComfyStatus
}

// ComfyUI states, as /comfy/status reports them under "runner".
const (
	ComfyOff      = "off"      // not running; starts when a picture needs it
	ComfyStarting = "starting" // loading; the first start takes a minute or two
	ComfyRunning  = "running"
	ComfyStandby  = "standby"  // stood down; starts again when a picture needs it
	ComfyFailed   = "failed"   // the last start or run failed; Detail says why
	ComfyExternal = "external" // a ComfyUI GobboNet did not start answers on the port
)

const (
	comfyLoadTimeout = 5 * time.Minute
	comfyIdlePoll    = 30 * time.Second
	comfyRingSize    = 32 * 1024
	// comfyPortTries is how many ports from the preferred one are tried
	// when it is taken by something that is not ComfyUI.
	comfyPortTries = 10
)

// ComfyOptions configures a ComfyRunner.
type ComfyOptions struct {
	// Python is the Python of the env setup made; AppDir holds main.py;
	// BaseDir is ComfyUI's --base-directory.
	Python  string
	AppDir  string
	BaseDir string
	// Env is the child's whole environment (see comfy.Service.ChildEnv).
	Env []string
	// Host and Port are where it listens; Port is tried first, then the
	// next ones if something else holds it.
	Host string
	Port int
	// CPU passes --cpu, for a PyTorch that found no graphics card.
	CPU bool
	// Manager turns ComfyUI-Manager on, so missing custom nodes can be
	// added from ComfyUI's own page.
	Manager bool
	// IdleAfter stands it down after this long without Touch or Ensure;
	// 0 never does.
	IdleAfter time.Duration

	LogFile    string
	ConsoleOut io.Writer

	// Test knobs; zero means the real values.
	LoadTimeout time.Duration
	IdlePoll    time.Duration
	// Args replaces ComfyArgs, for a test that runs a stand-in.
	Args func(host, port string) []string
}

// ComfyStatus is what the page is told.
type ComfyStatus struct {
	State  string `json:"state"`
	Detail string `json:"detail,omitempty"`
	URL    string `json:"url,omitempty"`
	// IdleMinutes is how long without a picture before it stands down.
	IdleMinutes int `json:"idle_minutes,omitempty"`
}

// NewComfyRunner builds a runner. It starts nothing until Ensure.
func NewComfyRunner(opts ComfyOptions) (*ComfyRunner, error) {
	if opts.Python == "" || opts.AppDir == "" {
		return nil, errors.New("ComfyUI is not set up")
	}
	if opts.Host == "" {
		opts.Host = "127.0.0.1"
	}
	if opts.Port <= 0 || opts.Port > 65535-comfyPortTries {
		opts.Port = 8189
	}
	r := &ComfyRunner{
		opts:   opts,
		client: &http.Client{Timeout: 3 * time.Second},
		output: newRingBuffer(comfyRingSize),
		port:   opts.Port,
		stop:   make(chan struct{}),
		status: ComfyStatus{State: ComfyOff, IdleMinutes: int(opts.IdleAfter / time.Minute)},
	}
	r.status.URL = r.url(r.port)
	if opts.IdleAfter > 0 {
		go r.watchIdle()
	}
	return r, nil
}

// ComfyArgs is ComfyUI's command line. --disable-auto-launch keeps it from
// opening a browser tab; --base-directory keeps models, custom nodes and the
// pictures it saves in base/, apart from the code.
func ComfyArgs(appDir, baseDir, host, port string, cpu, manager bool) []string {
	args := []string{"-s", filepath.Join(appDir, "main.py"),
		"--listen", host, "--port", port,
		"--disable-auto-launch",
	}
	if baseDir != "" {
		args = append(args, "--base-directory", baseDir)
	}
	if cpu {
		args = append(args, "--cpu")
	}
	if manager {
		args = append(args, "--enable-manager")
	}
	return args
}

func (r *ComfyRunner) url(port int) string {
	return "http://" + net.JoinHostPort(r.opts.Host, strconv.Itoa(port))
}

// Status reports the current state.
func (r *ComfyRunner) Status() ComfyStatus {
	r.mu.Lock()
	defer r.mu.Unlock()
	return r.status
}

// URL is where ComfyUI is reached now.
func (r *ComfyRunner) URL() string { return r.Status().URL }

func (r *ComfyRunner) setStatus(state, detail string) {
	r.mu.Lock()
	changed := r.status.State != state || r.status.Detail != detail
	r.status.State, r.status.Detail = state, detail
	url := r.status.URL
	r.mu.Unlock()
	if !changed {
		return
	}
	switch state {
	case ComfyRunning:
		log.Printf("[comfyui] ComfyUI is ready at %s", url)
	case ComfyFailed, ComfyExternal, ComfyStandby:
		if detail != "" {
			log.Printf("[comfyui] %s: %s", state, detail)
		}
	}
}

// Touch records a picture, which puts off the idle stand-down.
func (r *ComfyRunner) Touch() {
	r.mu.Lock()
	r.lastUse = time.Now()
	r.mu.Unlock()
}

// Hold marks a picture being made, until release is called: meanwhile
// neither the idle stand-down nor the chat model's stand-down stops
// ComfyUI. STOP still does.
func (r *ComfyRunner) Hold() (release func()) {
	r.mu.Lock()
	r.busy++
	r.lastUse = time.Now()
	r.mu.Unlock()
	var once sync.Once
	return func() {
		once.Do(func() {
			r.mu.Lock()
			r.busy--
			r.lastUse = time.Now()
			r.mu.Unlock()
		})
	}
}

// Ensure starts ComfyUI if it is not running and waits until it answers,
// the context ends, or it fails. Safe to call from many requests at once:
// they wait on the same start.
func (r *ComfyRunner) Ensure(ctx context.Context) error {
	r.Touch()
	waited := false
	for {
		r.mu.Lock()
		if r.closed {
			r.mu.Unlock()
			return errors.New("GobboNet is shutting down")
		}
		state, detail := r.status.State, r.status.Detail
		r.mu.Unlock()
		switch state {
		case ComfyRunning, ComfyExternal:
			if r.healthy(r.URL()) {
				return nil
			}
		case ComfyStarting:
			// Another request started it; wait for that start.
			waited = true
			select {
			case <-ctx.Done():
				return ctx.Err()
			case <-time.After(250 * time.Millisecond):
			}
			continue
		case ComfyFailed:
			if waited {
				// The start this waited on failed; one try is enough.
				return errors.New(detail)
			}
		}
		return r.start(ctx)
	}
}

// start makes one attempt, under opMu.
func (r *ComfyRunner) start(ctx context.Context) error {
	r.opMu.Lock()
	defer r.opMu.Unlock()
	// Someone else may have finished a start while this waited for opMu.
	if st := r.Status(); (st.State == ComfyRunning || st.State == ComfyExternal) && r.healthy(st.URL) {
		return nil
	}
	if err := r.stopLocked(); err != nil {
		r.setStatus(ComfyFailed, err.Error())
		return err
	}
	r.mu.Lock()
	r.gen++
	gen := r.gen
	r.mu.Unlock()

	if _, err := os.Stat(r.opts.Python); err != nil {
		err := fmt.Errorf("ComfyUI's Python is missing (%s); press SET UP AGAIN in CONFIG > Advanced > ComfyUI", r.opts.Python)
		r.setStatus(ComfyFailed, err.Error())
		return err
	}

	// A port: the preferred one unless something holds it. Something that
	// answers like ComfyUI is used as it is: GobboNet may have been closed
	// without stopping it, or the user started one there.
	port := 0
	for p := r.opts.Port; p < r.opts.Port+comfyPortTries; p++ {
		addr := net.JoinHostPort(r.opts.Host, strconv.Itoa(p))
		if !addrInUse(addr) {
			port = p
			break
		}
		if r.healthy(r.url(p)) {
			r.mu.Lock()
			r.port, r.status.URL = p, r.url(p)
			r.mu.Unlock()
			r.setStatus(ComfyExternal, fmt.Sprintf("a ComfyUI that GobboNet did not start is already answering on port %d; using it", p))
			return nil
		}
	}
	if port == 0 {
		err := fmt.Errorf("ports %d to %d are all taken by other programs", r.opts.Port, r.opts.Port+comfyPortTries-1)
		r.setStatus(ComfyFailed, err.Error())
		return err
	}
	r.mu.Lock()
	r.port, r.status.URL = port, r.url(port)
	r.mu.Unlock()
	r.setStatus(ComfyStarting, "the first start takes a minute or two")

	host, portStr := r.opts.Host, strconv.Itoa(port)
	args := ComfyArgs(r.opts.AppDir, r.opts.BaseDir, host, portStr, r.opts.CPU, r.opts.Manager)
	if r.opts.Args != nil {
		args = r.opts.Args(host, portStr)
	}
	cmd := exec.Command(r.opts.Python, args...)
	cmd.Dir = r.opts.AppDir
	if r.opts.Env != nil {
		cmd.Env = r.opts.Env
	}
	r.output.Reset()
	sinks := []io.Writer{r.output}
	var logFile *os.File
	if r.opts.LogFile != "" {
		if f, err := os.OpenFile(r.opts.LogFile, os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0o600); err == nil {
			logFile = f
			sinks = append(sinks, f)
			fmt.Fprintf(f, "\n=== GobboNet: starting ComfyUI on port %d at %s ===\n", port, time.Now().Format(time.RFC3339))
		}
	}
	var console *prefixWriter
	if r.opts.ConsoleOut != nil {
		console = newPrefixWriter(r.opts.ConsoleOut, " [comfyui] ", false)
		sinks = append(sinks, console)
	}
	out := io.MultiWriter(sinks...)
	cmd.Stdout, cmd.Stderr = out, out

	pgid, err := spawnTree(cmd, "[comfyui]", "ComfyUI")
	if err != nil {
		if logFile != nil {
			logFile.Close()
		}
		r.setStatus(ComfyFailed, err.Error())
		return err
	}
	exited := make(chan struct{})
	r.mu.Lock()
	r.cmd, r.pgid, r.exited = cmd, pgid, exited
	r.mu.Unlock()

	go func() {
		waitErr := cmd.Wait()
		if logFile != nil {
			logFile.Close()
		}
		if console != nil {
			console.Flush()
		}
		close(exited)
		r.mu.Lock()
		unplanned := r.cmd == cmd && r.gen == gen && !r.closed && r.status.State == ComfyRunning
		if unplanned {
			r.cmd, r.pgid, r.exited = nil, 0, nil
		}
		r.mu.Unlock()
		if unplanned {
			releaseTree(pgid)
			detail := "ComfyUI stopped unexpectedly"
			if waitErr != nil {
				detail += " (" + waitErr.Error() + ")"
			}
			if line := lastLine(r.output.String()); line != "" {
				detail += ": " + line
			}
			r.setStatus(ComfyFailed, detail+". It starts again when a picture is asked for.")
		}
	}()

	if err := r.waitHealthy(ctx, gen, exited); err != nil {
		if cleanup := r.stopLocked(); cleanup != nil {
			err = fmt.Errorf("%v; cleanup: %v", err, cleanup)
		}
		if errors.Is(err, context.Canceled) || errors.Is(err, context.DeadlineExceeded) {
			// The request went away, not ComfyUI: leave it as it was.
			r.setStatus(ComfyOff, "")
			return err
		}
		if errors.Is(err, errComfyStopped) {
			return err // halt sets the state
		}
		r.setStatus(ComfyFailed, err.Error())
		return err
	}
	r.Touch()
	r.setStatus(ComfyRunning, "")
	return nil
}

func (r *ComfyRunner) waitHealthy(ctx context.Context, gen uint64, exited <-chan struct{}) error {
	timeout := r.opts.LoadTimeout
	if timeout <= 0 {
		timeout = comfyLoadTimeout
	}
	deadline := time.Now().Add(timeout)
	url := r.URL()
	for time.Now().Before(deadline) {
		select {
		case <-exited:
			if line := lastLine(r.output.String()); line != "" {
				return fmt.Errorf("ComfyUI stopped while starting: %s", line)
			}
			return errors.New("ComfyUI stopped while starting")
		case <-r.stop:
			return errors.New("GobboNet is shutting down")
		case <-ctx.Done():
			return ctx.Err()
		default:
		}
		r.mu.Lock()
		moved := r.gen != gen
		r.mu.Unlock()
		if moved {
			return errComfyStopped
		}
		if r.healthy(url) {
			return nil
		}
		time.Sleep(healthProbeInterval)
	}
	return fmt.Errorf("ComfyUI did not answer within %s", timeout)
}

// healthy reports whether url answers /system_stats the way ComfyUI does.
func (r *ComfyRunner) healthy(url string) bool {
	resp, err := r.client.Get(url + "/system_stats")
	if err != nil {
		return false
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return false
	}
	var body struct {
		System map[string]any `json:"system"`
	}
	if json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(&body) != nil {
		return false
	}
	return body.System != nil
}

// stopLocked ends the child this runner started, if any. Caller holds opMu.
func (r *ComfyRunner) stopLocked() error {
	r.mu.Lock()
	cmd, pgid, exited, port := r.cmd, r.pgid, r.exited, r.port
	r.gen++
	r.mu.Unlock()
	if (cmd == nil || cmd.Process == nil) && pgid == 0 {
		return nil
	}
	if err := endTree(pgid, exited, cmd != nil && cmd.Process != nil, "[comfyui]", "ComfyUI"); err != nil {
		return err
	}
	r.mu.Lock()
	r.cmd, r.pgid, r.exited = nil, 0, nil
	r.mu.Unlock()
	releaseTree(pgid)
	return waitAddrFree(net.JoinHostPort(r.opts.Host, strconv.Itoa(port)))
}

// Running reports whether this runner has a ComfyUI of its own running.
func (r *ComfyRunner) Running() bool {
	r.mu.Lock()
	defer r.mu.Unlock()
	return r.cmd != nil
}

// Stop ends ComfyUI at the user's word (STOP). It starts again when a
// picture is asked for.
func (r *ComfyRunner) Stop() error {
	return r.halt(ComfyOff, "")
}

// StandDown frees the graphics card's memory: after IdleAfter without a
// picture, or with the chat model's own stand-down. A ComfyUI this runner
// did not start is left alone.
func (r *ComfyRunner) StandDown() {
	st := r.Status()
	if st.State != ComfyRunning && st.State != ComfyStarting {
		return
	}
	r.mu.Lock()
	busy := r.busy
	r.mu.Unlock()
	if busy > 0 {
		log.Printf("[comfyui] not standing down: a picture is being made")
		return
	}
	_ = r.halt(ComfyStandby, "stood down to free the graphics card; it starts again when a picture is asked for")
}

// errComfyStopped ends a start that a STOP or stand-down overtook.
var errComfyStopped = errors.New("ComfyUI was stopped while it was starting")

func (r *ComfyRunner) halt(state, detail string) error {
	// Moving the generation first makes a start under way give up at its
	// next look, instead of this waiting out a five-minute load.
	r.mu.Lock()
	r.gen++
	r.mu.Unlock()
	r.opMu.Lock()
	defer r.opMu.Unlock()
	if err := r.stopLocked(); err != nil {
		log.Printf("[comfyui] stop: %v", err)
		r.setStatus(ComfyFailed, err.Error())
		return err
	}
	r.mu.Lock()
	r.status.URL = r.url(r.opts.Port)
	r.port = r.opts.Port
	r.mu.Unlock()
	r.setStatus(state, detail)
	return nil
}

func (r *ComfyRunner) watchIdle() {
	poll := r.opts.IdlePoll
	if poll <= 0 {
		poll = comfyIdlePoll
	}
	for {
		select {
		case <-r.stop:
			return
		case <-time.After(poll):
		}
		r.mu.Lock()
		if r.busy > 0 {
			r.lastUse = time.Now()
		}
		idle := r.status.State == ComfyRunning && r.cmd != nil && time.Since(r.lastUse) >= r.opts.IdleAfter
		r.mu.Unlock()
		if idle {
			log.Printf("[comfyui] no picture for %s; standing ComfyUI down to free the graphics card", r.opts.IdleAfter)
			r.StandDown()
		}
	}
}

// Shutdown stops ComfyUI for good.
func (r *ComfyRunner) Shutdown() {
	r.mu.Lock()
	if !r.closed {
		r.closed = true
		close(r.stop)
	}
	r.gen++
	r.mu.Unlock()
	r.opMu.Lock()
	defer r.opMu.Unlock()
	if err := r.stopLocked(); err != nil {
		log.Printf("[comfyui] shutdown cleanup: %v", err)
	}
	r.setStatus(ComfyOff, "")
}

// Output is the end of what ComfyUI printed, for a report.
func (r *ComfyRunner) Output() string { return r.output.String() }

// lastLine is the last line worth showing from Python's output: a
// traceback ends with the error itself.
func lastLine(s string) string {
	lines := strings.Split(strings.ReplaceAll(s, "\r\n", "\n"), "\n")
	for i := len(lines) - 1; i >= 0; i-- {
		l := strings.TrimSpace(lines[i])
		if l == "" {
			continue
		}
		if len(l) > 300 {
			l = l[:300] + "…"
		}
		return l
	}
	return ""
}
