# 1.8.5: the update button switches the AppImage's engine right away

## What was wrong

Found in 1.8.2's round and left open in 1.8.4 (`CHANGELOG-1.8.4-appimage.md`,
"Found, and left for a later release"). After an update with the button,
RESTART NOW started the new program, but `config.toml` still named the engine
inside the old image's mount. The old launcher keeps that mount alive, so the
file was still there, nothing looked broken, and the new program ran the old
engine until GobboNet was closed and opened again. An AppImage user who
updated from 1.8.3 with the button got 1.8.4's program with 1.8.3's engine
(b12774 instead of b12977, so no Qwen 4) until a reopen.

## What changed

- **`internal/config/appimage_engine.go`:** new `AdoptAppImageEngine`. When
  GobboNet runs from an AppImage (`APPIMAGE` and `APPDIR` set, and this
  program inside `APPDIR`) and `server_exe` names a file inside another
  AppImage's mount (`.mount_…`, or `appimage_extracted_…` when the image was
  started without FUSE), it takes the file at the same place in its own image.
  The same place means a machine the launcher gave the CPU build
  (`llama-cpp-cpu/`) keeps the CPU build.
- **`cmd/gobbonet/main.go`:** the server runs that check before the old
  missing-file repair, prints what it changed, and saves the new path to
  `config.toml`, the same way the repair does. Running it first also means a
  plain reopen keeps the CPU build, where the old repair took the first engine
  it found.
- **`cmd/gobbonet/doctor.go`:** `gobbonet doctor` says when `server_exe` is
  the engine of an older AppImage, and which engine the next start will use.

## What it leaves alone

- An engine outside any AppImage mount: one the user built or installed
  themselves stays, whichever GobboNet is running.
- Every install that is not an AppImage, and a GobboNet that some other
  AppImage started.
- Remote mode (`server_exe` empty).
- A new image with no file at that place. It doesn't guess a different build,
  because that could hand a machine without Vulkan the Vulkan engine. The old
  engine runs, as before, and the missing-file repair takes over after a
  reopen.

## Checked

- `internal/config/appimage_engine_test.go`: 6 tests. RESTART NOW with both
  mounts present, the CPU build kept, a reopen with the old mount gone, the
  `appimage_extracted_` case, seven cases left alone, and the method end to end
  with real files and the runtime's environment.
- The real program in two stand-in mounts: `config.toml` naming the old
  mount's `llama-cpp-cpu/llama-server`, the program started from the new mount
  with `APPIMAGE` and `APPDIR` set. It printed the switch, saved the new path
  and started the new mount's `llama-cpp-cpu/llama-server`. With `APPIMAGE` and
  `APPDIR` unset, nothing changed. `gobbonet doctor` printed the note.
- `go test ./...`: all pass but the `internal/version` tag check, which waits
  for the 1.8.5 version strings. Node 94/94. Python 44, and
  `test-linux-onboarding.py` fails as before because it needs a built Linux
  tree. Windows and macOS builds compile.

## Not done here

- A real AppImage updated through the button. The AppImage is built with the
  installers at the end of 1.8.5, and that round should run the button update
  from 1.8.4 and read the engine build line in the engine log.
- This changes the program, so every installer is built again with it.
