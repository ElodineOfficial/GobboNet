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
- A change re-sends the settings half of the state, so one mod may keep 256 K
  characters of JSON and all of them 2 M, and setting what is already kept sends
  nothing.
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

## Hardened after independent review

Before the PR, the committed branch went to a panel of thirteen models from
different vendors, one at a time, each with read-only tools on the checkout.
Four answered; nine did not — five command-line lanes exited without starting,
two named models OpenRouter has retired, one host that does not resolve, and one
key that was refused. What the four found and what changed, and what was
declined, below. Every claim was checked against the code before it was acted
on.

- **An id the page took and the server could never have** (three lanes). A mod
  folder's name is `idRe` in `internal/mods/mods.go` *plus* "no `..`":
  `ValidID` is both halves. The page had only the shape, so `a..b` was a mod id
  here and could never be a folder there — the page would keep, sync and back up
  data no installed mod could ever read. There is now one predicate,
  `_modDataIdOk` in `js/04-state.js`, used by `normalizeModData` and by
  `_modDataId` in `js/19-extensions.js`, and the test holds the page *and* the
  server source to the `..` rule, so neither can drift alone.
- **A value JSON quietly changed was kept as changed** (checked against the
  code). `set(id, { score: NaN })` kept `{"score":null}`, `{ cb: () => 1 }` kept
  `{"cb":null}` and `{ a: undefined }` kept `{}`. A mod reading its own settings
  back got a null or a missing key with no way to know it had lost something.
  `set` now refuses a value holding a nested `undefined`, function, symbol or
  non-finite number, and says where in the value it found it. The docs now also
  say what JSON makes of everything else it accepts, so a mod is not surprised by
  a `Date` coming back a string or a `Map` an empty object.
- **Data over a limit locked every later `set` out, with a message that did not
  say how out** (three lanes). The limits are only checked when a mod writes, so
  data arriving over one — a backup, or a device that kept more before a limit
  was lowered — is kept rather than dropped, and so stays over it; every later
  `set` then threw a `RangeError` naming neither the total nor a way out. The
  error now says how much is there, names the mods over 256 K on their own, and
  says `remove()` is the way. One such mod is named as over the limit on its
  own; several are named as each over it. `docs/MOD-DATA.md` says the same.
- **`remove()` could not tell a mod anything.** It answered `false` for an id
  that was not there before it checked whether GobboNet could save at all, so a
  mod handed `false` could not tell "there was nothing to forget" from "this was
  not kept". The writability check now runs first, and `docs/MOD-DATA.md` says
  `remove` throws when GobboNet cannot save.
- **"256 KB" and "2 MB" are characters, not bytes** (four sources). The limit is
  `json.length`, which counts UTF-16 code units, so an emoji counts as two.
  `docs/MOD-DATA.md` and this note now say characters.
- **"The trip through sync" overstated the test** (two lanes). No test talks to
  a server. What the suite holds is the shape the data takes on the wire
  (`redactedStateMeta()`), that the sync's fingerprint changes, and that shape
  fed back through `applyLoadedState`. The wording in `tests/README.md` and in
  the Tests section below now says that.
- **Three things the docs did not say.** A restore from the PC replaces
  `modData` outright, so a PC with none leaves a mod with none, while a backup
  import replaces it only when the file carries the field; an updated page that
  was already open does not push its mod data until its next save; and `get`
  throws on a bad id, like the other two. All three are in `docs/MOD-DATA.md`,
  which also now says the checks are courtesies and not walls — a mod has the
  whole page at its disposal and can reach `state.modData` without them.

Declined:

- **A writability check on `get()`.** `get` reads what the page holds, and a
  store that cannot be written still answers from memory; throwing would tell a
  mod about a failure it is not hitting.
- **A `docs/INDEX.md` entry for MOD-DATA.md.** `docs/INDEX.md` is the old
  `chat.html` line-number translation table, not a doc index. `docs/README.md`,
  which is the index, already lists it.

Open for the maintainer: this note is filed under 1.8.5, and `VERSION` and the
`v1.8.5` tag already say 1.8.5. If a new feature belongs in the next version
rather than this one, this file and the PR's disclosure section need renaming to
1.8.6.

## Tests

`tests/test-mod-data.mjs` runs the real files: the three calls, what is refused,
the shape of the data on the wire and the fingerprint the sync watches, and a
restore, backup, import, PURGE ALL and UNDO. Nothing in it talks to a server.
