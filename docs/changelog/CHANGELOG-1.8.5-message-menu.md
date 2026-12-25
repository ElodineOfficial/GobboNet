# 1.8.5 — each message's ▾ menu

## What was asked

The maintainer, after trying 1.8.5: the buttons on replies and on the
user's own messages had become a mess. Branch and image generation go in a
small up or down arrow menu for more options, and Kokoro must not read
replies by itself, only when the user presses a speaker button in that
menu. 1.8.5 ships as the ZIP; its installers and packages are held.

A first build of this also took "Read replies aloud" out of the ▲ menu.
The maintainer wanted it kept ("Generate a reply > if we want to hear it >
we listen"), so it is back as it was: off until switched on, per device.

## What changed

**The row.** A message keeps Edit, Copy and Del, and on a character's
reply Reroll and ◀ ▶ where they apply. A reply had up to eight buttons
before; ⑂ Branch, 🎨 Picture and 🔊 Listen have left the row.

**The ▾ menu** (`js/36-msg-menu.js`, new) sits at the end of the row:

| Item | On | Does |
|---|---|---|
| ⑂ Branch | every message | `forkAt`, as the button did |
| 🎨 Picture | every message with words, while ComfyUI is on | `pictureOfMessage`, as the button did |
| 🔊 Listen / ⏹ Stop | a character's reply with words, once Kokoro can speak | `voiceToggleMessage`, as the button did |

- It drops down from ▾, or opens upward when the chat has no room below it
  (the last message's, usually). On a phone, where the row is under the
  message, it opens from the button's left edge.
- The row stays shown while its menu is open, and the message is raised so
  the next one does not cover the menu.
- Keyboard: Enter, Space or ↓ on ▾ opens it at the first item, ↑ at the
  last; ↑ ↓ Home End move and wrap; Esc closes it and goes back to ▾; Tab
  closes it. A click elsewhere closes it, and so does picking an item.
- While Kokoro reads a reply, that reply's ▾ shows 🔊▾, so ⏹ Stop is easy to
  find. Sending a message still stops it.
- Its items can only be the three kinds above: the markup carries the
  message number and the kind, and `msgMenuPick` looks the kind up, so no
  handler text is written into the page.

**Kokoro.** 🔊 Listen reads one reply, from that reply's ▾ menu. "Read
replies aloud" stays in the ▲ menu, as before: off until switched on, on
that device only, and while it is on each new reply is read as it
finishes. The CONFIG box's tick, which switches the voice on for the PC,
is now "Turn on Kokoro's voice", so it is not mistaken for the ▲ switch.
Kokoro itself, its setup and the per-character voices are unchanged.

**The Informant** says where Branch, Picture and Listen are now. README.md, LINUX-START-HERE.md and
PATCH-README.txt say the same; PATCH-README.txt also says that 1.8.5 comes
as the ZIP, its installer and packages held.

## Files

- `js/36-msg-menu.js` (new), loaded last by `chat.html`.
- `js/13-dashboard.js`: the row, and the menu's items.
- `js/34-voice.js`: `voiceMenuItem` replaces `voiceActionHtml`, and the ▾
  shows 🔊 while its reply is read.
- `chat.html`: the CONFIG wording, the script.
- `css/04-chat.css`, `css/10-responsive.css`: the menu.
- `default-characters.json`: the Informant's notes.
- Tests: `tests/test-msg-menu.mjs` (new, 41 checks); `test-voice.mjs`,
  `test-pictures.mjs` and `test-config-sections.mjs` follow the change.

## How it was checked

- JavaScript: 98 of 98 suites. Python: 44 of 45; test-linux-onboarding.py
  needs `linux-amd64/gobbonet-launch` to be executable, as before.
- Go: every package passes but `internal/version`, which needs the v1.8.5
  tag, as before. `internal/server` failed once in the first full run and
  passed in four runs after it, with and without this change.
- `kokoro-check.js`, `msg-menu-check.js` and `1.8.5-version.js` ran in a
  scripted page (jsdom) against this tree's program, built as 1.8.5, with
  a chat of four messages, with voice usable and not.

## Not done here

A real browser: the scripted page draws no layout, so whether the menu
opens up or down, and how the row looks, were checked with stand-in sizes
in the tests. `msg-menu-check.js` opens the last message's menu on your PC
and checks that it fits in the chat.
