# 1.8.5 — GobboNet for Mac

`GobboNet-1.8.5-mac.dmg`: one disk image for Apple silicon and Intel, macOS
13.3 or later. The SHA-256 is in the release notes beside the file. The guide
for people is `MAC-START-HERE.md`; how it is built and why it is made this way
is `installer-mac/README.md`.

## What it is

- **Install GobboNet**, the Windows installer's seven pages, colours and
  wording in a Mac window. It installs for everyone or for one user, takes a
  password and a port, closes and replaces an older GobboNet, checks that the
  new one and its engine start before it replaces anything, and puts the old
  one back if a step fails.
- **GobboNet.app**, with a Dock icon and a menu: Open Chat, Restart GobboNet,
  Open at Login, Show Log in Finder, Uninstall GobboNet. It runs the same
  `gobbonet` as every other system. Quitting it stops everything.
- **Uninstall GobboNet…**, the Windows uninstaller's pages. It asks about the
  models, runs `gobbonet uninstall` and removes the app.
- **The engine** is llama.cpp b12977, as everywhere in 1.8.5, pinned by SHA-256
  in `installer-mac/engine-mac.sha256`: with Metal for Apple silicon, for the
  processor on Intel.

## What the server does differently on a Mac

Only files compiled for a Mac changed. The Windows and Linux programs are the
same code byte for byte; only the build ID Go writes into them would differ.

- **The first-run page** lists models by the Mac's one memory: which it
  recommends, which fit, and which are too big, going by how much of the
  memory the engine says the graphics may use. When it is done it turns into
  the chat.
- **Start at login** is a LaunchAgent, so it shows under Login Items.
- **CHECK FOR UPDATES** points to the new disk image. It cannot replace the
  program in a signed app: macOS would not open it afterwards.

## How it was checked

On Linux, with the same programs built for Linux in a stand-in GobboNet.app,
the pages in Chrome, and a small test model:

- A fresh install, first run, sign-in, chat page, Open at Login on and off, and
  uninstalling, both keeping the models and deleting them. Nothing else was
  left on disk, and no process.
- Installing over a running older copy: the password, port and model stayed.
- The model list for Macs with 8, 16, 32 and 64 GB, and an Intel one.
- An engine that does not start, a port in use, an
  unreadable config, an app that cannot be removed, the window closed or lost
  halfway. Each says what happened, and nothing is lost.
- The installer's page on a very busy machine, which found a bug: it could say
  "Installation Stopped" while the installing went on. Fixed, with a test.
- `check-mac.sh` on the disk image: both kinds of program in it, every program
  and library signed, executable bits, the engine's libraries beside it.
- Two builds are byte for byte the same.

## Not done here

- **It has not run on a Mac.** The windows, the Dock, the menu, Metal, macOS's
  warnings and its permission questions are not tested.
  `installer-mac/test-on-a-mac.sh` tests them on one, and
  `.github/workflows/mac-installer.yml` runs that on three of GitHub's Macs
  when a branch called `mac-test` is pushed.
- **No Apple Developer ID,** so macOS asks before it opens the installer the
  first time (System Settings > Privacy & Security > Open Anyway).
