// Package jobs implements detached generation — the /llm/jobs* API.
//
// WHY THIS EXISTS: chat.html used to hold the /llm streaming fetch open in the
// browser for the whole generation. Any navigation — new URL in the tab, tab
// close, phone screen lock — tore down that fetch, the proxy connection to
// llama.cpp collapsed, and the server cancelled the slot. The reply died with
// the page. No browser mechanism can reliably keep a cross-navigation SSE stream
// alive: service workers get frozen too, and mobile OSes kill backgrounded
// sockets within seconds.
//
// So the long-lived connection moves HERE, into the one process that never
// navigates away.
//
//	POST   /llm/jobs                        body is the exact chat/completions
//	                                        request. Returns {id} immediately.
//	GET    /llm/jobs/{id}?from=N[&max=M]    new bytes from offset N
//	POST   /llm/jobs/{id}/cancel            abort the upstream request
//	DELETE /llm/jobs/{id}                   client ack; drops the buffer
//
// The client polls, feeds the bytes through the SAME parser pipeline it uses for
// live streaming, and can reattach after a navigation and replay from byte 0
// with identical results.
//
// Buffering raw SSE bytes rather than parsed text is deliberate: thinking-format
// splitting, tool-call unwrapping and reasoning-field routing all stay in
// chat.html where they already live. This package stays a dumb, faithful pipe.
//
// The wire contract belongs to the 1.7 PowerShell server, which defined it, and the stock
// frontend is written against that. Poll chunks go out base64-encoded as
// chunk_b64; job ids stay 32 lowercase hex; the status vocabulary is unchanged.
// Deviating buys nothing and costs compatibility with the one client there is.
//
// What DOES differ is storage, and only because nothing observable depends on
// it: everything is held in memory. The PowerShell original spools to .jobs/
// with cancel-flag files because a runspace cannot share state with the
// listener; a goroutine can, so cancellation is a context and the spool is a
// bytes.Buffer. At ~150 tok/s a thirty-minute generation is single-digit
// megabytes, and finished jobs are held only until the client acks or the
// retention window expires. The visible consequence is that a restart drops
// jobs entirely (the client sees 404 → 'lost') where PowerShell reports them
// 'interrupted'; both are terminal and the frontend handles each.
//
// A POST past the concurrency cap SUPERSEDES rather than queues or refuses —
// see supersede(). The app has always been one generation at a time, and the
// server now enforces that instead of permitting a backlog llama.cpp cannot
// serve.
//
// 1.8.2 adds what a page needs to survive being frozen or discarded while it
// waits, which lore passes now do as well as replies:
//
//	POST /llm/jobs?key=<key>     the same key twice is the same job, so a page
//	                             that lost the answer to its POST can send it
//	                             again without starting a second generation
//	GET  /llm/jobs?key=<key>     finds the job a key started, for the page
//	                             that never received the id at all
//	POST /llm/jobs?kind=lore     a lore pass: logged as one, and its runtime
//	                             limit gets no page grace (no page timer races it)
//
// The POST answers at once. Waking a stood-down model happens in the job, not
// in the request, and the runtime limit starts once the model is ready, so a
// reload never counts against it. While the model loads, polls report
// "phase":"loading". A finished poll says why a job stopped as well as how:
// "cause" (superseded, cancelled, expired, stalled, reply_start, not_ready,
// upstream, shutdown) and, for an upstream refusal, "upstream_status".
package jobs

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"math"
	"net"
	"net/http"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/httpx"
)

// Status values. done, cancelled, error and interrupted are terminal — the
// client stops polling when it sees one.
const (
	StatusRunning     = "running"
	StatusDone        = "done"
	StatusCancelled   = "cancelled"
	StatusError       = "error"
	StatusInterrupted = "interrupted"
)

var jobPathRe = regexp.MustCompile(`^/llm/jobs/([0-9a-f]{32})(/cancel)?$`)

const (
	// maxPollBytes bounds one poll response. The client drains in a tight loop
	// until next == size, so a long backlog clears in a few round trips.
	maxPollBytes = 262144

	// There is no fixed cap on how long a generation may run. Until 1.7.7 there
	// was — jobTimeout, thirty minutes — and it stopped replies that were still
	// streaming perfectly well. How long a reply may run is the user's call
	// (roadmap 1.7.7 #4): the page sends its CONFIG limit with each job as
	// ?max_runtime_s=, and a job that arrives without one runs until it ends,
	// the user stops it, or a watchdog below decides the upstream is dead.
	//
	// The watchdogs stay because they never cut off a reply that is still
	// arriving: one waits for a FIRST byte, the other for the NEXT one.

	// pageCapGrace is added to a limit that came from the page. The page runs
	// the same limit on its own timer while it is open, and that stop carries
	// the note explaining it; the server's copy exists for the tab that was
	// closed or the phone that went to sleep. Without the grace the two race,
	// and a server win shows an error where the user expected the note.
	pageCapGrace = 15 * time.Second

	// maxRuntimeParam is the longest limit accepted, in seconds — an overflow
	// guard for time.Duration, not a policy. It is about 290 years.
	maxRuntimeParam = math.MaxInt64/int64(time.Second) - int64(pageCapGrace/time.Second)

	// dialTimeout is short: either the upstream is there or it isn't. Matches
	// internal/proxy.
	dialTimeout = 10 * time.Second

	// responseHeaderTimeout must clear the worst realistic prompt-processing
	// delay. A 40K-context prefill on a large model can run well past thirty
	// seconds before llama.cpp emits its first byte, and cutting that off looks
	// like a broken server rather than a busy one. Matches internal/proxy.
	//
	// This is the bound that catches the wedge this file previously had no
	// answer for: a socket that accepts and then says nothing — llama.cpp
	// deadlocked, a GPU hang, or a firewall dropping rather than rejecting.
	// http.Client.Timeout cannot express it, because that clock covers the
	// streaming body too.
	//
	// The default only: the server sets reply_start_timeout_seconds from
	// config.toml through SetReplyStartTimeout.
	responseHeaderTimeout = 5 * time.Minute

	// idleTimeout bounds the gap BETWEEN chunks once a stream is flowing, not
	// the total duration. A long generation is healthy and may run for many
	// minutes; ten minutes of complete silence mid-stream is a dead upstream
	// that will never send its EOF. Matches internal/proxy.
	idleTimeout = 10 * time.Minute

	// maxJobBytes caps one job's buffer. A runaway upstream that never stops
	// emitting must not be able to exhaust memory.
	maxJobBytes = 128 << 20 // 128 MiB
)

// Why a job stopped, when the reason is ours rather than the caller's.
//
// These travel as context causes so the run loop can tell a watchdog trip from
// a user pressing stop. Both arrive as the same cancellation on the wire; only
// the cause distinguishes them, and reporting a timeout as "cancelled" would
// tell someone their own click stopped a generation they were waiting on.
var (
	errIdleUpstream = errors.New("upstream stopped sending mid-generation")
	errJobExpired   = errors.New("generation exceeded the maximum runtime")
	// The three ways a job is cancelled on purpose (1.8.2). Each one used to be
	// a bare cancel, so a page could not tell "a newer generation took the
	// model" from "somebody pressed Stop" -- and a lore pass needs to: the
	// first is retried on the next turn, quietly.
	errSuperseded = errors.New("a newer generation was requested")
	errCancelled  = errors.New("cancelled by the client")
	errShutdown   = errors.New("server shutting down")
)

// Causes, as a finished poll reports them in "cause" (1.8.2). The status says
// how a job ended; the cause says why.
const (
	CauseSuperseded = "superseded"  // a newer generation took the model
	CauseCancelled  = "cancelled"   // the page asked: Stop, or an ack of a live job
	CauseExpired    = "expired"     // its own runtime limit
	CauseStalled    = "stalled"     // the upstream went silent mid-stream
	CauseReplyStart = "reply_start" // the upstream never started answering
	CauseNotReady   = "not_ready"   // the model could not be woken or loaded
	CauseUpstream   = "upstream"    // the upstream refused it; see upstream_status
	CauseShutdown   = "shutdown"    // the server stopped
	CauseConnection = "connection"  // the connection to the model server failed
)

// keyRe is what a client-chosen job key may look like: a UUID or anything as
// plain. It is echoed into the log, so nothing else gets through.
var keyRe = regexp.MustCompile(`^[A-Za-z0-9_-]{8,64}$`)

// kindRe bounds ?kind=, which is informational apart from "lore".
var kindRe = regexp.MustCompile(`^[a-z]{1,16}$`)

// KindLore is a lore compression pass. Its runtime limit is the page's lore
// timeout, and the page runs no timer of its own against it, so it gets no
// pageCapGrace.
const KindLore = "lore"

// Job is one detached generation.
type Job struct {
	ID     string
	Thread string
	// Key is the client's idempotency key, if it sent one; Kind is ?kind=.
	Key  string
	Kind string
	// seq is a monotonic creation order, used to shed the oldest work first.
	seq uint64

	mu     sync.Mutex
	buf    bytes.Buffer
	status string
	errMsg string
	// cause and upstreamStatus say why a job ended (1.8.2); see Cause*.
	cause          string
	upstreamStatus int
	// loading is true from creation until the model is ready and the request
	// goes upstream. startedAt is stamped then, not at creation, so
	// updated_at - started_at stays the generation's own time and never
	// includes a model reload -- which is what it measured before 1.8.2 too,
	// when the job was only created after the reload.
	loading   bool
	startedAt int64
	updatedAt int64
	// finishedAt drives retention; zero while running.
	finishedAt time.Time

	cancel context.CancelCauseFunc
	// maxRuntime is the limit this job runs under, as the user set it (without
	// pageCapGrace), so a stop can say which limit it was. Zero means none.
	maxRuntime time.Duration
	// done is closed when the worker goroutine returns, which is strictly after
	// the upstream response body has been closed. That ordering is the whole
	// value of the channel: a superseding request waits on it to know llama.cpp
	// has seen the disconnect and freed its slot, rather than dispatching into a
	// server that is still holding the previous connection.
	done chan struct{}
}

func (j *Job) snapshot() (status, errMsg string, size int, startedAt, updatedAt int64) {
	j.mu.Lock()
	defer j.mu.Unlock()
	return j.status, j.errMsg, j.buf.Len(), j.startedAt, j.updatedAt
}

// read returns the raw byte window [from, from+max) of the spool, exactly as
// the 1.7 PowerShell server's poll branch did.
//
// No character alignment, deliberately. An earlier revision nudged the window
// to a rune boundary because the chunk went out as a JSON string and Go turns
// an invalid UTF-8 byte into U+FFFD on encode. base64 has no such problem, and
// the client is decoding with `new TextDecoder().decode(bytes, {stream: true})`
// (js/03-generation.js, makeStreamFeeder), which reassembles characters split
// across chunk boundaries on its own.
//
// Alignment is worse than merely redundant now: it could not represent a window
// containing no complete character, so it returned an empty chunk and left
// `next` at `from`. Bytes that are not UTF-8 at all — which base64 would carry
// perfectly — would stall the offset forever while the job streamed on, i.e.
// the same silent infinite poll that sending the wrong field name causes.
func (j *Job) read(from, max int) (chunk []byte, size, next int) {
	j.mu.Lock()
	defer j.mu.Unlock()

	all := j.buf.Bytes()
	size = len(all)
	if from > size {
		from = size
	}
	if from == size || max <= 0 {
		return nil, size, from
	}

	end := from + max
	if end > size {
		end = size
	}
	return all[from:end], size, end
}

func (j *Job) setStatus(status, errMsg string) {
	j.finish(status, errMsg, "", 0)
}

// finish records how a job ended. The first ending is the one that stands: a
// shutdown marks its jobs interrupted, and the worker noticing its cancelled
// context a moment later must not rewrite that as "cancelled" -- which until
// 1.8.2 it did, whichever of the two got there last.
func (j *Job) finish(status, errMsg, cause string, upstreamStatus int) {
	j.mu.Lock()
	defer j.mu.Unlock()
	if j.status != StatusRunning && j.status != "" {
		return
	}
	j.status = status
	if errMsg != "" {
		j.errMsg = errMsg
	}
	if cause != "" {
		j.cause = cause
	}
	if upstreamStatus != 0 {
		j.upstreamStatus = upstreamStatus
	}
	j.loading = false
	j.updatedAt = time.Now().Unix()
	if status != StatusRunning {
		j.finishedAt = time.Now()
	}
}

// dispatched marks the model ready and the request on its way upstream.
func (j *Job) dispatched() {
	j.mu.Lock()
	defer j.mu.Unlock()
	now := time.Now().Unix()
	j.loading = false
	j.startedAt = now
	j.updatedAt = now
}

// details is what 1.8.2 added to a poll, kept apart from snapshot so the
// tests and callers that read snapshot did not all have to change.
func (j *Job) details() (cause string, upstreamStatus int, loading bool) {
	j.mu.Lock()
	defer j.mu.Unlock()
	return j.cause, j.upstreamStatus, j.loading
}

// stop cancels the job's context with a reason, if it has one.
func (j *Job) stop(why error) {
	j.mu.Lock()
	cancel := j.cancel
	j.mu.Unlock()
	if cancel != nil {
		cancel(why)
	}
}

func (j *Job) write(p []byte) (int, error) {
	j.mu.Lock()
	defer j.mu.Unlock()
	if j.buf.Len()+len(p) > maxJobBytes {
		return 0, fmt.Errorf("generation exceeded %d bytes", maxJobBytes)
	}
	return j.buf.Write(p)
}

// Manager owns the live jobs.
type Manager struct {
	// Acquire is set before serving. Release runs after the upstream closes.
	Acquire func() (func(), error)

	llmURL string
	apiKey string

	maxConcurrent int
	maxAge        time.Duration

	// idle is the tolerated gap between chunks once a stream is flowing.
	// maxRuntime caps a job whose request named no limit of its own; it is
	// zero — no cap — in production since 1.7.7, and exists so tests can drive
	// the cap path without a request. capGrace is pageCapGrace. All three are
	// fields rather than constants so tests can shrink them to observable
	// lengths.
	idle       time.Duration
	maxRuntime time.Duration
	capGrace   time.Duration
	// replyStart is the first-byte bound the client was built with, kept so a
	// timeout can say how long it waited.
	replyStart time.Duration

	client *http.Client

	nextSeq atomic.Uint64

	mu   sync.Mutex
	jobs map[string]*Job
	// byKey finds a job by the key its POST carried (1.8.2). Entries leave
	// with their job: on DELETE, or when retention sweeps it.
	byKey       map[string]string
	closed      bool
	cleanupStop chan struct{}
}

// newJobClient builds the streaming client with its dial and first-byte bounds.
//
// Separated from NewManager so tests can rebuild it with windows short enough
// to observe. A watchdog whose only proof is a five-minute test is a watchdog
// nobody runs.
func newJobClient(dial, header time.Duration) *http.Client {
	return &http.Client{
		Transport: &http.Transport{
			DialContext: (&net.Dialer{
				Timeout:   dial,
				KeepAlive: 30 * time.Second,
			}).DialContext,
			ResponseHeaderTimeout: header,
			IdleConnTimeout:       90 * time.Second,
			// The stream is SSE and uncompressed; asking for gzip would only
			// add work and defeat incremental reads.
			DisableCompression: true,
			ForceAttemptHTTP2:  false,
		},
	}
}

func NewManager(llmURL, apiKey string, maxConcurrent, maxAgeHours int) *Manager {
	m := &Manager{
		llmURL:        llmURL,
		apiKey:        apiKey,
		maxConcurrent: maxConcurrent,
		maxAge:        time.Duration(maxAgeHours) * time.Hour,
		idle:          idleTimeout,
		maxRuntime:    0, // no cap unless the request asks for one
		capGrace:      pageCapGrace,
		// No overall client timeout: a generation legitimately runs for a long
		// time, and http.Client.Timeout covers the whole request INCLUDING the
		// streaming body read, so any value large enough for a long generation
		// is too large to catch a wedged upstream.
		//
		// The bounds are staged instead, matching internal/proxy: a short dial,
		// a generous wait for the first byte, and a watchdog on the gap between
		// chunks (see run). A total cap applies only when the user set one.
		client:      newJobClient(dialTimeout, responseHeaderTimeout),
		replyStart:  responseHeaderTimeout,
		jobs:        make(map[string]*Job),
		byKey:       make(map[string]string),
		cleanupStop: make(chan struct{}),
	}
	go m.cleanupLoop(time.Minute)
	return m
}

// SetReplyStartTimeout sets how long a reply may take to start: the wait for
// llama.cpp's first byte, while it reads the prompt (reply_start_timeout_seconds
// in config.toml). Call it before serving.
func (m *Manager) SetReplyStartTimeout(d time.Duration) {
	if d <= 0 {
		return
	}
	m.client = newJobClient(dialTimeout, d)
	m.replyStart = d
}

// ReplyStartTimeout is the first-byte bound in force.
func (m *Manager) ReplyStartTimeout() time.Duration { return m.replyStart }

// isReplyStartTimeout reports the transport's first-byte timeout. net/http
// does not export that error, so its text is the only handle on it.
func isReplyStartTimeout(err error) bool {
	return err != nil && strings.Contains(err.Error(), "timeout awaiting response headers")
}

// Expired results must be reclaimed even if nobody starts another reply.
// Running work and results still inside the recovery window are untouched.
func (m *Manager) cleanupLoop(interval time.Duration) {
	ticker := time.NewTicker(interval)
	defer ticker.Stop()
	for {
		select {
		case <-ticker.C:
			m.sweep()
		case <-m.cleanupStop:
			return
		}
	}
}

// Shutdown cancels every running job. On restart they would have been reported
// as interrupted anyway; cancelling explicitly frees the upstream slots.
func (m *Manager) Shutdown() {
	m.mu.Lock()
	if !m.closed && m.cleanupStop != nil {
		close(m.cleanupStop)
	}
	m.closed = true
	defer m.mu.Unlock()
	for _, j := range m.jobs {
		j.mu.Lock()
		running := j.status == StatusRunning
		hasCancel := j.cancel != nil
		j.mu.Unlock()
		if running && hasCancel {
			j.stop(errShutdown)
			j.finish(StatusInterrupted, "server shutting down mid-generation", CauseShutdown, 0)
		}
	}
}

// sweep drops finished jobs past the retention window.
func (m *Manager) sweep() {
	cutoff := time.Now().Add(-m.maxAge)
	m.mu.Lock()
	defer m.mu.Unlock()
	for id, j := range m.jobs {
		j.mu.Lock()
		expired := !j.finishedAt.IsZero() && j.finishedAt.Before(cutoff)
		j.mu.Unlock()
		if expired {
			delete(m.jobs, id)
			m.forgetKeyLocked(j)
		}
	}
}

// forgetKeyLocked drops a job's key. m.mu must be held.
func (m *Manager) forgetKeyLocked(j *Job) {
	if j.Key != "" && m.byKey[j.Key] == j.ID {
		delete(m.byKey, j.Key)
	}
}

func (m *Manager) runningCount() int {
	return len(m.running())
}

// running lists the live jobs, oldest first. Ordering matters to supersede,
// which sheds the longest-running work when it has to choose.
func (m *Manager) running() []*Job {
	m.mu.Lock()
	defer m.mu.Unlock()

	var live []*Job
	for _, j := range m.jobs {
		j.mu.Lock()
		if j.status == StatusRunning {
			live = append(live, j)
		}
		j.mu.Unlock()
	}
	sort.Slice(live, func(a, b int) bool { return live[a].seq < live[b].seq })
	return live
}

// supersedeTimeout bounds the wait for a cancelled generation to let go of its
// upstream socket.
//
// Upstream's equivalent is 2.5s, chosen because PowerShell's accept loop is
// single-threaded and the whole server stalls for the duration. Nothing else is
// blocked here — only the goroutine serving this one POST — so the bound is
// picked from what it is actually waiting for: an HTTP connection teardown,
// which is milliseconds when it works at all. Five seconds is long enough that
// reaching it means something is genuinely wrong, and short enough that the
// user still gets an answer either way.
const supersedeTimeout = 5 * time.Second

// supersede makes room for a new generation by cancelling the oldest live ones,
// and waits for them to actually let go.
//
// This replaces a 429. Both halves of that answer were wrong. llama-server runs
// one slot, so a cap of four only bought a queue it could not serve: press Stop,
// send again, and the new request sat behind a generation nobody was reading
// because llama-server had not noticed the disconnect yet. Do it a few more
// times and four stacked generations fought over one slot until they drained.
// And a refusal is not what someone who just pressed Send wants — they plainly
// want the new generation and not the old one.
//
// The wait is the part that matters. Cancelling and dispatching immediately
// would put the new request in the queue behind a connection llama.cpp has not
// finished tearing down, which is precisely the stall this removes.
//
// Returns false if the wait ran out. The caller dispatches anyway: the contexts
// are cancelled and those goroutines are dying, and refusing the user's
// generation on top of a slow teardown helps nobody.
func (m *Manager) supersede() bool {
	live := m.running()
	surplus := len(live) - m.maxConcurrent + 1
	if surplus <= 0 {
		return true
	}
	if surplus > len(live) {
		surplus = len(live)
	}
	shed := live[:surplus]

	for _, j := range shed {
		j.stop(errSuperseded)
		log.Printf("[jobs] superseding %s -- a new generation was requested", j.ID)
	}

	deadline := time.After(supersedeTimeout)
	for _, j := range shed {
		select {
		case <-j.done:
		case <-deadline:
			// A job still waiting for the model holds no connection yet; it
			// lets go as soon as the load it is waiting on returns.
			if _, _, loading := j.details(); loading {
				log.Printf("[jobs] %s is still waiting for the model; dispatching anyway", j.ID)
			} else {
				log.Printf("[jobs] %s did not release its upstream connection within %s; dispatching anyway",
					j.ID, supersedeTimeout)
			}
			return false
		}
	}
	return true
}

func (m *Manager) get(id string) (*Job, bool) {
	m.mu.Lock()
	defer m.mu.Unlock()
	j, ok := m.jobs[id]
	return j, ok
}

func newJobID() (string, error) {
	raw := make([]byte, 16)
	if _, err := rand.Read(raw); err != nil {
		return "", err
	}
	return hex.EncodeToString(raw), nil
}

// --- Worker ----------------------------------------------------------------

func (m *Manager) run(ctx context.Context, job *Job, body []byte) {
	// Registered first, so it runs last — after the deferred resp.Body.Close()
	// below. Whoever is waiting on done needs the socket gone, not merely the
	// context cancelled.
	defer close(job.done)
	defer job.stop(nil)

	// The stall context must wrap the request, not just the read loop. It is
	// created here, before the request is built, because cancelling a context
	// the request was not made with does nothing at all: the socket stays open
	// and Read goes on blocking. An earlier arrangement of this had the
	// watchdog firing correctly into the void.
	ctx, stalled := context.WithCancelCause(ctx)
	defer stalled(nil)

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, m.llmURL+"/v1/chat/completions", bytes.NewReader(body))
	if err != nil {
		job.setStatus(StatusError, err.Error())
		return
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "text/event-stream")
	if m.apiKey != "" {
		req.Header.Set("Authorization", "Bearer "+m.apiKey)
	}

	resp, err := m.client.Do(req)
	if err != nil {
		status, msg, cause := m.terminalFailure(ctx, err, job.maxRuntime)
		job.finish(status, msg, cause, 0)
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		// Surface llama.cpp's own error body — far more actionable than a
		// generic failure.
		detail, _ := io.ReadAll(io.LimitReader(resp.Body, 4096))
		msg := fmt.Sprintf("upstream HTTP %d", resp.StatusCode)
		if len(detail) > 0 {
			msg += ": " + string(detail)
		}
		// The status code rides along on its own (1.8.2): a lore pass refits
		// its prompt after a 400 and waits out a 503, and parsing either out
		// of the message would break the first time the wording changed.
		job.finish(StatusError, msg, CauseUpstream, resp.StatusCode)
		return
	}

	// From here the response headers have arrived, so ResponseHeaderTimeout is
	// spent and nothing else bounds the wait between chunks. A stream that
	// stops mid-generation — llama.cpp crashing, a GPU hang, a dropped route —
	// leaves Read blocked with no error to report, which is the shape of hang
	// this whole path exists to prevent. The watchdog starts only now, so a
	// long prompt-processing pause before the first byte is not mistaken for a
	// stalled stream.
	progress := newProgressClock()
	go watchForStall(ctx, progress, m.idle, stalled)

	buf := make([]byte, 8192)
	for {
		n, readErr := resp.Body.Read(buf)
		if n > 0 {
			progress.mark()
			if _, err := job.write(buf[:n]); err != nil {
				job.setStatus(StatusError, err.Error())
				return
			}
		}
		if readErr != nil {
			if readErr == io.EOF {
				job.finish(StatusDone, "", "", 0)
				return
			}
			// A cancelled context surfaces here as a read error on the closed
			// connection; report the cause, not the symptom.
			status, msg, cause := m.terminalFailure(ctx, readErr, job.maxRuntime)
			job.finish(status, msg, cause, 0)
			return
		}
	}
}

// terminalFailure decides what a failed request or read means to the person
// waiting on it.
//
// The context's cause is consulted before its error, because every one of these
// arrives as the same cancellation at the socket. Only the cause separates "you
// pressed stop" from "we gave up on a silent upstream", and the previous
// version of this code reported both as "cancelled" — which told a user their
// own click had stopped a generation that in fact died on its own, and left the
// real failure unrecorded anywhere.
func (m *Manager) terminalFailure(ctx context.Context, err error, limit time.Duration) (status, message, cause string) {
	switch why := context.Cause(ctx); {
	case errors.Is(why, errIdleUpstream):
		return StatusError, fmt.Sprintf(
			"the model server stopped sending after %s. It may have crashed or run out of memory -- check the llama-server log.",
			m.idle), CauseStalled

	case errors.Is(why, errJobExpired):
		// limit is the job's own, as the user set it -- not a server constant.
		return StatusError, fmt.Sprintf(
			"this generation ran past its %s runtime limit and was stopped. The limit is set in CONFIG.", limit), CauseExpired

	case errors.Is(why, errSuperseded):
		return StatusCancelled, "", CauseSuperseded

	case errors.Is(why, errShutdown):
		return StatusInterrupted, "server shutting down mid-generation", CauseShutdown

	case ctx.Err() != nil:
		// A plain cancellation: the caller asked for it.
		return StatusCancelled, "", CauseCancelled

	case isReplyStartTimeout(err):
		return StatusError, fmt.Sprintf(
			"the model did not start replying within %s. Reading a long prompt on a slow or CPU-only machine can take longer: "+
				"raise reply_start_timeout_seconds in config.toml (CONFIG > Config File) and restart GobboNet.", m.replyStart), CauseReplyStart
	}
	// The connection itself failed: refused, reset or dropped.
	return StatusError, err.Error(), CauseConnection
}

// progressClock records when the stream last moved.
type progressClock struct{ last atomic.Int64 }

func newProgressClock() *progressClock {
	p := &progressClock{}
	p.mark()
	return p
}

func (p *progressClock) mark() { p.last.Store(time.Now().UnixNano()) }

func (p *progressClock) idleFor() time.Duration {
	return time.Since(time.Unix(0, p.last.Load()))
}

// watchForStall cancels the stream when nothing has arrived for idleTimeout.
//
// It ticks rather than sleeping for the full window so that a stall is noticed
// within a quarter of it, and exits with the context so a healthy job does not
// leave a goroutine behind.
func watchForStall(ctx context.Context, p *progressClock, idle time.Duration, stalled context.CancelCauseFunc) {
	t := time.NewTicker(idle / 4)
	defer t.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-t.C:
			if p.idleFor() >= idle {
				stalled(errIdleUpstream)
				return
			}
		}
	}
}

// --- HTTP ------------------------------------------------------------------

// Handle serves every /llm/jobs* route.
func (m *Manager) Handle(w http.ResponseWriter, r *http.Request) {
	path := r.URL.Path

	if path == "/llm/jobs" {
		m.handleCreate(w, r)
		return
	}

	match := jobPathRe.FindStringSubmatch(path)
	if match == nil {
		httpx.WriteJSON(w, r, http.StatusNotFound, map[string]string{
			"error": "bad jobs path",
			"path":  path,
		})
		return
	}

	id, isCancel := match[1], match[2] != ""
	job, ok := m.get(id)
	if !ok {
		httpx.WriteJSON(w, r, http.StatusNotFound, map[string]string{
			"error": "unknown job",
			"id":    id,
		})
		return
	}

	switch {
	case isCancel:
		m.handleCancel(w, r, job)
	case r.Method == http.MethodDelete:
		m.handleDelete(w, r, job)
	case r.Method == http.MethodGet || r.Method == http.MethodHead:
		m.handlePoll(w, r, job)
	default:
		httpx.Error(w, r, http.StatusMethodNotAllowed, "GET, POST /cancel, or DELETE")
	}
}

func (m *Manager) handleCreate(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet || r.Method == http.MethodHead {
		// GET /llm/jobs?key= (1.8.2). Without a key there is nothing to list:
		// the bare route stays POST-only, as it always was.
		if r.URL.Query().Has("key") {
			m.handleLookup(w, r)
			return
		}
	}
	if r.Method != http.MethodPost {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "POST only, or GET with ?key=")
		return
	}

	m.sweep()

	body, err := io.ReadAll(io.LimitReader(r.Body, 64<<20))
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusBadRequest, "could not read body", err.Error())
		return
	}
	if !json.Valid(body) {
		httpx.Error(w, r, http.StatusBadRequest, "body is not valid JSON")
		return
	}

	q := r.URL.Query()
	key := q.Get("key")
	if key != "" && !keyRe.MatchString(key) {
		httpx.Error(w, r, http.StatusBadRequest, "key must be 8 to 64 letters, digits, '-' or '_'")
		return
	}
	kind := q.Get("kind")
	if kind != "" && !kindRe.MatchString(kind) {
		httpx.Error(w, r, http.StatusBadRequest, "kind must be a short lowercase word")
		return
	}

	// The user's runtime limit, when the page sent one (roadmap 1.7.7 #4).
	// Parsed here, with the body, so a malformed value is refused before
	// supersede() below can touch the generation already running. 0 means no
	// limit, the same as leaving it out; anything else unreadable is an error
	// rather than a silent "no limit".
	limit, deadline := m.maxRuntime, m.maxRuntime
	if v := q.Get("max_runtime_s"); v != "" {
		n, perr := strconv.ParseInt(v, 10, 64)
		if perr != nil || n < 0 || n > maxRuntimeParam {
			httpx.Error(w, r, http.StatusBadRequest,
				"max_runtime_s must be a whole number of seconds, 0 for no limit")
			return
		}
		limit = time.Duration(n) * time.Second
		deadline = 0
		if limit > 0 {
			deadline = limit
			// The grace exists so the page's own stop lands first. A lore
			// pass has no page timer -- the server's clock is the only one --
			// so it gets none.
			if kind != KindLore {
				deadline += m.capGrace
			}
		}
	}

	// The same key is the same job. A page that sent this POST, lost the
	// answer and sent it again must not start a second generation -- or
	// supersede the first, which is its own.
	if key != "" {
		m.mu.Lock()
		existingID, seen := m.byKey[key]
		existing := m.jobs[existingID]
		m.mu.Unlock()
		if seen && existing != nil {
			status, _, _, _, _ := existing.snapshot()
			httpx.WriteJSON(w, r, http.StatusOK, map[string]any{
				"id":       existing.ID,
				"status":   status,
				"existing": true,
			})
			return
		}
	}

	// After the body is known good, not before: a malformed request must not be
	// able to kill a generation the user is actually reading. Upstream sheds
	// first and parses second, which makes a client bug destructive.
	m.supersede()

	id, err := newJobID()
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "could not allocate job id", err.Error())
		return
	}

	// Optional ?thread=<id> rides along in the status. Purely informational —
	// the request body stays a byte-exact payload.
	now := time.Now().Unix()
	ctx, cancel := context.WithCancelCause(context.Background())
	job := &Job{
		ID:     id,
		Thread: q.Get("thread"),
		Key:    key,
		Kind:   kind,
		// seq, not startedAt, orders jobs for supersede: startedAt is unix
		// seconds and two generations started in the same second would sort
		// arbitrarily, which at a cap above 1 could shed the newer one.
		seq:        m.nextSeq.Add(1),
		status:     StatusRunning,
		loading:    true,
		updatedAt:  now,
		cancel:     cancel,
		maxRuntime: limit,
		done:       make(chan struct{}),
	}

	// Published before the model is woken, never after a shutdown. A job that
	// is waiting for a reload is a job: a page that lost this POST's answer
	// finds it by key, a poll says it is loading, and a newer generation can
	// supersede it.
	m.mu.Lock()
	if m.closed {
		m.mu.Unlock()
		cancel(errShutdown)
		httpx.Error(w, r, http.StatusServiceUnavailable, "server is shutting down")
		return
	}
	m.jobs[id] = job
	if key != "" {
		if m.byKey == nil {
			m.byKey = make(map[string]string)
		}
		m.byKey[key] = id
	}
	m.mu.Unlock()

	go m.start(ctx, job, body, deadline)

	what := "started"
	if kind != "" {
		what = "started " + kind
	}
	log.Printf("[jobs] %s %s (thread=%q, %d bytes of request)", what, id, job.Thread, len(body))
	httpx.WriteJSON(w, r, http.StatusAccepted, map[string]string{
		"id":     id,
		"status": StatusRunning,
	})
}

// start wakes the model, if it is stood down, and then runs the job.
//
// This used to happen inside the POST, which then took as long as a reload --
// up to model_load_timeout_seconds -- to answer. A phone that went to sleep in
// that window lost the answer and with it the job id, and the runtime limit
// was already counting while the model loaded, so the first lore pass after a
// stand-down could time out before it began. Now the POST answers at once, the
// wait is the job's, and the limit starts only when the model is ready.
//
// A model that cannot be woken fails the job with the reason, rather than the
// POST with a 503; the page reads it the way it reads any failed job.
func (m *Manager) start(ctx context.Context, job *Job, body []byte, deadline time.Duration) {
	var release func()
	if m.Acquire != nil {
		r, err := m.Acquire()
		if err != nil {
			job.finish(StatusError, "the model could not be loaded: "+err.Error(), CauseNotReady, 0)
			job.stop(nil)
			close(job.done)
			return
		}
		release = r
	}
	if release != nil {
		defer release()
	}

	// Superseded, stopped or shut down while it waited: it never reaches the
	// model, and it says why.
	if ctx.Err() != nil {
		status, msg, cause := m.terminalFailure(ctx, ctx.Err(), job.maxRuntime)
		job.finish(status, msg, cause, 0)
		close(job.done)
		return
	}

	job.dispatched()
	// WithTimeoutCause, not WithTimeout: hitting the cap is a failure the user
	// needs told about, and without a cause it is indistinguishable at the
	// socket from them pressing stop. No limit, no deadline at all.
	if deadline > 0 {
		var stop context.CancelFunc
		ctx, stop = context.WithTimeoutCause(ctx, deadline, errJobExpired)
		defer stop()
	}
	m.run(ctx, job, body)
}

// handleLookup is GET /llm/jobs?key=<key>: the job a key started, as a poll
// with no bytes would describe it. 404 when no job carries the key -- it was
// never received, or it has been acknowledged or swept since.
func (m *Manager) handleLookup(w http.ResponseWriter, r *http.Request) {
	key := r.URL.Query().Get("key")
	if !keyRe.MatchString(key) {
		httpx.Error(w, r, http.StatusBadRequest, "key must be 8 to 64 letters, digits, '-' or '_'")
		return
	}
	m.mu.Lock()
	id := m.byKey[key]
	job := m.jobs[id]
	m.mu.Unlock()
	if job == nil {
		httpx.WriteJSON(w, r, http.StatusNotFound, map[string]string{"error": "unknown job key"})
		return
	}
	httpx.WriteJSON(w, r, http.StatusOK, m.describe(job, nil, 0, 0))
}

func (m *Manager) handleCancel(w http.ResponseWriter, r *http.Request, job *Job) {
	if r.Method != http.MethodPost {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "POST only")
		return
	}
	// Cancelling the context aborts the upstream request, which frees the
	// llama.cpp slot immediately rather than at the end of the generation.
	job.stop(errCancelled)
	log.Printf("[jobs] cancel requested: %s", job.ID)
	httpx.WriteJSON(w, r, http.StatusOK, map[string]string{
		"id":     job.ID,
		"status": "cancelling",
	})
}

func (m *Manager) handleDelete(w http.ResponseWriter, r *http.Request, job *Job) {
	status, _, _, _, _ := job.snapshot()
	if status == StatusRunning {
		// Ack for a live job: cancel and let the worker wind down. The retention
		// sweep (or a later DELETE) collects it.
		job.stop(errCancelled)
		httpx.WriteJSON(w, r, http.StatusAccepted, map[string]string{
			"id":     job.ID,
			"status": "cancelling",
		})
		return
	}

	m.mu.Lock()
	delete(m.jobs, job.ID)
	m.forgetKeyLocked(job)
	m.mu.Unlock()

	httpx.WriteJSON(w, r, http.StatusOK, map[string]string{
		"id":     job.ID,
		"status": "deleted",
	})
}

func (m *Manager) handlePoll(w http.ResponseWriter, r *http.Request, job *Job) {
	from := intParam(r, "from", 0)
	if from < 0 {
		from = 0
	}
	max := intParam(r, "max", maxPollBytes)
	if max < 0 {
		max = 0
	}
	if max > maxPollBytes {
		max = maxPollBytes
	}

	chunk, size, next := job.read(from, max)
	httpx.WriteJSON(w, r, http.StatusOK, m.describe(job, chunk, size, next))
}

// describe is a poll's answer: the job's state, and a window of its bytes.
// handleLookup sends the same envelope with no bytes.
func (m *Manager) describe(job *Job, chunk []byte, size, next int) map[string]any {
	status, errMsg, total, startedAt, updatedAt := job.snapshot()
	if chunk == nil && size == 0 && next == 0 {
		size = total
	}
	cause, upstreamStatus, loading := job.details()

	out := map[string]any{
		"id":     job.ID,
		"status": status,
		"size":   size,
		"next":   next,
	}

	if len(chunk) > 0 {
		// base64, and NOT a plain JSON string, because chunk_b64 is the wire
		// contract the 1.7 PowerShell server defined and the stock frontend is the only
		// client: js/03-generation.js reads j.chunk_b64 and nothing else.
		//
		// Sending UTF-8 directly does save the 33% base64 overhead, and an
		// earlier revision of this file did exactly that. Do not restore it.
		// The frontend does not error on an unknown payload shape — it sees no
		// chunk_b64, leaves `offset` where it was, computes drained = offset >=
		// size as false, and polls forever against a job that is streaming
		// perfectly well. The reply never appears and nothing is logged
		// anywhere. A wire-format opinion is not worth a silent hang.
		out["chunk_b64"] = base64.StdEncoding.EncodeToString(chunk)
	}

	if errMsg != "" {
		out["error"] = errMsg
	}
	// started_at is stamped when the model is ready and the request goes
	// upstream; updated_at when the worker records the terminal status -- so
	// (updated_at - started_at) is the generation's true duration even for
	// replies that finished while no tab was attached.
	if startedAt != 0 {
		out["started_at"] = startedAt
	}
	if updatedAt != 0 {
		out["updated_at"] = updatedAt
	}
	// 1.8.2: what the job is doing while it runs, and why it stopped.
	if status == StatusRunning {
		if loading {
			out["phase"] = "loading"
		} else {
			out["phase"] = "generating"
		}
	}
	if cause != "" {
		out["cause"] = cause
	}
	if upstreamStatus != 0 {
		out["upstream_status"] = upstreamStatus
	}
	if job.Kind != "" {
		out["kind"] = job.Kind
	}
	return out
}

func intParam(r *http.Request, name string, def int) int {
	raw := r.URL.Query().Get(name)
	if raw == "" {
		return def
	}
	n, err := strconv.Atoi(raw)
	if err != nil {
		return def
	}
	return n
}
