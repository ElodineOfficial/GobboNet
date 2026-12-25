# 1.8.5: replies read aloud with Kokoro

## What changed

Characters can speak their replies. GobboNet sets up **Kokoro**, a small
voice model (Apache 2.0) that runs on the PC's processor, so it needs no
graphics card, takes no memory from the chat model or ComfyUI, and sends
nothing anywhere.

- **Setting it up.** CONFIG > Advanced > Voice: **SET UP KOKORO** says what
  it downloads (about 200 MB) and the space it needs (about 440 MB), then
  fetches a pinned uv, Python 3.13, the hash-locked packages and the model,
  all into `<data_dir>/kokoro/`. Nothing is installed by hand and nothing
  outside that folder changes. CANCEL stops it; SET UP AGAIN checks every
  file and fetches only what is missing or damaged; REMOVE deletes it all.
  It works on Windows and Linux (64-bit) and on Apple silicon with macOS 14
  or newer; an Intel Mac is told it cannot.
- **Switching it on.** Tick *Turn on Kokoro’s voice*, pick a voice
  (41, in American and British English, Spanish, French, Hindi, Italian and
  Brazilian Portuguese; TRY plays one), a speed from 0.5× to 2×, and whether
  the whole reply is read or only the words in quotation marks, then press
  CONFIG's SAVE, which saves them to `config.toml` with everything else.
  Only the PC GobboNet runs on can change these. Another device, such as
  a phone on the wifi, can pick its own voice and speed in the same box;
  SAVE keeps them in that device's browser, and USE THE PC'S VOICE goes
  back to the PC's.
- **🔊 Listen** is under every character reply once Kokoro is on and set
  up, and turns into ⏹ Stop while it reads. In quotation-marks mode, a
  reply with nobody speaking is read whole when you press Listen.
- **Read replies aloud**, in the ▲ menu by the message box, reads each new
  reply as it finishes. It is this device's own switch, like web search: a
  phone can talk while the PC stays quiet. A group chat's replies are read
  one after another. A failed or stopped reply, or one in a chat you are not
  looking at, is not read. Sending a message stops what is being read.
- **Each character's voice.** The card editor has a *Voice* choice under
  *Model for this character*, with TRY. A card with none uses the voice from
  CONFIG. The voice travels in shared card files
  (`extensions.gobbonet.voice`), and only a voice id is taken from one.
- **What is read.** Code, links, pictures, tags, thinking and markdown marks
  are left out, and so are GobboNet's own notes at the end of a reply. A long
  reply is sent a few sentences at a time, so it starts speaking quickly.
- **Phones.** The PC makes the sound and the phone plays it, so every device
  hears the same voices. A phone may hold sound back until the page is
  tapped; GobboNet says so, and Listen always works.
- **Running.** GobboNet starts Kokoro the first time something is read
  (about a second) and stops it after 10 minutes with nothing to say.

The Informant's notes say how; press UPDATE on its tile in DEFAULT
CHARACTERS to get them.

## Settings

`config.toml`: `tts_enabled` (false), `tts_voice` ("af_heart"), `tts_speed`
(1.0), `tts_read` ("all" or "quotes"). Bad values are refused when saved and
replaced with the defaults, with a warning, when read. Changed live from the
config.toml editor too.

## Files

- internal/tts/ (new): pins.go, requirements.txt, voices.go, tts.go,
  setup.go, speaker.go, speak.py, macos_*.go, tts_test.go.
- internal/comfy/shared.go (new): uv, pinned downloads and the clean child
  environment, shared by ComfyUI and Kokoro; setup.go uses it.
- internal/server/tts.go (new), server.go, configfile.go: the /tts routes.
- internal/config/config.go, file.go, tts_test.go: the tts_* keys, and
  decimal numbers written as such.
- js/34-voice.js (new): the player, Listen, the ▲ switch, the CONFIG box,
  the card editor's voice.
- chat.html: the Voice box, the ▲ menu item, the card editor's Voice, the
  script tag. js/13-dashboard.js, js/10-chat.js, js/15-cards.js,
  js/16-card-io.js, js/33-input-menu.js, css/04-chat.css: the hooks.
- default-characters.json (Informant), README.md, docs/GO_SERVER.md.
- tests/test-voice.mjs (new, 102 checks); tests/test-config-sections.mjs,
  test-input-menu.mjs, test-folding-sections.mjs: the new ids.

## Checked

- `go test -race ./internal/tts`, `go test ./...` (all but the version
  check, which waits for the 1.8.5 bump), every tests/*.mjs and tests/*.py
  (test-linux-onboarding.py needs a built tree, as before).
- A real setup on Linux x64 from nothing: 11 seconds on a fast network,
  440 MB on disk; af_heart, bm_george, ef_dora and ff_siwis each said a line
  in under a second.
