package config

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// The voice settings (1.8.5).
func TestTTSSettings(t *testing.T) {
	d := Default()
	if d.TTSEnabled || d.TTSVoice != "af_heart" || d.TTSSpeed != 1.0 || d.TTSRead != "all" {
		t.Fatalf("defaults: %v %q %v %q", d.TTSEnabled, d.TTSVoice, d.TTSSpeed, d.TTSRead)
	}
	dir := t.TempDir()
	path := filepath.Join(dir, "config.toml")
	if err := os.WriteFile(path, []byte(DefaultTOML), 0o600); err != nil {
		t.Fatal(err)
	}
	cfg, err := Load(path)
	if err != nil {
		t.Fatal(err)
	}
	if cfg.TTSVoice != "af_heart" || cfg.TTSSpeed != 1.0 || cfg.TTSRead != "all" || cfg.TTSEnabled {
		t.Fatalf("the template reads as %v %q %v %q", cfg.TTSEnabled, cfg.TTSVoice, cfg.TTSSpeed, cfg.TTSRead)
	}
	// A whole number is written as a TOML float, so it loads.
	if err := SetAll(path, [][2]string{{"tts_speed", "2"}, {"tts_voice", "bf_emma"}, {"tts_read", "quotes"}, {"tts_enabled", "true"}}); err != nil {
		t.Fatal(err)
	}
	raw, _ := os.ReadFile(path)
	if !strings.Contains(string(raw), "tts_speed = 2.0\n") {
		t.Errorf("tts_speed written as:\n%s", raw)
	}
	cfg, err = Load(path)
	if err != nil {
		t.Fatal(err)
	}
	if !cfg.TTSEnabled || cfg.TTSSpeed != 2 || cfg.TTSVoice != "bf_emma" || cfg.TTSRead != "quotes" {
		t.Fatalf("after SetAll: %v %q %v %q", cfg.TTSEnabled, cfg.TTSVoice, cfg.TTSSpeed, cfg.TTSRead)
	}
	for _, bad := range [][2]string{{"tts_speed", "3"}, {"tts_speed", "fast"}, {"tts_voice", "zf_xiaoxiao"}, {"tts_read", "most"}} {
		if SetAll(path, [][2]string{bad}) == nil {
			t.Errorf("%v was written", bad)
		}
	}
	// A bad value typed into the file is warned about and replaced, not
	// fatal: the voice is optional.
	text := strings.Replace(string(raw), `tts_voice = "bf_emma"`, `tts_voice = "nobody"`, 1)
	text = strings.Replace(text, "tts_speed = 2.0", "tts_speed = 9.0", 1)
	os.WriteFile(path, []byte(text), 0o600)
	cfg, err = Load(path)
	if err != nil {
		t.Fatal(err)
	}
	if cfg.TTSVoice != "af_heart" || cfg.TTSSpeed != 1.0 {
		t.Errorf("bad values read as %q %v", cfg.TTSVoice, cfg.TTSSpeed)
	}
}
