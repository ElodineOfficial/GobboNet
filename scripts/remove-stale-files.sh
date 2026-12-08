#!/usr/bin/env bash
#
# Delete the files GobboNet's releases took out of the source that are still in
# this folder (1.8.3). A ZIP extracted over an older folder or checkout cannot
# delete anything, so they pile up; scripts/removed-files.txt lists them.
#
#   bash scripts/remove-stale-files.sh             delete them
#   bash scripts/remove-stale-files.sh --dry-run   only list them
#
# Run it from anywhere in the folder, after extracting a ZIP over it. In a git
# checkout a file git tracks is removed with `git rm`, so the deletion is ready
# for the next commit; anything else is simply deleted. Only the exact paths
# listed as `gone` are touched -- never a folder, never anything else -- and the
# `stub` lines are left alone: those files are part of the source, emptied.
#
# Nothing here is needed to build or test GobboNet: a leftover can no longer
# break either. This only tidies the folder, so that a commit made from it
# matches the release.

set -euo pipefail

DRY=0
case "${1:-}" in
    "") ;;
    --dry-run|-n) DRY=1 ;;
    -h|--help) sed -n '3,18p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "usage: bash scripts/remove-stale-files.sh [--dry-run]" >&2; exit 2 ;;
esac

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
LIST=scripts/removed-files.txt
[ -f "$LIST" ] || { echo "ERROR: $LIST is missing; extract the GobboNet ZIP again." >&2; exit 1; }

# A git checkout of GobboNet itself: this folder is the top of the work tree.
# (--show-prefix, not a path comparison: Git for Windows writes C:/... where
# Git Bash says /c/...)
INGIT=0
if command -v git >/dev/null 2>&1 && git rev-parse --is-inside-work-tree >/dev/null 2>&1 &&
   [ -z "$(git rev-parse --show-prefix 2>/dev/null)" ]; then
    INGIT=1
fi

found=0; removed=0; missing_stubs=""
while IFS= read -r line || [ -n "$line" ]; do
    line="${line%$'\r'}"   # a list checked out with Windows line endings
    read -r kind since path rest <<< "$line" || true
    case "${kind:-}" in ""|\#*) continue ;; esac
    # The list is ours, but a path is checked before anything is done with
    # it: relative, inside this folder, one plain file name per part.
    if [ -n "${rest:-}" ] || [ -z "${path:-}" ] || ! [[ "$path" =~ ^[A-Za-z0-9._+-]+(/[A-Za-z0-9._+-]+)*$ ]] || [[ "/$path/" == */../* ]] || [[ "/$path/" == */./* ]]; then
        echo "ERROR: $LIST has a line that is not 'kind since path': $kind $since ${path:-} ${rest:-}" >&2
        exit 1
    fi
    case "$kind" in
        stub)
            [ -f "$path" ] || missing_stubs="$missing_stubs $path"
            continue ;;
        gone) ;;
        *) echo "ERROR: $LIST: unknown kind '$kind' for $path" >&2; exit 1 ;;
    esac
    [ -e "$path" ] || [ -L "$path" ] || continue
    if [ -d "$path" ] && [ ! -L "$path" ]; then
        echo "  skipped    $path  (a folder here; only files are removed)"
        continue
    fi
    found=$((found + 1))
    if [ "$DRY" -eq 1 ]; then
        echo "  would remove  $path  (gone since $since)"
        continue
    fi
    if [ "$INGIT" -eq 1 ] && git ls-files --error-unmatch -- "$path" >/dev/null 2>&1; then
        git rm -q -f -- "$path"
        echo "  git rm     $path  (gone since $since)"
    else
        rm -f -- "$path"
        echo "  removed    $path  (gone since $since)"
    fi
    removed=$((removed + 1))
    # A folder the leftover leaves empty goes with it (git rm does this itself).
    dir="$(dirname "$path")"
    while [ "$dir" != "." ] && rmdir -- "$dir" 2>/dev/null; do dir="$(dirname "$dir")"; done
done < "$LIST"

if [ "$found" -eq 0 ]; then
    echo "No leftovers from older releases here."
elif [ "$DRY" -eq 1 ]; then
    echo "$found leftover file(s). Run without --dry-run to remove them."
elif [ "$INGIT" -eq 1 ]; then
    echo "Removed $removed leftover file(s). Check 'git status', then commit."
else
    echo "Removed $removed leftover file(s)."
fi
if [ -n "$missing_stubs" ]; then
    echo "NOTE: these belong to the source and are missing:$missing_stubs" >&2
    echo "      Extract the GobboNet ZIP again to put them back." >&2
fi
