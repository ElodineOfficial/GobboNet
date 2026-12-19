package server

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"
)

// ComfyUI step 2: a picture for the chat. A fake ComfyUI makes it at once.

var pngBytes = []byte("\x89PNG\r\n\x1a\n" + "not decoded here")

type fakePictureComfy struct {
	srv     *httptest.Server
	mu      sync.Mutex
	prompts []string
}

func newFakePictureComfy(t *testing.T) *fakePictureComfy {
	t.Helper()
	f := &fakePictureComfy{}
	f.srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch {
		case r.URL.Path == "/object_info/CheckpointLoaderSimple":
			w.Write([]byte(`{"CheckpointLoaderSimple":{"input":{"required":{"ckpt_name":[["dreamshaper_8.safetensors"],{}]}}}}`))
		case r.URL.Path == "/prompt":
			var body struct {
				Prompt map[string]struct {
					Inputs map[string]any `json:"inputs"`
				} `json:"prompt"`
			}
			json.NewDecoder(r.Body).Decode(&body)
			f.mu.Lock()
			text, _ := body.Prompt["6"].Inputs["text"].(string)
			f.prompts = append(f.prompts, text)
			f.mu.Unlock()
			w.Write([]byte(`{"prompt_id":"abc","number":1,"node_errors":{}}`))
		case r.URL.Path == "/history/abc":
			w.Write([]byte(`{"abc":{"outputs":{"9":{"images":[{"filename":"GobboNet_00001_.png","subfolder":"","type":"output"}]}},"status":{"status_str":"success","completed":true,"messages":[]}}}`))
		case r.URL.Path == "/view":
			w.Write(pngBytes)
		default:
			http.NotFound(w, r)
		}
	}))
	t.Cleanup(f.srv.Close)
	return f
}

func TestComfyPictureForTheChat(t *testing.T) {
	f := newFakePictureComfy(t)
	s, _ := comfyServer(t, nil)
	set := s.comfy.Settings()
	set.URL = f.srv.URL
	s.comfy.Update(set)

	// Switched off: said so.
	w := comfyReq(s, "POST", "/comfy/picture", `{"prompt":"a goblin"}`, nil)
	if w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "switched off") {
		t.Fatalf("off: %d %s", w.Code, w.Body)
	}
	set.Enabled = true
	s.comfy.Update(set)

	// Another site's page may not ask, and a request must make sense.
	if w := comfyReq(s, "POST", "/comfy/picture", `{"prompt":"a goblin"}`, func(c *cfReq) { c.origin = "https://evil.example" }); w.Code != http.StatusForbidden {
		t.Errorf("another site: %d", w.Code)
	}
	if w := comfyReq(s, "POST", "/comfy/picture", `not json`, nil); w.Code != http.StatusBadRequest {
		t.Errorf("not JSON: %d", w.Code)
	}
	if w := comfyReq(s, "POST", "/comfy/picture", `{"prompt":"  "}`, nil); w.Code != http.StatusBadRequest {
		t.Errorf("no prompt: %d", w.Code)
	}
	if w := comfyReq(s, "GET", "/comfy/picture?id=../../etc", "", nil); w.Code != http.StatusBadRequest {
		t.Errorf("a bad id: %d", w.Code)
	}
	if w := comfyReq(s, "GET", "/comfy/picture?id=0123456789abcdef", "", nil); w.Code != http.StatusNotFound {
		t.Errorf("an unknown id: %d", w.Code)
	}

	// A phone may ask for a picture: the PC makes it.
	w = comfyReq(s, "POST", "/comfy/picture", `{"prompt":"a goblin in a tavern"}`, comfyFromPhone)
	if w.Code != http.StatusAccepted {
		t.Fatalf("start: %d %s", w.Code, w.Body)
	}
	var job struct {
		ID, State, Mime, Error, Checkpoint string
		Bytes                              int
	}
	json.Unmarshal(w.Body.Bytes(), &job)
	id := job.ID
	deadline := time.Now().Add(10 * time.Second)
	for job.State != "done" && job.State != "error" && time.Now().Before(deadline) {
		time.Sleep(20 * time.Millisecond)
		w = comfyReq(s, "GET", "/comfy/picture?id="+id, "", comfyFromPhone)
		json.Unmarshal(w.Body.Bytes(), &job)
	}
	if job.State != "done" || job.Mime != "image/png" || job.Bytes != len(pngBytes) || job.Checkpoint != "dreamshaper_8.safetensors" {
		t.Fatalf("finished: %s", w.Body)
	}
	f.mu.Lock()
	if len(f.prompts) != 1 || f.prompts[0] != "a goblin in a tavern" {
		t.Errorf("ComfyUI was sent %q", f.prompts)
	}
	f.mu.Unlock()

	w = comfyReq(s, "GET", "/comfy/picture/image?id="+id, "", comfyFromPhone)
	if w.Code != 200 || !bytes.Equal(w.Body.Bytes(), pngBytes) || w.Header().Get("Content-Type") != "image/png" ||
		w.Header().Get("X-Content-Type-Options") != "nosniff" || w.Header().Get("Cache-Control") != "no-store" {
		t.Fatalf("image: %d %v", w.Code, w.Header())
	}
	// Once kept in the chat, the page lets it go.
	if w := comfyReq(s, "DELETE", "/comfy/picture?id="+id, "", comfyFromPhone); w.Code != http.StatusNoContent {
		t.Errorf("forget: %d", w.Code)
	}
	if w := comfyReq(s, "GET", "/comfy/picture/image?id="+id, "", nil); w.Code != http.StatusNotFound {
		t.Errorf("after it was let go: %d", w.Code)
	}
	if w := comfyReq(s, "DELETE", "/comfy/picture?id="+id, "", nil); w.Code != http.StatusNotFound {
		t.Errorf("twice: %d", w.Code)
	}
	if w := comfyReq(s, "PUT", "/comfy/picture", "", nil); w.Code != http.StatusMethodNotAllowed {
		t.Errorf("PUT: %d", w.Code)
	}
}
