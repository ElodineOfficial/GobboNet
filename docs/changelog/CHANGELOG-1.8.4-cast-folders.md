# Cast — folders for characters and for personas

## What was happening

Chats could be sorted into folders in the sidebar, but characters and
personas were one long list each in CAST. Groups put several characters in
one chat; they were never a way to sort the list.

## The change

CAST has a **+ FOLDER** button beside CHARACTERS and another beside PERSONAS.
Characters and personas have separate folders.

- **+ FOLDER** makes a folder and puts its name up for editing.
- Each character and persona has a **Folder** button. It lists No folder and
  every folder of that kind, with a box at the bottom to type a new folder's
  name and file it there in one go.
- A folder shows its header (name, count, ✎ rename, × delete) and its members
  under it. Click the header to close or open it. Everything not in a folder
  is listed last, under NO FOLDER.
- The ▲▼ arrows move an entry within its own folder. The order is the same
  list as before, so a character keeps its place when it is filed.
- Deleting a folder keeps what was in it, back in no folder, with UNDO.
- With no folders, CAST looks exactly as it did.

Folders are saved and synced with the characters and personas. The
Characters and Personas exports, and saving one character, carry the folders
in use. On import, a character or persona goes into the folder it came from:
one already here keeps it, then a folder with the same name, otherwise the
folder is made. Full backups carry both lists; resetting characters or
personas clears their folders, with UNDO.

Stored as `state.cardFolders` and `state.personaFolders`, named by
`folderId` on each character and persona.

## Tests

`tests/test-cast-folders.mjs` runs the real renderers, reorder engine and
folder actions in a fake DOM, and checks storage, sync, export and import.
`tests/test-group-chats.mjs` now allows the new keys in the two lists it
checks.
