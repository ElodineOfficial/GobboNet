package comfy

import (
	"os"
	"path/filepath"
	"testing"
)

func put(t *testing.T, root string, names ...string) {
	t.Helper()
	for _, n := range names {
		p := filepath.Join(root, filepath.FromSlash(n))
		if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(p, []byte("x"), 0o600); err != nil {
			t.Fatal(err)
		}
	}
}

func there(root, name string) bool {
	_, err := os.Lstat(filepath.Join(root, filepath.FromSlash(name)))
	return err == nil
}

// What SET UP COMFYUI, a preset and an uploaded workflow leave.
var gobboNetsComfy = []string{
	"comfyui/install.json", "comfyui/setup.log", "comfyui/bin/uv", "comfyui/py/python3", "comfyui/env/bin/python",
	"comfyui/app/main.py", "comfyui/app/.gobbonet-tree", "comfyui/app.new/half", "comfyui/app.old/old", "comfyui/cache/wheel",
	"comfyui/comfyui-v1.zip.part", "comfyui/workflow.json", "comfyui/workflow-name.txt", "comfyui/workflow-choice.txt",
	"comfyui/base/output/GobboNet_00001_.png", "comfyui/base/input/a.png", "comfyui/base/user/default/x.json",
	"comfyui/base/custom_nodes/n/n.py", "comfyui/base/models/checkpoints/sdxl.safetensors", "comfyui/base/models/loras/fast.safetensors",
}

func TestUninstallTakesEverythingWithModels(t *testing.T) {
	d := t.TempDir()
	put(t, d, gobboNetsComfy...)
	if dir, _ := PictureModels(d); dir != filepath.Join(d, "comfyui", "base", "models") {
		t.Errorf("PictureModels = %q", dir)
	}
	if found, err := Uninstall(d, true); !found || err != nil {
		t.Fatalf("found %v, err %v", found, err)
	}
	if there(d, "comfyui") {
		t.Error("the comfyui folder was left behind")
	}
}

func TestUninstallKeepsOnlyTheModels(t *testing.T) {
	d := t.TempDir()
	put(t, d, gobboNetsComfy...)
	if found, err := Uninstall(d, false); !found || err != nil {
		t.Fatalf("found %v, err %v", found, err)
	}
	for _, n := range []string{"checkpoints/sdxl.safetensors", "loras/fast.safetensors"} {
		if !there(d, "comfyui/base/models/"+n) {
			t.Errorf("a model the user kept was removed: %s", n)
		}
	}
	if there(d, "comfyui/base/output") {
		t.Error("pictures drawn from chats were left behind")
	}
	entries, _ := os.ReadDir(filepath.Join(d, "comfyui"))
	base, _ := os.ReadDir(filepath.Join(d, "comfyui", "base"))
	if len(entries) != 1 || len(base) != 1 {
		t.Errorf("more than the models was left: %v, %v", entries, base)
	}
	// Changing their mind later still works.
	if dir, _ := PictureModels(d); dir == "" {
		t.Error("the kept models are no longer found")
	}
	if _, err := Uninstall(d, true); err != nil || there(d, "comfyui") {
		t.Errorf("a second run did not remove the kept models (%v)", err)
	}
}

// ComfyUI removed in CONFIG keeps base/; a setup that failed has only its log.
func TestUninstallFindsWhatIsLeftOfOne(t *testing.T) {
	d := t.TempDir()
	put(t, d, "comfyui/base/output/a.png", "comfyui/base/models/checkpoints/m.safetensors", "comfyui/base/custom_nodes/x")
	if _, err := Uninstall(d, true); err != nil || there(d, "comfyui") {
		t.Errorf("after REMOVE in CONFIG: %v", err)
	}
	put(t, d, "comfyui/setup.log", "comfyui/cache/half")
	if _, err := Uninstall(d, false); err != nil || there(d, "comfyui") {
		t.Errorf("after a failed setup: %v", err)
	}
	for _, folder := range []string{"checkpoints", "loras"} {
		if err := os.MkdirAll(filepath.Join(d, "comfyui", "base", "models", folder), 0o755); err != nil {
			t.Fatal(err)
		}
	}
	put(t, d, "comfyui/install.json")
	if _, err := Uninstall(d, false); err != nil || there(d, "comfyui") {
		t.Errorf("empty model folders were kept: %v", err)
	}
}

// data_dir can be a folder the user chose, with things of their own in it.
func TestUninstallLeavesSomebodyElsesComfyUIAlone(t *testing.T) {
	for name, files := range map[string][]string{
		"a checkout": {"comfyui/main.py", "comfyui/comfy/sd.py", "comfyui/app/app.py", "comfyui/models/checkpoints/mine.safetensors",
			"comfyui/output/mine.png", "comfyui/workflow.json", "comfyui/setup.log"},
		"the Windows download":     {"comfyui/python_embeded/python.exe", "comfyui/run_nvidia_gpu.bat", "comfyui/app/x"},
		"a Python environment":     {"comfyui/bin/python", "comfyui/lib/x.py", "comfyui/pyvenv.cfg"},
		"a folder of workflows":    {"comfyui/workflow.json", "comfyui/another.json"},
		"a base folder of its own": {"comfyui/base/notes.txt", "comfyui/readme.txt"},
	} {
		d := t.TempDir()
		put(t, d, files...)
		if dir, _ := PictureModels(d); dir != "" {
			t.Errorf("%s: PictureModels = %q", name, dir)
		}
		if found, err := Uninstall(d, true); found || err != nil {
			t.Errorf("%s: found %v, err %v", name, found, err)
		}
		for _, f := range files {
			if !there(d, f) {
				t.Errorf("%s: removed %s", name, f)
			}
		}
	}
}

func TestUninstallKeepsUnknownFilesBesideIts(t *testing.T) {
	d := t.TempDir()
	put(t, d, gobboNetsComfy...)
	put(t, d, "comfyui/my-notes.txt")
	if _, err := Uninstall(d, true); err != nil {
		t.Fatal(err)
	}
	if !there(d, "comfyui/my-notes.txt") || there(d, "comfyui/app") {
		t.Error("the user's file went, or GobboNet's stayed")
	}
}

// People link a models folder in from elsewhere to share it.
func TestUninstallNeverFollowsALinkedModelsFolder(t *testing.T) {
	d, shared := t.TempDir(), t.TempDir()
	put(t, shared, "shared.safetensors")
	put(t, d, "comfyui/install.json", "comfyui/base/output/a.png", "comfyui/base/models/loras/x.safetensors")
	if err := os.Symlink(shared, filepath.Join(d, "comfyui", "base", "models", "checkpoints")); err != nil {
		t.Skip("no symlinks here:", err)
	}
	if _, err := Uninstall(d, true); err != nil {
		t.Fatal(err)
	}
	if there(d, "comfyui") || !there(shared, "shared.safetensors") {
		t.Error("the link should go, and the folder it points to stay")
	}
}
