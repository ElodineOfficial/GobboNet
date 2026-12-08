package models

import "testing"

// The models added to the catalogue in 1.8.2, classified from what their GGUF
// headers actually carry (read from HuggingFace's metadata for the pinned
// files on 2026-12-02): architecture, context length, the template markers
// that matter, and the tokenizer where it decides the branch. Each must come
// out as a family chat.html knows, with the thinking format and template
// handling that model needs.
func TestCatalogue182ModelsClassify(t *testing.T) {
	const (
		gemma4Tmpl = "{{ bos_token }}{%- if enable_thinking -%}<|think|>{%- endif -%}" +
			"{%- for message in messages -%}<|turn>{{ message.role }}\\n{{ message.content }}<turn|>" +
			"{%- endfor -%}{%- if add_generation_prompt -%}<|turn>model\\n<|channel>thought<channel|>{%- endif -%}"
		qwenTmpl = "{%- for message in messages %}<|im_start|>{{ message.role }}\\n{{ message.content }}<|im_end|>" +
			"{%- endfor %}{%- if enable_thinking %}<think>\\n{%- endif %}<tool_call>"
		museTmpl = "{#- Muse Glimmer ATEM chat template -#}{{ bos_token }}{%- set reasoning_strength = reasoning_strength | default('high') -%}" +
			"{%- for m in messages -%}<|start|>{{ m.role }}<|message|>{{ m.content }}<|eot|>{%- endfor -%}" +
			"{%- if add_generation_prompt -%}<|start|>assistant{%- endif -%}"
		glmTmpl = "[gMASK]<sop>{%- for m in messages -%}<|{{ m.role }}|>{{ m.content }}{%- endfor -%}" +
			"{%- if add_generation_prompt -%}<|assistant|>{%- if not enable_thinking -%}</think>{%- else -%}<think>{%- endif -%}{%- endif -%}"
		tekkenTmpl = "{%- set loop_messages = messages %}{%- if system_message is defined %}[SYSTEM_PROMPT]{{ system_message }}[/SYSTEM_PROMPT]{%- endif %}" +
			"{%- for message in loop_messages %}{%- if message['role'] == 'user' %}[INST]{{ message['content'] }}[/INST]{%- endif %}{%- endfor %}[AVAILABLE_TOOLS]"
	)
	cases := []struct {
		name string
		in   ClassifyInput
		// what must come out
		family, id, think string
		jinja             int
		builtin           string
	}{
		{"Gemma 4 E2B", ClassifyInput{Filename: "google_gemma-4-E2B-it-Q4_K_M.gguf", Architecture: "gemma4",
			ContextLength: 131072, ChatTemplate: gemma4Tmpl}, "gemma", "gemma4", "gemma", 1, ""},
		{"Gemma 4 12B", ClassifyInput{Filename: "gemma-4-12B-it-Q4_K_M.gguf", Architecture: "gemma4",
			ContextLength: 131072, ChatTemplate: gemma4Tmpl}, "gemma", "gemma4", "gemma", 1, ""},
		// The bug this fixes: E4B has been in the catalogue since 1.7 and was
		// labelled Gemma 3, because 131072 is not more than 131072.
		{"Gemma 4 E4B", ClassifyInput{Filename: "google_gemma-4-E4B-it-Q4_K_M.gguf", Architecture: "gemma4",
			ContextLength: 131072, ChatTemplate: gemma4Tmpl}, "gemma", "gemma4", "gemma", 1, ""},
		{"Ministral 3 14B", ClassifyInput{Filename: "Ministral-3-14B-Instruct-2512-Q4_K_M.gguf", Architecture: "mistral3",
			ContextLength: 262144, ChatTemplate: tekkenTmpl, TokenizerPre: "tekken"}, "mistral", "mistral-tekken", "none", 1, ""},
		// Without a tekken tokenizer name the [INST] template still finds it.
		{"Ministral 3 14B, no tokenizer name", ClassifyInput{Filename: "Ministral-3-14B-Instruct-2512-Q4_K_M.gguf",
			Architecture: "mistral3", ContextLength: 262144, ChatTemplate: tekkenTmpl}, "mistral", "mistral", "none", 1, ""},
		{"Qwen3.8 27B", ClassifyInput{Filename: "Qwen3.8-27B-Q4_K_M.gguf", Architecture: "qwen35",
			ContextLength: 262144, ChatTemplate: qwenTmpl}, "qwen", "qwen", "deepseek", 1, ""},
		{"Muse Glimmer 30B", ClassifyInput{Filename: "Muse-Glimmer-30B-KQuant-17GB-Q4_K_M.gguf", Architecture: "muse-glimmer",
			ContextLength: 131072, ChatTemplate: museTmpl}, "muse", "muse-glimmer", "none", 1, ""},
		// A remote server that reports no architecture: the template alone.
		{"Muse Glimmer, template only", ClassifyInput{Filename: "remote-model.gguf",
			ContextLength: 131072, ChatTemplate: museTmpl}, "muse", "muse", "none", 1, ""},
		{"GLM-4.7-Flash", ClassifyInput{Filename: "zai-org_GLM-4.7-Flash-Q4_K_M.gguf", Architecture: "deepseek2",
			ContextLength: 202752, ExpertCount: 64, ChatTemplate: glmTmpl}, "glm", "glm-47-flash", "deepseek", 1, ""},
		// Both finetunes go by name, before anything else is read: the Nemo
		// one on the v3-tekken built-in its card asks for, the Small one on
		// its own template (issue #20).
		{"Rocinante-X 12B", ClassifyInput{Filename: "Rocinante-X-12B-v1b-Q4_K_M.gguf", Architecture: "llama",
			ContextLength: 131072, ChatTemplate: tekkenTmpl, TokenizerPre: "tekken"}, "mistral", "mistral-nemo", "none", 0, "mistral-v3-tekken"},
		{"Cydonia 24B v4.3", ClassifyInput{Filename: "Cydonia-24B-v4zg-Q4_K_M.gguf", Architecture: "llama",
			ContextLength: 131072, ChatTemplate: tekkenTmpl, TokenizerPre: "tekken"}, "mistral", "mistral-small", "none", 1, ""},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			got := Classify(c.in)
			if got.Family != c.family || got.ID != c.id || got.ThinkingFormat != c.think ||
				got.UseJinja != c.jinja || got.ChatTemplate != c.builtin {
				t.Errorf("got family=%q id=%q think=%q jinja=%d builtin=%q; want %q %q %q %d %q",
					got.Family, got.ID, got.ThinkingFormat, got.UseJinja, got.ChatTemplate,
					c.family, c.id, c.think, c.jinja, c.builtin)
			}
			if c.in.ContextLength > 0 && got.MaxCtx != min(c.in.ContextLength, MaxCtxCap) {
				t.Errorf("maxCtx %d, want the header's %d", got.MaxCtx, c.in.ContextLength)
			}
		})
	}
}

// Gemma 3 must stay Gemma 3: the new rules look for Gemma 4's own markers,
// not just "gemma".
func TestGemma3IsNotGemma4(t *testing.T) {
	got := Classify(ClassifyInput{Filename: "gemma-3-12b-it-Q4_K_M.gguf", Architecture: "gemma3",
		ContextLength: 131072, ChatTemplate: "{{ bos_token }}{% for m in messages %}<start_of_turn>{{ m.role }}{% endfor %}"})
	if got.ID != "gemma3" || got.ThinkingFormat != "none" {
		t.Errorf("Gemma 3: got %q/%q, want gemma3/none", got.ID, got.ThinkingFormat)
	}
	// And a Gemma 4 template with no architecture (a remote /props) is Gemma 4.
	got = Classify(ClassifyInput{Filename: "remote-model.gguf", ContextLength: 131072,
		ChatTemplate: "{% for m in messages %}<|turn>{{ m.role }}<turn|>{% endfor %}"})
	if got.Family != "gemma" || got.ID != "gemma4" {
		t.Errorf("Gemma 4 template, no arch: got %q/%q, want gemma/gemma4", got.Family, got.ID)
	}
}

// gpt-oss's Harmony template also uses <|start|> and <|message|>; it must not
// be mistaken for Muse, and Muse must not be mistaken for it.
func TestMuseIsNotHarmony(t *testing.T) {
	harmony := "{% for m in messages %}<|start|>{{ m.role }}<|channel|>final<|message|>{{ m.content }}<|end|>{% endfor %}"
	if got := Classify(ClassifyInput{Filename: "remote-model.gguf", ChatTemplate: harmony}); got.Family != "gpt-oss" {
		t.Errorf("Harmony template: family %q, want gpt-oss", got.Family)
	}
	if isMuseTemplate(harmony) {
		t.Error("isMuseTemplate accepted a Harmony template")
	}
}

func TestArchitectureFromNameKnowsTheNewFamilies(t *testing.T) {
	for name, want := range map[string]string{
		"gemma-4-12B-it-Q4_K_M.gguf":               "gemma4",
		"google_gemma-4-E2B-it-Q4_K_M.gguf":        "gemma4",
		"gemma-3-12b-it.gguf":                      "gemma3",
		"Muse-Glimmer-30B-KQuant-17GB-Q4_K_M.gguf": "muse-glimmer",
	} {
		if got := ArchitectureFromName(name); got != want {
			t.Errorf("%s: %q, want %q", name, got, want)
		}
	}
}
