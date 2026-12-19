package comfy

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"testing"
	"time"
)

func TestNormalizeTorchAndMode(t *testing.T) {
	good := map[string]string{"": "auto", "AUTO": "auto", " cpu ": "cpu", "xpu": "xpu", "cu130": "cu130", "cu126": "cu126", "rocm7.2": "rocm7.2", "rocm6": "rocm6"}
	for in, want := range good {
		if got, err := NormalizeTorch(in); err != nil || got != want {
			t.Errorf("NormalizeTorch(%q) = %q, %v; want %q", in, got, err, want)
		}
	}
	for _, in := range []string{"cuda", "cu12", "cu1300", "rocm", "rocm7.", "rocm7.x", "--index-url x", "cpu; rm -rf"} {
		if _, err := NormalizeTorch(in); err == nil {
			t.Errorf("NormalizeTorch(%q) was accepted", in)
		}
	}
	modes := map[string]string{"": ModeGobboNet, "gobbonet": ModeGobboNet, "managed": ModeGobboNet, "own": ModeOwn, "external": ModeOwn}
	for in, want := range modes {
		if got, err := NormalizeMode(in); err != nil || got != want {
			t.Errorf("NormalizeMode(%q) = %q, %v; want %q", in, got, err, want)
		}
	}
	if _, err := NormalizeMode("cloud"); err == nil {
		t.Error("an unknown mode was accepted")
	}
}

func TestGPUKind(t *testing.T) {
	for name, want := range map[string]string{
		"NVIDIA GeForce RTX 3060": GPUNvidia, "AMD Radeon RX 7800 XT": GPUAMD,
		"Intel(R) Arc(TM) A770 Graphics": GPUIntel, "Apple M2 Pro": GPUApple, "llvmpipe": GPUNone,
	} {
		if got := GPUKind(name); got != want {
			t.Errorf("GPUKind(%q) = %q, want %q", name, got, want)
		}
	}
}

func TestPickStarter(t *testing.T) {
	cases := []struct {
		g    GPU
		want string
	}{
		{GPU{Kind: GPUNvidia, VRAMGB: 12}, "sdxl"},
		{GPU{Kind: GPUNvidia, VRAMGB: 8}, "sdxl"},
		{GPU{Kind: GPUNvidia, VRAMGB: 6}, "sd15"},
		{GPU{Kind: GPUNone}, "sd15"},
		{GPU{Kind: GPUUnknown, VRAMGB: 24}, "sd15"},
		{GPU{Kind: GPUApple, VRAMGB: 16}, "sdxl"},
	}
	for _, c := range cases {
		if got := PickStarter(c.g); got.Key != c.want {
			t.Errorf("PickStarter(%+v) = %s, want %s", c.g, got.Key, c.want)
		}
	}
	for _, m := range Starters() {
		if len(m.SHA256) != 64 || m.Bytes <= 0 || !strings.HasPrefix(m.URL, "https://") || m.License == "" || !strings.HasPrefix(m.LicenseURL, "https://") {
			t.Errorf("starter %s is not fully pinned: %+v", m.Key, m)
		}
	}
}

func TestPlanTorch(t *testing.T) {
	cases := []struct {
		setting, goos string
		g             GPU
		label         string
		args          string
		fallback      bool
	}{
		{"auto", "linux", GPU{Kind: GPUNvidia}, "NVIDIA CUDA", "torch torchvision torchaudio --torch-backend=auto", false},
		{"auto", "windows", GPU{Kind: GPUNvidia}, "NVIDIA CUDA", "torch torchvision torchaudio --torch-backend=auto", false},
		{"auto", "linux", GPU{Kind: GPUAMD}, "AMD ROCm", "torch torchvision torchaudio --torch-backend=auto", false},
		{"auto", "windows", GPU{Kind: GPUAMD}, "AMD ROCm for Windows", "--index-url https://stable.repo.amd.com/rocm/whl-next/", true},
		{"auto", "linux", GPU{Kind: GPUIntel}, "Intel Arc (XPU)", "--torch-backend=auto", false},
		{"auto", "linux", GPU{Kind: GPUNone}, "CPU (slow: a picture takes minutes)", "--torch-backend=cpu", false},
		{"auto", "darwin", GPU{Kind: GPUApple}, "Apple Metal", "torch torchvision torchaudio", false},
		{"cu126", "windows", GPU{Kind: GPUNvidia}, "PyTorch cu126 (set by comfyui_torch)", "--torch-backend=cu126", false},
		{"cpu", "linux", GPU{Kind: GPUNvidia}, "CPU (slow: a picture takes minutes)", "--torch-backend=cpu", false},
	}
	for _, c := range cases {
		p := planTorch(c.setting, c.goos, c.g)
		args := strings.Join(p.Args, " ")
		if p.Label != c.label || !strings.Contains(args, c.args) || (p.Fallback != nil) != c.fallback {
			t.Errorf("planTorch(%s, %s, %s) = %q %q fallback=%v", c.setting, c.goos, c.g.Kind, p.Label, args, p.Fallback != nil)
		}
		if c.goos == "darwin" && strings.Contains(args, "--torch-backend") {
			t.Errorf("a Mac takes the ordinary PyTorch, which is the Metal one: %q", args)
		}
	}
	if fb := planTorch("auto", "windows", GPU{Kind: GPUAMD}).Fallback; fb == nil || fb.Backend != "cpu" {
		t.Error("AMD on Windows falls back to the CPU build")
	}
}

// fakeSetup is a whole setup against a local server, with a stand-in uv: a
// shell script that makes the env's python and logs what it was asked.
type fakeSetup struct {
	svc      *Service
	srv      *httptest.Server
	mu       sync.Mutex
	hits     map[string]int
	uvLog    string
	model    []byte
	pipSleep bool
}

func newFakeSetup(t *testing.T) *fakeSetup {
	t.Helper()
	if runtime.GOOS == "windows" {
		t.Skip("the stand-in uv is a shell script")
	}
	key := runtime.GOOS + "/" + runtime.GOARCH
	if _, ok := uvAssets[key]; !ok {
		t.Skipf("no uv build is pinned for %s", key)
	}
	f := &fakeSetup{hits: map[string]int{}, model: []byte(strings.Repeat("model", 1000))}
	dir := t.TempDir()
	f.uvLog = filepath.Join(dir, "uv-calls.txt")

	// The stand-in uv.
	uvScript := `#!/bin/sh
echo "$@" >> "` + f.uvLog + `"
case "$1" in
venv)
  mkdir -p "$2/bin"
  cat > "$2/bin/python" <<'PY'
#!/bin/sh
echo "GOBBONET|cuda|2.11.0+cu130|NVIDIA GeForce RTX 4070"
PY
  chmod +x "$2/bin/python"
  echo "Using CPython 3.13.11"
  ;;
pip)
  if [ -f "` + filepath.Join(dir, "sleep") + `" ]; then exec sleep 30; fi
  echo "Downloading torch (850.2MiB)"
  echo " Downloaded torch"
  echo "Installed 3 packages"
  ;;
esac
exit 0
`
	asset := uvAssets[key]
	uvArchive := filepath.Join(dir, "uv.tar.gz")
	makeTarGz(t, uvArchive, map[string]string{"uv-test/uv": uvScript}, 0o755)
	uvBytes, _ := os.ReadFile(uvArchive)

	// A small ComfyUI.
	src := map[string]string{
		"ComfyUI-x/main.py":                  "print('comfy')\n",
		"ComfyUI-x/requirements.txt":         "torch\n",
		"ComfyUI-x/manager_requirements.txt": "comfyui_manager==4.6\n",
	}
	srcZip := filepath.Join(dir, "src.zip")
	makeZip(t, srcZip, src)
	staged := filepath.Join(dir, "staged")
	os.MkdirAll(staged, 0o755)
	if err := unzipTree(srcZip, staged); err != nil {
		t.Fatal(err)
	}
	tree, _, err := TreeDigest(staged)
	if err != nil {
		t.Fatal(err)
	}
	srcBytes, _ := os.ReadFile(srcZip)

	f.srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		f.mu.Lock()
		f.hits[r.URL.Path]++
		f.mu.Unlock()
		switch {
		case strings.HasPrefix(r.URL.Path, "/uv/"):
			w.Write(uvBytes)
		case r.URL.Path == "/src.zip":
			w.Write(srcBytes)
		case r.URL.Path == "/models/tiny.safetensors":
			w.Write(f.model)
		default:
			http.NotFound(w, r)
		}
	}))
	t.Cleanup(f.srv.Close)

	// Point the pins at it, and put them back afterwards.
	oldAsset, oldBase, oldURL, oldTree, oldStarters, oldStarterBase := uvAssets[key], uvBase, comfySourceURL, comfyTreeSHA256, starterModels, starterURLBase
	t.Cleanup(func() {
		uvAssets[key], uvBase, comfySourceURL, comfyTreeSHA256, starterModels, starterURLBase = oldAsset, oldBase, oldURL, oldTree, oldStarters, oldStarterBase
	})
	uvAssets[key] = uvAsset{Name: asset.Name, SHA256: hexSHA(uvBytes), Bytes: int64(len(uvBytes))}
	uvBase = f.srv.URL + "/uv"
	comfySourceURL = f.srv.URL + "/src.zip"
	comfyTreeSHA256 = tree
	starterModels = []StarterModel{{Key: "tiny", Display: "Tiny test model", File: "tiny.safetensors", Bytes: int64(len(f.model)),
		License: "test", LicenseURL: "https://example.invalid/", SHA256: hexSHA(f.model), URL: "https://example.invalid/tiny.safetensors"}}
	starterURLBase = f.srv.URL + "/models"

	svc, err := New(Settings{Mode: ModeGobboNet, Torch: TorchAuto}, filepath.Join(dir, "data"))
	if err != nil {
		t.Fatal(err)
	}
	f.svc = svc
	return f
}

func (f *fakeSetup) wait(t *testing.T) SetupStatus {
	t.Helper()
	deadline := time.Now().Add(30 * time.Second)
	for time.Now().Before(deadline) {
		if st := f.svc.SetupStatus(); st.State != SetupRunning {
			return st
		}
		time.Sleep(10 * time.Millisecond)
	}
	t.Fatal("the setup did not end")
	return SetupStatus{}
}

func (f *fakeSetup) uvCalls() string {
	b, _ := os.ReadFile(f.uvLog)
	return string(b)
}

func TestSetupDoesEverythingItself(t *testing.T) {
	f := newFakeSetup(t)
	gpu := GPU{Kind: GPUNvidia, Name: "NVIDIA GeForce RTX 4070", VRAMGB: 12}
	plan := f.svc.MakePlan(gpu, 500<<30)
	if !plan.Supported || plan.Installed != nil || plan.TorchLabel != "NVIDIA CUDA" || plan.Starter.Key != "tiny" || plan.DownloadBytes <= 0 {
		t.Fatalf("plan before setup: %+v", plan)
	}
	if _, ok := f.svc.Installed(); ok {
		t.Fatal("installed before any setup")
	}
	checked := false
	err := f.svc.StartSetup(SetupOptions{GPU: gpu, FreeBytes: 500 << 30, Check: func(context.Context) (string, error) {
		checked = true
		return "cuda", nil
	}})
	if err != nil {
		t.Fatal(err)
	}
	if err := f.svc.StartSetup(SetupOptions{GPU: gpu}); err != errSetupBusy && f.svc.SetupRunning() {
		t.Fatalf("a second setup while one runs: %v", err)
	}
	st := f.wait(t)
	if st.State != SetupDone || st.Percent != 100 {
		log, _ := os.ReadFile(f.svc.SetupLogPath())
		t.Fatalf("setup ended %s: %s\n%s", st.State, st.Message, log)
	}
	if !checked {
		t.Error("the first start was not tried")
	}

	info, ok := f.svc.Installed()
	if !ok {
		t.Fatal("not installed after setup")
	}
	if info.ComfyVersion != ComfyVersion || info.Device != "cuda" || info.DeviceName != "NVIDIA GeForce RTX 4070" ||
		info.TorchVersion != "2.11.0+cu130" || info.Starter != "tiny.safetensors" || !info.Manager || info.TorchLabel != "NVIDIA CUDA" {
		t.Fatalf("install.json: %+v", info)
	}
	if got := f.svc.Checkpoints(); len(got) != 1 || got[0] != "tiny.safetensors" {
		t.Fatalf("checkpoints: %v", got)
	}
	for _, d := range []string{"custom_nodes", "input", "output", "models/loras"} {
		if st, err := os.Stat(filepath.Join(f.svc.BaseDir(), d)); err != nil || !st.IsDir() {
			t.Errorf("base/%s was not made", d)
		}
	}
	if _, err := os.Stat(filepath.Join(f.svc.AppDir(), "main.py")); err != nil {
		t.Error("ComfyUI's main.py is not in app/")
	}
	calls := f.uvCalls()
	for _, want := range []string{
		"venv " + filepath.Join(f.svc.Folder(), "env") + " --python 3.13",
		"pip install --python " + f.svc.EnvPython() + " torch torchvision torchaudio --torch-backend=auto",
		"-r " + filepath.Join(f.svc.AppDir(), "requirements.txt") + " -r " + filepath.Join(f.svc.AppDir(), "manager_requirements.txt") + " --torch-backend=auto",
	} {
		if !strings.Contains(calls, want) {
			t.Errorf("uv was not asked: %s\nit was asked:\n%s", want, calls)
		}
	}
	if _, err := os.Stat(filepath.Join(f.svc.Folder(), "cache")); err == nil {
		t.Error("uv's cache is kept after the setup")
	}
	log, _ := os.ReadFile(f.svc.SetupLogPath())
	if !strings.Contains(string(log), "verified") || !strings.Contains(string(log), "done") {
		t.Errorf("setup.log says too little:\n%s", log)
	}
	plan = f.svc.MakePlan(gpu, 500<<30)
	if plan.Installed == nil || plan.Installed.Starter != "tiny.safetensors" {
		t.Errorf("the plan does not show what is installed: %+v", plan.Installed)
	}

	// Again: uv, ComfyUI and the model are already here, so only Python and
	// the packages are made again.
	f.mu.Lock()
	before := map[string]int{}
	for k, v := range f.hits {
		before[k] = v
	}
	f.mu.Unlock()
	if err := f.svc.StartSetup(SetupOptions{GPU: gpu, Starter: "tiny"}); err != nil {
		t.Fatal(err)
	}
	if st := f.wait(t); st.State != SetupDone {
		t.Fatalf("second setup: %s %s", st.State, st.Message)
	}
	f.mu.Lock()
	for k, v := range f.hits {
		if v != before[k] {
			t.Errorf("setting up again downloaded %s again", k)
		}
	}
	f.mu.Unlock()

	// REMOVE keeps the models unless everything goes.
	if err := f.svc.Remove(false); err != nil {
		t.Fatal(err)
	}
	if _, ok := f.svc.Installed(); ok {
		t.Error("still installed after REMOVE")
	}
	if _, err := os.Stat(filepath.Join(f.svc.CheckpointsDir(), "tiny.safetensors")); err != nil {
		t.Error("REMOVE took the models")
	}
	if err := f.svc.Remove(true); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(f.svc.BaseDir()); err == nil {
		t.Error("REMOVE with everything kept the models")
	}
}

func TestSetupRefusesASourceThatIsNotThePin(t *testing.T) {
	f := newFakeSetup(t)
	comfyTreeSHA256 = strings.Repeat("ab", 32)
	if err := f.svc.StartSetup(SetupOptions{GPU: GPU{Kind: GPUNone}, Starter: "none"}); err != nil {
		t.Fatal(err)
	}
	st := f.wait(t)
	if st.State != SetupFailed || !strings.Contains(st.Message, "did not match its pin") {
		t.Fatalf("got %s: %s", st.State, st.Message)
	}
	if _, err := os.Stat(f.svc.AppDir()); err == nil {
		t.Error("a ComfyUI that did not match was put in app/")
	}
	if _, err := os.Stat(f.svc.AppDir() + ".new"); err == nil {
		t.Error("the unpacked copy was left behind")
	}
}

func TestSetupRefusesAModelThatIsNotThePin(t *testing.T) {
	f := newFakeSetup(t)
	starterModels[0].SHA256 = strings.Repeat("cd", 32)
	if err := f.svc.StartSetup(SetupOptions{GPU: GPU{Kind: GPUNone}}); err != nil {
		t.Fatal(err)
	}
	st := f.wait(t)
	if st.State != SetupFailed || !strings.Contains(st.Message, "pinned SHA-256") {
		t.Fatalf("got %s: %s", st.State, st.Message)
	}
	if _, ok := f.svc.Installed(); ok {
		t.Error("a setup whose model failed says it is installed")
	}
	if got := f.svc.Checkpoints(); len(got) != 0 {
		t.Errorf("the bad model was kept: %v", got)
	}
}

func TestSetupChecksSpaceFirst(t *testing.T) {
	f := newFakeSetup(t)
	if err := f.svc.StartSetup(SetupOptions{GPU: GPU{Kind: GPUNvidia, VRAMGB: 12}, FreeBytes: 2 << 30}); err != nil {
		t.Fatal(err)
	}
	st := f.wait(t)
	if st.State != SetupFailed || !strings.Contains(st.Message, "not enough free space") {
		t.Fatalf("got %s: %s", st.State, st.Message)
	}
	if len(f.hits) != 0 {
		t.Errorf("it downloaded before finding there was no room: %v", f.hits)
	}
}

func TestSetupCanBeCancelled(t *testing.T) {
	f := newFakeSetup(t)
	os.WriteFile(filepath.Join(filepath.Dir(f.uvLog), "sleep"), nil, 0o644)
	if err := f.svc.StartSetup(SetupOptions{GPU: GPU{Kind: GPUNone}, Starter: "none"}); err != nil {
		t.Fatal(err)
	}
	deadline := time.Now().Add(20 * time.Second)
	for !strings.Contains(f.uvCalls(), "pip install") && time.Now().Before(deadline) {
		time.Sleep(10 * time.Millisecond)
	}
	if st := f.svc.SetupStatus(); st.Stage != "torch" {
		t.Fatalf("expected to be getting PyTorch, at %q", st.Stage)
	}
	start := time.Now()
	if !f.svc.CancelSetup() {
		t.Fatal("CancelSetup found nothing to cancel")
	}
	if time.Since(start) > 15*time.Second {
		t.Errorf("cancelling took %v", time.Since(start))
	}
	st := f.svc.SetupStatus()
	if st.State != SetupCancelled || !strings.Contains(st.Message, "carries on") {
		t.Fatalf("got %s: %s", st.State, st.Message)
	}
	if f.svc.CancelSetup() {
		t.Error("a second cancel found something to cancel")
	}
}

func TestInstallInfoJSON(t *testing.T) {
	raw, _ := json.Marshal(InstallInfo{ComfyVersion: "0.48.2", Device: "cuda"})
	for _, k := range []string{`"comfyui_version":"0.48.2"`, `"device":"cuda"`, `"torch_label"`} {
		if !strings.Contains(string(raw), k) {
			t.Errorf("install.json lacks %s: %s", k, raw)
		}
	}
}

func TestSetupSaysWhatCouldNotBeDownloaded(t *testing.T) {
	f := newFakeSetup(t)
	comfySourceURL = f.srv.URL + "/gone.zip"
	if err := f.svc.StartSetup(SetupOptions{GPU: GPU{Kind: GPUNone}, Starter: "none"}); err != nil {
		t.Fatal(err)
	}
	st := f.wait(t)
	if st.State != SetupFailed || !strings.Contains(st.Message, "could not download ComfyUI "+ComfyVersion) ||
		!strings.Contains(st.Message, "404") || !strings.Contains(st.Message, "press SET UP COMFYUI again") {
		t.Fatalf("got %s: %s", st.State, st.Message)
	}
}
