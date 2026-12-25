# 1.8.5: approved mods show in MODS and install

## What was wrong

Since 1.7.9, BROWSE ENDORSED MODS asked goblincorps.com for
`gobbonet_mod_list.json`. That file was never put up: the extras page
(goblincorps.com/gobbonet_extras) builds its collection from `catalog.json`.
So the list came back empty, or as "could not be reached", and no approved
mod ever reached the MODS panel.

## What changed

- **`internal/mods/sitecatalog.go` (new):** reads `catalog.json`, the same
  file the extras page shows. Each item of type `mod` becomes a row in
  ENDORSED MODS:
  - `title`, `summary` and `creatorName (@creatorTag)` are its name,
    description and author.
  - `updated` is its version, so a newer date on the site shows as UPDATE.
  - A style sheet or a script is told apart by the item's tags (`css`,
    `style sheet`, `script`, `js`...) and, without one, by its text.
  - `audience` other than `all` is marked 18+ and stays covered until the
    viewer says they are 18 or older, as before.
  - A script that calls `gobbo.on`, `gobbo.tool` and so on is character
    code: it is listed with a note to paste it into a card's Custom Code,
    and is not installed as a page mod, where it would do nothing.
  - Prompts, character templates and `example` items are left out for now,
    with a note.
- **`internal/mods/endorsed.go`:** the default list is
  `https://goblincorps.com/catalog.json`. The catalog carries each mod's text,
  so INSTALL writes that text into the mods folder and goes online for
  nothing else. The cached copy keeps the text too, so a mod can be installed
  from the last copy when the site is down. The 1.7.9 list format still works
  for anyone who points `mod_list_url` at their own list. The mod text is not
  sent to the browser with the list. The list may now be up to 8 MB.
- **`internal/config`:** a `config.toml` that names the old address is read
  as `catalog.json`, so nobody has to edit anything. Any other address, or an
  empty one that switches the list off, stays as the user set it. New configs
  are written with `catalog.json`.
- **MODS panel:** a dated mod shows "(updated 2026-09-20)" in place of a
  version number, and "you have the 2026-09-20 version" when an update is
  offered. A row that cannot be installed starts "This one…". The tip under
  ENDORSED MODS says where the list comes from.
- **`docs/ENDORSED-MODS.md`:** describes `catalog.json` and how each field is
  used; the older list format is kept below it.

## Tests

- `internal/mods/sitecatalog_test.go`: the catalog's shapes (prompt, style
  sheet by tag, IIFE script, character code, untagged CSS and JS, 18+,
  example), bad and duplicate items, install with no network, an update by
  date, and fetch then cache with the text kept.
- `internal/server/modlist_catalog_test.go`: `/mod-list.json` from a
  catalog, no mod text in the response, install with no second request,
  character code refused.
- `internal/config/modlist_test.go`: the default and the old address moved.
- `tests/test-mods.mjs`: dated versions and the character code note.
