# 1.8.2 — messages that survive tabbing

## What was wrong

A message was safe once it reached this browser's IndexedDB or the PC
(`/state`), and both writes waited on timers: `saveState()`'s full write 250 ms
(`saveFullToIdb`), the push to the PC two seconds (`scheduleStateSync`). A phone
locking, an app switch or Chrome freezing a background tab stops timers, and a
frozen page can then be discarded with no `pagehide`. So:

- A message sent a moment before an app switch could exist only in the page's
  memory. A discard lost it.
- The hide handler saved only while a reply was being written, and only the
  conversation on screen (`saveState({ skipServerSchedule: true })`). A reply
  streaming in another chat had only its last 2.5-second checkpoint on disk.
- IndexedDB writes were left for the browser to commit when it next got round
  to it, which a frozen page may never let it do.
- A change waiting for the PC waited for its two-second timer. Only `pagehide`
  sent one with `keepalive`, and a phone rarely fires it before a discard.
- A reply's job id was saved only after its POST answered. A page frozen
  between sending the request and reading the answer came back with no way to
  find the job: the reply was written on the PC and never collected.
- A finished job was acknowledged (`DELETE /llm/jobs/<id>`) at once, before the
  reply was on disk here. A page lost in that moment had the reply nowhere.
- A page lost during the web search or the lore pass, before the reply began,
  came back with the message, no reply, and nothing to say so.
- A discarded page, opened again, pulled from the PC before picking up what it
  had left in flight.
- A schedule fired only if a check ran inside its exact minute. The check runs
  every 30 seconds while the page runs, so a locked phone, a frozen tab or a
  reply longer than the minute cost it the day.
- Browsers may clear a site's storage when the disk runs low, unless the site
  has asked them not to. GobboNet never asked.

## The change

**Committed writes** (`js/05-persistence.js`, COMMITTED WRITES).
`saveNow(thread, { record, meta })` writes one conversation, with a
device-local record or the settings if given, in one IndexedDB transaction,
commits it (`tx.commit()`), and resolves once it is on disk. It is used where
the moment matters: a message just added (with its turn's note), a reply's job
key before the POST, a reply settled, a lore entry folded in, a schedule sent.
It never writes back a conversation deleted meanwhile. `idbPut` and the full
snapshot commit too. The 250 ms debounce stays for everything else.

**Only what is unsaved, every time the page is hidden.** The stream feeder
marks its conversation dirty (`markThreadDirty`); a write clears the mark.
`flushNow()` writes the full save still waiting on its timer, every dirty
conversation, and the one a turn or a job is running in, and nothing else, so
a tab switch with nothing changed writes nothing. It runs on every
`visibilitychange` to hidden, not only while a reply streams, and on Chrome's
`freeze`. A push to the PC that is already waiting goes at the same moment,
with `keepalive` (`flushBeforeExit({ push: true })`). As before, none goes while
a reply is still being written, and a body over keepalive's 64 KB stays queued
for the next push or the next boot.

**Reply jobs by key** (`js/03-generation.js`). The job's key is committed with
the conversation before the POST (`thread.pendingJob = { key }`). If the POST's
answer is lost, the page finds the job by its key (`GET /llm/jobs?key=`, item
2) instead of starting another, and so does a page that comes back with a key
and no id (`resumePendingJobs`). A job the server never received was never
started: its empty reply is taken back and REPLY NOW offered.

**Acknowledged after saving.** A finished job is acknowledged only once a
committed write taken after its reply settled is on disk (`ackJobAfterSave`).
Until then the PC's copy is the one a reopened page would replay.

**The turn record and REPLY NOW** (`js/10-chat.js`). `beginTurn` writes a note
of the turn (what kind, and whether it wanted a web search) in the same
committed write as the message. It is this device's own: `meta` store,
`local:turn-pending` (localStorage `gobbonet_local_turn-pending` where
IndexedDB is unavailable), never synced, and PURGE ALL erases it. It goes when
the turn settles or is stopped. At boot and on every wake, a note left by a lost
page, in a conversation with no reply job or lore pass being followed that ends
in the message or an empty reply, shows under the message: "This reply wasn't
started — the page was closed before it began", with **REPLY NOW** (that turn
again, with the search it wanted) and **DISMISS**. Nothing is sent by itself.
A conversation answered after all, or deleted, drops its note.

**A discarded page picks up first** (`js/24-boot.js`). When
`document.wasDiscarded`, the page resumes its replies, lore passes and turns
before it reconciles with the PC.

**Schedules** (`js/22-scheduler.js`, WHEN A SCHEDULE IS DUE). A schedule is due
from its minute until it has fired that day, and fires once: at the next check,
or at once on a wake, which now checks schedules. Only a minute this page was
there to see counts: a page opened at noon does not send the 9:00 one, and one
made, changed, or arriving from another device for a time already past waits
until tomorrow.

Each device's page checks the schedules on its own, and which ones were sent
today (`lastFired`) goes to the PC but never comes back from it. The chats do.
So before sending one, a page that syncs pulls the PC's copy of the chats,
unless it already has in the last 30 seconds, and does not send a schedule
whose chat already holds today's run: a message marked `scheduled`, from its
minute on. A phone that slept through 9:00 while the PC sent it wakes, pulls,
finds it, and counts it as sent. A phone with no other device to send it sends
it. A pull that cannot get through sends nothing, and the next 30-second check
asks again. `reconcileWithServer` records when it asked the server
(`stateSync.lastReconcileAt`), only when it got an answer.

**Persistent storage.** Once per device, the page asks the browser to keep its
storage when space runs low (`navigator.storage.persist()`). Chrome and Edge
decide by themselves; Firefox may ask once. Only a secure page can ask:
http://localhost on the PC is one, and a phone over plain http on the Wi-Fi is
not. There the PC's copy of the chats is the safety net. Nothing leaves the
device.

## Worth knowing

- A tab switch during a reply now writes that one conversation to IndexedDB.
  With nothing unsaved, a tab switch writes nothing.
- REPLY NOW is an offer. A page may have been closed on purpose, so the reply
  waits until it is pressed or dismissed. A new message in that chat replaces
  it. The note is per device: a turn lost on the phone is offered on the phone.
- In 1.8.1, two devices with GobboNet open at a schedule's minute both sent it.
  The pull before sending prevents that too, except within the second or two
  before the first device's push reaches the PC.
- The lore changelog noted that a page discarded mid-pass folded the pass in
  but did not start the reply. It now offers REPLY NOW.

## Tests

- Node, `tests/test-messages-survive.mjs` (new, 102 checks): the real
  persistence, sync, generation, chat, scheduler and boot code against a fake
  IndexedDB in which a transaction lands when it is committed or when timers
  run, so "the page froze" is simply: timers stop. Committed writes and the
  device-local record in one transaction; no deleted chat written back; the
  full save waiting on its timer until a flush; only dirty chats written; a job
  acknowledged only after a write that covers its reply; the hide and freeze
  flush, and the push on hide (none with nothing waiting or a reply still
  being written); the key on disk before the POST and a lost answer found by
  it; the turn note, REPLY NOW and DISMISS, every way a lost turn can come
  back; schedules (on time, after a frozen minute, after a long reply, a page
  opened late, one made late, one per check, two devices: pull first, already
  sent, a pull that fails, yesterday's run and a typed copy not counting); the
  boot order. Thirteen deliberate breakages of the code were each caught.
- Updated on purpose: `test-undo.mjs` (the exit flush is
  `flushStateSync(opts)` now) and `test-lore-jobs.mjs` (`beginTurn` takes the
  conversation). Every Node suite passes; every Python suite but
  `test-linux-onboarding`, which needs a downloaded engine; Go is unchanged
  and passes.
- Live, in Chromium against the real server, a stand-in llama-server and a
  slow SearXNG: the renderer crashed the moment a message was sent (the
  reopened page had the message and collected its reply from the PC); during
  the web search (REPLY NOW, which searched again and replied); during a lore
  pass (the pass folded in, REPLY NOW, the reply); mid-reply (collected). A
  change waiting to sync reached the PC while the page was frozen. A schedule
  due while the page was frozen was sent once on unfreezing. Two devices: the
  PC sent a schedule on time while the phone was frozen through its minute;
  the phone woke, pulled, and did not send it again, so the model was asked
  once. The phone alone caught its schedule up once.
- The DevTools snippet `1.8.2-messages.js` passed in the same page and left it
  exactly as it was: chats, schedules and notes, the browser's database, the
  PC, and no request to the model. Ten breakages of the page, mostly 1.8.1's
  behaviour put back one piece at a time, each failed their check.

Not run here: Android, iOS, chrome://discards itself (a renderer crash and
`Page.setWebLifecycleState` stand in for it) and a real model. The snippet's
closing lines describe those by hand.
