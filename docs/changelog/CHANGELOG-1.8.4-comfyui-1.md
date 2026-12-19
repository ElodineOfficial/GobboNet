# ComfyUI, step 1: settings, workflow and TEST

Asked for on 12 December 2026: "A comfy UI optional integration. It should
be config under advanced options and allow for GobboNet to integrate comfy
UI just as easily as everything else."

This is the first of four steps. It sets ComfyUI up; making pictures from a
chat comes in step 2, the 🎨 button in step 3.

**CONFIG > Advanced > ComfyUI** has:

- **Use ComfyUI for pictures**, off by default.
- **ComfyUI address**, `http://127.0.0.1:8188` by default, ComfyUI's own.
  `127.0.0.1:8188`, the way ComfyUI prints it, works too.
- **Workflow**: the built-in one, or your own. Build it in ComfyUI, use
  *Workflow > Export (API)*, and upload that file with UPLOAD MY WORKFLOW.
  GobboNet finds the prompt box, the seed and the Save Image node by itself
  and lists what it found. To choose the prompt box, type `(Prompt)` into it
  or name the node "GobboNet prompt". A file saved from ComfyUI's editor
  instead of exported is refused, with how to export it. USE THE BUILT-IN ONE
  goes back.
- **Model for the built-in workflow**: TEST fills the list from ComfyUI. Left
  as "The first one ComfyUI has", that one is used, and TEST says which. The
  built-in workflow picks its size from the model's name: 1024 pixels for
  SDXL, Pony, Illustrious and Flux, 512 otherwise.
- **SAVE COMFYUI** saves for every device. With ComfyUI switched on, it tests
  straight away, so one press says whether pictures will work.
- **TEST** says what ComfyUI is (its version, graphics card and free memory,
  how many models), and whether the workflow can run: it names any custom
  node ComfyUI lacks and points to ComfyUI-Manager's Install Missing Custom
  Nodes, and names a checkpoint the workflow loads that ComfyUI doesn't have.
  When nothing answers, it asks whether ComfyUI is running.

**The GobboNet server talks to ComfyUI, not the page.** A phone gets
pictures the same way the PC does, and ComfyUI needs no CORS or `--listen`
setting when it runs on the same PC. Only the PC GobboNet runs on can change
the settings or the workflow; any signed-in device can see them and TEST what
is saved.

The settings are `comfyui_enabled`, `comfyui_url` and `comfyui_checkpoint` in
`config.toml` (and `GOBBONET_COMFYUI_ENABLED`, `GOBBONET_COMFYUI_URL`,
`GOBBONET_COMFYUI_CHECKPOINT`). Changing them in the config.toml editor takes
effect at once. Your workflow is kept as you exported it in
`<data_dir>/comfyui/workflow.json`. A bad setting is warned about at start-up
and read the safe way; it never stops GobboNet from starting. 1.8.3 only warns
about the new keys, so going back still works.

Credit: the approach follows JoeyHarz's "Comfy UI Image Gen" mod on
GobboNet's extras page: the "(Prompt)" marker, and pictures fetched from
ComfyUI's /history and /view (step 2). The code is new.

Files: internal/comfy (new: comfy.go, client.go, workflow.go, tests),
internal/server/comfy.go (new) and comfy_test.go, internal/server/server.go,
internal/server/configfile.go, internal/server/conformance_test.go,
internal/config/config.go, internal/config/file.go,
internal/config/comfy_test.go, chat.html, js/31-comfyui.js (new),
js/15-cards.js, css/13-components.css, tests/test-comfyui-panel.mjs (new),
tests/test-config-sections.mjs, docs/GO_SERVER.md.
