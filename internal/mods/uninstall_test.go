package mods

import (
	"os"
	"path/filepath"
	"testing"
)

func TestUninstall(t *testing.T) {
	put := func(dir string, names ...string) {
		for _, n := range names {
			p := filepath.Join(dir, filepath.FromSlash(n))
			if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
				t.Fatal(err)
			}
			if err := os.WriteFile(p, []byte("{}"), 0o600); err != nil {
				t.Fatal(err)
			}
		}
	}
	there := func(p string) bool { _, err := os.Stat(p); return err == nil }
	dir := filepath.Join(t.TempDir(), "mods")
	put(dir, "mods-state.json", "game-boy/mod.json", "game-boy/a.css", "my-extensions/mod.json", ".removed/old@1/mod.json", ".installing-x-1/a")
	if n, err := Uninstall(dir); n != 2 || err != nil || there(dir) {
		t.Errorf("n %d, err %v, left %v", n, err, there(dir))
	}
	put(dir, "mods-state.json", "light-mode/mod.json", "Skyrim/readme.txt", "notes.txt")
	if n, _ := Uninstall(dir); n != 1 || !there(filepath.Join(dir, "Skyrim", "readme.txt")) || !there(filepath.Join(dir, "notes.txt")) {
		t.Error("removed something that is not a mod")
	}
	if n, err := Uninstall(filepath.Join(dir, "none")); n != 0 || err != nil {
		t.Error("no mods folder should be nothing to do")
	}
}
