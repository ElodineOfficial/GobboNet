# Updates: the button in ABOUT

ABOUT > THIS BUILD has **CHECK FOR UPDATES** (1.8.0). It asks GitHub whether a
newer GobboNet is out. If one is, it says what it is and how big it is, and
**UPDATE NOW** asks before it does anything. Then GobboNet downloads the
release, checks it, puts the new program in place and offers **RESTART NOW**.

Since 1.8.2 updates come from GobboNet's own releases on GitHub and nowhere
else, and a release needs nothing but its files: no signing, no keys. This
file covers what the button does and what it trusts, and what the maintainer
does for every release.

## For everyone

- **Nothing happens on its own.** GitHub is asked only when you press the
  button. The request is a plain GET of GobboNet's public release list. It
  carries nothing about you or your install: no version, no ID. The
  comparison happens on your PC.
- **Only from GobboNet's releases.** The list is the one for
  [ElodineOfficial/gobbonet](https://github.com/ElodineOfficial/gobbonet/releases),
  and a download has to be a file attached to one of its releases, fetched
  from GitHub over https. Drafts and pre-releases are never offered.
- **Checked before anything is replaced.** GitHub works out a SHA-256 for
  every file uploaded to a release and lists it with the file. The download
  has to be exactly that file, its size and its SHA-256, or it is thrown
  away. Then the program from it is run once: it has to start and say it is
  the version the release is named for, and higher than yours. Only then is
  it put in place.
- **Never backwards.** Only a higher version than the one you have is ever
  offered or installed. The same version again is not: a fix comes as a new
  number (1.8.3).
- **Your things are left alone.** Only the `gobbonet` program file is
  replaced (`gobbonet.exe` on Windows). The chat page is built into it, so the
  page updates too. Chats, characters, models, settings and your password are
  not touched. The program it replaced stays beside the new one, as
  `gobbonet.exe.old`, until GobboNet next starts, and is removed then.
- **The restart.** RESTART NOW stops the model, starts the new GobboNet and
  reloads the page. On Windows the new program runs in the same window. A
  reply still being written stops. The model loads again, and you sign in
  again, because sign-ins do not survive a restart. You can also skip
  RESTART NOW: the new version runs the next time GobboNet starts.
- **From the PC only.** A phone can check, and is told to install from the
  PC, the same rule as `config.toml`.
- **When the button cannot install**, it says why and links the release page:
  - A copy installed from a `.deb` or `.rpm` package is updated with the new
    package, so the package manager stays in charge of its files.
  - A copy in a folder GobboNet cannot write to.
  - A release with no file this copy can take (no update ZIP, say).
- **Switching it off.** In `config.toml`, `update_releases_url = ""` switches
  the button off. No other list is accepted.
- **1.8.0 and 1.8.1** wanted a release to carry an update file signed with a
  key built into them, and no release ever did, so their button always said
  they were up to date. They are updated to 1.8.2 by hand, once, with the
  installer or the ZIP; from 1.8.2 on the button works.

`gobbonet update check` answers what the button would. `--as 1.8.1` answers
as if this were another version, and `--download` also downloads and checks
what UPDATE NOW would install, without installing anything.

## What keeps it safe

What the button installs is what was uploaded to GobboNet's releases on
GitHub, checked against GitHub's own SHA-256 for it. So the GitHub account
that publishes releases is what guards every install that updates itself:
keep two-factor sign-in on for it.

## For the maintainer: every release

1. Set `VERSION` and build as usual (docs/BUILDING.md):
   `bash ./scripts/make-zip.sh --no-engine` makes
   `dist/GobboNet-1_8_2-update.zip`.
2. Publish a release on GitHub with a tag that names the version, `v1.8.2`,
   and attach:
   - the update ZIP. The button finds it by its name: a `.zip` starting
     `GobboNet` with `update` in it, so `GobboNet-1_8_2-update.zip` or a
     renamed `GobboNet-1_8_2-update-2.zip` both work. Without one it takes
     the full ZIP (`GobboNet-1_8_2.zip`) instead.
   - the AppImage (`GobboNet-...-x86_64.AppImage`), which AppImage copies
     update from.
   - the installer and the packages, for people downloading by hand.
3. Publish it as a normal release: not a draft, and not a pre-release.
4. Check it from any GobboNet, on the PC:
   `gobbonet update check --as 1.8.1 --download` (the release before) should
   end with "UPDATE NOW would install it".

The tag has to name the version the programs in the release say they are: a
release tagged `v1.8.3` that holds a 1.8.2 program is refused when it is
downloaded, and nothing is changed.

**A fix** is a new version number (1.8.3), released the same way. A file
replaced on an existing release is not offered again to a copy that already
has that version.

## How it works

| Piece | Where |
|---|---|
| The release list, which file to take, the checks, the download, the swap | `internal/update` |
| `/update/check`, `/update/status` (any signed-in device), `/update/install`, `/update/restart` (a browser on this PC, with an `Origin` that is this server) | `internal/server/update.go` |
| The restart (exec on Linux, keeping the process ID; a new process in the same console on Windows), `gobbonet update check`, `version --json` | `cmd/gobbonet/update.go`, `restart_*.go` |
| The button | `js/28-update.js`, ABOUT in `chat.html` |

A check reads GobboNet's newest twenty releases, one request (GitHub allows an
address sixty an hour), skips drafts, pre-releases and any release whose tag
is not a version higher than this one, and offers the highest of the rest.
One that can be installed here wins over a higher one that cannot. Which file
to take depends on this copy: the program file inside the update ZIP for
Windows (`GobboNet/gobbonet.exe`) and the Linux ZIP
(`GobboNet/linux-amd64/gobbonet`), or the AppImage itself. Only a file GitHub
lists as complete and with a SHA-256 is taken. Every request and redirect
must go to GitHub (`api.github.com`, `github.com`, `*.githubusercontent.com`)
over https; a download must be
`https://github.com/ElodineOfficial/gobbonet/releases/download/<tag>/<file>`.
A release list on this machine, over plain http, is accepted for the tests.
