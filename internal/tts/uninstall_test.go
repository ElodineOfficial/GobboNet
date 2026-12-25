package tts

import (
	"os"
	"path/filepath"
	"testing"
)

func TestUninstall(t *testing.T) {
	put := func(d string, names ...string) {
		for _, n := range names {
			p := filepath.Join(d, filepath.FromSlash(n))
			if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
				t.Fatal(err)
			}
			if err := os.WriteFile(p, []byte("x"), 0o600); err != nil {
				t.Fatal(err)
			}
		}
	}
	there := func(d, n string) bool { _, err := os.Stat(filepath.Join(d, filepath.FromSlash(n))); return err == nil }

	d := t.TempDir()
	put(d, "kokoro/install.json", "kokoro/setup.log", "kokoro/kokoro.log", "kokoro/speak.py", "kokoro/requirements.txt",
		"kokoro/bin/uv", "kokoro/py/python3", "kokoro/env/bin/python", "kokoro/models/kokoro.onnx", "kokoro/cache/x")
	if found, err := Uninstall(d); !found || err != nil || there(d, "kokoro") {
		t.Errorf("Kokoro: found %v, err %v, left %v", found, err, there(d, "kokoro"))
	}
	put(d, "kokoro/setup.log") // a setup that failed at once
	if _, err := Uninstall(d); err != nil || there(d, "kokoro") {
		t.Errorf("a failed setup was left behind (%v)", err)
	}
	put(d, "kokoro/models/mine.onnx", "kokoro/README.md") // the user's own
	if found, _ := Uninstall(d); found || !there(d, "kokoro/models/mine.onnx") {
		t.Error("touched a kokoro folder that is not GobboNet's")
	}
}
