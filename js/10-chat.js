/* @gobbonet-split js/10-chat.js
   Moved verbatim from chat.html lines 6877-7848.
   streaming, watchdog, edit/delete/reroll, job resume
   Load order is a contract -- see REFACTOR-PLAN.md before reordering.
   @end-split-header */
/* ================================================================
   CHAT / STREAMING
================================================================ */
/**
 * A reply finished in a chat the user is not looking at: say so in the header
 * toast, and let a click on the toast open that chat (showModelSwitchToast's
 * opts.threadId, js/02-model.js). Nothing is shown for the chat on screen,
 * which already shows its reply, or for a reply that errored or was stopped
 * (a smart cap that stopped it on purpose still counts as finished).
 * `label` is the toast's text before the chat's name.
 */
function notifyReplyFinishedElsewhere(thread, outcome, msg, label) {
  if (!thread || thread.id === state.activeThreadId) return;
  if (outcome && (outcome.errored || (outcome.aborted && !(msg && msg.smartCapped)))) return;
  if (typeof showModelSwitchToast !== 'function') return;
  const name = (thread.name || 'thread').slice(0, 32);
  showModelSwitchToast(`${label || 'Reply finished in'} "${name}" — click to open`, 'ok', 8000,
                       { threadId: thread.id });
}

async function sendMessage(overrideContent) {
  const input = document.getElementById('msg-input');
  // overrideContent is passed by the auto-continue chain to fire a
  // programmatic send. When set, we ignore the input field entirely
  // (the user might be mid-draft — don't clobber their work).
  const isProgrammatic = overrideContent !== undefined;
  const content = isProgrammatic ? overrideContent : input.value.trim();
  const hasAttachments = !isProgrammatic && _pendingAttachments.length > 0;
  // Group chats (1.8.0): Enter on an empty box lets the next member speak,
  // which is what the NEXT button under the chat does.
  if (!isProgrammatic && !content && !hasAttachments && !isGenerating &&
      typeof groupPass === 'function' && typeof threadGroup === 'function' && threadGroup(getActiveThread())) {
    groupPass('pass');
    return;
  }
  if ((!content && !hasAttachments) || isGenerating) return;
  // Chat inspiration (#80, js/30-inspire.js): its ideas were for the moment
  // before this message, and its request must not run beside the reply.
  if (typeof inspireClose === 'function') { try { inspireClose(false); } catch (e) {} }
  // ComfyUI pictures (1.8.4, js/32-pictures.js): a message that starts with
  // ImageGen asks for a picture of the chat instead of a reply, and is not
  // sent to the model. Staged attachments stay staged.
  if (!isProgrammatic && content && typeof pictureFromMessage === 'function' && pictureFromMessage(content, input)) return;

  // Manual send while a chain is mid-countdown → user is taking back
  // control. Drop the chain before proceeding with their message.
  if (!isProgrammatic && autoContinue) {
    cancelAutoContinue('user sent manually');
  }

  // Clear any stale lore-compression marker from the previous turn. If
  // compression fires again this turn, buildContextMessages will set it
  // again; if not, it stays cleared and no banner renders.
  pendingLoreCompressionNote = null;

  let thread = getActiveThread();
  if (!thread) {
    createThread({ fromSend: true });
    thread = getActiveThread();
  }

  // A detached job from before a reload may still be attached-or-pending on
  // this thread (resumePendingJobs handles it moments after boot). Starting
  // a fresh generation now would orphan that reply mid-flight.
  if (thread.pendingJob && (!currentJob || currentJob.id !== thread.pendingJob.id)) {
    showModelSwitchToast('A reply is still generating in this thread — reattaching…', 'info', 3500);
    resumePendingJobs();
    return;
  }

  // Detect {{auto_continue_N}} on manual sends only. The chain itself fires
  // {{auto_continue}} (no number) so it can never recursively re-trigger
  // here even though it routes through the same function.
  let workingContent = content;
  if (!isProgrammatic) {
    const ac = detectAutoContinueMacro(content);
    if (ac) {
      workingContent = ac.normalizedContent;
      startAutoContinueChain(thread.id, ac.count);
      console.log(`[auto-continue] chain started: ${ac.count} total posts`);
    }
  }

  // Pre-resolve time-sensitive macros at send time so history stays accurate
  // let, not const: the card-code 'send' hook below may rewrite this.
  let storedContent = workingContent.replace(/\{\{current_DAT\}\}/gi, getCurrentDateTimeString());

  // Pull staged attachments into an embed (text files → model context) plus
  // lightweight metadata (for display chips). Done once, here, then cleared.
  const { embed: attachmentText, meta: attachmentMeta } = isProgrammatic
    ? { embed: '', meta: [] }
    : consumeAttachmentsForSend();

  // Auto-name the thread from the user's first message. Counted by
  // user messages rather than total length so a pre-injected greeting
  // (which lives at messages[0] as an assistant turn) doesn't suppress
  // the rename — without this check, threads with a greeting stay
  // stuck on "New Thread" forever because length is already 1 by the
  // time the user types anything.
  const hasPriorUserMsg = thread.messages.some(m => m.role === 'user');
  if (!hasPriorUserMsg) {
    const nameSrc = storedContent || (attachmentMeta[0] && attachmentMeta[0].name) || 'New Thread';
    thread.name = nameSrc.slice(0, 50) + (nameSrc.length > 50 ? '...' : '');
  }

  // Card code gets first look at the outgoing text. A 'send' hook that
  // returns a string replaces it; anything else leaves it alone. Wrapped
  // so a broken card cannot stop you sending a message.
  // Not in a group chat (1.8.0): the code that is loaded is the active
  // character's, and that character may not be in the group at all. A
  // member's own code runs on that member's turn (js/29-groups.js).
  const _group = (typeof threadGroup === 'function') ? threadGroup(thread) : null;
  if (!_group) {
    try {
      storedContent = transformViaCardHook('send', storedContent,
                                           { card: getActiveCard(), thread: thread });
    } catch (e) { console.error('[card-code] send hook:', e); }
  }

  const userMessage = { role: 'user', content: storedContent, timestamp: Date.now(),
                        personaId: getActivePersona().id };
  if (attachmentText) userMessage.attachmentText = attachmentText;
  if (attachmentMeta.length) userMessage.attachments = attachmentMeta;
  thread.messages.push(userMessage);
  // The turn is in flight from here, not from when the reply starts (THE TURN
  // GUARD, below): the web search and the lore pass are part of it. Its note
  // and the message just added are committed together (1.8.2).
  beginTurn(thread, { kind: isProgrammatic ? 'continue' : 'send', search: !!(searchEnabled && !isProgrammatic) });
  // Fresh activity floats this thread to the top of the list, alongside the
  // new threads and forks that already land there — so the threads you're
  // actively working in stay reachable without pinning. The timestamp on the
  // message just pushed is what does it (js/04-state.js, CONVERSATION ORDER);
  // all that is left is to restore the array the sidebar reads.
  //
  // One exception: a chat dragged under a build that stored `order` without
  // the activity it was placed against has nothing to compare this message
  // with, so its placement is retired here, once. Placements made since carry
  // that mark and float without any write.
  if (typeof thread.order === 'number' && typeof thread.orderActivity !== 'number') {
    delete thread.order;
  }
  let card, apiMessages, tokensUsed, budget;
  try {
    sortThreadsByOrder();
    saveState();
    if (!isProgrammatic) {
      input.value = '';
      input.style.height = 'auto';
      clearAttachments();
    }
    render();
    scrollToBottom();

    // Who answers. In a group chat a member does, not the active character:
    // groupTurnCard() begins the round and names the first to reply. Null means
    // nobody replies to this message -- manual order, everyone muted, or the DM
    // gave the turn straight back -- and the message simply stays posted.
    card = _group ? await groupTurnCard(thread, _group, { startedBy: 'user' }) : getActiveCard();
    if (!card) { endTurnEarly(thread); groupNobodyReplies(thread); return; }

    // Web search — runs BEFORE context building so results are saved on the message
    // and included in context/lore automatically. Skipped on programmatic
    // auto-continue sends; the chain prompt isn't a real query and would just
    // waste a search (and send prompt-shaped junk to Wikipedia or SearXNG).
    // The server does the searching and says why when it cannot (1.8.2).
    const userMsg = thread.messages[thread.messages.length - 1];
    if (searchEnabled && !isProgrammatic) {
      renderSearchIndicator('searching...');
      // As much as this card's model can take (js/11-search.js).
      const found = await runWebSearch(content, 5, searchCharBudget(card));
      if (found.results.length > 0) {
        userMsg.searchData = formatSearchResults(found.results, found.label);
        saveState();
        renderSearchIndicator(`found ${found.results.length} result${found.results.length === 1 ? '' : 's'} on ${found.label} — saved to message`);
      } else if (found.error) {
        renderSearchIndicator(found.error);
      } else {
        renderSearchIndicator(`${found.label} found nothing for this message`);
      }
    }
    if (_turnStopRequested) { endTurnEarly(thread, { group: _group }); return; }

    // Build token-aware context with lore (now includes any searchData on messages)
    ({ apiMessages, tokensUsed, budget } = await buildContextMessages(thread, card));
    // Stop pressed during the lore pass: it was cancelled, its messages kept,
    // and the turn ends here, before a reply.
    if (_turnStopRequested) { endTurnEarly(thread, { group: _group }); return; }
  } catch (e) {
    endTurnEarly(thread);
    throw e;
  }

  turnPhase = 'reply';
  isGenerating = true;
  updateInputState();
  renderAutoContinueIndicator();   // flip indicator to "generating post N…"

  // genStartedAt is persisted (unlike genMs it's temporary): if the tab
  // reloads mid-generation, the resume path can keep the clock honest.
  const assistantMsg = { role: 'assistant', content: '', timestamp: Date.now(),
                         genStartedAt: Date.now(), cardId: card.id };
  thread.messages.push(assistantMsg);
  renderMessages();
  scrollToBottom();
  // New stream → follow it, and clear any stale FAB left over from a
  // previous turn the user had scrolled away from.
  scrollPinnedToBottom = true;
  updateFollowButton();

  abortController = new AbortController();
  _cotCulledFlag = false;
  startCotWatchdog();
  startGenTimerTicker();

  // Tracks whether the generation completed normally vs aborted/errored.
  // Used by the auto-continue chain hook below to decide whether to fire
  // the next post or halt the chain.
  let sendErrored = false;

  const logitBiasParams = await buildLogitBias(card);
  // A group reply also stops where it starts writing another member's line.
  const _stopParams = (typeof groupStopParams === 'function')
    ? groupStopParams(getStopStrings(), thread, card) : getStopStrings();
  console.log('[gen] family=' + ((activeModel && activeModel.family) || 'unknown') +
              ' stop=' + JSON.stringify(_stopParams.stop || []) +
              '  (run gobboDiag() to dump the exact prompt the model receives)');
  const requestBody = { model: getRequestModelName(), messages: apiMessages, stream: true, max_tokens: -1, ...getCardSamplerParams(card), ...getCardThinkingParams(card), ..._stopParams, ...logitBiasParams };

  // Transport + token parsing live in runGenerationStream: a detached
  // server-side job when the fileserver supports it (the reply survives
  // navigating away — see the DETACHED GENERATION JOBS block), else the
  // legacy in-page stream. runGenerationWithTools wraps it to run the
  // card's tools as the model calls them; with none it is the same one call.
  // runGenerationWithReroll writes the reply again if it uses one of the
  // card's off-limits words (Auto Reroll, 1.8.0).
  const outcome = await runGenerationWithReroll(thread, assistantMsg, requestBody, { card });
  // A smart-limit cut arrives as an abort (we cancel the stream ourselves),
  // but it's a *successful* turn — don't let it halt an auto-continue chain.
  sendErrored = outcome.errored || (outcome.aborted && !assistantMsg.smartCapped);

  if (!assistantMsg.content && !assistantMsg.reasoning && !outcome.errored) {
    console.warn('[stream] Response completed but no content extracted.');
  }

  // Flush parser state and scrub format-specific markers, THEN stamp any
  // abort/error note so it lands after the final scrubbed text. (The old
  // send path skipped finalize entirely on abort, silently dropping any
  // pending parser tail — regenerateFromThread always finalized; this now
  // matches the correct behavior everywhere.)
  finalizeStreamMessage(assistantMsg);
  // A group reply loses its own name label and anything written as another
  // member (groupCleanReply, js/29-groups.js).
  if (_group && typeof groupCleanReply === 'function') groupCleanReply(assistantMsg, thread, card);

  // Card code sees the finished reply, after the format parsers have run
  // and scrubbed their markers, so a hook edits prose rather than
  // half-parsed thinking tags. `card` is whoever wrote it: the active
  // character, or in a group chat the member whose code is loaded for its turn.
  try {
    const _edited = transformViaCardHook('reply', assistantMsg.content || '',
                                         { card: card, thread: thread });
    if (_edited !== assistantMsg.content) assistantMsg.content = _edited;
  } catch (e) { console.error('[card-code] reply hook:', e); }

  applyGenerationOutcome(assistantMsg, outcome, 'diagnostic');
  // Model links (1.8.0, #52): the chat remembers which model wrote this.
  if (!outcome.errored && (assistantMsg.content || assistantMsg.reasoning)) { if (typeof noteReplyModel === 'function') noteReplyModel(thread); }

  // Final repaint. Nothing between here and the last streamed token has
  // touched the DOM, and by now four things have changed underneath it:
  //
  //   1. finalizeStreamMessage flushes the last pending bytes into
  //      .content (03-generation.js), after the last surgical paint.
  //   2. It may also reparent .reasoning into .content when a thinking
  //      model never emitted a channel marker.
  //   3. The card-code 'reply' hook can rewrite the text outright.
  //   4. Markdown that only resolves once the text is COMPLETE was last
  //      parsed mid-stream. A closing backtick, fence or quote that had
  //      not arrived yet leaves the partial parse frozen in the DOM --
  //      which is why dialogue colouring looked random: a quote whose
  //      closing mark landed in the final chunk never got coloured, and a
  //      quote inside a not-yet-closed code span got coloured and stayed
  //      that way.
  //
  // renderStreamingUpdate is the same surgical painter used during the
  // stream, so this is one cheap re-parse of the finished text, not a
  // full re-render.
  try { renderStreamingUpdate(assistantMsg); } catch (e) { console.error('[render] final repaint:', e); }

  // Response timer: stamp how long this generation took. The client was
  // attached for the whole turn, so local wall-clock (ms precision) is
  // exact here — server job stamps only matter on the resume path.
  assistantMsg.genMs = Math.max(0, Date.now() - (assistantMsg.genStartedAt || assistantMsg.timestamp));
  delete assistantMsg.genStartedAt;
  console.log('[gen-timer] response took ' + formatGenTime(assistantMsg.genMs));

  // Diagnostic logging
  console.log('[stream] === STREAM COMPLETE ===');
  console.log('[stream] Transport:', outcome.jobMode ? 'detached job' : 'direct stream');
  console.log('[stream] Format:', normalizeThinkingFormat(activeModel && activeModel.thinkingFormat));
  console.log('[stream] Reasoning chars:', (assistantMsg.reasoning || '').length);
  console.log('[stream] Content chars:', (assistantMsg.content || '').length);
  if (assistantMsg.reasoning && !assistantMsg.content) {
    console.log('[stream] Last 500 chars of reasoning:', JSON.stringify((assistantMsg.reasoning || '').slice(-500)));
  }

  clearCotWatchdog();
  stopGenTimerTicker();
  isGenerating = false;
  turnPhase = '';
  abortController = null;
  saveState();
  // The settled reply, committed now with the turn's note removed; its job is
  // acknowledged once that is on disk (1.8.2, COMMITTED WRITES).
  turnCrumbEnd(thread);
  // The turn has settled (content is final, even on abort/error). Push to the
  // server backup NOW instead of waiting out the 2s debounce — if the user
  // navigates away inside that window the completed reply would otherwise
  // never reach /state and a later restore from a cleared origin would blank
  // it. flushStateSync is a no-op if the state is still transient.
  forceServerFlush();
  // Capture follow intent BEFORE the rebuild below — renderMessages() resets
  // scrollTop to 0 and the resulting scroll event clears scrollPinnedToBottom
  // a frame before any pin-aware scroll could run, which would otherwise leave
  // the finished reply stranded a few messages up instead of at the bottom.
  const scrollAnchor = captureScrollAnchor();
  updateInputState();
  if (thread.id === state.activeThreadId) {
    renderMessages();
    // Land at the settled bottom if the user was still following when the stream
    // ended; if they touched/scrolled away mid-stream we leave them where they're
    // reading. The forced scroll inside settleScrollAfterGeneration overrides the
    // transient pin-flip the rebuild just caused. (updateInputState above already
    // refreshed the FAB so it stays offered in the unfollowed case.)
    settleScrollAfterGeneration(scrollAnchor);
  } else {
    // The user wandered to another thread while this one finished (now
    // possible: generations keep running when you look away). Refresh the
    // sidebar preview; the settled reply is waiting when they return, and
    // the toast takes them there in one click.
    renderSidebar();
    notifyReplyFinishedElsewhere(thread, outcome, assistantMsg);
  }
  updateContextInfo();
  // Read the reply aloud if this device reads replies aloud (1.8.5).
  try { if (typeof voiceReplyDone === 'function') voiceReplyDone(thread, assistantMsg, outcome); } catch (e) { console.error('[voice]', e); }
  // A reply that wrote a file opens it in the Files panel (1.8.0).
  if (typeof filesPanelAfterReply === 'function') filesPanelAfterReply(thread, assistantMsg);

  // Advance the auto-continue chain if one is active. Errors (including
  // user-initiated aborts) kill the chain — there's no good reason to
  // keep feeding messages into a broken server, and if the user hit Stop
  // they almost certainly want the whole thing to halt, not just the
  // current generation.
  //
  // In a group chat the round decides what happens next: another member
  // replies, or the round is over and only then does a chain move on.
  if (_group && typeof groupAfterReply === 'function' && groupAfterReply(thread, assistantMsg, !sendErrored)) return;
  if (sendErrored) {
    if (autoContinue) cancelAutoContinue('generation errored or aborted');
  } else {
    maybeContinueChain();
  }
}

/* ================================================================
   THE TURN GUARD (1.8.2)

   isGenerating used to go up only when the reply started -- after the web
   search and the lore pass had been awaited. For those seconds, or minutes
   while a model reloaded, nothing said a turn was underway: Send, the
   scheduler, auto-continue and group NEXT could start a second one; a
   wake-time reconcile could replace the conversation the lore pass was about
   to write into; the hide handler did not save; and Stop was not offered.

   Now it goes up when the turn starts, so every guard that already waits on
   it covers the whole turn, and Stop shows throughout. turnPhase tells the two
   parts apart where that matters: 'prepare' (search, lore) or 'reply'.
================================================================ */
function beginTurn(thread, info) {
  isGenerating = true;
  turnPhase = 'prepare';
  _turnStopRequested = false;
  updateInputState();
  if (thread) turnCrumbStart(thread, info);
}

/* ---- The turn record (1.8.2, item 3) ---------------------------------------
   A page lost during the web search or the lore pass used to come back with
   the message and no reply, and nothing to say why. beginTurn now writes a
   note of the turn -- this device's own, never synced, like a lore pass's
   breadcrumb -- in the same committed write as the conversation, so the
   message itself is on disk before anything slow begins. The note goes when
   the turn settles or ends early. One left behind by a page that was lost,
   with no reply job or lore pass of its own to follow, offers REPLY NOW
   under the message (resumeInterruptedTurns). Nothing is sent by itself. */
const TURN_RECORD = 'turn-pending';
let _turnCrumbs = null;                  // { [threadId]: { key, kind, at, search, reroll } }
let _turnLive = null;                    // the turn this page is running: { threadId, key }
const _turnsInterrupted = new Map();     // threadId -> note, offering REPLY NOW

async function turnCrumbsLoad() {
  if (_turnCrumbs) return _turnCrumbs;
  let rec = null;
  try { if (typeof readLocalRecord === 'function') rec = await readLocalRecord(TURN_RECORD); } catch (_) {}
  if (!_turnCrumbs) _turnCrumbs = (rec && typeof rec === 'object' && !Array.isArray(rec)) ? rec : {};
  return _turnCrumbs;
}

function _turnRecord() {
  return { name: TURN_RECORD, value: (_turnCrumbs && Object.keys(_turnCrumbs).length) ? _turnCrumbs : null };
}

function turnCrumbStart(thread, info) {
  if (!thread || !thread.id) return;
  info = info || {};
  const crumb = {
    key: (typeof newJobKey === 'function') ? newJobKey() : String(Date.now()),
    kind: info.kind || 'send', at: Date.now(), search: !!info.search, reroll: !!info.reroll
  };
  if (!_turnCrumbs) _turnCrumbs = {};
  _turnCrumbs[thread.id] = crumb;
  _turnLive = { threadId: thread.id, key: crumb.key };
  _turnsInterrupted.delete(thread.id);   // a new turn replaces any REPLY NOW
  if (typeof saveNow === 'function') saveNow(thread, { record: _turnRecord() });
}

/** The turn in this conversation is over: its note goes, in the same
 *  committed write as the conversation as it now stands. */
function turnCrumbEnd(thread) {
  if (!thread) return Promise.resolve(false);
  if (_turnLive && _turnLive.threadId === thread.id) _turnLive = null;
  if (_turnCrumbs && _turnCrumbs[thread.id]) delete _turnCrumbs[thread.id];
  return (typeof saveNow === 'function') ? saveNow(thread, { record: _turnRecord() }) : Promise.resolve(false);
}

/** The REPLY NOW offer for this conversation, if there is one. */
function turnInterruptedFor(threadId) {
  return _turnsInterrupted.get(threadId) || null;
}

/** A reply slot that never got a word is taken back: a reroll's empty new
 *  version goes and the one before it returns; an empty new reply is removed.
 *  True when it changed something. */
function undoEmptyReplySlot(thread) {
  const msg = thread && thread.messages[thread.messages.length - 1];
  if (!msg || msg.role !== 'assistant' || String(msg.content || '').trim() || String(msg.reasoning || '').trim()) return false;
  if (Array.isArray(msg.variants) && msg.variants.length > 1) {
    if (msg.activeVariant !== msg.variants.length - 1) return false;
    const slot = msg.variants[msg.variants.length - 1];
    if (slot.content || slot.reasoning) return false;
    msg.variants.pop();
    msg.activeVariant = msg.variants.length - 1;
    applyVariantToMessage(msg);
    return true;
  }
  thread.messages.pop();
  return true;
}

/**
 * Turns this device started and lost (boot, and every wake, through
 * resumePendingJobs). A turn whose reply job or lore pass is still being
 * followed is left to that. One that is answered after all is forgotten. The
 * rest offer REPLY NOW.
 */
async function resumeInterruptedTurns() {
  const all = await turnCrumbsLoad();
  let dropped = false, found = 0;
  for (const threadId of Object.keys(all)) {
    const crumb = all[threadId];
    if (_turnLive && crumb && _turnLive.key === crumb.key) continue;   // running in this page
    const thread = state.threads.find(t => t.id === threadId);
    if (!thread) { delete all[threadId]; dropped = true; continue; }
    if (thread.pendingJob) continue;                                   // its reply is being followed
    if (typeof loreCrumbFor === 'function' && loreCrumbFor(threadId)) continue;   // its lore pass too
    const last = thread.messages[thread.messages.length - 1];
    const unanswered = !!last && (last.role === 'user' ||
      (last.role === 'assistant' && !String(last.content || '').trim() && !String(last.reasoning || '').trim()));
    if (!unanswered) { delete all[threadId]; dropped = true; continue; }
    if (!_turnsInterrupted.has(threadId)) {
      _turnsInterrupted.set(threadId, crumb);
      found++;
      console.log('[turn] a reply in "' + String(thread.name || 'thread').slice(0, 40) +
                  '" was not started before the page was lost; REPLY NOW is offered under the message');
    }
  }
  if (dropped && typeof saveNow === 'function') saveNow(null, { record: _turnRecord() });
  if (found) {
    try {
      const active = getActiveThread();
      if (active && _turnsInterrupted.has(active.id) && !isGenerating) renderMessages();
      else renderSidebar();
    } catch (_) {}
    if (typeof showModelSwitchToast === 'function') {
      showModelSwitchToast(found === 1 ? 'A reply was not started before the page closed: REPLY NOW is under that message.'
                                       : found + ' replies were not started before the page closed: REPLY NOW is under each.', 'info', 6000);
    }
  }
}

/** REPLY NOW: the turn the page lost, started again from where it stood. */
function replyNow(threadId) {
  const crumb = _turnsInterrupted.get(threadId);
  if (!crumb || isGenerating) return;
  _turnsInterrupted.delete(threadId);
  if (state.activeThreadId !== threadId && typeof switchThread === 'function') switchThread(threadId);
  const thread = getActiveThread();
  if (!thread || thread.id !== threadId) return;
  const last = thread.messages[thread.messages.length - 1];
  regenerateFromThread({ withSearch: !!crumb.search, rerollIntoLastMessage: !!last && last.role === 'assistant',
                         kind: crumb.kind || 'send' });
}

/** DISMISS: no reply after all. An empty reply slot is taken back. */
function dismissInterruptedTurn(threadId) {
  _turnsInterrupted.delete(threadId);
  const thread = state.threads.find(t => t.id === threadId);
  if (!thread) return;
  undoEmptyReplySlot(thread);
  turnCrumbEnd(thread);
  saveState();
  if (thread.id === state.activeThreadId) renderMessages();
}

/**
 * A turn that ends before its reply starts: nobody to reply, Stop pressed
 * during the search or the lore pass, or something thrown. The user's message
 * stays posted. opts.reroll puts back the reply a reroll had emptied for its
 * new version; opts.group ends a group chat's round.
 */
function endTurnEarly(thread, opts) {
  opts = opts || {};
  isGenerating = false;
  turnPhase = '';
  try { renderLoreIndicator(''); } catch (_) {}
  if (opts.reroll && thread) {
    const msg = thread.messages[thread.messages.length - 1];
    if (msg && msg.role === 'assistant' && Array.isArray(msg.variants) && msg.variants.length > 1 &&
        msg.activeVariant === msg.variants.length - 1) {
      const slot = msg.variants[msg.variants.length - 1];
      if (!(slot.content || slot.reasoning)) {
        msg.variants.pop();
        msg.activeVariant = msg.variants.length - 1;
        applyVariantToMessage(msg);
      }
    }
  }
  if (opts.group && typeof groupEndRound === 'function' && typeof _groupRound !== 'undefined' && _groupRound) {
    try { groupEndRound(thread, 'stopped'); } catch (e) { console.error('[group]', e); }
  }
  // Over, by choice or for good: no REPLY NOW for it (1.8.2).
  if (thread && typeof turnCrumbEnd === 'function') turnCrumbEnd(thread);
  saveState();
  updateInputState();
  try { renderAutoContinueIndicator(); } catch (_) {}
  if (thread && thread.id === state.activeThreadId) renderMessages();
  else { try { renderSidebar(); } catch (_) {} }
  try { updateContextInfo(); } catch (_) {}
}

function stopGeneration(opts = {}) {
  // User explicitly stopped — kill any auto-continue chain too. The abort
  // will trigger the chain-halt path in sendMessage's catch handler, but
  // we cancel here proactively so the indicator hides immediately and
  // tells the user the whole sequence is dead, not just the current gen.
  // (keepChain is set by the smart token limit: trimming one reply is
  // normal operation, and the chain should carry on to the next post.)
  if (autoContinue && !opts.keepChain) cancelAutoContinue('user stopped generation');
  // A group chat's AUTO stops with it too; the round ends when this reply does.
  if (!opts.keepChain && typeof groupStopRequested === 'function') groupStopRequested();
  // Any stop but the smart limit's and Auto Reroll's own ends the turn:
  // no reroll may start after it (runGenerationWithReroll, 03-generation.js).
  if (!opts.keepChain && typeof _genStopRequested !== 'undefined') _genStopRequested = true;
  // A stop before the reply has started (1.8.2): Stop shows for the whole
  // turn, so it can land during the web search or the lore pass. The turn
  // ends where it is (sendMessage and regenerateFromThread check), and a lore
  // pass in flight is cancelled -- an interruption, so its messages stay.
  if (!opts.keepChain) {
    _turnStopRequested = true;
    if (typeof loreStopLive === 'function') loreStopLive();
  }
  // Detached job: ask the server to abort its upstream call. llama-server
  // frees the slot, the worker marks the job 'cancelled', and the poll loop
  // observes the terminal state (usually within ~300ms).
  if (currentJob && !currentJob.cancelSent) {
    currentJob.cancelSent = true;
    // Tiny JSON body: some HTTP stacks 411 a bodyless POST; '{}' is universal.
    privacyFetch(`${JOBS_URL}/${encodeURIComponent(currentJob.id)}/cancel`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {});
  }
  // Legacy direct stream: same in-page abort as before.
  if (abortController) abortController.abort();
}

/* ================================================================
   COT INFINITE RUNTIME WATCHDOG
   If cotTimeoutEnabled, sets a timer at generation start.
   If the stream is still running when the timer fires, it aborts
   with a distinct note so the user knows it was auto-culled.
================================================================ */
let _cotWatchdogId = null;

/* The user's runtime limit in whole minutes, or 0 when it is switched off.
   One reader for both places that enforce it: the timer below, which runs
   while this page is open, and the server, which is sent the same limit with
   every job (startGenerationJob in 03-generation.js) so it still holds after
   the tab is closed or the phone sleeps. Since roadmap 1.7.7 #4 there is no
   fixed cap behind it -- off means a reply runs until it ends or you stop it. */
function cotTimeoutLimitMinutes() {
  if (!state.settings || !state.settings.cotTimeoutEnabled) return 0;
  return Math.max(1, parseInt(state.settings.cotTimeoutMinutes) || 2);
}

function startCotWatchdog() {
  clearCotWatchdog();
  const mins = cotTimeoutLimitMinutes();
  if (!mins) return;
  console.log(`[cot-watchdog] Armed — will auto-stop after ${mins} min`);
  _cotWatchdogId = setTimeout(() => {
    if (isGenerating) {
      console.warn('[cot-watchdog] Runtime limit reached — stopping generation');
      _cotWatchdogId = null;
      // Tag the stop so applyGenerationOutcome can append the timeout-specific
      // note. Routed through stopGeneration so BOTH transports (detached job
      // cancel + direct-stream abort) honor the cull.
      _cotCulledFlag = true;
      stopGeneration();
    }
  }, mins * 60 * 1000);
}

function clearCotWatchdog() {
  if (_cotWatchdogId !== null) {
    clearTimeout(_cotWatchdogId);
    _cotWatchdogId = null;
  }
}

function updateCotTimeoutRow() {
  const enabled = document.getElementById('set-cot-timeout-enabled').checked;
  const wrap = document.getElementById('cot-timeout-timer-wrap');
  if (wrap) {
    wrap.style.opacity = enabled ? '1' : '0.35';
    wrap.style.pointerEvents = enabled ? '' : 'none';
  }
}

/* ================================================================
   EDIT / DELETE / REROLL
================================================================ */
function editMessage(index) {
  state.editingIndex = index;
  renderMessages();
  const area = document.getElementById('edit-area');
  if (area) { area.focus(); area.selectionStart = area.value.length; }
}

function cancelEdit() {
  state.editingIndex = null;
  renderMessages();
}

function saveEdit(index) {
  const area = document.getElementById('edit-area');
  if (!area) return;
  const newContent = area.value.trim();
  if (!newContent) return;
  const thread = getActiveThread();
  if (!thread) return;

  const msg = thread.messages[index];

  if (msg.role === 'user') {
    // Capture the prior wording as a variant BEFORE we overwrite anything,
    // so the user can flip back to it via the ◀ ▶ navigator. Symmetric
    // with rerollMessage() on the assistant side: every edit is preserved.
    //
    // CRUCIAL: a user edit truncates and regenerates everything below this
    // message. That downstream subtree — this message's AI reply and every
    // reroll / turn that followed it — belongs to the wording being edited
    // AWAY from. Snapshot it here, BEFORE the truncation, and park it on
    // that wording's variant as its `continuation`. Flipping the navigator
    // back to that wording restores the whole branch, AI rerolls and all,
    // instead of finding it deleted. (This is the fix for "editing loses
    // the unique AI rerolls": each wording now owns its own conversation
    // tree rather than sharing one destructible tail.)
    const priorDownstream = thread.messages.slice(index + 1);

    // First-time edit on a plain user message: promote the existing content
    // (plus any search results / attachments that belonged to that wording)
    // into variant 0, and hand it the downstream generated under it.
    // Subsequent edits: sync whatever's currently visible into the active
    // slot first (covers the case where the user flipped to an older wording
    // and THEN hit Edit — we'd otherwise drop the flipped-to wording), then
    // re-park the current downstream on that active variant.
    if (!Array.isArray(msg.variants) || msg.variants.length === 0) {
      msg.variants = [{
        content:        msg.content || '',
        timestamp:      msg.timestamp || Date.now(),
        searchData:     msg.searchData,
        attachmentText: msg.attachmentText,
        attachments:    msg.attachments,
        continuation:   priorDownstream
      }];
      msg.activeVariant = 0;
    } else {
      syncActiveVariant(msg);
      const activeIdx = msg.activeVariant ?? 0;
      if (msg.variants[activeIdx]) msg.variants[activeIdx].continuation = priorDownstream;
    }

    // Append the new wording as a fresh variant and switch to it. Its branch
    // starts empty (continuation: []) and is generated below; it gets parked
    // automatically the first time the user flips away from it.
    // Search results and attachments don't carry forward — they belong to
    // the prior wording. If search is enabled and applies to the new wording,
    // the regenerate cycle below will populate searchData on the active
    // message via sendMessage's search step path. (We use the same {} shape
    // the assistant reroll path uses so applyVariantToMessage's
    // delete-when-absent branches fire and the top-level msg drops the stale
    // fields cleanly.)
    msg.variants.push({
      content:      newContent,
      timestamp:    Date.now(),
      continuation: []
    });
    msg.activeVariant = msg.variants.length - 1;
    applyVariantToMessage(msg);

    // Truncate to the edited message (the prior branch is now safely parked
    // on its variant, not lost) and regenerate the new branch.
    thread.messages = thread.messages.slice(0, index + 1);
    state.editingIndex = null;
    saveState();
    renderMessages();
    scrollToBottom();
    regenerateFromThread();
  } else {
    // AI edit: save in place, no regeneration.
    // If this message tracks reroll variants, mirror the edit into
    // the active variant so flipping away and back doesn't revert.
    msg.content = newContent;
    if (Array.isArray(msg.variants)) {
      syncActiveVariant(msg);
    }
    state.editingIndex = null;
    saveState();
    renderMessages();
    scrollToBottom();
  }
}

function deleteMessage(index) {
  const thread = getActiveThread();
  if (!thread || !thread.messages[index]) return;
  const gone = thread.messages.splice(index, 1)[0];
  saveState();
  renderMessages();
  updateContextInfo();
  const who = gone.role === 'user' ? 'your message' : 'the reply';
  undoable({
    label: 'Deleted ' + who,
    undo: () => {
      thread.messages.splice(Math.min(index, thread.messages.length), 0, gone);
      if (getActiveThread() === thread) { renderMessages(); updateContextInfo(); }
    },
  });
}

/* ----------------------------------------------------------------
   VARIANTS (in-thread alternative history)

   Both directions of the conversation use the same variant
   machinery, with different triggers:

     ASSISTANT — every Reroll keeps the prior generation as a
     flippable variant on the same message. A good response three
     rerolls back isn't gone, it's just a click away.

     USER — every Edit keeps the prior wording as a flippable
     variant on the same message. Lets you thumb through different
     phrasings without losing them.

   In both cases the ◀ ▶ navigator shows the variants for that
   message. Flipping an ASSISTANT variant is local — it re-selects a
   reroll of that one message and leaves the rest of the conversation
   alone. Flipping a USER variant swaps the whole branch beneath it
   (see `continuation` below): each wording carries its own downstream.
   For "what would the conversation look like if I'd taken a
   different path here?" use Branch — that's the heavier sibling-
   thread tool. Variants are the cheap in-place history.

   Data shape (all fields optional; absent = legacy single-variant):
     msg.variants     = [ {content, reasoning, searchData,
                           attachmentText, attachments, timestamp,
                           continuation}, ... ]
     msg.activeVariant = index into variants

   continuation (USER variants only) is the downstream subtree that
   followed that wording — the array of messages after this one, each
   carrying its own variants / rerolls. It's how a user edit keeps,
   rather than destroys, the AI replies that belonged to the prior
   wording: editing parks the live downstream on the wording being
   left and starts the new wording on a fresh branch; flipping the
   navigator swaps between whole branches. Assistant variants share a
   single downstream and omit it. Messages sitting in a parked
   continuation are NOT in thread.messages, so they don't count toward
   context or tokens until that branch is restored.

   Fields are stored per-variant whether or not they apply to the
   role — reasoning/searchData are typically assistant-side,
   attachmentText/attachments are user-side, but storing all of
   them uniformly keeps sync/apply role-agnostic.

   The top-level msg.* fields always MIRROR the active variant.
   That's deliberate: every other piece of code in this app
   (context builder, token estimator, lore summariser, copy/edit/
   delete, search-results renderer) reads m.content directly.
   Mirroring means none of them needs to learn what a variant is —
   the active one IS the message, from their point of view.
   Variants are an additive layer.

   Flipping a USER variant restores that wording's parked branch (its
   continuation) into thread.messages: msg.content becomes the
   flipped-to wording AND the downstream below it becomes the AI
   replies / rerolls that were generated under that wording. Nothing
   regenerates and no tokens are spent — a flip just re-selects an
   already-built branch — so ◀ ▶ stays cheap and non-destructive while
   no longer losing the tree. To start a NEW branch from a prior
   wording, flip to it and Edit (which forks a fresh continuation off
   that wording) or Reroll the AI reply below. Legacy user variants
   saved before branches were tracked carry no continuation: the active
   branch is captured the first time you flip away from it, and
   wordings whose branches predate this feature (discarded by the old
   edit path) restore empty until regenerated — no NEW loss, just the
   honest state of data the previous code had already dropped.
---------------------------------------------------------------- */

/** Copy the message's current visible fields into the active variant slot. */
function syncActiveVariant(msg) {
  if (!msg || !Array.isArray(msg.variants)) return;
  const idx = msg.activeVariant;
  if (idx == null || idx < 0 || idx >= msg.variants.length) return;
  const v = msg.variants[idx];
  v.content   = msg.content   || '';
  v.reasoning = msg.reasoning || '';
  // Optional fields — store as-is (including undefined) so a variant that
  // had no search results / no attachments doesn't inherit a stale set
  // from whatever was on the message a moment ago. searchData applies to
  // both roles (user messages get it from the web-search step in
  // sendMessage; assistant messages don't currently use it but the field
  // is reserved). attachmentText / attachments are user-only in practice.
  v.searchData     = msg.searchData;
  v.attachmentText = msg.attachmentText;
  v.attachments    = msg.attachments;
  v.genMs          = msg.genMs;        // response-timer readout, per variant
  v.smartCapped    = msg.smartCapped;  // smart-limit ✂ marker, per variant
  v.toolCalls      = msg.toolCalls;    // card-tool calls this variant made
  v.autoReroll     = msg.autoReroll;   // Auto Reroll's ↻ marker, per variant
  v.timestamp  = msg.timestamp || v.timestamp || Date.now();
}

/** Mirror the active variant's fields back onto the top-level message. */
function applyVariantToMessage(msg) {
  if (!msg || !Array.isArray(msg.variants)) return;
  const idx = msg.activeVariant;
  if (idx == null || idx < 0 || idx >= msg.variants.length) return;
  const v = msg.variants[idx];
  msg.content   = v.content   || '';
  msg.reasoning = v.reasoning || '';
  if (v.searchData !== undefined && v.searchData !== null) {
    msg.searchData = v.searchData;
  } else {
    delete msg.searchData;
  }
  // Same delete-when-absent pattern for user-side fields, so flipping
  // back to a variant that didn't have attachments doesn't surface a
  // stale chip row from the next variant over.
  if (v.attachmentText !== undefined && v.attachmentText !== null) {
    msg.attachmentText = v.attachmentText;
  } else {
    delete msg.attachmentText;
  }
  if (Array.isArray(v.attachments)) {
    msg.attachments = v.attachments;
  } else {
    delete msg.attachments;
  }
  // Per-generation metadata: each variant owns its own timer readout and
  // smart-limit marker — same delete-when-absent pattern so a variant
  // generated before these features (or never capped) doesn't inherit a
  // stale badge from the variant the user just flipped away from.
  if (typeof v.genMs === 'number') {
    msg.genMs = v.genMs;
  } else {
    delete msg.genMs;
  }
  if (v.smartCapped) {
    msg.smartCapped = v.smartCapped;
  } else {
    delete msg.smartCapped;
  }
  if (Array.isArray(v.toolCalls) && v.toolCalls.length) {
    msg.toolCalls = v.toolCalls;
  } else {
    delete msg.toolCalls;
  }
  if (v.autoReroll && typeof v.autoReroll === 'object') {
    msg.autoReroll = v.autoReroll;
  } else {
    delete msg.autoReroll;
  }
  if (v.timestamp) msg.timestamp = v.timestamp;
}

/**
 * Flip the displayed variant on a message (user or assistant).
 * delta is -1 (previous) or +1 (next). No-op if the move would
 * go out of bounds, if the message has fewer than 2 variants,
 * or if a generation is currently in flight (don't yank the rug
 * out from under streaming).
 */
function switchVariant(messageIndex, delta) {
  const thread = getActiveThread();
  if (!thread || isGenerating) return;
  const msg = thread.messages[messageIndex];
  if (!msg) return;
  if (!Array.isArray(msg.variants) || msg.variants.length < 2) return;

  const cur = msg.activeVariant ?? 0;
  const next = cur + delta;
  if (next < 0 || next >= msg.variants.length) return;

  // Capture any in-place edits the user made to the currently selected
  // variant's own fields before we swap away from it.
  syncActiveVariant(msg);

  // For USER messages, each variant owns the downstream subtree that
  // followed that wording — its AI reply plus every reroll / turn after it.
  // Park the live downstream on the variant we're leaving, then restore the
  // downstream belonging to the variant we're moving to, so the ◀ ▶
  // navigator swaps the WHOLE branch. No regeneration and no token burn —
  // we're just re-selecting an already-generated tree — and, crucially, the
  // AI rerolls that belong to each wording are never lost. Assistant
  // variants are rerolls of a single message and share one downstream, so
  // they carry no continuation and this whole block is skipped for them.
  if (msg.role === 'user') {
    msg.variants[cur].continuation = thread.messages.slice(messageIndex + 1);
  }

  msg.activeVariant = next;
  applyVariantToMessage(msg);

  if (msg.role === 'user') {
    const restored = Array.isArray(msg.variants[next].continuation)
      ? msg.variants[next].continuation
      : [];
    thread.messages = thread.messages.slice(0, messageIndex + 1).concat(restored);
  }

  saveState();
  renderMessages();
  // Don't scroll — the user is reading variants, not chasing the bottom.
}

function rerollMessage() {
  const thread = getActiveThread();
  if (!thread || isGenerating) return;
  if (thread.pendingJob) {   // unresolved detached job — let resume handle it first
    showModelSwitchToast('A reply is still generating in this thread — reattaching…', 'info', 3500);
    resumePendingJobs();
    return;
  }
  const lastIdx = thread.messages.length - 1;
  const msg = thread.messages[lastIdx];
  if (!msg || msg.role !== 'assistant') return;

  // Lazy-init: if this is the first reroll on a plain message,
  // promote its current content to variant 0 so it isn't lost.
  if (!Array.isArray(msg.variants) || msg.variants.length === 0) {
    msg.variants = [{
      content:    msg.content    || '',
      reasoning:  msg.reasoning  || '',
      searchData: msg.searchData,
      genMs:      msg.genMs,
      smartCapped: msg.smartCapped,
      toolCalls:  msg.toolCalls,
      autoReroll: msg.autoReroll,
      timestamp:  msg.timestamp  || Date.now()
    }];
    msg.activeVariant = 0;
  } else {
    // Already has variants — make sure whatever's on screen right
    // now (could be a different variant the user flipped to) is
    // captured before we move past it.
    syncActiveVariant(msg);
  }

  // Append a fresh empty variant and switch to it. Streaming will
  // fill content/reasoning on the top-level message; on completion
  // we sync those into this new slot.
  msg.variants.push({
    content: '',
    reasoning: '',
    searchData: undefined,
    timestamp: Date.now()
  });
  msg.activeVariant = msg.variants.length - 1;

  // Clear the mirrored fields so the renderer shows a typing
  // indicator instead of the previous variant's text bleeding
  // into the new generation. genMs/smartCapped belong to the OLD
  // variant (already captured above); smartCapped in particular
  // gates the stream feeder and must not leak into the new one.
  msg.content = '';
  msg.reasoning = '';
  delete msg.searchData;
  delete msg.genMs;
  delete msg.smartCapped;
  delete msg._smartLimitAt;
  delete msg.toolCalls;        // the new variant makes its own calls
  delete msg.toolPrefix;
  delete msg.autoReroll;       // and has its own rerolls, if any
  msg.timestamp = Date.now();

  saveState();
  renderMessages();
  scrollToBottom();
  regenerateFromThread({ rerollIntoLastMessage: true });
}

async function regenerateFromThread(options = {}) {
  const thread = getActiveThread();
  if (!thread || isGenerating) return;
  if (thread.pendingJob && (!currentJob || currentJob.id !== thread.pendingJob.id)) {
    showModelSwitchToast('A reply is still generating in this thread — reattaching…', 'info', 3500);
    resumePendingJobs();
    return;
  }

  // Same reset as sendMessage — fresh turn starts without a stale marker.
  pendingLoreCompressionNote = null;
  // The turn is in flight from here (THE TURN GUARD, below).
  beginTurn(thread, {
    kind: options.kind || (options.rerollIntoLastMessage ? 'regenerate' : (options.groupCard ? 'group' : 'edit')),
    search: !!options.withSearch, reroll: !!options.rerollIntoLastMessage
  });

  // Who answers (see sendMessage). In a group chat:
  //   options.groupCard        the round names the member (js/29-groups.js)
  //   rerollIntoLastMessage    the member who wrote the reply writes it again
  //   otherwise                an edited or scheduled message: a new round
  const _group = (typeof threadGroup === 'function') ? threadGroup(thread) : null;
  // A turn that ends before its reply starts puts a reroll's reply back.
  const _early = { group: _group, reroll: !!options.rerollIntoLastMessage };
  let card, apiMessages;
  try {
    if (!_group) card = getActiveCard();
    else if (options.groupCard) card = options.groupCard;
    else if (options.rerollIntoLastMessage) card = groupRerollCard(thread, _group);
    else card = await groupTurnCard(thread, _group, { startedBy: 'user' });
    if (!card) { endTurnEarly(thread, { reroll: _early.reroll }); groupNobodyReplies(thread); return; }

    // Optional web search — used by scheduler
    // Results saved on the user message so they persist in context/lore
    if (options.withSearch) {
      const lastUserMsg = [...thread.messages].reverse().find(m => m.role === 'user');
      if (lastUserMsg && !lastUserMsg.searchData) {
        const found = await runWebSearch(lastUserMsg.content, 5, searchCharBudget(card));
        if (found.results.length > 0) {
          lastUserMsg.searchData = formatSearchResults(found.results, found.label);
          saveState();
          // Not only the scheduler's now: REPLY NOW asks for the search a lost turn wanted (1.8.2).
          console.log(`[search] saved ${found.results.length} results to the message`);
        } else if (found.error) {
          console.warn('[search] ' + found.error);
        }
      }
    }
    if (_turnStopRequested) { endTurnEarly(thread, _early); return; }

    ({ apiMessages } = await buildContextMessages(thread, card));
    if (_turnStopRequested) { endTurnEarly(thread, _early); return; }
  } catch (e) {
    endTurnEarly(thread, { reroll: _early.reroll });
    throw e;
  }

  turnPhase = 'reply';
  isGenerating = true;
  updateInputState();

  // When invoked by rerollMessage(), the last assistant message has
  // already been prepped (active variant slot is empty, content
  // cleared) — stream INTO it rather than pushing a fresh one, so
  // the variants array stays attached to a single message instead
  // of getting split across two.
  let assistantMsg;
  if (options.rerollIntoLastMessage &&
      thread.messages.length > 0 &&
      thread.messages[thread.messages.length - 1].role === 'assistant') {
    assistantMsg = thread.messages[thread.messages.length - 1];
    // Defensive reset — rerollMessage() should have already done
    // this, but if some other call path ever flips the flag we
    // don't want stale text bleeding into the stream. smartCapped
    // MUST be cleared here: it gates the feeder, and a stale flag
    // from the previous variant would freeze the new stream.
    assistantMsg.content = '';
    assistantMsg.reasoning = '';
    delete assistantMsg.searchData;
    delete assistantMsg.smartCapped;
    delete assistantMsg._smartLimitAt;
    delete assistantMsg.genMs;
    delete assistantMsg.toolCalls;
    delete assistantMsg.toolPrefix;
    delete assistantMsg.autoReroll;
    assistantMsg.timestamp = Date.now();
    // Reroll re-authors the turn: the new text comes from whatever card is
    // active now, so the stamp moves with it rather than keeping the old one.
    assistantMsg.cardId = card.id;
  } else {
    assistantMsg = { role: 'assistant', content: '', timestamp: Date.now(), cardId: card.id };
    thread.messages.push(assistantMsg);
  }
  assistantMsg.genStartedAt = Date.now();   // response timer starts now (persisted — see sendMessage)
  renderMessages();
  scrollToBottom();
  // New stream → follow it (mirrors sendMessage).
  scrollPinnedToBottom = true;
  updateFollowButton();

  abortController = new AbortController();
  _cotCulledFlag = false;
  startCotWatchdog();
  startGenTimerTicker();

  const logitBiasParams = await buildLogitBias(card);
  // A group reply also stops where it starts writing another member's line.
  const _stopParams = (typeof groupStopParams === 'function')
    ? groupStopParams(getStopStrings(), thread, card) : getStopStrings();
  console.log('[gen] family=' + ((activeModel && activeModel.family) || 'unknown') +
              ' stop=' + JSON.stringify(_stopParams.stop || []) +
              '  (run gobboDiag() to dump the exact prompt the model receives)');
  const requestBody = { model: getRequestModelName(), messages: apiMessages, stream: true, max_tokens: -1, ...getCardSamplerParams(card), ...getCardThinkingParams(card), ..._stopParams, ...logitBiasParams };

  // Shared transport: detached server-side job when available (survives
  // navigation), legacy direct stream otherwise. See sendMessage.
  const outcome = await runGenerationWithReroll(thread, assistantMsg, requestBody, { card });

  // Flush parser state and scrub any format-specific stray markers, then
  // stamp the abort/error note so it lands after the scrubbed text.
  finalizeStreamMessage(assistantMsg);
  if (_group && typeof groupCleanReply === 'function') groupCleanReply(assistantMsg, thread, card);
  // In a group chat every member after the first replies through here, so
  // its 'reply' hook runs here as the first member's does in sendMessage.
  // (A reroll, in any chat, has never run it and still does not.)
  if (_group && !options.rerollIntoLastMessage) {
    try {
      const _edited = transformViaCardHook('reply', assistantMsg.content || '', { card: card, thread: thread });
      if (_edited !== assistantMsg.content) assistantMsg.content = _edited;
    } catch (e) { console.error('[card-code] reply hook:', e); }
  }
  applyGenerationOutcome(assistantMsg, outcome, 'plain');
  if (!outcome.errored && (assistantMsg.content || assistantMsg.reasoning)) { if (typeof noteReplyModel === 'function') noteReplyModel(thread); }

  // Final repaint. Nothing between here and the last streamed token has
  // touched the DOM, and by now four things have changed underneath it:
  //
  //   1. finalizeStreamMessage flushes the last pending bytes into
  //      .content (03-generation.js), after the last surgical paint.
  //   2. It may also reparent .reasoning into .content when a thinking
  //      model never emitted a channel marker.
  //   3. The card-code 'reply' hook can rewrite the text outright.
  //   4. Markdown that only resolves once the text is COMPLETE was last
  //      parsed mid-stream. A closing backtick, fence or quote that had
  //      not arrived yet leaves the partial parse frozen in the DOM --
  //      which is why dialogue colouring looked random: a quote whose
  //      closing mark landed in the final chunk never got coloured, and a
  //      quote inside a not-yet-closed code span got coloured and stayed
  //      that way.
  //
  // renderStreamingUpdate is the same surgical painter used during the
  // stream, so this is one cheap re-parse of the finished text, not a
  // full re-render.
  try { renderStreamingUpdate(assistantMsg); } catch (e) { console.error('[render] final repaint:', e); }

  // Response timer (before the variant sync so the slot captures it).
  assistantMsg.genMs = Math.max(0, Date.now() - (assistantMsg.genStartedAt || assistantMsg.timestamp));
  delete assistantMsg.genStartedAt;
  console.log('[gen-timer] response took ' + formatGenTime(assistantMsg.genMs));

  // If this message has a variants array (i.e. the user has rerolled
  // it at least once), persist the just-streamed content into the
  // currently active variant slot so flipping back to it later shows
  // exactly what was generated — including any error/abort suffixes.
  if (Array.isArray(assistantMsg.variants)) {
    syncActiveVariant(assistantMsg);
  }

  clearCotWatchdog();
  stopGenTimerTicker();
  isGenerating = false;
  turnPhase = '';
  abortController = null;
  saveState();
  turnCrumbEnd(thread);   // committed, note removed -- see sendMessage
  forceServerFlush();   // collapse the debounce — see sendMessage for rationale
  const scrollAnchor = captureScrollAnchor();   // capture before the rebuild clobbers it
  updateInputState();
  if (thread.id === state.activeThreadId) {
    renderMessages();
    settleScrollAfterGeneration(scrollAnchor);   // pin-aware end-of-stream scroll (see sendMessage)
  } else {
    renderSidebar();   // finished off-screen — refresh the preview, leave the view alone
    notifyReplyFinishedElsewhere(thread, outcome, assistantMsg);
  }
  updateContextInfo();
  // Read the reply aloud if this device reads replies aloud (1.8.5).
  try { if (typeof voiceReplyDone === 'function') voiceReplyDone(thread, assistantMsg, outcome); } catch (e) { console.error('[voice]', e); }
  if (typeof filesPanelAfterReply === 'function') filesPanelAfterReply(thread, assistantMsg);
  // A group chat's round carries on from here, or ends (see sendMessage).
  if (_group && typeof groupAfterReply === 'function') {
    groupAfterReply(thread, assistantMsg, !(outcome.errored || (outcome.aborted && !assistantMsg.smartCapped)));
  }
}

/* ================================================================
   JOB RESUME — pick generations back up after navigation

   Every thread that started a detached job carries a persisted
   `pendingJob` breadcrumb. On boot we follow each one:

     · terminal (done/cancelled/error) → replay the server's SSE
       transcript from byte 0 through the normal parser and fold the
       finished reply into history. Silent, in the background — by
       the time you open the thread, the reply is just... there.
     · still running → re-attach live: the streaming UI, Stop button,
       and watchdog all come back exactly as if you'd never left.
     · vanished (server restarted + swept) → keep whatever partial
       text the periodic saves captured and stamp an honest note.

   Replays are deterministic because the transcript is byte-stable
   and the parser is a pure function of the byte sequence: resuming
   produces character-for-character what live streaming would have.
================================================================ */

/**
 * Fold one job (any state) into its thread. `live` = attach with the full
 * generating UI (isGenerating, watchdog, Stop); otherwise it's a quiet
 * background replay of an already-terminal job.
 */
async function finalizeJobIntoThread(thread, jobId, { live = false } = {}) {
  // Locate the reply message this job was streaming into; recreate it if
  // the breadcrumb outlived the message (e.g. deleted mid-flight).
  let msg = thread.messages.find(m => m.jobId === jobId);
  if (!msg) {
    const last = thread.messages[thread.messages.length - 1];
    if (last && last.role === 'assistant') msg = last;
  }
  if (!msg) {
    // Deliberately unstamped. Both callers are the resume-after-reload sweep,
    // which replays jobs across arbitrary threads — getActiveCard() here is
    // whatever is selected now, quite possibly for a different conversation.
    // Leaving it blank falls through to thread.cardId, which is at least the
    // right thread. See makeCastResolver() in js/09-threads.js.
    msg = { role: 'assistant', content: '', timestamp: Date.now() };
    thread.messages.push(msg);
  }
  msg.jobId = jobId;

  // Clean slate for the replay — the transcript is the source of truth and
  // strictly supersedes any partial text the 2.5s ticker saved. That
  // includes the smart-limit cut marker: it gates the feeder, and the
  // replay re-derives it (deterministically) from the same byte stream.
  // A reload between tool rounds: the completed rounds' text was kept as
  // toolPrefix (runGenerationWithTools), and this job's transcript holds only
  // the round that was running. Replay onto the prefix, not a blank.
  msg.content = (msg.toolPrefix && msg.toolPrefix.content) || '';
  msg.reasoning = (msg.toolPrefix && msg.toolPrefix.reasoning) || '';
  delete msg.toolPrefix;
  delete msg._parseState;
  delete msg._pendingToolCalls;
  delete msg._finishReason;
  delete msg.smartCapped;
  delete msg._smartLimitAt;
  delete msg.genMs;
  // msg.toolCalls is kept: calls from rounds before the pending one were
  // recorded and saved as they ran, and this replay covers only the last
  // round's transcript.
  // Response timer: keep the clock that started before the reload. The
  // message's own persisted stamp is best; the pendingJob breadcrumb is
  // the fallback (both are client wall-clock ms from the original send).
  if (!msg.genStartedAt && thread.pendingJob && thread.pendingJob.startedAt) {
    msg.genStartedAt = thread.pendingJob.startedAt;
  }

  if (live) {
    isGenerating = true;
    abortController = new AbortController();
    _cotCulledFlag = false;
    startCotWatchdog();
    startGenTimerTicker();
    updateInputState();
    if (thread.id === state.activeThreadId) renderMessages();
  }

  const outcome = await attachLoadFailure(await runGenerationStream(thread, msg, null, { resumeJobId: jobId }));
  finalizeStreamMessage(msg);
  // A resumed round that ended in tool calls is not continued (v1): the
  // tools live in this page's card code, and the loop that would run them
  // and ask again ended with the page that left. Record what was asked and
  // say so, so a reroll is one click away.
  const interrupted = takePendingToolCalls(msg);
  if (interrupted.length && !outcome.errored && !outcome.aborted) {
    recordToolCalls(msg, interrupted.map(c => ({
      name: c.name, args: c.arguments, result: 'not run: the page was left before this call ran',
      error: true, ms: 0
    })));
    msg.content += '\n\n*(tool call interrupted by leaving the page — reroll to start the reply again)*';
  }
  applyGenerationOutcome(msg, outcome, 'plain');
  if (!outcome.errored && (msg.content || msg.reasoning)) { if (typeof noteReplyModel === 'function') noteReplyModel(thread); }

  // Final repaint. Nothing between here and the last streamed token has
  // touched the DOM, and by now four things have changed underneath it:
  //
  //   1. finalizeStreamMessage flushes the last pending bytes into
  //      .content (03-generation.js), after the last surgical paint.
  //   2. It may also reparent .reasoning into .content when a thinking
  //      model never emitted a channel marker.
  //   3. The card-code 'reply' hook can rewrite the text outright.
  //   4. Markdown that only resolves once the text is COMPLETE was last
  //      parsed mid-stream. A closing backtick, fence or quote that had
  //      not arrived yet leaves the partial parse frozen in the DOM --
  //      which is why dialogue colouring looked random: a quote whose
  //      closing mark landed in the final chunk never got coloured, and a
  //      quote inside a not-yet-closed code span got coloured and stayed
  //      that way.
  //
  // renderStreamingUpdate is the same surgical painter used during the
  // stream, so this is one cheap re-parse of the finished text, not a
  // full re-render.
  try { renderStreamingUpdate(msg); } catch (e) { console.error('[render] final repaint:', e); }

  // Response timer. The server's own stamps are the honest answer here:
  // for a background replay the reply finished at some point while the tab
  // was closed, so client wall-clock would count the whole absence. Only
  // fall back to wall-clock on a LIVE re-attach (clock ran through the
  // reload, same machine) when an older fileserver omits the stamps.
  if (typeof outcome.startedAt === 'number' && typeof outcome.updatedAt === 'number' &&
      outcome.updatedAt >= outcome.startedAt) {
    msg.genMs = (outcome.updatedAt - outcome.startedAt) * 1000;
  } else if (live && msg.genStartedAt) {
    msg.genMs = Math.max(0, Date.now() - msg.genStartedAt);
  }
  delete msg.genStartedAt;
  if (typeof msg.genMs === 'number') console.log('[gen-timer] response took ' + formatGenTime(msg.genMs));

  if (Array.isArray(msg.variants)) syncActiveVariant(msg);

  if (live) {
    clearCotWatchdog();
    stopGenTimerTicker();
    isGenerating = false;
    abortController = null;
  }

  saveState();
  // The turn that started this reply, on a page that is gone, is over too:
  // the reply is committed with its note removed (1.8.2).
  if (typeof turnCrumbEnd === 'function') turnCrumbEnd(thread);
  forceServerFlush();
  // Before renderMessages(), not after: the rebuild sets scrollTop to 0, so an
  // anchor read afterwards describes the top of the thread rather than where
  // the user actually was. This site used to read scrollPinnedToBottom here
  // for the same reason and had the same problem -- the pin was already
  // clobbered by the time it looked.
  const scrollAnchor = captureScrollAnchor();
  updateInputState();
  if (thread.id === state.activeThreadId) {
    renderMessages();
    settleScrollAfterGeneration(scrollAnchor);
  } else {
    renderSidebar();
    // A re-attached reply that finishes while another chat is open. The quiet
    // replay (live: false) is announced by its caller instead.
    if (live) notifyReplyFinishedElsewhere(thread, outcome, msg);
  }
  updateContextInfo();
  return outcome;
}

// One cheap status peek (no transcript bytes). null = couldn't reach server.
async function _peekJob(jobId) {
  try {
    const r = await privacyFetch(`${JOBS_URL}/${encodeURIComponent(jobId)}?from=0&max=0`, { cache: 'no-store' });
    if (r.status === 404) return { status: 'lost' };
    if (!r.ok) return null;
    return await r.json();
  } catch (_) { return null; }
}

// One resume pass at a time. Wake events (visibility / pageshow / focus /
// online) burst on app return, and the boot pass may still be mid-flight —
// two concurrent passes would replay the same transcript into the same
// message twice, interleaved. Latecomers simply drop; whatever they would
// have found, the in-flight pass is already finding.
let _resumingJobs = false;
// Wake-driven resumes hold off until the boot sequence (state load, server
// conflict check, first resume pass) has finished — resuming against a
// state blob that checkServerStateOnBoot may be about to replace would
// stream a reply into thread objects that are about to be swapped out.
let _appBooted = false;

/**
 * Between tool rounds there is no job at all (runGenerationWithTools), so a
 * page closed while a tool ran leaves a reply that simply stops. The loop
 * keeps `toolPrefix` on the message only while it is alive; one still there
 * with no pending job and nothing generating is a loop that died with the
 * page. Say so, the way an interrupted resume does, and clear it.
 */
function sweepInterruptedToolLoops() {
  if (isGenerating) return;
  let touched = false;
  for (const thread of state.threads || []) {
    if (thread.pendingJob) continue;
    for (const msg of thread.messages || []) {
      if (!msg || !msg.toolPrefix) continue;
      delete msg.toolPrefix;
      const note = '\n\n*(tool call interrupted by leaving the page — reroll to start the reply again)*';
      if (msg.role === 'assistant' && !(msg.content || '').includes(note)) msg.content = (msg.content || '') + note;
      delete msg.genStartedAt;
      touched = true;
    }
  }
  if (touched) { saveState(); try { renderSidebar(); } catch (e) {} }
}

async function resumePendingJobs() {
  if (_resumingJobs) return;
  _resumingJobs = true;
  try {
    sweepInterruptedToolLoops();
    if (jobsAvailable === false) { await resumeInterruptedTurns(); return; }
    // Lore passes this device left unfinished (1.8.2), first: a turn runs its
    // pass before its reply, so a pass from before is the older of the two.
    if (typeof resumePendingLore === 'function') {
      try { await resumePendingLore(); } catch (e) { console.warn('[lore] resume:', e && e.message); }
    }
    // A breadcrumb with a key and no id (1.8.2) is a reply whose POST went out
    // while the page was lost: the key finds the job, if the server got it.
    const pending = state.threads.filter(t => t.pendingJob && (t.pendingJob.id || t.pendingJob.key));
    if (pending.length === 0) { await resumeInterruptedTurns(); return; }
    console.log(`[jobs] ${pending.length} pending generation(s) found — resuming`);

    // Newest first so, if several are somehow live, the most recent gets the
    // interactive attach.
    pending.sort((a, b) => ((b.pendingJob.startedAt || 0) - (a.pendingJob.startedAt || 0)));

    const running = [];
    for (const thread of pending) {
      let jobId = thread.pendingJob.id;
      if (!jobId) {
        const found = await findJobByKey(thread.pendingJob.key);
        if (found === null) {
          console.warn('[jobs] could not reach server to look up a reply by its key');
          continue;
        }
        if (!found.id) {
          // It never reached the server: the reply never started. Its empty
          // slot is taken back, and the turn's note offers REPLY NOW.
          console.log('[jobs] a reply was never started (its request did not arrive); offering REPLY NOW');
          undoEmptyReplySlot(thread);
          delete thread.pendingJob;
          if (!_turnsInterrupted.has(thread.id) && !(_turnCrumbs && _turnCrumbs[thread.id])) {
            if (!_turnCrumbs) _turnCrumbs = {};
            _turnCrumbs[thread.id] = { key: newJobKey(), kind: 'send', at: Date.now(), search: false, reroll: false };
          }
          saveNow(thread, { record: _turnRecord() });
          continue;
        }
        jobId = found.id;
        thread.pendingJob.id = jobId;
        const slot = thread.messages[thread.messages.length - 1];
        if (slot && slot.role === 'assistant' && !slot.jobId) slot.jobId = jobId;
      }
      const info = await _peekJob(jobId);
      if (info === null) {
        // Server unreachable right now — keep the breadcrumb; a later boot,
        // reload, or app-wake retries. Don't guess at an outcome we can't see.
        console.warn('[jobs] could not reach server to resume', jobId);
        continue;
      }
      if (info.status === 'running') { running.push(thread); continue; }
      if (info.status === 'lost') {
        // Transcript is gone (restart + sweep). Keep whatever partial text the
        // periodic saves captured, stamp an honest note, clear the breadcrumb.
        const msg = thread.messages.find(m => m.jobId === jobId) ||
                    thread.messages[thread.messages.length - 1];
        // Nothing was written at all (1.8.2): a note on an empty message is a
        // reply that says only that it is missing. Take the slot back and
        // offer REPLY NOW instead.
        if (msg && msg.role === 'assistant' && msg === thread.messages[thread.messages.length - 1] &&
            !String(msg.content || '').trim() && !String(msg.reasoning || '').trim()) {
          undoEmptyReplySlot(thread);
          delete thread.pendingJob;
          if (!(_turnCrumbs && _turnCrumbs[thread.id])) {
            if (!_turnCrumbs) _turnCrumbs = {};
            _turnCrumbs[thread.id] = { key: newJobKey(), kind: 'send', at: Date.now(), search: false, reroll: false };
          }
          saveNow(thread, { record: _turnRecord() });
          continue;
        }
        if (msg && msg.role === 'assistant') {
          const note = '\n\n*(interrupted — the server no longer has this reply; it was likely restarted while you were away)*';
          if (!(msg.content || '').includes(note)) msg.content = ((msg.content || '')) + note;
          delete msg.jobId;
          delete msg.genStartedAt;   // clock has no honest end point — don't leave it ticking in storage
        }
        delete thread.pendingJob;
        saveState();
        renderSidebar();
        continue;
      }
      // Terminal with a transcript: quiet background replay.
      jobsAvailable = true;
      const outcome = await finalizeJobIntoThread(thread, jobId, { live: false });
      if (!outcome.errored && !outcome.aborted) {
        if (thread.id === state.activeThreadId) {
          showModelSwitchToast(`Reply finished while you were away — "${(thread.name || 'thread').slice(0, 32)}"`, 'ok', 5000);
        } else {
          notifyReplyFinishedElsewhere(thread, outcome, null, 'Reply finished while you were away —');
        }
      }
    }

    // Re-attach live to still-running jobs, one at a time (the app's model is
    // one generation in flight; llama-server queues the rest anyway).
    for (const thread of running) {
      if (isGenerating) break;   // something else grabbed the slot (e.g. user already sent)
      jobsAvailable = true;
      showModelSwitchToast(`Still generating in "${(thread.name || 'thread').slice(0, 32)}" — re-attached`, 'info', 4000,
                           thread.id === state.activeThreadId ? undefined : { threadId: thread.id });
      await finalizeJobIntoThread(thread, thread.pendingJob.id, { live: true });
    }
    // Turns that were lost before their reply started (1.8.2).
    await resumeInterruptedTurns();
  } finally {
    _resumingJobs = false;
  }
}

