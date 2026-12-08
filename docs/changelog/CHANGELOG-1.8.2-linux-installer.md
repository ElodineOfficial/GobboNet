# 1.8.2 — the Linux .deb

## What was asked

After the .rpm: "Green light is a go for the deb". As for the others, the
official 1.8.1 package is the guide, and 1.8.2's is built from the final ZIP
(`CHANGELOG-1.8.2-windows-installer.md` has the request).

## The package

`gobbonet_1.8.2+go.nogit.20261204-1_amd64.deb`, 24 MB (112 MB installed:
`Installed-Size` 115208, 105972 for 1.8.1), SHA-256 `5668c471…`.

Nothing in the packaging changed: `build-deb.sh`, `postinst`, `postrm`, the
menu entry and the icon are 1.8.1's. What the package carries changed in the
program, `models.ini`, `wizard.html` and `README.md`, and in the engine,
llama.cpp b12774 in place of b10456 (`installer-linux/README.md`, "1.8.2",
lists them). `gobbonet-launch` and `gobbonet-setup.py` are 1.8.1's, byte for
byte.

## Found while building it, and fixed

**`installer-linux/README.md`'s 1.8.0 section named the wrong engine.** The
engine bump to b12774 had rewritten it, so the section said 1.8.0 shipped
b12774 and built with its archive; 1.8.0 shipped b10456. Both are back to
b10456. The README carries a 1.8.2 section now: what changed, how the package
was built and checked.

## How it was built

From the extracted final ZIP, with Ubuntu 24.04's dpkg (1.22.6), by the
command in `installer-linux/README.md`. `SOURCE_DATE_EPOCH` is the start of the
day the programs are stamped with, 2026-12-04 00:00 UTC (the release is built
before it is committed, so there is no commit time to take). Two builds from
two extractions of the ZIP are byte-identical.

**The same way rebuilds the official 1.8.1 package byte for byte**
(`gobbonet_1.8.1+go.f212b3c-1_amd64.deb`, SHA-256 `bc798bc2…`), from `git
archive` of the 1.8.1 commit on main (`2461fde`), 1.8.1's program, the b10456
archive and `SOURCE_DATE_EPOCH=1794589088`.

After the AppImage round moved the OpenSSL pin (`CHANGELOG-1.8.2-openssl3.md`),
the package was built again from the new ZIP, and then from the final ZIP:
byte-identical both times. The .deb carries no OpenSSL of its own, and the
final ZIP changed no file it carries.

## How it was checked

- **Entry by entry against the official 1.8.1:** 88 entries become 87.
  Outside the engine folder, the same 24 entries in the same order, with the
  same types, modes, owners and link targets; the program, `models.ini`,
  `wizard.html` and `README.md` changed, each byte-for-byte the ZIP's. In the
  engine folder the libraries are `.so.1` where they were `.so.0`,
  `llama-connect` is new and `llama-debug-template-parser` and
  `llama-template-analysis` are gone; all 52 names the two share have the same
  mode and owner. `postinst` and `postrm` are identical, and `control`
  differs only in `Version` and `Installed-Size`.
- **lintian** 2.117.0ubuntu1.6: 76 findings where 1.8.1 has 77, and only the
  engine's tools differ: one for `llama-connect`
  (shared-library-lacks-prerequisites), none for the two unstripped tools
  b12774 dropped.
- **Installed with apt on Ubuntu 24.04** (a fresh debootstrap root; apt
  pulled in the Recommends, 281 packages) and used as an ordinary user, with
  headless Chromium:
  - the official 1.8.1 installed and set up (10 steps), and a chat answered;
  - **`apt upgrade` to 1.8.2** ("over (1.8.1…)"), `dpkg -V` clean: straight
    into the chat, with the same password and 1.8.1's conversation; a new chat
    answered; `config.toml` and the model unchanged;
    `1.8.2-linux-packages.js` 9 of 9;
  - **a fresh first run:** 9 of the 10 pages pixel-identical to 1.8.1's; the
    model page lists 18 models and a closed "Older models (6)" group; the
    launch page differs in 12 anti-aliased corner pixels. A chat answered;
    `1.8.2-version.js` 16 of 16 (engine b12774-171527522, the system's
    OpenSSL 3); `config.toml` 0600 in a 0700 folder, the data folder 0700;
    `README.md` and `copyright` in `/usr/share/doc/gobbonet`;
  - **`apt remove` and `apt purge`:** `/usr/lib/gobbonet`, `/usr/bin/gobbonet`,
    the menu entry and the icon gone; the user's 14 files unchanged.

## Not done here

- **A desktop session:** the package ran in a root filesystem, with the
  browser driven headless.
- **Other systems:** Ubuntu 24.04 only; Debian and older Ubuntu releases
  were not installed.
- **A GPU:** the chats ran on the CPU, on a small test model.
