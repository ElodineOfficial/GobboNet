package supervisor

import (
	"encoding/json"
	"testing"

	"github.com/ElodineOfficial/GobboNet/internal/models"
)

// 1.8.2: a Muse model starts with reasoning_strength low as the engine's
// default template argument, so every request -- chat, lore, auto-continue,
// group turns -- gets it without each building it in. Nothing else does.
func TestMuseStartsWithLowReasoningStrength(t *testing.T) {
	s := newArgsSupervisor(t, Options{})
	muse := models.Classify(models.ClassifyInput{
		Filename: "Muse-Glimmer-30B-KQuant-17GB-Q4_K_M.gguf", Architecture: "muse-glimmer",
		ContextLength: 131072,
		ChatTemplate:  "{%- for m in messages -%}<|start|>{{ m.role }}<|message|>{{ m.content }}<|eot|>{%- endfor -%}",
	})
	args := s.BuildArgs(muse, "model.gguf")
	raw := argValue(args, "--chat-template-kwargs")
	if raw == "" {
		t.Fatalf("no --chat-template-kwargs for a Muse model: %v", args)
	}
	var kw map[string]any
	if err := json.Unmarshal([]byte(raw), &kw); err != nil {
		t.Fatalf("--chat-template-kwargs is not one JSON object: %q (%v)", raw, err)
	}
	if kw["reasoning_strength"] != "low" || len(kw) != 1 {
		t.Errorf("kwargs = %v, want only reasoning_strength=low", kw)
	}
	// Jinja on: the template is the only thing that reads the argument.
	if !hasArg(args, "--jinja") || hasArg(args, "--no-jinja") {
		t.Errorf("a Muse model needs Jinja on: %v", args)
	}

	for _, rec := range []models.Record{
		{Family: "gpt-oss", UseJinja: 1, ThinkingFormat: "harmony"},
		{Family: "qwen", UseJinja: 1, ThinkingFormat: "deepseek"},
		{Family: "gemma", UseJinja: 1, ThinkingFormat: "gemma"},
		{Family: "custom", UseJinja: 1},
	} {
		if hasArg(s.BuildArgs(rec, "model.gguf"), "--chat-template-kwargs") {
			t.Errorf("family %q was given template kwargs it did not ask for", rec.Family)
		}
	}
}
