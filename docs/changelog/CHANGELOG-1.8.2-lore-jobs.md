# 1.8.2 — lore that keeps working while you are tabbed out

## What was wrong

Lore compression was the one piece of model work the page still ran itself.
`summarizeForLore` (`js/07-prompt.js`) streamed `/llm/v1/chat/completions`
from the page, cut off by a page timer (`setTimeout(abort, loreTimeoutMs())`,
45 seconds by default). Replies go through `/llm/jobs`, where the server owns
the connection and the page picks the reply back up on wake or boot; lore had
none of that. So:

- A phone suspending the tab, or Chrome freezing or discarding it, ended the
  pass.
- The timer counted time the tab spent frozen, and any model reload: with
  `idle_standdown_minutes = 5`, the first pass after five minutes away started
  with a reload that could use up its whole 45 seconds.
- `buildContextMessages` (`js/08-rag.js`) marked the messages `archived`
  *before* awaiting the pass, so an interruption was booked as a failure: the
  messages left the context with only a `[N earlier messages dropped without
  being summarised.]` line.
- Nothing said a turn was under way until the reply started. During the web
  search and the lore pass, Send, the scheduler, auto-continue and group NEXT
  could start a second turn; a wake-time reconcile could replace the
  conversation the pass was about to write into; the hide handler did not
  save; and Stop was not offered.
- A pass on a borrowed lore model (`card.loreModelFile`) left the summariser
  loaded if the page was frozen between the two swaps.

## The change

**Every lore pass is a detached job** (`POST /llm/jobs?thread=…&kind=lore&key=…
&max_runtime_s=<lore timeout>`), with the body the page used to stream. Its
transcript goes through the same parser, and the cleaning (one beat, the
template check, short-entry rerolls) is unchanged. The 60% re-fit after a 400
and each reroll is a new job under a new key. The page's own timer runs only
where there is no jobs route (file://), which streams as before.

**A breadcrumb first.** Before each request the pass is written to this
device's storage — the pass id, the job key, the lore it started from, how many
messages, and the borrowed model if any — in the same committed IndexedDB
transaction as the conversation it describes (`saveThreadNow`, new in
`js/05-persistence.js`: one write, `tx.commit()`, resolved only once it is on
disk). The job id is added when the POST answers. The breadcrumb is
device-local (`meta` store, `local:lore-pending`; localStorage where IndexedDB
is unavailable), never synced, and PURGE ALL erases it.

**Hold, then archive.** The messages a pass picks are *held*
(`m.loreHold = <pass id>`), not archived. How the pass ends decides the rest:

| Ending | What happens |
|---|---|
| Stored (or SKIP) | One step: the held messages become `archived`, the entry is merged (`mergeLoreAfterPass`), and the breadcrumb goes in the same committed write as the conversation; then the server is told to forget the job. |
| The model's failure — no room, an HTTP error from the model, an empty, template or still-short entry, its own time limit | As before: archived, with the gap line. |
| Interrupted — Stop, the page left, the server restarted, another generation took the model, the model could not be loaded or the server reached | Nothing archived, nothing written, no gap line. The hold is let go, the next turn tries again, and the trim safety net in `buildContextMessages` keeps this one turn in budget. |

A hold counts only with a breadcrumb for it on this device: one that synced
from another device is ignored (the messages are simply live) and the next
pass that picks those messages marks them again.

**Coming back.** `resumePendingLore` runs from `resumePendingJobs`, so at boot
and on every wake (now including Chrome's `resume` event), and
`loreSettleThread` runs at the start of `buildContextMessages` for the
conversation it builds. Each follows a breadcrumb to its job — by id, or by
its key when the POST's answer never arrived — and then: a running job is
followed to its end, a finished one is replayed from byte 0 through the same
parser and folded in, a lost one lets its hold go. A conversation that moved on
(none of the held messages left) or was deleted is left alone. A breadcrumb
that cannot be settled within `loreStaleMs()` (15 minutes, or the lore timeout
plus five) is let go. One promise per pass means boot, wake and Send never
settle it twice — and the fold itself only archives messages still carrying the
pass's hold, so it could not double up anyway. If the pass had borrowed a lore
model that is still loaded, the chat model is put back.

**The server clock.** `internal/jobs` (see `docs/GO_SERVER.md`, "Keys,
lookups, lore passes and the model wake"):

- `?key=` makes a job's creation idempotent; `GET /llm/jobs?key=` finds it.
- The POST answers at once; waking a stood-down model is the job's wait, and a
  poll says `"phase": "loading"` meanwhile (the page shows "loading the model
  to compress..."). The runtime limit starts when the model is ready.
- `?kind=lore` gets no page grace on its limit, since no page timer races it.
- A finished poll says why: `cause` (superseded, cancelled, expired, stalled,
  reply_start, not_ready, upstream, connection, shutdown) and
  `upstream_status`.
- A job's first ending stands (a shutdown's `interrupted` is no longer
  rewritten as `cancelled`).

**The turn guard.** `isGenerating` now goes up when a turn starts (`beginTurn`,
`js/10-chat.js`) rather than when its reply starts, so every guard that already
waits on it — Send, the scheduler, auto-continue, group NEXT,
`reconcileWithServer`, the wake-time resume, the hide flush — covers the search
and the lore pass too, and **Stop** shows for the whole turn. `turnPhase`
(`'prepare'` or `'reply'`) tells the two apart: the server push still waits for
a reply in progress, but no longer holds back the message just sent during a
lore pass. Stop during the search or the pass ends the turn there
(`endTurnEarly`): a lore job is cancelled — an interruption, so nothing is lost
— no reply is started, and a reroll's previous reply is put back.

**What you see.** The lore line says "loading the model to compress..." while
the model loads. An interrupted pass's banner says the messages stay and the
next turn tries again, instead of the amber "dropped" warning. The lore
inspector lists interrupted passes on their own ("interrupted and tried again on
a later turn"), notes a pass settled after the page came back, and names the
job each pass ran as (first 8 characters, as in the server log). CONFIG >
Lore Compression's ? says the time counts from when the model is ready and
that an interrupted pass loses nothing. README, TROUBLESHOOTING (a new
section), AGENTS.md and docs/GO_SERVER.md say the same.

Found while testing: the lore inspector showed CANCEL and SAVE outside edit
mode, because `.btn`'s `display: inline-flex` beat their `hidden` attribute
(1.8.1). Fixed, scoped to that modal.

## Worth knowing

- A lore job takes the model as any new generation does: past
  `job_max_concurrent` (1) it supersedes the oldest. A reply still being written
  for another device is now stopped by the lore pass of a newer turn, where
  before it was stopped a few seconds later by that turn's reply.
- A model that cannot be woken now fails the job with the reason (`error`,
  `cause: "not_ready"`) instead of failing the POST with 503. The chat shows the
  same load-failure note either way.
- A page *discarded* mid-pass folds the pass in when it is opened again, but
  the reply to that message does not start by itself: the message offers
  REPLY NOW (`CHANGELOG-1.8.2-message-safety.md`). A page that was only
  *frozen* — the usual case on a phone — carries on from where it stopped: the
  pass is folded in and the reply starts.

## Tests

- Go, `internal/jobs/lore_jobs_test.go` (new): the same key is the same job
  (200 `existing`, no second generation, no supersede of itself); lookup by key
  (found, unknown 404, malformed 400, no key still 405, gone after DELETE and
  after the retention sweep, reusable after); malformed keys and kinds refused
  before any supersede; the POST answers while the model loads, polls say
  `loading` with no `started_at`, and a 1.5 s reload does not count against a
  1 s limit; a lore limit gets no grace; every cause (superseded, cancelled,
  upstream with its status, connection, shutdown staying `interrupted`); a job
  superseded while loading never reaches the model. Under `-race` as well.
- Go, `activity_test.go`: a failed wake fails the job with the reason and
  `not_ready` (it used to be a 503 from the POST). Every other jobs test passes
  unchanged; the whole Go suite passes.
- Node, `tests/test-lore-jobs.mjs` (new, 123 checks): the real
  `js/07-prompt.js`, `js/03-generation.js` and `js/08-rag.js` against a fake
  `/llm/jobs` and a stand-in for this device's storage. The breadcrumb and the
  held messages are committed before the POST; what the POST carries; every
  ending (stored, SKIP, template, HTTP 500, time limit, superseded, not ready,
  server stopped, Stop mid-pass and before the POST); the re-fit and the
  reroll as new jobs; no jobs route (direct stream, no breadcrumb left); a lost
  POST answer found by key; `buildContextMessages` holding, then archiving
  exactly the held messages, or none when interrupted; a conversation deleted
  mid-pass never written back; coming back (finished, found by key, still
  running, lost, never arrived, timed out, 400, too short, stale, unreachable
  but recent, moved on, deleted, synced from elsewhere, borrowed model put back
  or not, boot + wake + Send folding once with one replay, Send settling first);
  the turn guard, Stop, the push during the pass, a reroll put back, the
  inspector. Five deliberate breakages of the code were each caught.
- Updated on purpose: `test-group-chats.mjs` (a turn nobody answers now ends
  the turn first) and `test-lore-prompt.mjs` (both compression paths pass the
  pass along). Every Node and Python suite passes.
- Live, in Chromium against the real server and a stand-in llama-server that
  writes lore slowly: a turn with a pass (job on the server, folded, reply);
  Send refused during the pass; Stop (cancelled on the server, the model's
  request cut, nothing dropped, the next turn folds it); the page frozen
  (`Page.setWebLifecycleState`) while the pass finished on the server, folded on
  unfreezing and the reply written; the renderer crashed mid-pass, the pass
  finished with no page, and the reopened page folded it with its job id. The
  DevTools snippet `1.8.2-lore.js` passed in the same page, with and without
  its one real pass.

Not run here: a real model, a real stand-down reload (covered by the Go test
of the wake), Android, iOS, and chrome://discards itself (the crash is the
same loss of the page from the pass's point of view). The snippet's closing
lines describe those by hand.
