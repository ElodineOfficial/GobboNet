# 1.8.5 — uninstalling leaves nothing behind

Found while testing the 1.8.5 Windows installer. The uninstaller says "No
leftovers" and "GobboNet is gone, and so are your conversations".

## Before

`gobbonet uninstall`, which the Windows uninstaller runs, deletes the files on
a list of its own, and what newer releases write to the data folder was not on
it:

| Left behind | Since | What it is |
|---|---|---|
| `comfyui/` | 1.8.4 | GobboNet's ComfyUI, its models, and **every picture it drew**, in `base/output`, with the prompt written from the chat inside each file |
| `kokoro/` | 1.8.5 | Kokoro, about 440 MB |
| `mods/` | 1.7.9 | mods, extensions and which are on |
| `model-catalog-cache.json`, `mod-list-cache.json` | older | the last lists fetched |
| `.gobbonet-control.json` | 1.8.5 | only after GobboNet was killed |

## After

All of it goes, with no question, except **ComfyUI's models**, which are
models like the chat ones: the same question covers both, and `--yes` and
`--keep-models` keep both. With a models folder the user chose, whose question
is only about its `.gguf` files, ComfyUI's are asked about on their own.

**Only what GobboNet made.** `data_dir` can be any folder, and on Windows
`ComfyUI` and `comfyui` are the same one. So:

- the comfyui folder is touched only when files GobboNet writes show it made
  it, and never when it is a ComfyUI checkout (`main.py` or `.git` at the top)
  or ComfyUI's Windows download (`python_embeded`);
- a `kokoro` folder is touched only with GobboNet's own files in it, and in
  `mods` only folders with a `mod.json`;
- in each, only the names GobboNet makes are deleted, and the folder goes only
  if that empties it;
- a models folder linked in from elsewhere loses the link, not its contents.

**The Windows uninstaller** asks about models before it deletes anything, not
near the end: ComfyUI's are in the data folder, which only `gobbonet.exe` can
find, so it deletes them and needs the answer. It asks when either set is
there, says when ComfyUI's are included, and the closing message says where
kept ones are. Two new options serve it: `gobbonet uninstall
--list-picture-models` prints their folder and changes nothing, and
`--remove-picture-models` deletes them.

## Files

- `internal/comfy/uninstall.go`, `internal/tts/uninstall.go`,
  `internal/mods/uninstall.go` (new), each with tests.
- `cmd/gobbonet/uninstall.go`, `main.go` (help text).
- `installer-win/gobbonet.nsi`, `tests/test-windows-installer.py`.
- `internal/catalog/fetch.go`, `internal/mods/endorsed.go`: the two cache
  names are exported, so the list cannot drift from them.
- `docs/PURGE.md`, `AGENTS.md`, `README.md`, `scripts/PATCH-README.txt`.

## Not done here

- **Uninstalling a real ComfyUI or Kokoro:** the tests and the run under Wine
  use small stand-in files with the names setup makes.
- **A data folder used before `data_dir` was changed.** Uninstalling cleans
  the folder the config names, as it always has, not an earlier one.
- **What 1.8.4 left** after it was uninstalled: nothing of GobboNet's is there
  to remove it. PATCH-README.txt says where it is.
