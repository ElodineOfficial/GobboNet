# 1.8.5 — CREDITS in ABOUT, a phone-sized character list, fewer links in MODS

Three changes Eli asked for on Dec 22.

## CREDITS at the bottom of ABOUT

"In the abouts, add an expanding section at the bottom. It should be the
credits, to thank everyone who's contributed to this."

- The last thing in ABOUT is **🎉 CREDITS**, a `<details>` with CONFIG's
  section heading (`details.cfg-section`, ▸ closed, ▾ open). It starts closed
  and stays the way it is left on that device (`gobbonet.about.open.credits`,
  through `sectionRemember` / `sectionRestore` in `openAbout`).
- It names everyone in `CONTRIBUTORS.md`, in that file's groups: CODE, THEMES
  (each maker with the themes they made, in contest order), SECURITY, and
  REPORTS, FINDINGS AND TESTING, then a thank-you to the Discord.
- Plain text. No links, pictures or anything else that loads.
- Its colours come from the theme's `--white`, so Light Mode shows dark text.

## The folder ▾ in the character and persona lists

"On mobile styling specifically for the character panel, things are kind of
overflowing. Let's move the FOLDER to the end, and jam it into a dropdown
menu. Sort of like we did with the messages."

- FOLDER was the second button in a row (Edit, Folder, Copy, Save, Del). It is
  now a 📁▾ button at the end, after Del, styled like a message's ▾, and it
  drops down the same folder list as before: No folder, each folder, and a box
  for a new one. Characters and personas both.
- On a phone (700 px and under) the buttons take their own line under the
  name, so nothing runs off the edge and the list no longer scrolls sideways.
  "+ FOLDER" in the section heading stays on one line.
- The empty-folder hint reads "use 📁▾ on a character to put it here".

## No "More about it" in ENDORSED MODS

"The 'more about it' links can be removed from the themes in the mods panel."

- Every row on the endorsed list had a "More about it" link, and every one went
  to the same extras page that OPEN THE EXTRAS PAGE opens. The links are gone;
  the button stays.

## Checked

All three at 1280 and 390 px wide, in stock GobboNet and each of the seven
bundled themes: no row or panel is wider than the screen.

## Tests

- `tests/test-about-credits.mjs` (new, 29) — CREDITS is last in ABOUT and
  starts closed; every name in `CONTRIBUTORS.md` is in it, under a heading for
  each group, so adding someone there and not here fails; it remembers how it
  is left; it loads nothing.
- `tests/test-cast-folders.mjs` — the folder button is last, after Del, and is
  a ▾ that drops down a menu.
- `tests/test-mods.mjs` — no row has a "More about it" link.
