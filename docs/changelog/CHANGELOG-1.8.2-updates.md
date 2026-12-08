# 1.8.2 — Updates from GobboNet's GitHub releases, with nothing to sign

*CHECK FOR UPDATES in 1.8.0 and 1.8.1 never found a release: a 1.8.0 install
did not see 1.8.1. From 1.8.2 the button takes GobboNet's own releases on
GitHub as they are published, checks each download against the SHA-256
GitHub lists for it, and needs no update file, key or signature.*

## What was wrong

**The button wanted two files no release has.** Up to 1.8.1 a release was
only considered if it also carried `gobbonet-update.json` and
`gobbonet-update.json.sig`, an update file signed with a private key whose
public half is built into every program (`internal/update/trusted-keys.txt`).
A release without them was skipped, without a note. No release has them:
v1.8.1 carries `GobboNet-1_8_1-update-08-version-1.8.1.zip`,
`GobboNetSetup-1_8_1-f212b3c.exe`, the `.deb`, the `.rpm` and the AppImage,
and v1.8 is marked as a pre-release, which the button never offers. So a
1.8.0 install found nothing and said "You have the newest GobboNet (1.8.0)."

**Signing was a step no release took.** The key was made in a build sandbox
on 2026-11-10 and handed over as a file (`CHANGELOG-1.8.0-version-bump.md`).
Every release would have needed that file, a script and a signing step before
publishing. What the maintainer wants instead is simpler: an update that comes
from GobboNet's own GitHub releases is installed, and nothing else is.

**Found on the way, about the releases rather than the code:**

- The `v1.8.1` tag points at `660b487`, whose `VERSION` says 1.8.0. The
  programs in the v1.8.1 release are stamped `1.8.1-go-f212b3c`, a commit that
  is not on GitHub. The "GobboNet 1.8.1" commit on main (`2461fde`) has no tag.
- The new button goes by the tag and by what the program in the release says
  it is, so none of this stops it. But a build from the `v1.8.1` tag says
  1.8.0, and `TestVersionFileMatchesUpstreamRelease` compares `VERSION` with
  the nearest tag. Tag `v1.8.2` on the commit the 1.8.2 files are built from.

## The change

What decides an install now, in the order it is checked:

1. **Only GobboNet's release list.** `update_releases_url` accepts GobboNet's
   list on GitHub, `https://api.github.com/repos/ElodineOfficial/gobbonet/releases`,
   or `""` to switch the button off. Anything else is refused when the button
   is pressed: "it must be GobboNet's release list on GitHub, … or empty to
   switch the button off". Up to 1.8.1 any https list was taken, because the
   signature was what counted. A list on the same machine, over plain http,
   is still accepted for the tests: whoever can run one there can already
   replace the program.
2. **Published, and higher.** Drafts and pre-releases are skipped. The tag
   names the version (`v1.8.2`; `1.8.2` works too), and only a release with a
   higher number than the one running is offered.
   - The same number again is not. In 1.8.0 a later build of the same release
     was a hotfix, told apart by the signed file's serial. Without that file
     nothing says which of two builds is later, so a fix is a new number.
3. **A file attached to that release.** For a program file, the update ZIP:
   a `.zip` whose name starts with `GobboNet` and has `update` in it, so
   `GobboNet-1_8_1-update-08-version-1.8.1.zip` is found. Without one, the
   full ZIP is taken. An archive for one platform (`-windows-`, `-linux-`,
   `-darwin-`) is not. An AppImage copy takes the x86_64 AppImage.
   - The address must be
     `https://github.com/ElodineOfficial/gobbonet/releases/download/<tag>/<file>`,
     and every request and redirect stays on GitHub (`api.github.com`,
     `github.com`, `*.githubusercontent.com`) over https.
4. **GitHub's own SHA-256.** GitHub works out a SHA-256 for every file
   uploaded to a release and lists it with the file (`"digest": "sha256:…"`).
   A file with no SHA-256, or not fully uploaded, is skipped with a note. The
   download has to match the SHA-256 and the size, or it is thrown away and
   nothing changes.
5. **The program says it is that release.** The program from the ZIP
   (`GobboNet/gobbonet.exe`, or `GobboNet/linux-amd64/gobbonet`), or the new
   AppImage, is run once (`version --json`). It has to start on this PC, be
   built for this system (windows/amd64 or linux/amd64), and say it is the
   version the tag names, higher than this one. A release tagged `v1.8.3`
   that holds a 1.8.2 program is refused.
6. **Then as in 1.8.0:** the old program stays beside the new one until the
   next start (`gobbonet.exe.old`), and RESTART NOW starts the new one.

**What guards it now** is the GitHub account that publishes releases: whoever
can publish a release on ElodineOfficial/gobbonet can ship an update. That is
why the account needs two-factor sign-in (`docs/UPDATES.md`). Signing also
guarded against that account being taken over, at the price of a key to keep
safe and a signing step on every release. The maintainer chose the account.

What is still caught:

- a download changed on the way, or cut short (the SHA-256 and the size);
- a file that is not one of GobboNet's release files (the address);
- a program that does not run here, or is not the release it is attached to;
- going backwards, or installing the same version again.

**The page.**

- `/update/check` names where updates come from, `"source":
  "github.com/ElodineOfficial/gobbonet"`.
- The "built without the update signing key" state is gone, with
  `signing_key` and `unverifiable` in `/update/check`, and so is the hotfix
  wording.
- UPDATE NOW asks: "This downloads GobboNet-1_8_3-update.zip (17.0 MB) from
  GobboNet's releases on GitHub, checks it against the SHA-256 GitHub lists
  for it, makes sure the program in it starts and is 1.8.3, and replaces the
  gobbonet program file."
- UPDATE NOW sends the version and tag it was offered (1.8.0 and 1.8.1 sent
  a build), and the server installs only that offer.
- When a newer release is out but cannot be installed here, the page says why
  and shows OPEN RELEASE PAGE.
- ABOUT's `?` and the line under the button say updates come only from
  GobboNet's own releases on GitHub.

**The command line.** `gobbonet update check [--as VERSION] [--download]`
answers what the button would.

- `--as` answers as another version: `--as 1.8.1` on 1.8.2 shows what a 1.8.1
  install would be offered.
- `--download` also downloads what UPDATE NOW would install, checks it the
  same way, and deletes it: "UPDATE NOW would install it. Nothing was
  installed."
- `gobbonet update keygen`, `manifest`, `sign` and `verify` are gone. Each
  says so, and that a release needs only its files on GitHub.

**Removed:** `internal/update/manifest.go`, `stamp.go`, `stamp_test.go`,
`trusted-keys.txt`, and `scripts/make-update-manifest.sh`. `make-zip.sh` and
`build-release.sh` no longer warn about `trusted-keys.txt`. A zip extracted
over a 1.8.1 checkout leaves the five in place, and then `internal/update`
does not build (checked: constants declared twice, and `stamp.go` calls the
old `extract`). So 1.8.2 is no longer a release that deletes no files:
`PATCH-README.txt`'s FOR THE GIT REPOSITORY gives the `git rm` for each,
first.

**1.8.0 and 1.8.1** keep their old rule, so their button cannot take 1.8.2.
Update them by hand, once, with the installer or the ZIP. From 1.8.2 on the
button works. `README.md`, `TROUBLESHOOTING.md`, `PATCH-README.txt` and
`docs/UPDATES.md` say so.

**Docs.** `docs/UPDATES.md` is rewritten: what the button does and trusts, and
the maintainer's steps for every release. `docs/GO_SERVER.md`, `AGENTS.md`,
`installer-linux/README.md`, `README.md` and `TROUBLESHOOTING.md` follow it.

## Releasing from 1.8.2 on

1. Set `VERSION`, build (`bash ./scripts/make-zip.sh --no-engine` makes
   `dist/GobboNet-1_8_2-update.zip`), and tag the commit built: `v1.8.2`.
2. Publish a release with that tag on ElodineOfficial/gobbonet. Attach the
   update ZIP, the AppImage, the installer and the packages.
3. Publish it as a normal release: not a draft, and not a pre-release.
4. Check it: `gobbonet update check --as 1.8.1 --download` should end with
   "UPDATE NOW would install it".

A fix is a new number (1.8.3), released the same way.

## Tests

- `internal/update`:
  - `TestCheckOffersTheHighestNewerPublishedRelease`: drafts and pre-releases
    are skipped, and the highest newer release is offered.
  - `TestNewerNeverGoesBackwards`, `TestCheckNeverGoesBackwards`: never an
    older release, and never the same version again.
  - `TestCheckFindsTheZipAsReleasesNameIt`: v1.8.1's own file names, renamed
    update ZIPs, the full ZIP as a fallback, and no one-platform archives.
  - `TestCheckTakesOnlyWhatGitHubVouchesFor`: no SHA-256, a file not fully
    uploaded, or a size out of range is skipped, with a note.
  - `TestDownloadsAreGobboNetsReleaseFiles`: other repositories, other hosts,
    http, ports, `..` and extra path parts are all refused.
  - `TestTheReleaseListIsGobboNetsOwn`: `update_releases_url` takes only
    GobboNet's list, or one on this machine for tests.
  - `TestCheckPrefersAReleaseThatInstallsHere`, `TestCheckErrors`,
    `TestRequestsStayOnAllowedHosts`.
  - `TestInstallReplacesTheProgram`, `TestInstallAnAppImage`.
  - `TestInstallKeepsTheOldProgramWhenACheckFails`: a wrong SHA-256, a wrong
    size, a program for another system, one that says another version, and
    one that is not newer each leave the old program in place.
  - `TestInstallRefusesAnInstallItCannotDo`, `TestTryChecksWithoutInstalling`,
    `TestPlace`, `TestDownloadStalls`, `TestNewPathKeepsExeLast`,
    `TestSwapPutsTheOldProgramBack`.
- `internal/server`: the check's states and offer, who may check, install and
  restart, installing only what was offered, and the new
  `TestUpdateInstallRefusesAProgramThatIsNotTheRelease`.
- `tests/test-update-button.mjs`: the button's states, the question UPDATE NOW
  asks, what it sends, and that nothing the page says mentions a signature.
- `1.8.2-updates.js`, new, a separate file like each 1.8.2 check: ABOUT and the
  button describe 1.8.2's rule; `/update/check` answers from GobboNet's
  releases with no signing key; and what CHECK FOR UPDATES found, with what
  UPDATE NOW would download and ask, without asking. `1.8.2-version.js` checks
  the same source with `window.GN_UPDATE_CHECK = true`, and the button's 1.8.2
  wording without it.

## Checked live

**1.8.2 to 1.8.3, with the button.** This tree was built as 1.8.2, and a copy
as 1.8.3 for a stand-in release. Both update ZIPs were made by `make-zip.sh`,
and a stand-in for GitHub on this machine served them with GitHub's listing
(names, sizes and SHA-256). In Chromium, CHECK FOR UPDATES said "GobboNet
1.8.3 is out (you have 1.8.2). The download is 17.0 MB." UPDATE NOW installed
`1.8.3-go-nogit.20261203`. After RESTART NOW the server and the page were
1.8.3.

**1.8.0 to the real 1.8.1.** This code, built as 1.8.0, against v1.8.1 as
GitHub lists it:

- The stand-in served GitHub's listing for v1.8.1 (its five files, their
  sizes and SHA-256) and the real update ZIP (16,991,428 bytes, SHA-256
  `417cd06c…20c4`), because this sandbox's proxy refuses `api.github.com`.
- `gobbonet update check --download`: "matches GitHub's SHA-256; the program
  in it starts here and is 1.8.1-go-f212b3c".
- The button: "GobboNet 1.8.1 is out (you have 1.8.0). The download is
  16.2 MB." UPDATE NOW installed `1.8.1-go-f212b3c`, and after RESTART NOW
  the server and the page said 1.8.1.
- `gobbonet update check --as 1.8.1`: up to date.

**From github.com itself.** Through the same client UPDATE NOW uses (only
GitHub's hosts, https), with GitHub's listing for v1.8.1:

- each copy takes the right file: the update ZIP for Windows
  (`GobboNet/gobbonet.exe`) and for a Linux ZIP
  (`GobboNet/linux-amd64/gobbonet`), the x86_64 AppImage for an AppImage;
- the update ZIP, downloaded from
  `github.com/ElodineOfficial/GobboNet/releases/download/v1.8.1/…` and
  redirected to GitHub's file storage, matched GitHub's SHA-256, and the
  program in it ran and said `1.8.1-go-f212b3c`;
- the same download with one character of the SHA-256 changed was thrown
  away, and 1.8.1 was refused for a copy that is already 1.8.1.

## Not run here

- **GitHub's API itself.** The proxy here refuses `api.github.com`. GitHub's
  answer for the releases was read directly instead, and the stand-in serves
  that shape: each v1.8.1 file has its `digest`. On a PC,
  `gobbonet update check --as 1.8.1 --download` asks the real GitHub and
  installs nothing.
- **Windows.** The swap and the restart in the same console are 1.8.0's code,
  unchanged. Their Windows paths are unit-tested (`TestNewPathKeepsExeLast`,
  `TestSwapPutsTheOldProgramBack`), and were run live on Linux only.
  `GobboNet-update-test.zip` runs the whole button on Windows against the
  real GitHub: a scratch copy that calls itself 1.8.0 updates itself to the
  real 1.8.1, in its own folder, with its own data.

## Not done

- **A signed update file for 1.8.2,** so 1.8.0 and 1.8.1 could take it from
  the button. That would need the 2026-11-10 key file, if it is still at hand,
  and 1.8.1's `gobbonet update manifest` and `sign`. It is a single bridge for
  two releases, and updating by hand once does the same.
