# 1.8.3 — a file an older release left behind can no longer stop the build

## What was asked

A report, passed on by the maintainer: "The source on GitHub doesn't build on
1.8.2, internal/update still has manifest.go, stamp.go, stamp_test.go and
trusted-keys.txt from before, and github.go now declares the same things
(maxAssetBytes, maxMemberBytes, sha256Re), so the go build stops there." Then
the maintainer: "Write a catch for the deleted files so if they're present
people can still do things, having a file shouldn't lock them up like that."

## What was happening

GobboNet is updated by extracting a ZIP over the folder or checkout it was in,
and an extraction adds and replaces files but deletes none. GitHub's copy of
the source is updated the same way: the release ZIP extracted over a local
folder, then committed.

1.8.2 removed the five files of the update signing it dropped. Its changelog
knew an old copy would stop the build, and PATCH-README.txt asked for five
`git rm` commands first; that step was missed, and the 1.8.2 commit on GitHub
(`942d67b`) kept all five. Building that commit fails exactly as reported:
`maxAssetBytes`, `maxMemberBytes` and `sha256Re` declared twice, and the old
`stamp.go` calling a function whose signature changed.

The same commit brought back 25 more files from the local folder, none of them
in any release: 15 that 1.7.9 had deleted on purpose (notes it moved to
`docs/archive/`, old patches, a validation file, a `payload.manifest` at the
root) and 10 early drafts of 1.8.1's changelogs and console checks, which 1.8.1
shipped under their `1.8.1-*` names. They do not touch the build, but three
Python suites failed on them: `test-file-layout.py`, `test-legacy-removal.py`
and `test-build-scripts.py`.

Every other file in that commit is byte-for-byte the 1.8.2 ZIP's. The release
downloads are not affected: they were built from a clean copy, and GitHub's own
listing gives each of them the SHA-256 of the file that was checked.

## The change

**The five files are back, empty.** `internal/update/manifest.go`,
`stamp.go` and `stamp_test.go` hold a comment saying why and a package clause,
nothing else; `trusted-keys.txt` holds comments only; and
`scripts/make-update-manifest.sh` says it was removed and exits 1. A ZIP
extracted over a folder now replaces an old copy with the empty one, so an old
copy can no longer be left behind to break the build. Nothing embeds or calls
any of them.

**`scripts/removed-files.txt`** lists every file a release took out of the
source, from the repository's history since v1.7.3 and from the 1.8.2 commit:
50 files, each as one of two kinds.

- `stub`, 5: the path stays, emptied, as above. For Go code, anything the build
  or a program reads, a script someone may still run.
- `gone`, 45: deleted, and a leftover is clutter. The 25 above, and the other
  20 the history removed: the build scripts 1.7.9 moved to `scripts/`, the old
  Windows installer that became `installer-win/`, `fileserver.ps1`, and a few
  stray files.

**`make-zip.sh`** leaves a `gone` leftover out of the ZIP, with a warning,
whatever the tree it builds from holds, and refuses to build a ZIP without each
stub.

**`scripts/remove-stale-files.sh`** deletes the `gone` leftovers in a folder:

```sh
bash scripts/remove-stale-files.sh             # delete them
bash scripts/remove-stale-files.sh --dry-run   # only list them
```

It touches exactly the listed files, never a folder or anything else, uses
`git rm` for a file git tracks so the deletion is ready to commit, and removes
a folder only when it leaves it empty. It runs from any directory, reads the
list with Windows line endings as well, and stops on a line that would point
outside the folder. Nothing needs it to build or test; it is there so that a
commit made after extracting a ZIP matches the release.

**The tests pass over a leftover.** Seven suites checked that a retired file
was not in the tree, and failed when an old copy was: `test-file-layout.py`,
`test-legacy-removal.py`, `test-build-scripts.py`, `test-docs-current.py`,
`test-engine-pin.py`, `test-prompt-safety.py` and `test-windows-installer.py`.
Each now passes over a file listed as `gone`, and `test-legacy-removal.py` and
`test-file-layout.py` name the leftovers they find in a NOTE, with the command
that deletes them. Anything else in a retired place still fails.
`test-file-layout.py` also accepts the two files the ZIP writes at its root
(`PATCH-README.txt`, `NO-ENGINE-IN-THIS-ZIP.txt`) in a git checkout it was
extracted over, where `.gitignore` keeps them out of git; it failed there
before.

The new `tests/test-removed-files.py` checks the list, that every stub is empty
and harmless, that `make-zip.sh` handles both kinds, and the cleanup script in
a scratch folder: a dry run, a plain folder, a git checkout, Windows line
endings, a bad line, and a run from another directory.

**Docs.** `PATCH-README.txt` (FIXED IN 1.8.3, and FOR THE GIT REPOSITORY, which
no longer asks for `git rm`), `docs/BUILDING.md` ("Taking a file out in a
release"), and a rule in `AGENTS.md`.

## How it was checked

- **This tree:** Go, the 26 packages with tests pass; `go vet` clean for linux
  and windows; `go list` shows the three Go stubs in the package. JavaScript
  78 of 78, Python 45 of 45.
- **GitHub's own 1.8.2 commit** (`942d67b`), cloned: `go build` fails with the
  reported errors. With this change's ZIP extracted over it, and all 30 files
  that should not be there still there, it builds, vets and passes every Go,
  JavaScript and Python suite; two suites name the leftovers in a NOTE.
- **The worst case:** the same, with every other file the history removed put
  back as it last was (45 leftovers and 1.8.2's five old files at once).
- **`remove-stale-files.sh` on that checkout:** it removed the 45, 40 with
  `git rm` and the 5 that `.gitignore` keeps out of git with a plain delete,
  and left the stubs. After `git add -A`, the files git tracks are exactly
  this ZIP's source files: every other file in the ZIP is one `.gitignore`
  keeps out.
- **A ZIP built from the cluttered checkout** holds none of the leftovers
  (one warning each) and all five stubs.

## Not done here

`remove-stale-files.sh` ran in bash on Linux, not in Git Bash on Windows; it
uses only bash, `git`, `rm` and `rmdir`, which Git Bash has.
