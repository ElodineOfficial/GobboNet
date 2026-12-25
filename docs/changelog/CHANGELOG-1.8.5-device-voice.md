# 1.8.5 — a phone picks its own voice

## Before

On a phone (or any device other than the PC GobboNet runs on), CONFIG >
Advanced > Voice showed the voice list and the speed but greyed them out,
with "The voice settings can only be changed on the PC GobboNet runs on."
Listen worked on the phone, in the PC's voice, but the phone could not pick
another one.

## After

The PC's saved settings are still the PC's alone. The server refuses a
change from another device, as it does for every setting (model folders,
web search, ComfyUI, MCP servers, config.toml), so nobody else on the wifi
can change them. That lock is unchanged.

Instead, another device picks its own voice and speed in the same box.
CONFIG's SAVE keeps them in that browser (`gobbonet.voice.device`), and
that device's Listen, Read replies aloud and TRY use them. Until it picks,
it uses the PC's, and choosing the PC's voice and speed again, or USE THE
PC'S VOICE, makes it follow the PC once more. A line under the box says
which it is using. A character's own voice, set in the card editor, still
wins, read at that device's speed. Turning the voice on, setting Kokoro up
and What is read stay on the PC.

## Files

- `js/34-voice.js`: `voiceDeviceChoice`, `voiceDeviceSave`,
  `voiceDeviceForget`, `voiceDefaultVoice`, `voiceDeviceSpeed`,
  `voiceUsePCVoice`; `voiceFetch` sends the device's speed; `voiceTry`
  plays the speed on the slider; `voiceSaveWithConfig` keeps a device's
  choice instead of sending it.
- `chat.html`: the line and USE THE PC'S VOICE under the box; the tip.
- The Informant, PATCH-README and the Kokoro changelog say so.
- Tests: `test-voice.mjs` (what a device sends, what CONFIG shows and keeps
  on each side, a bad stored value is ignored), `test-config-sections.mjs`.

## How it was checked

`1.8.5-check.js`, part 3, opened from the PC at its network address (so
the server treats it as another device): SAVE kept another voice and speed
in the browser and sent nothing to the PC, CONFIG showed them again, a
spoken line asked for them, and USE THE PC'S VOICE went back. Not tried on
a real phone.
