# 1.8.5 — the Linux .deb

## The package

`gobbonet_1.8.5+go.nogit.20261222-1_amd64.deb`, 27 MB, `Installed-Size` about
119900 KB (115312 for 1.8.3; the themes are inside the program). The SHA-256
is in the release notes beside the file.

`build-deb.sh`, `postinst`, `postrm`, the menu entry, the icon,
`gobbonet-setup.py`, `wizard.html` and `models.ini` are unchanged. What the
package carries changed in the program, `gobbonet-launch`, the engine (b12977;
1.8.3 had b12774) and `README.md`, which has its "Upgrading" paragraph back:
1.8.3's package had one that never reached the repository, so 1.8.4's tree had
lost it.

## Fixed in this round

- **Ctrl+C left the chat model running:** `CHANGELOG-1.8.5-ctrl-c.md`.

## How it was built

From the ZIP `scripts/make-zip.sh` made with go1.27.5, extracted, on Ubuntu
24.04, by the command in `installer-linux/README.md`, with
`SOURCE_DATE_EPOCH=1797897600` (2026-12-22 00:00 UTC). Two builds are byte for
byte the same. The same tools first rebuilt the official 1.8.3 package byte
for byte, from the `v1.8.3` source, its own program and its own README.

## How it was checked

- **Entry by entry against the official 1.8.3:** the same 87 entries, five
  engine libraries a version on. Outside the engine folder the same order,
  modes, owners and links; only the program, the launcher and the README
  differ. The engine folder is the pinned archive's, file for file, plus
  `ENGINE.txt`. `postinst` and `postrm` are identical, and `control` differs in
  Version and Installed-Size. lintian: the same 74 findings.
- **Installed with apt on Ubuntu 24.04** (a fresh debootstrap root, with the
  Recommends) and used as an ordinary user, in Chrome, with a tiny test model:
  - **An upgrade over a running 1.8.3:** its password, chat, config and model
    unchanged, `dpkg -V` clean, the old program serving until it was closed, and
    the same chat then carried on by b12977.
  - **`gobbonet restart` after the package was replaced under a running
    1.8.5** starts the new program. `gobbonet stop` against 1.8.3 says that it
    has no such command and what to do.
  - **Stopping:** Ctrl+C three times, closing the terminal four times, `pkill`
    and `gobbonet stop`: nothing left running each time.
  - **First run:** `tests/test-linux-onboarding.py`, local and LAN, against the
    installed package.
  - **`gobbonet uninstall`,** with small stand-in files where ComfyUI and Kokoro
    go: with models kept only the two models folders are left, with them deleted
    nothing is. `apt remove` and `apt purge` leave the user's files alone and
    nothing of the package.

## Not done here

- **A graphics card:** the chats ran on the CPU, on a model of random weights.
- **A desktop session,** and Debian, Mint or Pop!_OS themselves.
- **A real ComfyUI or Kokoro.**
