# 1.8.5 — the Windows installer

## What was asked

The maintainer said yes to the 1.8.5 installers, one at a time. This is the
Windows round. An earlier 1.8.5 installer was built on December 14 from a tree
that went on changing (the ▾ menu on messages, the themes, picture presets,
stop and restart); this one replaces it, built from the finished 1.8.5 ZIP.
Its programs are stamped `1.8.5-go-nogit.20261222`.

## The installer

`installer-win/gobbonet.nsi` is 1.8.4's with the version moved by the version
bump (`CHANGELOG-1.8.5-version-bump.md`): `APPVER` 1.8.5, and with it
`OutFile` `GobboNetSetup-1_8_5.exe` and `VIProductVersion` 1.8.5.0, and one
change to the uninstaller: it asks about downloaded models first, and its
question covers ComfyUI's (`CHANGELOG-1.8.5-uninstall.md`). The install side,
the pages and the art did not change.

The payload is the 1.8.5 ZIP's: 73 files, 1.8.4's 69 and four new page
scripts (`js/33-input-menu.js`, `js/34-voice.js`, `js/35-browse-cards.js`,
`js/36-msg-menu.js`). The themes, and Kokoro's own files (`speak.py`, the
hash-locked `requirements.txt`), are inside the program, so the file list
needs nothing more for them. The engine is still b12977.

`GobboNetSetup-1_8_5.exe`: 8,012,490 bytes, SHA-256
`4d42d7606c6df93001a9d8a86e120c02b15e5a3f451612e299a61c97eca7b648`.

**It is 3 MB bigger than 1.8.3's** (5,029,020 bytes). That is the program,
19.5 MB against 13.8 MB, and most of that is the seven themes (4.5 MB, of
which Steal Your Heart's pictures are 3.7 MB and hardly compress).

## How it was built

NSIS 3.12, the large-strings build (`NSIS_MAX_STRLEN=8192`; `makensis
-HDRINFO` says 32792-byte sections), from the `v312` tag (e3f6040), with
Ubuntu 24.04's `gcc-mingw-w64-i686` (13.2.0-6ubuntu1+26.1) and SCons 4.5.2,
by the command in `installer-win/README.md`, then staged with
`stage-payload.sh` from the ZIP `scripts/make-zip.sh` made with go1.27.5. The stub has the link time of the official installers and
the three plugins are the files in the official 1.8.3 installer, so the
installer's own engine is the one 1.8.0 to 1.8.3 shipped. The art and icon
carry the file times recorded in 1.8.3's.

The toolchain first rebuilt the official `GobboNetSetup-1_8_3.exe` byte for
byte, from the `v1.8.3` script and that installer's own payload. A second
build of 1.8.5 from the same staging is byte-identical to the first.

## How it was checked

The baseline is the official 1.8.3, from GitHub.

- **Payload:** unpacked with 7-Zip, 80 entries against 1.8.3's 73, the seven
  page scripts of 1.8.4 and 1.8.5 (`js/30` to `js/36`) being the only
  additions. All 73 files and the icon are byte for byte the ZIP's. Every
  section of the stub but its resources (the version) is 1.8.3's.
- **Under Wine 9.0,** page by page beside 1.8.3: the pages differ in the
  version, and in "Space required", 21.2 MB (15.5 MB for 1.8.3).
  - **A fresh install:** the 73 files, `gobbonet.ico`, `uninstall.exe` and
    `.gobbonet-port` 9066; the six shortcuts read the same as 1.8.3's; the
    uninstall entry says 1.8.5, `EstimatedSize` 0x55cc.
  - **An upgrade over a running 1.8.3,** with a password, a saved chat and a
    model: setup stopped 1.8.3 by itself, and the config, chat and model were
    unchanged. 1.8.5 then took the same password, and the chat, written in
    1.8.3's own page, was in the sidebar and opened in the same browser and in
    a new one. The page loaded its 36 scripts and 21 stylesheets without an
    error, and each of the seven themes installed.
  - **`gobbonet restart` and `gobbonet stop`,** which had only been built for
    Windows: restart came back serving, stop closed the port and removed
    `.gobbonet-control.json`, and stop with nothing running said so.
  - **An uninstall after that upgrade,** with all seven themes installed and
    small stand-in files where ComfyUI and Kokoro go. Models kept: only the two
    models folders are left, and the closing message names both. Models
    deleted: nothing is left at all. With picture models and no chat models,
    it still asks. With `data_dir` a folder holding the user's own ComfyUI,
    every file of that one is still there after Yes.

## Not done here

- **Run on Windows.** Wine draws the pages without the Windows visual style
  and has no PowerShell, SmartScreen or Defender, so setting a password in the
  installer was not checked. The installer is not code-signed, as before, so
  SmartScreen will ask.
- **Setting up Kokoro or ComfyUI on Windows,** or a chat answered by a model.
- **UPDATE NOW** from an older version, and **Launch GobboNet** on the finish
  page, whose first run downloads the engine.
