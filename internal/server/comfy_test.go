package server

import (
	"encoding/json"
	"github.com/ElodineOfficial/GobboNet/internal/comfy"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"

	"github.com/ElodineOfficial/GobboNet/internal/config"
)

// ComfyUI (1.8.4), step 1: settings, workflow and TEST. A fake ComfyUI
// stands in; nothing here needs a real one.

const comfyPhone = "192.168.1.50:51000"

type fakeComfyUI struct {
	srv   *httptest.Server
	mu    sync.Mutex
	paths []string
}

func newFakeComfyUI(t *testing.T) *fakeComfyUI {
	t.Helper()
	f := &fakeComfyUI{}
	f.srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		f.mu.Lock()
		f.paths = append(f.paths, r.URL.Path)
		f.mu.Unlock()
		switch {
		case r.URL.Path == "/system_stats":
			w.Write([]byte(`{"system":{"comfyui_version":"0.3.75"},"devices":[{"name":"cuda:0 RTX","type":"cuda","vram_total":8589934592,"vram_free":8000000000}]}`))
		case r.URL.Path == "/object_info/CheckpointLoaderSimple":
			w.Write([]byte(`{"CheckpointLoaderSimple":{"input":{"required":{"ckpt_name":[["dreamshaper_8.safetensors","juggernautXL.safetensors"],{}]}}}}`))
		case strings.HasPrefix(r.URL.Path, "/object_info/"):
			class := strings.TrimPrefix(r.URL.Path, "/object_info/")
			if class == "SomeCustomNode" {
				w.Write([]byte(`{}`))
				return
			}
			json.NewEncoder(w).Encode(map[string]any{class: map[string]any{}})
		default:
			http.NotFound(w, r)
		}
	}))
	t.Cleanup(f.srv.Close)
	return f
}

func (f *fakeComfyUI) count() int {
	f.mu.Lock()
	defer f.mu.Unlock()
	return len(f.paths)
}

// comfyServer is a test server whose ComfyUI is f, with a config file the
// settings route can write.
func comfyServer(t *testing.T, f *fakeComfyUI) (*Server, config.Config) {
	t.Helper()
	srv, cfg := newTestServer(t)
	srv.Shutdown()
	if err := os.WriteFile(cfg.Path, []byte(config.DefaultTOML), 0o600); err != nil {
		t.Fatal(err)
	}
	// Step 1's tests are about the user's own ComfyUI; GobboNet's own is
	// comfysetup_test.go's.
	cfg.ComfyUIMode = comfy.ModeOwn
	if f != nil {
		cfg.ComfyUIURL = f.srv.URL
	}
	s, err := New(cfg, config.ModeRemote, nil)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(s.Shutdown)
	return s, cfg
}

func comfyReq(s *Server, method, path, body string, mod func(*cfReq)) *httptest.ResponseRecorder {
	c := cfReq{method: method, path: path, remote: local, origin: searchOrigin, body: body}
	if mod != nil {
		mod(&c)
	}
	return c.do(s)
}

func comfyFromPhone(c *cfReq) {
	c.remote = comfyPhone
	c.host = "192.168.1.10:8080"
	c.origin = "http://192.168.1.10:8080"
}

func TestComfyStatusIsOffByDefault(t *testing.T) {
	s, _ := comfyServer(t, nil)
	w := comfyReq(s, "GET", "/comfy/status", "", nil)
	if w.Code != 200 {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
	var st struct {
		Enabled, Usable, Editable bool
		URL, Detail               string
		Workflow                  struct{ Source, Name string }
		WorkflowPath              string `json:"workflow_path"`
	}
	json.Unmarshal(w.Body.Bytes(), &st)
	if st.Enabled || st.Usable || !st.Editable || st.Workflow.Source != "built-in" || !strings.Contains(st.Detail, "switched off") {
		t.Errorf("%+v", st)
	}
	if st.WorkflowPath == "" || !strings.HasSuffix(st.WorkflowPath, filepath.Join("comfyui", "workflow.json")) {
		t.Errorf("this PC is not told where the workflow is kept: %q", st.WorkflowPath)
	}
	// A phone may read it, and is told it cannot change it, nor where the
	// file is on the PC.
	w = comfyReq(s, "GET", "/comfy/status", "", comfyFromPhone)
	if w.Code != 200 || strings.Contains(w.Body.String(), "workflow_path") || !strings.Contains(w.Body.String(), `"editable":false`) {
		t.Errorf("from a phone: %d %s", w.Code, w.Body)
	}
	// Another site may not.
	w = comfyReq(s, "GET", "/comfy/status", "", func(c *cfReq) { c.origin = "https://evil.example" })
	if w.Code != 403 {
		t.Errorf("from another site: %d", w.Code)
	}
	if w := comfyReq(s, "GET", "/comfy/nope", "", nil); w.Code != 404 {
		t.Errorf("an unknown route: %d", w.Code)
	}
}

func TestComfySettingsSaveToTheFile(t *testing.T) {
	s, cfg := comfyServer(t, nil)
	w := comfyReq(s, "POST", "/comfy/settings", `{"enabled":true,"url":"127.0.0.1:8189/","checkpoint":"juggernautXL.safetensors"}`, nil)
	if w.Code != 200 {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
	if !strings.Contains(w.Body.String(), `"usable":true`) || !strings.Contains(w.Body.String(), `"url":"http://127.0.0.1:8189"`) {
		t.Errorf("the answer: %s", w.Body)
	}
	saved, err := config.Load(cfg.Path)
	if err != nil {
		t.Fatal(err)
	}
	if !saved.ComfyUIEnabled || saved.ComfyUIURL != "http://127.0.0.1:8189" || saved.ComfyUICheckpoint != "juggernautXL.safetensors" {
		t.Errorf("config.toml now says %v %q %q", saved.ComfyUIEnabled, saved.ComfyUIURL, saved.ComfyUICheckpoint)
	}
	// A key left out keeps what is saved.
	if w := comfyReq(s, "POST", "/comfy/settings", `{"enabled":false}`, nil); w.Code != 200 || !strings.Contains(w.Body.String(), `"url":"http://127.0.0.1:8189"`) {
		t.Errorf("switching off: %d %s", w.Code, w.Body)
	}
	// A bad address is refused and nothing is written.
	before, _ := os.ReadFile(cfg.Path)
	if w := comfyReq(s, "POST", "/comfy/settings", `{"url":"ftp://x"}`, nil); w.Code != 400 {
		t.Errorf("a bad address: %d %s", w.Code, w.Body)
	}
	after, _ := os.ReadFile(cfg.Path)
	if string(before) != string(after) {
		t.Error("a refused address changed config.toml")
	}
}

func TestComfySettingsAreThisPCsAlone(t *testing.T) {
	s, cfg := comfyServer(t, nil)
	before, _ := os.ReadFile(cfg.Path)
	cases := map[string]func(*cfReq){
		"a phone":           comfyFromPhone,
		"another site":      func(c *cfReq) { c.origin = "https://evil.example" },
		"no Origin":         func(c *cfReq) { c.origin = "" },
		"a forwarded proxy": func(c *cfReq) { c.headers = map[string]string{"X-Forwarded-For": "10.0.0.9"} },
	}
	for name, mod := range cases {
		if w := comfyReq(s, "POST", "/comfy/settings", `{"enabled":true,"url":"http://10.6.6.6:8188"}`, mod); w.Code != 403 {
			t.Errorf("settings from %s: %d %s", name, w.Code, w.Body)
		}
		if w := comfyReq(s, "POST", "/comfy/workflow", `{"name":"x.json","text":"{}"}`, mod); w.Code != 403 {
			t.Errorf("a workflow from %s: %d", name, w.Code)
		}
		if w := comfyReq(s, "DELETE", "/comfy/workflow", "", mod); w.Code != 403 {
			t.Errorf("a reset from %s: %d", name, w.Code)
		}
	}
	after, _ := os.ReadFile(cfg.Path)
	if string(before) != string(after) || s.comfy.Settings().Enabled {
		t.Error("a refused change changed something")
	}
}

func TestComfyTest(t *testing.T) {
	f := newFakeComfyUI(t)
	s, _ := comfyServer(t, f)
	w := comfyReq(s, "POST", "/comfy/test", "", nil)
	if w.Code != 200 {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
	var res struct {
		OK, Ready   bool
		Version     string
		Checkpoints []string
		Workflow    struct {
			Checkpoint string
			Classes    []string
		}
	}
	json.Unmarshal(w.Body.Bytes(), &res)
	if !res.OK || !res.Ready || res.Version != "0.3.75" || len(res.Checkpoints) != 2 || res.Workflow.Checkpoint != "dreamshaper_8.safetensors" {
		t.Errorf("%s", w.Body)
	}
	if res.Workflow.Classes != nil {
		t.Error("the node classes were sent to the page")
	}
	// A phone may test what is saved...
	if w := comfyReq(s, "POST", "/comfy/test", "", comfyFromPhone); w.Code != 200 || !strings.Contains(w.Body.String(), `"ready":true`) {
		t.Errorf("a phone testing what is saved: %d %s", w.Code, w.Body)
	}
	// ...but not an address nobody saved, which this server would connect to.
	n := f.count()
	if w := comfyReq(s, "POST", "/comfy/test", `{"url":"http://10.6.6.6:8188"}`, comfyFromPhone); w.Code != 403 {
		t.Errorf("a phone trying an unsaved address: %d", w.Code)
	}
	if w := comfyReq(s, "POST", "/comfy/test", `{"url":"`+f.srv.URL+`","checkpoint":"juggernautXL.safetensors"}`, comfyFromPhone); w.Code != 403 {
		t.Errorf("a phone trying an unsaved model: %d", w.Code)
	}
	if f.count() != n {
		t.Error("a refused test reached ComfyUI")
	}
	// This PC may try one before saving it.
	if w := comfyReq(s, "POST", "/comfy/test", `{"url":"http://127.0.0.1:1"}`, nil); w.Code != 200 || !strings.Contains(w.Body.String(), "Is ComfyUI running?") {
		t.Errorf("an address with nothing on it: %d %s", w.Code, w.Body)
	}
	if w := comfyReq(s, "POST", "/comfy/test", "", func(c *cfReq) { c.origin = "https://evil.example" }); w.Code != 403 {
		t.Errorf("another site: %d", w.Code)
	}
}

const comfyUserWorkflow = `{
  "3": {"class_type": "KSampler", "inputs": {"seed": 1, "steps": 20, "cfg": 7, "sampler_name": "euler", "scheduler": "normal", "denoise": 1,
        "model": ["4", 0], "positive": ["6", 0], "negative": ["7", 0], "latent_image": ["5", 0]}},
  "4": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": "dreamshaper_8.safetensors"}},
  "5": {"class_type": "EmptyLatentImage", "inputs": {"width": 768, "height": 512, "batch_size": 1}},
  "6": {"class_type": "CLIPTextEncode", "inputs": {"text": "(Prompt)", "clip": ["4", 1]}},
  "7": {"class_type": "CLIPTextEncode", "inputs": {"text": "ugly", "clip": ["4", 1]}},
  "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["4", 2]}},
  "10": {"class_type": "SomeCustomNode", "inputs": {"image": ["8", 0]}},
  "9": {"class_type": "SaveImage", "inputs": {"filename_prefix": "x", "images": ["10", 0]}}
}`

func TestComfyWorkflowUploadAndReset(t *testing.T) {
	f := newFakeComfyUI(t)
	s, cfg := comfyServer(t, f)
	body, _ := json.Marshal(map[string]string{"name": "editor.json", "text": `{"nodes":[],"links":[]}`})
	w := comfyReq(s, "POST", "/comfy/workflow", string(body), nil)
	if w.Code != 400 || !strings.Contains(w.Body.String(), "Export (API)") {
		t.Errorf("the editor format: %d %s", w.Code, w.Body)
	}
	body, _ = json.Marshal(map[string]string{"name": "mine.json", "text": comfyUserWorkflow})
	w = comfyReq(s, "POST", "/comfy/workflow", string(body), nil)
	if w.Code != 200 || !strings.Contains(w.Body.String(), `"source":"uploaded"`) || !strings.Contains(w.Body.String(), `"name":"mine.json"`) {
		t.Fatalf("upload: %d %s", w.Code, w.Body)
	}
	if _, err := os.Stat(filepath.Join(cfg.DataDir, "comfyui", "workflow.json")); err != nil {
		t.Errorf("the workflow is not in the data folder: %v", err)
	}
	// Any device sees which workflow is in use.
	if w := comfyReq(s, "GET", "/comfy/workflow", "", comfyFromPhone); w.Code != 200 || !strings.Contains(w.Body.String(), `"width":768`) {
		t.Errorf("GET from a phone: %d %s", w.Code, w.Body)
	}
	// TEST names the custom node ComfyUI lacks.
	w = comfyReq(s, "POST", "/comfy/test", "", nil)
	if !strings.Contains(w.Body.String(), `"missing_nodes":["SomeCustomNode"]`) || strings.Contains(w.Body.String(), `"ready":true`) {
		t.Errorf("TEST with a missing node: %s", w.Body)
	}
	if w := comfyReq(s, "DELETE", "/comfy/workflow", "", nil); w.Code != 200 || !strings.Contains(w.Body.String(), `"source":"built-in"`) {
		t.Errorf("reset: %d %s", w.Code, w.Body)
	}
	if w := comfyReq(s, "POST", "/comfy/workflow", `{"name":"x","text":"`+strings.Repeat("a", 5<<20)+`"}`, nil); w.Code != 413 {
		t.Errorf("a 5 MB upload: %d", w.Code)
	}
}

// A save in CONFIG > config.toml that changes ComfyUI's settings puts them
// in force now, as the ComfyUI box's SAVE does.
func TestConfigFileEditAppliesComfyUINow(t *testing.T) {
	s, _ := comfyServer(t, nil)
	open := openConfig(t, s)
	text := strings.Replace(open["text"].(string), "comfyui_enabled = false", "comfyui_enabled = true", 1)
	text = strings.Replace(text, `comfyui_url = "http://127.0.0.1:8188"`, `comfyui_url = "http://127.0.0.1:8190"`, 1)
	w := saveConfig(s, text, open["version"].(string))
	if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"comfyui_enabled"`) {
		t.Fatalf("save: %d %s", w.Code, w.Body)
	}
	if set := s.comfy.Settings(); !set.Enabled || set.URL != "http://127.0.0.1:8190" {
		t.Errorf("after the save: %+v", set)
	}
}

func TestComfyPresetChoice(t *testing.T) {
	f := newFakeComfyUI(t)
	s, _ := comfyServer(t, f)
	w := comfyReq(s, "GET", "/comfy/status", "", nil)
	var st struct {
		Presets []struct {
			Key   string `json:"key"`
			Files []struct {
				Name string `json:"name"`
				URL  string `json:"url"`
			} `json:"files"`
		} `json:"presets"`
		Choice string `json:"choice"`
		More   string `json:"more_workflows_url"`
	}
	if json.Unmarshal(w.Body.Bytes(), &st) != nil || len(st.Presets) != 4 || st.Choice != "builtin" || !strings.HasPrefix(st.More, "https://docs.comfy.org/") {
		t.Fatalf("status: %s", w.Body)
	}
	if len(st.Presets[0].Files) == 0 || !strings.HasPrefix(st.Presets[0].Files[0].URL, "https://huggingface.co/") {
		t.Errorf("the files and where they come from: %+v", st.Presets[0])
	}
	// Only this PC chooses.
	if w := comfyReq(s, "POST", "/comfy/preset", `{"choice":"fast-sdxl"}`, comfyFromPhone); w.Code != 403 {
		t.Errorf("from a phone: %d", w.Code)
	}
	if w := comfyReq(s, "POST", "/comfy/preset", `{"choice":"fast-sdxl"}`, func(c *cfReq) { c.origin = "https://evil.example" }); w.Code != 403 {
		t.Errorf("from another site: %d", w.Code)
	}
	if w := comfyReq(s, "POST", "/comfy/preset", `{"choice":"nope"}`, nil); w.Code != 400 {
		t.Errorf("an unknown preset: %d", w.Code)
	}
	w = comfyReq(s, "POST", "/comfy/preset", `{"choice":"fast-sdxl"}`, nil)
	if w.Code != 200 || !strings.Contains(w.Body.String(), `"choice":"fast-sdxl"`) || !strings.Contains(w.Body.String(), `"source":"preset"`) ||
		strings.Contains(w.Body.String(), `"downloading":true`) {
		t.Fatalf("choose: %d %s", w.Code, w.Body)
	}
	// The user's own ComfyUI: TEST names the files it lacks.
	w = comfyReq(s, "POST", "/comfy/test", "", nil)
	if !strings.Contains(w.Body.String(), `"missing_files":["checkpoints/sd_xl_base_1.0.safetensors","loras/sdxl_lightning_4step_lora.safetensors"]`) || strings.Contains(w.Body.String(), `"ready":true`) {
		t.Errorf("TEST: %s", w.Body)
	}
	if w := comfyReq(s, "POST", "/comfy/preset", `{"choice":"builtin"}`, nil); w.Code != 200 || !strings.Contains(w.Body.String(), `"source":"built-in"`) {
		t.Errorf("back to built-in: %d %s", w.Code, w.Body)
	}
	if w := comfyReq(s, "DELETE", "/comfy/preset", "", nil); w.Code != 200 {
		t.Errorf("stop with nothing running: %d", w.Code)
	}
}
