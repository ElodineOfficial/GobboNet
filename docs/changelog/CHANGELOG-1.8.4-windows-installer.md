# 1.8.4 — the Windows installer

## What was asked

The maintainer: "Installers. One at a time. You send them in this chat
alongside the zip! You need to rely on the builds from 1.8.1 or 1.8.2 so you
know how they're done. Windows vs Linux looks AND behaves a bit different so
its an important thing to nail down." So this is the Windows round, done the
way `CHANGELOG-1.8.2-windows-installer.md` describes, and the installer is
built from the release ZIP before anything is committed. Its programs are
stamped `1.8.4-go-nogit.20261213`.

## The installer

`installer-win/gobbonet.nsi` is 1.8.3's with the version moved by the version
bump (`CHANGELOG-1.8.4-version-bump.md`): `APPVER` 1.8.4, and with it
`OutFile` `GobboNetSetup-1_8_4.exe` and `VIProductVersion` 1.8.4.0. Nothing
else in the script, the pages or the art changed; the header keeps `v1.8`.

The payload is the 1.8.4 ZIP's: 69 files, 1.8.3's 66 and three new page
scripts (`js/30-inspire.js`, `js/31-comfyui.js`, `js/32-pictures.js`). 38 of
the 66 changed: the program, `chat.html`, 21 scripts, 10 stylesheets,
`launch.bat`, `identify-model.ps1`, `engine.sha256` (b12977),
`default-characters.json` (the 1.8.4 Informant) and `TROUBLESHOOTING.md`.

`GobboNetSetup-1_8_4.exe`: 5,288,186 bytes, SHA-256
`461b450c26fd643b8fe156439b2b114b24e1fa380ab48be64a21f780463e64f5`.

## How it was built

NSIS 3.12, the large-strings build (`NSIS_MAX_STRLEN=8192`), from the `v312`
tag (e3f6040), with Ubuntu 24.04's `gcc-mingw-w64-i686`
(13.2.0-6ubuntu1+26.1) and SCons 4.5.2, by the command in
`installer-win/README.md`. The ZIP was made with `scripts/make-zip.sh` and
go1.27.4 from a tree with no git (`git archive` of the 1.8.4 commit, plus the
pinned engine and OpenSSL that `make-zip.sh` packs), then extracted and staged
with `stage-payload.sh`. A second build from the same staging is byte-identical
to the first.

**Unlike 1.8.2,** the official previous installer could not be fetched from
the build machine (GitHub's release files were out of reach), so:

- the stub and plugins were **not** given the official 1.8.3 installer's link
  times, and the build was not compared with it byte for byte;
- the baseline for every comparison below is a 1.8.3 installer built here by
  the same toolchain from GitHub's own v1.8.3 source (030c0f6) and a 1.8.3 ZIP
  made the same way.

## How it was checked

- **Payload:** the 69 files, unpacked from the built installer with 7-Zip,
  are byte-for-byte the ZIP's (`PURGE.md` from `docs/PURGE.md`, `models.ini`
  from `catalog/models.ini`, the icon from `installer-win/art`). The file
  list, 76 entries with `$PLUGINSDIR`, is the 1.8.3 baseline's plus the three
  scripts; the plugins, the stop script and the art are byte for byte the
  same.
- **Under Wine 9.0,** beside the 1.8.3 baseline, page by page:
  - Welcome: only the title's version.
  - Destination: the branding line, and "Space required" 16.4 MB (15.5 MB
    for 1.8.3).
  - Access Password, Network Port and One Thing Before You Start: only the
    branding line. Finish: identical.
  - **A fresh install:** the 69 files byte-for-byte the ZIP's, plus
    `gobbonet.ico`, `uninstall.exe` and `.gobbonet-port` 9066; the six
    shortcuts with the baseline's targets, arguments and flags (GobboNet LAN
    Setup runs as administrator); the uninstall entry with `DisplayVersion`
    1.8.4 and `EstimatedSize` 0x424d (0x3ee8 before).
  - **An upgrade over the installed 1.8.3,** password skipped, with a chat
    state file and a model planted first: both kept, every program file as a
    fresh install's, the uninstall entry 1.8.4.
  - **An uninstall after that upgrade,** keeping models: only the models
    folder is left; the chat state, the shortcuts and the registry key are
    gone, and the closing message says so.
  - **On the installed copy,** served under Wine: `gobbonet.exe version` reads
    `1.8.4-go-nogit.20261213 (go1.27.4 windows/amd64)`;
    `1.8.4-windows-setup.js` 8 of 8 (5 failures against the 1.8.3 install, as
    it should); `1.8.4-version.js` 13 of 13, with the engine line left as INFO
    because no model was loaded.

## Not done here

- **Run on Windows.** Wine draws the pages without the Windows visual style
  (the finish page's LAN line overlaps the text above it there, in 1.8.3's
  build too) and has no PowerShell, SmartScreen or Defender. The installer is
  not code-signed, as before, so SmartScreen will ask.
- **Comparison with the official 1.8.3 installer** and its link times, as
  above.
- **UPDATE NOW** from 1.8.3, and **Launch GobboNet** on the finish page: their
  first run downloads the engine, which the build machine was not allowed to
  do.
