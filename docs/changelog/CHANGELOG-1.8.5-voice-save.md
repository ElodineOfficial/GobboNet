# 1.8.5 — one SAVE for the voice

## Before

CONFIG > Advanced > Voice had a SAVE VOICE button of its own. Changing the
voice, speed, What is read or the "Turn on Kokoro’s voice" tick and then
pressing SAVE at the bottom of CONFIG closed CONFIG without saving them, so
they seemed not to stick. Setting Kokoro up, or removing it, also refreshed
the box and dropped any change not yet saved.

## After

SAVE at the bottom of CONFIG saves the Voice box with everything else, to
`tts_enabled`, `tts_voice`, `tts_speed` and `tts_read` in `config.toml`, so
the settings stay after a reload and after GobboNet restarts. SAVE VOICE is
gone. A save that fails says so in a message, since CONFIG has closed.
Changes not yet saved stay on screen while Kokoro is set up or removed.
Only the PC GobboNet runs on can change these, as before; SAVE on another
device leaves them alone.

## Files

- `chat.html`: SAVE VOICE removed; a line under the box says CONFIG's SAVE
  saves it; the tip says so too.
- `js/34-voice.js`: `voiceFormValues`, `voiceFormChanged`,
  `voiceSaveWithConfig`; `saveVoiceSettings` returns whether it worked;
  `loadVoicePanel({ keepEdits: true })` after setup and REMOVE.
- `js/15-cards.js`: `saveSettings()` calls `voiceSaveWithConfig()`.
- The Informant, PATCH-README and the Kokoro changelog say SAVE.
- Tests: `test-voice.mjs` (CONFIG's SAVE sends nothing when the box is
  untouched, saves all four when changed, a fresh load shows what was saved,
  another device never sends), `test-config-sections.mjs`.

## How it was checked

- The server already kept a save: posting a voice and speed wrote them to
  `config.toml`, and a restarted server read them back.
- `kokoro-check.js` now saves another voice and speed the way CONFIG's
  SAVE does, reads them back as a reload and from `config.toml` as a
  restart would, then puts the user's own back. It ran in a scripted page
  (jsdom) against this tree's program.

## ComfyUI too

SAVE at the bottom of CONFIG also saves CONFIG > Advanced > ComfyUI (on or
off, where it runs, the address, the checkpoint and pausing the chat), and
SAVE COMFYUI is gone. TEST stays beside it and tries what is in the box.
Untouched, the box sends nothing. Changes not yet saved stay on screen
while a workflow is uploaded or ComfyUI is set up. If ComfyUI is turned on
to run inside GobboNet but is not downloaded yet, a message says to press
SET UP COMFYUI.

- `js/31-comfyui.js`: `comfyFormChanged`, `comfySaveWithConfig`;
  `saveComfySettings` returns whether it worked and tests only when asked.
- `js/15-cards.js`: `saveSettings()` calls `comfySaveWithConfig()`.
- `chat.html`, the Informant and PATCH-README say SAVE.
- Tests: `test-comfyui-panel.mjs`, `test-pictures.mjs`,
  `test-config-sections.mjs`.
