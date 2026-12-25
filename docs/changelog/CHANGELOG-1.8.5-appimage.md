# 1.8.5 — the AppImage

## The package

`GobboNet-1.8.5go.nogit.20261222-1-x86_64.AppImage`, 42,404,344 bytes. The
SHA-256 is in the release notes beside the file.

Made by `build-appimage.sh`, unchanged, from the 1.8.5 `.deb`
(`CHANGELOG-1.8.5-linux-installer.md`), in the same extracted ZIP, with the
same `SOURCE_DATE_EPOCH=1797897600` and squashfs-tools 4.6.1. Two builds are
byte for byte the same. The same tools first rebuilt the official 1.8.3
AppImage byte for byte.

Against the official 1.8.3: the same runtime, byte for byte, and outside the
engine folder only the program, `gobbonet-launch`, `README.md` and the version
in `gobbonet.desktop` changed. The engine is b12977 (1.8.3 had b12774). Every
file is the `.deb`'s but for what an AppImage adds: `AppRun`, the menu entry,
the icon and `openssl3/`.

## How it was checked

Run by an ordinary user through FUSE, on Ubuntu 24.04, with the pages in
Chrome and a tiny test model:

- **The update button, from the official 1.8.3 AppImage,** by pressing CHECK
  FOR UPDATES, UPDATE NOW and RESTART NOW, with a stand-in release list on the
  machine. The file became the 1.8.5 AppImage, byte for byte, and **1.8.5 came
  back running its own engine**, from its own mount: the fix in
  `CHANGELOG-1.8.5-appimage-engine.md`, which had only been tested with
  stand-in mounts. The password held and the 1.8.3 chat carried on.
- **Stopping:** `restart` and `stop` through the AppImage file, Ctrl+C, closing
  the terminal, and `pkill`. No process and no mount left each time.
- **A first run** from a folder and file with spaces in their names, with Start
  at login on: the login entry quotes the path, and started that way GobboNet
  serves without opening a browser.
- **`gobbonet uninstall`,** with stand-in files where ComfyUI and Kokoro go:
  only the two models folders left, or nothing when models are deleted too. It
  names the AppImage file to delete.
- **On Fedora 45 itself** (Fedora's own container image of 2026-12-20), which
  has OpenSSL 4 only: the engine loaded `libssl.so.3` and `libcrypto.so.3` from
  the AppImage's `openssl3/` and answered a chat. **On Fedora 44** it used the
  system's 3.5.9. Those images have no `fusermount`, so there it ran with
  `--appimage-extract-and-run`.
- `--appimage-updateinformation` prints nothing.

## Not done here

- **A desktop session,** AppImage managers, and a graphics card.
- **GitHub's own release list:** a stand-in offered this file.
- **`--appimage-extract-and-run` leaves its copy in `/tmp`,** as before: the
  pinned runtime does not remove it.
