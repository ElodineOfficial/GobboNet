# 1.8.2 — the Fedora .rpm

## What was asked

After the Windows installer: "Greenlight. Rpm time!" The packages follow the
1.8.1 ones, built from the final ZIP, one at a time
(`CHANGELOG-1.8.2-windows-installer.md` has the request).

## The package

`gobbonet-1.8.2-1.go.nogit.20261204.fedora.x86_64.rpm`, 24 MB (112 MB
installed), SHA-256 `c3decf7c…`.

`gobbonet.spec` (but for its changelog entry), `build-rpm.sh` and
`check-rpm.sh` are 1.8.1's, and so 1.8.0's. The spec's 1.8.2-1 entry says that
CHECK FOR UPDATES finds new releases on GobboNet's GitHub and, for this
package, links the release page, to install the new package over it.
`FEDORA.md` names the 1.8.2 file in its `dnf install` line and b12774 as the
engine, and the upgrade it says was tested is from 1.8.1, where it said 1.7.9.

What it carries changed in four files and the engine: the program,
`models.ini` (the 1.8.2 catalogue), `wizard.html` (its model page, with the
older models under a closed group) and `FEDORA.md`; and llama.cpp b12774 in
place of b10456. b12774's libraries are `.so.1`, not `.so.0`; it adds
`llama-connect` and drops `llama-debug-template-parser` and
`llama-template-analysis`, so the engine folder has 63 entries, not 64. The
launcher and the setup page are 1.8.1's, byte for byte.

## How it was built

From the extracted final ZIP, with rpm 4.19.1 built from source (98b301e), as
1.8.0's and 1.8.1's were, so the header says rpm 4.19.1 for
`x86_64-vendor-linux` as theirs do. `SOURCE_DATE_EPOCH` is the start of the
day the programs are stamped with, 2026-12-04 00:00 UTC (the release is built
before it is committed, so there is no commit time to take), and the same
command gives the same file, byte for byte:

```sh
cd GobboNet/installer-fedora       # in the extracted ZIP, with rpm 4.19.1 first on PATH
mkdir -p vendor && cp /path/to/llama-b12774-bin-ubuntu-vulkan-x64.tar.gz vendor/
GOBBONET_BIN="$PWD/../linux-amd64/gobbonet" SKIP_ENGINE_FETCH=1 \
    SOURCE_DATE_EPOCH=1796342400 bash ./build-rpm.sh
```

**The same toolchain rebuilds the official 1.8.1 package byte for byte**
(`gobbonet-1.8.1-1.go.f212b3c.fedora.x86_64.rpm`, SHA-256 `5c184d5b…`), from
`git archive` of the 1.8.1 commit on main (`2461fde`), 1.8.1's program taken
from that package, the b10456 archive and `SOURCE_DATE_EPOCH=1794589088`.

After the AppImage round moved the OpenSSL pin (`CHANGELOG-1.8.2-openssl3.md`),
the package was built again from the new ZIP, and then from the final ZIP:
byte-identical both times. The .rpm carries no OpenSSL of its own, and the
final ZIP changed no file it carries.

## How it was checked

- **`check-rpm.sh`** passes.
- **Against the official 1.8.1, tag by tag** (84 header tags): what differs is
  the version, release, build time, sizes, digests, changelog, the versions in
  the provides, the file data, and one requirement more,
  `libc.so.6(GLIBC_2.9)(64bit)`, which b12774 asks for. The scriptlets and
  recommends are 1.8.1's. Outside the engine folder, the same 15 paths with the
  same modes, owners, flags and link targets; the four files above are the
  only ones whose content changed, each the ZIP's.
- **rpmlint** 2.5.0: 9 errors and 66 warnings, where 1.8.1 has 8 and 68. The
  error more is upstream's `llama-connect`, which is statically linked; the
  two warnings fewer are the unstripped tools b12774 dropped.
- **`test-in-fedora.sh`** on the fedora-cloud root filesystems of
  2026-11-29, upgrading from the official 1.8.1: Fedora 43 20/20, Fedora 44
  20/20, Fedora 45 21/21, Fedora 46 (Rawhide) 21/21. Python came from
  python-build-standalone (20260924: 3.14.7, and 3.15.0rc2 for Rawhide), and
  on 45 and 46 Fedora 44's OpenSSL 3.5.9 stood in for `openssl3-libs`. This
  machine's tar had saved each root's crypto-policies links, which point
  outside the archive, as plain files; they were made links again by hand
  (13 in each root) so that rpm could read its policy. The roots have since
  been deleted.
- **On Fedora 45, as an ordinary user, with headless Chromium:**
  - 1.8.1's first run (10 steps), then 1.8.2's with the same choices: 9 of the
    10 pages identical. The model page lists 18 models and a closed "Older
    models (6)" group (1.8.1 listed 16), and the launch page differs in 12
    anti-aliased corner pixels.
  - **An upgrade from 1.8.1 with dnf** went straight into the chat, with the
    same password and 1.8.1's conversation; a new chat was answered by the
    bundled engine (a 4,096-token test model); `config.toml` and the model
    unchanged, `rpm -V` clean.
  - `1.8.2-linux-packages.js` 9 of 9 and `1.8.2-version.js` 16 of 16 on a
    fresh 1.8.2 (engine b12774-171527522, the system's OpenSSL 3).
  - `gobbonet uninstall --yes`: the user's config and data gone, the models in
    the user's own folder kept, and it names `sudo dnf remove gobbonet`.
    `dnf remove`: the program, the command and the menu entry gone.

## Not done here

- **A Fedora desktop:** the package ran in root filesystems, not a booted
  Fedora, with the browser driven headless; SELinux was not enforcing.
- **A GPU:** the chats ran on the CPU, on a small test model.
