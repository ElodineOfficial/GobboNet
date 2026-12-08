package jobs

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

func TestDetachedGenerationHoldsActivityUntilWorkerEnds(t *testing.T) {
	started := make(chan struct{})
	finished := make(chan struct{})
	up := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		io.Copy(io.Discard, r.Body)
		close(started)
		<-r.Context().Done()
		close(finished)
	}))
	defer up.Close()
	m := NewManager(up.URL, "", 1, 1)
	defer m.Shutdown()
	var active atomic.Int32
	released := make(chan struct{})
	m.Acquire = func() (func(), error) { active.Add(1); return func() { active.Add(-1); close(released) }, nil }
	rec := httptest.NewRecorder()
	m.Handle(rec, httptest.NewRequest("POST", "/llm/jobs", strings.NewReader(`{"messages":[]}`)))
	if rec.Code != 202 {
		t.Fatal(rec.Code, rec.Body.String())
	}
	select {
	case <-started:
	case <-time.After(time.Second):
		t.Fatal("worker did not start")
	}
	if active.Load() != 1 {
		t.Fatal("HTTP 202 released active generation")
	}
	m.Shutdown()
	select {
	case <-released:
	case <-time.After(2 * time.Second):
		t.Fatal("worker did not release activity")
	}
	select {
	case <-finished:
	case <-time.After(time.Second):
		t.Fatal("upstream did not close")
	}
	if active.Load() != 0 {
		t.Fatal("activity leak")
	}
}

// Invalid input must not wake the model. A wake that fails fails the job, with
// the reason, rather than the POST (1.8.2): the POST answers at once, so a page
// that slept through a reload still has the job id, and a poll says why the job
// ended where a 503 used to.
func TestInvalidJobDoesNotWakeAndFailedWakeFailsTheJob(t *testing.T) {
	m := NewManager("http://127.0.0.1:1", "", 1, 1)
	defer m.Shutdown()
	var calls atomic.Int32
	m.Acquire = func() (func(), error) { calls.Add(1); return nil, errors.New("test wake failure") }
	bad := httptest.NewRecorder()
	m.Handle(bad, httptest.NewRequest("POST", "/llm/jobs", strings.NewReader("invalid")))
	if bad.Code != 400 || calls.Load() != 0 {
		t.Fatalf("invalid input: status=%d calls=%d, want 400 and no wake", bad.Code, calls.Load())
	}
	rec := httptest.NewRecorder()
	m.Handle(rec, httptest.NewRequest("POST", "/llm/jobs", strings.NewReader(`{}`)))
	if rec.Code != 202 {
		t.Fatalf("create: status=%d, want 202 (%s)", rec.Code, rec.Body)
	}
	var created struct {
		ID string `json:"id"`
	}
	json.Unmarshal(rec.Body.Bytes(), &created)
	status, errMsg := awaitTerminal(t, m, created.ID, 2*time.Second)
	if status != StatusError || !strings.Contains(errMsg, "test wake failure") {
		t.Fatalf("status=%q err=%q, want error naming the wake failure", status, errMsg)
	}
	if cause, _, loading := mustGet(t, m, created.ID).details(); cause != CauseNotReady || loading {
		t.Errorf("cause=%q loading=%v, want %q and no longer loading", cause, loading, CauseNotReady)
	}
	if calls.Load() != 1 {
		t.Errorf("wake attempted %d times, want 1", calls.Load())
	}
}
