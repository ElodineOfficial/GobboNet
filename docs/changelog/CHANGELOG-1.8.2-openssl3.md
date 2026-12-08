# 1.8.2 — OpenSSL 3 moves to Ubuntu's 3.0.2-0ubuntu1.31

## What was happening

1.8.1 put OpenSSL 3 in the AppImage and the ZIPs, for systems without it
(`CHANGELOG-1.8.1-openssl3.md`), from Ubuntu 22.04's
`libssl3_3.0.2-0ubuntu1.30_amd64.deb`, pinned in `engine.sha256`. Building the
1.8.2 AppImage, `scripts/fetch-openssl3.sh` could not get that package:
archive.ubuntu.com answered 404. Ubuntu deletes a build from its pool once a
newer one replaces it, and .31, a security update, had replaced .30 on
26 November 2026. Only a copy cached before then would still build; a fresh
checkout could not make the AppImage or refresh `linux-amd64/openssl3` at all.

The maintainer chose to move the pin to .31.

## The change

**`engine.sha256`** names `libssl3_3.0.2-0ubuntu1.31_amd64.deb`, its address
in Ubuntu's pool, its SHA-256 (`b8ace115…`) and those of the two libraries in
it, `libssl.so.3` (`c0ff4ac5…`) and `libcrypto.so.3` (`338c34b4…`). A comment
above them says why the pin moved, when it was checked, and that a 404 means
the pin has to move again (or `OPENSSL3_DEB_URL` name a mirror).

**`linux-amd64/openssl3/`**, refreshed with `scripts/fetch-openssl3.sh`: the two
libraries and `SOURCE.txt` are .31's. `LICENSE.txt` (Apache 2.0) and
`COPYRIGHT` are unchanged.

**What .31 is.** The same OpenSSL 3.0.2 with Ubuntu's patches, plus four
denial-of-service fixes, by the package's own changelog (26 November 2026,
jammy-security): CVE-2026-107493 (`PEM_X509_INFO_read_bio_ex()` with a
caller's stack), CVE-2026-107496 (an invalid group order in key generation),
CVE-2026-121482 (CPU use in the CRL distribution point check) and
CVE-2026-84786 (a DANE "2 1 0" null dereference). The libraries need glibc
2.34 at most, as .30's did: the AppImage's floor.

**How it was checked.** `InRelease` for jammy-updates and jammy-security,
verified with `gpgv` against `ubuntu-archive-keyring.gpg` (good signature,
Ubuntu Archive Automatic Signing Key (2018)); each lists the `Packages.xz` it
was read with by its hash; both `Packages.xz` give libssl3
3.0.2-0ubuntu1.31 with SHA-256 `b8ace115…`, which the download matches.
Checked on 4 December 2026, and again on 6 December 2026. The library hashes
are the unpacked package's; `fetch-openssl3.sh` checks all three on every
fetch.

## Where it lands

- **The ZIPs** (`linux-amd64/openssl3/`) and **the AppImage**
  (`usr/lib/gobbonet/openssl3/`). The launcher uses them only when the system's
  loader finds no OpenSSL 3 of its own, as in 1.8.1.
- **The Windows installer.** Windows uses none of this, but `engine.sha256` is
  one of the installer's files (`launch.bat` checks the engine download
  against it), so `GobboNetSetup-1_8_2.exe` was built again. It differs from
  the first 1.8.2 build only in that file and the uninstaller's data offset
  that moves with it (`CHANGELOG-1.8.2-windows-installer.md`).
- **The `.deb` and `.rpm`** carry no OpenSSL: they use the system's, which
  their dependencies install. Built again from the ZIP with the new pin, each
  is byte-identical to the build before it.

## Tests

`test-openssl3.py`, `test-engine-pin.py`, `test-file-layout.py`,
`test-zip-engine.py`, `test-windows-staging.py`, `test-gpu-choice.mjs` and the
Go tests of `internal/engine` and `cmd/gobbonet` pass with the new pin.
`test-appimage.py`'s full build checks that the AppImage's libraries are the
pinned ones (`CHANGELOG-1.8.2-appimage.md`). In use: on a system with no
OpenSSL 3 at all, the 1.8.2 AppImage's engine loaded .31 from the image and
answered a chat.
