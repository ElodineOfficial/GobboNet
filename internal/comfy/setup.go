package comfy

// The one-click setup (1.8.4): GobboNet downloads ComfyUI, sets up Python
// and PyTorch for the graphics card, downloads a starter model and starts
// it, all from CONFIG > Advanced, the way it fetches the llama.cpp engine.
// Nobody installs anything by hand and nothing goes outside GobboNet's own
// data folder:
//
//	comfyui/
//	  bin/        uv, the installer (pinned, hash-checked)
//	  py/         the Python uv sets up for ComfyUI
//	  app/        ComfyUI itself (pinned, every file checked)
//	  env/        its Python packages, PyTorch among them
//	  base/       models, custom_nodes, input, output, user: ComfyUI's own
//	              folders, kept apart from app/ so a newer ComfyUI replaces
//	              app/ and touches none of them
//	  install.json   what was set up, and for which card
//	  setup.log      everything the setup printed
//
// REMOVE deletes all of that but base/ (and, when asked, base/ too).

import (
	"bufio"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"time"
)

// Folder and file names inside the comfyui folder.
const (
	binDir      = "bin"
	pyDir       = "py"
	appDir      = "app"
	envDir      = "env"
	baseDir     = "base"
	cacheDir    = "cache"
	installFile = "install.json"
	setupLog    = "setup.log"
)

// Setup states.
const (
	SetupIdle      = "idle"
	SetupRunning   = "running"
	SetupDone      = "done"
	SetupFailed    = "error"
	SetupCancelled = "cancelled"
)

// The steps, in order, with how much of the bar each is.
var setupSteps = []struct {
	Key    string
	Label  string
	Weight float64
}{
	{"space", "Checking disk space", 1},
	{"uv", "Downloading the installer", 2},
	{"source", "Downloading ComfyUI " + ComfyVersion, 3},
	{"python", "Setting up Python " + PythonVersion, 5},
	{"torch", "Installing PyTorch", 40},
	{"packages", "Installing ComfyUI's packages", 18},
	{"model", "Downloading the starter model", 27},
	{"check", "Starting ComfyUI for a first check", 4},
}

// SetupStatus is the progress the panel polls.
type SetupStatus struct {
	State      string  `json:"state"`
	Step       int     `json:"step"` // 1-based; 0 before the first
	Steps      int     `json:"steps"`
	Stage      string  `json:"stage,omitempty"`
	StageLabel string  `json:"stage_label,omitempty"`
	Percent    float64 `json:"percent"`
	// Done and Total are bytes for a download step, otherwise 0.
	Done    int64  `json:"done,omitempty"`
	Total   int64  `json:"total,omitempty"`
	Message string `json:"message,omitempty"`
	// Note is something worth knowing that did not stop the setup, like
	// falling back to the CPU.
	Note string `json:"note,omitempty"`
}

// InstallInfo is install.json: what the setup made.
type InstallInfo struct {
	ComfyVersion string    `json:"comfyui_version"`
	Commit       string    `json:"commit"`
	Python       string    `json:"python"`
	Torch        string    `json:"torch"`         // the setting used: auto, cpu, cu130...
	TorchLabel   string    `json:"torch_label"`   // "NVIDIA CUDA", "CPU"...
	Device       string    `json:"device"`        // cuda, mps, xpu, cpu, as PyTorch found it
	DeviceName   string    `json:"device_name"`   // the card PyTorch will use
	TorchVersion string    `json:"torch_version"` // as PyTorch reports it
	Starter      string    `json:"starter,omitempty"`
	Manager      bool      `json:"manager"`
	InstalledAt  time.Time `json:"installed_at"`
}

// Plan is what the panel shows before SET UP COMFYUI is pressed.
type Plan struct {
	Supported    bool           `json:"supported"`
	Problem      string         `json:"problem,omitempty"`
	ComfyVersion string         `json:"comfyui_version"`
	GPU          GPU            `json:"gpu"`
	GPULabel     string         `json:"gpu_label"`
	TorchLabel   string         `json:"torch_label"`
	Starter      StarterModel   `json:"starter"`
	Starters     []StarterModel `json:"starters"`
	// Download is about what will come down; Disk about the space it will
	// take, the starter model included. FreeDisk is what there is now.
	DownloadBytes int64        `json:"download_bytes"`
	DiskBytes     int64        `json:"disk_bytes"`
	FreeBytes     int64        `json:"free_bytes"`
	Installed     *InstallInfo `json:"installed,omitempty"`
	Folder        string       `json:"folder,omitempty"`
}

// torchPlan is how PyTorch gets installed for a card.
type torchPlan struct {
	Setting string
	Label   string
	// Args follow `uv pip install --python <env python>` for PyTorch.
	Args []string
	// Backend is the --torch-backend for the packages step, so nothing
	// there swaps PyTorch for another build; "" adds none.
	Backend string
	// Fallback is tried once if Args fails, with Note said about it.
	Fallback *torchPlan
	Note     string
	// About what it downloads and takes on disk, in bytes.
	DownloadBytes, DiskBytes int64
}

var torchPackages = []string{"torch", "torchvision", "torchaudio"}

const gb = int64(1) << 30

func withBackend(b string) []string {
	return append(append([]string(nil), torchPackages...), "--torch-backend="+b)
}

// planTorch picks the PyTorch build. "auto" lets uv look at the driver
// itself (CUDA version, AMD architecture, Intel), which it does better than
// a guess from the card's name could, with two exceptions it cannot handle:
// an Apple Mac, where the ordinary build is the Metal one, and an AMD card
// on Windows, whose PyTorch is on AMD's own index.
func planTorch(setting, goos string, g GPU) torchPlan {
	cpu := torchPlan{Setting: "cpu", Label: "CPU (slow: a picture takes minutes)", Args: withBackend("cpu"), Backend: "cpu",
		DownloadBytes: gb, DiskBytes: 3 * gb}
	if goos == "darwin" {
		return torchPlan{Setting: setting, Label: "Apple Metal", Args: append([]string(nil), torchPackages...),
			DownloadBytes: gb, DiskBytes: 3 * gb}
	}
	if setting != "" && setting != TorchAuto {
		p := torchPlan{Setting: setting, Label: "PyTorch " + setting + " (set by comfyui_torch)", Args: withBackend(setting), Backend: setting,
			DownloadBytes: 4 * gb, DiskBytes: 9 * gb}
		if setting == "cpu" {
			return cpu
		}
		return p
	}
	switch g.Kind {
	case GPUNvidia:
		return torchPlan{Setting: TorchAuto, Label: "NVIDIA CUDA", Args: withBackend(TorchAuto), Backend: TorchAuto,
			DownloadBytes: 4 * gb, DiskBytes: 9 * gb}
	case GPUAMD:
		if goos == "windows" {
			fb := cpu
			return torchPlan{Setting: TorchAuto, Label: "AMD ROCm for Windows",
				Args:     append([]string{"--index-url", amdWindowsTorch.Index}, amdWindowsTorch.Packages...),
				Fallback: &fb, Note: "AMD's PyTorch for Windows would not install (it needs Windows 11, a current AMD driver and an RDNA 2 or newer card), so ComfyUI was set up to use the CPU instead. Pictures will be slow.",
				DownloadBytes: 5 * gb, DiskBytes: 11 * gb}
		}
		return torchPlan{Setting: TorchAuto, Label: "AMD ROCm", Args: withBackend(TorchAuto), Backend: TorchAuto,
			DownloadBytes: 5 * gb, DiskBytes: 14 * gb}
	case GPUUnknown:
		return torchPlan{Setting: TorchAuto, Label: "picked for your graphics driver", Args: withBackend(TorchAuto), Backend: TorchAuto,
			DownloadBytes: 4 * gb, DiskBytes: 9 * gb}
	case GPUIntel:
		return torchPlan{Setting: TorchAuto, Label: "Intel Arc (XPU)", Args: withBackend(TorchAuto), Backend: TorchAuto,
			DownloadBytes: 3 * gb, DiskBytes: 7 * gb}
	}
	return cpu
}

// Folder is the comfyui folder, or "" without a data folder.
func (s *Service) Folder() string { return s.dir }

func (s *Service) path(parts ...string) string {
	return filepath.Join(append([]string{s.dir}, parts...)...)
}

// EnvPython is the Python ComfyUI runs with.
func (s *Service) EnvPython() string {
	if runtime.GOOS == "windows" {
		return s.path(envDir, "Scripts", "python.exe")
	}
	return s.path(envDir, "bin", "python")
}

// AppDir is where ComfyUI's main.py is; BaseDir its models and the rest.
func (s *Service) AppDir() string  { return s.path(appDir) }
func (s *Service) BaseDir() string { return s.path(baseDir) }

// CheckpointsDir is where models for CheckpointLoaderSimple go.
func (s *Service) CheckpointsDir() string { return s.path(baseDir, "models", "checkpoints") }

// SetupLogPath is the full log of the last setup.
func (s *Service) SetupLogPath() string { return s.path(setupLog) }

// Installed reads install.json, and checks the two things a start needs
// are still there.
func (s *Service) Installed() (InstallInfo, bool) {
	if s.dir == "" {
		return InstallInfo{}, false
	}
	raw, err := os.ReadFile(s.path(installFile))
	if err != nil {
		return InstallInfo{}, false
	}
	var info InstallInfo
	if json.Unmarshal(raw, &info) != nil || info.ComfyVersion == "" {
		return InstallInfo{}, false
	}
	if _, err := os.Stat(s.EnvPython()); err != nil {
		return info, false
	}
	if _, err := os.Stat(filepath.Join(s.AppDir(), "main.py")); err != nil {
		return info, false
	}
	return info, true
}

// Checkpoints lists the models in base/models/checkpoints, as ComfyUI will
// name them (slash paths, sub-folders included), without asking it.
func (s *Service) Checkpoints() []string {
	root := s.CheckpointsDir()
	var out []string
	_ = filepath.WalkDir(root, func(p string, d os.DirEntry, err error) error {
		if err != nil || d.IsDir() {
			return nil
		}
		switch strings.ToLower(filepath.Ext(p)) {
		case ".safetensors", ".ckpt", ".pt", ".pth", ".sft", ".gguf":
			rel, err := filepath.Rel(root, p)
			if err == nil {
				out = append(out, filepath.ToSlash(rel))
			}
		}
		return nil
	})
	return out
}

// MakePlan works out what SET UP COMFYUI would do on this PC.
func (s *Service) MakePlan(g GPU, freeBytes int64) Plan {
	p := Plan{ComfyVersion: ComfyVersion, GPU: g, GPULabel: g.Label(), Starters: Starters(), FreeBytes: freeBytes, Folder: s.dir}
	if info, ok := s.Installed(); ok {
		p.Installed = &info
	}
	tp := planTorch(s.Settings().Torch, runtime.GOOS, g)
	p.TorchLabel = tp.Label
	p.Starter = PickStarter(g)
	if s.dir == "" {
		p.Problem = "GobboNet has no data folder to set ComfyUI up in."
		return p
	}
	uv, err := uvFor(runtime.GOOS, runtime.GOARCH)
	if err != nil {
		p.Problem = err.Error()
		return p
	}
	p.Supported = true
	p.DownloadBytes = uv.Bytes + comfySourceBytes + 60<<20 + tp.DownloadBytes + p.Starter.Bytes
	p.DiskBytes = 60<<20 + 60<<20 + 120<<20 + tp.DiskBytes + p.Starter.Bytes
	return p
}

// SetupOptions are what the panel chose.
type SetupOptions struct {
	GPU GPU
	// Starter is a starter model's key, "" for the one PickStarter chooses,
	// or "none" for no model (someone who will bring their own).
	Starter string
	// FreeBytes, when above 0, is checked against the plan first.
	FreeBytes int64
	// Check starts ComfyUI once at the end and reports what it found; nil
	// skips that step (tests).
	Check func(ctx context.Context) (device string, err error)
}

// setupJob is the one setup that may run at a time.
type setupJob struct {
	mu     sync.Mutex
	st     SetupStatus
	cancel context.CancelFunc
	done   chan struct{}
}

func (s *Service) job() *setupJob {
	s.setupOnce.Do(func() { s.setup = &setupJob{st: SetupStatus{State: SetupIdle, Steps: len(setupSteps)}} })
	return s.setup
}

// SetupStatus is the setup's progress.
func (s *Service) SetupStatus() SetupStatus {
	j := s.job()
	j.mu.Lock()
	defer j.mu.Unlock()
	return j.st
}

// SetupRunning reports whether a setup is under way.
func (s *Service) SetupRunning() bool { return s.SetupStatus().State == SetupRunning }

// errSetupBusy is a second SET UP while one runs.
var errSetupBusy = errors.New("ComfyUI is already being set up")

// StartSetup begins the setup in the background.
func (s *Service) StartSetup(opts SetupOptions) error {
	if s.dir == "" {
		return errors.New("GobboNet has no data folder to set ComfyUI up in")
	}
	if _, err := uvFor(runtime.GOOS, runtime.GOARCH); err != nil {
		return err
	}
	j := s.job()
	j.mu.Lock()
	if j.st.State == SetupRunning {
		j.mu.Unlock()
		return errSetupBusy
	}
	ctx, cancel := context.WithCancel(context.Background())
	j.cancel = cancel
	j.done = make(chan struct{})
	j.st = SetupStatus{State: SetupRunning, Steps: len(setupSteps), Message: "Starting"}
	done := j.done
	j.mu.Unlock()
	go func() {
		defer close(done)
		defer cancel()
		s.runSetup(ctx, opts)
	}()
	return nil
}

// CancelSetup stops a setup under way and waits for it to stop. What was
// downloaded is kept, so the next SET UP carries on.
func (s *Service) CancelSetup() bool {
	j := s.job()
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

func (s *Service) setStatus(f func(*SetupStatus)) {
	j := s.job()
	j.mu.Lock()
	f(&j.st)
	j.mu.Unlock()
}

// step moves to step i (0-based) and sets the bar to where it starts.
func (s *Service) step(i int) {
	var before, all float64
	for k, st := range setupSteps {
		if k < i {
			before += st.Weight
		}
		all += st.Weight
	}
	s.setStatus(func(st *SetupStatus) {
		st.Step = i + 1
		st.Stage = setupSteps[i].Key
		st.StageLabel = setupSteps[i].Label
		st.Percent = 100 * before / all
		st.Done, st.Total = 0, 0
		st.Message = ""
	})
}

// within puts the bar part of the way through the current step.
func (s *Service) within(frac float64) {
	if frac < 0 {
		frac = 0
	}
	if frac > 1 {
		frac = 1
	}
	var before, all float64
	cur := s.SetupStatus().Step - 1
	for k, st := range setupSteps {
		if k < cur {
			before += st.Weight
		}
		all += st.Weight
	}
	if cur < 0 || cur >= len(setupSteps) {
		return
	}
	s.setStatus(func(st *SetupStatus) {
		st.Percent = 100 * (before + frac*setupSteps[cur].Weight) / all
	})
}

func (s *Service) downloadProgress(done, total int64) {
	s.setStatus(func(st *SetupStatus) { st.Done, st.Total = done, total })
	if total > 0 {
		s.within(float64(done) / float64(total))
	}
}

func (s *Service) runSetup(ctx context.Context, opts SetupOptions) {
	if err := os.MkdirAll(s.dir, 0o755); err != nil {
		s.failSetup(fmt.Errorf("could not make %s: %w", s.dir, err))
		return
	}
	logf, _ := os.OpenFile(s.path(setupLog), os.O_CREATE|os.O_TRUNC|os.O_WRONLY, 0o600)
	if logf != nil {
		defer logf.Close()
	}
	logLine := func(format string, a ...any) {
		line := fmt.Sprintf(format, a...)
		if logf != nil {
			fmt.Fprintf(logf, "%s %s\n", time.Now().Format("15:04:05"), line)
		}
	}
	logLine("GobboNet sets up ComfyUI %s (Python %s, uv %s) in %s", ComfyVersion, PythonVersion, uvVersion, s.dir)
	log.Printf("[comfy] setting up ComfyUI %s in %s", ComfyVersion, s.dir)

	err := s.setupSteps(ctx, opts, logf, logLine)
	switch {
	case err == nil:
		s.setStatus(func(st *SetupStatus) {
			st.State, st.Percent, st.Message = SetupDone, 100, "ComfyUI is set up."
			st.Done, st.Total = 0, 0
		})
		logLine("done")
		log.Printf("[comfy] ComfyUI %s is set up", ComfyVersion)
	case ctx.Err() != nil:
		s.setStatus(func(st *SetupStatus) {
			st.State = SetupCancelled
			st.Message = "Setup was cancelled. What was downloaded is kept, so setting up again carries on from there."
		})
		logLine("cancelled")
		log.Printf("[comfy] ComfyUI setup cancelled")
	default:
		logLine("FAILED: %v", err)
		s.failSetup(err)
	}
}

func (s *Service) failSetup(err error) {
	s.setStatus(func(st *SetupStatus) {
		st.State = SetupFailed
		st.Message = err.Error()
	})
	log.Printf("[comfy] ComfyUI setup failed: %v", err)
}

func (s *Service) setupSteps(ctx context.Context, opts SetupOptions, logf io.Writer, logLine func(string, ...any)) error {
	set := s.Settings()
	tp := planTorch(set.Torch, runtime.GOOS, opts.GPU)
	var starter *StarterModel
	switch opts.Starter {
	case "none":
	case "":
		m := PickStarter(opts.GPU)
		starter = &m
	default:
		m, ok := StarterByKey(opts.Starter)
		if !ok {
			return fmt.Errorf("there is no starter model called %q", opts.Starter)
		}
		starter = &m
	}

	// 1. Space.
	s.step(0)
	if opts.FreeBytes > 0 {
		need := 60<<20 + 60<<20 + 120<<20 + tp.DiskBytes + gb
		if starter != nil && !s.haveFile(filepath.Join(s.CheckpointsDir(), starter.File), starter.Bytes) {
			need += starter.Bytes
		}
		if opts.FreeBytes < need {
			return fmt.Errorf("there is not enough free space: setting ComfyUI up needs about %.1f GB and %s has %.1f GB free",
				float64(need)/float64(gb), s.dir, float64(opts.FreeBytes)/float64(gb))
		}
	}
	logLine("PyTorch: %s (%s)", tp.Label, strings.Join(tp.Args, " "))

	// 2. uv.
	s.step(1)
	uvExe, err := s.ensureUV(ctx, logLine)
	if err != nil {
		return err
	}

	// 3. ComfyUI.
	s.step(2)
	if err := s.ensureSource(ctx, logLine); err != nil {
		return err
	}

	// 4. Python, in a fresh env: a half-made one from a failed try could
	// hold anything.
	s.step(3)
	envPath := s.path(envDir)
	if err := os.RemoveAll(envPath); err != nil {
		return fmt.Errorf("could not clear the old Python packages at %s: %w", envPath, err)
	}
	if err := s.uv(ctx, uvExe, logf, logLine, "venv", envPath, "--python", PythonVersion); err != nil {
		return fmt.Errorf("Python %s could not be set up: %w", PythonVersion, err)
	}

	// 5. PyTorch.
	s.step(4)
	note := ""
	used := tp
	err = s.uvPip(ctx, uvExe, logf, logLine, tp.Args)
	if err != nil && ctx.Err() == nil && tp.Fallback != nil {
		logLine("%s failed (%v); trying %s", tp.Label, err, tp.Fallback.Label)
		note = tp.Note
		used = *tp.Fallback
		s.setStatus(func(st *SetupStatus) { st.Note = note })
		err = s.uvPip(ctx, uvExe, logf, logLine, used.Args)
	}
	if err != nil {
		return fmt.Errorf("PyTorch (%s) could not be installed: %w", used.Label, err)
	}

	// 6. ComfyUI's packages, and its Manager, so the custom nodes a
	// workflow needs can be added from ComfyUI's own page.
	s.step(5)
	args := []string{"-r", filepath.Join(s.AppDir(), "requirements.txt")}
	manager := false
	if _, err := os.Stat(filepath.Join(s.AppDir(), "manager_requirements.txt")); err == nil {
		args = append(args, "-r", filepath.Join(s.AppDir(), "manager_requirements.txt"))
		manager = true
	}
	if used.Backend != "" {
		args = append(args, "--torch-backend="+used.Backend)
	}
	if err := s.uvPip(ctx, uvExe, logf, logLine, args); err != nil {
		return fmt.Errorf("ComfyUI's packages could not be installed: %w", err)
	}

	// 7. The starter model.
	s.step(6)
	for _, d := range []string{"checkpoints", "loras", "vae", "upscale_models", "embeddings"} {
		_ = os.MkdirAll(filepath.Join(s.BaseDir(), "models", d), 0o755)
	}
	for _, d := range []string{"custom_nodes", "input", "output", "user"} {
		_ = os.MkdirAll(filepath.Join(s.BaseDir(), d), 0o755)
	}
	if starter != nil {
		dest := filepath.Join(s.CheckpointsDir(), starter.File)
		if s.haveFile(dest, starter.Bytes) {
			s.setStatus(func(st *SetupStatus) { st.Message = "Checking the " + starter.Display + " already here" })
			if err := checkHash(dest, starter.SHA256, starter.File); err != nil {
				logLine("the %s already here is not the pinned file; downloading it again", starter.File)
				_ = os.Remove(dest)
			}
		}
		if !s.haveFile(dest, starter.Bytes) {
			s.setStatus(func(st *SetupStatus) { st.Message = starter.Display })
			logLine("downloading %s from %s", starter.File, hostOf(starter.downloadURL()))
			if err := fetchFile(ctx, starter.downloadURL(), dest, starter.SHA256, s.downloadProgress); err != nil {
				return downloadFailed(ctx, "the starter model ("+starter.Display+") from "+hostOf(starter.downloadURL()), err)
			}
		}
		logLine("%s verified", starter.File)
	} else {
		logLine("no starter model, as asked")
	}

	// Kept: install.json says it is set up, so it is written before the
	// check, which only adds what PyTorch found.
	info := InstallInfo{
		ComfyVersion: ComfyVersion, Commit: comfyCommit, Python: PythonVersion,
		Torch: used.Setting, TorchLabel: used.Label, Manager: manager, InstalledAt: time.Now().UTC(),
	}
	if starter != nil {
		info.Starter = starter.File
	}
	info.Device, info.DeviceName, info.TorchVersion = s.probeTorch(ctx, logLine)
	if err := s.writeInstall(info); err != nil {
		return fmt.Errorf("could not write %s: %w", installFile, err)
	}

	// The uv cache is only for the setup. The packages in env/ are linked
	// or copied out of it, so it can go.
	_ = os.RemoveAll(s.path(cacheDir))

	// 8. A first start.
	s.step(7)
	if opts.Check != nil {
		s.setStatus(func(st *SetupStatus) { st.Message = "The first start takes a minute or two" })
		if _, err := opts.Check(ctx); err != nil {
			if ctx.Err() != nil {
				return ctx.Err()
			}
			return fmt.Errorf("ComfyUI is installed but did not start: %w. setup.log and comfyui.log in %s say more", err, s.dir)
		}
	}
	if info.Device == "cpu" && note == "" && opts.GPU.Kind != GPUNone {
		s.setStatus(func(st *SetupStatus) {
			st.Note = "PyTorch could not use " + opts.GPU.Label() + ", so ComfyUI will use the CPU and pictures will be slow. A newer graphics driver usually fixes this; then press SET UP AGAIN."
		})
	}
	return nil
}

func (s *Service) haveFile(p string, size int64) bool {
	st, err := os.Stat(p)
	return err == nil && st.Mode().IsRegular() && (size <= 0 || st.Size() == size)
}

func (s *Service) writeInstall(info InstallInfo) error {
	raw, err := json.MarshalIndent(info, "", "  ")
	if err != nil {
		return err
	}
	return writeAtomic(s.path(installFile), append(raw, '\n'))
}

func (s *Service) ensureUV(ctx context.Context, logLine func(string, ...any)) (string, error) {
	asset, err := uvFor(runtime.GOOS, runtime.GOARCH)
	if err != nil {
		return "", err
	}
	dir := s.path(binDir)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return "", err
	}
	exe := filepath.Join(dir, "uv")
	if runtime.GOOS == "windows" {
		exe += ".exe"
	}
	stamp := filepath.Join(dir, "uv-version.txt")
	if b, err := os.ReadFile(stamp); err == nil && strings.TrimSpace(string(b)) == uvVersion+" "+asset.SHA256 {
		if _, err := os.Stat(exe); err == nil {
			logLine("uv %s already here", uvVersion)
			return exe, nil
		}
	}
	archive := filepath.Join(dir, asset.Name)
	logLine("downloading uv %s (%s)", uvVersion, asset.Name)
	if err := fetchFile(ctx, uvBase+"/"+asset.Name, archive, asset.SHA256, s.downloadProgress); err != nil {
		return "", downloadFailed(ctx, "the installer (uv "+uvVersion+") from "+hostOf(uvBase), err)
	}
	defer os.Remove(archive)
	got, err := extractUV(archive, dir)
	if err != nil {
		return "", fmt.Errorf("could not unpack uv: %w", err)
	}
	_ = os.WriteFile(stamp, []byte(uvVersion+" "+asset.SHA256+"\n"), 0o644)
	return got, nil
}

// ensureSource puts the pinned ComfyUI in app/, unpacked beside it first
// and checked file by file, so a damaged download never replaces a working
// app/.
func (s *Service) ensureSource(ctx context.Context, logLine func(string, ...any)) error {
	stamp := s.path(appDir, ".gobbonet-tree")
	if b, err := os.ReadFile(stamp); err == nil && strings.TrimSpace(string(b)) == comfyTreeSHA256 {
		logLine("ComfyUI %s already here", ComfyVersion)
		return nil
	}
	zipPath := s.path("comfyui-" + ComfyVersion + ".zip")
	// The zip is not pinned (see pins.go), so it is fetched whole each time
	// and checked by what is in it.
	logLine("downloading ComfyUI %s from %s", ComfyVersion, hostOf(comfySourceURL))
	if err := fetchUnpinned(ctx, comfySourceURL, zipPath, s.downloadProgress); err != nil {
		return downloadFailed(ctx, "ComfyUI "+ComfyVersion+" from "+hostOf(comfySourceURL), err)
	}
	defer os.Remove(zipPath)

	s.setStatus(func(st *SetupStatus) { st.Message = "Checking every file"; st.Done, st.Total = 0, 0 })
	staging := s.path(appDir + ".new")
	_ = os.RemoveAll(staging)
	if err := os.MkdirAll(staging, 0o755); err != nil {
		return err
	}
	if err := unzipTree(zipPath, staging); err != nil {
		os.RemoveAll(staging)
		return fmt.Errorf("could not unpack ComfyUI: %w", err)
	}
	sum, n, err := TreeDigest(staging)
	if err != nil {
		os.RemoveAll(staging)
		return err
	}
	if sum != comfyTreeSHA256 {
		os.RemoveAll(staging)
		return fmt.Errorf("the ComfyUI download did not match its pin (%d files, fingerprint %s…, expected %s…), so it was deleted. "+
			"The download was damaged or changed on the way; try again", n, sum[:12], comfyTreeSHA256[:12])
	}
	logLine("ComfyUI %s verified (%d files)", ComfyVersion, n)
	if err := os.WriteFile(filepath.Join(staging, ".gobbonet-tree"), []byte(comfyTreeSHA256+"\n"), 0o644); err != nil {
		return err
	}
	old := s.path(appDir + ".old")
	_ = os.RemoveAll(old)
	if _, err := os.Stat(s.path(appDir)); err == nil {
		if err := os.Rename(s.path(appDir), old); err != nil {
			os.RemoveAll(staging)
			return fmt.Errorf("could not move the old ComfyUI aside: %w", err)
		}
	}
	if err := os.Rename(staging, s.path(appDir)); err != nil {
		_ = os.Rename(old, s.path(appDir))
		return err
	}
	_ = os.RemoveAll(old)
	return nil
}

// downloadFailed says what could not be downloaded in a person's words. A
// file that arrived but was not the pinned one already says so, and a
// cancel is not a failure.
func downloadFailed(ctx context.Context, what string, err error) error {
	var mm *errHashMismatch
	if ctx.Err() != nil || errors.As(err, &mm) {
		return err
	}
	return fmt.Errorf("could not download %s (%v). Check the internet connection, and any firewall or proxy that blocks it, then press SET UP COMFYUI again: it carries on from where it stopped", what, err)
}

// fetchUnpinned downloads a file whose contents are checked some other way
// afterwards (the ComfyUI zip, by TreeDigest). It starts afresh each time.
func fetchUnpinned(ctx context.Context, url, dest string, progress func(done, total int64)) error {
	_ = os.Remove(dest + ".part")
	return fetchFile(ctx, url, dest, "", progress)
}

// ChildEnv is the environment for uv and for ComfyUI: the user's, less what
// would point them at another Python, plus uv's folders inside comfyui/.
func (s *Service) ChildEnv() []string {
	drop := map[string]bool{
		"VIRTUAL_ENV": true, "CONDA_PREFIX": true, "CONDA_DEFAULT_ENV": true,
		"PYTHONPATH": true, "PYTHONHOME": true, "PYTHONSTARTUP": true, "PIP_REQUIRE_VIRTUALENV": true,
		"UV_PYTHON": true, "UV_INDEX_URL": true, "UV_EXTRA_INDEX_URL": true, "UV_INDEX": true, "UV_DEFAULT_INDEX": true,
		"UV_TORCH_BACKEND": true, "UV_SYSTEM_PYTHON": true, "UV_PROJECT_ENVIRONMENT": true,
	}
	var env []string
	for _, kv := range os.Environ() {
		k, _, _ := strings.Cut(kv, "=")
		if drop[strings.ToUpper(k)] {
			continue
		}
		env = append(env, kv)
	}
	return append(env,
		"UV_CACHE_DIR="+s.path(cacheDir),
		"UV_PYTHON_INSTALL_DIR="+s.path(pyDir),
		"UV_PYTHON_PREFERENCE=only-managed",
		"UV_NO_CONFIG=1",
		"UV_NO_PROGRESS=1",
		"PYTHONNOUSERSITE=1",
		"PYTHONUTF8=1",
	)
}

func (s *Service) uvPip(ctx context.Context, uvExe string, logf io.Writer, logLine func(string, ...any), args []string) error {
	full := append([]string{"pip", "install", "--python", s.EnvPython()}, args...)
	return s.uv(ctx, uvExe, logf, logLine, full...)
}

// uv runs uv, sends everything it prints to setup.log, and shows its last
// line on the panel, which is how a 3 GB PyTorch download looks alive.
func (s *Service) uv(ctx context.Context, uvExe string, logf io.Writer, logLine func(string, ...any), args ...string) error {
	logLine("$ uv %s", strings.Join(args, " "))
	cmd := exec.CommandContext(ctx, uvExe, args...)
	cmd.Dir = s.dir
	cmd.Env = s.ChildEnv()
	hideWindow(cmd)
	pr, pw := io.Pipe()
	cmd.Stdout, cmd.Stderr = pw, pw
	cmd.WaitDelay = 10 * time.Second
	if err := cmd.Start(); err != nil {
		return err
	}
	var last string
	var seen, downloaded int
	scanDone := make(chan struct{})
	go func() {
		defer close(scanDone)
		sc := bufio.NewScanner(pr)
		sc.Buffer(make([]byte, 64<<10), 1<<20)
		for sc.Scan() {
			line := strings.TrimSpace(sc.Text())
			if line == "" {
				continue
			}
			if logf != nil {
				fmt.Fprintf(logf, "  %s\n", line)
			}
			last = line
			// uv prints "Downloading torch (850.2MiB)" and then
			// " Downloaded torch": counting them moves the bar.
			switch {
			case strings.HasPrefix(line, "Downloading "):
				seen++
			case strings.HasPrefix(line, "Downloaded "):
				downloaded++
			}
			msg := shortLine(line)
			s.setStatus(func(st *SetupStatus) { st.Message = msg })
			if seen > 0 {
				s.within(0.9 * float64(downloaded) / float64(seen))
			}
		}
	}()
	err := cmd.Wait()
	pw.Close()
	<-scanDone
	if err != nil {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		if last != "" {
			return fmt.Errorf("%s", shortLine(last))
		}
		return err
	}
	return nil
}

func shortLine(s string) string {
	s = strings.TrimSpace(s)
	if len(s) > 200 {
		s = s[:200] + "…"
	}
	return s
}

// probeTorch asks the new Python what PyTorch will use.
func (s *Service) probeTorch(ctx context.Context, logLine func(string, ...any)) (device, name, version string) {
	const script = `import torch
d, n = "cpu", ""
try:
    if torch.cuda.is_available():
        d, n = "cuda", torch.cuda.get_device_name(0)
    elif hasattr(torch, "xpu") and torch.xpu.is_available():
        d, n = "xpu", torch.xpu.get_device_name(0)
    elif hasattr(torch.backends, "mps") and torch.backends.mps.is_available():
        d, n = "mps", "Apple silicon"
except Exception:
    pass
print("GOBBONET", d, torch.__version__, n, sep="|")
`
	pctx, cancel := context.WithTimeout(ctx, 3*time.Minute)
	defer cancel()
	cmd := exec.CommandContext(pctx, s.EnvPython(), "-s", "-c", script)
	cmd.Env = s.ChildEnv()
	hideWindow(cmd)
	out, err := cmd.CombinedOutput()
	for _, line := range strings.Split(string(out), "\n") {
		if rest, ok := strings.CutPrefix(strings.TrimSpace(line), "GOBBONET|"); ok {
			parts := strings.SplitN(rest, "|", 3)
			for len(parts) < 3 {
				parts = append(parts, "")
			}
			logLine("PyTorch %s will use %s %s", parts[1], parts[0], parts[2])
			return parts[0], strings.TrimSpace(parts[2]), parts[1]
		}
	}
	logLine("could not ask PyTorch which device it uses: %v %s", err, shortLine(string(out)))
	return "cpu", "", ""
}

// Remove deletes what the setup made. base/ (models, custom nodes, the
// pictures ComfyUI saved) goes only with everything. The caller stops
// ComfyUI first.
func (s *Service) Remove(everything bool) error {
	if s.dir == "" {
		return nil
	}
	if s.SetupRunning() {
		return errSetupBusy
	}
	names := []string{installFile, binDir, pyDir, envDir, appDir, appDir + ".new", appDir + ".old", cacheDir, setupLog}
	if everything {
		names = append(names, baseDir)
	}
	var firstErr error
	for _, n := range names {
		if err := os.RemoveAll(s.path(n)); err != nil && firstErr == nil {
			firstErr = err
		}
	}
	matches, _ := filepath.Glob(s.path("comfyui-*.zip*"))
	for _, m := range matches {
		_ = os.Remove(m)
	}
	s.setStatus(func(st *SetupStatus) {
		*st = SetupStatus{State: SetupIdle, Steps: len(setupSteps)}
	})
	return firstErr
}
