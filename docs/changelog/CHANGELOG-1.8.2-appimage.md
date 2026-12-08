# 1.8.2 — the AppImage

## What was asked

After the `.deb`: "Lets go! Appimage!" As for the others, the official 1.8.1
AppImage is the guide, and 1.8.2's is built from the final ZIP
(`CHANGELOG-1.8.2-windows-installer.md` has the request).

## The package

`GobboNet-1.8.2go.nogit.20261204-1-x86_64.AppImage`, 39,287,288 bytes,
SHA-256 `b2ff42d4…`: the name GitHub will list it by, with no `+`.

Made the way 1.8.1's was: `build-appimage.sh` unpacks the 1.8.2 `.deb` into an
AppDir, makes `/usr/bin/gobbonet` relative, adds `AppRun`, the menu entry, the
icon and OpenSSL 3 for systems without it, and joins a squashfs of it to the
pinned type 2 runtime (`20251108`, the same 944,632 bytes as 1.8.1's). What
changed:

| File | Why |
|---|---|
| `usr/lib/gobbonet/gobbonet` | the 1.8.2 program, byte for byte the ZIP's |
| `usr/lib/gobbonet/models.ini` | the 1.8.2 catalogue |
| `usr/lib/gobbonet/wizard.html` | the model page, with the older models under a closed group |
| `usr/lib/gobbonet/llama-cpp/` | llama.cpp b12774, as in the `.deb` |
| `usr/lib/gobbonet/openssl3/` | `libssl.so.3`, `libcrypto.so.3` and `SOURCE.txt` from Ubuntu's 3.0.2-0ubuntu1.31 (`CHANGELOG-1.8.2-openssl3.md`) |
| `usr/share/doc/gobbonet/README.md` | `installer-linux/README.md`, with its 1.8.2 section |
| `gobbonet.desktop` | `X-AppImage-Version` names 1.8.2 |

Every file under `usr/` is the 1.8.2 `.deb`'s, byte for byte, but for
`openssl3/`, which the `.deb` does not carry.

## Found while building it, and fixed

**`build-appimage.sh` checked the `.deb`'s link on disk.** The `.deb`'s
`/usr/bin/gobbonet` is a link to `/usr/lib/gobbonet/gobbonet-launch`, an
absolute path. The script unpacked the `.deb` and refused to go on unless the
unpacked `usr/bin/gobbonet` was that link. On the build machine, `tar` will not
write a link pointing outside the folder it unpacks into, and leaves a plain
file holding the target instead, so the build stopped there. The script now
reads the link in the `.deb`'s own listing (`dpkg-deb -c`, or `tar -tv`
without dpkg), then makes the AppImage's link relative as before. Where `tar`
writes the link, the result is the same; given 1.8.1's `.deb`, 1.8.1's OpenSSL
package and its `SOURCE_DATE_EPOCH`, the fixed script rebuilds the official
1.8.1 AppImage byte for byte (`d2e1c470…`).

**`tests/test-appimage.py`'s full build had not followed 1.8.1.** 1.8.1 added
`openssl3/` to the AppImage, which `build-appimage.sh` fetches with
`scripts/fetch-openssl3.sh` and the pins in `engine.sha256`. The test builds
the AppImage in a scratch copy of what the script reads, and that copy had
neither the fetch script nor the pins nor the licence; the build failed, and
5 of the 12 tests with it. Those tests run only when `GOBBONET_TEST_DEB` names
a `.deb`, so nothing had run them since. The scratch copy now has all three
(and the pinned package, when the tree has it cached, so the build does not
download it again), and the test of the AppImage's files expects `openssl3/`
beside the `.deb`'s files: the five files it should hold, the two libraries
matching their pins, the licence and `SOURCE.txt`. 12 of 12 pass with the full
build.

## How it was built

After the `.deb`, in the same extracted final ZIP, with the same
`SOURCE_DATE_EPOCH`:

```sh
cd GobboNet/installer-linux
cp /path/to/runtime-x86_64 vendor/appimage-runtime-20251108-x86_64   # or let the script fetch it
SKIP_RUNTIME_FETCH=1 SOURCE_DATE_EPOCH=1796342400 \
    bash ./build-appimage.sh dist/gobbonet_1.8.2+go.nogit.20261204-1_amd64.deb
```

The OpenSSL package is fetched and checked against its pin, or taken from
`vendor/` when it is there. A second build is byte-identical, and so is a
build from the final ZIP, which changed no file the AppImage carries.

## How it was checked

- **Entry by entry against the official 1.8.1,** read in place with
  `unsquashfs`: the same runtime, byte for byte; 98 entries become 97, the
  engine's one fewer, as in the `.deb`. Outside the engine folder, the same 34
  entries in the same order, with the same types, modes, owners and link
  targets. Of the 17 files there, 9 are 1.8.1's byte for byte and 8 are the
  table's. Every date is 2026-12-04 00:00 UTC. The `.deb`'s 62 files are in
  the image byte for byte, and `openssl3/`'s libraries match the pins.
- **`tests/test-appimage.py`** with `GOBBONET_TEST_DEB` and
  `GOBBONET_TEST_APPIMAGE_RUNTIME` set: 12 of 12.
- **Run by an ordinary user through FUSE**, in an Ubuntu 24.04 root filesystem
  with what the `.deb` depends on and recommends, and `fuse3`, with headless
  Chromium:
  - **From 1.8.1:** the official 1.8.1 AppImage set up (10 steps) and a chat
    answered. Closed, then the 1.8.2 AppImage, a separate file, went straight
    into the chat: the same password, 1.8.1's conversation, a new chat
    answered. `config.toml` differed only in the engine path, which 1.8.1 had
    saved as its own mount (gone) and 1.8.2 healed to its own. The model
    unchanged. `1.8.2-appimage.js` 10 of 10, `1.8.2-version.js` 16 of 16.
  - **The update button** (`docs/UPDATES.md`): a stand-in release list on the
    machine itself (`update_releases_url`) offered a 1.8.3 test AppImage,
    built the same way from a 1.8.3 test build of this tree. CHECK FOR UPDATES
    offered it; UPDATE NOW asked first, naming the AppImage file; RESTART NOW
    came back on 1.8.3 in the same process, asked to sign in again (sessions
    live in memory, as the question says) and showed the 1.8.3 page. The file,
    under its own name, was the 1.8.3 AppImage byte for byte, with nothing
    left beside it. Closed with `pkill -x gobbonet`, as the banner says, both
    images unmounted. Start at login, turned on beforehand with
    `autostart --enable`, then started the updated file with no browser.
  - **A fresh first run** from a folder with a space in its name, with Start
    at login on: 24 models, the six older ones in a closed group; the login
    entry quotes the AppImage's path and adds `--no-browser`; `config.toml`
    0600; a chat answered; after closing, the login entry started GobboNet
    with no browser, and the chat was there.
  - **`gobbonet uninstall`** from the AppImage, with no terminal: the
    conversations, the login entry, the config and the stored password gone;
    the user's model kept; the last lines name the AppImage file to delete.
    Nothing of GobboNet's was left in the home folder.
  - **Without FUSE:** run plainly, the runtime says it cannot mount;
    `--appimage-extract-and-run version` prints 1.8.2's version, and
    `--appimage-updateinformation` prints nothing.
  - **With no OpenSSL 3 on the system** (curl removed and `libssl3t64` forced
    out, as on Fedora 45 without `openssl3-libs`): a fresh first run, in which
    the launcher said the system has no OpenSSL 3 and `engine-choice` said
    `openssl=bundled`. The engine mapped `libssl.so.3` and `libcrypto.so.3`
    from the image's `openssl3/` and answered a chat, and `1.8.2-appimage.js`
    said "bundled", 10 of 10.
- **`tests/test-linux-onboarding.py`** with the AppImage as its entry: local
  and LAN pass.

## Found, and left for the maintainer's call

- **After an update, the old engine runs until GobboNet is closed.** RESTART
  NOW restarts the program from the new AppImage, but the launcher that
  started it keeps the old image mounted, and `config.toml` names the engine
  in that mount, so the updated program uses the old image's engine. The next
  start heals the path to the new image's engine. So it has been since 1.8.0;
  it matters only when a release changes the engine.
- **`--appimage-extract-and-run` leaves its copy in `/tmp`**
  (`appimage_extracted_<hash>`, the whole image unpacked). The pinned runtime
  removes nothing afterwards, traced; 1.8.1's AppImage, with the same runtime,
  does the same.

## Not done here

- **A desktop session:** the AppImage ran in a root filesystem, with the
  browser driven headless.
- **Fedora:** the case with no OpenSSL 3 was an Ubuntu root with OpenSSL 3
  forced out, not Fedora 45 itself.
- **GitHub's own release list:** a stand-in listed the test build.
- **A GPU:** the chats ran on the CPU, on a small test model.
