package jobs

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

// 1.8.2: what a page needs to survive being frozen or discarded mid-request,
// which lore passes now rely on as replies already did. These pin the job key
// (same key, same job; found by key), the runtime clock starting once the model
// is ready, and the cause a finished job reports.

func post(t *testing.T, m *Manager, query, body string) (*httptest.ResponseRecorder, map[string]any) {
	t.Helper()
	rec := httptest.NewRecorder()
	m.Handle(rec, httptest.NewRequest(http.MethodPost, "/llm/jobs?"+query, strings.NewReader(body)))
	var out map[string]any
	json.Unmarshal(rec.Body.Bytes(), &out)
	return rec, out
}

func get(t *testing.T, m *Manager, path string) (*httptest.ResponseRecorder, map[string]any) {
	t.Helper()
	rec := httptest.NewRecorder()
	m.Handle(rec, httptest.NewRequest(http.MethodGet, path, nil))
	var out map[string]any
	json.Unmarshal(rec.Body.Bytes(), &out)
	return rec, out
}

const testKey = "0b7c3a1e-5d2f-4e6a-9b1c-2d3e4f5a6b7c"

func TestSameKeyIsTheSameJob(t *testing.T) {
	upstream := blockingUpstream(t)
	m := NewManager(upstream.URL, "", 1, 48)
	defer m.Shutdown()

	rec, first := post(t, m, "thread=t1&kind=lore&key="+testKey, `{"messages":[]}`)
	if rec.Code != http.StatusAccepted {
		t.Fatalf("first POST: got %d, want 202 (%s)", rec.Code, rec.Body)
	}
	id := first["id"].(string)
	waitForStatus(t, m, id, StatusRunning)

	// The page lost the answer and sends the same request again.
	rec, again := post(t, m, "thread=t1&kind=lore&key="+testKey, `{"messages":[]}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("repeat POST: got %d, want 200 (%s)", rec.Code, rec.Body)
	}
	if again["id"] != id || again["existing"] != true {
		t.Fatalf("repeat POST answered %v, want the first job (%s) marked existing", again, id)
	}
	// And it did not supersede its own first copy.
	time.Sleep(50 * time.Millisecond)
	if status, _, _, _, _ := mustGet(t, m, id).snapshot(); status != StatusRunning {
		t.Fatalf("the repeated POST killed the job it repeats: status %q", status)
	}
	if n := len(m.running()); n != 1 {
		t.Errorf("%d jobs running after a repeated POST, want 1", n)
	}
}

func TestJobIsFoundByKey(t *testing.T) {
	upstream := blockingUpstream(t)
	m := NewManager(upstream.URL, "", 1, 48)
	defer m.Shutdown()

	_, created := post(t, m, "kind=lore&key="+testKey, `{}`)
	id := created["id"].(string)

	rec, found := get(t, m, "/llm/jobs?key="+testKey)
	if rec.Code != http.StatusOK || found["id"] != id || found["status"] != StatusRunning {
		t.Fatalf("lookup: %d %v, want 200 with job %s running", rec.Code, found, id)
	}
	if found["kind"] != "lore" {
		t.Errorf("lookup kind = %v, want lore", found["kind"])
	}
	for _, field := range []string{"id", "status", "size", "next"} {
		if _, ok := found[field]; !ok {
			t.Errorf("lookup is missing %q; it is a poll envelope", field)
		}
	}

	if rec, _ := get(t, m, "/llm/jobs?key=ffffffff-0000-0000-0000-000000000000"); rec.Code != http.StatusNotFound {
		t.Errorf("unknown key: got %d, want 404", rec.Code)
	}
	if rec, _ := get(t, m, "/llm/jobs?key=../../etc"); rec.Code != http.StatusBadRequest {
		t.Errorf("malformed key: got %d, want 400", rec.Code)
	}
	if rec, _ := get(t, m, "/llm/jobs"); rec.Code != http.StatusMethodNotAllowed {
		t.Errorf("GET without a key: got %d, want 405 as before", rec.Code)
	}

	// Cancel, then acknowledge: the key goes with the job.
	rec = httptest.NewRecorder()
	m.Handle(rec, httptest.NewRequest(http.MethodPost, "/llm/jobs/"+id+"/cancel", nil))
	awaitTerminal(t, m, id, 2*time.Second)
	rec = httptest.NewRecorder()
	m.Handle(rec, httptest.NewRequest(http.MethodDelete, "/llm/jobs/"+id, nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("DELETE: got %d", rec.Code)
	}
	if rec, _ := get(t, m, "/llm/jobs?key="+testKey); rec.Code != http.StatusNotFound {
		t.Errorf("lookup after DELETE: got %d, want 404", rec.Code)
	}
	// A key that has been let go may start a new job.
	if rec, _ := post(t, m, "key="+testKey, `{}`); rec.Code != http.StatusAccepted {
		t.Errorf("re-used key after DELETE: got %d, want 202", rec.Code)
	}
}

func TestSweepForgetsKeys(t *testing.T) {
	m := &Manager{maxAge: time.Hour, jobs: map[string]*Job{
		"old": {ID: "old", Key: testKey, status: StatusDone, finishedAt: time.Now().Add(-2 * time.Hour)},
	}, byKey: map[string]string{testKey: "old"}}
	m.sweep()
	if _, ok := m.byKey[testKey]; ok {
		t.Error("a swept job's key still resolves")
	}
}

func TestBadKeyOrKindIsRefusedBeforeSupersede(t *testing.T) {
	upstream := blockingUpstream(t)
	m := NewManager(upstream.URL, "", 1, 48)
	defer m.Shutdown()
	firstID, _ := createJob(t, m)
	waitForStatus(t, m, firstID, StatusRunning)

	for _, q := range []string{"key=short", "key=" + strings.Repeat("a", 65), "key=a%20b%20c%20d%20e", "kind=Lore", "kind=lore%0Ax"} {
		if rec, _ := post(t, m, q, `{}`); rec.Code != http.StatusBadRequest {
			t.Errorf("%s: got %d, want 400", q, rec.Code)
		}
	}
	time.Sleep(50 * time.Millisecond)
	if status, _, _, _, _ := mustGet(t, m, firstID).snapshot(); status != StatusRunning {
		t.Errorf("a refused request killed the live generation: %q", status)
	}
}

// The POST answers before the model is awake, polls say it is loading, and the
// runtime limit starts only once it is ready. Before 1.8.2 the clock started
// before the wake, so the first lore pass after a stand-down could time out
// before the model had written a word.
func TestRuntimeClockStartsWhenTheModelIsReady(t *testing.T) {
	var dispatched atomic.Int32
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		dispatched.Add(1)
		w.Header().Set("Content-Type", "text/event-stream")
		w.WriteHeader(http.StatusOK)
		for i := 0; i < 5; i++ { // ~0.5 s of reply
			time.Sleep(100 * time.Millisecond)
			fmt.Fprint(w, "data: {\"choices\":[{\"delta\":{\"content\":\"x\"}}]}\n\n")
			w.(http.Flusher).Flush()
		}
	}))
	defer upstream.Close()

	m := NewManager(upstream.URL, "", 1, 48)
	defer m.Shutdown()
	m.idle = 30 * time.Second
	m.capGrace = 0
	wake := make(chan struct{})
	m.Acquire = func() (func(), error) { <-wake; return func() {}, nil }

	began := time.Now()
	rec, created := post(t, m, "thread=t1&kind=lore&max_runtime_s=1&key="+testKey, `{"messages":[]}`)
	if rec.Code != http.StatusAccepted {
		t.Fatalf("create: %d %s", rec.Code, rec.Body)
	}
	if took := time.Since(began); took > 500*time.Millisecond {
		t.Fatalf("the POST waited %s for the model; it must answer at once", took)
	}
	id := created["id"].(string)

	_, poll := get(t, m, "/llm/jobs/"+id+"?from=0")
	if poll["status"] != StatusRunning || poll["phase"] != "loading" {
		t.Fatalf("while the model loads: %v, want running and phase loading", poll)
	}
	if _, ok := poll["started_at"]; ok {
		t.Error("started_at is set while the model is still loading")
	}

	// A 1.5 s reload: longer than the job's whole 1 s limit.
	time.Sleep(1500 * time.Millisecond)
	if status, _, _, _, _ := mustGet(t, m, id).snapshot(); status != StatusRunning {
		t.Fatalf("the reload counted against the runtime limit: status %q", status)
	}
	close(wake)

	status, errMsg := awaitTerminal(t, m, id, 5*time.Second)
	if status != StatusDone {
		t.Fatalf("status %q (%s), want done: a 0.5 s reply fits a 1 s limit that starts after the reload", status, errMsg)
	}
	if dispatched.Load() != 1 {
		t.Errorf("upstream called %d times, want 1", dispatched.Load())
	}
	_, final := get(t, m, "/llm/jobs/"+id+"?from=0&max=0")
	if _, ok := final["phase"]; ok {
		t.Error("a finished job still reports a phase")
	}
	if _, ok := final["started_at"]; !ok {
		t.Error("a finished job has no started_at")
	}
}

// A lore pass has no page timer racing the server's, so its limit gets no
// grace; a reply's still does.
func TestLoreLimitHasNoGrace(t *testing.T) {
	upstream := streamingUpstream(t, 50*time.Millisecond, 200)
	m := NewManager(upstream.URL, "", 4, 24)
	defer m.Shutdown()
	m.idle = 30 * time.Second
	m.capGrace = 2 * time.Second

	start := time.Now()
	id, _ := startJobQuery(t, m, "kind=lore&max_runtime_s=1")
	status, errMsg := awaitTerminal(t, m, id, 5*time.Second)
	if status != StatusError {
		t.Fatalf("status %q, want error at the limit", status)
	}
	if elapsed := time.Since(start); elapsed > 2500*time.Millisecond {
		t.Errorf("lore pass stopped after %s: it was given the page grace", elapsed)
	}
	if cause, _, _ := mustGet(t, m, id).details(); cause != CauseExpired {
		t.Errorf("cause %q, want %q", cause, CauseExpired)
	}
	if !strings.Contains(errMsg, "1s runtime limit") {
		t.Errorf("message %q does not name the limit", errMsg)
	}
}

func TestCauses(t *testing.T) {
	t.Run("superseded", func(t *testing.T) {
		upstream := blockingUpstream(t)
		m := NewManager(upstream.URL, "", 1, 48)
		defer m.Shutdown()
		first, _ := createJob(t, m)
		waitForStatus(t, m, first, StatusRunning)
		createJob(t, m)
		waitForStatus(t, m, first, StatusCancelled)
		if cause, _, _ := mustGet(t, m, first).details(); cause != CauseSuperseded {
			t.Errorf("cause %q, want %q", cause, CauseSuperseded)
		}
	})
	t.Run("cancelled", func(t *testing.T) {
		upstream := blockingUpstream(t)
		m := NewManager(upstream.URL, "", 1, 48)
		defer m.Shutdown()
		id, _ := createJob(t, m)
		waitForStatus(t, m, id, StatusRunning)
		rec := httptest.NewRecorder()
		m.Handle(rec, httptest.NewRequest(http.MethodPost, "/llm/jobs/"+id+"/cancel", nil))
		waitForStatus(t, m, id, StatusCancelled)
		_, poll := get(t, m, "/llm/jobs/"+id)
		if poll["cause"] != CauseCancelled {
			t.Errorf("poll cause %v, want %q", poll["cause"], CauseCancelled)
		}
	})
	t.Run("upstream refusal carries its status", func(t *testing.T) {
		upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.WriteHeader(http.StatusBadRequest)
			fmt.Fprint(w, `{"error":{"message":"the request exceeds the available context size"}}`)
		}))
		defer upstream.Close()
		m := NewManager(upstream.URL, "", 4, 48)
		defer m.Shutdown()
		id, _ := createJob(t, m)
		awaitTerminal(t, m, id, 5*time.Second)
		_, poll := get(t, m, "/llm/jobs/"+id)
		if poll["cause"] != CauseUpstream || poll["upstream_status"] != float64(400) {
			t.Errorf("poll %v, want cause upstream and upstream_status 400", poll)
		}
	})
	t.Run("dead upstream is a connection failure", func(t *testing.T) {
		m := NewManager("http://127.0.0.1:1", "", 4, 48)
		defer m.Shutdown()
		id, _ := createJob(t, m)
		if status, _ := awaitTerminal(t, m, id, 5*time.Second); status != StatusError {
			t.Fatalf("status %q, want error", status)
		}
		if cause, code, _ := mustGet(t, m, id).details(); cause != CauseConnection || code != 0 {
			t.Errorf("cause %q status %d, want %q and none", cause, code, CauseConnection)
		}
	})
	t.Run("shutdown stays interrupted", func(t *testing.T) {
		upstream := blockingUpstream(t)
		m := NewManager(upstream.URL, "", 1, 48)
		id, _ := createJob(t, m)
		waitForStatus(t, m, id, StatusRunning)
		time.Sleep(50 * time.Millisecond) // let it reach the upstream
		m.Shutdown()
		select {
		case <-mustGet(t, m, id).done:
		case <-time.After(3 * time.Second):
			t.Fatal("worker did not stop")
		}
		status, _, _, _, _ := mustGet(t, m, id).snapshot()
		cause, _, _ := mustGet(t, m, id).details()
		if status != StatusInterrupted || cause != CauseShutdown {
			t.Errorf("after shutdown: %q / %q, want %q / %q (the worker must not rewrite it)",
				status, cause, StatusInterrupted, CauseShutdown)
		}
	})
}

// A job superseded while it waits for the model never reaches it, and says so.
func TestSupersededWhileLoadingNeverDispatches(t *testing.T) {
	var calls atomic.Int32
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls.Add(1)
		// Read the body first: net/http only notices the client hanging up
		// once it has, and until then this handler would outlive the test.
		io.Copy(io.Discard, r.Body)
		<-r.Context().Done()
	}))
	defer upstream.Close()
	m := NewManager(upstream.URL, "", 1, 48)
	defer m.Shutdown()
	wake := make(chan struct{})
	var waits atomic.Int32
	m.Acquire = func() (func(), error) {
		if waits.Add(1) == 1 {
			<-wake // the first job waits on a reload
		}
		return func() {}, nil
	}

	first, _ := createJob(t, m)
	time.Sleep(50 * time.Millisecond)
	if _, _, loading := mustGet(t, m, first).details(); !loading {
		t.Fatal("the first job is not loading")
	}
	done := make(chan struct{})
	go func() { createJob(t, m); close(done) }()
	time.Sleep(100 * time.Millisecond)
	close(wake) // the reload finishes
	<-done

	waitForStatus(t, m, first, StatusCancelled)
	if cause, _, _ := mustGet(t, m, first).details(); cause != CauseSuperseded {
		t.Errorf("cause %q, want %q", cause, CauseSuperseded)
	}
	time.Sleep(100 * time.Millisecond)
	if n := calls.Load(); n != 1 {
		t.Errorf("upstream called %d times, want 1: only the newer job may reach it", n)
	}
}
