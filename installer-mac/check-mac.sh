#!/usr/bin/env bash
# check-mac.sh GobboNet-<version>-mac.dmg : what can be told about a disk image
# without a Mac, read back from the finished file. test-on-a-mac.sh does the rest.
set -euo pipefail
IMG="$(realpath "$1")"; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
RCODESIGN="${RCODESIGN:-rcodesign}"; bad=0
ok() { printf '    ok    %s\n' "$*"; }
no() { printf '    FAIL  %s\n' "$*"; bad=1; }
is() { if eval "$2"; then ok "$1"; else no "$1"; fi; }
7z x -y -o"$T/d" "$IMG" >/dev/null 2>&1 || true
[ -d "$T/d" ] && f="$(find "$T/d" -maxdepth 1 -name '*.iso' | head -1)" && [ -n "$f" ] && { mkdir "$T/v"; 7z x -y -o"$T/v" "$f" >/dev/null 2>&1 || true; } || mv "$T/d" "$T/v"
S="$(find "$T/v" -maxdepth 3 -name 'Install GobboNet.app' | head -1)"; [ -n "$S" ] || { no "the image has no Install GobboNet.app"; exit 1; }
has() { file -b "$1" | grep -q "$2"; }
E1="$S/Contents/MacOS/Setup"
is "the installer runs on both kinds of Mac" 'file "$E1" | grep -q arm64 && file "$E1" | grep -q x86_64'
is "the picture and the window's settings are there" '[ -s "$(dirname "$S")/.background/background.tiff" ] && [ -s "$(dirname "$S")/.DS_Store" ]'
for a in arm64 x86_64; do
    mkdir "$T/$a"; tar xzf "$S/Contents/Resources/payload/GobboNet-$a.tar.gz" -C "$T/$a"; A="$T/$a/GobboNet.app"; R="$A/Contents/Resources/gobbonet"
    is "$a: every program and library is for $a" '! find "$R" "$A/Contents/MacOS" -type f -exec file -b {} + | grep Mach-O | grep -v " $a "'
    is "$a: they keep their executable bits" '[ -x "$R/gobbonet" ] && [ -x "$R/llama-cpp/llama-server" ] && [ -x "$A/Contents/MacOS/GobboNet" ]'
    is "$a: the engine finds its libraries beside it" '[ "$(find "$R/llama-cpp" -type l | wc -l)" -gt 5 ] && ! find "$R/llama-cpp" -xtype l | grep -q .'
    n=0; while read -r m; do case "$(file -b "$m")" in Mach-O*) "$RCODESIGN" print-signature-info "$m" 2>/dev/null | grep -q ADHOC || "$RCODESIGN" print-signature-info "$m" 2>/dev/null | grep -q 'certificate' || { no "$a: unsigned: ${m#"$A"/}"; }; n=$((n + 1)) ;; esac; done < <(find "$A" -type f)
    ok "$a: $n programs and libraries signed"
    is "$a: the app is sealed" '[ -s "$A/Contents/_CodeSignature/CodeResources" ]'
done
[ "$(uname)" != Darwin ] || is "macOS agrees with the signatures" 'codesign --verify --deep --strict "$S"'
exit $bad
