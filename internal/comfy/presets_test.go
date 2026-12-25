package comfy

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"
	"time"
)

// The nodes ComfyUI has built in that the presets use. A preset must never
// need a custom node: nothing gets installed for it.
var coreNodes = map[string]bool{
	"CheckpointLoaderSimple": true, "LoraLoaderModelOnly": true, "ModelSamplingDiscrete": true,
	"EmptyLatentImage": true, "CLIPTextEncode": true, "KSampler": true, "VAEDecode": true, "SaveImage": true,
	"UNETLoader": true, "CLIPLoader": true, "VAELoader": true, "ConditioningZeroOut": true, "CFGGuider": true,
	"KSamplerSelect": true, "Flux2Scheduler": true, "RandomNoise": true, "EmptyFlux2LatentImage": true,
	"SamplerCustomAdvanced": true, "ModelSamplingAuraFlow": true, "EmptySD3LatentImage": true,
}

func TestPresetsAreWholeWorkflows(t *testing.T) {
	if len(Presets()) != 4 {
		t.Fatalf("want the four presets Eli chose, have %d", len(Presets()))
	}
	hex64 := regexp.MustCompile(`^[0-9a-f]{64}$`)
	seen := map[string]bool{}
	for _, p := range Presets() {
		if seen[p.Key] || p.Key == ChoiceBuiltin || p.Key == ChoiceUploaded {
			t.Errorf("%s: key taken", p.Key)
		}
		seen[p.Key] = true
		wf := p.Workflow()
		// Through JSON and back, as a file would be: it must still parse.
		raw, _ := json.Marshal(wf)
		if _, err := parse(raw); err != nil {
			t.Fatalf("%s: %v", p.Key, err)
		}
		sum := wf.summarize()
		if sum.Problem != "" || sum.Prompt == nil || sum.Output == nil || sum.Seed == nil {
			t.Fatalf("%s: %+v", p.Key, sum)
		}
		if wf.title(sum.Prompt.Node) != "GobboNet prompt" {
			t.Errorf("%s: the prompt went to %+v", p.Key, sum.Prompt)
		}
		if sum.Negative != nil && sum.Negative.Node == sum.Prompt.Node {
			t.Errorf("%s: negative is the prompt", p.Key)
		}
		if sum.Width != p.Size || sum.Height != p.Size {
			t.Errorf("%s: size %dx%d, want %d", p.Key, sum.Width, sum.Height, p.Size)
		}
		for _, c := range sum.Classes {
			if !coreNodes[c] {
				t.Errorf("%s uses %s, which is not one of ComfyUI's own nodes", p.Key, c)
			}
		}
		if len(sum.Warnings) > 0 {
			t.Errorf("%s: warnings %v", p.Key, sum.Warnings)
		}
		// Every file is loaded by the workflow, by the loader of its folder.
		for _, f := range p.Files {
			if !hex64.MatchString(f.SHA256) || f.Bytes <= 0 || !strings.HasPrefix(f.URL, "https://huggingface.co/") || f.License == "" || !strings.HasPrefix(f.LicenseURL, "https://") {
				t.Errorf("%s: %s is not pinned: %+v", p.Key, f.Name, f)
			}
			ld, ok := folderLoaders[f.Folder]
			if !ok {
				t.Fatalf("%s: no loader for %s", p.Key, f.Folder)
			}
			found := false
			for _, id := range wf.ids() {
				if wf.class(id) == ld[0] && wf.inputs(id)[ld[1]] == f.Name {
					found = true
				}
			}
			if !found {
				t.Errorf("%s: no %s loads %s", p.Key, ld[0], f.Name)
			}
		}
		// Nothing else is loaded that the preset does not bring.
		for _, id := range wf.ids() {
			for folder, ld := range folderLoaders {
				if wf.class(id) != ld[0] {
					continue
				}
				name, _ := wf.inputs(id)[ld[1]].(string)
				ok := false
				for _, f := range p.Files {
					ok = ok || (f.Folder == folder && f.Name == name)
				}
				if !ok {
					t.Errorf("%s: node %s loads %q, which the preset does not download", p.Key, id, name)
				}
			}
		}
		// Each preset's workflow is made afresh: filling one never
		// touches the next.
		_ = wf.fill(sum, PictureRequest{Prompt: "a goblin"}, 7)
		if again := p.Workflow(); again.inputs(sum.Prompt.Node)[sum.Prompt.Input] != "" {
			t.Errorf("%s: the workflow is shared between pictures", p.Key)
		}
	}
	// One file, one pin, whichever preset brings it.
	pins := map[string]string{}
	for _, p := range Presets() {
		for _, f := range p.Files {
			k := f.Folder + "/" + f.Name
			if old, ok := pins[k]; ok && old != f.SHA256 {
				t.Errorf("%s is pinned twice, differently", k)
			}
			pins[k] = f.SHA256
		}
	}
	// The starters are the same files as the presets built on them.
	for _, m := range Starters() {
		if pins["checkpoints/"+m.File] != m.SHA256 {
			t.Errorf("starter %s and the preset disagree", m.File)
		}
	}
}

func TestPresetChoiceKeepsAnUpload(t *testing.T) {
	s, err := New(Settings{Mode: ModeOwn}, t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	if w := s.Workflow(); w.Source != SourceBuiltin {
		t.Fatalf("start: %+v", w)
	}
	if err := s.Choose("nope"); err == nil {
		t.Fatal("an unknown preset was taken")
	}
	if err := s.Choose(ChoiceUploaded); err == nil {
		t.Fatal("chose an upload that is not there")
	}
	if err := s.Choose("flux2-klein-4b"); err != nil {
		t.Fatal(err)
	}
	w := s.Workflow()
	if w.Source != SourcePreset || w.Preset != "flux2-klein-4b" || w.Name != "FLUX.2 klein 4B" || w.Problem != "" {
		t.Fatalf("preset: %+v", w)
	}
	wf, err := s.LoadWorkflow()
	if err != nil || wf == nil || wf.class("8") != "Flux2Scheduler" {
		t.Fatalf("load: %v %v", wf, err)
	}
	// An upload is used at once and clears the choice.
	up, _ := json.Marshal(Builtin("mine.safetensors"))
	if _, err := s.SaveWorkflow("mine.json", up); err != nil {
		t.Fatal(err)
	}
	if w := s.Workflow(); w.Source != SourceUploaded || s.Choice() != "" {
		t.Fatalf("after upload: %+v %q", w, s.Choice())
	}
	// A preset or the built-in one keeps the upload, to come back to.
	_ = s.Choose("z-image-turbo")
	if name, ok := s.HasUploaded(); !ok || name != "mine.json" {
		t.Fatal("the upload went")
	}
	_ = s.Choose(ChoiceBuiltin)
	if w := s.Workflow(); w.Source != SourceBuiltin {
		t.Fatalf("builtin: %+v", w)
	}
	if wf, _ := s.LoadWorkflow(); wf != nil {
		t.Fatal("built-in loads a file")
	}
	_ = s.Choose(ChoiceUploaded)
	if w := s.Workflow(); w.Source != SourceUploaded {
		t.Fatalf("back to the upload: %+v", w)
	}
	// REMOVE MY WORKFLOW removes the upload and keeps a preset chosen...
	_ = s.Choose("fast-sd15")
	if err := s.ResetWorkflow(); err != nil {
		t.Fatal(err)
	}
	if _, ok := s.HasUploaded(); ok || s.Choice() != "fast-sd15" || s.Workflow().Source != SourcePreset {
		t.Fatalf("remove with a preset chosen: %q %+v", s.Choice(), s.Workflow())
	}
	// ...and with the upload in use, the built-in workflow comes back.
	if _, err := s.SaveWorkflow("mine.json", up); err != nil {
		t.Fatal(err)
	}
	if err := s.ResetWorkflow(); err != nil {
		t.Fatal(err)
	}
	if _, ok := s.HasUploaded(); ok || s.Choice() != "" || s.Workflow().Source != SourceBuiltin {
		t.Fatal("reset left something")
	}
}

// fakeInstalled makes the two files Installed looks for.
func fakeInstalled(t *testing.T, s *Service) {
	t.Helper()
	for _, p := range []string{s.EnvPython(), filepath.Join(s.AppDir(), "main.py")} {
		_ = os.MkdirAll(filepath.Dir(p), 0o755)
		if err := os.WriteFile(p, []byte("x"), 0o755); err != nil {
			t.Fatal(err)
		}
	}
	if err := s.writeInstall(InstallInfo{ComfyVersion: ComfyVersion}); err != nil {
		t.Fatal(err)
	}
}

func TestPresetDownloadsWhatIsMissing(t *testing.T) {
	bodies := map[string][]byte{"loras/a.safetensors": []byte("lora bytes"), "text_encoders/b.safetensors": []byte("encoder bytes!")}
	sha := func(b []byte) string { h := sha256.Sum256(b); return hex.EncodeToString(h[:]) }
	var served []string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		k := strings.TrimPrefix(r.URL.Path, "/")
		served = append(served, k)
		b, ok := bodies[k]
		if !ok {
			http.NotFound(w, r)
			return
		}
		_, _ = w.Write(b)
	}))
	defer srv.Close()
	old, oldBase := presets, presetURLBase
	defer func() { presets, presetURLBase = old, oldBase }()
	presetURLBase = srv.URL
	presets = []Preset{{Key: "fake", Display: "Fake", Size: 512, Files: []PresetFile{
		{Name: "a.safetensors", Folder: "loras", Bytes: int64(len(bodies["loras/a.safetensors"])), SHA256: sha(bodies["loras/a.safetensors"])},
		{Name: "b.safetensors", Folder: "text_encoders", Bytes: int64(len(bodies["text_encoders/b.safetensors"])), SHA256: sha(bodies["text_encoders/b.safetensors"])},
	}, build: func() Workflow { return Builtin("x.safetensors") }}}

	s, _ := New(Settings{Enabled: true, Mode: ModeGobboNet}, t.TempDir())
	if _, err := s.StartPresetDownload("fake", 0); err == nil {
		t.Fatal("downloaded with no ComfyUI set up")
	}
	fakeInstalled(t, s)
	_ = s.Choose("fake")
	if w := s.Workflow(); !strings.Contains(w.Problem, "still needs") {
		t.Fatalf("missing files not said: %+v", w)
	}
	if st := s.Status(); st.Usable {
		t.Fatal("usable without its files")
	}
	// Not enough room: nothing starts.
	if _, err := s.StartPresetDownload("fake", 10); err == nil || !strings.Contains(err.Error(), "free") {
		t.Fatalf("space: %v", err)
	}
	// One file is here already and is not fetched again.
	have := s.ModelPath(presets[0].Files[0])
	_ = os.MkdirAll(filepath.Dir(have), 0o755)
	_ = os.WriteFile(have, bodies["loras/a.safetensors"], 0o644)
	started, err := s.StartPresetDownload("fake", 0)
	if err != nil || !started {
		t.Fatalf("start: %v %v", started, err)
	}
	deadline := time.Now().Add(5 * time.Second)
	for s.PresetDownloadStatus().State == SetupRunning && time.Now().Before(deadline) {
		time.Sleep(10 * time.Millisecond)
	}
	st := s.PresetDownloadStatus()
	if st.State != SetupDone || st.Percent != 100 {
		t.Fatalf("download: %+v", st)
	}
	if len(served) != 1 || served[0] != "text_encoders/b.safetensors" {
		t.Fatalf("fetched %v", served)
	}
	if w := s.Workflow(); w.Problem != "" || !s.Status().Usable {
		t.Fatalf("after: %+v", w)
	}
	if v := s.PresetsView(); !v[0].Files[0].Have || !v[0].Files[1].Have {
		t.Fatalf("view: %+v", v)
	}
	if again, err := s.StartPresetDownload("fake", 0); again || err != nil {
		t.Fatal("downloaded what is here")
	}
}

func TestPresetDownloadRefusesAFileThatIsNotThePin(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { _, _ = w.Write([]byte("tampered!")) }))
	defer srv.Close()
	old, oldBase := presets, presetURLBase
	defer func() { presets, presetURLBase = old, oldBase }()
	presetURLBase = srv.URL
	presets = []Preset{{Key: "fake", Display: "Fake", Files: []PresetFile{
		{Name: "a.safetensors", Folder: "vae", Bytes: 9, SHA256: strings.Repeat("0", 64)},
	}, build: func() Workflow { return Builtin("x") }}}
	s, _ := New(Settings{Mode: ModeGobboNet}, t.TempDir())
	fakeInstalled(t, s)
	if _, err := s.StartPresetDownload("fake", 0); err != nil {
		t.Fatal(err)
	}
	for i := 0; i < 500 && s.PresetDownloadStatus().State == SetupRunning; i++ {
		time.Sleep(10 * time.Millisecond)
	}
	st := s.PresetDownloadStatus()
	if st.State != SetupFailed || !strings.Contains(st.Message, "SHA-256") {
		t.Fatalf("%+v", st)
	}
	if _, err := os.Stat(s.ModelPath(presets[0].Files[0])); err == nil {
		t.Fatal("kept a file that is not the pin")
	}
}

func TestOwnComfyIsNotDownloadedInto(t *testing.T) {
	s, _ := New(Settings{Mode: ModeOwn}, t.TempDir())
	if _, err := s.StartPresetDownload("fast-sdxl", 0); err == nil {
		t.Fatal("downloaded into the user's own ComfyUI")
	}
	_ = s.Choose("fast-sdxl")
	if w := s.Workflow(); w.Problem != "" {
		t.Fatalf("own ComfyUI: TEST says what is missing, not the status: %+v", w)
	}
}
