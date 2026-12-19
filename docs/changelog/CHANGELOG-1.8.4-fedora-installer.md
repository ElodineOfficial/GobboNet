# 1.8.4 — the Fedora .rpm

## What was asked

After the Linux .deb: "Start the Fedora .rpm". As for 1.8.2, the package is
built from the release ZIP before anything is committed
(`CHANGELOG-1.8.4-windows-installer.md` has the request).

## The package

`gobbonet-1.8.4-1.go.nogit.20261213.fedora.x86_64.rpm`, about 26 MB (about
118 MB installed, as 1.8.3). The SHA-256 of the final build is in the release
notes beside the file, because this changelog is in the ZIP it is built from.

`build-rpm.sh`, `check-rpm.sh`, `test-in-fedora.sh` and `make-test-model.py`
are 1.8.3's, and `gobbonet.spec` is too but for its 1.8.4-1 changelog entry,
written in the version round. `FEDORA.md` names the 1.8.4 file in its
`dnf install` line, b12977 as the engine, and an upgrade from 1.8.3 as the one
tested (it said 1.8.1). What the package carries changed in the program,
`FEDORA.md` and the engine, llama.cpp b12977 in place of b12774: the same 65
entries in the engine folder, five libraries a version on (`libggml` and
`libggml-base` to `.1.2.0`, `libllama`, `libllama-common` and `libmtmd` to
`.1.1.1`), and one requirement more, `libc.so.6(GLIBC_2.3.2)(64bit)`, which
b12977 asks for and every Fedora's glibc provides. The launcher, the setup
page, the model list and the menu entry are 1.8.3's, byte for byte.

## How it was built

From the extracted ZIP, with rpm 4.19.1 built from source (98b301e), as for
1.8.0 to 1.8.2, so the header says rpm 4.19.1 for `x86_64-vendor-linux`, by
the command in `installer-fedora/README.md`. `SOURCE_DATE_EPOCH` is
2026-12-13 00:00 UTC, the day the programs are stamped with.

The official 1.8.3 package could not be fetched from the build machine, so the
baseline for every comparison is a 1.8.3 package built the same way, from
GitHub's v1.8.3 source (`030c0f6`), a 1.8.3 ZIP made with go1.27.4, and the
b12774 archive.

## How it was checked

- **`check-rpm.sh`** passes, for 1.8.4 and for the 1.8.3 baseline.
- **Against 1.8.3, tag by tag:** what differs is the version, the changelog,
  sizes, digests, file times inside the engine (the archive's own), the
  description's engine build, the versions in the provides (and
  `bundled(llama.cpp) = b12977`), and the one requirement above. The
  scriptlets and recommends are 1.8.3's. Outside the engine folder, the same 13
  paths with the same modes, owners, flags and link targets; only the program
  (the ZIP's) and `FEDORA.md` changed. The engine folder is the pinned
  archive's, file for file, plus `ENGINE.txt`.
- **rpmlint** 2.5.0 (Ubuntu's): 9 errors and 66 warnings, the same findings as
  1.8.3 but for the version in one changelog warning.
- **`test-in-fedora.sh`** on the fedora-cloud root filesystems of 2026-12-06,
  upgrading from 1.8.3, with the 4,096-token test model: Fedora 43 20/20,
  Fedora 44 20/20, Fedora 45 21/21, Fedora 46 (Rawhide) 21/21. Python came
  from python-build-standalone (20260924: 3.14.7, and 3.15.0rc2 for 45 and 46),
  and on 45 and 46 Fedora 44's OpenSSL 3.5.9 stood in for `openssl3-libs`. This
  machine's tar saved the roots' absolute links as files; they were made links
  again from the archive (273 or 274 in each root). The roots have since been
  deleted.
- **On Fedora 45, as an ordinary user:**
  - 1.8.3 installed with dnf, a password set, a chat answered by its b12774
    engine, a conversation saved.
  - **An upgrade to 1.8.4 with dnf:** `rpm -V` clean; the same password logs
    in (302) and a wrong one is refused (401); the conversation is still there;
    `config.toml` and the model unchanged; a new chat answered by
    b12977-1579b0254.
  - `1.8.4-linux-packages.js` 8 of 8 and `1.8.4-version.js` 14 of 14, run in
    jsdom against that server after logging in.
  - `gobbonet uninstall --yes`: the user's config and data gone, the model in
    the user's own folder kept, and it names `sudo dnf remove gobbonet`.
    `dnf remove`: the program, the command and the menu entry gone.

## Not done here

- **A Fedora desktop:** the package ran in root filesystems, not a booted
  Fedora; SELinux was not enforcing.
- **The first-run pages in a real browser:** `test-linux-onboarding.py` ran
  them in every root; 1.8.4 changed neither `wizard.html` nor
  `gobbonet-setup.py`, so the page-by-page screenshots 1.8.2 took were not
  repeated.
- **A GPU:** the chats ran on the CPU, on a small test model.
- **Signing:** as before, the package is unsigned (`README.md`, Signing).
