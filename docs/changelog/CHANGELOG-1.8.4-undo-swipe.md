# Swipe the UNDO popup away

Asked for on 11 December 2026 (from Discord requests): "Swipe away from undo
button so we can ignore it if we want".

The UNDO popup after a delete can now be dismissed instead of waiting out its
ten seconds:

- Drag it sideways past a third of its width, or down about 50px, or flick
  it, and it slides off and fades. A short drag springs back.
- Mouse, pen and touch all work (pointer events). `touch-action: none` on
  the popup so a phone gives the drag to it, not the page.
- A new x button beside UNDO does the same, for a keyboard or anyone who
  can't swipe.
- Dismissing only hides the popup (Eli's choice, 11 Dec 2026). Nothing else
  changes: the delete is still pending, Ctrl+Z still undoes until the ten
  seconds run out, the sync push stays held until then, and then the delete
  becomes final as usual. (The first cut made a swipe final at once; Eli
  asked for hide-only.)
- A tap on UNDO still undoes. A drag that starts on UNDO never presses it
  (the click that ends the drag is swallowed, only within 400ms of it).
- The next popup comes back in place.

Files: js/18-utils.js (undoDismiss, _undoWireSwipe), css/13-components.css,
tests/test-undo-swipe.mjs.
