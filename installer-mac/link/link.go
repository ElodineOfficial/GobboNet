// Package link is how the two halves of a Mac program here talk.
//
// The Installer and GobboNet.app each run as two processes of one program: the
// face, which owns the window, the menu and the Dock icon through Cocoa, and
// the worker, which does everything that matters. If macOS will not give us a
// window -- a new release changed something, the call into AppKit failed --
// only the face is lost: the worker notices and carries on in the browser.
//
// Lines go both ways over the worker's stdin and stdout.
package link

import (
	"bufio"
	"io"
	"os"
	"os/exec"
	"sync"
)

// WorkerArg starts the program as the worker.
const WorkerArg = "--worker"

// Worker is the face's end.
type Worker struct {
	cmd *exec.Cmd
	in  io.WriteCloser
	mu  sync.Mutex
	// Lines is what the worker says. It closes when the worker is gone.
	Lines chan string
}

// Start runs this same program as the worker.
func Start(args ...string) (*Worker, error) {
	exe, err := os.Executable()
	if err != nil {
		return nil, err
	}
	w := &Worker{cmd: exec.Command(exe, append([]string{WorkerArg}, args...)...), Lines: make(chan string, 64)}
	w.cmd.Stderr = os.Stderr
	if w.in, err = w.cmd.StdinPipe(); err != nil {
		return nil, err
	}
	out, err := w.cmd.StdoutPipe()
	if err != nil {
		return nil, err
	}
	if err := w.cmd.Start(); err != nil {
		return nil, err
	}
	go func() {
		s := bufio.NewScanner(out)
		for s.Scan() {
			w.Lines <- s.Text()
		}
		_ = w.cmd.Wait()
		close(w.Lines)
	}()
	return w, nil
}

// Say sends the worker a line.
func (w *Worker) Say(line string) {
	w.mu.Lock()
	defer w.mu.Unlock()
	_, _ = io.WriteString(w.in, line+"\n")
}

// Leave hangs up without a goodbye, which tells the worker to carry on by
// itself.
func (w *Worker) Leave() { _ = w.in.Close() }

// Face is the worker's end.
type Face struct {
	mu sync.Mutex
	// Lines is what the face says. It closes when the face is gone.
	Lines chan string
}

// Connect is called once, by the worker.
func Connect() *Face {
	f := &Face{Lines: make(chan string, 64)}
	go func() {
		s := bufio.NewScanner(os.Stdin)
		for s.Scan() {
			f.Lines <- s.Text()
		}
		close(f.Lines)
	}()
	return f
}

// Say sends the face a line.
func (f *Face) Say(line string) {
	f.mu.Lock()
	defer f.mu.Unlock()
	_, _ = io.WriteString(os.Stdout, line+"\n")
}
