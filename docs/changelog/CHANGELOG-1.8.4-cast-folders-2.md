# Cast folders — the home screen, and dragging

Follows CHANGELOG-1.8.4-cast-folders.md.

## The change

- **Your characters on the home screen** now shows the same folders as CAST.
  Each folder is a row with its name and count; click it to open or close it.
  Open and closed is shared with CAST, so closing a folder in one closes it in
  the other. Characters in no folder are listed last, under NO FOLDER. With no
  folders the list looks exactly as it did.
- **Dragging in CAST.** A character or persona can be dragged:
  - onto a folder's header, to put it in that folder;
  - onto NO FOLDER, to take it out of its folder;
  - onto another character or persona, to put it just above or below that one
    (a line shows which), in that one's folder.
  Characters only drop among characters and personas among personas. Once
  there are folders, NO FOLDER is always shown, even when everything is filed,
  so there is somewhere to drag an entry out to.
- On a touch screen, where dragging doesn't start, the Folder button and the
  arrows still do the same things.

## Tests

`tests/test-cast-folders.mjs` gained sections H (dragging) and I (the home
screen); 96 checks.
