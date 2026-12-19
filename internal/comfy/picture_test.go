package comfy

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"image"
	"image/color"
	"image/png"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"
)

// fakeQueue answers like ComfyUI making pictures: /prompt queues one, the
// queue holds it for pendingPolls looks at /queue, runs it for runningPolls
// more, then /history has it, and /view hands the picture over.
type fakeQueue struct {
	srv *httptest.Server

	mu           sync.Mutex
	prompts      []map[string]any // what was queued
	deleted      []string
	interrupted  []string
	pendingPolls int
	runningPolls int
	ahead        int
	refuse       string // a /prompt answer of 400 with this body
	failWith     string // exception_message of a failed run
	noImages     bool
	picture      []byte
	looks        map[string]int
}

func onePNG(t *testing.T, w, h int) []byte {
	img := image.NewRGBA(image.Rect(0, 0, w, h))
	img.Set(1, 1, color.RGBA{200, 10, 10, 255})
	var b bytes.Buffer
	if err := png.Encode(&b, img); err != nil {
		t.Fatal(err)
	}
	return b.Bytes()
}

func newFakeQueue(t *testing.T) *fakeQueue {
	f := &fakeQueue{picture: onePNG(t, 64, 48), looks: map[string]int{}}
	f.srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		f.mu.Lock()
		defer f.mu.Unlock()
		state := func(id string) string {
			n := f.looks[id]
			switch {
			case n < f.pendingPolls:
				return "pending"
			case n < f.pendingPolls+f.runningPolls:
				return "running"
			}
			return "done"
		}
		switch {
		case r.URL.Path == "/system_stats":
			json.NewEncoder(w).Encode(map[string]any{"system": map[string]any{"comfyui_version": "0.48.2"}, "devices": []any{}})
		case r.URL.Path == "/object_info/CheckpointLoaderSimple":
			json.NewEncoder(w).Encode(map[string]any{"CheckpointLoaderSimple": map[string]any{
				"input": map[string]any{"required": map[string]any{"ckpt_name": []any{"COMBO", map[string]any{"options": []string{"sd_xl_base_1.0.safetensors"}}}}}}})
		case r.URL.Path == "/prompt" && r.Method == http.MethodPost:
			if f.refuse != "" {
				w.WriteHeader(http.StatusBadRequest)
				w.Write([]byte(f.refuse))
				return
			}
			var body struct {
				Prompt   map[string]any `json:"prompt"`
				ClientID string         `json:"client_id"`
			}
			json.NewDecoder(r.Body).Decode(&body)
			f.prompts = append(f.prompts, body.Prompt)
			id := fmt.Sprintf("p%d", len(f.prompts))
			json.NewEncoder(w).Encode(map[string]any{"prompt_id": id, "number": len(f.prompts), "node_errors": map[string]any{}})
		case r.URL.Path == "/queue" && r.Method == http.MethodGet:
			running, pending := []any{}, []any{}
			for i := 1; i <= f.ahead; i++ {
				pending = append(pending, []any{float64(-i), fmt.Sprintf("other%d", i), map[string]any{}, map[string]any{}, []any{}})
			}
			for i := range f.prompts {
				id := fmt.Sprintf("p%d", i+1)
				st := state(id)
				if contains(f.deleted, id) && st == "pending" {
					continue
				}
				switch st {
				case "pending":
					pending = append(pending, []any{float64(i + 1), id, map[string]any{}, map[string]any{}, []any{}})
				case "running":
					running = append(running, []any{float64(i + 1), id, map[string]any{}, map[string]any{}, []any{}})
				}
				f.looks[id]++
			}
			json.NewEncoder(w).Encode(map[string]any{"queue_running": running, "queue_pending": pending})
		case r.URL.Path == "/queue" && r.Method == http.MethodPost:
			var body struct {
				Delete []string `json:"delete"`
			}
			json.NewDecoder(r.Body).Decode(&body)
			f.deleted = append(f.deleted, body.Delete...)
		case r.URL.Path == "/interrupt":
			var body struct {
				PromptID string `json:"prompt_id"`
			}
			json.NewDecoder(r.Body).Decode(&body)
			f.interrupted = append(f.interrupted, body.PromptID)
		case strings.HasPrefix(r.URL.Path, "/history/"):
			id := strings.TrimPrefix(r.URL.Path, "/history/")
			if contains(f.deleted, id) || state(id) != "done" {
				w.Write([]byte("{}"))
				return
			}
			entry := map[string]any{"outputs": map[string]any{}, "status": map[string]any{"status_str": "success", "completed": true, "messages": []any{}}}
			if f.failWith != "" {
				entry["status"] = map[string]any{"status_str": "error", "completed": false, "messages": []any{
					[]any{"execution_start", map[string]any{"prompt_id": id}},
					[]any{"execution_error", map[string]any{"node_id": "3", "node_type": "KSampler", "exception_message": f.failWith}},
				}}
			} else if !f.noImages {
				entry["outputs"] = map[string]any{"9": map[string]any{"images": []any{
					map[string]any{"filename": "GobboNet_00001_.png", "subfolder": "", "type": "output"}}}}
			}
			json.NewEncoder(w).Encode(map[string]any{id: entry})
		case r.URL.Path == "/view":
			if r.URL.Query().Get("filename") != "GobboNet_00001_.png" || r.URL.Query().Get("type") != "output" {
				http.NotFound(w, r)
				return
			}
			w.Write(f.picture)
		default:
			http.NotFound(w, r)
		}
	}))
	t.Cleanup(f.srv.Close)
	return f
}

func fastPictures(t *testing.T) {
	poll, keep := picturePoll, pictureKeep
	picturePoll = 5 * time.Millisecond
	t.Cleanup(func() { picturePoll, pictureKeep = poll, keep })
}

func hostFor(url string) PictureHost {
	return PictureHost{Address: func(context.Context) (string, error) { return url, nil }}
}

func waitPicture(t *testing.T, s *Service, id string, seen map[string]bool) PictureJob {
	t.Helper()
	deadline := time.Now().Add(5 * time.Second)
	for time.Now().Before(deadline) {
		job, ok := s.Picture(id)
		if !ok {
			t.Fatalf("picture %s forgotten", id)
		}
		if seen != nil {
			seen[job.State] = true
		}
		switch job.State {
		case PictureDone, PictureFailed, PictureCancelled:
			return job
		}
		time.Sleep(2 * time.Millisecond)
	}
	t.Fatalf("picture %s never finished", id)
	return PictureJob{}
}

func TestWithPrompt(t *testing.T) {
	for _, c := range []struct{ old, want string }{
		{"", "a goblin"},
		{"whatever was there", "a goblin"},
		{"masterpiece, (Prompt), detailed", "masterpiece, a goblin, detailed"},
		{"(PROMPT)", "a goblin"},
	} {
		if got := withPrompt(c.old, "a goblin"); got != c.want {
			t.Errorf("withPrompt(%q) = %q, want %q", c.old, got, c.want)
		}
	}
}

func TestFillPutsThePromptAndSeedIn(t *testing.T) {
	wf, err := parse([]byte(markedWorkflow))
	if err != nil {
		t.Fatal(err)
	}
	sum := wf.summarize()
	if err := wf.fill(sum, PictureRequest{Prompt: "a tavern", Negative: "blurry"}, 12345); err != nil {
		t.Fatal(err)
	}
	if got := wf.inputs("90:77")["text"]; got != "a goblin a tavern" {
		t.Errorf("prompt = %v, want the marker replaced", got)
	}
	if got := wf.inputs("90:78")["text"]; got != "blurry" {
		t.Errorf("negative = %v", got)
	}
	if got := wf.inputs("92")["seed"]; got != float64(12345) {
		t.Errorf("seed = %v", got)
	}
	b := Builtin("x.safetensors")
	bs := builtinSummary("x.safetensors")
	if err := b.fill(bs, PictureRequest{Prompt: "a tavern"}, 7); err != nil {
		t.Fatal(err)
	}
	if b.inputs(builtinPositive)["text"] != "a tavern" || b.inputs(builtinNegative)["text"] != BuiltinNegative || b.inputs(builtinSampler)["seed"] != float64(7) {
		t.Errorf("built-in: %v %v %v", b.inputs(builtinPositive), b.inputs(builtinNegative), b.inputs(builtinSampler))
	}
	if s := newSeed(); s < 0 || s >= 1<<50 {
		t.Errorf("seed %d out of range", s)
	}
}

func TestPromptError(t *testing.T) {
	top := json.RawMessage(`{"type":"prompt_outputs_failed_validation","message":"Prompt outputs failed validation","details":""}`)
	nodes := map[string]json.RawMessage{
		"4": json.RawMessage(`{"class_type":"CheckpointLoaderSimple","errors":[{"type":"value_not_in_list","message":"Value not in list","details":"ckpt_name: 'gone.safetensors' not in []"}]}`),
	}
	got := promptError(top, nodes)
	for _, want := range []string{"Prompt outputs failed validation", "node 4 (CheckpointLoaderSimple)", "gone.safetensors"} {
		if !strings.Contains(got, want) {
			t.Errorf("%q lacks %q", got, want)
		}
	}
	if promptError(nil, nil) != "" {
		t.Error("nothing to say")
	}
}

func TestPictureIsMadeAndFetched(t *testing.T) {
	fastPictures(t)
	f := newFakeQueue(t)
	f.pendingPolls, f.runningPolls, f.ahead = 3, 3, 1
	s, _ := New(Settings{Enabled: true, Mode: ModeOwn, URL: f.srv.URL}, t.TempDir())

	job, err := s.StartPicture(PictureRequest{Prompt: "  a goblin in a tavern  "}, hostFor(f.srv.URL))
	if err != nil {
		t.Fatal(err)
	}
	if job.ID == "" || job.State != PictureStarting || job.Prompt != "a goblin in a tavern" {
		t.Fatalf("started: %+v", job)
	}
	seen := map[string]bool{}
	job = waitPicture(t, s, job.ID, seen)
	if job.State != PictureDone || job.Error != "" {
		t.Fatalf("finished: %+v", job)
	}
	if !seen[PictureQueued] || !seen[PictureMaking] {
		t.Errorf("the page should see it wait and then be made: %v", seen)
	}
	if job.Mime != "image/png" || job.Width != 64 || job.Height != 48 || job.Bytes != len(f.picture) || job.File != "GobboNet_00001_.png" {
		t.Errorf("picture facts: %+v", job)
	}
	if job.Checkpoint != "sd_xl_base_1.0.safetensors" || job.Seed == 0 {
		t.Errorf("with no model chosen, ComfyUI's first is used, with a new seed: %+v", job)
	}
	data, mime, ok := s.PictureData(job.ID)
	if !ok || mime != "image/png" || !bytes.Equal(data, f.picture) {
		t.Fatalf("data: %v %s %d", ok, mime, len(data))
	}
	f.mu.Lock()
	sent := f.prompts[0]
	f.mu.Unlock()
	pos := sent[builtinPositive].(map[string]any)["inputs"].(map[string]any)
	if pos["text"] != "a goblin in a tavern" {
		t.Errorf("ComfyUI was sent %v", pos)
	}
	ks := sent[builtinSampler].(map[string]any)["inputs"].(map[string]any)
	if ks["seed"] != float64(job.Seed) {
		t.Errorf("seed sent %v, reported %d", ks["seed"], job.Seed)
	}
	// A second picture has a seed of its own.
	j2, _ := s.StartPicture(PictureRequest{Prompt: "a goblin in a tavern"}, hostFor(f.srv.URL))
	j2 = waitPicture(t, s, j2.ID, nil)
	if j2.Seed == job.Seed {
		t.Error("the same seed twice")
	}
	// Once the page has it, it is forgotten.
	if !s.CancelPicture(job.ID) {
		t.Error("forget")
	}
	if _, ok := s.Picture(job.ID); ok {
		t.Error("still there")
	}
	if _, _, ok := s.PictureData(job.ID); ok {
		t.Error("data still there")
	}
}

func TestPictureFromAnUploadedWorkflow(t *testing.T) {
	fastPictures(t)
	f := newFakeQueue(t)
	s, _ := New(Settings{Enabled: true, Mode: ModeOwn, URL: f.srv.URL}, t.TempDir())
	if _, err := s.SaveWorkflow("flux.json", []byte(markedWorkflow)); err != nil {
		t.Fatal(err)
	}
	f.noImages = false
	job, err := s.StartPicture(PictureRequest{Prompt: "a tavern"}, hostFor(f.srv.URL))
	if err != nil {
		t.Fatal(err)
	}
	job = waitPicture(t, s, job.ID, nil)
	// The marked workflow saves from node 46; the fake answers from node 9,
	// so the first node with a picture is used.
	if job.State != PictureDone || job.Workflow != "flux.json" {
		t.Fatalf("%+v", job)
	}
	f.mu.Lock()
	sent := f.prompts[0]
	f.mu.Unlock()
	if got := sent["90:77"].(map[string]any)["inputs"].(map[string]any)["text"]; got != "a goblin a tavern" {
		t.Errorf("prompt sent %v", got)
	}
	if got := sent["92"].(map[string]any)["inputs"].(map[string]any)["seed"]; got != float64(job.Seed) {
		t.Errorf("seed sent %v, reported %d", got, job.Seed)
	}
}

func TestPictureSaysWhatWentWrong(t *testing.T) {
	fastPictures(t)
	f := newFakeQueue(t)
	s, _ := New(Settings{Enabled: true, Mode: ModeOwn, URL: f.srv.URL}, t.TempDir())
	make1 := func() PictureJob {
		job, err := s.StartPicture(PictureRequest{Prompt: "a goblin"}, hostFor(f.srv.URL))
		if err != nil {
			t.Fatal(err)
		}
		return waitPicture(t, s, job.ID, nil)
	}

	f.failWith = "CUDA out of memory. Tried to allocate 2.00 GiB"
	if job := make1(); job.State != PictureFailed || !strings.Contains(job.Error, "ran out of memory") {
		t.Errorf("out of memory: %+v", job)
	}
	f.failWith = "mat1 and mat2 shapes cannot be multiplied"
	if job := make1(); !strings.Contains(job.Error, "in KSampler: mat1") {
		t.Errorf("an error in a node: %+v", job)
	}
	f.failWith = ""
	f.noImages = true
	if job := make1(); !strings.Contains(job.Error, "made no picture") {
		t.Errorf("no picture: %+v", job)
	}
	f.noImages = false
	f.refuse = `{"error":{"type":"prompt_outputs_failed_validation","message":"Prompt outputs failed validation","details":""},"node_errors":{"4":{"class_type":"CheckpointLoaderSimple","errors":[{"message":"Value not in list","details":"ckpt_name"}]}}}`
	if job := make1(); !strings.Contains(job.Error, "would not make the picture: Prompt outputs failed validation; node 4") {
		t.Errorf("refused: %+v", job)
	}
	f.refuse = ""
	f.picture = []byte("<html>not a picture</html>")
	if job := make1(); !strings.Contains(job.Error, "not a picture") {
		t.Errorf("not a picture: %+v", job)
	}
	down := PictureHost{Address: func(context.Context) (string, error) { return "", fmt.Errorf("ComfyUI is not set up yet") }}
	job, _ := s.StartPicture(PictureRequest{Prompt: "a goblin"}, down)
	if job = waitPicture(t, s, job.ID, nil); job.Error != "ComfyUI is not set up yet" {
		t.Errorf("no address: %+v", job)
	}
}

func TestPictureCanBeStopped(t *testing.T) {
	fastPictures(t)
	f := newFakeQueue(t)
	f.pendingPolls, f.runningPolls = 1, 1_000_000
	s, _ := New(Settings{Enabled: true, Mode: ModeOwn, URL: f.srv.URL}, t.TempDir())
	held := 0
	var hmu sync.Mutex
	host := hostFor(f.srv.URL)
	host.Hold = func() func() {
		hmu.Lock()
		held++
		hmu.Unlock()
		return func() { hmu.Lock(); held--; hmu.Unlock() }
	}
	job, err := s.StartPicture(PictureRequest{Prompt: "a goblin"}, host)
	if err != nil {
		t.Fatal(err)
	}
	for i := 0; i < 500; i++ {
		if j, _ := s.Picture(job.ID); j.State == PictureMaking {
			break
		}
		time.Sleep(2 * time.Millisecond)
	}
	hmu.Lock()
	if held != 1 {
		t.Errorf("held %d while making", held)
	}
	hmu.Unlock()
	if !s.CancelPicture(job.ID) {
		t.Fatal("cancel")
	}
	job = waitPicture(t, s, job.ID, nil)
	if job.State != PictureCancelled || job.Error != "" {
		t.Errorf("%+v", job)
	}
	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) {
		f.mu.Lock()
		done := contains(f.deleted, "p1") && contains(f.interrupted, "p1")
		f.mu.Unlock()
		hmu.Lock()
		free := held == 0
		hmu.Unlock()
		if done && free {
			return
		}
		time.Sleep(5 * time.Millisecond)
	}
	t.Errorf("ComfyUI was not told to drop it (deleted %v, interrupted %v), or the hold stayed (%d)", f.deleted, f.interrupted, held)
}

func TestPictureLimits(t *testing.T) {
	fastPictures(t)
	f := newFakeQueue(t)
	f.pendingPolls = 1_000_000
	s, _ := New(Settings{Enabled: true, Mode: ModeOwn, URL: f.srv.URL}, t.TempDir())
	host := hostFor(f.srv.URL)
	if _, err := s.StartPicture(PictureRequest{Prompt: "   "}, host); err == nil {
		t.Error("an empty prompt")
	}
	if _, err := s.StartPicture(PictureRequest{Prompt: strings.Repeat("a", maxPromptChars+1)}, host); err == nil {
		t.Error("a prompt too long")
	}
	if _, err := s.StartPicture(PictureRequest{Prompt: "a", Negative: strings.Repeat("a", maxNegativeChars+1)}, host); err == nil {
		t.Error("a negative too long")
	}
	var ids []string
	for i := 0; i < maxActivePictures; i++ {
		job, err := s.StartPicture(PictureRequest{Prompt: "a goblin"}, host)
		if err != nil {
			t.Fatal(err)
		}
		ids = append(ids, job.ID)
	}
	if _, err := s.StartPicture(PictureRequest{Prompt: "a goblin"}, host); err != ErrTooManyPictures {
		t.Errorf("a fourth: %v", err)
	}
	for _, id := range ids {
		s.CancelPicture(id)
		waitPicture(t, s, id, nil)
	}
	if _, err := s.StartPicture(PictureRequest{Prompt: "a goblin"}, host); err != nil {
		t.Errorf("after stopping them: %v", err)
	}

	off, _ := New(Settings{Enabled: false, Mode: ModeOwn, URL: f.srv.URL}, t.TempDir())
	if _, err := off.StartPicture(PictureRequest{Prompt: "a goblin"}, host); err == nil || !strings.Contains(err.Error(), "switched off") {
		t.Errorf("switched off: %v", err)
	}
	if _, ok := s.Picture("0123456789abcdef"); ok {
		t.Error("an unknown picture")
	}
}

func TestFinishedPicturesAreNotKeptForever(t *testing.T) {
	fastPictures(t)
	f := newFakeQueue(t)
	s, _ := New(Settings{Enabled: true, Mode: ModeOwn, URL: f.srv.URL}, t.TempDir())
	var first string
	for i := 0; i < maxKeptPictures+2; i++ {
		job, err := s.StartPicture(PictureRequest{Prompt: "a goblin"}, hostFor(f.srv.URL))
		if err != nil {
			t.Fatal(err)
		}
		waitPicture(t, s, job.ID, nil)
		if i == 0 {
			first = job.ID
		}
	}
	if _, ok := s.Picture(first); ok {
		t.Errorf("more than %d finished pictures are kept", maxKeptPictures)
	}
	pictureKeep = 0
	time.Sleep(time.Millisecond)
	p := s.pics()
	p.mu.Lock()
	p.prune()
	n := len(p.jobs)
	p.mu.Unlock()
	if n != 0 {
		t.Errorf("%d pictures kept past their time", n)
	}
}

func TestPictureType(t *testing.T) {
	for b, want := range map[string]string{
		"\x89PNG\r\n\x1a\nrest": "image/png",
		"\xff\xd8\xff\xe0":      "image/jpeg",
		"RIFF0000WEBPVP8 ":      "image/webp",
		"GIF89a..":              "image/gif",
		"<html>":                "",
	} {
		if got := pictureType([]byte(b)); got != want {
			t.Errorf("%q: %q, want %q", b, got, want)
		}
	}
}

// comfyui_pause_chat (step 4): MakeRoom runs after the hold and before
// ComfyUI is asked anything, the page is told the chat model is paused,
// and release runs once the picture is over.
func TestPictureMakesRoomFirst(t *testing.T) {
	fastPictures(t)
	f := newFakeQueue(t)
	s, _ := New(Settings{Enabled: true, Mode: ModeOwn, URL: f.srv.URL}, t.TempDir())
	var mu sync.Mutex
	var order []string
	note := func(what string) { mu.Lock(); order = append(order, what); mu.Unlock() }
	host := PictureHost{
		Address: func(context.Context) (string, error) { note("address"); return f.srv.URL, nil },
		Hold:    func() func() { note("hold"); return func() { note("unhold") } },
		MakeRoom: func() (bool, func()) {
			note("room")
			return true, func() { note("release") }
		},
	}
	job, err := s.StartPicture(PictureRequest{Prompt: "a goblin"}, host)
	if err != nil {
		t.Fatal(err)
	}
	job = waitPicture(t, s, job.ID, nil)
	if job.State != PictureDone || !job.ChatPaused {
		t.Fatalf("finished: %+v", job)
	}
	deadline := time.Now().Add(time.Second)
	for {
		mu.Lock()
		got := strings.Join(order, ",")
		mu.Unlock()
		if got == "hold,room,address,release,unhold" {
			break
		}
		if time.Now().After(deadline) {
			t.Fatalf("order %s", got)
		}
		time.Sleep(time.Millisecond)
	}

	// Not paused (the chat model was busy): the page is not told it is.
	host.MakeRoom = func() (bool, func()) { return false, nil }
	j2, _ := s.StartPicture(PictureRequest{Prompt: "a goblin"}, host)
	if j2 = waitPicture(t, s, j2.ID, nil); j2.State != PictureDone || j2.ChatPaused {
		t.Errorf("not paused: %+v", j2)
	}

	// A picture that fails still releases.
	released := make(chan struct{})
	host.Address = func(context.Context) (string, error) { return "", errors.New("no ComfyUI") }
	host.MakeRoom = func() (bool, func()) { return true, func() { close(released) } }
	j3, _ := s.StartPicture(PictureRequest{Prompt: "a goblin"}, host)
	if j3 = waitPicture(t, s, j3.ID, nil); j3.State != PictureFailed {
		t.Errorf("failed: %+v", j3)
	}
	select {
	case <-released:
	case <-time.After(time.Second):
		t.Error("a failed picture kept the chat model paused")
	}
}

func TestFreeMemoryAsksComfyUIToUnload(t *testing.T) {
	var got map[string]any
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost || r.URL.Path != "/free" {
			http.NotFound(w, r)
			return
		}
		_ = json.NewDecoder(r.Body).Decode(&got)
	}))
	defer srv.Close()
	s, _ := New(Settings{Enabled: true, Mode: ModeOwn, URL: srv.URL}, t.TempDir())
	if err := s.FreeMemory(context.Background(), srv.URL+"/"); err != nil {
		t.Fatal(err)
	}
	if got["unload_models"] != true || got["free_memory"] != true {
		t.Errorf("sent %v", got)
	}
	if err := s.FreeMemory(context.Background(), srv.URL+"/nothing"); err == nil {
		t.Error("a 404 was taken for a yes")
	}
}
