# Character editor and CONFIG: Standard and Advanced

Asked for on 11 December 2026 (from Discord requests): "Split character
cards into standard [always visible but collapsable] and advanced
information, then do the same thing for the config menu".

## Character editor

- Two folding sections. **Standard** starts open: name, avatar, background,
  text colours, writing style and carousel, personality, greetings, the lore
  switch, the model for this character, starting lore, the RAG storybook and
  memory files.
- **Advanced** starts folded: Compression Model and the card's own lore
  prompt (moved down from between Starting Lore and the storybook), custom
  code and card tools, context and reply length, samplers, banned phrases,
  logit bias and Auto Reroll.
- So nothing switched on runs unseen, Advanced's heading says what is on
  inside it, folded or not: "On here: custom code, auto reroll". It follows
  edits as they are made.
- Every field kept its id and handler. Saving, export, the unsaved-changes
  guard and import read them exactly as before; no card data changed.
- GO TO AUTO REROLL (under Banned Phrases) opens Advanced first.

## CONFIG

- The four standard sections (Basics, Characters & Chat, Model &
  Performance, Devices & Network) now fold from their headings and start
  open. Advanced still starts folded.
- Search opens a folded section that has a match, and clearing the search
  puts every section back the way it was.
- The tour opens a folded section before pointing into it.

## Both

- How a person leaves each section is remembered on this device
  (localStorage keys `gobbonet.card.open.standard|advanced`,
  `gobbonet.cfg.open.<section>`; CONFIG's Advanced keeps its old key, so
  anyone who had it open still does). Opening a section from code (search,
  the tour, GO TO AUTO REROLL) is not remembered as a choice.
- One heading style for both (▸ / ▾ before the title).

Files: chat.html, css/18-config-sections.css, js/18-utils.js (sectionSetOpen,
sectionRemember, sectionRestore, revealCollapsed), js/15-cards.js,
js/25-tutorial.js, js/03-generation.js, tests/test-folding-sections.mjs, and
four tests that read the old layout (config-sections, lore-prompt,
memory-files, lan-panel).
