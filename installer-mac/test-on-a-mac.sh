#!/usr/bin/env bash
# test-on-a-mac.sh GobboNet-<version>-mac.dmg [MODEL.gguf] [PICTURES]
#
# Everything build-mac.sh cannot know because it runs on Linux: that macOS
# accepts the signatures, that both windows open, that the engine runs, and that
# quitting leaves nothing behind. Installs into ~/Applications and uses the
# account's own GobboNet folders, so run it on a Mac that has none
# (.github/workflows/mac-installer.yml does, on GitHub's). MODEL is any small
# GGUF; installer-fedora/make-test-model.py writes one.
set -uo pipefail
IMG="$1"; MODEL="${2:-}"; PICS="${3:-pictures}"; mkdir -p "$PICS"
A="$HOME/Applications/GobboNet.app"; CLI="$A/Contents/Resources/gobbonet/gobbonet"; DATA="$HOME/.local/share/gobbonet"
bad=0; ok() { echo "PASS  $*"; }; no() { echo "FAIL  $*"; bad=$((bad + 1)); }
is() { local n="$1"; shift; if "$@" >/tmp/is.log 2>&1; then ok "$n"; else no "$n"; sed 's/^/      | /' /tmp/is.log | tail -8; fi; }
picture() { screencapture -x "$PICS/$1.png" || true; }
wait_for() { local i; for i in $(seq "$1"); do shift 0; eval "$2" >/dev/null 2>&1 && return 0; sleep 1; done; return 1; }
running() { pgrep -fl "GobboNet.app/Contents/" ; }
[ ! -e "$HOME/.config/gobbonet" ] || { echo "GobboNet is already used on this account; not touching it"; exit 2; }

sw_vers; uname -m
V="$(hdiutil attach -nobrowse -readonly "$IMG" | sed -n 's|.*\(/Volumes/.*\)|\1|p' | head -1)"
[ -d "$V" ] && ok "the disk image opens: $V" || { no "the disk image opens"; exit 1; }
trap 'hdiutil detach "$V" -force >/dev/null 2>&1' EXIT
S="$V/Install GobboNet.app"
is "macOS accepts the installer's signature" codesign --verify --deep --strict --verbose=2 "$S"
open "$V"; sleep 4; picture 1-disk-image

echo "-- the installer's window"
open -n "$S" --args --tour
sleep 6; picture 2-installer-welcome
n="$(pgrep -f 'Install GobboNet.app/Contents/MacOS/Setup' | wc -l | tr -d ' ')"
[ "$n" = 2 ] && ok "the installer is up, both halves" || no "the installer is up, both halves (there are $n)"
for p in folder password port install note finish; do sleep 3; picture "3-installer-$p"; done
osascript -e 'tell application id "com.goblincorps.gobbonet.setup" to quit' || pkill -f 'Install GobboNet.app/Contents/MacOS/Setup'
wait_for 15 '! pgrep -f "Install GobboNet.app/Contents/MacOS/Setup"' && ok "it quits" || no "it quits"

echo "-- installing"
is "it installs" env GOBBONET_SETUP_PASSWORD=goblin-pass-1 "$S/Contents/MacOS/Setup" --install "$HOME/Applications" 9066
is "macOS accepts GobboNet.app's signature" codesign --verify --deep --strict --verbose=2 "$A"
is "it runs" "$CLI" version
is "the engine runs" "$(dirname "$CLI")/llama-cpp/llama-server" --list-devices
cat /tmp/is.log
[ "$("$CLI" config get listen_port)" = 9066 ] && ok "the port is saved" || no "the port is saved"

echo "-- GobboNet.app"
mkdir -p "$DATA/models"; [ -z "$MODEL" ] || cp "$MODEL" "$DATA/models/"
open "$A"
wait_for 40 'grep -q "setup is at" "$DATA/launch.log"' && ok "the first run opens setup" || no "the first run opens setup"
sleep 5; picture 4-first-run
U="$(sed -n 's|.*setup is at: *\(http://[^ ]*\).*|\1|p' "$DATA/launch.log" | tail -1)"
post() { curl -s -m 20 -H 'Content-Type: application/json' -d "$2" "$1"; }
echo "what the model list goes by: $(curl -s -m 40 "${U}api/gpu")"
curl -s -m 5 "${U}api/gpu" | grep -q '"ram_gb":[1-9]' && ok "it knows this Mac's memory" || no "it knows this Mac's memory"
AGENT="$HOME/Library/LaunchAgents/com.goblincorps.gobbonet.login.plist"
post "${U}api/backend" '{"mode":"local"}'; post "${U}api/finish" '{"lan":false,"autostart":true}'; echo
is "start at login is a LaunchAgent macOS can read" plutil -lint "$AGENT"
wait_for 60 'curl -s -m 3 -H "Accept: application/json" http://127.0.0.1:9066/health-fileserver | grep -q login' && ok "GobboNet serves" || no "GobboNet serves"
sleep 8; picture 5-chat
if [ -n "$MODEL" ]; then
    curl -s -c /tmp/jar -o /dev/null -H 'Origin: http://127.0.0.1:9066' --data-urlencode password=goblin-pass-1 http://127.0.0.1:9066/login
    R="$(curl -s -m 90 -b /tmp/jar -H 'Origin: http://127.0.0.1:9066' -H 'Content-Type: application/json' -d '{"messages":[{"role":"user","content":"hello goblin"}],"max_tokens":12}' http://127.0.0.1:9066/llm/v1/chat/completions)"
    case "$R" in *'"choices"'*) ok "the engine answers a chat" ;; *) no "the engine answers a chat: ${R:0:200}" ;; esac
    grep -iE 'metal|offloaded|using device' "$DATA/llama-server.log" | tail -4
fi
is "gobbonet restart" "$CLI" restart
open "$A"; sleep 3; picture 6-dock
osascript -e 'tell application id "com.goblincorps.gobbonet" to quit'
wait_for 40 '! running' && ok "quitting stops everything" || { no "quitting stops everything"; running; }
launchctl bootstrap "gui/$(id -u)" "$AGENT" 2>&1 # what macOS does at login
wait_for 60 'curl -s -m 3 http://127.0.0.1:9066/login' && ok "the login entry starts it" || no "the login entry starts it"
wait_for 10 'pgrep -f "GobboNet.app/Contents/MacOS/GobboNet --no-browser"' && ok "without opening the browser" || no "without opening the browser"
launchctl bootout "gui/$(id -u)/com.goblincorps.gobbonet.login" 2>/dev/null
osascript -e 'tell application id "com.goblincorps.gobbonet" to quit'; wait_for 40 '! running'
open "$A"; wait_for 60 'curl -s -m 3 http://127.0.0.1:9066/login' && ok "it opens a second time, straight to the chat" || no "it opens a second time"
is "installing over it while it runs" "$S/Contents/MacOS/Setup" --install "$HOME/Applications"
running && no "the old copy is closed first" || ok "the old copy is closed first"

echo "-- uninstalling, from the menu"
open "$A"; wait_for 60 'curl -s -m 3 http://127.0.0.1:9066/login'; sleep 2
# Clicking a menu needs a permission GitHub's Macs may not give; the pages are
# then turned by asking the uninstaller itself, below.
osascript -e 'tell application "System Events" to tell process "GobboNet" to click menu item "Uninstall GobboNet…" of menu 1 of menu bar item 2 of menu bar 1' >/dev/null 2>/tmp/menu.log && menu=1 || { menu=0; echo "(the menu could not be clicked: $(head -c 160 /tmp/menu.log))"; }
if [ "$menu" = 1 ]; then
    sleep 5; picture 7-uninstall
    key() { osascript -e "tell application \"System Events\" to key code $1"; sleep "${2:-1}"; }
    key 36; picture 8-uninstall-confirm; key 36; picture 9-uninstall-models; key 36 20; picture 10-uninstall-done
    [ ! -e "$A" ] && ok "the uninstaller removed GobboNet.app" || no "the uninstaller removed GobboNet.app"
    key 36; key 36 3; running && no "and closed" || ok "and closed"
    [ -z "$MODEL" ] || { [ -s "$DATA/models/$(basename "$MODEL")" ] && ok "the models were kept, as asked" || no "the models were kept, as asked"; }
    rm -rf "$DATA/models"; rmdir "$DATA" 2>/dev/null
fi
if [ -e "$A" ]; then
    osascript -e 'tell application id "com.goblincorps.gobbonet" to quit'; wait_for 40 '! running'
    "$CLI" uninstall --yes --remove-models | tail -12; rm -rf "$A"
fi
[ ! -e "$DATA" ] && [ ! -e "$HOME/.config/gobbonet" ] && [ ! -e "$AGENT" ] && ok "nothing is left" || { no "nothing is left"; ls -la "$DATA" "$HOME/.config/gobbonet" "$AGENT"; }
echo; [ "$bad" = 0 ] && echo "all passed" || echo "$bad FAILED"
exit "$bad"
