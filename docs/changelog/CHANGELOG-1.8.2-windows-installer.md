# 1.8.2 — the Windows installer

## What was asked

The maintainer: "It's package time. You know how this goes! Pull the latest
installer[s], base the updated ones off of them, work OS by OS, get the
greenlight for one at a time. Exe, rpm, deb, appimage." And, on how a release
is made: "patch > installers one by one > send final zip > i upload to git".
So the installers are built from the final ZIP before anything is committed,
and its programs are stamped `1.8.2-go-nogit.20261204` (`make-zip.sh` stamps
the date when there is no commit to name).

## The installer

`installer-win/gobbonet.nsi` is 1.8.1's with the version moved by the version
bump (`CHANGELOG-1.8.2-version-bump.md`): `APPVER` 1.8.2, and with it `OutFile`
`GobboNetSetup-1_8_2.exe` and `VIProductVersion` 1.8.2.0. Nothing else in the
script, the pages or the art changed; the header keeps `v1.8`, which covers the
1.8.x line.

The payload is the 1.8.2 ZIP's: the same 67 files as 1.8.1's, 31 of them
changed. They are the program, the page (`chat.html`, 18 scripts, 3
stylesheets), `launch.bat` and `models.ini` (the 1.8.2 models), the two
scripts that recommend and identify models, `engine.sha256` (b12774 and the
OpenSSL pin), the Gobbonet Informant in `default-characters.json`,
`SECURITY.md` and `TROUBLESHOOTING.md`.

**Built twice.** The first build (`aaa555c7…`) was checked as below and
greenlit. Then the AppImage round moved the OpenSSL pin
(`CHANGELOG-1.8.2-openssl3.md`), which changed `engine.sha256`, one of the
installer's files. The installer was built again from the new ZIP:
`a7c240bd…`, 4,981,624 bytes. It differs from the first build only in that file
and the uninstaller's data offset, which moves with it. That second build is
the release.

## How it was built

NSIS 3.12, the large-strings build, from the `v312` tag (e3f6040), with Ubuntu
24.04's `gcc-mingw-w64-i686` (13.2.0-6ubuntu1+26.1) and SCons 4.5.2, by the
command in `installer-win/README.md`. The stub and the three plugins were given
the link times the official 1.8.1 installer's carry, so they are the very
files 1.8.1 shipped. Staged with `stage-payload.sh` from the extracted ZIP as
it stood at the end of the AppImage round (4 December 2026).

**The same toolchain rebuilds the official 1.8.1 exactly:**
`GobboNetSetup-1_8_1-f212b3c.exe` (SHA-256 `411d5c5f…`), compiled from the
1.8.1 script (the 1.8.1 commit on main, `2461fde`) with that installer's own
payload, came out byte-identical. A second build of 1.8.2 from the same ZIP is
byte-identical to the first.

**The final ZIP** adds the installers' changelogs and notes, none of which the
installer carries, and its programs were compiled again, byte-identical. So
the one thing it changes for the installer is the time recorded for
`gobbonet.exe`: built from the final ZIP with that time set back, the
installer is `a7c240bd…` byte for byte.

## How it was checked

- **Payload:** the 67 files, unpacked from the built installer with 7-Zip,
  are byte-for-byte the ZIP's (`PURGE.md` from `docs/PURGE.md`, `models.ini`
  from `catalog/models.ini`, the icon from `installer-win/art`). The file list,
  73 entries with `$PLUGINSDIR`, is 1.8.1's; the plugins and the art are
  1.8.1's byte for byte.
- **Compiled script against the official 1.8.1,** with the decoder from the
  1.8.0 round: the installer's 1,229 instructions line up with 1.8.1's 1,229
  and differ in the title, a no-op that names it, `DisplayVersion` and the
  uninstaller's data offset. The uninstaller's 466 are 1.8.1's. The string
  tables differ in the title and the branding line, and the stub in 4 bytes of
  its version resource.
- **Under Wine 9.0,** beside the official 1.8.1, page by page:
  - Welcome: only the title's version.
  - Destination: the branding line, and "Space required" 15.4 MB (14.6 MB for
    1.8.1), with the space free.
  - Access Password, Network Port and One Thing Before You Start: only the
    branding line. Finish: identical.
  - The uninstaller: identical but the confirm page's branding line.
  - **A fresh install:** the 67 files byte-for-byte the ZIP's,
    `.gobbonet-port` 9066, the six shortcuts with 1.8.1's targets, arguments
    and flags (GobboNet LAN Setup runs as administrator), and the uninstall
    entry with `DisplayVersion` 1.8.2 and `EstimatedSize` 0x3e68 (0x3b57
    before).
  - **An upgrade over the installed 1.8.1,** password skipped: the model, the
    engine and the stored password kept, a `fileserver.ps1` left in the folder
    deleted, every file as a fresh install's, the uninstaller 1.8.2's.
  - **An uninstall after an update:** only the models it was told to keep are
    left; the data folder, the shortcuts and the registry key are gone.
  - **On the installed copy:** `1.8.2-windows-setup.js` 11 of 11,
    `1.8.2-version.js` 16 of 16, `1.8.2-updates.js` 12 of 12. UPDATE NOW, from
    1.8.2 to a 1.8.3 test build offered by a stand-in release list, then
    RESTART NOW: it came back as 1.8.3 and removed the program it replaced
    when it started.
- **The second build:** its payload byte-for-byte the new ZIP's; under Wine,
  every page pixel-identical to the first build's but for the space free on
  the disk; a fresh install whose 67 files are the ZIP's.

## Not done here

- **Run on Windows.** Wine draws the pages without the Windows visual style
  and has no PowerShell (so the password store and `stop-gobbonet.bat`'s
  PowerShell half did not run), SmartScreen or Defender. The installer is not
  code-signed, as before, so SmartScreen will ask.
- **The update button against GitHub's own release list:** a stand-in listed
  the test build (the build machine cannot reach api.github.com).
- **Launch GobboNet** on the finish page, and the shortcuts, were read, not
  started: their first run downloads the engine.
