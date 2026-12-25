# Sidebar Overhaul: changelog

*A GobboNet mod by **Cringelord**.* Newest first. Dates are when the version was finished.

---

## 0.13.0 (2026-12-21)

**Thin section headers.**

- A new choice in **CONFIG > Characters & Chat > Sidebar Overhaul**, under *On this device*: **Thin section headers**. The CHARACTERS, GROUPS, SCHEDULED and PERSONAS headers take less height, so more of your lists fit on screen. On a touch screen they are 30px tall instead of 44px, still easy to tap.
- A phone held sideways always gets thin headers, whatever the box says. Before, the characters list there was too short to show even one whole character, even with every other section closed. Turn the phone upright and the headers go back to full height, without a reload.
- Like the other look choices, it is per device, so your phone and your PC can differ.

## 0.12.0 (2026-12-21)

**Works better beside Gobbo Glamour, the theme editor.** Without Glamour, nothing looks or behaves differently.

- **SAMPLE CHAT** no longer files Glamour's six sample chats under whichever character you had open. That would have used that character's greeting and model. The chats now go to a **Theme Sample** character of their own, with no greeting and no linked model. **REMOVE SAMPLE** takes that character away again, unless you have given it chats of your own or put it in a group. Your character from before comes back as the active one.
- Using **PICK ON SCREEN** on the SAVE button of an unsaved import's editor no longer keeps the import by accident. Cancel still drops it.
- Picking a button in the open ⋯ footer grid leaves the grid open. Picking never starts a drag. Pressing Escape during a drag cancels the drag only, and no longer also closes Glamour's rail.
- Glamour's spacing settings now reach chat rows and the footer.
- Each kind of tile, folder row and section has its own name in PICK ON SCREEN (for example *So tile char*, *So owner char*, *So pane char*), so a character tile can be styled apart from a persona tile.
- Hover and open-tile shading follow the theme's text colour, so they show on light themes.
- Square buttons stay square at any roundness. Emoji no longer pick up a blurry glow. Big footer text makes the footer row taller instead of spilling out.
- The window for importing several characters sits at the same level as GobboNet's own windows, so Glamour's rail stays usable over it.

## 0.11.1 (2026-12-14)

- A single imported character is now **held, not saved**, until you press SAVE in its editor. 0.11.0 still saved it the moment it was read and only took it out again on Cancel. A held character never reaches your other devices. Closing the tab or reloading before SAVE leaves nothing behind.

## 0.11.0 (2026-12-12)

**Import several characters at once.**

- 📥 in the CHARACTERS header now takes several files at once: SillyTavern and TavernAI .png, .json, .charx and .zip.
- Up to 20 characters open in a review window: one character at a time, each with a box to leave it out, then **SAVE ALL**, with UNDO. Files that cannot be read are listed as skipped. More than 20 are imported as they are, after one question.
- A single import is kept only when you press SAVE in its editor. Cancel, or opening another character instead, drops it, with UNDO.

## 0.10.1 (2026-11-23)

- Importing a character from 📥 no longer fails now and then. If the sidebar refreshed while the file picker was open (it does every few seconds on the home screen, and whenever another device syncs), the file you picked was dropped without a word.

## 0.10.0 (2026-11-16)

- **Delete all stock folders**, in DATA, for people with a lot of folders from GobboNet's own sidebar. It asks first, keeps every chat (they become unfiled), and offers UNDO. **Restore** can put the folders back later.

## 0.9.1 (2026-11-14)

- Importing a character from the CHARACTERS header opens it in the editor, as the CHARS window's own import does.

## 0.9.0 (2026-11-13)

**Settings in CONFIG.** A Sidebar Overhaul box in CONFIG > Characters & Chat:

- Show or hide GROUPS, SCHEDULED and PERSONAS. A hidden section's things stay reachable: the SCHED button comes back to the footer for scheduled tasks, and CHARS for groups and personas.
- Ask before moving a chat to another character or group.
- For this device only: compact tiles, chat buttons on the open chat only, and the one-row footer. Switch the footer option off to get GobboNet's usual footer grid back.

## 0.8.0 (2026-11-13)

- Folders from GobboNet's own sidebar can be **split by character**: each character gets its own copy holding only its chats. A note at the top of CHARACTERS offers it, and DATA has a section to split, download a backup, and restore. Nothing is deleted.

## 0.7.2 (2026-11-13)

- Adding a character, group, persona or chat to a closed folder leaves the folder closed.

## 0.7.1 (2026-11-13)

- A closed section takes up only its header. Dividers show only where they can resize something.

## 0.7.0 (2026-11-13)

- **Keyboard:** ↑/↓ moves between rows, Enter or Space opens one, and Alt+↑/↓ moves the focused row, like dragging it.
- Long chat lists show 50 at a time, with a "Show more" button.
- Faster with large libraries.
- Fixes for themes, including Steampunk.
- A GobboNet version check: on versions before 1.8.0 the mod does not start and leaves the stock sidebar alone.
- Switching the mod off puts everything back more cleanly.

## 0.6.0 (2026-11-13)

**Drag and drop.**

- Drag characters, groups and personas to reorder them or put them in folders. Drag chats to reorder them, into chat folders, or onto another character or group.
- On touch, hold a row still for a moment, then move it. A touch that moves straight away scrolls as usual.
- Moving a chat to someone else asks first.
- The CHARS button left the footer.

## 0.5.1 (2026-11-13)

- 📋 copies a scheduled task.
- The edit windows got a COPY button and a row of export buttons.

## 0.5.0 (2026-11-13)

- A new home screen, with four big buttons: new character, group, scheduled task and persona.
- The **SCHEDULED** section, soonest first: tap a task for its chat.
- The GOBBONET title at the top of the sidebar takes you home.

## 0.4.0 (2026-11-13)

- ✍️ and the "new" buttons open straight on the editor, and the window closes after saving, cancelling or deleting.

## 0.3.0 (2026-11-13)

- The **PERSONAS** section: tap a persona to speak as it from your next message.
- The footer became one row that scrolls sideways, with ⋯ for the full set of buttons.

## 0.2.0 (2026-11-13)

- Tiles with a round picture, the name, and buttons that are always visible.
- Groups show up to four member faces.
- **AZ** and **🕒** quick-sort buttons in place of dropdowns.
- 📌 pins a tile to the top of its section.

## 0.1.0 (2026-11-13)

- CHARACTERS and GROUPS sections in place of the conversation list. Each character and group holds its own chats.
- A chat opens as the character it was made with and the persona last used in it.
- Folders at both levels: folders of characters (or groups, or personas) in a section, and folders of chats inside each character or group.
