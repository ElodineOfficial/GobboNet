# 1.8.5 — ComfyUI presets

## Before

CONFIG > Advanced > ComfyUI offered the built-in workflow (one model, 25
steps) or a workflow you exported from ComfyUI and uploaded. Anything faster
or better meant finding a workflow, its models and the folders they go in,
by hand.

## After

The Workflow box is a list: the built-in workflow, four ready-made presets,
and your own upload when you have one. Each preset is optional, and nothing
is downloaded until you pick it and press SAVE.

| Preset | What it is | Graphics memory | Downloads |
|---|---|---|---|
| Fast SDXL (4 steps) | SDXL base with ByteDance's SDXL-Lightning 4-step LoRA, 1024 × 1024 | about 8 GB | 376 MB on top of the SDXL starter (6.8 GB without it) |
| Fast SD 1.5 (LCM) | SD 1.5 with the LCM LoRA, 512 × 512 in 6 steps | any card, or the CPU | 128 MB on top of the SD 1.5 starter (4.1 GB without it) |
| FLUX.2 klein 4B | Black Forest Labs' small FLUX.2 (fp8), 1024 × 1024 in 4 steps | about 8 GB | 11.6 GB |
| Z-Image Turbo | Tongyi's Z-Image Turbo (bf16), 1024 × 1024 in 8 steps | about 12 GB | 19.3 GB, or 11.8 GB when FLUX.2 klein is already there (they share the Qwen3 text encoder) |

Sizes are as CONFIG shows them (1 GB = 1024 MB). Every file is pinned by
size and SHA-256 and checked after download; a file that does not match is
deleted. All of them are Apache 2.0 or CreativeML OpenRAIL++-M, and the
hint under the list links each licence.

- **GobboNet's own ComfyUI**: choosing a preset and pressing SAVE downloads
  what it still lacks into ComfyUI's models folders, one file after another,
  resuming a partial download. A bar shows the file and how far; STOP
  DOWNLOADING stops it, and SAVE carries on. The list says how much each
  preset still needs, or "downloaded". It checks the free space first.
- **Your own ComfyUI**: GobboNet never downloads into it. The hint lists
  each file, its models folder and where to get it; TEST names any that
  ComfyUI does not have yet.
- The hint says whether your card has enough graphics memory, read from the
  card GobboNet found at setup.
- **MORE WORKFLOWS** opens ComfyUI's template library,
  <https://docs.comfy.org/interface/features/template>, where each workflow
  names the models it needs. Export one with Workflow > Export (API) and
  upload it.
- Your upload is kept while a preset or the built-in workflow is chosen, so
  you can come back to it from the list. USE THE BUILT-IN ONE became REMOVE
  MY WORKFLOW, which deletes the file; a preset chosen meanwhile stays.
- The model list shows only for the built-in workflow; a preset brings its
  own model.
- Only the PC GobboNet runs on can choose or download; a phone sees the
  list read-only.

The presets use only ComfyUI's own nodes (checked against ComfyUI 0.48.2's
source), so nothing extra needs installing. Their node layout follows
ComfyUI's official templates for FLUX.2 klein and Z-Image Turbo.

## Files

- `internal/comfy/presets.go` (new): the four presets, their pinned files,
  the choice (`workflow-choice.txt` in the data folder) and the download.
- `internal/comfy/comfy.go`, `workflow.go`, `picture.go`, `client.go`: the
  chosen preset is the workflow pictures use; a preset still missing files
  says so instead of failing in ComfyUI; TEST lists missing files.
- `internal/server/comfy.go`: `/comfy/status` lists the presets, the choice,
  the download and the MORE WORKFLOWS address; `POST /comfy/preset`
  chooses (and downloads), `DELETE` stops. Same PC-only and same-site
  checks as every ComfyUI change. `comfysetup.go`: setup and REMOVE wait
  while a preset downloads.
- `chat.html`, `css/13-components.css`, `js/31-comfyui.js`: the list, its
  hint, the file list, the bar, STOP DOWNLOADING and MORE WORKFLOWS; CONFIG's
  SAVE sends the choice after the settings.
- The Informant (`default-characters.json`), the ComfyUI tip and
  PATCH-README.
- Tests: `internal/comfy/presets_test.go`, `internal/server/comfy_test.go`
  (`TestComfyPresetChoice`), `tests/test-comfyui-panel.mjs` (part E),
  `tests/test-config-sections.mjs`, `tests/test-pictures.mjs`.

## How it was checked

- Each file's size and SHA-256 were read twice from Hugging Face's own
  listing; the FLUX.2 VAE is the Apache copy from Comfy-Org/flux2-klein-4B.
- Go tests: every preset is a whole workflow that GobboNet's own summary
  understands (prompt, seed, output, size), uses only core nodes, loads
  only files it downloads, each through its folder's loader; a download
  fetches only what is missing, refuses a file that is not the pin, never
  touches your own ComfyUI, and the server refuses a phone or another site.
- The panel test drives the list in both modes, SAVE's order, the bar,
  STOP, the end of a download, a phone, and an address that is not https.
- `comfy-presets` part of `1.8.5-check.js` ran in a scripted page against
  the built program.

Not checked here: the real downloads (several GB each) and pictures from a
real ComfyUI and graphics card.
