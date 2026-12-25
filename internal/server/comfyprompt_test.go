package server

// What a picture's prompt is written from (comfyui_prompt_from, 1.8.5).

import (
	"encoding/json"
	"strings"
	"testing"

	"github.com/ElodineOfficial/GobboNet/internal/comfy"
	"github.com/ElodineOfficial/GobboNet/internal/config"
)

func TestComfyPromptFromIsSavedAndShown(t *testing.T) {
	s, cfg := comfyServer(t, nil)
	w := comfyReq(s, "GET", "/comfy/status", "", nil)
	var st struct {
		PromptFrom string `json:"prompt_from"`
	}
	json.Unmarshal(w.Body.Bytes(), &st)
	if st.PromptFrom != comfy.PromptFromCard {
		t.Errorf("the character, the persona and the message by default: %q", st.PromptFrom)
	}
	if w := comfyReq(s, "POST", "/comfy/settings", `{"prompt_from":"message"}`, nil); w.Code != 200 || !strings.Contains(w.Body.String(), `"prompt_from":"message"`) {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
	saved, err := config.Load(cfg.Path)
	if err != nil || saved.ComfyUIPromptFrom != comfy.PromptFromMessage {
		t.Errorf("config.toml: %q %v", saved.ComfyUIPromptFrom, err)
	}
	// Left out, it keeps what is saved.
	if w := comfyReq(s, "POST", "/comfy/settings", `{"enabled":false}`, nil); !strings.Contains(w.Body.String(), `"prompt_from":"message"`) {
		t.Errorf("a save without it: %s", w.Body)
	}
	// Anything else is refused, and nothing changes.
	if w := comfyReq(s, "POST", "/comfy/settings", `{"prompt_from":"story"}`, nil); w.Code != 400 {
		t.Errorf("an unknown value: %d %s", w.Code, w.Body)
	}
	if s.comfy.Settings().PromptFrom != comfy.PromptFromMessage {
		t.Errorf("a refused save changed it: %q", s.comfy.Settings().PromptFrom)
	}
}

func TestNormalizePromptFrom(t *testing.T) {
	for in, want := range map[string]string{"": "card", "card": "card", " Message ": "message"} {
		if got, err := comfy.NormalizePromptFrom(in); err != nil || got != want {
			t.Errorf("%q: %q %v", in, got, err)
		}
	}
	if _, err := comfy.NormalizePromptFrom("both"); err == nil {
		t.Error("an unknown value was taken")
	}
}
