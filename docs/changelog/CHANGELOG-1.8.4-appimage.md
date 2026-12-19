# 1.8.4 — the AppImage

## What was asked

After the Fedora .rpm: "Start the AppImage". As for 1.8.2, it is built from
the final ZIP's `.deb` (`CHANGELOG-1.8.4-windows-installer.md` has the
request).

## The package

`GobboNet-1.8.4go.nogit.20261213-1-x86_64.AppImage`, 39,901,688 bytes. The
SHA-256 of the final build is in the release notes beside the file, because
this changelog is in the ZIP it is built from.

Made the way 1.8.2's and 1.8.3's were: `build-appimage.sh` (1.8.3's, unchanged)
unpacks the 1.8.4 `.deb` into an AppDir, makes `/usr/bin/gobbonet` relative,
adds `AppRun`, the menu entry, the icon and OpenSSL 3 for systems without it,
and joins a zstd squashfs of it to the pinned type 2 runtime (`20251108`, the
same 944,632 bytes). What changed from 1.8.3:

| File | Why |
|---|---|
| `usr/lib/gobbonet/gobbonet` | the 1.8.4 program, byte for byte the ZIP's |
| `usr/lib/gobbonet/llama-cpp/` | llama.cpp b12977, as in the `.deb` |
| `usr/share/doc/gobbonet/README.md` | `installer-linux/README.md`, with its 1.8.4 section |
| `gobbonet.desktop` | `X-AppImage-Version` names 1.8.4 |

`openssl3/` is 1.8.3's (Ubuntu's 3.0.2-0ubuntu1.31, matching the pins in
`engine.sha256`). Every file under `usr/` is the 1.8.4 `.deb`'s, byte for byte,
but for `openssl3/`, which the `.deb` does not carry.

## How it was built

After the `.deb`, in the same extracted ZIP, with the same
`SOURCE_DATE_EPOCH` (2026-12-13 00:00 UTC) and squashfs-tools 4.6.1:

```sh
cd GobboNet/installer-linux
cp /path/to/libssl3_3.0.2-0ubuntu1.31_amd64.deb vendor/     # or let the script fetch it
SOURCE_DATE_EPOCH=1797120000 \
    bash ./build-appimage.sh dist/gobbonet_1.8.4+go.nogit.20261213-1_amd64.deb
```

The runtime was fetched and checked against its pin. A second build is
byte-identical, and so is a build from the final ZIP, which changed no file the
AppImage carries.

The official 1.8.3 AppImage could not be fetched from the build machine, so the
baseline is a 1.8.3 AppImage built the same way from the 1.8.3 `.deb` of
`CHANGELOG-1.8.4-linux-installer.md` (GitHub's v1.8.3 source, `030c0f6`).

## How it was checked

- **Entry by entry against 1.8.3,** read in place with `unsquashfs`: the same
  runtime, byte for byte; the same 97 entries in the same order, with the same
  types, modes, owners and link targets outside the engine folder, whose 63
  entries are the `.deb`'s. Of the 17 files outside the engine, the four in the
  table changed. Every date is 2026-12-13 00:00 UTC. The `.deb`'s files are in
  the image byte for byte, and `openssl3/`'s libraries match the pins.
- **`tests/test-appimage.py`** with `GOBBONET_TEST_DEB` and
  `GOBBONET_TEST_APPIMAGE_RUNTIME` set: 12 of 12.
- **`tests/test-linux-onboarding.py`** with the AppImage as its entry: local
  and LAN pass.
- **Run by an ordinary user through FUSE**, in an Ubuntu 24.04 root filesystem
  with what the `.deb` depends on and recommends, and `fuse3`; the setup pages
  and the chat driven over HTTP, as a browser would:
  - **From 1.8.3:** the 1.8.3 AppImage set up (folder, password, port, local
    engine) and a chat answered by b12774; a conversation saved. Closed, then
    the 1.8.4 AppImage, a separate file, went straight to the chat: the same
    password (a wrong one refused), the conversation still there, a chat
    answered by b12977-1579b0254. `config.toml` differed only in the engine
    path, healed to the new image's; the model unchanged.
  - **The update button** (`docs/UPDATES.md`), from a 1.8.3 AppImage, with a
    stand-in release list on the machine itself offering the 1.8.4 AppImage:
    CHECK FOR UPDATES offered 1.8.4 for this AppImage; UPDATE NOW downloaded
    it and replaced the file under its own name, byte for byte the 1.8.4
    AppImage; RESTART NOW came back as 1.8.4, asked to sign in again, and kept
    the conversation. Nothing was left beside the file. **The engine was still
    b12774** until GobboNet was closed and opened again (below).
  - **A fresh first run** from a folder with a space in its name, with Start at
    login on: the login entry quotes the AppImage's path and adds
    `--no-browser`; `config.toml` 0600; a chat answered. Started again as the
    login entry starts it, it opened no browser, and the chat was there.
  - `1.8.4-appimage.js` 11 of 11 and `1.8.4-version.js` 14 of 14, in jsdom
    against that server after logging in. Right after the update button,
    before reopening, `1.8.4-appimage.js` fails its engine line, as it should.
  - **`gobbonet uninstall --yes`** from the AppImage: the conversations, the
    login entry, the config and the stored password gone; the user's model
    kept; the last lines name the AppImage file to delete.
  - **Without FUSE:** run plainly, the runtime says it cannot mount;
    `--appimage-extract-and-run version` prints 1.8.4's version, and
    `--appimage-updateinformation` prints nothing.
  - **With no OpenSSL 3 on the system** (curl removed and `libssl3t64` forced
    out): a fresh first run, in which the launcher said the system has no
    OpenSSL 3 and `engine-choice` said `openssl=bundled`. The engine mapped
    `libssl.so.3` and `libcrypto.so.3` from the image's `openssl3/` and
    answered a chat, and `1.8.4-appimage.js` said so.

## Found, and left for a later release

- **After an update with the button, the old engine runs until GobboNet is
  closed** (found in 1.8.2's round, `CHANGELOG-1.8.2-appimage.md`). RESTART NOW
  starts the new program, but `config.toml` still names the engine inside the
  old image's mount, which the launcher keeps mounted, so the 1.8.4 program
  runs b12774. The next start heals the path to b12977. 1.8.4 is the first
  release since then that changes the engine, so an AppImage user who updates
  from 1.8.3 with the button gets b12977 (and Qwen 4) only after closing and
  reopening GobboNet. The fix would be in the program, so every installer would
  be built again with it. The maintainer chose to ship 1.8.4 as it is and to
  take this up in a later release.
- **`--appimage-extract-and-run` leaves its copy in `/tmp`**, as in 1.8.2: the
  pinned runtime removes nothing afterwards.

## Not done here

- **A desktop session or a real browser:** the AppImage ran in a root
  filesystem, and the setup pages and the chat were driven over HTTP.
- **Fedora:** the case with no OpenSSL 3 was an Ubuntu root with OpenSSL 3
  forced out, not Fedora 45 itself.
- **GitHub's own release list:** a stand-in listed the test build.
- **A GPU:** the chats ran on the CPU, on a small test model.
