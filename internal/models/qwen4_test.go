package models

import "testing"

// Qwen 4 (llama.cpp b12969, "model: qwen4"). Its GGUF says architecture
// qwen4exp; its template (llama.cpp's models/templates/Qwen4-35B-A3B.jinja)
// is ChatML with compact <think></think> reasoning and a reasoning_effort
// switch. It must come out as the Qwen line with its own registry id, on its
// own Jinja template, with <think> reasoning.
func TestQwen4Classifies(t *testing.T) {
	const qwen4Tmpl = "{%- set reasoning_effort = reasoning_effort | default(none) -%}" +
		"{{- '<|im_start|>system\\n' + 'Reasoning effort is set to ' + effort + '.' -}}" +
		"{%- for message in messages -%}{{- '<|im_start|>' + role + '\\n' -}}{{- '<think>' + reasoning + '</think>' + content -}}{%- endfor -%}" +
		"{%- if add_generation_prompt -%}{{- '<|im_start|>assistant\\n' -}}{{- '<think>' -}}{%- endif -%}"
	got := Classify(ClassifyInput{Filename: "Qwen4-35B-A3B-Q4_K_M.gguf", Architecture: "qwen4exp",
		ContextLength: 1048576, ChatTemplate: qwen4Tmpl, ExpertCount: 256})
	if got.Family != "qwen" || got.ID != "qwen4" {
		t.Errorf("family/id = %q/%q, want qwen/qwen4", got.Family, got.ID)
	}
	if got.ThinkingFormat != "deepseek" {
		t.Errorf("thinking = %q, want deepseek", got.ThinkingFormat)
	}
	if got.UseJinja != 1 || got.ChatTemplate != "" {
		t.Errorf("jinja = %d, builtin = %q: Qwen 4 must run on its own template", got.UseJinja, got.ChatTemplate)
	}
	if got.MaxCtx != MaxCtxCap {
		t.Errorf("maxCtx = %d, want the %d cap (its native 1M is offered no further)", got.MaxCtx, MaxCtxCap)
	}

	// Older Qwens keep the family-level id.
	old := Classify(ClassifyInput{Filename: "Qwen3-30B-A3B-Q4_K_M.gguf", Architecture: "qwen3moe",
		ContextLength: 131072, ChatTemplate: "<|im_start|>{{ m }}<|im_end|><think>"})
	if old.ID != "qwen" {
		t.Errorf("Qwen3 id = %q, want qwen", old.ID)
	}
}

func TestQwen4ArchitectureFromName(t *testing.T) {
	for name, want := range map[string]string{
		"Qwen4-35B-A3B-Q4_K_M.gguf":     "qwen4exp",
		"qwen_4-35b-a3b-iq4_xs.gguf":    "qwen4exp",
		"Qwen-14B-Chat-Q4_K_M.gguf":     "qwen2",
		"qwen14b-chat.gguf":             "qwen2",
		"Qwen3-4B-Instruct-Q4_K_M.gguf": "qwen3",
		"Qwen2.5-14B-Instruct.gguf":     "qwen2",
	} {
		if got := ArchitectureFromName(name); got != want {
			t.Errorf("%s: %q, want %q", name, got, want)
		}
	}
}
