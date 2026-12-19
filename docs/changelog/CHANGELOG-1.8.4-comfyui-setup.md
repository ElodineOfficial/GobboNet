# ComfyUI: GobboNet sets it up and runs it

Asked for on 13 December 2026: "The whole point of GobboNet is that is just
WORKS! … We want it to go ahead and handle the download, setup, everything
from the config menu so we aren't confusing users with that."

This replaces "install ComfyUI yourself" from step 1. **CONFIG > Advanced >
ComfyUI** now offers two choices:

- **GobboNet sets it up and runs it (recommended)**, the default.
- **I already run ComfyUI myself**: step 1's address field, for people who do.

**SET UP COMFYUI** shows what it will set up before anything is downloaded:
ComfyUI's version, the graphics card it found, the PyTorch build for it
(NVIDIA CUDA, AMD ROCm, Intel Arc, Apple Metal, or the CPU), a starter model
and its licence, and how much it will download, how much space it needs and
how much is free. The starter model is chosen for the card (SDXL with 8 GB of
graphics memory or more, SD 1.5 below), and can be changed or left out.

Pressed, it asks once with the size, then shows a progress bar step by step
while GobboNet downloads uv, ComfyUI, Python, PyTorch, ComfyUI's packages and
ComfyUI-Manager, and the model, all into its own data folder. Chatting goes on
meanwhile. CANCEL stops it, and pressing SET UP COMFYUI again carries on where
it stopped. At the end ComfyUI is started once to check it, and pictures are
ready.

Once set up, the box says what is installed and what it draws on, and has
START, STOP, OPEN COMFYUI (on this PC), SET UP AGAIN (keeps models and
pictures) and REMOVE (keeps models and pictures unless you choose to delete
them too).

GobboNet starts ComfyUI only when it is needed (TEST, START, and from step 2,
a picture), and stops it after 10 minutes without a picture
(`comfyui_idle_minutes`) and when the chat model stands down, so it does not
hold the graphics card's memory for nothing. It does not start again with the
chat model; the next picture starts it.

Everything downloaded is pinned, as the llama.cpp engine is: uv by SHA-256,
ComfyUI v0.48.2 by a fingerprint of every one of its 1,387 files, the starter
models by SHA-256. A mismatch deletes the download and says so. Nothing is
installed outside `<data_dir>/comfyui/`, and no Python already on the PC is
used or changed.

New settings: `comfyui_mode` (`gobbonet` or `own`), `comfyui_torch` (`auto`,
or a build to force) and `comfyui_idle_minutes` in `config.toml`, and
`GOBBONET_COMFYUI_MODE` and `GOBBONET_COMFYUI_TORCH`. 1.8.3 only warns about
them.

Not yet: GobboNet installing a custom workflow's missing nodes by itself.
ComfyUI-Manager is installed and on, so they can be added from OPEN COMFYUI,
and TEST names them.

Files: internal/comfy (new: setup.go, pins.go, fetch.go, gpu.go,
exec_windows.go, exec_other.go, setup_test.go, fetch_test.go; comfy.go),
internal/supervisor/comfy.go and comfy_test.go (new),
internal/server/comfysetup.go and comfysetup_test.go (new),
internal/server/comfy.go, server.go, embed.go, comfy_test.go,
internal/config/config.go, file.go, chat.html, js/31-comfyui.js,
tests/test-comfyui-panel.mjs, tests/test-config-sections.mjs,
docs/GO_SERVER.md.
