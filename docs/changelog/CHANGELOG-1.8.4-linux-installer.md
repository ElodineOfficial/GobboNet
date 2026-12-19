# 1.8.4 — the Linux .deb

## What was asked

After the Windows installer: "Start the Linux .deb". As for 1.8.2, the package
is built from the release ZIP before anything is committed
(`CHANGELOG-1.8.4-windows-installer.md` has the request).

## The package

`gobbonet_1.8.4+go.nogit.20261213-1_amd64.deb`, about 26 MB (`Installed-Size`
about 115000 KB; 115308 for 1.8.3). The SHA-256 of the final build is in the
release notes beside the file, because this changelog is in the ZIP it is
built from.

Nothing in the packaging changed: `postinst`, `postrm`, the menu entry and the
icon are 1.8.3's. What the package carries changed in the program, the engine
(llama.cpp b12977 in place of b12774) and `README.md`, which has a 1.8.4
section. `gobbonet-launch`, `gobbonet-setup.py`, `wizard.html` and
`models.ini` are 1.8.3's, byte for byte.

## Fixed in this round

- **`build-deb.sh`'s fallback engine** was still b12774. It is only used when
  `engine.sha256` is missing, so no release package was affected; it is b12977
  now, and the comment on library versions names b12977's.
- **`tests/test-openssl3.py` expected engine build 10456,** 1.8.1's, two engine
  moves ago. It only runs that check when an engine and the OpenSSL bundle are
  in the tree, so it went unseen. It reads the build from `engine.sha256` now:
  25 of 25.

## How it was built

From the extracted ZIP, with Ubuntu 24.04's dpkg (1.22.6), by the command in
`installer-linux/README.md`. `SOURCE_DATE_EPOCH` is 2026-12-13 00:00 UTC, the
day the programs are stamped with.

The official 1.8.3 package could not be fetched from the build machine, so the
baseline for every comparison is a 1.8.3 package built the same way, from
GitHub's v1.8.3 source (`030c0f6`), a 1.8.3 ZIP made with go1.27.4, and the
b12774 archive checked against 1.8.3's pin.

## How it was checked

- **Entry by entry against the 1.8.3 baseline:** 87 entries in both.
  Outside the engine folder, the same entries in the same order, with the same
  types, modes, owners and link targets; the program differs, byte-for-byte
  the ZIP's. In the engine folder, five libraries move on a version
  (`libggml` and `libggml-base` to `.1.2.0`; `libllama`, `libllama-common` and
  `libmtmd` to `.1.1.1`), with their links; every file is the pinned
  archive's, and `ENGINE.txt` names b12977 and its hash. `postinst` and
  `postrm` are identical, and `control` differs only in `Version` and
  `Installed-Size`.
- **lintian** 2.117.0ubuntu1.6: the same 74 findings as the 1.8.3 baseline,
  ten of them under the libraries' new names.
- **Installed with apt on Ubuntu 24.04** (a fresh minbase debootstrap root;
  apt pulled in the Recommends, 281 packages) and used as an ordinary user:
  - the 1.8.3 baseline installed; the first-run test
    (`tests/test-linux-onboarding.py`, local and LAN) against it; a password
    set, a tiny test model in place, a chat answered by b12774, and a chat
    saved to the server;
  - **`apt upgrade` to 1.8.4** ("over (1.8.3…)"), `dpkg -V` clean: the same
    password signs in and a wrong one is refused; the saved chat is there,
    unchanged; `config.toml` and the model unchanged; a chat answered by
    b12977; `1.8.4-linux-packages.js` 8 of 8 and `1.8.4-version.js` 14 of 14
    on the installed copy;
  - the first-run test again against 1.8.4, both passes, then `dpkg -V` clean;
  - **`apt remove` and `apt purge`:** `/usr/lib/gobbonet`, `/usr/bin/gobbonet`,
    the menu entry and the icon gone; the user's files unchanged;
  - **a fresh install** of 1.8.4 afterwards, `dpkg -V` clean, and a chat.
- **The final build** (with this changelog and the README's 1.8.4 section in
  the ZIP) was compared with the checked one: it differs only in `README.md`
  and, with it, `Installed-Size` (4 KB more). Its program is byte-for-byte the
  checked one's, and a build from a second extraction of the final ZIP is
  byte-identical to it. Installed with apt over the checked build: `dpkg -V`
  clean, and a chat.

## Not done here

- **A desktop session:** the package ran in a root filesystem, driven from the
  command line; the setup pages were not looked at in a browser. They are
  1.8.3's files, byte for byte.
- **Other systems:** Ubuntu 24.04 only.
- **A GPU:** the chats ran on the CPU, on a tiny random-weight model.
- **Comparison with the official 1.8.3 package,** as above.
