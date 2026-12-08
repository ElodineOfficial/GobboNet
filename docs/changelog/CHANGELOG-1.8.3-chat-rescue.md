# 1.8.3 — chats no longer vanish from every device, and RECOVER brings them back

## What was asked

The maintainer, on the morning of 2026-12-08: "Are we seeing a bug where
threads on mobile vanish? I've got character cards working just fine but soon
as I logged in this morning the chats were gone." Then: "We've GOT to make a
better rescue for the chat threads so this never happens again." Asked what
the PC should keep, the maintainer chose deleted chats for **7 days** and a
copy of the whole history from each of the last **3 days**.

## What was happening

Three faults, each needing the one before it.

**A page pushed before it had loaded.** Leaving a page (pagehide) runs a last
sync push. Until 1.8.2 it ran whenever the page left, including while the page
was still reading its chats back from the browser's storage at startup. With a
large history on a phone that read takes seconds, and until it finishes the
page holds the built-in empty state.

**A delete was worked out from what was missing.** The push deleted on the
server every chat in this browser's sync ledger that was not in the page's
memory. On a page that had not loaded, that was every chat, so the PC was sent
a DELETE for each, with the versions it held, and removed them all. The page
was gone before the answers came, so its ledger still named every chat.

**A device dropped any chat the server lacked.** On its next look, every device
saw its chats "unchanged here, gone from the server" and removed its own copy,
the phone included on its next load. Characters live in settings, which this
path does not delete, so they stayed: the shape of the report.

Reproduced both ways before changing anything:

- `tests/test-sync-no-loss.mjs` drives the real `js/06-state-sync.js`. On
  1.8.2 a page left mid-load sent `DELETE` for all three chats, and the PC,
  looking next, kept none.
- In Chromium against the released 1.8.2 server, with the phone's browser
  storage slowed to answer in 5 seconds and the page left after 1.5: the
  server went from three chats to none, and so did the PC.

The same test found a fourth fault: the push from a page that had not loaded
also sent its settings, which were the defaults, over everyone's. And on the
localStorage fallback, the hide flush during startup saved the empty state over
the stored history.

## The change

### On each device (`js/`)

- **Nothing goes to the server before the page has loaded**
  (`js/06-state-sync.js`, NOTHING GOES TO THE SERVER BEFORE THE PAGE HAS
  LOADED). Boot calls `settleSyncBoot()` once it has read the history back and
  settled the server check (`js/24-boot.js`); until then no conversation,
  delete, settings or seed is sent, and nothing is folded in from the server.
  A save made meanwhile is kept and goes then.
- **Nothing is saved while the history is being read back**
  (`js/05-persistence.js`, `stateLoading`): the hide and freeze flushes wait
  for the load.
- **Deletes are said, not inferred** (DELETES ARE SAID, NOT INFERRED).
  `deleteThread`, PURGE THREADS, PURGE ALL and a full-backup import record
  each chat they delete (`noteChatsDeleted`), and UNDO takes it back
  (`forgetChatsDeleted`). The push deletes exactly those, and only those. A
  note survives the page closing, keeps the version it was deleted at, and a
  fingerprint of the copy deleted, so a delete made before the device learned
  the server's version deletes the server's copy only if it is that copy.
- **A chat missing here comes back.** A chat in the ledger but not in the
  page, and not deleted here, is pulled back from the server instead of being
  deleted there.
- **A device drops a chat the server lacks only when the server says it was
  deleted** (its index now lists deleted chats). Any other missing chat is
  put back from the device's copy. Against an older server, which keeps no
  such list, no chat is ever dropped this way.
- A DELETE for a chat another device had already deleted was answered "no
  such resource" and retried on every push, with "chat conflict" showing for
  good; it now counts as done.

### On the PC (`internal/state/recovery.go`, `recovery_routes.go`)

Beside each history file, in a new `recovery/` folder:

- **Recently deleted.** Every chat taken out of a history -- a per-chat
  DELETE, a whole-history upload that leaves it out, a deleted backup -- is
  kept for 7 days, one file per chat, and no longer: when the server starts
  and then hourly, kept chats past 7 days are deleted, by the age in each
  file's name, so this needs no key and holds for a history nobody opens
  RECOVER for. A chat that cannot be kept is not deleted.
- **The record of deletes.** A per-chat DELETE is a person deleting that chat,
  and only it counts as one: `/state/index` lists those ids as `deleted` (ids
  and times, no content), kept for a year. A chat left out of an upload is
  kept but not recorded, so a device that still has it puts it back. A chat
  created, uploaded or put back again comes off the record.
- **Daily copies.** The first write to a history each day first copies the
  file as it stood; the newest 3 are kept. A copy is the file's own bytes,
  so it is encrypted exactly when the history is.
- Routes for all of it, each with `?profile=` like the rest (listed in
  `docs/state-integration.md`): list, put back, delete for good, empty;
  list the daily copies, compare one with the history, put chats back from
  it. Putting a chat back never replaces one: a chat whose id is live comes
  back beside it, as a copy with a new id and a name that says where it came
  from.

### DATA > RECOVER

A new section between DEVICE SYNC and PURGE: RECENTLY DELETED, with PUT BACK
and DELETE FOREVER for each chat and PUT ALL BACK and EMPTY for all; DAILY
COPIES, each with LOOK FOR MISSING CHATS, which lists the chats the copy has
that the history lost, and the chats that had more messages then, offered as
copies. After a chat is put back this device looks at once; the others pick it
up the next time they look. Names are written as text, never markup.

### Around it

- `gobbonet keyring init` and `gobbonet decrypt` seal and open the files in
  `recovery/` with the rest; `gobbonet doctor` sums them up in one line;
  `gobbonet uninstall` removes the folder.
- `docs/PURGE.md` lists the folder and how to remove it, and says that with
  DEVICE SYNC on PURGE ALL's deletes reach the server, like any delete
  (they did before too; PURGE.md said otherwise).

### What changes for you

- "Keep this device's data and overwrite the backup" (DEVICE SYNC) replaces
  the backup as before, but no longer deletes chats from your other devices:
  a chat only they have is put back by them. To delete a chat everywhere,
  delete it.
- A chat deleted with DEVICE SYNC off is not recorded, since there is nobody
  to tell. Turned back on and kept over the backup, another device that still
  has it puts it back.
- A chat deleted under 1.8.2 in the seconds before the update, whose delete
  had not reached the PC yet, can come back once. Delete it again.
- The chats lost on 2026-12-08 are in no recently deleted: that did not exist
  yet. A device that still holds them puts them back on its first look under
  1.8.3, as chats the PC lost.

## How it was checked

- **`tests/test-sync-no-loss.mjs`, new, 28 checks:** the incident end to end
  (no DELETE, the PC keeps its chats, the phone keeps its own); a hide, a
  freeze and a queued push before load; settings not written over; a page
  that loaded only some chats; deletes on purpose (UNDO, purge, a note that
  survives the page closing, every DELETE sent at once on the way out, a
  delete refused because another device added to the chat, a delete with no
  version on record checked against the server's copy); the server's record
  deciding what a device drops; an older server that keeps no record; a 1.8.2
  ledger; and a source check that nothing in `js/` removes a chat from the
  list without saying whether it is a delete. On 1.8.2's code 14 of its first
  22 failed, the incident among them.
- **`tests/test-recover-panel.mjs`, new, 10 checks:** the panel against a fake
  page and server: names as text, what each button sends, the sync-off and
  no-server cases, and the 7 days and 3 copies agreeing with the server's.
- **Seven suites adjusted** to load the page as boot does (`test-device-sync`,
  `test-sync-targets`, `test-sync-initialization`, `test-conversation-order`,
  `test-messages-survive`, `test-boot-resume`, `test-runtime-resources`);
  `test-messages-survive` also checks that nothing is saved while the history
  is read back.
- **Go, `internal/state/recovery_test.go`, new:** deletes kept and recorded;
  putting back, beside a live chat too; delete forever and empty (the record
  stays); an upload leaving chats out, and one that cannot be read; a deleted
  backup, and one deleted and emptied leaving nothing; 7 days, a year, the
  cap on the record, files the index lost, and the sweep that keeps to 7
  days unasked; a delete that cannot be kept not happening; daily copies
  taken before the day's first write, 3 kept; putting back from a copy;
  exact routes; and all of it again encrypted, with every file sealed.
  `cmd/gobbonet`: the keyring finds the recovery files and encryption seals
  them; uninstall removes them.
- **In Chromium against the real server:** the reproduction above on this
  build -- the server, the PC and the phone all keep their three chats; and
  RECOVER, 18 checks: a chat deleted on the phone leaves the PC, comes back
  with PUT BACK on the PC and then on the phone; another comes back from the
  day's copy; DELETE FOREVER. Looked at on a desktop and at phone width.
- **The update itself, 10 checks:** a phone and a PC synced under the 1.8.2
  release, then the same data folder and the same browser profiles on this
  build: nothing lost or deleted on the way, the 1.8.2 ledger read as it is,
  and a delete, its reaching the PC, and PUT BACK all working after it.
- **The console check** (`1.8.3-chat-rescue.js`, not in the zip): 26 of 26
  on this zip extracted over the 1.8.2 release. On the 1.8.2 release itself
  16 fail, including its replay of the incident against the page code that
  server serves, which sends a DELETE for all three chats.
- Go: every package's tests pass, `go vet` clean for linux and windows;
  JavaScript 80 of 80 suites; Python 45 of 45.

## Not done here

Not run on Windows, or on a real phone: the phone was Chromium with its storage
slowed. Encryption was tested in Go (every recovery file sealed, the keyring
commands), not through a browser on an encrypted install.
