# Keeping a mod's settings

*For mod authors. The code is MOD DATA in `js/19-extensions.js`.*

`localStorage` belongs to one browser at one address, and is gone when site data
is cleared. `window.GobboNet.modData` keeps a mod's settings with the chats
instead: they sync through the PC, are in the full backup, and come back when a
cleared browser is restored from the PC.

```js
const ID = 'my-mod';                       // your mod's folder name
const store = window.GobboNet.modData;

const settings = { tags: [], ...(store.get(ID) || {}) };

function addTag(tag) {
  const now = store.get(ID) || {};         // read again before a change
  store.set(ID, { ...now, tags: [...(now.tags || []), tag] });
}
```

| Call | |
|---|---|
| `get(id)` | A copy of what is kept, or `null`. |
| `set(id, value)` | Keeps `value`, anything JSON can hold except `null`, in place of what was there. Setting what is already kept does nothing. |
| `remove(id)` | Forgets it. `true` if there was something. |

- **It is ready when your mod runs.** GobboNet restores its state before it loads
  mods, so a plain `get()` on the first line works. There is nothing to await.
- **`set` throws** a `RangeError` over 256 KB of JSON for one mod or 2 MB for all
  of them together, a `TypeError` for a bad id or a value JSON cannot hold, and an
  `Error` when GobboNet cannot save at all. What was kept stays as it was.
- **Read again before you change it.** A restore, an import or PURGE ALL can
  replace the data while the page is open, and an old copy written back undoes
  that.
- **Save when something changes, not on a timer.** Each change re-sends the
  settings, characters and personas to the PC. Keep pictures out of it.
- **Settings, not secrets.** It is in the backup file, and readable by every
  device and every other mod.
- **Data, not code.** It can arrive from another device or from a backup file, so
  check it as you would any input: no `eval`, and no `innerHTML` with text from it.

## What belongs in localStorage

Whatever is about this device: which panes are open, a panel's height, a switch
that must not turn itself on elsewhere.

## Moving out of localStorage

```js
if (store.get(ID) === null) {
  const old = localStorage.getItem('my-mod-settings');
  if (old) {
    try { store.set(ID, JSON.parse(old)); localStorage.removeItem('my-mod-settings'); }
    catch (e) { console.warn('[my-mod] kept the old settings', e); }
  }
}
```

To run on a GobboNet without `modData` as well, test for
`window.GobboNet && window.GobboNet.modData` and fall back to `localStorage`.

## What to expect

- **The last device to save wins**, for the settings half of the state as a whole,
  as it does for CONFIG. An open page does not pick up another device's change to
  it; a restore from the PC does.
- **A device still running an older GobboNet page** does not know about mod data,
  and drops it from the PC's copy when it saves. Reload the page on every device
  after updating.
- **Removing a mod keeps its data**, so putting the mod back finds its settings. A
  mod that wants to offer a reset calls `remove`. PURGE ALL clears every mod's.
- **A full backup import replaces it.** A backup made before mod data existed
  leaves it alone.
