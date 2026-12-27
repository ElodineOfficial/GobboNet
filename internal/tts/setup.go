package tts

// SET UP KOKORO: uv, Python, the packages, the model and its voices, then
// a first "Hello." to show it works. Every download is checked against its
// pin, and what was downloaded is kept if the setup is cancelled or fails,
// so pressing it again carries on.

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
	"runtime"
	"strings"
	"sync"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/comfy"
)

// Folder and file names inside the kokoro folder.
const (
	dirName     = "kokoro" // in the data folder
	binDir      = "bin"
	pyDir       = "py"
	envDir      = "env"
	modelsDir   = "models"
	cacheDir    = "cache"
	installFile = "install.json"
	setupLog    = "setup.log"
	workerLog   = "kokoro.log"
	workerFile  = "speak.py"
	reqFile     = "requirements.txt"
)

// Setup states, as ComfyUI's.
const (
	SetupIdle      = "idle"
	SetupRunning   = "running"
	SetupDone      = "done"
	SetupFailed    = "error"
	SetupCancelled = "cancelled"
)

var setupSteps = []struct {
	Key    string
	Label  string
	Weight float64
}{
	{"space", "Checking disk space", 1},
	{"uv", "Downloading the installer", 8},
	{"python", "Setting up Python " + PythonVersion, 12},
	{"packages", "Installing Kokoro's packages", 30},
	{"model", "Downloading the voice model", 44},
	{"check", "Saying hello", 5},
}

// SetupStatus is the progress the panel polls.
type SetupStatus struct {
	State      string  `json:"state"`
	Step       int     `json:"step"`
	Steps      int     `json:"steps"`
	Stage      string  `json:"stage,omitempty"`
	StageLabel string  `json:"stage_label,omitempty"`
	Percent    float64 `json:"percent"`
	Done       int64   `json:"done,omitempty"`
	Total      int64   `json:"total,omitempty"`
	Message    string  `json:"message,omitempty"`
}

// InstallInfo is install.json.
type InstallInfo struct {
	KokoroVersion string    `json:"kokoro_onnx_version"`
	Python        string    `json:"python"`
	Model         string    `json:"model"`
	Voices        int       `json:"voices"`
	InstalledAt   time.Time `json:"installed_at"`
}

// Plan is what the panel shows before SET UP KOKORO is pressed.
type Plan struct {
	Supported     bool         `json:"supported"`
	Problem       string       `json:"problem,omitempty"`
	KokoroVersion string       `json:"kokoro_onnx_version"`
	DownloadBytes int64        `json:"download_bytes"`
	DiskBytes     int64        `json:"disk_bytes"`
	FreeBytes     int64        `json:"free_bytes"`
	Installed     *InstallInfo `json:"installed,omitempty"`
	Folder        string       `json:"folder,omitempty"`
}

// EnvPython is the Python Kokoro runs with.
func (s *Service) EnvPython() string {
	if runtime.GOOS == "windows" {
		return s.path(envDir, "Scripts", "python.exe")
	}
	return s.path(envDir, "bin", "python")
}

// SetupLogPath is the full log of the last setup.
func (s *Service) SetupLogPath() string { return s.path(setupLog) }

func (s *Service) modelPath(m ModelFile) string { return s.path(modelsDir, m.File) }

// Installed reads install.json and checks that what the worker needs is
// still there.
func (s *Service) Installed() (InstallInfo, bool) {
	if s.dir == "" {
		return InstallInfo{}, false
	}
	raw, err := os.ReadFile(s.path(installFile))
	if err != nil {
		return InstallInfo{}, false
	}
	var info InstallInfo
	if json.Unmarshal(raw, &info) != nil || info.KokoroVersion == "" {
		return InstallInfo{}, false
	}
	if _, err := os.Stat(s.EnvPython()); err != nil {
		return info, false
	}
	for _, m := range modelFiles {
		if !haveFile(s.modelPath(m), m.Bytes) {
			return info, false
		}
	}
	return info, true
}

// unsupported says why Kokoro cannot be set up on this PC, or "".
func unsupported(goos, goarch string, macMajor int) string {
	if !comfy.UVAvailable(goos, goarch) {
		return "GobboNet cannot set Kokoro up on this kind of PC yet (" + goos + "/" + goarch + "). It runs on Windows (64-bit Intel or AMD), Linux (64-bit Intel, AMD or ARM) and Macs with Apple silicon."
	}
	if goos == "darwin" && macMajor > 0 && macMajor < 14 {
		return fmt.Sprintf("Kokoro needs macOS 14 (Sonoma) or later, and this Mac has macOS %d.", macMajor)
	}
	return ""
}

// MakePlan works out what SET UP KOKORO would do on this PC.
func (s *Service) MakePlan(freeBytes int64) Plan {
	p := Plan{KokoroVersion: KokoroVersion, FreeBytes: freeBytes, Folder: s.dir}
	if info, ok := s.Installed(); ok {
		p.Installed = &info
	}
	if s.dir == "" {
		p.Problem = "GobboNet has no data folder to set Kokoro up in."
		return p
	}
	if why := unsupported(runtime.GOOS, runtime.GOARCH, macOSMajor()); why != "" {
		p.Problem = why
		return p
	}
	p.Supported = true
	var model int64
	for _, m := range modelFiles {
		model += m.Bytes
	}
	p.DownloadBytes = comfy.UVDownloadBytes(runtime.GOOS, runtime.GOARCH) + pythonDownloadBytes + packageDownloadBytes + model
	p.DiskBytes = 60<<20 + installedPythonBytes + installedPackageBytes + model
	return p
}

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

var errSetupBusy = errors.New("Kokoro is already being set up")

// StartSetup begins the setup in the background. freeBytes, when above 0,
// is checked against what it needs first.
func (s *Service) StartSetup(freeBytes int64) error {
	if s.dir == "" {
		return errors.New("GobboNet has no data folder to set Kokoro up in")
	}
	if why := unsupported(runtime.GOOS, runtime.GOARCH, macOSMajor()); why != "" {
		return errors.New(why)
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
	// The worker has the old files open; setting up again replaces them.
	s.speaker.Stop()
	go func() {
		defer close(done)
		defer cancel()
		s.runSetup(ctx, freeBytes)
	}()
	return nil
}

// CancelSetup stops a setup under way and waits for it to stop.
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

func stepStart(i int) (before, all float64) {
	for k, st := range setupSteps {
		if k < i {
			before += st.Weight
		}
		all += st.Weight
	}
	return
}

func (s *Service) step(i int) {
	before, all := stepStart(i)
	s.setStatus(func(st *SetupStatus) {
		st.Step = i + 1
		st.Stage = setupSteps[i].Key
		st.StageLabel = setupSteps[i].Label
		st.Percent = 100 * before / all
		st.Done, st.Total = 0, 0
		st.Message = ""
	})
}

func (s *Service) within(frac float64) {
	frac = max(0, min(1, frac))
	cur := s.SetupStatus().Step - 1
	if cur < 0 || cur >= len(setupSteps) {
		return
	}
	before, all := stepStart(cur)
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

func (s *Service) runSetup(ctx context.Context, freeBytes int64) {
	if err := os.MkdirAll(s.dir, 0o755); err != nil {
		s.failSetup(fmt.Errorf("could not make %s: %w", s.dir, err))
		return
	}
	logf, _ := os.OpenFile(s.path(setupLog), os.O_CREATE|os.O_TRUNC|os.O_WRONLY, 0o600)
	if logf != nil {
		defer logf.Close()
	}
	logLine := func(format string, a ...any) {
		if logf != nil {
			fmt.Fprintf(logf, "%s %s\n", time.Now().Format("15:04:05"), fmt.Sprintf(format, a...))
		}
	}
	logLine("GobboNet sets up Kokoro (kokoro-onnx %s, Python %s, uv %s) in %s", KokoroVersion, PythonVersion, comfy.UVVersion, s.dir)
	log.Printf("[tts] setting up Kokoro in %s", s.dir)
	var w io.Writer
	if logf != nil {
		w = logf
	}
	err := s.setupSteps(ctx, freeBytes, w, logLine)
	switch {
	case err == nil:
		s.setStatus(func(st *SetupStatus) {
			st.State, st.Percent, st.Message = SetupDone, 100, "Kokoro is set up."
			st.Done, st.Total = 0, 0
		})
		logLine("done")
		log.Printf("[tts] Kokoro is set up")
	case ctx.Err() != nil:
		s.setStatus(func(st *SetupStatus) {
			st.State = SetupCancelled
			st.Message = "Setup was cancelled. What was downloaded is kept, so setting up again carries on from there."
		})
		logLine("cancelled")
		log.Printf("[tts] Kokoro setup cancelled")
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
	log.Printf("[tts] Kokoro setup failed: %v", err)
}

// ensureUV is comfy.EnsureUV; tests replace it.
var ensureUV = comfy.EnsureUV

func (s *Service) setupSteps(ctx context.Context, freeBytes int64, logf io.Writer, logLine func(string, ...any)) error {
	// 1. Space.
	s.step(0)
	if freeBytes > 0 {
		need := s.MakePlan(0).DiskBytes + 256<<20
		if freeBytes < need {
			return fmt.Errorf("there is not enough free space: setting Kokoro up needs about %d MB and %s has %d MB free",
				need>>20, s.dir, freeBytes>>20)
		}
	}
	// install.json goes first, so a setup that stops half way never looks
	// finished.
	_ = os.Remove(s.path(installFile))

	// 2. uv.
	s.step(1)
	uvExe, err := ensureUV(ctx, s.path(binDir), s.downloadProgress, logLine)
	if err != nil {
		return downloadSaid(err)
	}

	// 3. Python, in a fresh env: a half-made one could hold anything.
	s.step(2)
	envPath := s.path(envDir)
	if err := os.RemoveAll(envPath); err != nil {
		return fmt.Errorf("could not clear the old Python packages at %s: %w", envPath, err)
	}
	if err := s.uv(ctx, uvExe, logf, logLine, "venv", envPath, "--python", PythonVersion); err != nil {
		return fmt.Errorf("Python %s could not be set up: %w", PythonVersion, err)
	}

	// 4. The packages, only those listed, only wheels, every file checked.
	s.step(3)
	req := s.path(reqFile)
	if err := os.WriteFile(req, requirementsTxt, 0o644); err != nil {
		return err
	}
	if err := s.uv(ctx, uvExe, logf, logLine, "pip", "install", "--python", s.EnvPython(),
		"--require-hashes", "--only-binary", ":all:", "-r", req); err != nil {
		return fmt.Errorf("Kokoro's packages could not be installed: %w", err)
	}

	// 5. The model and its voices.
	s.step(4)
	if err := os.MkdirAll(s.path(modelsDir), 0o755); err != nil {
		return err
	}
	var total, done int64
	for _, m := range modelFiles {
		total += m.Bytes
	}
	for _, m := range modelFiles {
		dest := s.modelPath(m)
		if haveFile(dest, m.Bytes) {
			s.setStatus(func(st *SetupStatus) { st.Message = "Checking " + m.File })
			if err := comfy.CheckHash(dest, m.SHA256, m.File); err != nil {
				logLine("the %s already here is not the pinned file; downloading it again", m.File)
				_ = os.Remove(dest)
			}
		}
		if !haveFile(dest, m.Bytes) {
			s.setStatus(func(st *SetupStatus) { st.Message = m.File })
			logLine("downloading %s from %s", m.File, comfy.HostOf(m.downloadURL()))
			base := done
			err := comfy.FetchPinned(ctx, m.downloadURL(), dest, m.SHA256, func(d, _ int64) {
				s.downloadProgress(base+d, total)
			})
			if err != nil {
				return downloadSaid(comfy.DownloadFailed(ctx, "the voice model ("+m.File+") from "+comfy.HostOf(m.downloadURL()), err))
			}
		}
		done += m.Bytes
		logLine("%s verified", m.File)
	}
	// The uv cache is only for the setup.
	_ = os.RemoveAll(s.path(cacheDir))

	// 6. A first "Hello.", which is also the first start's wait out of the
	// way.
	s.step(5)
	s.setStatus(func(st *SetupStatus) { st.Message = "Starting Kokoro for the first time" })
	wav, err := s.speaker.Say(ctx, "Hello.", DefaultVoice, 1.0)
	if err != nil {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		return fmt.Errorf("Kokoro is installed but could not speak: %w. setup.log and kokoro.log in %s say more", err, s.dir)
	}
	logLine("Kokoro said hello (%d bytes of audio)", len(wav))
	info := InstallInfo{
		KokoroVersion: KokoroVersion, Python: PythonVersion, Model: modelFiles[0].File,
		Voices: len(s.speaker.voiceIDs()), InstalledAt: time.Now().UTC(),
	}
	raw, _ := json.MarshalIndent(info, "", "  ")
	if err := writeAtomic(s.path(installFile), append(raw, '\n')); err != nil {
		return fmt.Errorf("could not write %s: %w", installFile, err)
	}
	return nil
}

// downloadSaid swaps ComfyUI's button in a download message for Kokoro's.
func downloadSaid(err error) error {
	if err == nil {
		return nil
	}
	msg := err.Error()
	if strings.Contains(msg, "SET UP COMFYUI") {
		return errors.New(strings.ReplaceAll(msg, "SET UP COMFYUI", "SET UP KOKORO"))
	}
	return err
}

// childEnv is the environment for uv and the worker.
func (s *Service) childEnv() []string {
	return append(comfy.CleanEnviron(),
		"UV_CACHE_DIR="+s.path(cacheDir),
		"UV_PYTHON_INSTALL_DIR="+s.path(pyDir),
		"UV_PYTHON_PREFERENCE=only-managed",
		"UV_NO_CONFIG=1",
		"UV_NO_PROGRESS=1",
		"PYTHONNOUSERSITE=1",
		"PYTHONUTF8=1",
		"ORT_DISABLE_TELEMETRY=1",
	)
}

// uv runs uv, logs everything it prints and shows its last line.
func (s *Service) uv(ctx context.Context, uvExe string, logf io.Writer, logLine func(string, ...any), args ...string) error {
	logLine("$ uv %s", strings.Join(args, " "))
	cmd := exec.CommandContext(ctx, uvExe, args...)
	cmd.Dir = s.dir
	cmd.Env = s.childEnv()
	comfy.HideWindow(cmd)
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
			return errors.New(shortLine(last))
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

func haveFile(p string, size int64) bool {
	st, err := os.Stat(p)
	return err == nil && st.Mode().IsRegular() && (size <= 0 || st.Size() == size)
}

func writeAtomic(path string, data []byte) error {
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, data, 0o644); err != nil {
		return err
	}
	return os.Rename(tmp, path)
}

// Remove deletes everything setup made; Kokoro keeps nothing of the
// user's. The worker is stopped first.
func (s *Service) Remove() error {
	if s.dir == "" {
		return nil
	}
	if s.SetupRunning() {
		return errSetupBusy
	}
	s.speaker.Stop()
	err := os.RemoveAll(s.dir)
	s.setStatus(func(st *SetupStatus) { *st = SetupStatus{State: SetupIdle, Steps: len(setupSteps)} })
	return err
}
