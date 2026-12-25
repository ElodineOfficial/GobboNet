# 1.8.5 — stopping cleanly, `gobbonet stop` and `gobbonet restart`

From a Linux tester's report on Discord: how do you restart GobboNet, does it
have to be killed, and it "really doesn't like SIGQUIT".

## Before

GobboNet runs the chat model (llama-server), ComfyUI, Kokoro and the
embedding server in process groups of their own, so that a model swap can stop
each one with everything it started. The other side of that: a signal aimed at
GobboNet, or at its terminal, never reaches them. Only GobboNet's own clean-up
stops them, and it ran on just two signals:

| How GobboNet ended | Before 1.8.5 |
|---|---|
| Ctrl+C (SIGINT) | clean: everything stopped |
| `kill`, `pkill`, logout, systemd (SIGTERM) | clean |
| Closing its terminal (SIGHUP) | GobboNet ended at once; the chat model, ComfyUI and Kokoro **kept running**, holding the graphics card and the port |
| `kill -QUIT` or Ctrl+\ (SIGQUIT) | Go printed every goroutine and exited the same way, leaving them running |
| `kill -9` | nothing can run; they kept running |

There was no command to stop or restart a GobboNet running in the background
or started from the menu: testers used `pidof gobbonet | xargs kill`.

The Linux launcher's own clean-up also gave GobboNet only 5 seconds before
`kill -9`, the same 5 seconds GobboNet gives the chat model before forcing it,
so a slow model could be left running that way too.

## After

- **Every usual signal stops it cleanly.** SIGINT, SIGTERM, SIGHUP and
  SIGQUIT all stop the chat model, ComfyUI, Kokoro and the embedding server,
  then GobboNet. A GobboNet started with `nohup` still ignores SIGHUP, as
  `nohup` asks (catching it would have undone that).
- **`gobbonet stop`** stops the running GobboNet the same way, from any
  terminal, and waits until it has. **`gobbonet restart`** restarts it in
  place, the way RESTART NOW does after an update: same process, so the
  terminal, the desktop launcher or a service manager goes on watching it.
  Both take `--config PATH` and `--wait SECONDS`. From the ZIP's folder:
  `./gobbonet stop`; the AppImage: `./GobboNet-*.AppImage stop`; a package:
  `gobbonet stop`.
- **RESTART in CONFIG > Basics** (Eli's yes, Dec 21) does the same restart
  from GobboNet's own page, on any system. It asks first (a reply being
  written stops, unsaved CONFIG changes are lost), then reloads the page once
  the restarted GobboNet answers: `/health-fileserver` now says when the
  program `started`, because a restart keeps the process id on Linux, and a
  401 also counts when the password is on. Like RESTART NOW and the other
  PC-only settings, only the PC GobboNet runs on can press it (POST /restart:
  same-origin, from this PC, signed in); another device sees why it is off.
- When GobboNet runs with no terminal, its start-up panel says how to stop and
  restart it with these commands (it said `pkill -x gobbonet`).
- The Linux launcher waits up to 30 seconds for GobboNet to stop before
  forcing it.

`kill -9` still cannot be caught; on Linux and macOS it can still leave the
children running (Windows' job object stops them). The supervisor's notes say
why GobboNet does not use Linux's parent-death signal for this.

### How stop and restart find GobboNet

A running GobboNet writes `.gobbonet-control.json` in its data folder: its
process id, its loopback address and a random token, readable only by its own
user (mode 0600), and removes it when it stops. The commands POST
`/control/stop` or `/control/restart` with the token in `X-GobboNet-Control`.
The server answers those only from this PC (loopback, no proxy headers),
without an `Origin` header (so not from a web page), and with the token
compared in constant time; anything else gets a plain 404, as if the route did
not exist. They work with the password on, because the token is the proof. A
control file left by a GobboNet that was killed is noticed (nothing answers at
its address) and removed, and the command says GobboNet is not running.

## Files

- `cmd/gobbonet/signals_unix.go`, `signals_windows.go` (new): which signals
  stop it.
- `cmd/gobbonet/control.go` (new): the control file and the two commands.
- `cmd/gobbonet/main.go`: the signals, the control file, restart in place,
  the commands and the help text.
- `cmd/gobbonet/ready.go`: the stop and restart lines on the start-up panel.
- `internal/server/control.go` (new), `server.go`: the two routes, POST
  /restart for CONFIG, and `started` in /health-fileserver.
- `chat.html`, `js/28-update.js`, `js/15-cards.js`: RESTART in Basics.
- `installer-linux/gobbonet-launch`: 30 seconds before forcing.
- `LINUX-START-HERE.md`, `TROUBLESHOOTING.md`, `README.md`,
  `scripts/PATCH-README.txt`.
- Tests: `internal/server/control_test.go`, `cmd/gobbonet/control_test.go`,
  `cmd/gobbonet/signals_unix_test.go`, `tests/test-restart-button.mjs` (new);
  `cmd/gobbonet/ready_test.go`, `tests/test-config-sections.mjs`.

## Checked

With the real program and a stand-in chat model that GobboNet starts and
supervises like llama-server, on Linux:

- Ctrl+C, SIGTERM, SIGHUP, SIGQUIT and `gobbonet stop`: GobboNet and the chat
  model both gone afterwards, and the control file removed.
- Closing a real terminal (a pty) under GobboNet: both gone. The 1.8.5 zip
  before this change left the chat model running in the same test, and after
  SIGHUP and SIGQUIT too.
- `gobbonet restart`: same process id, a new chat model, the old one gone,
  serving again, a new token.
- Started with `nohup`: SIGHUP leaves it running.
- Through the AppImage's own entry point (the AppImage's files with this
  program in them): `restart` and `stop` reach it, and closing its terminal
  leaves nothing running.
- The routes refuse a missing, wrong or short token, another device, a web
  page (Origin), a proxy and GET; each acts once, after answering.
- RESTART the way the page sends it, against the real program: the same
  process id, a new chat model, the old one gone, a later `started`; another
  website and another device are refused. The page's part (enabled only on
  this PC, asks first, reloads only once the new start answers) is tested on
  its own.
- Builds for Linux, Windows and macOS.

## Corrected later: Ctrl+C through the launcher

The table above says Ctrl+C was clean. That was so for the program by itself.
Through `gobbonet-launch`, which is how the packages, the AppImage and the ZIP
start it, Ctrl+C left the chat model running, before this change and after it.
See `CHANGELOG-1.8.5-ctrl-c.md`.

## Not checked

- A real llama-server on a real graphics card, ComfyUI or Kokoro: the
  stand-in model shows the clean-up runs, and they share it.
- A real mounted AppImage built with these changes (the test used the
  AppImage's own files and entry point), and Windows, where `stop` and
  `restart` should work the same but were only built, not run.
