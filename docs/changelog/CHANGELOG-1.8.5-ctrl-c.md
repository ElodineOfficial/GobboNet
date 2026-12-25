# 1.8.5 — Ctrl+C through the Linux launcher stops the chat model too

Found testing the 1.8.5 `.deb` with a real engine and a small model.

## Before

`gobbonet` in the packages and the ZIP, and the AppImage, start GobboNet
through `gobbonet-launch`. In a terminal, the launcher sends all output through
`tee`, to show it and keep it in `launch.log`. Ctrl+C goes to everything in the
terminal, `tee` included. GobboNet then began its clean stop by writing
"shutting down" into a pipe with nobody at the other end, and Go ends a program
for that (SIGPIPE). It was gone before it had stopped the chat model, which
runs in a process group of its own and kept the graphics card and its port.

- **Ctrl+C** left it running every time, in 1.8.5's tree and in the official
  1.8.3.
- **Closing the terminal** left it running some of the time: it depended on
  which of the two the signal reached first.
- `pkill`, `gobbonet stop`, and a start from the menu (no terminal, no `tee`)
  were not affected.

1.8.5's own work on stopping missed it because those tests ran the program, not
the launcher.

## After

Two changes, either of which stops the chat model from being left behind:

- **The program** asks for SIGPIPE, so a write nobody reads fails like any
  other instead of ending it (`outliveOutput` in
  `cmd/gobbonet/signals_unix.go`). It is not ignored outright, because an
  ignored signal is passed on to llama-server and the rest.
- **The launcher's `tee`** ignores those signals and leaves when the last
  writer does, so `launch.log` also keeps what was said while stopping.

Nothing changes on Windows, whose program is byte for byte the same.

## Tests

- `TestStoppingSurvivesOutputNobodyReads` (Go): ends with "signal: broken pipe"
  without the change.
- `tests/test-launcher-terminal.py` (new): both launchers in a real terminal,
  Ctrl+C and closing it; the shutdown lines reach `launch.log`. Fails for
  Ctrl+C without the change.
