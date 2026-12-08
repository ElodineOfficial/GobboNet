# 1.8.2 — the model catalogue

Agreed with the maintainer on 2 December 2026: no optional models, both
roleplay finetunes in, and the recommendation changes.

## Added

Eight models, each pinned by SHA-256 from its file's LFS pointer, read twice
(HuggingFace's model API and the raw pointer), with sizes from the same
pointers:

| Slot | Model | File | Size | Suits | Context, KV | Type |
| --- | --- | --- | --- | --- | --- | --- |
| 18 | Gemma 4 E2B IT | `google_gemma-4-E2B-it-Q4_K_M.gguf` | 3.5 GB | 6 GB, or no GPU | 32K, f16 | jack of all trades |
| 19 | Gemma 4 12B IT | `gemma-4-12B-it-Q4_K_M.gguf` | 7.7 GB | 12 GB | 32K, f16 | roleplay, jack of all trades |
| 20 | Ministral 3 14B (2512) | `Ministral-3-14B-Instruct-2512-Q4_K_M.gguf` | 8.2 GB | 12 GB | 16K, q8_0 | jack of all trades |
| 21 | Qwen3.8 27B | `Qwen3.8-27B-Q4_K_M.gguf` | 17.4 GB | 22 GB | 32K, q8_0 | coding, jack of all trades |
| 22 | Muse Glimmer 30B | `Muse-Glimmer-30B-KQuant-17GB-Q4_K_M.gguf` | 16.8 GB | 20 GB | 32K, f16 | roleplay, jack of all trades |
| 23 | GLM-4.7-Flash 30B-A3B MoE | `zai-org_GLM-4.7-Flash-Q4_K_M.gguf` | 18.5 GB | 22 GB, or 8 GB beside 24 GB RAM | 16K, f16 | coding, jack of all trades |
| 24 | Rocinante-X 12B v1 | `Rocinante-X-12B-v1b-Q4_K_M.gguf` | 7.5 GB | 10 GB | 16K, f16 | roleplay |
| 25 | Cydonia 24B v4.3 | `Cydonia-24B-v4zg-Q4_K_M.gguf` | 14.3 GB | 18 GB | 16K, q8_0 | roleplay |

The VRAM figures start from the download plus 2 GB, as the others do, and add
the KV cache at the context each starts with, worked out from each model's
attention layout (layers, KV heads, sliding windows) rather than measured on a
card. Two differ from the proposal: Muse Glimmer suits 20 GB, not 24 (two KV
heads and a 2048-token window on 39 of its 52 layers make its cache about half
a gigabyte at 32K), and GLM-4.7-Flash's MoE allowance is 24 GB of RAM, not 32,
at the 16K context it now starts with. GLM-4.7-Flash's cache stays f16: it uses
DeepSeek-style latent attention, and a quantised V cache needs flash attention,
which not every backend has for it.

Rocinante-X and Cydonia are community finetunes (TheDrummer) of Mistral Nemo
and Mistral Small 3.2; neither repository declares a licence. Muse Glimmer is
Apache 2.0, and Meta's model card links a usage policy and says the model is
not meant for anyone under 18.

## Moved to OLDER MODELS

Mistral 7B v0.3 (3), DeepSeek-R1 8B (7), Command R 7B (9), Command R 35B (10),
Phi-4 14B (14) and Qwen3-Coder 30B-A3B (17). Nothing was removed: each is still
in every list, pinned and downloadable, only not offered first.

- **launch.bat** lists 18 models. The six are in an OLDER MODELS section that
  prints when **O** is typed at the prompt (`o` works too); their numbers work
  without it. The section is reached by `goto`, not an `if ( )` block, because
  two of its lines carry parentheses.
- **CONFIG > Add a Model** has a third row, **List: CURRENT MODELS / OLDER
  MODELS**, shown only when the catalogue has an older model. Older models are
  listed under OLDER MODELS and nowhere else, with a line above them saying
  they are kept for setups that already use them; TYPE and SIZE apply to both.
- **The Linux setup wizard** (all three copies) puts them in a closed "Older
  models (6)" group under the rest.

A slot is marked in two places in launch.bat: `set "MODEL_LEGACY=1"` in its
download block, and its menu lines between `:menu_older` and
`:menu_older_done`. `catalog/gen-catalog.py` checks the two lists are the same
slots, carries the mark into `models.ini` as `legacy=1`, and refuses a
catalogue where any recommendation (a VRAM rung, the no-GPU pick, the
fallback) is an older model or a slot with nothing to download, or where a
model has two menu lines. `gen-remote-catalog.py` writes `"legacy"` for every
entry of the online list, true or false. Older clients ignore the field and
list the six with the rest, as before. An online list from before the field
is also from before `release`, so a 1.8.2 build sets it aside for its bundled
list (The online list, below); a development build that reads one takes the
marks from its bundled `models.ini`, by file, and says so in the catalogue's
notes (`internal/catalog/legacy.go`), as it already does for buckets, MoE
figures and pins.

## Recommendations

`hw-recommend.ps1`: a 12 GB card gets **Gemma 4 12B** (19), where it got
Qwen3.5 9B, and a PC with no GPU gets **Gemma 4 E2B** (18), where it got
Llama 3.2 3B. 20 GB and up (Gemma 4 26B-A4B), 16 GB (gpt-oss 20B), 8 GB
(Gemma 4 E4B) and smaller cards (Llama 3.2 3B) are as they were. The menu's
markers now cover slots 1-25. E2B has not been run on a machine without a GPU
for this change; it reads about 2B parameters per token against Llama 3.2 3B's
3B, so it should be at least as quick.

## Telling the models apart

- **Gemma 4 E2B, E4B and 12B were labelled Gemma 3.** The classifier told the
  two apart by context length alone, more than 128K meaning Gemma 4, and these
  three report exactly 128K. They are now recognised by their GGUF
  architecture (`gemma4`) or Gemma 4's `<|turn>` markers, so they get Gemma 4's
  name, hint and thinking format. In `internal/models/classify.go`,
  `identify-model.ps1` and the name fallback in `js/02-model.js`.
- **Muse** is a family of its own (`muse`, id `muse-glimmer`), Jinja on, no
  stop strings: its message markers come mid-turn, and llama.cpp parses its
  reasoning into `reasoning_content` itself. Muse models always reason, at a
  strength their template reads from `reasoning_strength` and sets to `high`
  when nothing says otherwise. The supervisor starts a Muse model with
  `--chat-template-kwargs {"reasoning_strength":"low"}`, so every request --
  chat, lore, auto-continue, group turns -- gets it without each building it
  in; a request's own `chat_template_kwargs` (the page's `enable_thinking:
  false`) is merged over it key by key. Checked on b12774 itself: the default
  reaches the template, the page's key leaves it in place, and a request that
  names the key overrides it.
- **GLM-4.7-Flash** gets its own id, `glm-47-flash`, ahead of the generic
  `flash` rule, which described it as the 9B vision model.
- The page's name fallback now also knows Rocinante and the other Nemo
  finetunes the server already recognised, and Ministral, Magistral and
  Devstral, none of whose names contain "mistral".
- `MODEL_REGISTRY` has entries for `glm-47-flash`, `muse-glimmer`, `muse` and
  `mistral-tekken`, and its Gemma 4 and Qwen hints name the new members.

## The context a chat is budgeted for

When the model's id was in `MODEL_REGISTRY`, the page used the registry's
entry whole and ignored the numbers in `/active-model.json`. The registry's
`defaultCtx` is a family-wide figure: Gemma 4's is 16K, so a card left on Auto
budgeted 16K against an engine started at 8K for Gemma 4 31B and Qwen3.6 35B
(requests past 8K fail), and 16K against 32K for Gemma 4 E2B, E4B and 12B. The
registry now gives the name and the hint; `maxCtx`, `defaultCtx` (the context
the engine was started with), the family and the thinking format come from the
server when it sends them. `activeModel` is a copy, so the shared registry
entry is never written to.

## The engine: llama.cpp b12774

`engine.sha256` pins b12774, the build llama.cpp's stable v1.1.0 (26 November
2026) points at, commit 1715275: the Linux Vulkan and CPU tarballs and the
Windows Vulkan zip, each hashed from the downloaded asset. The same pin is in
launch.bat's fallback and the default of `build-deb.sh`. Why: b7118 to b12604
hang on one `/completion` request with a malformed grammar (CVE-2026-137057),
and Muse Glimmer needs b10353 or later. Like b10456 it is built on Ubuntu
22.04: glibc 2.34 at most, OpenSSL 3 (`libssl.so.3`), `$ORIGIN` run paths.

Checked against the real build, here: it starts with GobboNet's own arguments
(`--fit on`, `--fit-target`, `--fit-ctx`, a q8_0 cache, `-lv 4`, `--jinja`,
`--reasoning-format auto`, `--chat-template-kwargs`) on a test model, both by
hand and through `gobbonet serve` in local mode; `/health`, `/props` (n_ctx,
build), `/tokenize` with pieces, streamed and plain chat completions and the
context-overflow error answer as GobboNet expects; `--list-devices` prints the
format `internal/engine/devices.go` parses; its built-in template list is
b10456's 54 names; the failure wording `cause.go` looks for is in its
libraries; the `.deb`'s engine guard passes on both tarballs; and the Linux
first-run tests pass with it in the prefix.

Its log words two things differently, and three places read them:

- **`gobbonet doctor`** looked for "server is listening on" or "main: model
  loaded" to say the last start worked. b12774 says "server_on_li: listening
  on http://..." and "server_run_i: model loaded", so a good start read as one
  that never got that far. `listeningMarkers` now matches what follows the
  function name, which llama.cpp truncates to a column width that has changed
  before.
- **The console** hid those two lines by b10456's wording, so b12774 put the
  internal engine port on screen. Hidden again, with b12774's five new
  per-reply lines (`slot select`, `slot operator()`, `server_strea`,
  `update_promp`, `find_better`) and its new once-per-load housekeeping.
  Warnings, including its note that the internal engine has no API key, still
  show.
- **The reason a load failed** was the last line saying "error" or "failed"
  that was not a sign-off. b12774 signs off twice more ("failed to create
  context with model ..."), and its real reasons often say neither word ("K
  cache type q8_0 with block size 32 does not divide n_embd_head_k=16"). Those
  two sign-offs are now skipped, and a line the engine itself marks `E` counts
  as an error.

**`gobbonet engine install` on Linux** asked for
`llama-<build>-bin-ubuntu-vulkan-x64.zip`, a file upstream has never
published, so it failed on every Linux machine; the packages, which name the
right file, never noticed. It now fetches the `.tar.gz` and unpacks it
flattened, keeping the soname links llama-server is linked against
(`libllama.so.1` and the rest) when they point at a plain name in the same
folder; an entry or a link that could reach outside the folder is skipped, and
an old symlink of the same name is replaced rather than written through.
Tested by installing the real b12774 tarball through `Install` and running
the result.

**An engine already installed is kept.** launch.bat downloads the engine only
when `llama-cpp\` has none, so a Windows install that updates keeps the build
it has. Renaming or deleting `llama-cpp\` makes the next start download b12774
(TROUBLESHOOTING.md). The Linux packages carry the engine themselves.

## The online list

`catalog/gobbonet_model_list.json` has all 24, schema 1, with `legacy` on
every entry and a new top-level `release`: the GobboNet it was made for, which
`gen-remote-catalog.py` writes from `VERSION` (and it writes no list without
one).

**An online list made for an older GobboNet is set aside** for the list that
shipped (`internal/catalog/fetch.go`). Found testing this change: the list at
goblincorps.com was made on 29 August 2026 and has 10 models, and since an
online list that answered always won, a 1.8.2 install showed those 10 in Add a
Model: none of the eight new ones, and four of the six older ones. The list a
release ships with is that release's list, so an online list is newer only
when it was made for that release or a later one, and only then is it used. A
list with no `release` is from before the field, so older. That keeps what the
online list is for, adding models between releases, and a release no longer
needs the upload to show its own models. Add a Model says: "Showing the list
that shipped with this version of GobboNet — it is newer than the online
catalogue." The fetched copy is still cached with its validators, so asking
again costs a 304. A development build ("dev") has no version to compare and
keeps whatever it gets, as it does for `min_client`, and a `release` that is
not a version is no reason to set a list aside. If `models.ini` cannot be read,
the older online list is used after all. `/catalog.json` reports the list's
`release`.

With the online list switched off, Add a Model now says so, instead of saying
the online list could not be reached. launch.bat and the Linux wizard read
`models.ini` and offer all 24 either way. Uploading the new list is safe for
older clients: they ignore `legacy` and `release`, and b10456 knows every new
model's architecture (`gemma4`, `mistral3`, `qwen35`, `muse-glimmer`, and
`deepseek2` for GLM-4.7-Flash), though an older client runs Muse at its own
default strength. After `VERSION` changes, re-run `gen-remote-catalog.py` and
upload the result with the release (AGENTS.md); `tests/test-pin-hashes.py` and
`TestTheGeneratedListIsMadeForThisTree` fail until the list is regenerated.

## Not done

- K2 Horizon 36B-A4B and Inkling 2 Mini, the two optional models in the
  proposal.
- No model was removed or re-pinned.
- No real model was loaded on a GPU for this change: HuggingFace is not
  reachable from the build machine, so the VRAM and context figures are
  computed, not measured.

## Tests

- `tests/test-older-models.py` (new): the committed catalogues mark exactly
  the six; the generator refuses mismatched marks, a mark that is not 1, a
  model listed twice, and a recommendation that is older or has no download;
  the agreed ladder; the eight pins and sizes; every count reaches 25.
- `tests/test-model-menu-input.py`: slots 18-25 accepted, 26 refused, O and o
  reprint the menu with the section on and are not counted as wrong answers,
  the prompt offers O only while the section is hidden, and the menu itself
  run through the interpreter both ways (18 models, then 24).
- `tests/test-catalog-filters.mjs`: the LIST row, both lists, the note, the
  filters inside OLDER MODELS, the row hiding again for a list without older
  models, and which-list wording, including the set-aside note in the server's
  own words, read from `fetch.go`.
- `internal/catalog/release_test.go` (new): the release read from the list;
  an online list with no release, or one made for an older version, set aside
  fresh, cached, young and on a 304, and said once; this version's list and
  later ones kept; development builds and a release that is not a version left
  alone; still cached for the next ask; used after all when `models.ini` is
  missing; and the committed list made for this tree's `VERSION`.
  `test-pin-hashes.py` checks the stamp and that no list is written without a
  `VERSION`.
- `tests/test-model-identity.mjs` (new): a registry entry for every id the
  server gives a catalogue model, the server's numbers over the registry's,
  the filename fallback, Muse's stop strings.
- Go: `internal/catalog` (`legacy_test.go`: models.ini, the online list,
  borrowing, Fetch end to end; buckets and MoE for the new files),
  `internal/server` and `internal/setup` (the field on `/catalog.json` and
  `/api/state`), `internal/models` (`catalog_models_test.go`: the eight files
  from their real header fields, Gemma 3 staying Gemma 3, Muse versus
  Harmony), `internal/supervisor` (`muse_args_test.go`; `b12774_lines_test.go`
  from a real b12774 log), `internal/engine` (the Linux asset, flattening with
  soname links, nothing escaping the folder).
- `tests/test-engine-pin.py`: every reader agrees on the Linux tarball.
- Updated for 24 models: `test-catalog-buckets.py`, `test-moe-offer.py`
  (GLM-4.7-Flash, and the new 12 GB and no-GPU picks; these run only where
  PowerShell is installed), `test-pin-hashes.py`, `test-catalog-tiers.mjs`,
  `test-informant.mjs` (the Informant now mentions OLDER MODELS).
