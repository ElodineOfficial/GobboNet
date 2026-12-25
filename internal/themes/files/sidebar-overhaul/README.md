# Sidebar Overhaul

*A GobboNet mod by **Cringelord**. Version 0.13.0. Needs GobboNet 1.8.0 or newer.*

Sidebar Overhaul turns GobboNet's sidebar into the one place for your characters, their chats, your groups, scheduled tasks and personas. Each character holds its own chats. Chats open as the character they belong to and the persona you last used in them. It works the same on a phone as on a PC.

It changes nothing in GobboNet itself. Switch it off and the stock sidebar is back.

---

## What you get

### Four sections

**CHARACTERS, GROUPS, SCHEDULED and PERSONAS**:

- **Opening and closing:** each section opens and closes from its header, and the one holding your current chat opens by itself.
- **Resizing:** drag the line between two sections to resize them. Double-click the line to put the sizes back.

### Importing characters

📥 in the CHARACTERS header imports SillyTavern / TavernAI cards (.png, .json, .charx, or a .zip exported for Discord). You can pick several files at once.

- **One file** opens in the editor, but nothing is saved yet: it is not in the sidebar, not stored and not synced to other devices until you press SAVE. Cancel, or opening another character instead, drops it, and UNDO is offered for 10 seconds. Reloading or closing the page before SAVE leaves nothing behind. The CHARS window's own IMPORT CARD works the same way.
- **Up to 20 cards** open a review window. Open any card to check or change its name, writing style, personality, greetings and starting lore, and untick any you don't want. Nothing is saved until SAVE ALL.
- **More than 20 cards** are too many to review there. You are told how many will be imported as they are, and asked once.

Files that are not character cards are listed and skipped. A whole batch can be undone for 10 seconds after it is saved, and imported cards always arrive with their custom code switched off.

### Character and group tiles

Each tile shows the picture, the name, and the start of the character's writing style. A group's tile shows who is in it, and its picture holds up to four members' faces. The buttons are always there:

| | |
|---|---|
| 💬 | Start a new chat |
| ✍️ | Edit. Delete, copy and export are in the edit window. |
| 📌 | Pin to the top of the section |
| 📁 | New folder for this character's chats |
| AZ / 🕒 | Sort its chats A–Z, or by last used |

Tap a tile to show or hide its chats.

### Chats

Each chat has a line of buttons under its name: ✏️ rename, 📌 pin, 📁 folder, 🏷️ tags, 📤 export, 🔀 move to another character, 🗑️ delete (with UNDO). On the right of that line are 💬 how many messages it has and 📜 the size of its lore.

A character with more than 50 chats shows the first 50 and a **Show more** button.

### Folders

There are two kinds:

- **Folders in a section** hold characters, groups or personas. Make one with 📁+ in the section header, and fill it with its **+** button or by dragging.
- **Chat folders** live inside a character or group.

Every folder has its own AZ / 🕒 buttons.

### Sorting

**AZ** and **🕒** (last used) appear on every section, folder and tile, and the one that is lit is the current order. Dragging things into your own order lights neither. Pressing AZ or 🕒 after that asks first, and offers UNDO.

### Drag and drop

- **Mouse:** press on a row and move.
- **Touch:** hold a row still for a moment, until you feel a short buzz, then move it. A quick swipe still scrolls.

What you can drag:

- **Characters, groups and personas:** reorder them, drop one onto a folder, drop one onto the section header to take it out of its folder, or into the pinned rows at the top to pin it.
- **Folders:** reorder them.
- **Chats:** reorder them, drop one onto a chat folder, or drop one onto another character or group to move it there. Moving a chat to someone else asks first.

Escape cancels a drag.

### Keyboard

- **↑ / ↓** move between rows.
- **Enter** opens a row.
- **Alt + ↑ / ↓** moves the selected row up or down, the same as dragging it.

### Scheduled tasks and personas

- **SCHEDULED** lists your scheduled prompts, soonest first. Tap one to open the chat it posts into; ✍️ edits it, 📋 copies it, 🗑️ deletes it. ⏰+ makes a new one.
- **PERSONAS:** tap one to speak as it from your next message. When the section is closed, its header still shows who you are speaking as.

### Elsewhere

- **Home screen:** keeps GobboNet's header and DEFAULT CHARACTERS. In between are four buttons: new character, group, scheduled task and persona.
  - Click the **GOBBONET** title in the sidebar to go home. The ⌂ in the top bar still works too.
- **Footer:** the footer buttons become one row (CONFIG, MODS, DATA, ABOUT, then the sync status). **⋯** opens them all as a grid.
- **Edit windows:** ✍️ and the "new" buttons open the editor directly, and SAVE or Cancel closes it again. Each editor has **COPY** next to DELETE. The character and group editors have their export buttons on a row above.

### Settings

**CONFIG > Characters & Chat** has a **Sidebar Overhaul** box. Like the rest of CONFIG, changes apply when you press SAVE.

- **Sections:** show or hide GROUPS, SCHEDULED and PERSONAS. CHARACTERS always shows.
  - A hidden section's things are still there: the **SCHED** button comes back to the footer for scheduled tasks, and **CHARS** for groups and personas.
  - GROUPS still shows while the chat you are in is a group chat.
- **Ask before moving a chat to another character or group:** on by default.
- **Compact tiles:** no writing-style preview and a smaller picture, so more characters fit.
- **Chat buttons on the open chat only:** the other chats shrink to one line, with their 💬 and 📜 numbers beside the name.
- **One-row footer:** switch it off to get GobboNet's usual footer grid back.
- **Thin section headers:** the CHARACTERS, GROUPS, SCHEDULED and PERSONAS headers take less height, so more of your list fits. A phone held sideways always gets them, whatever this box says, and goes back to full-height headers when you turn it upright.

Sections and the move question follow you to every device. The last four are for this device only, so a phone and a PC can differ.

---

### With Gobbo Glamour

Gobbo Glamour's **SAMPLE CHAT** button would put its sample chats under whichever character you have open. With this mod, they go to a **Theme Sample** character of their own instead, with no greeting or linked model. **REMOVE SAMPLE** takes the character away again, unless you have given it chats of your own. Tiles, folder rows and sections each have their own name in Glamour's PICK ON SCREEN (for example *So tile char*, *So owner char*, *So pane char*), so a character tile can be styled apart from a persona tile.

---

## Install

1. Put the `sidebar-overhaul` folder in GobboNet's `mods` folder, or install it from **MODS > ENDORSED MODS** if it is listed there.
2. In **MODS** on the PC that runs GobboNet, switch **Sidebar Overhaul** on.
3. Reload the page.

### Coming from the Character Folders mod

This mod replaces Character Folders, but it does not bring its folders in, because the two work too differently. Make new folders with 📁+ in the CHARACTERS header, then switch Character Folders off and reload.

### Folders from the stock sidebar

Folders you made in GobboNet's own sidebar, before this mod, don't belong to any one character, and one folder can hold chats from several characters. Until you choose otherwise, the mod leaves them exactly as they are and shows such a folder under **every** character that has a chat in it. A folder holding chats from three characters appears three times.

When that happens, a note at the top of CHARACTERS offers two choices:

- **Split by character** gives each of those characters its own folder with the same name and the same chats. A folder whose chats all belong to one character is simply given to that character. Nothing is deleted, and UNDO is offered for 10 seconds.
- **Leave as is** hides the note and changes nothing.

Before splitting, the mod records exactly how your folders were. **DATA** has a **Sidebar Overhaul: stock folders** section to manage that record:

- **Split by character:** the same as the note's button, for later.
- **Download backup:** saves the record as a file. Before any split, it saves your stock folders as they are now.
- **Restore stock folders:** puts the original folders back exactly as they were, with the same chats in them, and removes the per-character copies.
- **Restore from file…:** does the same from a downloaded backup, for example after reinstalling the mod.
- **Delete all stock folders:** for when you have a lot of them and don't want them. It asks first, then offers UNDO for 10 seconds. The chats in them are kept, just not in a folder. The folders are recorded in the backup first, so **Restore stock folders** can still put them back.

## Switching it off

Switch it off in **MODS** and **reload the page**. A mod that has already run stays loaded until the page is reloaded. That is how GobboNet mods work, not something this mod can change.

Your characters, chats, groups and personas are GobboNet's own and are never changed in a way the stock sidebar can't read. Two things carry over:

- **Chat folders** made in this mod still show in the stock sidebar. If you split your stock folders and want them back the way they were, use **Restore stock folders** in DATA *before* switching the mod off.
- **Orders you dragged** for characters, groups and personas are GobboNet's own order, so the CHARS window shows them too.

## Privacy

Nothing leaves your machine. The mod makes no network requests.

- **Folders, pins, sort choices, which sections show, and the stock-folder backup** are kept in GobboNet's settings, so they sync to your other devices like everything else.
- **Which sections and tiles are open, section sizes, and the three "on this device" settings** are kept in this browser only.

## Known limits

- **The guided tour and the Gobbonet Informant** describe GobboNet's stock sidebar, with + THREAD, HOME, and the CHARS and SCHED buttons. Those buttons are hidden, not removed.
- **Groups** are GobboNet 1.8's own groups. The older community Group Chat mod is not supported.
- **Older GobboNet:** on versions before 1.8.0 the mod does not start and leaves the stock sidebar alone.

## Changes

The full history, with dates, is in [CHANGELOG.md](CHANGELOG.md).

- **0.13.0:** thin section headers, as a CONFIG choice, and always on a phone held sideways, where the characters list used to be too short to show one whole tile.
- **0.12.0:** works better beside the Gobbo Glamour theme editor. Without it, nothing looks or behaves differently.
  - SAMPLE CHAT goes to its own Theme Sample character, not the character you had open.
  - Picking SAVE on screen in an unsaved import's editor no longer keeps the import.
  - Picking things in the open ⋯ footer grid leaves it open, and picking never starts a drag. Escape during a drag no longer also closes Glamour's rail.
  - Glamour's spacing reaches chat rows and the footer. Each kind of tile, folder row and section can be styled on its own.
  - Hover and open-tile shading follows the theme's text colour, so it shows on light themes. Square buttons stay square at any roundness, emoji no longer pick up a glow, and big footer text grows the row instead of spilling out.
  - The import review window stacks like GobboNet's own windows, so Glamour's rail stays usable over it.
- **0.11.1:** a single import is now held, not saved, until you press SAVE. 0.11.0 still saved it the moment it was read and only took it out again on Cancel.
- **0.11.0:** 📥 imports several characters at once, with a review window for up to 20. A single import is kept only when you press SAVE in its editor.
- **0.10.1:** importing a character from the 📥 button no longer fails now and then. If the sidebar refreshed while the file picker was open, the file you picked was dropped without a word.
- **0.10.0:** **Delete all stock folders** in DATA. It keeps their chats, and Restore can put the folders back.
- **0.9.1:** importing a character from the CHARACTERS header opens it in the editor, as the CHARS window's own import does.
- **0.9.0:** a Sidebar Overhaul box in CONFIG: hide sections, compact tiles, chat buttons on the open chat only, the move question, and the one-row footer.
- **0.8.0:** folders from the stock sidebar can be split by character, with a backup you can download and restore (a note in CHARACTERS, and a section in DATA). Nothing is deleted.
- **0.7.2:** adding a character, group, persona or chat to a closed folder leaves the folder closed.
- **0.7.1:** a closed section takes up only its header; dividers show only where they can resize something.
- **0.7.0:**
  - Keyboard moves (Alt+↑/↓).
  - Long chat lists show 50 at a time.
  - Faster with large libraries.
  - Theme fixes, a GobboNet version check, and a cleaner switch-off.
- **0.6.0:**
  - Drag and drop, with long-press on touch.
  - Moving a chat to someone else asks first.
  - The CHARS button left the footer.
- **0.5.x:**
  - New home screen, the SCHEDULED section, and the sidebar title as the home link.
  - COPY and the export buttons in the edit windows.
- **0.4.0:** the edit window opens straight on the editor and closes after saving.
- **0.3.0:** the PERSONAS section and the one-row footer.
- **0.2.0:** tiles with pictures and always-visible buttons, and the AZ / 🕒 sort buttons.
- **0.1.0:** first version: sections, chats under their characters, and folders.
