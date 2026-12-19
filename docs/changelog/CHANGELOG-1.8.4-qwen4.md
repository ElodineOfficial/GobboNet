# Qwen 4

Asked for on Discord. Follows CHANGELOG-1.8.4-llama-b12977.md: the engine pinned
there, b12977, is the first stable llama.cpp with Qwen 4 (b12969, "model:
qwen4", ggml-org/llama.cpp#33626).

## The change

- **Recognised as Qwen 4.** A Qwen 4 GGUF (architecture `qwen4exp`) is
  classified as the Qwen line with its own id, `qwen4`, by both classifiers
  (`internal/models/classify.go` and `identify-model.ps1`), and chat.html
  names it "Qwen 4" with its own hint below the model picker. Its filename is
  recognised too when the server gives no architecture
  (`ArchitectureFromName`, `identifyModelFromFilename`); "qwen14b" is not
  taken for it.
- **Its template and its thinking.** It runs on its own Jinja template, as the
  Qwen line does. It thinks between `<think>` tags by default; the server
  splits that out (`--reasoning-format auto`). The thinking switch on a
  character card sends `enable_thinking: false`, which Qwen 4's template turns
  into reasoning effort "off": it answers without its reasoning step. (Its
  template refuses `enable_thinking` and `reasoning_effort` together when they
  disagree; GobboNet sends only the first.)
- **Context.** Qwen 4's native context is 1M tokens. GobboNet offers up to its
  usual 256K cap, starting from 16K, as for any other model.
- **On an older engine.** An install that kept b12774 fails to load Qwen 4
  with "unknown pre-tokenizer type: 'qwen4'" (b12774 knows the architecture
  but not the tokenizer). That now reads as "needs a newer engine", and the
  sentence beside it says how to replace the engine: delete the `llama-cpp`
  folder and start GobboNet again (a Linux ZIP install then runs
  `./gobbonet engine install`). Before, it said only "update GobboNet", which
  keeps the old engine.

## Not in this change

Qwen 4 is not in the model picker's download catalogue: an entry there pins the
GGUF's SHA-256, and that needs the file itself.

## Tests

`tests/test-qwen4.mjs` (11 checks), `internal/models/qwen4_test.go`, and
`TestAnUnknownTokenizerIsAnOldEngine` in `internal/supervisor/ring_test.go`.
