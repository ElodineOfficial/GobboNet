package main

import (
	"bufio"
	"context"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
	"sync"
	"syscall"
	"time"

	"github.com/ElodineOfficial/GobboNet/installer-mac/link"
	"github.com/ElodineOfficial/GobboNet/installer-mac/page"
)

// worker runs GobboNet: the first-run setup page when it is needed, then the
// server, for as long as the application is open.
type worker struct {
	home string // Contents/Resources/gobbonet
	log  *os.File
	say  func(string)

	mu      sync.Mutex
	child   *exec.Cmd
	page    string // what the Dock icon opens
	leaving bool

	logins      sync.Mutex
	uninstaller string // the address of its page, once it has been opened
	removal     page.Job
	gone        chan struct{} // the uninstaller is done with this
}

// quitWait is how long GobboNet gets to stop what it runs: the chat model,
// ComfyUI and Kokoro have 5 seconds each before it forces them. The Linux
// launcher waits as long.
const quitWait = 30 * time.Second

func (w *worker) cli(args ...string) *exec.Cmd {
	c := exec.Command(filepath.Join(w.home, "gobbonet"), args...)
	c.Dir = w.home
	c.Env = environ()
	// A group of its own, so a signal for this program is not also one for
	// GobboNet: it is stopped below, once, and waited for.
	c.SysProcAttr = &syscall.SysProcAttr{Setpgid: true}
	return c
}

// environ is this program's environment with Homebrew's folders on the path.
// An app opened from the Dock is not given the shell's, and MCP servers are
// started by name (npx, uvx).
func environ() []string {
	path := os.Getenv("PATH")
	for _, d := range []string{"/usr/local/bin", "/opt/homebrew/bin"} {
		if !strings.Contains(":"+path+":", ":"+d+":") {
			path = d + ":" + path
		}
	}
	return append(os.Environ(), "PATH="+path)
}

func (w *worker) get(key string) string {
	out, err := w.cli("config", "get", key).Output()
	if err != nil {
		return ""
	}
	return strings.Trim(strings.TrimSpace(string(out)), `"`)
}

func (w *worker) logf(format string, a ...any) {
	fmt.Fprintf(w.log, "[app] "+format+"\n", a...)
}

func (w *worker) address() string {
	port := w.get("listen_port")
	if port == "" {
		port = "9066"
	}
	return "http://127.0.0.1:" + port + "/"
}

// serving is the launchers' test: GobboNet answers 200, or 401 with its login
// page when a password is set.
func serving(base string) bool {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	r, _ := http.NewRequestWithContext(ctx, http.MethodGet, base+"health-fileserver", nil)
	r.Header.Set("Accept", "application/json")
	resp, err := http.DefaultClient.Do(r)
	if err != nil {
		return false
	}
	defer resp.Body.Close()
	b, _ := io.ReadAll(io.LimitReader(resp.Body, 4096))
	return strings.Contains(string(b), "gobbonet") || (resp.StatusCode == 401 && strings.Contains(string(b), `"/login"`))
}

func (w *worker) open(url string) {
	if url == "" {
		return
	}
	w.logf("opening %s", url)
	if runtime.GOOS != "darwin" {
		fmt.Fprintln(os.Stderr, "open", url)
		return
	}
	_ = exec.Command("/usr/bin/open", url).Run()
}

func (w *worker) setPage(url string) { w.mu.Lock(); w.page = url; w.mu.Unlock() }
func (w *worker) isLeaving() bool    { w.mu.Lock(); defer w.mu.Unlock(); return w.leaving }

// begin starts one of GobboNet's commands as the child to stop on quitting.
func (w *worker) begin(c *exec.Cmd) error {
	w.mu.Lock()
	defer w.mu.Unlock()
	if w.leaving {
		return errLeaving
	}
	if err := c.Start(); err != nil {
		return err
	}
	w.child = c
	return nil
}

var errLeaving = errors.New("quitting")

// tail keeps the last lines of the child's output, to say why it stopped.
type tail struct {
	mu    sync.Mutex
	lines []string
}

func (t *tail) follow(r io.Reader, log io.Writer, each func(string)) {
	s := bufio.NewScanner(r)
	s.Buffer(nil, 1<<20)
	for s.Scan() {
		l := s.Text()
		fmt.Fprintln(log, l)
		t.mu.Lock()
		if t.lines = append(t.lines, l); len(t.lines) > 40 {
			t.lines = t.lines[1:]
		}
		t.mu.Unlock()
		if each != nil {
			each(l)
		}
	}
	_, _ = io.Copy(io.Discard, r)
}

// why is what GobboNet said was wrong, or its last lines.
func (t *tail) why() string {
	t.mu.Lock()
	defer t.mu.Unlock()
	for i, l := range t.lines {
		if strings.Contains(l, "[ERROR]") {
			var out []string
			for _, m := range t.lines[i:min(i+4, len(t.lines))] {
				if strings.Contains(m, "This was also written to") {
					break
				}
				out = append(out, strings.TrimSpace(strings.Replace(m, "[ERROR]", "", 1)))
			}
			return strings.TrimSpace(strings.Join(out, " "))
		}
	}
	return strings.TrimSpace(strings.Join(t.lines[max(0, len(t.lines)-3):], " "))
}

// runChild runs c to its end, logging what it says.
func (w *worker) runChild(c *exec.Cmd, each func(string)) (*tail, error) {
	t := &tail{}
	r, wr, err := os.Pipe()
	if err != nil {
		return t, err
	}
	c.Stdout, c.Stderr = wr, wr
	err = w.begin(c)
	wr.Close()
	if err != nil {
		r.Close()
		return t, err
	}
	read := make(chan struct{})
	go func() { t.follow(r, w.log, each); r.Close(); close(read) }()
	err = c.Wait()
	select {
	case <-read:
	case <-time.After(time.Second): // something it started still holds the pipe
	}
	return t, err
}

var setupURL = regexp.MustCompile(`http://127\.0\.0\.1:\d+/`)

// work is the whole of it. The error is for the user.
func (w *worker) work(noBrowser bool) error {
	if w.cli("setup", "--status").Run() != nil {
		w.logf("first run: setup")
		w.say("SETUP")
		t, err := w.runChild(w.cli("setup", "--no-browser",
			"--catalog", filepath.Join(w.home, "models.ini"),
			"--server-exe", filepath.Join(w.home, "llama-cpp", "llama-server")), func(l string) {
			if strings.Contains(l, "setup is at") {
				if u := setupURL.FindString(l); u != "" {
					w.setPage(u)
					w.open(u)
				}
			}
		})
		if err != nil {
			if w.isLeaving() {
				return nil
			}
			return fmt.Errorf("First-run setup stopped. %s", t.why())
		}
		noBrowser = true // the setup page goes on to the chat by itself
		w.login("")
	}

	base := w.address()
	w.setPage(base)
	if serving(base) {
		// Started some other way, from a terminal perhaps. Show it, and leave
		// it to whoever started it.
		w.logf("already running; opening the browser only")
		w.open(base)
		return nil
	}
	args := []string{"launch"}
	if noBrowser {
		args = append(args, "--no-browser")
	}
	go func() {
		for i := 0; i < 240 && !w.isLeaving(); i++ {
			if serving(base) {
				w.say("SERVING")
				return
			}
			time.Sleep(500 * time.Millisecond)
		}
	}()
	t, err := w.runChild(w.cli(args...), nil)
	if err != nil && !w.isLeaving() {
		return fmt.Errorf("%s", t.why())
	}
	return nil // quit, or stopped with `gobbonet stop`
}

// login tells the menu whether GobboNet starts at login, and changes it first
// if asked.
func (w *worker) login(do string) {
	w.logins.Lock() // one click at a time
	defer w.logins.Unlock()
	on := strings.Contains(w.out("autostart"), "is ON")
	if do == "toggle" {
		flag := "--enable"
		if on {
			flag = "--disable"
		}
		if out, err := w.cli("autostart", flag).CombinedOutput(); err != nil {
			w.logf("autostart: %v %s", err, out)
		}
		on = strings.Contains(w.out("autostart"), "is ON")
	} else if on {
		_ = w.cli("autostart", "--enable").Run() // in case the app was moved
	}
	if on {
		w.say("LOGIN on")
	} else {
		w.say("LOGIN off")
	}
}

// stop ends the child the way Ctrl+C does and waits for it.
func (w *worker) stop() {
	w.mu.Lock()
	w.leaving = true
	c := w.child
	w.mu.Unlock()
	if c == nil || c.Process == nil {
		return
	}
	w.logf("stopping")
	_ = c.Process.Signal(syscall.SIGTERM)
	for end := time.Now().Add(quitWait); time.Now().Before(end); time.Sleep(100 * time.Millisecond) {
		if c.Process.Signal(syscall.Signal(0)) != nil {
			return
		}
	}
	w.logf("forcing")
	_ = c.Process.Kill()
}

// resources is Contents/Resources/gobbonet, from Contents/MacOS/GobboNet.
func resources() string {
	exe, err := os.Executable()
	if err != nil {
		return ""
	}
	if r, err := filepath.EvalSymlinks(exe); err == nil {
		exe = r
	}
	return filepath.Join(filepath.Dir(exe), "..", "Resources", "gobbonet")
}

func runWorker(args []string) {
	f := link.Connect()
	w := &worker{home: filepath.Clean(resources()), say: f.Say, log: openLog(), gone: make(chan struct{}, 4)}
	if _, err := os.Stat(filepath.Join(w.home, "gobbonet")); err != nil {
		f.Say("FAIL This copy of GobboNet is incomplete. Run the installer again.")
		os.Exit(1)
	}
	w.logf("=== %s ===", time.Now().Format(time.RFC3339))
	over := make(chan error, 1)
	go w.login("")
	go func() { over <- w.work(len(args) > 0 && args[0] == "--no-browser") }()
	lines := f.Lines
	// Asked to end by something other than the menu: the Installer, before it
	// replaces this, or a logout.
	ended := make(chan os.Signal, 1)
	signal.Notify(ended, syscall.SIGTERM, syscall.SIGINT)
	for {
		select {
		case <-ended:
			go w.stop()
			if w.childless() {
				return
			}
		case <-w.gone:
			return
		case err := <-over:
			if w.removal.State() != "" {
				continue // stopped to be removed; w.gone is the end
			}
			if err != nil {
				w.logf("%v", err)
				f.Say("FAIL " + strings.ReplaceAll(err.Error(), "\n", " "))
				os.Exit(1)
			}
			f.Say("QUIT")
			return
		case l, open := <-lines:
			if !open {
				// The face is gone without a word: macOS would not run it, or
				// it was forced to quit. GobboNet goes on; `gobbonet stop`
				// and RESTART in CONFIG still work.
				w.logf("no application window; carrying on without the Dock icon")
				lines = nil
				continue
			}
			switch l {
			case "open":
				if w.removal.State() != "" {
					f.Say("SHOW") // its window was closed over the uninstalling
					continue
				}
				w.mu.Lock()
				u := w.page
				w.mu.Unlock()
				w.open(u)
			case "logs":
				if runtime.GOOS == "darwin" {
					_ = exec.Command("/usr/bin/open", "-R", w.log.Name()).Run()
				}
			case "restart":
				go func() {
					if out, err := w.cli("restart").CombinedOutput(); err != nil {
						w.logf("restart: %v %s", err, out)
					}
				}()
			case "login":
				go w.login("toggle")
			case "uninstall":
				go w.uninstall()
			case "quit":
				go w.stop() // work returns when the child is gone
				if w.childless() || w.removal.State() != "" {
					f.Say("QUIT")
					return
				}
			}
		}
	}
}

func (w *worker) childless() bool { w.mu.Lock(); defer w.mu.Unlock(); return w.child == nil }

// openLog is launch.log in the data folder, the one the Linux launcher writes
// and `gobbonet uninstall` removes.
func openLog() *os.File {
	dir := os.Getenv("XDG_DATA_HOME")
	if dir == "" {
		h, _ := os.UserHomeDir()
		dir = filepath.Join(h, ".local", "share")
	}
	dir = filepath.Join(dir, "gobbonet")
	_ = os.MkdirAll(dir, 0o700)
	p := filepath.Join(dir, "launch.log")
	flags := os.O_CREATE | os.O_WRONLY | os.O_APPEND
	if st, err := os.Stat(p); err == nil && st.Size() > 5<<20 {
		flags = os.O_CREATE | os.O_WRONLY | os.O_TRUNC
	}
	if f, err := os.OpenFile(p, flags, 0o600); err == nil {
		return f
	}
	return os.Stderr
}
