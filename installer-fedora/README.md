# Fedora packaging

The RPM counterpart to `installer-linux/`. If you already know that directory,
this one holds few surprises — it stages the same tree, from the same sources,
and the differences below are the ones RPM and Fedora force.

```sh
bash ../scripts/build-release.sh     # produces the linux/amd64 binary (or use the
                             # release binary already at ../linux-amd64/gobbonet)
bash ./build-rpm.sh          # fetch + verify the engine, stage, build, check
sudo dnf install ./dist/gobbonet-*.rpm
```

Needs `rpm-build`, `rpm`/`rpm2cpio`, `cpio`, `file` and `curl` (Fedora:
`sudo dnf install rpm-build cpio file curl`; Debian/Ubuntu: `sudo apt install
rpm rpm2cpio cpio file curl`). The package comes out the same on either: every
macro whose default differs between hosts is pinned in the spec.

## What the builder checks

`build-rpm.sh` compiles nothing, and checks everything it is handed:

- **the engine** against `engine.sha256` — the same pin, read the same way, as
  `build-deb.sh`. A cached archive in `vendor/` is re-verified on every build.
  Then the same three guards the deb applies: an ELF `llama-server`, a real
  engine library beside it, and `libggml-vulkan.so` present.
- **the binary** against `VERSION`: `gobbonet version` has to say this release.
  The package's Release field is taken from that same string (`1.go.<build id>`),
  so the package names the build inside it — not today's date, not whatever
  commit the checkout has moved on to.
- **the staged tree** against `payload.manifest`, via `scripts/verify-payload.sh`,
  exactly as the deb does. See that file for why both builds share one list.
- **the finished package** against `check-rpm.sh`. A package that fails is
  removed from `dist/`.

`check-rpm.sh` also runs on its own, against any GobboNet `.rpm`:

```sh
bash ./check-rpm.sh dist/gobbonet-*.rpm
```

It holds the package to what every earlier Fedora build got wrong: requirements
generated as sonames (no hand-written library packages, no Vulkan, nothing the
package carries itself), no shared libraries offered to the system,
`/usr/bin/gobbonet` reaching the guided launcher, the wizard and desktop entry
rewritten for Fedora, unversioned doc directories, no `web/`, public file modes,
the engine really in it, the binary matching Version and Release, and — inside a
source tree — the launcher, wizard and catalogue byte-identical to the ones the
deb ships.

## What is different from the .deb, and why

**Dependencies are generated, not written.** rpm reads the bundled engine's ELF
files and requires exactly what they need, down to the symbol version:
`libssl.so.3()(64bit)`, `libc.so.6(GLIBC_2.34)(64bit)`,
`libstdc++.so.6(GLIBCXX_3.4.30)(64bit)` and so on. Only two things are filtered
out: `libvulkan.so.1` (optional — ggml drops the Vulkan backend and runs on the
CPU backends beside it) and the engine's own `libggml*`/`libllama*`/`libmtmd*`,
which live in the private directory and are found through its `$ORIGIN`
RUNPATH. `python3`, `bash`, `coreutils`, `grep`, `xdg-utils` and
`hicolor-icon-theme` are stated by hand, because nothing in an ELF file says so.

This replaced hand-written library packages (`openssl-libs >= 3.0`, `glibc >=
2.34`, ...) in 1.7.6, and Fedora 45 is why. It moved to OpenSSL 4, whose
libraries are `libssl.so.4` and `libcrypto.so.4`. `openssl-libs` 4.0 still
satisfied `>= 3.0`, so dnf installed a package whose engine then failed with
`error while loading shared libraries: libssl.so.3`. Fedora 45 does ship OpenSSL
3 as the compat package `openssl3-libs`, but dnf only installs it for a package
that asks for `libssl.so.3` by name — which this one now does. If a later Fedora
drops `openssl3-libs`, dnf refuses to install GobboNet and names the missing
library, instead of installing an engine that cannot start. Tested, see below.

**`/usr/lib64`, not `/usr/lib`.** Fedora puts architecture-specific content in
`%{_libdir}`, which is `/usr/lib64` on x86_64. It is also where 1.7.3-3 put it,
and it has to stay there: existing users' configs name
`/usr/lib64/gobbonet/llama-cpp/llama-server` as their engine.
`gobbonet-launch` finds its own directory
(`PREFIX="$(dirname "$(readlink -f "$0")")"`), so it is shipped byte-identical
to the deb's. What names Debian specifics is rewritten during `%install` and
then grepped to confirm the rewrite landed: `Exec=` in `gobbonet.desktop`, and
two lines of the setup wizard — the program-files path, and the firewall
command, which is `firewall-cmd` on Fedora, not `ufw`. A silent miss produces a
package that installs cleanly and then misleads, which is why each is checked
rather than trusted.

**`/usr/bin/gobbonet` runs the launcher**, as on Debian, not the Go binary —
linking the binary skips first-run setup and the browser. It is a relative
link, so it resolves the same in a chroot, an image build or an ostree
deployment.

**Build-host independence.** Pinned in the spec, because each default differs
between Fedora and other hosts: unversioned doc directories
(`_docdir_fmt %%{NAME}` — elsewhere FEDORA.md landed in
`/usr/share/doc/gobbonet-1.7.6/`), no build-id links (`_build_id_links none`;
there are no debuginfo packages to pair with, and Fedora treats an ELF file
without a build-id as fatal while making them), and a zstd payload
(`_binary_payload w19.zstdio`; gzip -9, the default elsewhere, is 35 MB instead
of 20 MB).

**Scriptlet arguments are counts, not words.** dpkg passes `configure`,
`remove`, `purge`. RPM passes a number: in `%post` it is 1 on first install and
2+ on upgrade; in `%preun` and `%postun` it is the number of copies *left*, so
0 is a real removal and 1 is the removal half of an upgrade.

That matters. The removal notice must print on `$1 = 0` only. Printing it on
every upgrade would be the same class of mistake as PKG-1 on the Debian side,
where the notice appeared twice on a purge and the second copy told the user to
reinstall in order to delete files — at the exact moment they had asked for
everything to be gone.

**A root-run server's `web/` is cleaned up.** The server writes its built-in
page beside the binary whenever that directory is writable, which for a
packaged install means only when someone ran GobboNet as root (`sudo
gobbonet`). Nothing owns those files, so they would outlive the package. `%post`
and `%preun` remove `%{_libdir}/gobbonet/web` — only when it carries the
server's own `.gobbonet-ui` stamp.

**Bundled libraries are filtered out of the metadata.**
`__provides_exclude_from` covers the whole private directory, so the package
never advertises `libggml-base.so()(64bit)` and the rest system-wide, where an
unrelated package could satisfy a dependency against a copy of llama.cpp that
disappears when GobboNet is removed. `Provides: bundled(llama.cpp) = b12977` is
declared so a security response can find the bundled copy.

**No stripping, no debuginfo.** `%global __os_install_post %{nil}` and
`%global debug_package %{nil}`. The Go binary carries build metadata that
`gobbonet version` and `debug/buildinfo` read; the llama.cpp `.so` files are
upstream's and are not ours to modify.

**License** is `AGPL-3.0-or-later AND Apache-2.0 AND BSD-3-Clause AND MIT`:
GobboNet, plus what is compiled into or shipped beside it (llama.cpp is MIT and
its licence is installed as `LICENSE.llama-cpp`; the Go modules are listed in
the spec).

**`Release`, not `Version`, carries the build id**, as `<revision>.go.<build
id>`, with anything illegal in a Release field turned into dots. `RPM_REVISION`
(default 1) counts packaging-only rebuilds of one release, like `DEB_REVISION`.
The suffix comes from `DIST=`, defaulting to `.fedora` as 1.7.3-3 shipped:
nothing in the package is built against one Fedora release, so one package
serves all current ones. Set `DIST=.fc45` to tag a specific release.

## Signing

Fedora 45 switched on rpm's signature enforcement (`%_pkgverify_level all`):
`rpm -i` refuses an unsigned package there. `dnf install ./gobbonet-*.rpm` does
not — dnf skips OpenPGP checks for a file named on its command line and says so
— so the unsigned package installs on every current Fedora, and that is the
documented way in.

To sign anyway:

```sh
RPM_SIGN_KEY=<gpg key id> bash ./build-rpm.sh
```

Users then import the public key once (`sudo rpm --import gobbonet.asc`), after
which `rpm -i` works on Fedora 45 too. Tested with a throwaway key: refused as
NOKEY before the import, installed after it.

## Engine

Same pinned build as the deb — `b12977`, verified against `engine.sha256`,
which stays the single source for that build and its hashes. Three ways to
supply it:

```sh
bash ./build-rpm.sh                              # download (cached in vendor/)
SKIP_ENGINE_FETCH=1 bash ./build-rpm.sh          # never download; the archive
                                                 # must already be in vendor/
REUSE_DEB=../installer-linux/dist/gobbonet_*.deb bash ./build-rpm.sh
```

The archive in `vendor/` is hash-checked on every build either way. (Before
1.7.6, `SKIP_ENGINE_FETCH=1` used an extracted `vendor/llama-cpp/` as-is and
checked nothing.) `REUSE_DEB` lifts the engine out of a `.deb` you already
built, and refuses one whose `ENGINE.txt` names a different build.

Both packages write `llama-cpp/ENGINE.txt` into the install, so "which engine
are you on?" has an answer on a user's disk.

## Testing without Fedora hardware

```sh
pip install gguf numpy && python3 ./make-test-model.py test-model.gguf   # < 1 MB
sudo bash ./test-in-fedora.sh --root f45 --rpm dist/gobbonet-*.rpm \
     --python cpython-3.15.*-x86_64-unknown-linux-gnu-install_only*.tar.gz \
     --openssl3-from <a dir with Fedora 44's libssl.so.3* and libcrypto.so.3*> \
     --upgrade-from gobbonet-1.7.3-3.go.nogit.20260908.fedora.x86_64.rpm \
     --model test-model.gguf
```

It runs inside throwaway copies of an official Fedora root filesystem (the
header of the script says where to get one per release), with that release's
own rpm, dnf, glibc, libstdc++ and OpenSSL, and checks: which requirements the
real Fedora rpmdb cannot meet; that dnf refuses the package where nothing
provides OpenSSL 3; an offline `dnf install ./package`; `rpm -V`; the engine and
the command as an ordinary user; `tests/test-linux-onboarding.py` — the full
first-run flow — against the installed package as that user; GobboNet in local
mode as that user, starting the bundled engine on a model and answering a chat
through its own proxy; that a root-run server's `web/` is cleaned up; removal,
with the user's data untouched; and an upgrade from 1.7.3-3, including the
stale `web_root` its launcher left in configs.

The local-mode step matters more than it looks. The onboarding test never
starts the engine — it proves setup, then switches to a remote backend — so on
Fedora 45 it passes even for a package whose engine cannot load. The model from
`make-test-model.py` is random weights; it proves the engine loads a model and
generates with Fedora's libraries, not that it says anything useful.

Results for 1.8.0, on the userlands of 2026-11-08, upgrading from the
official 1.7.9 package (1.7.6's and later ones are in each release's
`docs/changelog/CHANGELOG-*-fedora-*.md`):

| | rpm | OpenSSL | signatures | Python | result |
|---|---|---|---|---|---|
| Fedora 43 | 6.0.2 | 3.5.9 | optional | 3.14.10 | 20/20 |
| Fedora 44 | 6.0.2 | 3.5.9 | optional | 3.14.10 | 20/20 |
| Fedora 45 | 6.1.0 | 4.0.3 | enforced | 3.15.2 | 21/21 |
| Rawhide (46) | 6.1.0 | 4.0.3 | enforced | 3.15.2 | 21/21 |

It cannot test SELinux (the chroot has none), a real desktop session, GNOME
Software, or GPU inference. Those still need Fedora hardware.

On a Fedora box, `rpmlint dist/gobbonet-*.rpm` is worth a look. Expect it to
flag the statically linked Go binary, the unstripped engine, the unsigned
package, `#!/usr/bin/env` in the shared launcher and the stamped `rm -rf` in
`%post`/`%preun`. Each is deliberate and explained above.

## What is deliberately not here

No config or data is written to a home directory at install time, on either
platform. The scriptlets run as root, so anything they created would be
root-owned in whichever home they guessed at, and the user who then set their
own password could not write to it. First launch creates the config, as the
user. `gobbonet setup` does it.

Removal leaves `~/.config/gobbonet` and `~/.local/share/gobbonet` alone,
including the downloaded models — gigabytes the user waited for, on an operation
they may be reversing in thirty seconds. `gobbonet uninstall`, run as the owning
user, is what clears them.

## 1.8.0: the same package, for the 1.8.0 payload

`gobbonet.spec` (but for its changelog entry), `build-rpm.sh`, `check-rpm.sh`
and the engine are 1.7.9's. So the package is too: the same 72 requirements,
4 recommends and `bundled(llama.cpp) = b12774`, the same scriptlets, and the
same 79 files, folders and links, with the same modes and owners. What changed
is in seven of the files it carries: the program, the launcher, the setup page
(`gobbonet-setup.py` and `wizard.html`), the catalogue, `ENGINE.txt`'s
"bundled by" line, and `FEDORA.md`. `installer-linux/README.md` says what
changed in the ones the two packages share.

**How it was built.** From the extracted 1.8.0 update ZIP, with rpm 4.19.1 built
from source, the rpm that built 1.7.8's and 1.7.9's: the header then says rpm
4.19.1 for `x86_64-vendor-linux`, as theirs do
(`docs/changelog/CHANGELOG-1.7.9-fedora-installer.md` has how to build it).
`SOURCE_DATE_EPOCH` is the commit's time, so the same command gives the same
file, byte for byte:

```sh
cd GobboNet/installer-fedora       # in the extracted ZIP, with rpm 4.19.1 first on PATH
mkdir -p vendor && cp /path/to/llama-b12774-bin-ubuntu-vulkan-x64.tar.gz vendor/
GOBBONET_BIN="$PWD/../linux-amd64/gobbonet" SKIP_ENGINE_FETCH=1 \
    SOURCE_DATE_EPOCH="$(git -C /path/to/the/repo log -1 --format=%ct v1.8.0)" \
    bash ./build-rpm.sh
```

The same toolchain, given `git archive v1.7.9`, 1.7.9's program and the same
engine archive, rebuilds the official 1.7.9 package with every header field,
requirement, scriptlet and file the same, except the build time, the 16 file
times the build itself sets and the digests over them. 1.7.9 was built without
`SOURCE_DATE_EPOCH`, so those followed the clock.

**How it was checked** (`docs/changelog/CHANGELOG-1.8.0-fedora-installer.md`
has the details): `check-rpm.sh`; tag by tag and file by file against the
official 1.7.9, where only the version, the build time, the sizes, the
changelog entry and the seven files above differ; rpmlint, which finds the
same in both; `test-in-fedora.sh` on Fedora 43, 44, 45 and Rawhide (the table
above); and, on Fedora 44 and 45, ordinary users with headless Chromium as
their browser: an upgrade from 1.7.9 that keeps the conversation, password,
config and model; first runs whose pages match 1.7.9's but for the location
page and the model page's note; chats answered by the bundled engine; a first
run stopped part way; `dnf remove`, which leaves the users' files alone; and
`gobbonet uninstall`, which leaves nothing of GobboNet's.

## 1.8.2: the same package, for the 1.8.2 payload

`gobbonet.spec` (but for its 1.8.2-1 changelog entry), `build-rpm.sh` and
`check-rpm.sh` are 1.8.1's. What the package carries changed in four files,
the program, `models.ini`, `wizard.html` and `FEDORA.md`, and in the engine,
llama.cpp b12774 in place of b10456: its libraries are `.so.1`, it adds
`llama-connect` and drops two tools, and it asks for one requirement more,
`libc.so.6(GLIBC_2.9)(64bit)`. The scriptlets, the recommends and every path
outside the engine folder are 1.8.1's.

**How it was built.** From the extracted 1.8.2 update ZIP, with rpm 4.19.1, as
above. The ZIP was built from a copy of the tree without git: its programs say
`1.8.2-go-nogit.20261204`, so the package is
`gobbonet-1.8.2-1.go.nogit.20261204.fedora.x86_64.rpm`, and there is no
commit time to take, so `SOURCE_DATE_EPOCH` is the start of that day:

```sh
cd GobboNet/installer-fedora       # in the extracted ZIP, with rpm 4.19.1 first on PATH
mkdir -p vendor && cp /path/to/llama-b12774-bin-ubuntu-vulkan-x64.tar.gz vendor/
GOBBONET_BIN="$PWD/../linux-amd64/gobbonet" SKIP_ENGINE_FETCH=1 \
    SOURCE_DATE_EPOCH=1796342400 bash ./build-rpm.sh
```

The same toolchain rebuilds the official 1.8.1 package byte for byte, from
`git archive` of the 1.8.1 commit on main (`2461fde`), its own program, the
b10456 archive and `SOURCE_DATE_EPOCH=1794589088`.

**How it was checked** (`docs/changelog/CHANGELOG-1.8.2-fedora-installer.md`
has the details): `check-rpm.sh`; tag by tag and file by file against the
official 1.8.1; rpmlint, which finds 1.8.1's findings but for the engine's
tools; `test-in-fedora.sh` on Fedora 43, 44, 45 and Rawhide, upgrading from
1.8.1; and, on Fedora 45, an ordinary user with headless Chromium as the
browser: an upgrade from 1.8.1 with dnf that went straight into the chat with
the same password and conversation; first runs whose pages match 1.8.1's but
for the model page; chats answered by the bundled engine; `dnf remove`; and
`gobbonet uninstall`.

## 1.8.4: the same package, for the 1.8.4 payload

`gobbonet.spec` (but for its 1.8.4-1 changelog entry), `build-rpm.sh`,
`check-rpm.sh` and `test-in-fedora.sh` are 1.8.3's, and so 1.8.1's. What the
package carries changed in the program, `FEDORA.md` and the engine, llama.cpp
b12977 in place of b12774: the same 65 entries, five libraries a version on,
and one requirement more, `libc.so.6(GLIBC_2.3.2)(64bit)`. The scriptlets, the
recommends and every path outside the engine folder are 1.8.3's.

**How it was built.** From the extracted 1.8.4 ZIP, with rpm 4.19.1, as above.
The ZIP was built from a copy of the tree without git: its programs say
`1.8.4-go-nogit.20261213`, so the package is
`gobbonet-1.8.4-1.go.nogit.20261213.fedora.x86_64.rpm`, and
`SOURCE_DATE_EPOCH` is the start of that day:

```sh
cd GobboNet/installer-fedora       # in the extracted ZIP, with rpm 4.19.1 first on PATH
mkdir -p vendor && cp /path/to/llama-b12977-bin-ubuntu-vulkan-x64.tar.gz vendor/
GOBBONET_BIN="$PWD/../linux-amd64/gobbonet" SKIP_ENGINE_FETCH=1 \
    SOURCE_DATE_EPOCH=1797120000 bash ./build-rpm.sh
```

The official 1.8.3 package could not be fetched from the build machine, so the
baseline is a 1.8.3 package built the same way from GitHub's v1.8.3 source
(`030c0f6`), its own program and the b12774 archive.

**How it was checked** (`docs/changelog/CHANGELOG-1.8.4-fedora-installer.md`
has the details): `check-rpm.sh`; tag by tag and file by file against that
1.8.3; rpmlint, which finds 1.8.3's findings; `test-in-fedora.sh` on Fedora 43,
44, 45 and Rawhide, upgrading from 1.8.3; and, on Fedora 45, an ordinary user:
an upgrade from 1.8.3 with dnf that kept the password, the conversation, the
config and the model, with `rpm -V` clean and chats answered by the bundled
b12977; the console checks; `gobbonet uninstall`; and `dnf remove`.

## 1.8.5: the same package, for the 1.8.5 payload

`build-rpm.sh`, `check-rpm.sh`, `test-in-fedora.sh` and the engine (llama.cpp
b12977) are 1.8.4's, and `gobbonet.spec` is but for its 1.8.5-1 changelog
entry. What the package carries changed in the program, `gobbonet-launch`
(`installer-linux/README.md`) and `FEDORA.md`, which has the "Upgrading"
paragraph 1.8.3's package had and 1.8.4's had lost, and one on stopping.

**How it was built.** From the extracted 1.8.5 ZIP, with rpm 4.19.1 built from
source (98b301e) with the prefix `/usr`: any other prefix ends up in the
scriptlets. Its `tagtbl.C` needs gawk. The programs say
`1.8.5-go-nogit.20261222`, so the package is
`gobbonet-1.8.5-1.go.nogit.20261222.fedora.x86_64.rpm`:

```sh
cd GobboNet/installer-fedora       # in the extracted ZIP, with rpm 4.19.1 first on PATH
mkdir -p vendor && cp /path/to/llama-b12977-bin-ubuntu-vulkan-x64.tar.gz vendor/
GOBBONET_BIN="$PWD/../linux-amd64/gobbonet" SKIP_ENGINE_FETCH=1 \
    SOURCE_DATE_EPOCH=1797897600 bash ./build-rpm.sh
```

The same way rebuilds the official 1.8.3 package byte for byte, from the
`v1.8.3` source, its own program and the FEDORA.md it carries.

**How it was checked:** `docs/changelog/CHANGELOG-1.8.5-fedora-installer.md`.
