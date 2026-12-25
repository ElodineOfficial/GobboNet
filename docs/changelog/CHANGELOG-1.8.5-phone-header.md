# 1.8.5 — the chat header fits on a phone

## Before

Inside a chat on a phone (360 to 430 px wide), the top bar held the ☰ and
⌂ buttons, the MODEL word, a model picker up to 180 px wide, the chat's
name, the status words, the status dot and the lock. The MODEL word and
the picker never shrank, so with a real model name the status words (for
example STANDING DOWN), the dot and the lock were pushed past the right
edge. The home screen hides ⌂, which is why it looked fine there.

The empty message box's hint ("Type your message... (Enter to send,
Shift+Enter for newline)") wrapped to a second line the one-line box hid,
so a phone showed only "Type your".

## After

At 700 px and below:

- the model picker shrinks first (at most 120 px, 96 px at 400 px and
  below, never under 64 px), and the MODEL word is hidden, since the picker
  still names the model;
- the status words keep their room and may take two short lines;
- the dot, the lock, ☰, ⌂ and the Files button keep their size;
- a few letters of the chat's name stay (56 px at least);
- the hint in the empty message box stays on one line and ends with "...".

Wider screens are unchanged.

## Files

- `css/10-responsive.css`: the rules above, written as `.chat-header …` so
  they beat the plain rules in `css/13-components.css`, which loads later.
- `tests/test-standdown-indicator.mjs`: section F checks them.

## How it was checked

Rendered in WebKit at 360, 390 and 430 px wide with a chat open, the model
stood down and the model named "Qwen3-14B-Instruct-Q4_K_M": before, STANDING
DOWN was cut and the dot and lock were off screen; after, all three show at
each width. The home screen, the ▾ and ▲ menus, CONFIG, CONFIG > Advanced
and the sidebar were rendered at the same widths and nothing ran off the
edge. Not checked on a real phone's browser.
