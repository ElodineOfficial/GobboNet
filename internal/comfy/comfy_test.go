package comfy

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
)

func TestNormalizeURL(t *testing.T) {
	good := map[string]string{
		"":                                    DefaultURL,
		"  http://127.0.0.1:8188/ ":           "http://127.0.0.1:8188",
		"127.0.0.1:8188":                      "http://127.0.0.1:8188",
		"HTTP://192.168.1.20:8188":            "http://192.168.1.20:8188",
		"https://comfy.lan/sub/":              "https://comfy.lan/sub",
		"http://127.0.0.1:8188/prompt":        "http://127.0.0.1:8188",
		"http://127.0.0.1:8188/system_stats/": "http://127.0.0.1:8188",
		"http://[::1]:8188":                   "http://[::1]:8188",
	}
	for in, want := range good {
		got, err := NormalizeURL(in)
		if err != nil || got != want {
			t.Errorf("NormalizeURL(%q) = %q, %v; want %q", in, got, err, want)
		}
	}
	for _, bad := range []string{
		"ftp://127.0.0.1:8188", "http://user:pw@127.0.0.1:8188", "http://127.0.0.1:8188/?x=1",
		"http://127.0.0.1:8188/#a", "http://", "http://127.0.0.1 :8188", "http://a\x07b", "file:///etc/passwd",
		"http://" + strings.Repeat("a", 400),
	} {
		if got, err := NormalizeURL(bad); err == nil {
			t.Errorf("NormalizeURL(%q) = %q, want an error", bad, got)
		}
	}
	if _, err := NormalizeCheckpoint("sdxl/juggernaut XL v9.safetensors"); err != nil {
		t.Errorf("a checkpoint in a sub-folder, with spaces, was refused: %v", err)
	}
	if _, err := NormalizeCheckpoint("a\nb"); err == nil {
		t.Error("a checkpoint name with a newline was taken")
	}
}

// A Flux-style workflow like the one the Comfy UI Image Gen mod ships: the
// prompt node is marked with "(Prompt)", the seed comes from its own node,
// and the ids are the "90:77" kind ComfyUI gives nodes inside a group.
const markedWorkflow = `{
  "90:77": {"class_type": "CLIPTextEncode", "_meta": {"title": "CLIP Text Encode"}, "inputs": {"text": "a goblin (Prompt)", "clip": ["38", 0]}},
  "90:78": {"class_type": "CLIPTextEncode", "_meta": {"title": "Style"}, "inputs": {"text": "oil painting", "clip": ["38", 0]}},
  "38": {"class_type": "CLIPLoader", "inputs": {"clip_name": "t5.safetensors", "type": "flux"}},
  "12": {"class_type": "UNETLoader", "inputs": {"unet_name": "flux1-dev.safetensors", "weight_dtype": "default"}},
  "92": {"class_type": "SeedNode", "inputs": {"seed": 1234}},
  "31": {"class_type": "KSampler", "inputs": {"seed": ["92", 0], "steps": 20, "cfg": 1, "model": ["12", 0],
         "positive": ["35", 0], "negative": ["90:78", 0], "latent_image": ["27", 0], "sampler_name": "euler", "scheduler": "simple", "denoise": 1}},
  "35": {"class_type": "FluxGuidance", "inputs": {"guidance": 3.5, "conditioning": ["90:78", 0]}},
  "27": {"class_type": "EmptySD3LatentImage", "inputs": {"width": 832, "height": 1216, "batch_size": 1}},
  "8": {"class_type": "VAEDecode", "inputs": {"samples": ["31", 0], "vae": ["10", 0]}},
  "10": {"class_type": "VAELoader", "inputs": {"vae_name": "ae.safetensors"}},
  "46": {"class_type": "SaveImage", "inputs": {"filename_prefix": "ComfyUI", "images": ["8", 0]}}
}`

// ComfyUI's own default graph, exported for the API, with nothing marked.
const plainWorkflow = `{
  "3": {"class_type": "KSampler", "inputs": {"seed": 156680208700286, "steps": 20, "cfg": 8, "sampler_name": "euler", "scheduler": "normal", "denoise": 1,
        "model": ["4", 0], "positive": ["6", 0], "negative": ["7", 0], "latent_image": ["5", 0]}},
  "4": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": "v1-5-pruned-emaonly.safetensors"}},
  "5": {"class_type": "EmptyLatentImage", "inputs": {"width": 512, "height": 512, "batch_size": 1}},
  "6": {"class_type": "CLIPTextEncode", "inputs": {"text": "beautiful scenery", "clip": ["4", 1]}},
  "7": {"class_type": "CLIPTextEncode", "inputs": {"text": "text, watermark", "clip": ["4", 1]}},
  "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["4", 2]}},
  "9": {"class_type": "SaveImage", "inputs": {"filename_prefix": "ComfyUI", "images": ["8", 0]}}
}`

func TestAnalyzeFindsTheMarkedPrompt(t *testing.T) {
	sum, err := Analyze([]byte(markedWorkflow))
	if err != nil {
		t.Fatal(err)
	}
	if sum.Prompt == nil || sum.Prompt.Node != "90:77" || sum.Prompt.Input != "text" {
		t.Errorf("prompt = %+v, want node 90:77's text", sum.Prompt)
	}
	if sum.Seed == nil || sum.Seed.Node != "92" || sum.Seed.Input != "seed" {
		t.Errorf("seed = %+v, want the seed node it is wired to", sum.Seed)
	}
	if sum.Output == nil || sum.Output.Node != "46" {
		t.Errorf("output = %+v, want the SaveImage node", sum.Output)
	}
	if sum.Negative == nil || sum.Negative.Node != "90:78" {
		t.Errorf("negative = %+v", sum.Negative)
	}
	if sum.Width != 832 || sum.Height != 1216 || sum.Checkpoint != "flux1-dev.safetensors" || sum.checkpointFromLoader {
		t.Errorf("facts = %dx%d %q %v", sum.Width, sum.Height, sum.Checkpoint, sum.checkpointFromLoader)
	}
	if sum.Nodes != 11 || !contains(sum.Classes, "SeedNode") || !contains(sum.Classes, "FluxGuidance") {
		t.Errorf("nodes %d, classes %v", sum.Nodes, sum.Classes)
	}
}

func TestAnalyzeFollowsTheSampler(t *testing.T) {
	sum, err := Analyze([]byte(plainWorkflow))
	if err != nil {
		t.Fatal(err)
	}
	if sum.Prompt == nil || sum.Prompt.Node != "6" {
		t.Errorf("prompt = %+v, want the positive text, node 6", sum.Prompt)
	}
	if sum.Negative == nil || sum.Negative.Node != "7" {
		t.Errorf("negative = %+v, want node 7", sum.Negative)
	}
	if sum.Seed == nil || sum.Seed.Node != "3" {
		t.Errorf("seed = %+v, want the sampler's own", sum.Seed)
	}
	if sum.Checkpoint != "v1-5-pruned-emaonly.safetensors" || !sum.checkpointFromLoader || len(sum.Warnings) != 0 {
		t.Errorf("checkpoint %q, warnings %v", sum.Checkpoint, sum.Warnings)
	}
}

// Through a FluxGuidance node to the text, with the text itself held by a
// String node wired in: both are walked.
func TestAnalyzeWalksConditioningAndStringNodes(t *testing.T) {
	wf := `{
	  "1": {"class_type": "PrimitiveStringMultiline", "inputs": {"value": "a cat"}},
	  "2": {"class_type": "CLIPTextEncode", "inputs": {"text": ["1", 0], "clip": ["5", 1]}},
	  "3": {"class_type": "FluxGuidance", "inputs": {"guidance": 3.5, "conditioning": ["2", 0]}},
	  "4": {"class_type": "BasicGuider", "inputs": {"model": ["5", 0], "conditioning": ["3", 0]}},
	  "5": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": "flux.safetensors"}},
	  "6": {"class_type": "RandomNoise", "inputs": {"noise_seed": 7}},
	  "7": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "x"}}
	}`
	sum, err := Analyze([]byte(wf))
	if err != nil {
		t.Fatal(err)
	}
	if sum.Prompt == nil || sum.Prompt.Node != "1" || sum.Prompt.Input != "value" {
		t.Errorf("prompt = %+v, want the String node's value", sum.Prompt)
	}
	if sum.Seed == nil || sum.Seed.Node != "6" || sum.Seed.Input != "noise_seed" {
		t.Errorf("seed = %+v", sum.Seed)
	}
}

func TestAnalyzeExplainsWhatIsWrong(t *testing.T) {
	cases := map[string]string{
		`{"last_node_id": 9, "nodes": [], "links": []}`: "Export (API)",
		`not json`:              "not JSON",
		`{}`:                    "no nodes",
		`{"1": {"inputs": {}}}`: "no class_type",
		`{"1": {"class_type": "SaveImage", "inputs": {}}}`:                 "where the prompt goes",
		`{"1": {"class_type": "CLIPTextEncode", "inputs": {"text": "x"}}}`: "never saves a picture",
	}
	for in, want := range cases {
		_, err := Analyze([]byte(in))
		if err == nil || !strings.Contains(err.Error(), want) {
			t.Errorf("Analyze(%s) = %v, want an error saying %q", in, err, want)
		}
	}
	// A workflow wrapped as ComfyUI's history keeps it is still a workflow.
	if _, err := Analyze([]byte(`{"prompt": ` + plainWorkflow + `}`)); err != nil {
		t.Errorf("a wrapped workflow was refused: %v", err)
	}
}

func TestBuiltinFitsItsCheckpoint(t *testing.T) {
	for ckpt, size := range map[string]float64{
		"v1-5-pruned-emaonly.safetensors": 512, "juggernautXL_v9.safetensors": 1024,
		"ponyDiffusionV6.safetensors": 1024, "flux1-dev-fp8.safetensors": 1024,
	} {
		wf := Builtin(ckpt)
		if got := wf.inputs(builtinLatent)["width"]; got != size {
			t.Errorf("%s: width %v, want %v", ckpt, got, size)
		}
		if got := wf.inputs(builtinCheckpoint)["ckpt_name"]; got != ckpt {
			t.Errorf("%s: loads %v", ckpt, got)
		}
		sum := wf.summarize()
		if sum.Problem != "" || sum.Prompt.Node != builtinPositive || sum.Seed.Node != builtinSampler || sum.Output.Node != builtinSave {
			t.Errorf("%s: the built-in workflow does not analyse as itself: %+v", ckpt, sum)
		}
	}
	if cfg := Builtin("flux1-schnell.safetensors").inputs(builtinSampler)["cfg"]; cfg != 1.0 {
		t.Errorf("flux cfg = %v", cfg)
	}
}

func TestSaveAndResetWorkflow(t *testing.T) {
	dir := t.TempDir()
	s, err := New(Settings{}, dir)
	if err != nil {
		t.Fatal(err)
	}
	if got := s.Workflow(); got.Source != SourceBuiltin || got.Problem != "" {
		t.Fatalf("with nothing uploaded: %+v", got)
	}
	if _, err := s.SaveWorkflow("bad.json", []byte(`{"nodes": [], "links": []}`)); err != ErrEditorFormat {
		t.Fatalf("editor format: %v", err)
	}
	if _, err := os.Stat(filepath.Join(dir, "comfyui", "workflow.json")); !os.IsNotExist(err) {
		t.Fatal("a workflow that cannot be used was written")
	}
	sum, err := s.SaveWorkflow(`C:\Users\me\Downloads\my flux.json`, []byte(markedWorkflow))
	if err != nil {
		t.Fatal(err)
	}
	if sum.Source != SourceUploaded || sum.Name != "my flux.json" {
		t.Errorf("saved as %+v", sum)
	}
	got := s.Workflow()
	if got.Source != SourceUploaded || got.Name != "my flux.json" || got.Prompt.Node != "90:77" {
		t.Errorf("read back as %+v", got)
	}
	if wf, err := s.LoadWorkflow(); err != nil || wf == nil || wf.class("46") != "SaveImage" {
		t.Errorf("LoadWorkflow = %v, %v", wf, err)
	}
	// A broken file put there by hand is reported, not replaced.
	os.WriteFile(filepath.Join(dir, "comfyui", "workflow.json"), []byte(`{"nodes":[],"links":[]}`), 0o600)
	if st := (&Service{dir: filepath.Join(dir, "comfyui"), settings: Settings{Enabled: true, URL: DefaultURL}}).Status(); st.Usable || !strings.Contains(st.Detail, "Export (API)") {
		t.Errorf("a broken saved workflow: %+v", st)
	}
	if err := s.ResetWorkflow(); err != nil {
		t.Fatal(err)
	}
	if got := s.Workflow(); got.Source != SourceBuiltin {
		t.Errorf("after reset: %+v", got)
	}
	if err := s.ResetWorkflow(); err != nil {
		t.Errorf("a second reset: %v", err)
	}
}

// fakeComfy answers like ComfyUI: /system_stats, and /object_info/<class>
// for the classes it has.
type fakeComfy struct {
	srv         *httptest.Server
	mu          sync.Mutex
	paths       []string
	checkpoints []string
	newFormat   bool
	has         map[string]bool
}

func newFakeComfy(t *testing.T) *fakeComfy {
	f := &fakeComfy{checkpoints: []string{"sd15.safetensors", "sdxl/juggernautXL.safetensors"}, has: map[string]bool{}}
	for _, c := range []string{"KSampler", "CheckpointLoaderSimple", "EmptyLatentImage", "CLIPTextEncode", "VAEDecode", "SaveImage",
		"CLIPLoader", "UNETLoader", "FluxGuidance", "EmptySD3LatentImage", "VAELoader"} {
		f.has[c] = true
	}
	f.srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		f.mu.Lock()
		f.paths = append(f.paths, r.URL.Path)
		f.mu.Unlock()
		switch {
		case r.URL.Path == "/system_stats":
			json.NewEncoder(w).Encode(map[string]any{
				"system":  map[string]any{"os": "posix", "comfyui_version": "0.3.75"},
				"devices": []any{map[string]any{"name": "cuda:0 NVIDIA GeForce RTX 4070", "type": "cuda", "vram_total": 12878086144, "vram_free": 11000000000}},
			})
		case r.URL.Path == "/object_info/CheckpointLoaderSimple":
			spec := []any{f.checkpoints, map[string]any{}}
			if f.newFormat {
				spec = []any{"COMBO", map[string]any{"options": f.checkpoints}}
			}
			json.NewEncoder(w).Encode(map[string]any{"CheckpointLoaderSimple": map[string]any{
				"input": map[string]any{"required": map[string]any{"ckpt_name": spec}}}})
		case strings.HasPrefix(r.URL.Path, "/object_info/"):
			class := strings.TrimPrefix(r.URL.Path, "/object_info/")
			if f.has[class] {
				json.NewEncoder(w).Encode(map[string]any{class: map[string]any{"name": class}})
			} else {
				w.Write([]byte("{}"))
			}
		default:
			http.NotFound(w, r)
		}
	}))
	t.Cleanup(f.srv.Close)
	return f
}

func TestTestBuiltin(t *testing.T) {
	f := newFakeComfy(t)
	s, _ := New(Settings{URL: f.srv.URL}, t.TempDir())

	res := s.Test(context.Background(), f.srv.URL, "")
	if !res.OK || !res.Ready || res.Version != "0.3.75" || len(res.Devices) != 1 || res.Devices[0].VRAMTotal != 12878086144 {
		t.Fatalf("%+v", res)
	}
	if res.Workflow.Checkpoint != "sd15.safetensors" || len(res.Workflow.Warnings) != 1 {
		t.Errorf("with no model chosen, the first is used and said so: %+v", res.Workflow)
	}
	if res := s.Test(context.Background(), f.srv.URL, "sdxl/juggernautXL.safetensors"); !res.Ready || res.Workflow.Checkpoint != "sdxl/juggernautXL.safetensors" {
		t.Errorf("a chosen model: %+v", res)
	}
	if res := s.Test(context.Background(), f.srv.URL, "gone.safetensors"); res.Ready || !strings.Contains(res.Problem, "does not have the chosen model") {
		t.Errorf("a model ComfyUI lacks: %+v", res)
	}
	f.checkpoints = []string{"juggernautXL.safetensors", "sd15.safetensors"}
	if res := s.Test(context.Background(), f.srv.URL, ""); res.Workflow.Width != 1024 || res.Workflow.Checkpoint != "juggernautXL.safetensors" {
		t.Errorf("with no model chosen, the summary is sized for the first one: %+v", res.Workflow)
	}
	f.newFormat = true
	if res := s.Test(context.Background(), f.srv.URL, ""); len(res.Checkpoints) != 2 || !res.Ready {
		t.Errorf("ComfyUI's newer COMBO format: %+v", res)
	}
	f.checkpoints = []string{}
	if res := s.Test(context.Background(), f.srv.URL, ""); res.Ready || !strings.Contains(res.Problem, "no checkpoints") {
		t.Errorf("no checkpoints: %+v", res)
	}
}

func TestTestUploaded(t *testing.T) {
	f := newFakeComfy(t)
	s, _ := New(Settings{URL: f.srv.URL}, t.TempDir())
	if _, err := s.SaveWorkflow("flux.json", []byte(markedWorkflow)); err != nil {
		t.Fatal(err)
	}
	res := s.Test(context.Background(), f.srv.URL, "")
	if res.Ready || len(res.MissingNodes) != 1 || res.MissingNodes[0] != "SeedNode" || !strings.Contains(res.Problem, "Install Missing Custom Nodes") {
		t.Fatalf("a custom node ComfyUI lacks: %+v", res)
	}
	f.has["SeedNode"] = true
	if res := s.Test(context.Background(), f.srv.URL, ""); !res.Ready {
		t.Errorf("with every node: %+v", res)
	}

	if _, err := s.SaveWorkflow("plain.json", []byte(plainWorkflow)); err != nil {
		t.Fatal(err)
	}
	if res := s.Test(context.Background(), f.srv.URL, ""); res.Ready || !strings.Contains(res.Problem, "v1-5-pruned-emaonly.safetensors") {
		t.Errorf("a checkpoint ComfyUI lacks: %+v", res)
	}
	f.checkpoints = append(f.checkpoints, "v1-5-pruned-emaonly.safetensors")
	if res := s.Test(context.Background(), f.srv.URL, ""); !res.Ready {
		t.Errorf("once it has it: %+v", res)
	}
}

func TestTestSaysWhatIsWrongWithTheAddress(t *testing.T) {
	s, _ := New(Settings{}, t.TempDir())
	// A port nothing listens on.
	if res := s.Test(context.Background(), "http://127.0.0.1:1", ""); res.OK || !strings.Contains(res.Error, "Is ComfyUI running?") {
		t.Errorf("nothing listening: %+v", res)
	}
	// Something that is not ComfyUI.
	other := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/system_stats" {
			w.Write([]byte(`{"hello": "world"}`))
			return
		}
		w.Write([]byte("<html>"))
	}))
	defer other.Close()
	if res := s.Test(context.Background(), other.URL, ""); res.OK || !strings.Contains(res.Error, "not the way ComfyUI does") {
		t.Errorf("not ComfyUI: %+v", res)
	}
	notFound := httptest.NewServer(http.NotFoundHandler())
	defer notFound.Close()
	if res := s.Test(context.Background(), notFound.URL, ""); res.OK || !strings.Contains(res.Error, "error 404") {
		t.Errorf("a 404: %+v", res)
	}
	// A redirect to somewhere else is not followed.
	elsewhere := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		t.Error("the redirect was followed to another address")
	}))
	defer elsewhere.Close()
	redir := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Redirect(w, r, elsewhere.URL+r.URL.Path, http.StatusFound)
	}))
	defer redir.Close()
	if res := s.Test(context.Background(), redir.URL, ""); res.OK {
		t.Errorf("a redirect elsewhere: %+v", res)
	}
}
