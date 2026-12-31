# 1.8.5 — somewhere for mods to keep their settings (#87)

## What was happening

GobboNet gave mods nowhere to keep settings, so most used `localStorage`: gone
when site data is cleared, different on every device, and not in a backup. Adding
a key to a backup file by hand did not help, because the import takes only the
fields it knows.

## The change

`window.GobboNet.modData`, with `get(id)`, `set(id, value)` and `remove(id)`. One
JSON value per mod, in `state.modData`, separate from CONFIG's `state.settings`.

- It is saved with the chats, synced through `/state` and carried by the full
  backup. Importing a backup replaces it; one from before this leaves it alone.
- PURGE ALL clears it, says so when it asks, and UNDO puts it back.
- Mods already load after the state is restored, so `get()` works from a mod's
  first line.
- A change re-sends the settings half of the state, so one mod may keep 256 KB of
  JSON and all of them 2 MB, and setting what is already kept sends nothing.
- `set` throws when it cannot keep something, rather than failing quietly.
- It is data only. Mods' code still never travels in `/state`.

No server change: `PUT /state/meta` already stores the fields it is given.
`docs/MOD-DATA.md` is the page for mod authors, including moving out of
`localStorage`.

## Left alone

- **Existing mods**, the bundled themes included, keep using what they use until
  their authors move them. Sidebar Overhaul's `state.settings.sidebarOverhaul`
  still works.
- **Removing a mod keeps its data**, so putting it back finds its settings.
- **A device still on an older page** drops mod data from the PC's copy when it
  saves its settings, as it does any field it does not know.

## Tests

`tests/test-mod-data.mjs` runs the real files: the three calls, what is refused,
the trip through sync and a restore, backup, import, PURGE ALL and UNDO.
