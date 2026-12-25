package comfy

// Presets (1.8.5): four ready-made workflows, each with the model files it
// needs, picked from one list in CONFIG > Advanced > ComfyUI. GobboNet
// wrote them in ComfyUI's API format from ComfyUI's own templates (the MIT
// licensed Comfy-Org/workflow_templates), using only nodes ComfyUI has
// built in, so nothing extra has to be installed.
//
// Choosing a preset and pressing CONFIG's SAVE switches the workflow; with
// GobboNet's own ComfyUI it also downloads whatever files are missing into
// base/models, each checked against its pinned SHA-256. With the user's own
// ComfyUI the panel lists the files and where they go instead, since that
// ComfyUI may be on another PC.
//
// Which workflow is in use is kept in comfyui/workflow-choice.txt:
//
//	(no file)   the uploaded workflow if there is one, else the built-in one
//	builtin     the built-in one, even with an uploaded workflow kept
//	<key>       that preset
//
// So choosing a preset keeps an uploaded workflow, and choosing it again
// is one pick in the same list.

import (
	"context"
	"errors"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"
)

// SourcePreset is a workflow GobboNet ships.
const SourcePreset = "preset"

// Choices that are not presets.
const (
	ChoiceBuiltin  = "builtin"
	ChoiceUploaded = "uploaded"
)

const choiceFile = "workflow-choice.txt"

// MoreWorkflowsURL is where the panel's "More workflows" link goes:
// ComfyUI's own page about its template library. Those templates are in
// the editor's format, so the page tells the user to open one in ComfyUI
// and export it with Workflow > Export (API) before uploading it here.
const MoreWorkflowsURL = "https://docs.comfy.org/interface/features/template"

// PresetFile is one model file a preset needs.
type PresetFile struct {
	// Name is the file's name in its folder, as the workflow names it.
	Name string `json:"name"`
	// Folder is the folder under ComfyUI's models folder.
	Folder     string `json:"folder"`
	Bytes      int64  `json:"bytes"`
	License    string `json:"license"`
	LicenseURL string `json:"license_url"`
	// URL is where it comes from; shown to someone who runs ComfyUI
	// themselves, so they can fetch it.
	URL    string `json:"url"`
	SHA256 string `json:"sha256"`
	// Have: it is in GobboNet's own ComfyUI already (status only).
	Have bool `json:"have,omitempty"`
}

// Preset is one ready-made workflow.
type Preset struct {
	Key     string `json:"key"`
	Display string `json:"display"`
	// About is one line on what it is good for.
	About string `json:"about"`
	// MinVRAMGB is the graphics card memory it is meant for. ComfyUI moves
	// what does not fit to the computer's memory, so less still works,
	// slowly.
	MinVRAMGB int          `json:"min_vram_gb"`
	Steps     int          `json:"steps"`
	Size      int          `json:"size"`
	Files     []PresetFile `json:"files"`
	build     func() Workflow
}

// Bytes is what all its files come to.
func (p Preset) Bytes() int64 {
	var n int64
	for _, f := range p.Files {
		n += f.Bytes
	}
	return n
}

// The files, each pinned from its repository's file list on Hugging Face
// (the LFS pointer's size and SHA-256). None of the repositories is gated.
var (
	fileSDXLBase = PresetFile{Name: "sd_xl_base_1.0.safetensors", Folder: "checkpoints", Bytes: 6938078334,
		License: "CreativeML Open RAIL++-M", LicenseURL: "https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/blob/main/LICENSE.md",
		URL:    "https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/resolve/main/sd_xl_base_1.0.safetensors",
		SHA256: "31e35c80fc4829d14f90153f4c74cd59c90b779f6afe05a74cd6120b893f7e5b"}
	fileSD15 = PresetFile{Name: "v1-5-pruned-emaonly.safetensors", Folder: "checkpoints", Bytes: 4265146304,
		License: "CreativeML Open RAIL-M", LicenseURL: "https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5/blob/main/README.md",
		URL:    "https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5/resolve/main/v1-5-pruned-emaonly.safetensors",
		SHA256: "6ce0161689b3853acaa03779ec93eafe75a02f4ced659bee03f50797806fa2fa"}
	fileLightning = PresetFile{Name: "sdxl_lightning_4step_lora.safetensors", Folder: "loras", Bytes: 393854592,
		License: "CreativeML Open RAIL++-M", LicenseURL: "https://huggingface.co/ByteDance/SDXL-Lightning/blob/main/LICENSE.md",
		URL:    "https://huggingface.co/ByteDance/SDXL-Lightning/resolve/main/sdxl_lightning_4step_lora.safetensors",
		SHA256: "bf56cf2657efb15e465d81402ed481d1e11c4677e4bcce1bc11fe71ad8506b79"}
	// Published as pytorch_lora_weights.safetensors; kept under a name that
	// says what it is.
	fileLCM = PresetFile{Name: "lcm-lora-sdv1-5.safetensors", Folder: "loras", Bytes: 134621556,
		License: "CreativeML Open RAIL++-M", LicenseURL: "https://huggingface.co/latent-consistency/lcm-lora-sdv1-5",
		URL:    "https://huggingface.co/latent-consistency/lcm-lora-sdv1-5/resolve/main/pytorch_lora_weights.safetensors",
		SHA256: "8f90d840e075ff588a58e22c6586e2ae9a6f7922996ee6649a7f01072333afe4"}
	fileKlein = PresetFile{Name: "flux-2-klein-4b-fp8.safetensors", Folder: "diffusion_models", Bytes: 4070624520,
		License: "Apache 2.0", LicenseURL: "https://huggingface.co/black-forest-labs/FLUX.2-klein-4b-fp8/blob/main/LICENSE.md",
		URL:    "https://huggingface.co/black-forest-labs/FLUX.2-klein-4b-fp8/resolve/main/flux-2-klein-4b-fp8.safetensors",
		SHA256: "97ed34fe0567e436200f2faee3939b88f2b5d99f8af2a4dc16532c4245c0ccb6"}
	// The FLUX.2 VAE from the Apache-licensed klein 4B repository (the copy
	// in Comfy-Org/flux2-dev sits under a non-commercial licence).
	fileFlux2VAE = PresetFile{Name: "flux2-vae.safetensors", Folder: "vae", Bytes: 336211292,
		License: "Apache 2.0", LicenseURL: "https://huggingface.co/Comfy-Org/flux2-klein-4B",
		URL:    "https://huggingface.co/Comfy-Org/flux2-klein-4B/resolve/main/split_files/vae/flux2-vae.safetensors",
		SHA256: "868fe7b343cc8f3a19dbcfcafbc3d5f888802be3f89bd81b65b3621a066ce8f3"}
	// One Qwen3 4B text encoder serves both FLUX.2 klein and Z-Image: the
	// two repositories hold the same file.
	fileQwen3 = PresetFile{Name: "qwen_3_4b.safetensors", Folder: "text_encoders", Bytes: 8044982048,
		License: "Apache 2.0", LicenseURL: "https://huggingface.co/Comfy-Org/z_image_turbo",
		URL:    "https://huggingface.co/Comfy-Org/z_image_turbo/resolve/main/split_files/text_encoders/qwen_3_4b.safetensors",
		SHA256: "6c671498573ac2f7a5501502ccce8d2b08ea6ca2f661c458e708f36b36edfc5a"}
	fileZImage = PresetFile{Name: "z_image_turbo_bf16.safetensors", Folder: "diffusion_models", Bytes: 12309866400,
		License: "Apache 2.0", LicenseURL: "https://huggingface.co/Comfy-Org/z_image_turbo",
		URL:    "https://huggingface.co/Comfy-Org/z_image_turbo/resolve/main/split_files/diffusion_models/z_image_turbo_bf16.safetensors",
		SHA256: "2407613050b809ffdff18a4ac99af83ea6b95443ecebdf80e064a79c825574a6"}
	fileFluxAE = PresetFile{Name: "ae.safetensors", Folder: "vae", Bytes: 335304388,
		License: "Apache 2.0", LicenseURL: "https://huggingface.co/Comfy-Org/z_image_turbo",
		URL:    "https://huggingface.co/Comfy-Org/z_image_turbo/resolve/main/split_files/vae/ae.safetensors",
		SHA256: "afc8e28272cd15db3919bacdb6918ce9c1ed22e96cb12c4d5ed0fba823529e38"}
)

var presets = []Preset{
	{
		Key: "fast-sdxl", Display: "Fast SDXL (4 steps)",
		About:     "SDXL with ByteDance's Lightning add-on: a 1024 × 1024 picture in 4 steps instead of 25.",
		MinVRAMGB: 8, Steps: 4, Size: 1024,
		Files: []PresetFile{fileSDXLBase, fileLightning},
		build: func() Workflow {
			return loraWorkflow(fileSDXLBase.Name, fileLightning.Name, false, 1024, 4, 1.0, "euler", "sgm_uniform", "")
		},
	},
	{
		Key: "fast-sd15", Display: "Fast SD 1.5 (LCM)",
		About:     "Stable Diffusion 1.5 with the LCM add-on: a 512 × 512 picture in 6 steps. The lightest; fine on small cards and the CPU.",
		MinVRAMGB: 0, Steps: 6, Size: 512,
		Files: []PresetFile{fileSD15, fileLCM},
		build: func() Workflow {
			return loraWorkflow(fileSD15.Name, fileLCM.Name, true, 512, 6, 1.5, "lcm", "sgm_uniform", BuiltinNegative)
		},
	},
	{
		Key: "flux2-klein-4b", Display: "FLUX.2 klein 4B",
		About:     "Black Forest Labs' small FLUX.2: much better pictures and lettering, 1024 × 1024 in 4 steps.",
		MinVRAMGB: 8, Steps: 4, Size: 1024,
		Files: []PresetFile{fileKlein, fileQwen3, fileFlux2VAE},
		build: kleinWorkflow,
	},
	{
		Key: "z-image-turbo", Display: "Z-Image Turbo",
		About:     "Tongyi's Z-Image Turbo: the most lifelike of the four, 1024 × 1024 in 8 steps.",
		MinVRAMGB: 12, Steps: 8, Size: 1024,
		Files: []PresetFile{fileZImage, fileQwen3, fileFluxAE},
		build: zImageWorkflow,
	},
}

// Presets lists them, in the order the panel shows them.
func Presets() []Preset {
	out := make([]Preset, len(presets))
	for i, p := range presets {
		out[i] = p
		out[i].Files = append([]PresetFile(nil), p.Files...)
	}
	return out
}

// PresetByKey finds one.
func PresetByKey(key string) (Preset, bool) {
	for _, p := range Presets() {
		if p.Key == key {
			return p, true
		}
	}
	return Preset{}, false
}

// Workflow is the preset's workflow, made afresh each time.
func (p Preset) Workflow() Workflow { return p.build() }

func node(class, title string, inputs map[string]any) map[string]any {
	return map[string]any{"class_type": class, "_meta": map[string]any{"title": title}, "inputs": inputs}
}

func wire(id string, out int) []any { return []any{id, float64(out)} }

// loraWorkflow is the built-in graph with a speed-up LoRA on the model,
// and for LCM the sampling LCM needs.
func loraWorkflow(ckpt, lora string, lcm bool, size, steps int, cfg float64, sampler, scheduler, negative string) Workflow {
	model := wire("10", 0)
	wf := Workflow{
		"4":  node("CheckpointLoaderSimple", "Load Checkpoint", map[string]any{"ckpt_name": ckpt}),
		"10": node("LoraLoaderModelOnly", "Speed-up LoRA", map[string]any{"model": wire("4", 0), "lora_name": lora, "strength_model": 1.0}),
		"5":  node("EmptyLatentImage", "Empty Latent Image", map[string]any{"width": float64(size), "height": float64(size), "batch_size": float64(1)}),
		"6":  node("CLIPTextEncode", "GobboNet prompt", map[string]any{"text": "", "clip": wire("4", 1)}),
		"7":  node("CLIPTextEncode", "Negative", map[string]any{"text": negative, "clip": wire("4", 1)}),
		"8":  node("VAEDecode", "VAE Decode", map[string]any{"samples": wire("3", 0), "vae": wire("4", 2)}),
		"9":  node("SaveImage", "Save Image", map[string]any{"filename_prefix": "GobboNet", "images": wire("8", 0)}),
	}
	if lcm {
		wf["11"] = node("ModelSamplingDiscrete", "LCM sampling", map[string]any{"model": wire("10", 0), "sampling": "lcm", "zsnr": false})
		model = wire("11", 0)
	}
	wf["3"] = node("KSampler", "KSampler", map[string]any{
		"seed": float64(0), "steps": float64(steps), "cfg": cfg, "sampler_name": sampler, "scheduler": scheduler, "denoise": 1.0,
		"model": model, "positive": wire("6", 0), "negative": wire("7", 0), "latent_image": wire("5", 0),
	})
	return wf
}

// kleinWorkflow follows ComfyUI's "FLUX.2 Klein 4B Distilled" template.
func kleinWorkflow() Workflow {
	return Workflow{
		"1":  node("UNETLoader", "Load Diffusion Model", map[string]any{"unet_name": fileKlein.Name, "weight_dtype": "default"}),
		"2":  node("CLIPLoader", "Load CLIP", map[string]any{"clip_name": fileQwen3.Name, "type": "flux2", "device": "default"}),
		"3":  node("VAELoader", "Load VAE", map[string]any{"vae_name": fileFlux2VAE.Name}),
		"4":  node("CLIPTextEncode", "GobboNet prompt", map[string]any{"text": "", "clip": wire("2", 0)}),
		"5":  node("ConditioningZeroOut", "No negative", map[string]any{"conditioning": wire("4", 0)}),
		"6":  node("CFGGuider", "CFG Guider", map[string]any{"model": wire("1", 0), "positive": wire("4", 0), "negative": wire("5", 0), "cfg": 1.0}),
		"7":  node("KSamplerSelect", "Sampler", map[string]any{"sampler_name": "euler"}),
		"8":  node("Flux2Scheduler", "Scheduler", map[string]any{"steps": float64(4), "width": float64(1024), "height": float64(1024)}),
		"9":  node("RandomNoise", "Noise", map[string]any{"noise_seed": float64(0)}),
		"10": node("EmptyFlux2LatentImage", "Empty Latent", map[string]any{"width": float64(1024), "height": float64(1024), "batch_size": float64(1)}),
		"11": node("SamplerCustomAdvanced", "Sampler (advanced)", map[string]any{"noise": wire("9", 0), "guider": wire("6", 0), "sampler": wire("7", 0), "sigmas": wire("8", 0), "latent_image": wire("10", 0)}),
		"12": node("VAEDecode", "VAE Decode", map[string]any{"samples": wire("11", 0), "vae": wire("3", 0)}),
		"13": node("SaveImage", "Save Image", map[string]any{"filename_prefix": "GobboNet", "images": wire("12", 0)}),
	}
}

// zImageWorkflow follows ComfyUI's "Z-Image-Turbo" template.
func zImageWorkflow() Workflow {
	return Workflow{
		"1":  node("UNETLoader", "Load Diffusion Model", map[string]any{"unet_name": fileZImage.Name, "weight_dtype": "default"}),
		"2":  node("CLIPLoader", "Load CLIP", map[string]any{"clip_name": fileQwen3.Name, "type": "lumina2", "device": "default"}),
		"3":  node("VAELoader", "Load VAE", map[string]any{"vae_name": fileFluxAE.Name}),
		"4":  node("ModelSamplingAuraFlow", "Model Sampling", map[string]any{"model": wire("1", 0), "shift": 3.0}),
		"5":  node("CLIPTextEncode", "GobboNet prompt", map[string]any{"text": "", "clip": wire("2", 0)}),
		"6":  node("ConditioningZeroOut", "No negative", map[string]any{"conditioning": wire("5", 0)}),
		"7":  node("EmptySD3LatentImage", "Empty Latent", map[string]any{"width": float64(1024), "height": float64(1024), "batch_size": float64(1)}),
		"8":  node("KSampler", "KSampler", map[string]any{"seed": float64(0), "steps": float64(8), "cfg": 1.0, "sampler_name": "res_multistep", "scheduler": "simple", "denoise": 1.0, "model": wire("4", 0), "positive": wire("5", 0), "negative": wire("6", 0), "latent_image": wire("7", 0)}),
		"9":  node("VAEDecode", "VAE Decode", map[string]any{"samples": wire("8", 0), "vae": wire("3", 0)}),
		"10": node("SaveImage", "Save Image", map[string]any{"filename_prefix": "GobboNet", "images": wire("9", 0)}),
	}
}

// --- Which workflow is in use --------------------------------------------

// Choice is what workflow-choice.txt says: ChoiceBuiltin, a preset's key,
// or "" for the uploaded workflow when there is one.
func (s *Service) Choice() string {
	if s.dir == "" {
		return ""
	}
	b, err := os.ReadFile(filepath.Join(s.dir, choiceFile))
	if err != nil {
		return ""
	}
	c := strings.TrimSpace(string(b))
	if c == ChoiceBuiltin {
		return c
	}
	if _, ok := PresetByKey(c); ok {
		return c
	}
	return ""
}

// HasUploaded reports a kept uploaded workflow, used or not, and its name.
func (s *Service) HasUploaded() (string, bool) {
	path := s.WorkflowPath()
	if path == "" {
		return "", false
	}
	if _, err := os.Stat(path); err != nil {
		return "", false
	}
	name := workflowFile
	if b, err := os.ReadFile(filepath.Join(s.dir, nameFile)); err == nil {
		if n := cleanName(string(b)); n != "" {
			name = n
		}
	}
	return name, true
}

// Choose switches the workflow: ChoiceBuiltin, ChoiceUploaded or a preset's
// key. Nothing is downloaded here (see StartPresetDownload).
func (s *Service) Choose(choice string) error {
	if s.dir == "" {
		return errors.New("GobboNet has no data folder to keep the workflow choice in")
	}
	choice = strings.TrimSpace(choice)
	s.fileMu.Lock()
	defer s.fileMu.Unlock()
	path := filepath.Join(s.dir, choiceFile)
	switch choice {
	case ChoiceUploaded, "":
		if _, ok := s.HasUploaded(); !ok {
			return errors.New("There is no uploaded workflow; use UPLOAD MY WORKFLOW first.")
		}
		if err := os.Remove(path); err != nil && !errors.Is(err, os.ErrNotExist) {
			return err
		}
		return nil
	case ChoiceBuiltin:
	default:
		if _, ok := PresetByKey(choice); !ok {
			return fmt.Errorf("There is no preset called %q.", choice)
		}
	}
	if err := os.MkdirAll(s.dir, 0o700); err != nil {
		return err
	}
	return writeAtomic(path, []byte(choice+"\n"))
}

func (s *Service) clearChoice() {
	if s.dir != "" {
		_ = os.Remove(filepath.Join(s.dir, choiceFile))
	}
}

// presetSummary describes a preset in use: what the workflow says, plus,
// with GobboNet's own ComfyUI, whether its files are here yet.
func (s *Service) presetSummary(p Preset) Summary {
	sum := p.Workflow().summarize()
	sum.Source, sum.Name, sum.Preset = SourcePreset, p.Display, p.Key
	if sum.Problem != "" {
		return sum
	}
	set := s.Settings()
	if set.Mode != ModeGobboNet {
		return sum
	}
	if _, installed := s.Installed(); !installed {
		return sum // the setup's own message says what to do
	}
	missing := s.missingFiles(p)
	if len(missing) == 0 {
		return sum
	}
	var bytes int64
	for _, f := range missing {
		bytes += f.Bytes
	}
	if st := s.PresetDownloadStatus(); st.State == SetupRunning && st.Preset == p.Key {
		sum.Problem = fmt.Sprintf("%s is downloading its files (%.0f%%); pictures work once that is done.", p.Display, st.Percent)
	} else {
		sum.Problem = fmt.Sprintf("%s still needs %s of files. Press SAVE in CONFIG > Advanced > ComfyUI to download them.", p.Display, sizeText(bytes))
	}
	return sum
}

// sizeText is bytes for a person, as the CONFIG panel writes them
// (1024-based, like the starter models): "376 MB", "11.6 GB".
func sizeText(n int64) string {
	switch {
	case n >= 1<<30:
		return fmt.Sprintf("%.1f GB", float64(n)/(1<<30))
	case n >= 1<<20:
		return fmt.Sprintf("%.0f MB", float64(n)/(1<<20))
	}
	return fmt.Sprintf("%d KB", (n+1023)/1024)
}

// --- The files -------------------------------------------------------------

// ModelPath is where GobboNet's own ComfyUI keeps a model file.
func (s *Service) ModelPath(f PresetFile) string {
	return s.path(baseDir, "models", f.Folder, f.Name)
}

func (s *Service) missingFiles(p Preset) []PresetFile {
	var out []PresetFile
	for _, f := range p.Files {
		if !s.haveFile(s.ModelPath(f), f.Bytes) {
			out = append(out, f)
		}
	}
	return out
}

// PresetsView lists the presets with, for GobboNet's own ComfyUI, which
// files are here already.
func (s *Service) PresetsView() []Preset {
	list := Presets()
	if s.dir == "" || s.Settings().Mode != ModeGobboNet {
		return list
	}
	for i := range list {
		for j := range list[i].Files {
			list[i].Files[j].Have = s.haveFile(s.ModelPath(list[i].Files[j]), list[i].Files[j].Bytes)
		}
	}
	return list
}

// PresetDownload is the progress of a preset's files coming down.
type PresetDownload struct {
	State   string `json:"state"`
	Preset  string `json:"preset,omitempty"`
	Display string `json:"display,omitempty"`
	// File is the one coming down now; Done and Total cover every file
	// still missing when the download began.
	File    string  `json:"file,omitempty"`
	Done    int64   `json:"done"`
	Total   int64   `json:"total"`
	Percent float64 `json:"percent"`
	Message string  `json:"message,omitempty"`
}

type presetJob struct {
	mu     sync.Mutex
	st     PresetDownload
	cancel context.CancelFunc
	done   chan struct{}
}

var errPresetBusy = errors.New("A preset's files are already downloading")

func (s *Service) presetJob() *presetJob {
	s.presetOnce.Do(func() { s.presetDL = &presetJob{st: PresetDownload{State: SetupIdle}} })
	return s.presetDL
}

// PresetDownloadStatus is the download's progress.
func (s *Service) PresetDownloadStatus() PresetDownload {
	j := s.presetJob()
	j.mu.Lock()
	defer j.mu.Unlock()
	return j.st
}

func (s *Service) setPresetStatus(f func(*PresetDownload)) {
	j := s.presetJob()
	j.mu.Lock()
	f(&j.st)
	j.mu.Unlock()
}

// StartPresetDownload fetches the preset's missing files into GobboNet's
// own ComfyUI, in the background. freeBytes is the space left where they
// go. It returns false when nothing was missing.
func (s *Service) StartPresetDownload(key string, freeBytes int64) (bool, error) {
	p, ok := PresetByKey(key)
	if !ok {
		return false, fmt.Errorf("There is no preset called %q.", key)
	}
	if s.Settings().Mode != ModeGobboNet {
		return false, errors.New("GobboNet only downloads models into its own ComfyUI; put these files in your ComfyUI's models folders yourself.")
	}
	if _, installed := s.Installed(); !installed {
		return false, errors.New("ComfyUI is not set up yet: press SET UP COMFYUI first.")
	}
	if s.SetupRunning() {
		return false, errSetupBusy
	}
	missing := s.missingFiles(p)
	if len(missing) == 0 {
		return false, nil
	}
	var total int64
	for _, f := range missing {
		total += f.Bytes
	}
	// What is half-downloaded already counts toward the space.
	var have int64
	for _, f := range missing {
		if st, err := os.Stat(s.ModelPath(f) + ".part"); err == nil {
			have += st.Size()
		}
	}
	if freeBytes > 0 && freeBytes+have < total+(512<<20) {
		return false, fmt.Errorf("%s needs %s of files, and the drive GobboNet keeps its data on has %s free.", p.Display, sizeText(total-have), sizeText(freeBytes))
	}
	j := s.presetJob()
	j.mu.Lock()
	if j.st.State == SetupRunning {
		j.mu.Unlock()
		return false, errPresetBusy
	}
	ctx, cancel := context.WithCancel(context.Background())
	j.cancel, j.done = cancel, make(chan struct{})
	j.st = PresetDownload{State: SetupRunning, Preset: p.Key, Display: p.Display, Total: total, Message: "Starting"}
	done := j.done
	j.mu.Unlock()
	go func() {
		defer close(done)
		defer cancel()
		s.runPresetDownload(ctx, p, missing, total)
	}()
	return true, nil
}

func (s *Service) runPresetDownload(ctx context.Context, p Preset, missing []PresetFile, total int64) {
	log.Printf("[comfy] downloading %s for the %s preset", sizeText(total), p.Display)
	var before int64
	for _, f := range missing {
		dest := s.ModelPath(f)
		if err := os.MkdirAll(filepath.Dir(dest), 0o755); err != nil {
			s.endPreset(SetupFailed, fmt.Sprintf("Could not make %s: %v", filepath.Dir(dest), err))
			return
		}
		// The text encoder is shared; another download may have brought it.
		if s.haveFile(dest, f.Bytes) {
			before += f.Bytes
			continue
		}
		name := f.Name
		base := before
		s.setPresetStatus(func(st *PresetDownload) { st.File, st.Message = name, "Downloading "+name })
		err := fetchFile(ctx, presetURL(f), dest, f.SHA256, func(done, _ int64) {
			s.setPresetStatus(func(st *PresetDownload) {
				st.Done = base + done
				if st.Total > 0 {
					st.Percent = 100 * float64(st.Done) / float64(st.Total)
				}
			})
		})
		if err != nil {
			if ctx.Err() != nil {
				s.endPreset(SetupCancelled, "Stopped. What was downloaded is kept, so pressing SAVE in CONFIG again carries on from there.")
				log.Printf("[comfy] %s download cancelled", p.Display)
				return
			}
			s.endPreset(SetupFailed, downloadFailed(ctx, name+" from "+hostOf(presetURL(f)), err).Error())
			log.Printf("[comfy] %s download failed: %v", p.Display, err)
			return
		}
		before += f.Bytes
	}
	s.setPresetStatus(func(st *PresetDownload) {
		st.State, st.Done, st.Percent, st.File = SetupDone, st.Total, 100, ""
		st.Message = p.Display + " is ready."
	})
	log.Printf("[comfy] the %s preset's files are downloaded and checked", p.Display)
}

func (s *Service) endPreset(state, msg string) {
	s.setPresetStatus(func(st *PresetDownload) { st.State, st.Message = state, msg })
}

// CancelPresetDownload stops a download under way and waits for it.
func (s *Service) CancelPresetDownload() bool {
	j := s.presetJob()
	j.mu.Lock()
	cancel, done, running := j.cancel, j.done, j.st.State == SetupRunning
	j.mu.Unlock()
	if !running || cancel == nil {
		return false
	}
	cancel()
	select {
	case <-done:
	case <-time.After(30 * time.Second):
	}
	return true
}

// presetURLBase, when set, replaces where preset files come from; tests
// only.
var presetURLBase = ""

func presetURL(f PresetFile) string {
	if presetURLBase != "" {
		return presetURLBase + "/" + f.Folder + "/" + f.Name
	}
	return f.URL
}
