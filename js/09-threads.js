/* @gobbonet-split js/09-threads.js
   Moved verbatim from chat.html lines 6420-6876.
   branching, thread management, auto-continue
   Load order is a contract -- see REFACTOR-PLAN.md before reordering.
   @end-split-header */
/* ================================================================
   BRANCHING / FORKING
   Each thread can fork from any message index in another thread.
   Forked threads carry a forkSource { threadId, at } so we can
   reconstruct the navigation relationship at render time.
================================================================ */

/**
 * Create a fork (branch) of the current thread at messageIndex. The new
 * thread carries a `forkSource: { threadId, at }` where `at` is the
 * index of the FIRST DIVERGENT message in the source thread. Two shapes:
 *
 *   USER msg → share everything BEFORE this message; pre-fill the input
 *              with this message's text so the user can tweak the
 *              wording and resend (the fork starts by re-running this
 *              turn, possibly differently).
 *   AI msg   → share everything UP TO AND INCLUDING this reply; leave
 *              the input empty so the user picks up from after the AI's
 *              turn (the fork starts by adding the next user message,
 *              with this AI reply preserved as the new thread's tail).
 *
 * Both shapes deposit at the same `at` for adjacent messages — an
 * AI-msg fork at index N and a user-msg fork at index N+1 share the
 * same branch point and show up as siblings in the navigator. That's
 * correct: they describe the same divergence in the conversation.
 */
function forkAt(messageIndex) {
  const thread = getActiveThread();
  if (!thread) return;

  const sourceMsg = thread.messages[messageIndex];
  const isAiBranch = !!(sourceMsg && sourceMsg.role === 'assistant');

  // `cutoff` is the index where the new thread diverges from the source
  // (i.e. the first message NOT included in the shared history). For an
  // AI branch we include `messageIndex` itself, so cutoff = messageIndex + 1.
  const cutoff = isAiBranch ? messageIndex + 1 : messageIndex;

  // Pre-fill input only when re-running a user turn. For AI branches the
  // input stays empty — the user is continuing forward, not re-asking.
  const defaultInput = isAiBranch ? '' : (sourceMsg ? (sourceMsg.content || '') : '');

  // Deep-copy shared history. The spread on `m` handles primitives, but two
  // nested structures need explicit cloning or the fork would share mutable
  // state with the source:
  //   • msg.variants (reroll / edit history) — an array of objects.
  //   • each variant's `continuation` (the parked downstream subtree a user
  //     wording owns) — an array of message objects that can themselves carry
  //     variants and continuations. Mutating a restored branch in the fork
  //     (e.g. rerolling one of its replies) must not bleed back into source.
  // Clone defensively even on messages without variants today, since they
  // might gain them later via edit / reroll in either thread. continuation is
  // deep-cloned with a JSON round-trip — the same shape this data already
  // takes through saveState, so nothing meaningful is lost.
  const sharedMessages = thread.messages.slice(0, cutoff).map(m => {
    const copy = { ...m };
    if (Array.isArray(m.variants)) {
      copy.variants = m.variants.map(v => {
        const vc = { ...v };
        if (Array.isArray(v.continuation)) {
          vc.continuation = JSON.parse(JSON.stringify(v.continuation));
        }
        return vc;
      });
    }
    return copy;
  });

  const baseName = thread.name.replace(/^⑂\s*/, '').slice(0, 38);
  const forks = getAllForksOf(thread.id);
  const branchNum = forks.filter(t => t.forkSource && t.forkSource.at === cutoff).length + 1;

  const newThread = {
    id: generateId(),
    name: `⑂ ${baseName}`,
    messages: sharedMessages,
    lore: thread.lore || '',
    // Inherited from the source, NOT from getActiveCard(). A fork is the same
    // conversation up to the cut; taking today's active card here would put a
    // stranger's name on every copied turn that predates the per-message
    // stamp. The copied messages carry their own cardId where they have one.
    cardId: thread.cardId,
    cardName: thread.cardName,
    personaId: thread.personaId,
    personaName: thread.personaName,
    createdAt: Date.now(),
    pinned: false,
    folderId: thread.folderId,
    tags: [...(thread.tags || [])],
    forkSource: { threadId: thread.id, at: cutoff }
  };
  // A branch of a group chat is a group chat, with the same group (1.8.0).
  if (thread.groupId) {
    newThread.groupId = thread.groupId;
    newThread.groupName = thread.groupName;
  }

  state.threads.unshift(newThread);
  // A group round or AUTO belongs to the chat it began in (js/29-groups.js).
  if (typeof groupLeftThread === 'function') groupLeftThread(newThread.id);
  state.activeThreadId = newThread.id;

  if (window.innerWidth <= 700 && state.sidebarOpen) {
    state.sidebarOpen = false;
    updateSidebarVisibility();
  }

  saveState();
  render();
  applyActiveCardBackground();

  // Pre-fill the textarea with the message content that was at forkPoint
  if (defaultInput !== undefined && defaultInput !== null) {
    const input = document.getElementById('msg-input');
    if (input) {
      input.value = defaultInput;
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 200) + 'px';
    }
  }
  document.getElementById('msg-input')?.focus();
}

/** All fork threads that branched from threadId (any branch point) */
function getAllForksOf(threadId) {
  return state.threads.filter(t => t.forkSource && t.forkSource.threadId === threadId);
}

/** Fork threads that branched from threadId at a specific message index */
function getForksAt(threadId, at) {
  return state.threads.filter(t =>
    t.forkSource &&
    t.forkSource.threadId === threadId &&
    t.forkSource.at === at
  );
}

/**
 * All sibling branches of the given thread — other threads that share
 * the same forkSource (threadId + at). Includes the given thread itself.
 */
function getSiblingBranches(thread) {
  if (!thread || !thread.forkSource) return [];
  const { threadId, at } = thread.forkSource;
  return state.threads.filter(t =>
    t.forkSource &&
    t.forkSource.threadId === threadId &&
    t.forkSource.at === at
  );
}

/** Navigate directly to a thread (used by branch navigation buttons) */
function switchToBranch(threadId) {
  if (autoContinue && autoContinue.threadId !== threadId) {
    cancelAutoContinue('user switched to a branch');
  }
  if (typeof groupLeftThread === 'function') groupLeftThread(threadId);
  state.activeThreadId = threadId;
  if (window.innerWidth <= 700 && state.sidebarOpen) {
    state.sidebarOpen = false;
    updateSidebarVisibility();
  }
  saveState();
  render();
  applyActiveCardBackground();
  document.getElementById('msg-input')?.focus();
  scrollToBottom();
}

/* ================================================================
   THREAD MANAGEMENT
================================================================ */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/* ── Who said this? ───────────────────────────────────────────────
   Threads used to carry no card reference at all, so renderMessages()
   resolved getActiveCard() once for the whole list — every assistant turn
   in every thread wore whichever character happened to be selected right
   now (issue #19).

   The reported symptom is the avatar, but the same two variables also feed
   the speaker name, the assistant text and dialogue colours, and the
   {{char}} expansion inside the message body — so switching characters
   didn't just change the face on old replies, it renamed the speaker,
   recoloured the prose, and rewrote {{char}} in dialogue that was written
   before that character existed. All of it resolves through here now.

   Resolution order, most specific first:
     1. m.cardId      — stamped on assistant turns from here on
     2. thread.cardId — stamped at thread creation; covers any message a
                        path I didn't stamp produced, and inherited by forks
     3. thread.cardName — tombstone. The card was deleted; show the name it
                        had with a neutral avatar rather than dressing the
                        history in whoever is active now. Drop this branch
                        (and the one line in createThread) if you'd rather
                        not carry a denormalised name.
     4. getActiveCard() — legacy threads, which have none of the above and
                        therefore behave exactly as they do today.

   Built once per render rather than per message: a long thread against a
   large roster would otherwise be a linear scan per turn. */
function makeCastResolver(thread) {
  const cardById = new Map((state.characterCards || []).map(c => [c.id, c]));
  const personaById = new Map((state.personaCards || []).map(p => [p.id, p]));
  const activeCard = getActiveCard();
  const activePersona = getActivePersona();

  return {
    cardFor(m) {
      const stamped = (m && m.cardId) || (thread && thread.cardId);
      if (stamped) {
        const found = cardById.get(stamped);
        if (found) return found;
        if (thread && thread.cardName) {
          // cardName is the name of the conversation's OWN card. In a group
          // chat a message stamped with another member's id is somebody
          // else, and must not be shown under the first member's name.
          const own = !(m && m.cardId) || m.cardId === thread.cardId || !thread.groupId;
          return { ...DEFAULT_CARD, id: null, name: own ? thread.cardName : 'Former member', avatar: '' };
        }
      }
      return activeCard;
    },
    personaFor(m) {
      const stamped = (m && m.personaId) || (thread && thread.personaId);
      if (stamped) {
        const found = personaById.get(stamped);
        if (found) return found;
        if (thread && thread.personaName) {
          return { ...DEFAULT_PERSONA, id: null, name: thread.personaName, avatar: '' };
        }
      }
      return activePersona;
    },
  };
}

/* ── Group chats (1.8.0) ──────────────────────────────────────────
   A conversation started from a group carries `groupId`, and `groupName` as
   the tombstone cardName is for a character. Nothing else about the group is
   copied onto it: the members and their turn order are read from the group
   as it is now, so editing the group changes its chats, as editing a
   character does. A chat whose group was deleted is an ordinary chat again
   -- its messages keep their own cardId, so the history still shows who
   said what. The group itself is in js/04-state.js (GROUPS); whose turn it
   is, js/29-groups.js. */

/** The group a conversation belongs to, or null. */
function threadGroup(thread) {
  if (!thread || !thread.groupId || !Array.isArray(state.groups)) return null;
  return state.groups.find(g => g && g.id === thread.groupId) || null;
}

/** Start a chat with a group: its members' opening messages, then your turn
 *  (or theirs: js/29-groups.js). Returns the new conversation, or null when
 *  the group has nobody in it who still exists. */
function createGroupThread(groupId) {
  const group = (state.groups || []).find(g => g && g.id === groupId);
  if (!group) return null;
  const present = (typeof groupMembers === 'function') ? groupMembers(group) : [];
  if (!present.length) return null;
  const host = present[0].card;
  const persona = getActivePersona();
  const thread = {
    id: generateId(),
    // Named after the group until your first message names it, as any chat's.
    name: group.name || 'New Thread',
    messages: [],
    groupId: group.id,
    groupName: group.name,
    // The first member, for the paths that fall back to the conversation's
    // own card: a message nothing stamped, and the export's cast list.
    cardId: host.id,
    cardName: host.name,
    personaId: persona.id,
    personaName: persona.name,
    lore: '',
    createdAt: Date.now(),
    pinned: false,
    folderId: null,
    tags: [],
    forkSource: null
  };
  if (typeof injectGroupGreetings === 'function') injectGroupGreetings(thread, group);
  state.threads.unshift(thread);
  if (typeof groupLeftThread === 'function') groupLeftThread(thread.id);
  state.activeThreadId = thread.id;
  if (autoContinue) cancelAutoContinue('user started a group chat');
  if (window.innerWidth <= 700 && state.sidebarOpen) {
    state.sidebarOpen = false;
    updateSidebarVisibility();
  }
  saveState();
  render();
  applyActiveCardBackground();
  const input = document.getElementById('msg-input');
  if (input) input.focus();
  return thread;
}

function createThread(opts) {
  const card = getActiveCard();
  const persona = getActivePersona();
  const thread = {
    id: generateId(),
    name: 'New Thread',
    messages: [],
    // Who this thread belongs to. Read as the per-message fallback by
    // makeCastResolver(); see the note above it. cardName/personaName are
    // tombstones, used only if the card or persona is later deleted.
    cardId: card.id,
    cardName: card.name,
    personaId: persona.id,
    personaName: persona.name,
    // thread.lore now holds ONLY the running conversation summary (built up
    // by compression). Authored world/setting lore lives on the card
    // (card.startingLore) and is injected fresh each build, so we no longer
    // seed it here — that kept the two cleanly separated (see buildContextMessages).
    lore: '',
    createdAt: Date.now(),
    pinned: false,
    folderId: null,
    tags: [],
    forkSource: null
  };
  // Stamp the character's opening greeting (and any alt greetings as
  // flippable variants) onto the thread. No-op if the active card has
  // no greeting configured — the thread stays empty and the welcome
  // screen renders as before.
  injectGreeting(thread, card);
  state.threads.unshift(thread);
  if (typeof groupLeftThread === 'function') groupLeftThread(thread.id);
  state.activeThreadId = thread.id;
  // Auto-close sidebar on mobile after creating a thread
  if (window.innerWidth <= 700 && state.sidebarOpen) {
    state.sidebarOpen = false;
    updateSidebarVisibility();
  }
  saveState();
  render();
  document.getElementById('msg-input').focus();
  // A new chat follows its character's linked model, if it has one (#52) --
  // but not one made by sending from the landing page: that message is
  // already on its way, and a switch now would land under it.
  if (!(opts && opts.fromSend) && typeof followModelForThread === 'function') followModelForThread(thread);
}

/* Activity-based ordering — float a thread to the top when it sees fresh
   activity — used to live here as bumpThreadToTop(), splicing the array.

   It is gone, and nothing calls it: a conversation's place in the list is a
   number on the conversation, and with nothing explicit set that number IS
   its latest activity — so the timestamp on the message being sent does the
   floating by itself, and renderSidebar() sorts. That includes a chat you
   dragged: a placement lasts until the conversation's next activity, exactly
   as it did here (threadOrderKey). See CONVERSATION ORDER in js/04-state.js.

   What that bought is worth stating, because it is why the ordering lives
   where it does: writing an ordering field on the thread here would have
   changed the conversation's head on every send, and a changed head cannot go
   out as an append — every first message after switching chats would have
   re-uploaded the whole conversation to move it up one row. */

function deleteThread(id, event) {
  if (event) event.stopPropagation();
  // If the chain was running on this thread, it has nowhere to go now.
  if (autoContinue && autoContinue.threadId === id) {
    cancelAutoContinue('chain thread deleted');
  }
  // A detached job for a deleted thread has no home to land in — tell the
  // server to stop burning GPU on it. (Fire-and-forget; the retention sweep
  // collects the spool either way.)
  const doomed = state.threads.find(t => t.id === id);
  if (doomed && doomed.pendingJob && doomed.pendingJob.id) {
    privacyFetch(`${JOBS_URL}/${encodeURIComponent(doomed.pendingJob.id)}/cancel`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {});
    if (currentJob && currentJob.id === doomed.pendingJob.id) currentJob.cancelSent = true;
  }
  // Its lore pass, too (1.8.2): cancelled, and its breadcrumb dropped.
  if (typeof loreForgetThread === 'function') { try { loreForgetThread(id); } catch (e) {} }
  const at = state.threads.findIndex(t => t.id === id);
  if (at < 0) return;
  const wasActive = state.activeThreadId === id;
  // Said, not inferred (1.8.3): sync deletes on the server only the chats
  // noted here, never one that is merely missing from memory. See DELETES ARE
  // SAID, NOT INFERRED in js/06-state-sync.js.
  if (typeof noteChatsDeleted === 'function') noteChatsDeleted([doomed]);
  state.threads = state.threads.filter(t => t.id !== id);
  if (wasActive) {
    state.activeThreadId = state.threads.length > 0 ? state.threads[0].id : null;
    if (typeof groupLeftThread === 'function') groupLeftThread(state.activeThreadId);
  }
  saveState();
  render();
  // UNDO (1.7.9). The IndexedDB record has to go explicitly -- a full save only
  // ever PUTs the threads that still exist (writeFullToIdb -> idbWriteSnapshot),
  // the same gap wipeLocalStorageAll() documents for PURGE ALL -- and that is
  // the one thing that cannot be taken back, so it waits for the window to
  // close. Until then the record is still there, which is also why a tab that
  // dies mid-window simply brings the chat back.
  undoable({
    label: 'Deleted chat "' + String(doomed.name || 'Untitled').slice(0, 40) + '"',
    undo: () => {
      if (!state.threads.some(t => t.id === id)) state.threads.splice(Math.min(at, state.threads.length), 0, doomed);
      if (typeof forgetChatsDeleted === 'function') forgetChatsDeleted([id]);
      if (wasActive) state.activeThreadId = id;
      render();
    },
    commit: () => {
      if (STORAGE_BACKEND === 'idb') {
        idbDelete('threads', id).catch(e =>
          console.warn('[storage] could not remove thread record', id, e && e.message));
      }
    },
  });
}

function switchThread(id) {
  // Switching threads kills any active auto-continue chain. The chain is
  // tied to a specific thread; firing into a thread the user isn't looking
  // at would be surprising at best, hostile at worst.
  if (autoContinue && autoContinue.threadId !== id) {
    cancelAutoContinue('user switched threads');
  }
  // A group's round, and its AUTO, belong to the chat they started in.
  if (typeof groupLeftThread === 'function') groupLeftThread(id);
  state.activeThreadId = id;
  // Auto-close sidebar on mobile after selecting a thread
  if (window.innerWidth <= 700 && state.sidebarOpen) {
    state.sidebarOpen = false;
    updateSidebarVisibility();
  }
  saveState();
  render();
  applyActiveCardBackground();
  document.getElementById('msg-input').focus();
  // Park at the bottom — the natural place when opening a chat is the most
  // recent message. Without this the freshly-rendered container sits at
  // scrollTop=0 and the user has to scroll down manually. (switchToBranch
  // does this already; switchThread was missing the call.)
  scrollToBottom();
  // Ask the server whether anything here moved while we were elsewhere, and
  // fold it in. Deliberately AFTER the render: the cached copy paints first
  // and the view never waits on the network. This is the only moment a check
  // happens — opening a chat is when the user has said which conversation
  // they care about, and it is where a beat of latency is already expected.
  // No timer, no polling. See PER-CONVERSATION SYNC in js/06-state-sync.js.
  if (typeof reconcileWithServer === 'function') {
    reconcileWithServer({ reason: 'switch', focus: id }).catch(() => {});
  }
  // The model this chat last used, or its character's linked one (#52).
  if (typeof followModelForThread === 'function') followModelForThread(getActiveThread());
}

function getActiveThread() {
  return state.threads.find(t => t.id === state.activeThreadId) || null;
}

function startRename(id, event) {
  event.stopPropagation();
  const el = document.querySelector(`[data-thread-id=${CSS.escape(id)}] .thread-name`);
  const thread = state.threads.find(t => t.id === id);
  if (!el || !thread) return;
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'rename-input';
  input.value = thread.name;
  input.addEventListener('blur', () => finishRename(id, input.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') input.blur();
    if (e.key === 'Escape') { input.value = thread.name; input.blur(); }
  });
  el.replaceWith(input);
  input.focus();
  input.select();
}

function finishRename(id, newName) {
  const thread = state.threads.find(t => t.id === id);
  if (thread && newName.trim()) thread.name = newName.trim();
  saveState();
  render();
}

/* ================================================================
   AUTO-CONTINUE CHAIN

   `{{auto_continue_N}}` in a user message triggers an automated
   chain: the current send counts as post 1, then N-1 more sends
   fire automatically with AUTO_CONTINUE_DELAY_MS between them.

   The chain is runtime-only state (`autoContinue`). It dies on
   reload, on thread switch/delete, on manual send, on Stop, and
   on generation error. That keeps it predictable — no surprise
   background firing after you walked away.

   AUTO_CONTINUE_TEXT is the prompt the LLM actually sees. The
   stored user message keeps the short {{auto_continue}} form
   so message bubbles don't display a wall of instructions on
   every continued post. translateTemplates expands it at context-
   build time so the model receives the full prompt.
================================================================ */

const AUTO_CONTINUE_TEXT = "Continue the work as instructed, without waiting for further input. Play the roles of all parties as the situation requires: if you are coding, you are both the developer and the bug hunter; if you are telling a story, you play every character; if you are reasoning through a problem, you challenge your own conclusions. Keep going until the task reaches a natural completion point.";

// The defaults -- and what every install had before these became settings in
// roadmap 1.7.7 #6b. CONFIG -> Auto-Continue changes them per device; the
// [ui] table in config.toml can preset them.
const AUTO_CONTINUE_DELAY_MS = 20000;
const AUTO_CONTINUE_MAX_CHAIN = 50;   // safety cap; {{auto_continue_9999}} would otherwise be a foot-gun

/* Read at the moment of use, never cached, so a CONFIG change applies to the
   next step of a chain without a reload. A missing or nonsense value falls
   back to the default rather than to zero: a cleared field must not quietly
   mean "fire instantly" or "never continue".

   0 s is a real choice (no pause between posts) and is honoured. The chain
   cap's floor is 1 -- the post being sent is always the first. */
function autoContinueDelayMs() {
  const s = parseInt(state.settings && state.settings.autoContinueDelaySeconds, 10);
  return (isFinite(s) && s >= 0) ? s * 1000 : AUTO_CONTINUE_DELAY_MS;
}
function autoContinueMaxChain() {
  const n = parseInt(state.settings && state.settings.autoContinueMaxChain, 10);
  return (isFinite(n) && n >= 1) ? n : AUTO_CONTINUE_MAX_CHAIN;
}

// Runtime state. Null when no chain is active.
// Shape: { threadId, total, remaining, sendTimer, countdownTimer, secsLeft }
let autoContinue = null;

/**
 * Look for {{auto_continue_N}} in user input. Returns an object with
 * the parsed count and a normalized version of the content where every
 * {{auto_continue_N}} occurrence (any N) is collapsed to {{auto_continue}}
 * so the rendered bubble stays short and consistent with subsequent
 * auto-fired sends. Returns null if no chain macro is found.
 *
 * If multiple {{auto_continue_N}} occurrences appear, we use the count
 * from the first one and ignore the rest. Mixing counts in one message
 * is an obvious user error and the result would be unpredictable;
 * picking the first is at least deterministic.
 */
function detectAutoContinueMacro(content) {
  const re = /\{\{auto_continue_(\d+)\}\}/i;
  const m = content.match(re);
  if (!m) return null;
  let count = parseInt(m[1], 10);
  if (!isFinite(count) || count < 1) count = 1;
  const cap = autoContinueMaxChain();
  if (count > cap) count = cap;
  const normalized = content.replace(/\{\{auto_continue_\d+\}\}/gi, '{{auto_continue}}');
  return { count, normalizedContent: normalized };
}

/**
 * Begin a new chain. The current send counts as post 1, so the
 * `remaining` counter is total - 1 (number of auto-fired follow-ups).
 * Any existing chain is cancelled first.
 */
function startAutoContinueChain(threadId, total) {
  cancelAutoContinue('superseded by new chain');
  autoContinue = {
    threadId,
    total,
    remaining: total - 1,
    sendTimer: null,
    countdownTimer: null,
    secsLeft: 0
  };
  renderAutoContinueIndicator();
}

/**
 * Tear down whatever's pending and clear the indicator. Safe to call
 * with no active chain.
 */
function cancelAutoContinue(reason) {
  if (!autoContinue) return;
  if (autoContinue.sendTimer)      clearTimeout(autoContinue.sendTimer);
  if (autoContinue.countdownTimer) clearInterval(autoContinue.countdownTimer);
  console.log(`[auto-continue] cancelled: ${reason} (was ${autoContinue.remaining}/${autoContinue.total} remaining)`);
  autoContinue = null;
  renderAutoContinueIndicator();
}

/**
 * Called at the end of a successful generation. If a chain is active
 * on this thread and has posts remaining, schedule the next send.
 * Otherwise clear the chain (we've finished, or context moved).
 */
function maybeContinueChain() {
  if (!autoContinue) return;
  const thread = getActiveThread();
  if (!thread || thread.id !== autoContinue.threadId) {
    cancelAutoContinue('active thread changed');
    return;
  }
  if (autoContinue.remaining <= 0) {
    console.log(`[auto-continue] chain complete (${autoContinue.total} posts)`);
    autoContinue = null;
    renderAutoContinueIndicator();
    return;
  }

  // Spin up the visible countdown + the actual send timer. Read once, so the
  // countdown and the timer cannot disagree if CONFIG changes mid-wait.
  const delayMs = autoContinueDelayMs();
  autoContinue.secsLeft = Math.ceil(delayMs / 1000);
  renderAutoContinueIndicator();

  autoContinue.countdownTimer = setInterval(() => {
    if (!autoContinue) return;            // cancelled out from under us
    autoContinue.secsLeft = Math.max(0, autoContinue.secsLeft - 1);
    renderAutoContinueIndicator();
  }, 1000);

  autoContinue.sendTimer = setTimeout(() => {
    if (!autoContinue) return;
    clearInterval(autoContinue.countdownTimer);
    autoContinue.countdownTimer = null;
    autoContinue.sendTimer = null;
    // Decrement BEFORE sending so the indicator shows post-fire counts
    // accurately while the next response is streaming in.
    autoContinue.remaining--;
    renderAutoContinueIndicator();
    // Fire the auto-continue user message. The stored content is the
    // short {{auto_continue}} form; translateTemplates expands it to
    // AUTO_CONTINUE_TEXT when building the context for the LLM.
    sendMessage('{{auto_continue}}');
  }, delayMs);
}

/**
 * Render (or remove) the small status banner above the input. Reads
 * from `autoContinue` directly — call this whenever the chain state
 * changes (start, tick, cancel, end).
 */
function renderAutoContinueIndicator() {
  const el = document.getElementById('auto-continue-indicator');
  if (!el) return;
  if (!autoContinue) {
    el.style.display = 'none';
    el.innerHTML = '';
    return;
  }
  const ac = autoContinue;
  const posted = ac.total - ac.remaining;   // including the one currently streaming or just done
  // While generation is in flight there's no countdown; show "generating…" instead.
  let statusBit;
  if (isGenerating) {
    statusBit = `generating post ${posted}…`;
  } else if (ac.sendTimer) {
    statusBit = `next in ${ac.secsLeft}s`;
  } else if (ac.remaining > 0) {
    statusBit = 'queued';
  } else {
    statusBit = 'finishing';
  }
  el.style.display = 'flex';
  el.innerHTML = `
    <span class="auto-continue-pulse"></span>
    <span class="auto-continue-text">AUTO-CONTINUE · ${posted} / ${ac.total} · ${statusBit}</span>
    <button class="auto-continue-cancel" onclick="cancelAutoContinue('user cancel')" title="Stop the chain — current generation finishes first if one is running">CANCEL</button>
  `;
}

