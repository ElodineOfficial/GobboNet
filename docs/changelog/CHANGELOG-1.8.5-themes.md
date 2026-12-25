# 1.8.5 — THEMES: user-made looks that come with GobboNet

Eli's notes for the styles (Dec 21): *put in mods, credit each user, ensure no
malware present, update any styles to match what 1.8.5 created.* The themes are
entries from GobboNet's theme contest; on Dec 22 Eli sent the entrants' Discord
names and what each entered, and the credits below come from that list.

## Before

Every theme had to be found, copied and pasted into MODS by hand, and most were
built for 1.7.8–1.8.3: they knew nothing of the ▲ menu by the message box, the
▾ menu on each message, or CONFIG's RESTART, Voice and ComfyUI sections.

## After

MODS has a **THEMES** section (above ENDORSED MODS) listing seven themes that
are built into the program, so they install with one click, with no download,
whether the endorsed list is on, off or unreachable. An installed theme is a mod
like any other: it has its own switch under YOUR MODS, its `mod.json` says
`"origin": "bundled"`, and it is installed and switched on only from the PC
GobboNet runs on. A folder of the same name that did not come with GobboNet is
never overwritten. Installing a theme while another is on says so, since two
themes can fight.

| Theme | Version | Credit | Files |
|---|---|---|---|
| Game Boy | 1.0.0-gn1.8.5 | Larck Drakengold (made with Copilot, checked by Larck) | CSS, with the Silkscreen font (SIL OFL) inside |
| Gobbo Glamour | 1.2.2-gn1.8.5 | Dae (DaeNight) | JS: a theme maker on a GLAMOUR tab |
| Gobbo Nosferatu | 1.0.0-gn1.8.5 | Cyrus649 | CSS |
| Palette // Rainbow Connection | 1.2.3 | Dae (DaeNight) | CSS + Palette Picker 1.0 (JS) |
| Sidebar Overhaul | 0.13.0 | Cringelord (Cringe) | CSS + JS, with its README and CHANGELOG |
| Steal Your Heart | 1.0.1-gn1.8.5 | Dae (DaeNight) | CSS + JS + pictures (JS) |
| Light Mode | 1.0.0-gn1.8.5 | Roguetinkerer | CSS (`gobbonet-theme-override.css`; entered as "Gobbonet Theme Override", its header calls it the "GobboNet Universal Variable Interface"; named Light Mode by Eli, Dec 22) |

**Order.** THEMES lists them in the viewers' ranking from the contest (Eli,
Dec 22): 1st DaeNight, a three-way tie for 2nd (Larck Drakengold,
Roguetinkerer, Cringe), 3rd Cyrus. Within DaeNight's place the themes keep the
order DaeNight's entries were listed in (Palette // Rainbow Connection, Gobbo
Glamour, Steal Your Heart); the tie keeps the order Eli wrote it in. Each
`mod.json` has an `order`; a theme with none would come last, by name.

How each was matched: Game Boy's file says *vetted by Larck Drakengold*
(entered as "Drakengold Style"); DaeNight entered Palette // Rainbow Connection,
Gobbo Glamour and Steal Your Heart, and the first two say *by Dae (DaeNight)*
inside; Roguetinkerer entered "Gobbonet Theme Override", the file's own name;
Cringe entered Sidebar Overhaul, whose `mod.json` says Cringelord. Gobbo
Nosferatu ("a vampire variant of Gobbo Crypt") matches no entry by name; Eli
confirmed it is Cyrus649's. The Sidebar Overhaul Eli sent again on Dec 22 is the same
as the copy already here, file for file.

A version ending in `-gn1.8.5` is GobboNet's copy, fitted to 1.8.5; the rest
are the authors' files as sent. To ship a changed copy later, change its
version too: the list offers UPDATE only when the version differs.

### MODS folds like CONFIG (Eli, Dec 22)

Every MODS section is now a `<details>` whose heading folds it, like CONFIG's:
YOUR MODS, THEMES, ENDORSED MODS, STYLESHEETS, SCRIPTS, CUSTOM MACROS and
LOADED EXTENSIONS. It uses CONFIG's own pieces: the ▸ ▾ heading rules in
`css/18-config-sections.css` (each heading keeps its own look) and
`sectionRemember` / `sectionRestore` from `js/18-utils.js`, so each section
stays as it was left on that device (`gobbonet.mods.open.<name>`), and a fold
from code is never taken for the user's choice. LOADED EXTENSIONS starts
closed, the rest open. The sections keep their ids and classes, which themes
style. OPEN MODS on a broken mod's notice unfolds YOUR MODS. The My extensions
switch stays where it was, above STYLESHEETS.

Steal Your Heart's staged MODS panel hides some headings behind its tabs; its
bundled copy keeps a section open wherever its heading is hidden, so nothing
can be folded out of reach.

### Where it lives

- `internal/themes/files/<id>/` — each theme's files and a `mod.json` (id,
  name, version, author, description, files). Embedded in the binary.
- `internal/themes` — reads them, with each file's SHA-256.
- `GET /theme-list.json` — the themes marked new / installed / update / taken,
  without their text (Steal Your Heart alone is 3.7 MB).
- `POST /theme-list/install {id}` — this PC only; installs through the same
  `mods.Store.Install` as the endorsed list, with origin `bundled`.
- `chat.html` `#themes-section`, `js/19-extensions.js` `loadThemeList`,
  `renderThemeList`, `installTheme`.

## What was checked

Every file was read for network calls, `eval` or code built at run time,
storage and credential reads, and anything that sends data out.
**No malware was found.**

- **Steal Your Heart** carried the author's test bench, switched off: on a
  page under `/bench/` it posted readings (including the graphics card's name)
  to `/__persona/lab` and could load `lab.js`. GobboNet has neither, and the
  bundled copy switches the bench off for good (`labHere()` returns false). Its
  worker is built from its own functions; its pictures are `data:` URLs from its
  own files; it keeps its settings in localStorage (`personaSketch`).
- **Gobbo Glamour** fetched Google Fonts when its TYPE section opened, and put
  an `@import` of Google Fonts into themes it exported. That broke GobboNet's
  fully offline promise. Eli: *substitute the online font for an appropriate
  offline one.* The bundled copy offers 13 looks made only from fonts the
  device already has (Clean sans, Book serif, Code mono, Typewriter, Comic…),
  imports nothing, and maps the 24 Google Fonts the original offered to the
  nearest look, so a theme saved with one still looks close and stays offline.
  A font typed by name is used if the device has it. Its sample chat creates
  and removes sample threads only when asked.
- **Palette Picker** uses localStorage, and the clipboard only on SHARE.
- **Sidebar Overhaul** keeps its settings in GobboNet's state and
  localStorage, and escapes every name it writes into the page.
- **The stylesheets** load nothing: no outside `url()` or `@import`.
- With characters, personas and threads named
  `<img src=x onerror=…>`, no theme ran the name as code (home, every thread,
  each theme's own panel, MODS, CONFIG), checked against a control that does.
- `internal/themes/themes_test.go` fails the build if any theme gains a link to
  Google Fonts, an outside `url()` or `@import`, or a fetch of an outside
  address.

## Fitted to 1.8.5

Each change is a block at the end of the author's file headed *GobboNet 1.8.5
additions (bundled copy, added by GobboNet)*; delete the block to get the
original back. The two changes inside JS files are marked where they stand.

- **Gobbo Nosferatu** — the ▲ menu opened behind the messages: the message
  dock's notched `clip-path` cut it off. The notch is drawn on a layer behind
  the dock instead (same look). The ▲ and ▾ menus get its crypt style; CONFIG's
  dropdowns (voice, workflow, model, prompt) get a solid background and their
  own arrow, so the chosen value is readable in every browser; an open ▾ menu is
  lifted above the next message. Its own sigil in the sidebar and on the home
  screen is replaced by GobboNet's regular icon with a red-and-black filter
  (Eli, Dec 22), served by GobboNet itself, so still nothing from the internet.
- **Steal Your Heart** — the same `clip-path` problem on its slanted bar, fixed
  the same way; the ▲ and ▾ menus in its ink-and-paper style; Web search, once a
  round icon button in the bar, is styled as a row of the ▲ menu; THEMES sits
  under its MODS panel's GET MORE tab with the endorsed list, each with its
  heading, and a theme's card says it came with GobboNet. Its CONFIG menu
  already reaches RESTART, ComfyUI and Voice.
- **Light Mode** — button labels were dark brown on brown (its broad
  rules for any `div` whose class holds "ai", such as "main", won over its
  white button text), the ▲ and ▾ menus were unreadable, and CONFIG's search
  bar sat on a black strip. GobboNet's own colour names now point at the
  theme's colours, so the newer parts follow its palette; labels are white on
  brown again; the voice and ComfyUI text is in its main ink.
- **Game Boy** — on a phone, a lane kept for another mod's tab dock, a wide
  bezel and a wide scrollbar left the chat about 100 pixels wide, with every
  button stacked. With no tab dock on the page the lane is given back, and the
  bezel, scrollbar and buttons are slimmer under 700 px.
- **Gobbo Glamour** — the offline fonts above.
- **Palette // Rainbow Connection** and **Sidebar Overhaul** work in 1.8.5 as
  they are.

Every theme was screenshotted in the 1.8.5 build at 1280×800 (home, ▲ menu, ▾
menu, CONFIG's RESTART, ComfyUI and Voice, MODS > THEMES, its own panel) and at
390×844 (a chat, the ▲ menu, the sidebar, CONFIG).

## Left as the authors made them

- Game Boy's CONFIG labels are red on green, as on the desktop.
- Palette's PALETTE tab and Glamour's GLAMOUR tab sit on the right edge on a
  phone too, over the edge of the chat.
- The Informant does not know THEMES yet (its notes are at their size limit).

## Tests

- `internal/themes/themes_test.go` — all seven present, sorted, each file's
  SHA-256 and size right and under 5 MB; nothing goes online; a `-gn1.8.5`
  copy marks what it changed.
- `internal/server/themelist_test.go` — list and install from the PC, origin
  `bundled`, the served file is the bundled one, a reinstall keeps the off
  switch; a phone can look but not install; an unknown id or a path is refused;
  a hand-made folder is `taken` and never overwritten.
- `tests/test-mods.mjs` part H — the THEMES list, INSTALL / UPDATE /
  INSTALLED, a placeholder credit, a phone, an older program.
