# GobboNet for Mac

`bash ./build-mac.sh` makes `dist/GobboNet-<version>-mac.dmg`: one disk image
for Apple silicon and Intel, macOS 13.3 or later (what llama.cpp's Mac builds
need). It runs on Linux; the top of the script lists the tools.

**Not yet run on a Mac.** `test-on-a-mac.sh` is the test for one, and
`.github/workflows/mac-installer.yml` runs it on GitHub's.

## What is in it

| | |
|---|---|
| `setup/` | *Install GobboNet.app*: the Windows installer's seven pages, colours and wording, in a window of its own. `wizard.html` is the page, `install.go` what it does. |
| `app/` | GobboNet.app's own program: the Dock icon and menu. It runs `gobbonet setup` the first time, then `gobbonet launch`, and stops it when the app quits. *Uninstall GobboNet…* in its menu is `uninstall.go` and `uninstall.html`: the Windows uninstaller's pages, `gobbonet uninstall`, then the app itself. |
| `page/` | what those two windows share: the look (`look.css`), and the address only that window knows. |
| `cocoa/` | the little of AppKit and WebKit both need, called from Go through purego: no Xcode, no cgo. |
| `link/` | how the two halves of each program talk. The half with the window can fail without taking the other with it: setup then goes on in the browser, and GobboNet goes on serving. |
| `engine-mac.sha256` | llama.cpp's Mac builds, pinned. The same build as `../engine.sha256`, or the script refuses. |
| `art/` | the goblin as vector shapes, traced from `gobbonet.ico` (`trace.py`), and the disk image's window. |

GobboNet.app holds `gobbonet`, `models.ini` and the engine in
`Contents/Resources/gobbonet`. Settings and chats are where they are on Linux:
`~/.config/gobbonet` and `~/.local/share/gobbonet`.

## Signing

The signatures are ad-hoc: enough for Apple silicon to run it, not enough for
macOS to open a downloaded copy without asking. So the first time, System
Settings > Privacy & Security > Open Anyway; the disk image's window says so.
Only the Installer needs it: the GobboNet.app it writes was not downloaded.
With an Apple Developer ID, `SIGN_ARGS` signs for real.

## Trying it without a Mac

Everything but `cocoa/` runs on Linux. `go run ./setup` with
`GOBBONET_SETUP_PAYLOAD` pointing at a folder with `payload.json` and the two
archives prints the address of the page.

## What the server does differently on a Mac

Four files, compiled only for a Mac, so the other programs are not touched:

- `internal/autostart/autostart_darwin.go`: start at login is a LaunchAgent.
  *Open at Login* in the menu and the first-run page both use it.
- `internal/update/place_darwin.go`: the update button says to run the new
  disk image. It cannot replace the program inside a signed app.
- `internal/setup/wizard_mac.html` and `ram_darwin.go`: the model list goes by
  the Mac's one memory, and by how much of it the engine says the graphics may
  use. The page goes on to the chat by itself.

A change to `internal/setup/wizard.html` usually belongs in `wizard_mac.html`
too.
