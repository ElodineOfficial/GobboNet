package supervisor

import (
	"strings"
	"testing"
)

// Lines from a real start of the pinned engine, b12774 (1.8.2), at -lv 4 with
// GobboNet's own flags, on a CPU build: the load, then one reply. Copied from
// its log as written, stamps and column padding included.
const b12774Start = `0.01.021.324 I srv  llama_server: initializing ...
0.01.021.422 I cmn  common_param:   - CPU     : Intel(R) Xeon(R) Processor @ 2.10GHz (8023 MiB, 8023 MiB free)
0.01.026.018 W srv  server_setup: security: no API key is set and CORS allows all origins (see https://github.com/ggml-org/llama.cpp/pull/25655)
0.01.028.326 I srv    load_model: local path 'tiny.gguf'
0.01.028.349 I cmn  common_fit_a: (for bugs during this step try to reproduce them with -fit off, or provide --verbose logs if the bug only occurs with -fit on)
0.01.036.631 I cmn  common_init_: added </s> logit bias = -inf
0.01.038.068 I resolve_fused_ops: resolving fused DeepSeek V4 HC support:
0.01.038.257 I resolve_fused_ops: fused DeepSeek V4 HC pre enabled
0.01.038.817 I cmn          init: llama threadpool init, n_threads = 2
0.01.038.839 I cmn  common_init_: warming up the model with an empty run - please wait ... (--no-warmup to disable)
0.01.048.415 I srv    load_model: context checkpoints enabled, max = 32, min spacing = 8192
0.01.048.436 I srv          init: idle slots will be saved to prompt cache upon starting a new task
0.01.053.620 I srv          init: preserve_reasoning kwarg: not supported by template
0.01.053.696 I srv  server_run_i: model loaded
0.01.053.775 I srv  server_on_li: listening on http://127.0.0.1:8300
0.01.053.916 I srv  update_slots: all slots are idle
0.36.524.970 I srv  server_strea: conv_id= (empty=1)
0.36.528.368 I slot       select: id  0 | task -1 |  - skipping, slot is empty
0.36.528.389 I slot       select: id  0 | task -1 | selected slot by LRU, n_tokens = 0, t_last = -1
0.36.528.393 I srv  update_promp: updating prompt cache
0.36.528.402 I srv   find_better:  - looking for better prompt, base f_keep = -1.000, f_sim = 0.000
0.36.528.412 I srv  update_promp: prompt cache update took 0.02 ms
0.36.528.615 I slot   operator(): id  0 | task 0 | new prompt, n_ctx_slot = 2048, n_keep = 0, task.n_tokens = 64
0.36.528.625 I slot   operator(): id  0 | task 0 | cached n_tokens = 0, memory_seq_rm [0, end)
0.36.531.869 I slot print_timing: id  0 | task 0 | prompt eval time =       2.37 ms /    64 tokens (    0.04 ms per token, 26970.08 tokens per second)
0.36.531.939 I slot      release: id  0 | task 0 | stop processing: n_tokens = 69, truncated = 0`

// The same engine failing to load: a q8_0 cache on a model whose head size it
// does not divide.
const b12774Failed = `0.00.014.482 E llama_init_from_model: K cache type q8_0 with block size 32 does not divide n_embd_head_k=16
0.00.015.497 E cmn  common_init_: failed to create context with model 'tiny.gguf'
0.00.015.502 E srv    load_model: failed to create_context with model 'tiny.gguf'
0.00.015.751 E srv  server_run_i: exiting due to model loading error`

func TestB12774ConsoleLines(t *testing.T) {
	kept := map[string]bool{}
	for _, line := range strings.Split(b12774Start, "\n") {
		if engineLineIsInteresting(line) {
			kept[stripEngineStamp(line)] = true
		}
	}
	for _, hidden := range []string{
		// The internal port: never on screen, it is not the address to open.
		"srv server_on_li: listening on http://127.0.0.1:8300",
		// Said by the load summary already.
		"srv server_run_i: model loaded",
		// Per reply, five or more every message.
		"srv server_strea: conv_id= (empty=1)",
		"slot select: id 0 | task -1 | - skipping, slot is empty",
		"srv update_promp: updating prompt cache",
		"srv find_better: - looking for better prompt, base f_keep = -1.000, f_sim = 0.000",
		"slot operator(): id 0 | task 0 | new prompt, n_ctx_slot = 2048, n_keep = 0, task.n_tokens = 64",
		// Per load, housekeeping.
		"resolve_fused_ops: fused DeepSeek V4 HC pre enabled",
		"cmn init: llama threadpool init, n_threads = 2",
		"srv load_model: local path 'tiny.gguf'",
		"srv init: preserve_reasoning kwarg: not supported by template",
	} {
		for k := range kept {
			if strings.Join(strings.Fields(k), " ") == hidden {
				t.Errorf("shown, and should not be: %s", hidden)
			}
		}
	}
	// Warnings always reach the screen, and so does the line that explains a
	// pause on a big model.
	for _, want := range []string{"security: no API key is set", "warming up the model"} {
		found := false
		for k := range kept {
			if strings.Contains(k, want) {
				found = true
			}
		}
		if !found {
			t.Errorf("hidden, and should be shown: %q", want)
		}
	}
}

// gobbonet doctor reads the log to say whether the last start worked. With
// b10456's markers alone a good b12774 start read as one that never got as far
// as listening.
func TestB12774LastRunInLog(t *testing.T) {
	run := LastRunInLog(logRunMarker + "tiny.gguf at 2026-12-03 10:00\n" + b12774Start)
	if !run.Loaded || run.Failure != nil {
		t.Errorf("a good b12774 start: loaded=%v failure=%+v", run.Loaded, run.Failure)
	}
	run = LastRunInLog(logRunMarker + "tiny.gguf at 2026-12-03 10:01\n" + b12774Failed)
	if run.Loaded {
		t.Fatal("a failed b12774 start read as loaded")
	}
	if run.Failure == nil || !strings.Contains(run.Failure.Line, "K cache type q8_0") {
		t.Errorf("the failure should be the line that says why, got %+v", run.Failure)
	}
	// And the older wordings still count.
	for _, ok := range []string{
		"0.02.797.612 I srv  llama_server: model loaded\n0.02.797.700 I srv  llama_server: server is listening on http://127.0.0.1:11437",
		"main: model loaded",
	} {
		if !LastRunInLog(logRunMarker + "m.gguf at x\n" + ok).Loaded {
			t.Errorf("older wording not recognised: %q", ok)
		}
	}
}
