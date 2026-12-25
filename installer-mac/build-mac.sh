#!/usr/bin/env bash
#
# Build GobboNet for Mac: one disk image for Apple silicon and Intel.
#
#   bash ./build-mac.sh                  -> dist/GobboNet-<version>-mac.dmg
#   SKIP_FETCH=1 bash ./build-mac.sh     never download; vendor/ has to have both engines
#
# Runs on Linux. No Mac and no Xcode is needed: Go cross-compiles both programs
# and GobboNet itself, and the disk image and the signatures are made by the
# tools below. README.md says what each part is.
#
# Needs: go, python3 with ds_store, mac_alias and icnsutil (pip), ImageMagick,
# tiffcp (libtiff-tools), xorrisofs (xorriso), llvm-lipo, and
#   RCODESIGN  rcodesign (indygreg/apple-platform-rs), for the signatures
#   DMG        dmg (fanquake/libdmg-hfsplus), which compresses the image
#
# The signatures are ad-hoc: they say the files are whole, which Apple silicon
# insists on, and not who made them. With a Developer ID certificate,
# SIGN_ARGS="--p12-file cert.p12 --p12-password-file pw --code-signature-flags runtime"
# signs for real; notarizing is the step after that.
set -euo pipefail
cd "$(dirname "$0")"
HERE="$PWD"; ROOT="$(cd .. && pwd)"; VENDOR="$HERE/vendor"; STAGE="$HERE/stage"; OUT="$HERE/dist"
say()  { printf '  %s\n' "$*"; }
fail() { printf '\nERROR: %s\n' "$*" >&2; exit 1; }
RCODESIGN="${RCODESIGN:-rcodesign}"; DMG="${DMG:-dmg}"
LIPO="${LIPO:-$(command -v llvm-lipo || command -v llvm-lipo-18 || command -v lipo || true)}"
for t in go python3 convert tiffcp xorrisofs "$RCODESIGN" "$DMG" "${LIPO:-llvm-lipo}"; do command -v "$t" >/dev/null || fail "$t is needed (see the top of this script)"; done

RELEASE="$(tr -d '[:space:]' < "$ROOT/VERSION")"
# The same build id as the other programs of this release, when they are here.
BUILD="$("$ROOT/linux-amd64/gobbonet" version 2>/dev/null | awk 'NR==1{print $1}' || true)"
case "$BUILD" in "$RELEASE-go-"?*) ;; *) BUILD="$RELEASE-go-$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo "nogit.$(date -u +%Y%m%d)")" ;; esac
export SOURCE_DATE_EPOCH="${SOURCE_DATE_EPOCH:-$(date -u -d "$(date -u +%Y-%m-%d)" +%s)}" TZ=UTC
say "GobboNet $BUILD"

# --- the engines, by their pins ---------------------------------------------
. ./engine-mac.sha256
PIN="$(sed -n 's/^LLAMA_BUILD=//p' "$ROOT/engine.sha256")"
[ "$MAC_LLAMA_BUILD" = "$PIN" ] || fail "engine-mac.sha256 pins $MAC_LLAMA_BUILD and engine.sha256 $PIN: move both together"
mkdir -p "$VENDOR"
engine() { # arch (llama.cpp's name), hash, folder
    local a="llama-$PIN-bin-macos-$1.tar.gz" got
    if [ ! -f "$VENDOR/$a" ]; then
        [ "${SKIP_FETCH:-0}" = 1 ] && fail "$VENDOR/$a is missing"
        curl -fL --retry 3 -o "$VENDOR/$a.part" "https://github.com/ggml-org/llama.cpp/releases/download/$PIN/$a" && mv "$VENDOR/$a.part" "$VENDOR/$a"
    fi
    got="$(sha256sum "$VENDOR/$a" | cut -d' ' -f1)"
    [ "$got" = "$2" ] || fail "$a is not the pinned file (got $got)"
    mkdir -p "$3" && tar xzf "$VENDOR/$a" -C "$3" --strip-components=1
    [ -f "$3/llama-server" ] || fail "no llama-server in $a"
    printf 'llama.cpp build: %s\nasset:           %s\npinned hash:     %s\nbundled by:      GobboNet %s\n' "$PIN" "$a" "$2" "$BUILD" > "$3/ENGINE.txt"
    say "engine: $a matches its pin"
}

rm -rf "$STAGE"; mkdir -p "$STAGE" "$OUT"
[ -f "$ROOT/internal/webui/assets/chat.html" ] || bash "$ROOT/scripts/stage-web.sh" >/dev/null

# --- the icon ----------------------------------------------------------------
mkdir "$STAGE/icon"
for n in 16 32 64 128 256 512; do convert art/icon-1024.png -filter Lanczos -resize ${n}x$n -strip PNG32:"$STAGE/icon/$n.png"; done
python3 - "$STAGE/icon" art/icon-1024.png "$STAGE/GobboNet.icns" <<'PY'
import sys, icnsutil
d, big, out = sys.argv[1:4]
i = icnsutil.IcnsFile()
for key, n in (('icp4', 16), ('ic11', 32), ('icp5', 32), ('ic12', 64), ('ic07', 128), ('ic13', 256), ('ic08', 256), ('ic14', 512), ('ic09', 512)):
    i.add_media(key, file=f'{d}/{n}.png')
i.add_media('ic10', file=big)
i.write(out)
PY

# --- GobboNet.app, one for each kind of Mac -----------------------------------
sign() { "$RCODESIGN" sign ${SIGN_ARGS:-} "$@" >"$STAGE/sign.log" 2>&1 || { tail -5 "$STAGE/sign.log" >&2; fail "could not sign $1"; }; }
go_mac() { CGO_ENABLED=0 GOOS=darwin GOARCH="$1" go build -mod=readonly -trimpath -ldflags "-s -w $2" -o "$3" "$4"; }
bundle() { # app folder, plist kind
    mkdir -p "$1/Contents/MacOS" "$1/Contents/Resources"
    python3 plist.py "$2" "$RELEASE" "$BUILD" > "$1/Contents/Info.plist"
    printf 'APPL????' > "$1/Contents/PkgInfo"
    cp "$STAGE/GobboNet.icns" "$1/Contents/Resources/"
}
cp art/goblin.svg page/goblin.svg
PAY="$STAGE/payload"; mkdir "$PAY"; SIZES=""
for pair in arm64:arm64:arm64:"$MAC_ARM64_SHA256" amd64:x86_64:x64:"$MAC_X64_SHA256"; do
    IFS=: read -r goarch arch eng hash <<< "$pair"
    app="$STAGE/$arch/GobboNet.app"; res="$app/Contents/Resources/gobbonet"
    bundle "$app" app; mkdir -p "$res"
    (cd "$ROOT" && go_mac "$goarch" "-X github.com/ElodineOfficial/GobboNet/internal/version.Version=$BUILD" "$res/gobbonet" ./cmd/gobbonet)
    go_mac "$goarch" "" "$app/Contents/MacOS/GobboNet" ./app
    engine "$eng" "$hash" "$res/llama-cpp"
    cp "$ROOT/catalog/models.ini" "$ROOT/LICENSE" "$res/"
    find "$app" -type d -exec chmod 755 {} +; find "$app" -type f -exec chmod u+rw,go+r,go-w {} +
    # Every program and library by itself, then the app around them.
    find "$res" -type f | while read -r f; do case "$(file -b "$f")" in Mach-O*) sign "$f" ;; esac; done
    sign "$app"
    bytes="$(du -sb "$app" | cut -f1)"; SIZES="$SIZES${SIZES:+, }\"$arch\": $bytes"
    find "$app" -exec touch -h -d "@$SOURCE_DATE_EPOCH" {} +
    tar --sort=name --owner=0 --group=0 --numeric-owner -cf - -C "$STAGE/$arch" GobboNet.app | gzip -9n > "$PAY/GobboNet-$arch.tar.gz"
    say "GobboNet.app for $arch: $((bytes / 1000000)) MB"
done
printf '{"version": "%s", "build": "%s", "bytes": {%s}}\n' "$RELEASE" "$BUILD" "$SIZES" > "$PAY/payload.json"

# --- the installer, one program for both ---------------------------------------
SETUP="$STAGE/image/Install GobboNet.app"; bundle "$SETUP" setup
for a in arm64 amd64; do go_mac $a "" "$STAGE/setup-$a" ./setup; done
"$LIPO" -create "$STAGE/setup-arm64" "$STAGE/setup-amd64" -output "$SETUP/Contents/MacOS/Setup"
chmod 755 "$SETUP/Contents/MacOS/Setup"; mv "$PAY" "$SETUP/Contents/Resources/payload"
sign "$SETUP"

# --- the disk image -------------------------------------------------------------
mkdir "$STAGE/image/.background"
convert art/dmg-background.png -density 72 -units PixelsPerInch -alpha off "$STAGE/1.tiff"
convert "art/dmg-background@2x.png" -density 144 -units PixelsPerInch -alpha off "$STAGE/2.tiff"
tiffcp -c lzw "$STAGE/1.tiff" "$STAGE/2.tiff" "$STAGE/image/.background/background.tiff" 2>/dev/null
VOLUME="GobboNet $RELEASE"
python3 dmg-window.py "$STAGE/image" "$VOLUME" "Install GobboNet.app"
cp "$STAGE/GobboNet.icns" "$STAGE/image/.VolumeIcon.icns"
find "$STAGE/image" -exec touch -h -d "@$SOURCE_DATE_EPOCH" {} +
xorrisofs -quiet -D -l -V "$VOLUME" -no-pad -r -dir-mode 0755 -o "$STAGE/image.iso" "$STAGE/image" 2>"$STAGE/iso.log" || { cat "$STAGE/iso.log" >&2; fail "xorrisofs"; }
FILE="$OUT/GobboNet-$RELEASE-mac.dmg"; rm -f "$FILE"
"$DMG" "$STAGE/image.iso" "$FILE" >"$STAGE/dmg.log" 2>&1 || { tail -5 "$STAGE/dmg.log" >&2; fail "dmg"; }
bash ./check-mac.sh "$FILE"
say "built $(basename "$FILE"), $(($(stat -c %s "$FILE") / 1000000)) MB"
sha256sum "$FILE" | sed 's|  .*/|  |'
