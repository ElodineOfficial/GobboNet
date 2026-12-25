package config

import (
	"os"
	"strings"
	"testing"
)

// ComfyUI settings (1.8.4): off by default, ComfyUI's own address, and a
// setting that cannot be used never stops GobboNet from starting.

func TestComfyUIDefaults(t *testing.T) {
	d := Default()
	if d.ComfyUIEnabled || d.ComfyUIURL != "http://127.0.0.1:8188" || d.ComfyUICheckpoint != "" {
		t.Errorf("defaults = %v %q %q", d.ComfyUIEnabled, d.ComfyUIURL, d.ComfyUICheckpoint)
	}
	for _, line := range []string{"\ncomfyui_enabled = false\n", "\ncomfyui_url = \"http://127.0.0.1:8188\"\n", "\ncomfyui_checkpoint = \"\"\n"} {
		if !strings.Contains(DefaultTOML, line) {
			t.Errorf("the config template lacks %q", strings.TrimSpace(line))
		}
	}
	// A config written before 1.8.4 has none of the keys.
	cfg, err := Load(writeConfig(t, "llm_url = \"http://x:1\"\n"))
	if err != nil || cfg.ComfyUIEnabled || cfg.ComfyUIURL != "http://127.0.0.1:8188" {
		t.Errorf("an older config: %v %q, %v", cfg.ComfyUIEnabled, cfg.ComfyUIURL, err)
	}
}

func TestComfyUISettingsAreRead(t *testing.T) {
	cfg, err := Load(writeConfig(t, "comfyui_enabled = true\ncomfyui_url = \"192.168.1.20:8188/\"\ncomfyui_checkpoint = \"sdxl/juggernaut.safetensors\"\n"))
	if err != nil {
		t.Fatal(err)
	}
	if !cfg.ComfyUIEnabled || cfg.ComfyUIURL != "http://192.168.1.20:8188" || cfg.ComfyUICheckpoint != "sdxl/juggernaut.safetensors" {
		t.Errorf("got %v %q %q", cfg.ComfyUIEnabled, cfg.ComfyUIURL, cfg.ComfyUICheckpoint)
	}
}

func TestUnusableComfyUISettingsAreReadSafely(t *testing.T) {
	cfg, err := Load(writeConfig(t, "comfyui_enabled = true\ncomfyui_url = \"ftp://x\"\ncomfyui_checkpoint = \"a\\nb\"\n"))
	if err != nil {
		t.Fatalf("an unusable ComfyUI setting stopped the start: %v", err)
	}
	if cfg.ComfyUIURL != "http://127.0.0.1:8188" || cfg.ComfyUICheckpoint != "" {
		t.Errorf("got %q %q", cfg.ComfyUIURL, cfg.ComfyUICheckpoint)
	}
}

func TestComfyUIEnvOverridesFile(t *testing.T) {
	t.Setenv("GOBBONET_COMFYUI_ENABLED", "true")
	t.Setenv("GOBBONET_COMFYUI_URL", "http://10.0.0.2:8188")
	t.Setenv("GOBBONET_COMFYUI_CHECKPOINT", "flux.safetensors")
	cfg, err := Load(writeConfig(t, "comfyui_enabled = false\n"))
	if err != nil {
		t.Fatal(err)
	}
	if !cfg.ComfyUIEnabled || cfg.ComfyUIURL != "http://10.0.0.2:8188" || cfg.ComfyUICheckpoint != "flux.safetensors" {
		t.Errorf("got %v %q %q", cfg.ComfyUIEnabled, cfg.ComfyUIURL, cfg.ComfyUICheckpoint)
	}
}

func TestComfyUISetChecksValues(t *testing.T) {
	path := writeConfig(t, DefaultTOML)
	for key, bad := range map[string]string{
		"comfyui_enabled":    "maybe",
		"comfyui_url":        "http://user:pw@127.0.0.1:8188",
		"comfyui_checkpoint": "a\x07b",
	} {
		if err := Set(path, key, bad); err == nil {
			t.Errorf("config set %s %q was taken", key, bad)
		}
	}
	if err := SetAll(path, [][2]string{{"comfyui_enabled", "true"}, {"comfyui_url", "http://127.0.0.1:8189"}, {"comfyui_checkpoint", "my model.safetensors"}}); err != nil {
		t.Fatal(err)
	}
	cfg, err := Load(path)
	if err != nil {
		t.Fatal(err)
	}
	if !cfg.ComfyUIEnabled || cfg.ComfyUIURL != "http://127.0.0.1:8189" || cfg.ComfyUICheckpoint != "my model.safetensors" {
		t.Errorf("saved %v %q %q", cfg.ComfyUIEnabled, cfg.ComfyUIURL, cfg.ComfyUICheckpoint)
	}
	// A config from before 1.8.4 has no line to change: one is added.
	old := writeConfig(t, "llm_url = \"http://x:1\"\n")
	if err := SetAll(old, [][2]string{{"comfyui_enabled", "true"}, {"comfyui_url", "http://127.0.0.1:8188"}}); err != nil {
		t.Fatal(err)
	}
	raw, _ := os.ReadFile(old)
	if cfg, err := Load(old); err != nil || !cfg.ComfyUIEnabled {
		t.Errorf("an older config after saving: %v, %v\n%s", cfg.ComfyUIEnabled, err, raw)
	}
}

// Going back to 1.8.3 must still start: none of the new keys is close
// enough to one it knows to be taken for a typo.
func TestOlderReleaseOnlyWarnsAboutTheComfyUIKeys(t *testing.T) {
	newKeys := map[string]bool{"comfyui_enabled": true, "comfyui_url": true, "comfyui_checkpoint": true,
		"comfyui_mode": true, "comfyui_torch": true, "comfyui_idle_minutes": true, "comfyui_pause_chat": true,
		"comfyui_prompt_from": true}
	var old []string
	for _, k := range Keys() {
		if !newKeys[k] {
			old = append(old, k)
		}
	}
	for k := range newKeys {
		if near := nearestKeyIn(k, old); near != "" {
			t.Errorf("1.8.3 would take %s for a typo of %s and refuse to start", k, near)
		}
	}
	for _, typo := range []string{"comfyui_enable", "comfyui_ur", "comfyui_checkpont"} {
		if nearestKey(typo) == "" {
			t.Errorf("%s was not caught as a typo", typo)
		}
	}
}

// GobboNet setting ComfyUI up (1.8.4): its own mode by default, PyTorch
// picked for the driver, and standing down after 10 minutes unused.
func TestComfyUISetupSettings(t *testing.T) {
	d := Default()
	if d.ComfyUIMode != "gobbonet" || d.ComfyUITorch != "auto" || d.ComfyUIIdleMinutes != 10 {
		t.Errorf("defaults = %q %q %d", d.ComfyUIMode, d.ComfyUITorch, d.ComfyUIIdleMinutes)
	}
	for _, line := range []string{"\ncomfyui_mode = \"gobbonet\"\n", "\ncomfyui_torch = \"auto\"\n", "\ncomfyui_idle_minutes = 10\n"} {
		if !strings.Contains(DefaultTOML, line) {
			t.Errorf("the config template lacks %q", strings.TrimSpace(line))
		}
	}
	cfg, err := Load(writeConfig(t, "llm_url = \"http://x:1\"\n"))
	if err != nil || cfg.ComfyUIMode != "gobbonet" || cfg.ComfyUITorch != "auto" || cfg.ComfyUIIdleMinutes != 10 {
		t.Errorf("an older config: %q %q %d, %v", cfg.ComfyUIMode, cfg.ComfyUITorch, cfg.ComfyUIIdleMinutes, err)
	}
	cfg, err = Load(writeConfig(t, "comfyui_mode = \"own\"\ncomfyui_torch = \"cu126\"\ncomfyui_idle_minutes = 0\n"))
	if err != nil || cfg.ComfyUIMode != "own" || cfg.ComfyUITorch != "cu126" || cfg.ComfyUIIdleMinutes != 0 {
		t.Errorf("read: %q %q %d, %v", cfg.ComfyUIMode, cfg.ComfyUITorch, cfg.ComfyUIIdleMinutes, err)
	}
	// Unusable values are read the safe way, and never stop the start.
	cfg, err = Load(writeConfig(t, "comfyui_mode = \"cloud\"\ncomfyui_torch = \"--index-url http://x\"\ncomfyui_idle_minutes = 99999\n"))
	if err != nil || cfg.ComfyUIMode != "gobbonet" || cfg.ComfyUITorch != "auto" || cfg.ComfyUIIdleMinutes != 10 {
		t.Errorf("unusable: %q %q %d, %v", cfg.ComfyUIMode, cfg.ComfyUITorch, cfg.ComfyUIIdleMinutes, err)
	}
	path := writeConfig(t, DefaultTOML)
	for key, bad := range map[string]string{"comfyui_mode": "cloud", "comfyui_torch": "cuda; rm"} {
		if err := Set(path, key, bad); err == nil {
			t.Errorf("config set %s %q was taken", key, bad)
		}
	}
	if err := SetAll(path, [][2]string{{"comfyui_mode", "own"}, {"comfyui_torch", "rocm7.2"}, {"comfyui_idle_minutes", "30"}}); err != nil {
		t.Fatal(err)
	}
	if cfg, _ := Load(path); cfg.ComfyUIMode != "own" || cfg.ComfyUITorch != "rocm7.2" || cfg.ComfyUIIdleMinutes != 30 {
		t.Errorf("saved %q %q %d", cfg.ComfyUIMode, cfg.ComfyUITorch, cfg.ComfyUIIdleMinutes)
	}
	t.Setenv("GOBBONET_COMFYUI_MODE", "own")
	t.Setenv("GOBBONET_COMFYUI_TORCH", "cpu")
	cfg, _ = Load(writeConfig(t, "comfyui_mode = \"gobbonet\"\n"))
	if cfg.ComfyUIMode != "own" || cfg.ComfyUITorch != "cpu" {
		t.Errorf("environment: %q %q", cfg.ComfyUIMode, cfg.ComfyUITorch)
	}
}
