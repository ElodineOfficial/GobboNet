# 1.8.5 — The Informant learns 1.8.4

## What was happening

The Gobbonet Informant was held to 1,500 tokens so it would fit a 4,096-token
context with room to chat. In 1.8.4 it sat at 1,496, so its notes stayed
1.8.3's: asked about ComfyUI, folders in CAST or the 💡 button, it could only
say it didn't know.

That 4,096 floor is older than the context GobboNet sets up today. The
default is 16,384, and the smallest the installer gives any card is 8,192
(a 6 GB card).

## The change

**A bigger budget.** The Informant may now use 2,500 tokens by the app's own
estimate, as long as an 8,192-token context keeps at least 5,500 for the
chat and the reply. It now uses about 1,900, which leaves room for what 1.8.5
adds. On a model set to a 4,096-token context by hand, it still leaves about
2,200.

**New notes**, each by the names on screen:

- **PICTURES (ComfyUI):** switching it on in CONFIG > Advanced > ComfyUI, the
  two ways to run it, SET UP COMFYUI and TEST, the 🎨 button and ImageGen,
  Prompt / SAVE / REMOVE / STOP, that pictures are never sent to the model,
  and Pause the chat model while a picture is made.
- **Folders in CAST:** + FOLDER, the Folder button, dragging, and the same
  folders on the home screen. The sidebar button is still // CHARS, and the
  note says it opens CAST.
- **💡:** three ideas for your next message, nothing sent until Send, MORE
  IDEAS.
- **The card editor:** Standard and Advanced, and "When the chat is too long,
  take messages from".
- **UNDO:** swiping the popup away or pressing ×, with Ctrl+Z still working.
- **The top bar dot:** Standing down, loading and offline.
- **The reply-finished toast** that opens its chat.

The rule is unchanged: it answers only from its notes and otherwise says it
doesn't know, first and last. Nothing was cut. Anyone who added the Informant
before sees UPDATE on its tile, which keeps their own colours and extras, with
UNDO.

It still says "GobboNet 1.8.4"; the version bump changes that.

## Tests

- `tests/test-informant.mjs`: the budget check is now 2,500 tokens and an
  8,192-token floor, and section C checks each new note by name (74 checks).
  Section E checks that all 49 names it quotes exist in the page.
- Console check `informant-check.js` (read-only): the new notes, the budget,
  every quoted name, and with a model loaded, the count by that model's own
  tokenizer and what is left of the loaded context.

**Not run:** the Informant answering on a real chat model, and the count by a
real tokenizer. This workspace has no chat model.

## Files

- `default-characters.json` (the Informant's prompt only)
- `tests/test-informant.mjs`
- `AGENTS.md` (the budget)
- `docs/changelog/CHANGELOG-1.8.5-informant.md` (this file)
