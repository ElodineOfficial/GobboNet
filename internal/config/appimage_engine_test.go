package config

import (
	"os"
	"path/filepath"
	"testing"
)

// The paths below are the shapes the AppImage runtime really produces. The
// launcher lives at usr/lib/gobbonet/ inside the image and the engines beside
// it, in llama-cpp/ (Vulkan) and llama-cpp-cpu/.
const (
	oldMount = "/tmp/.mount_GobboNaB12cd"
	newMount = "/tmp/.mount_GobboNzZ98yx"
	newImage = "/home/eli/Apps/GobboNet-1.8.5-x86_64.AppImage"
)

func libPath(mount, rest string) string {
	return filepath.Join(mount, "usr", "lib", "gobbonet", rest)
}

func existsIn(paths ...string) func(string) bool {
	set := map[string]bool{}
	for _, p := range paths {
		set[filepath.Clean(p)] = true
	}
	return func(p string) bool { return set[filepath.Clean(p)] }
}

func TestAppImageEngineAfterRestartNow(t *testing.T) {
	// The 1.8.4 bug: the old mount is still there, so its engine exists, and
	// the new program has to take its own anyway.
	oldEngine := libPath(oldMount, "llama-cpp/llama-server")
	newEngine := libPath(newMount, "llama-cpp/llama-server")
	got := appImageEngine(oldEngine, libPath(newMount, "gobbonet"), newImage, newMount,
		existsIn(oldEngine, newEngine))
	if got != newEngine {
		t.Fatalf("got %q, want %q", got, newEngine)
	}
}

func TestAppImageEngineKeepsTheCPUBuild(t *testing.T) {
	// A machine the launcher gave the CPU build keeps the CPU build, even
	// though the Vulkan one is in the new image too.
	oldEngine := libPath(oldMount, "llama-cpp-cpu/llama-server")
	want := libPath(newMount, "llama-cpp-cpu/llama-server")
	got := appImageEngine(oldEngine, libPath(newMount, "gobbonet"), newImage, newMount,
		existsIn(want, libPath(newMount, "llama-cpp/llama-server")))
	if got != want {
		t.Fatalf("got %q, want %q", got, want)
	}
}

func TestAppImageEngineAfterAReopen(t *testing.T) {
	// The old mount is gone. The same file in our own image is still the
	// right answer, and it keeps the build where HealServerExe would not.
	oldEngine := libPath(oldMount, "llama-cpp-cpu/llama-server")
	want := libPath(newMount, "llama-cpp-cpu/llama-server")
	got := appImageEngine(oldEngine, libPath(newMount, "gobbonet"), newImage, newMount, existsIn(want))
	if got != want {
		t.Fatalf("got %q, want %q", got, want)
	}
}

func TestAppImageEngineFromExtractAndRun(t *testing.T) {
	// Without FUSE the runtime unpacks the image instead of mounting it.
	old := "/tmp/appimage_extracted_0123abcd"
	oldEngine := libPath(old, "llama-cpp/llama-server")
	newEngine := libPath(newMount, "llama-cpp/llama-server")
	got := appImageEngine(oldEngine, libPath(newMount, "gobbonet"), newImage, newMount,
		existsIn(oldEngine, newEngine))
	if got != newEngine {
		t.Fatalf("got %q, want %q", got, newEngine)
	}
}

func TestAppImageEngineLeavesThingsAlone(t *testing.T) {
	ours := libPath(newMount, "llama-cpp/llama-server")
	exe := libPath(newMount, "gobbonet")
	all := existsIn(ours, libPath(oldMount, "llama-cpp/llama-server"), "/opt/llama/llama-server")

	cases := []struct {
		name                             string
		serverExe, exe, appImage, appDir string
		exists                           func(string) bool
	}{
		{"remote mode", "", exe, newImage, newMount, all},
		{"already our engine", ours, exe, newImage, newMount, all},
		{"the user's own engine", "/opt/llama/llama-server", exe, newImage, newMount, all},
		{"not an AppImage", libPath(oldMount, "llama-cpp/llama-server"), "/usr/lib/gobbonet/gobbonet", "", "", all},
		{"started by some other AppImage", libPath(oldMount, "llama-cpp/llama-server"),
			"/usr/lib/gobbonet/gobbonet", "/home/eli/Apps/Other.AppImage", "/tmp/.mount_OtherQq11", all},
		{"new image has no such file", libPath(oldMount, "llama-cpp-cpu/llama-server"), exe, newImage, newMount,
			existsIn(ours)},
		{"a folder merely called .mount_", "/tmp/.mount_/llama-server", exe, newImage, newMount, all},
	}
	for _, c := range cases {
		if got := appImageEngine(c.serverExe, c.exe, c.appImage, c.appDir, c.exists); got != "" {
			t.Errorf("%s: switched to %q, want no change", c.name, got)
		}
	}
}

func TestAdoptAppImageEngineOnDisk(t *testing.T) {
	// The method end to end, with real files and the environment the runtime
	// sets. The test binary is the "program inside the image", so APPDIR is
	// the directory it runs from.
	exe, err := os.Executable()
	if err != nil {
		t.Skip(err)
	}
	if resolved, err := filepath.EvalSymlinks(exe); err == nil {
		exe = resolved
	}
	appDir := filepath.Dir(exe)
	engine := filepath.Join(appDir, "llama-cpp", serverExeName())
	if err := os.MkdirAll(filepath.Dir(engine), 0o755); err != nil {
		t.Skipf("test binary's directory is not writable: %v", err)
	}
	if err := os.WriteFile(engine, []byte("binary"), 0o755); err != nil {
		t.Skipf("test binary's directory is not writable: %v", err)
	}
	defer os.RemoveAll(filepath.Dir(engine))

	tmp := t.TempDir()
	oldEngine := filepath.Join(tmp, ".mount_GobboNold", "llama-cpp", serverExeName())
	if err := os.MkdirAll(filepath.Dir(oldEngine), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(oldEngine, []byte("old"), 0o755); err != nil {
		t.Fatal(err)
	}

	t.Setenv("APPIMAGE", filepath.Join(tmp, "GobboNet.AppImage"))
	t.Setenv("APPDIR", appDir)

	cfg := &Config{ServerExe: oldEngine}
	from, adopted := cfg.AdoptAppImageEngine()
	if !adopted {
		t.Fatalf("did not switch; server_exe is still %q", cfg.ServerExe)
	}
	if from != oldEngine || cfg.ServerExe != engine {
		t.Fatalf("switched %q -> %q, want %q -> %q", from, cfg.ServerExe, oldEngine, engine)
	}

	// Without the runtime's environment it is not an AppImage, and nothing changes.
	t.Setenv("APPIMAGE", "")
	t.Setenv("APPDIR", "")
	cfg = &Config{ServerExe: oldEngine}
	if _, adopted := cfg.AdoptAppImageEngine(); adopted {
		t.Fatalf("switched with no AppImage environment: %q", cfg.ServerExe)
	}
}
