package tts

// The worker: speak.py run by Kokoro's Python, started the first time a
// voice is wanted, asked one thing at a time, and stopped after it has
// been idle a while so it gives its memory back.

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"os"
	"os/exec"
	"strings"
	"sync"
	"time"
	"unicode/utf8"

	"github.com/ElodineOfficial/GobboNet/internal/comfy"
)

// MaxText is the most one request may ask to be said. The page sends a
// long reply a few sentences at a time, so the first ones play while the
// rest are made.
const MaxText = 2000

// How long the worker may take, and how long it is kept with nothing to
// do. These are vars so tests can shorten them.
var (
	startWait   = 90 * time.Second
	requestWait = 2 * time.Minute
	idleAfter   = 10 * time.Minute
)

// maxWAV bounds what the worker may send back for one request.
const maxWAV = 64 << 20

// ErrNotSetUp is a voice asked for before SET UP KOKORO.
var ErrNotSetUp = errors.New("Kokoro is not set up yet: press SET UP KOKORO in CONFIG > Advanced > Voice")

type worker struct {
	cmd    *exec.Cmd
	stdin  io.WriteCloser
	out    *bufio.Reader
	voices []string
	done   chan struct{}
	logf   *os.File
}

type speaker struct {
	svc *Service

	reqMu sync.Mutex // one request at a time

	mu     sync.Mutex
	w      *worker
	idle   *time.Timer
	voices []string // the last worker's list, kept after it stops
}

func newSpeaker(svc *Service) *speaker { return &speaker{svc: svc} }

// Running reports whether the worker is up.
func (sp *speaker) Running() bool {
	sp.mu.Lock()
	defer sp.mu.Unlock()
	return sp.w != nil
}

func (sp *speaker) voiceIDs() []string {
	sp.mu.Lock()
	defer sp.mu.Unlock()
	if len(sp.voices) > 0 {
		return append([]string(nil), sp.voices...)
	}
	return append([]string(nil), knownVoices...)
}

// Stop ends the worker, if it runs. A request under way fails.
func (sp *speaker) Stop() {
	sp.mu.Lock()
	w := sp.w
	sp.w = nil
	if sp.idle != nil {
		sp.idle.Stop()
		sp.idle = nil
	}
	sp.mu.Unlock()
	if w != nil {
		w.kill()
	}
}

func (w *worker) kill() {
	_ = w.stdin.Close()
	if w.cmd.Process != nil {
		_ = w.cmd.Process.Kill()
	}
	select {
	case <-w.done:
	case <-time.After(10 * time.Second):
	}
}

// start runs a new worker and waits for its first line.
func (sp *speaker) start(ctx context.Context) (*worker, error) {
	s := sp.svc
	if err := os.MkdirAll(s.dir, 0o755); err != nil {
		return nil, err
	}
	script := s.path(workerFile)
	if old, err := os.ReadFile(script); err != nil || !bytes.Equal(old, speakPy) {
		if err := writeAtomic(script, speakPy); err != nil {
			return nil, fmt.Errorf("could not write %s: %w", workerFile, err)
		}
	}
	logPath := s.path(workerLog)
	if st, err := os.Stat(logPath); err == nil && st.Size() > 4<<20 {
		_ = os.Remove(logPath)
	}
	logf, _ := os.OpenFile(logPath, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0o600)
	if logf != nil {
		fmt.Fprintf(logf, "--- %s starting Kokoro\n", time.Now().Format(time.RFC3339))
	}
	cmd := exec.Command(s.EnvPython(), "-I", "-u", script, s.modelPath(modelFiles[0]), s.modelPath(modelFiles[1]))
	cmd.Dir = s.dir
	cmd.Env = s.childEnv()
	comfy.HideWindow(cmd)
	if logf != nil {
		cmd.Stderr = logf
	}
	stdin, err := cmd.StdinPipe()
	if err != nil {
		return nil, err
	}
	stdout, err := cmd.StdoutPipe()
	if err != nil {
		return nil, err
	}
	if err := cmd.Start(); err != nil {
		if logf != nil {
			logf.Close()
		}
		return nil, fmt.Errorf("Kokoro could not start: %w", err)
	}
	w := &worker{cmd: cmd, stdin: stdin, out: bufio.NewReaderSize(stdout, 64<<10), done: make(chan struct{}), logf: logf}
	go func() {
		_ = cmd.Wait()
		if logf != nil {
			logf.Close()
		}
		close(w.done)
	}()

	type ready struct {
		Ready  bool     `json:"ready"`
		Voices []string `json:"voices"`
		Error  string   `json:"error"`
	}
	ch := make(chan error, 1)
	var head ready
	go func() {
		line, err := w.out.ReadBytes('\n')
		if err != nil {
			ch <- errors.New("Kokoro stopped as it started; kokoro.log says why")
			return
		}
		if json.Unmarshal(line, &head) != nil {
			ch <- errors.New("Kokoro said something GobboNet did not understand as it started")
			return
		}
		ch <- nil
	}()
	timer := time.NewTimer(startWait)
	defer timer.Stop()
	select {
	case err = <-ch:
	case <-ctx.Done():
		w.kill()
		<-ch
		return nil, ctx.Err()
	case <-timer.C:
		w.kill()
		<-ch
		return nil, errors.New("Kokoro took too long to start")
	}
	if err == nil && !head.Ready {
		err = errors.New(strings.TrimSpace(head.Error))
		if head.Error == "" {
			err = errors.New("Kokoro could not load its model")
		}
	}
	if err != nil {
		w.kill()
		return nil, err
	}
	w.voices = head.Voices
	log.Printf("[tts] Kokoro started with %d voices", len(head.Voices))
	return w, nil
}

// worker returns the running worker, starting one if needed.
func (sp *speaker) worker(ctx context.Context) (*worker, error) {
	sp.mu.Lock()
	w := sp.w
	sp.mu.Unlock()
	if w != nil {
		select {
		case <-w.done:
			sp.mu.Lock()
			if sp.w == w {
				sp.w = nil
			}
			sp.mu.Unlock()
		default:
			return w, nil
		}
	}
	w, err := sp.start(ctx)
	if err != nil {
		return nil, err
	}
	sp.mu.Lock()
	sp.w = w
	sp.voices = w.voices
	sp.mu.Unlock()
	return w, nil
}

// touch sets the idle timer going again.
func (sp *speaker) touch(w *worker) {
	sp.mu.Lock()
	defer sp.mu.Unlock()
	if sp.idle != nil {
		sp.idle.Stop()
	}
	after := idleAfter
	sp.idle = time.AfterFunc(after, func() {
		sp.mu.Lock()
		if sp.w != w {
			sp.mu.Unlock()
			return
		}
		sp.w = nil
		sp.idle = nil
		sp.mu.Unlock()
		// A request under way is waited for.
		sp.reqMu.Lock()
		sp.reqMu.Unlock()
		w.kill()
		log.Printf("[tts] Kokoro stopped after %s with nothing to say", after)
	})
}

// drop forgets w after it failed mid-request, so the next starts afresh.
func (sp *speaker) drop(w *worker) {
	sp.mu.Lock()
	if sp.w == w {
		sp.w = nil
	}
	sp.mu.Unlock()
	w.kill()
}

// Say has Kokoro say text in voice at speed, and returns a WAV file.
func (sp *speaker) Say(ctx context.Context, text, voice string, speed float64) ([]byte, error) {
	v, ok := VoiceOf(voice)
	if !ok {
		return nil, fmt.Errorf("there is no voice called %q", voice)
	}
	text = strings.TrimSpace(text)
	if text == "" {
		return nil, errors.New("there is nothing to say")
	}
	if utf8.RuneCountInString(text) > MaxText {
		return nil, fmt.Errorf("that is too much to say at once (%d characters at most)", MaxText)
	}
	speed = max(MinSpeed, min(MaxSpeed, speed))

	sp.reqMu.Lock()
	defer sp.reqMu.Unlock()
	w, err := sp.worker(ctx)
	if err != nil {
		return nil, err
	}
	req, _ := json.Marshal(map[string]any{"text": text, "voice": v.ID, "speed": speed, "lang": v.Lang})
	if _, err := w.stdin.Write(append(req, '\n')); err != nil {
		sp.drop(w)
		return nil, errors.New("Kokoro stopped; kokoro.log says why")
	}
	type result struct {
		wav []byte
		err error
	}
	ch := make(chan result, 1)
	go func() {
		line, err := w.out.ReadBytes('\n')
		if err != nil {
			ch <- result{err: errors.New("Kokoro stopped while speaking; kokoro.log says why")}
			return
		}
		var head struct {
			OK    bool   `json:"ok"`
			Bytes int    `json:"bytes"`
			Error string `json:"error"`
		}
		if json.Unmarshal(line, &head) != nil {
			ch <- result{err: errors.New("Kokoro said something GobboNet did not understand")}
			return
		}
		if !head.OK {
			msg := strings.TrimSpace(head.Error)
			if msg == "" {
				msg = "Kokoro could not say that"
			}
			ch <- result{err: &sayError{msg}}
			return
		}
		if head.Bytes <= 0 || head.Bytes > maxWAV {
			ch <- result{err: errors.New("Kokoro sent back too much audio")}
			return
		}
		buf := make([]byte, head.Bytes)
		if _, err := io.ReadFull(w.out, buf); err != nil {
			ch <- result{err: errors.New("Kokoro stopped while speaking; kokoro.log says why")}
			return
		}
		ch <- result{wav: buf}
	}()
	timer := time.NewTimer(requestWait)
	defer timer.Stop()
	var r result
	select {
	case r = <-ch:
	case <-ctx.Done():
		sp.drop(w)
		<-ch
		return nil, ctx.Err()
	case <-timer.C:
		sp.drop(w)
		<-ch
		return nil, errors.New("Kokoro took too long to say that")
	}
	var se *sayError
	if r.err != nil && !errors.As(r.err, &se) {
		// Out of step with the worker: start a new one next time.
		sp.drop(w)
		return nil, r.err
	}
	sp.touch(w)
	return r.wav, r.err
}

// sayError is Kokoro refusing one request; the worker is still fine.
type sayError struct{ msg string }

func (e *sayError) Error() string { return e.msg }

// Say has Kokoro say text, once it is set up and switched on.
func (s *Service) Say(ctx context.Context, text, voice string, speed float64) ([]byte, error) {
	if _, ok := s.Installed(); !ok {
		return nil, ErrNotSetUp
	}
	if s.SetupRunning() {
		return nil, errors.New("Kokoro is being set up; try again when that is done")
	}
	return s.speaker.Say(ctx, text, voice, speed)
}

// Voices are the voices to choose from.
func (s *Service) Voices() []Voice { return Voices(s.speaker.voiceIDs()) }

// Running reports whether Kokoro's worker is up.
func (s *Service) Running() bool { return s.speaker.Running() }

// Stop ends the worker and any setup, for GobboNet's shutdown.
func (s *Service) Stop() {
	s.CancelSetup()
	s.speaker.Stop()
}
