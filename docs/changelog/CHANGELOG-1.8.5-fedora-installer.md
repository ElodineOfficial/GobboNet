# 1.8.5 — the Fedora .rpm

## The package

`gobbonet-1.8.5-1.go.nogit.20261222.fedora.x86_64.rpm`, 28 MB. The SHA-256 is
in the release notes beside the file.

`build-rpm.sh`, `check-rpm.sh` and `test-in-fedora.sh` are unchanged, and so is
`gobbonet.spec` but for its 1.8.5-1 changelog entry. The program, the launcher,
the setup page and the model list are the `.deb`'s, byte for byte but for the
setup page's two Fedora lines. `FEDORA.md` has its "Upgrading" paragraph back,
which 1.8.3's package had and the repository never did, and one on stopping.

## How it was built

From the extracted ZIP with rpm 4.19.1, by the command in
`installer-fedora/README.md`, `SOURCE_DATE_EPOCH=1797897600`. Two builds are
byte for byte the same. The same tools first rebuilt the official 1.8.3 package
byte for byte.

## How it was checked

- **`check-rpm.sh`** passes.
- **Against the official 1.8.3:** the same scriptlets, recommends, and paths,
  modes, owners and links outside the engine folder, where only the program,
  the launcher and `FEDORA.md` changed. One requirement more,
  `libc.so.6(GLIBC_2.3.2)(64bit)`, which b12977 asks for and every Fedora
  meets, as in 1.8.4. The engine folder is the pinned archive's plus
  `ENGINE.txt`.
- **`test-in-fedora.sh`,** upgrading from the official 1.8.3, with a tiny test
  model, on Fedora's own images: Fedora 44 20 of 20, Fedora 45 21 of 21,
  Fedora 46 (Rawhide) 21 of 21. On 45 and 46, Fedora 44's OpenSSL 3.5.9 stood
  in for `openssl3-libs`.
- **On Fedora 45, as an ordinary user, in Chrome:** a chat in 1.8.3; the
  upgrade while it ran, with the password, chat, config and model unchanged and
  `rpm -V` clean; the same chat carried on by b12977; `gobbonet restart` after
  the package was replaced underneath; Ctrl+C, closing the terminal, `pkill`
  and `gobbonet stop`, with nothing left running; `gobbonet uninstall`, which
  left only the two models folders; and removal, which left nothing.

## Not done here

- **Fedora 43.** Fedora has taken its image down, so `FEDORA.md` no longer
  says it was tested. Nothing the package needs there has changed since 1.8.4,
  which was.
- **A Fedora desktop,** SELinux enforcing, a graphics card, and dnf fetching
  `openssl3-libs` from Fedora's own servers.
- **Signing:** the package is unsigned, as before.
