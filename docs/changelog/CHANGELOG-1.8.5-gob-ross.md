# 1.8.5 — Gob Ross, and what a picture's prompt is written from

## Before

A picture's prompt was always written from the character's card, your
persona's description and the message (or the story so far for 🎨 Make a
picture). There was no way to draw only what a message says. Help with
ComfyUI came from the Gobbonet Informant's short PICTURES notes.

## After

### Write a picture's prompt from

CONFIG > Advanced > ComfyUI has a new choice under the model:

- **The character, your persona and the message** (the default, and how
  it worked before): the chat model also reads the character's Personality
  and your persona's description, so people look as described.
- **Only the message**: the cards are left out, and the model is told to
  draw only what the message says and add nothing. 🎨 Picture draws the
  message it is under, 🎨 Make a picture the newest message, and
  `ImageGen <words>` just those words.

SAVE at the bottom of CONFIG saves it, as `comfyui_prompt_from` ("card" or
"message") in config.toml. Like the other ComfyUI settings, only the PC
GobboNet runs on can change it, and a phone follows what is saved.

The default stays "card", so nothing changes for anyone who doesn't pick
the other.

### Gob Ross

A fourth default character, added from DEFAULT CHARACTERS on the home
screen. He is mostly instructions: notes on how ComfyUI works in GobboNet,
with a light, encouraging tone. His notes cover where the settings are,
setting ComfyUI up and the starter models, which graphics cards work, your
own ComfyUI, the built-in workflow and the four presets by graphics memory,
your own workflow, making pictures, pausing the chat model, the new prompt
switch, and twelve common errors with their fixes. The rule comes first and
last: he answers only from his notes, asks about the graphics card before
advice, gives one fix at a time, and says "I don't know that one" with a
pointer to TROUBLESHOOTING.md rather than guessing.

Nothing in his card describes how he looks, because a picture's prompt reads
the card's Personality: 🎨 Picture draws the scene, not him.

The Gobbonet Informant mentions the switch and points to Gob Ross.

### Also

- Stopping a preset download now says that pressing SAVE in CONFIG again
  carries on (it said to choose the preset again).

## Files

- `internal/comfy/comfy.go`: `PromptFrom`, `NormalizePromptFrom`.
- `internal/config/config.go`, `internal/config/file.go`:
  `comfyui_prompt_from`, its default, check and comment.
- `internal/server/comfy.go`, `internal/server/configfile.go`: saved by
  POST /comfy/settings and applied from the config.toml editor.
- `chat.html`, `js/31-comfyui.js`: the choice in the ComfyUI box, saved by
  CONFIG's SAVE; the tip explains it.
- `js/32-pictures.js`: `pictureBuildPromptMessages` follows the setting.
- `default-characters.json`: Gob Ross; the Informant's PICTURES notes.
- Tests: `internal/server/comfyprompt_test.go`, `tests/test-gob-ross.mjs`
  (new); `tests/test-pictures.mjs`, `tests/test-comfyui-panel.mjs`,
  `tests/test-config-sections.mjs` (extended).

## Checked

- Go: the setting is shown, saved to config.toml, kept when left out, and
  an unknown value is refused without changing anything.
- Page: both choices build the right request to the chat model, the saved
  setting is followed, the panel shows, saves and locks it like the others.
- Gob Ross: under the Informant's budget (about 1,850 of 2,500 tokens);
  every button, setting, preset and quoted error in his notes is checked
  against the page and the server, and his numbers (25 steps, 10 idle
  minutes, 30-minute limit, the 1024 names, each preset's graphics memory)
  against the code.

## Not checked

- Real pictures from a real ComfyUI with each choice; the request to the
  chat model is checked, not what a given model writes from it.
- How well a small chat model keeps to Gob Ross's notes in a long chat.
