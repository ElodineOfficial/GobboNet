/* @gobbonet-split js/13-dashboard.js
   Moved verbatim from chat.html lines 8535-9138.
   landing page
   Load order is a contract -- see REFACTOR-PLAN.md before reordering.
   @end-split-header */
/* ================================================================
   LANDING PAGE DASHBOARD
   Shown when no thread is active. Displays scheduled tasks,
   active character cards, and placeholder default characters.
================================================================ */
/* Offline pill text.

   This used to read "OFFLINE - run launch.bat" no matter what. There is no
   launch.bat on Linux, so issue #43's reporter went hunting the disk for a
   file that could not exist; and on Windows 1.7 launch.bat only adds models,
   the launcher being gobbonet.exe. Wrong on every platform.

   So: say what actually happened. serverOfflineReason carries llama-server's
   own words when the supervisor caught them -- "out of device memory" and
   friends -- which is the difference between a user fixing their GPU layers
   and a user filing an issue. The full text also goes in the tooltip, since
   llama.cpp can be wordy and the pill is one line.

   escapeHtml is doing real work here: this string comes from a subprocess's
   stderr and lands in both text and attribute context. */
function offlineStatusHtml() {
  const MAX = 200;
  // Idle stand-down (Discord request, 11 Dec 2026): resting, not broken.
  if (serverOfflinePhase === 'stood_down') {
    return `<span class="landing-status-idle" title="${escapeHtml(STANDING_DOWN_NOTE)}">&#9675; STANDING DOWN — the model is unloaded to free memory; your next message reloads it</span>`;
  }
  if (serverOfflinePhase === 'starting') {
    const detail = serverOfflineReason ? ' — ' + escapeHtml(serverOfflineReason.slice(0, MAX)) : '…';
    return `<span class="landing-status-ok">&#9679; LOADING MODEL${detail}</span>`;
  }
  // A known cause (1.8.0, #67): the plain sentence on the pill, and
  // llama.cpp's own line under "details" (offlineDetailsHtml). Without one,
  // the line itself, as before.
  const said = serverOfflineAdvice || serverOfflineReason;
  if (said) {
    const full = escapeHtml(serverOfflineReason || said);
    const shown = escapeHtml(said.slice(0, MAX)) + (said.length > MAX ? '…' : '');
    return `<span class="landing-status-err" title="${full}">&#9679; OFFLINE — ${shown}</span>`;
  }
  return `<span class="landing-status-err">&#9679; OFFLINE — llama-server is not responding</span>`;
}

/* Under the pill when a load failed: llama.cpp's own line, and where the
   engine's whole account is. The file is named, not its folder -- this page
   may be on a phone -- and gobbonet doctor on the PC prints the full path. */
function offlineDetailsHtml() {
  if (serverConnected || serverOfflinePhase !== 'error' || !serverOfflineReason) return '';
  return `<details class="landing-offline-details">` +
    `<summary>details</summary>` +
    `<code>${escapeHtml(serverOfflineReason)}</code>` +
    `<div>The engine's full log is llama-server.log in GobboNet's data folder; <code>gobbonet doctor</code> on the PC shows where.</div>` +
    `</details>`;
}

/* One character on the home screen. */
function landingCharHtml(c) {
  const isActive = c.id === state.activeCardId;
  const avatarHtml = renderAvatar(c.avatar, c.name);
  const desc = (c.personality || c.writingStyle || '').slice(0, 72);
  return `
      <div class="landing-char-card ${isActive ? 'landing-char-active' : ''}" role="button" tabindex="0"${isActive ? ' aria-current="true"' : ''}
           data-card-id="${escapeHtml(c.id)}" onclick="activateCard('${escapeJsAttr(c.id)}')" title="Set as active character">
        <div class="landing-char-avatar">${avatarHtml}</div>
        <div class="landing-char-info">
          <div class="landing-char-name">${escapeHtml(c.name)}</div>
          <div class="landing-char-desc">${escapeHtml(desc)}${desc.length >= 72 ? '…' : ''}</div>
        </div>
        ${isActive ? '<span class="landing-char-badge">ACTIVE</span>' : ''}
      </div>`;
}

/* "Your characters" on the home screen, in the same folders as CAST.
   With no folders the list is flat, as it always was. Each folder is a header
   that opens and closes it, sharing its open or closed state with CAST
   (toggleCastFolder in js/15-cards.js); characters in no folder come last. */
function landingCharsHtml() {
  const cards = state.characterCards || [];
  const folders = (typeof castFolders === 'function') ? castFolders('card') : [];
  if (!folders.length) return cards.map(landingCharHtml).join('');
  const keyOf = castFolderKeyFn('card');
  let html = '';
  for (const f of folders) {
    const members = cards.filter(c => keyOf(c) === f.id);
    const open = !f.collapsed;
    html += `
      <div class="landing-char-folder" role="button" tabindex="0" aria-expanded="${open}" data-folder-id="${escapeHtml(f.id)}"
           onclick="toggleCastFolder('card','${escapeJsAttr(f.id)}')" title="${open ? 'Close' : 'Open'} this folder">
        <span class="folder-chevron">${open ? '&#9662;' : '&#9656;'}</span>
        <span class="landing-char-folder-name">&#128193; ${escapeHtml(f.name)}</span>
        <span class="folder-count">${members.length}</span>
      </div>`;
    if (open) html += members.length
      ? members.map(landingCharHtml).join('')
      : `<div class="landing-char-folder-empty">// empty</div>`;
  }
  const loose = cards.filter(c => !keyOf(c));
  if (loose.length) html += `<div class="landing-char-unfiled">// NO FOLDER</div>` + loose.map(landingCharHtml).join('');
  return html;
}

function renderLandingPage() {
  const now = new Date();
  const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

  // Connection status pill
  const connHtml = serverConnected
    ? `<span class="landing-status-ok">&#9679; LLAMA-SERVER ONLINE</span>`
    : offlineStatusHtml();

  // ── Scheduled tasks ────────────────────────────────────────────
  let schedHtml = '';
  if (state.schedules.length === 0) {
    schedHtml = `<div class="landing-empty">No scheduled tasks — use // SCHED to create one.</div>`;
  } else {
    schedHtml = state.schedules.map(s => {
      const thread = state.threads.find(t => t.id === s.threadId);
      const threadName = thread ? escapeHtml(thread.name) : '[deleted]';
      const typeLabel = s.recurring === 'daily' ? '&#8635; Daily' : '&#9201; Once';
      const searchLabel = s.useSearch ? ' &#128269;' : '';
      // Fired-today or past-once = dimmed
      const today = now.toDateString();
      const done = (s.lastFired === today) || (s.recurring !== 'daily' && s.time < currentTime);
      return `
        <div class="landing-sched-item ${done ? 'landing-sched-done' : 'landing-sched-active'}"
             onclick="openScheduler()" title="Open scheduler">
          <span class="landing-sched-time">${escapeHtml(s.time)}</span>
          <span class="landing-sched-type">${typeLabel}${searchLabel}</span>
          <span class="landing-sched-thread">&#8594; ${threadName}</span>
          <span class="landing-sched-prompt">${escapeHtml(s.prompt.slice(0, 60))}${s.prompt.length > 60 ? '…' : ''}</span>
        </div>`;
    }).join('');
  }

  // ── Your characters ────────────────────────────────────────────
  const charHtml = landingCharsHtml();

  // ── Default / preset characters loaded from default-characters.json ──
  let presetHtml = '';
  if (defaultCharacters.length === 0) {
    presetHtml = `<div class="landing-empty">No default characters loaded — add entries to default-characters.json.</div>`;
  } else {
    presetHtml = defaultCharacters.map((p, i) => {
      const icon = p.icon || '&#9864;';
      const name = escapeHtml(p.name || 'Unnamed');
      const desc = escapeHtml((p.desc || '').slice(0, 80));
      // If the preset has full card data, clicking installs it as a new character
      // card. We pass the array INDEX (not a serialized copy) — embedding a
      // JSON.stringify'd object in the onclick attribute broke the handler: the
      // JSON string's leading double-quote closed the attribute, so the click was
      // a no-op. installDefaultChar looks the preset back up by index.
      const hasCardData = !!(p.writingStyle || p.personality);
      // 1.7.9: one already added says so, and one whose shipped version has
      // changed since (the Informant, rewritten for each release) offers
      // UPDATE instead of an "already in your list" dead end.
      const st = hasCardData ? defaultCharState(p) : 'preset';
      const clickAttr = st === 'new'
        ? `onclick="installDefaultChar(${i})" role="button" tabindex="0" title="Install as character card"`
        : st === 'update'
        ? `onclick="installDefaultChar(${i})" role="button" tabindex="0" title="Replace your copy's prompt with the version that ships with GobboNet (UNDO brings yours back)"`
        : st === 'same'
        ? `title="Already in your characters; pick it in CHARS"`
        : `title="${name}"`;
      const badge = {
        new: '<span class="landing-preset-badge landing-preset-badge-install">+ ADD</span>',
        update: '<span class="landing-preset-badge landing-preset-badge-update">UPDATE</span>',
        same: '<span class="landing-preset-badge">ADDED</span>',
      }[st] || '<span class="landing-preset-badge">PRESET</span>';
      return `
        <div class="landing-preset-card ${st === 'new' || st === 'update' ? 'landing-preset-installable' : ''}" data-preset="${i}" data-preset-state="${st}" ${clickAttr}>
          <div class="landing-preset-icon">${icon}</div>
          <div class="landing-char-info">
            <div class="landing-char-name">${name}</div>
            <div class="landing-char-desc">${desc}</div>
          </div>
          ${badge}
        </div>`;
    }).join('');
  }

  return `
    <div class="landing-page">

      <div class="landing-header">
        <div class="landing-title">GOBBONET_HQ</div>
        <div class="landing-subtitle">// local inference terminal &nbsp;|&nbsp; ${connHtml}</div>
        ${offlineDetailsHtml()}
        <div class="landing-subtitle" style="margin-top:4px; color:var(--green-dim);">&#128274; llama.cpp — zero telemetry, fully offline</div>
      </div>

      <div class="landing-section">
        <div class="landing-section-header">
          <span>&#9201; SCHEDULED TASKS</span>
          <button class="btn btn-sm" onclick="openScheduler()">Manage</button>
        </div>
        <div class="landing-sched-list">${schedHtml}</div>
      </div>

      <div class="landing-section">
        <div class="landing-section-header">
          <span>&#9864; YOUR CHARACTERS</span>
          <button class="btn btn-sm" onclick="openCharacters()">Manage</button>
        </div>
        <div class="landing-char-list">${charHtml}</div>
      </div>
${(typeof landingGroupsHtml === 'function') ? landingGroupsHtml() : ''}

      <div class="landing-section" data-tour="help">
        <div class="landing-section-header">
          <span>&#128126; DEFAULT CHARACTERS</span>
          <span class="landing-tag">JSON</span>
        </div>
        <div class="landing-char-list">${presetHtml}</div>
      </div>

      <div class="landing-hint">// select a thread from the sidebar &mdash; or create a new one to begin</div>
    </div>`;
}

function renderMessages() {
  const container = document.getElementById('messages');
  const thread = getActiveThread();
  const title = document.getElementById('thread-title');
  // The Files panel and its count follow the conversation on screen (1.8.0,
  // js/27-files-panel.js). It reads the thread, not the DOM, so it can go first.
  if (typeof filesPanelSync === 'function') { try { filesPanelSync(); } catch (e) { console.error('[files]', e); } }

  if (!thread) {
    title.textContent = 'GOBBONET';
    // Keep every scroll position across the rebuild. The landing page is not
    // only drawn once: js/24-boot.js re-renders it every five seconds to
    // refresh the connection pill, and the innerHTML rebuild below creates
    // fresh scroll boxes at 0. A list scrolled down and left alone snapped
    // back to the top by itself within five seconds.
    //
    // Only when the landing page is ALREADY showing: arriving from a thread
    // must not inherit that thread's position. The lists match by order,
    // which is safe because renderLandingPage() always draws the same three
    // (scheduled tasks, your characters, default characters), empty or not.
    //
    // Reported, with the fix, by larckdrakengold; extended here to the
    // scheduled-tasks list, which had the same bug. Roadmap 1.7.7 item #2.
    const LANDING_SCROLLERS = '.landing-sched-list, .landing-char-list';
    const wasLanding = !!container.querySelector('.landing-page');
    const pageTop = container.scrollTop;
    const listTops = [...container.querySelectorAll(LANDING_SCROLLERS)].map(l => l.scrollTop);
    const html = renderLandingPage();
    const paintLanding = () => { container.innerHTML = html; };
    if (!wasLanding || typeof keepFocusAcross !== 'function') paintLanding();
    else if (!sameMarkup(container, html)) keepFocusAcross(container, paintLanding);
    if (wasLanding) {
      container.scrollTop = pageTop;
      container.querySelectorAll(LANDING_SCROLLERS).forEach((l, i) => { l.scrollTop = listTops[i] || 0; });
    }
    const homeBtn = document.getElementById('home-btn');
    if (homeBtn) homeBtn.classList.add('hidden');
    return;
  }

  const homeBtn2 = document.getElementById('home-btn');
  if (homeBtn2) homeBtn2.classList.remove('hidden');
  title.textContent = thread.name;

  if (thread.messages.length === 0) {
    // A group chat can also be started by its members: NEXT, under the chat.
    const inGroup = typeof threadGroup === 'function' && !!threadGroup(thread);
    container.innerHTML = `
      <div class="welcome">
        <h2>AWAITING INPUT</h2>
        <p>${inGroup ? '// type below to begin, or press &#9654; NEXT to let them start' : '// type below to begin'}</p>
      </div>`;
    return;
  }

  // Identity is resolved PER MESSAGE, not once for the list. Resolving it
  // once here was issue #19: every assistant turn wore the currently-selected
  // character. See makeCastResolver() in js/09-threads.js for the order.
  //
  // The four colours below used to be four consts. They are now derived from
  // whichever card/persona a given turn belongs to, memoised per identity so
  // safeCssColor still runs a handful of times per render rather than once
  // per message.
  //
  // Cards and personas can arrive from an imported file or a synced peer, and
  // these values land directly in style="color:..." attributes below.
  // Allowlist the shapes a colour picker produces; anything else falls back to
  // the 1.5.8 defaults rather than to empty, so a hostile value degrades to the
  // correct colour instead of to no colour.
  const cast = makeCastResolver(thread);
  const _colorMemo = new Map();
  const colorsOf = (who, isUser) => {
    if (_colorMemo.has(who)) return _colorMemo.get(who);
    const pair = {
      text: safeCssColor(who.textColor,
        isUser ? FALLBACK_PERSONA_TEXT_COLOR : FALLBACK_CARD_TEXT_COLOR),
      dialog: safeCssColor(who.dialogColor,
        isUser ? FALLBACK_PERSONA_DIALOG_COLOR : FALLBACK_CARD_DIALOG_COLOR),
    };
    _colorMemo.set(who, pair);
    return pair;
  };

  // ── Branch origin banner ────────────────────────────────────────
  let branchBannerHtml = '';
  if (thread.forkSource) {
    const sourceThread = state.threads.find(t => t.id === thread.forkSource.threadId);
    const sourceName = sourceThread ? escapeHtml(sourceThread.name.replace(/^⑂\s*/, '')) : '[deleted]';
    // Synced data: a peer can put anything here, and it lands in markup as
    // "at message N". Numbers only.
    const forkAt = Math.max(0, Math.floor(Number(thread.forkSource.at) || 0));
    const siblings = getSiblingBranches(thread);
    const myIdx = siblings.findIndex(t => t.id === thread.id);
    const totalSibs = siblings.length;

    let sibNavHtml = '';
    if (totalSibs > 1) {
      const prevSib = siblings[myIdx - 1];
      const nextSib = siblings[myIdx + 1];
      sibNavHtml = `
        <div class="branch-sibling-nav">
          <button class="branch-nav-btn" ${!prevSib ? 'disabled' : ''} onclick="switchToBranch('${escapeJsAttr(prevSib ? prevSib.id : '')}')" title="Previous branch" aria-label="Previous branch">◀</button>
          <span class="branch-nav-label">Branch ${myIdx + 1} / ${totalSibs}</span>
          <button class="branch-nav-btn" ${!nextSib ? 'disabled' : ''} onclick="switchToBranch('${escapeJsAttr(nextSib ? nextSib.id : '')}')" title="Next branch" aria-label="Next branch">▶</button>
        </div>`;
    }

    branchBannerHtml = `
      <div class="branch-origin-bar">
        <span class="branch-origin-icon">⑂</span>
        <span class="branch-origin-label">
          Branched from
          <button class="branch-origin-link" onclick="switchToBranch('${escapeJsAttr(thread.forkSource.threadId)}')">${sourceName}</button>
          at message ${forkAt + 1}
        </span>
        ${sibNavHtml}
      </div>`;
  }

  // ── Message list with fork-point indicators ──────────────────────
  // Find the boundary index where archived → live transitions, so we
  // can insert a single "folded into lore" divider once instead of
  // marking every message individually.
  //
  // The divider goes after the folded messages. For a card that takes from
  // the middle (js/08-rag.js), the opening is live and comes BEFORE them, so
  // "the first live message" would put the divider above the whole chat.
  let lastFoldedIdx = -1;
  for (let i = thread.messages.length - 1; i >= 0; i--) {
    if (thread.messages[i].archived && !thread.messages[i].cardNote) { lastFoldedIdx = i; break; }
  }
  const isLive = (m) => !m.archived && m.role !== 'system';
  let firstLiveIdx = -1;
  for (let i = lastFoldedIdx + 1; i < thread.messages.length; i++) {
    if (isLive(thread.messages[i])) { firstLiveIdx = i; break; }
  }
  // Nothing live after them: the first live message anywhere, as before.
  if (firstLiveIdx < 0) firstLiveIdx = thread.messages.findIndex(isLive);
  const archivedCount = thread.messages.filter(m => m.archived).length;

  const messageRows = thread.messages.map((m, i) => {
    // Card notes render as a collapsed block rather than a chat turn. They
    // are marked .archived so the model never sees them, which reuses the
    // rolling archive's existing "visible but not sent" flag rather than
    // inventing a second one.
    if (m.cardNote) {
      const noteBody = parseMarkdown(m.content || '', null);
      return `<div class="message message-card-note">
        <details class="cot-block card-note-block"${m.cardNoteOpen ? ' open' : ''}>
          <summary class="cot-summary">&#128220; ${escapeHtml(m.cardNoteLabel || 'Note')}</summary>
          <div class="cot-content">${noteBody}</div>
        </details>
      </div>`;
    }

    if (m.role === 'system') return '';
    const isUser = m.role === 'user';
    // Whoever actually produced THIS turn. cardName/userName are still used
    // below for {{char}}/{{user}} expansion, so a line written by CodeGoblin
    // keeps saying CodeGoblin after you switch away from it.
    const msgCard = cast.cardFor(m);
    const msgPersona = cast.personaFor(m);
    const cardName = msgCard.name || 'Assistant';
    const userName = msgPersona.name || 'Anonymous';
    const roleLabel = isUser ? userName : cardName;
    const avatar = isUser
      ? renderAvatar(msgPersona.avatar, userName)
      : renderAvatar(msgCard.avatar, cardName);
    const archivedClass = m.archived ? ' archived' : '';
    const className = `message message-${m.role}${archivedClass}`;
    const { text: textColor, dialog: dialogColor } =
      colorsOf(isUser ? msgPersona : msgCard, isUser);
    // Display-time safety net: assistant messages saved before the unwrap fix
    // (or produced by any path that bypasses finalize) may still hold a raw
    // tool-call envelope. Unwrap for display only; stored content is untouched.
    const displayContent = isUser ? m.content : unwrapToolCallText(m.content);
    const parsed = parseMarkdown(translateTemplates(displayContent, cardName, userName, true), dialogColor);
    const textColorStyle = textColor ? ` style="color:${textColor};"` : '';
    const isLastAI = !isUser && i === thread.messages.length - 1;
    const isEditing = state.editingIndex === i;

    let actionsHtml = '';
    if (!isGenerating) {
      if (isUser) {
        actionsHtml = `
          <button class="msg-action-btn btn-edit" onclick="editMessage(${i})" title="Edit">Edit</button>
          <button class="msg-action-btn btn-delete" onclick="deleteMessage(${i})" title="Delete">Del</button>
          <button class="msg-action-btn" onclick="copyMessage(${i})" title="Copy">Copy</button>`;

        // Edit-variant navigator: shown on any user message that has been
        // edited at least once (variants.length > 1 because the first edit
        // promotes the original wording to variant 0 and appends the new
        // one as variant 1). Flipping is visual-only — the AI reply below
        // doesn't auto-regenerate. To explore a different conversational
        // path from a prior wording, flip to it and Reroll the AI reply,
        // or use Branch.
        if (Array.isArray(m.variants) && m.variants.length > 1) {
          const cur = (m.activeVariant ?? 0) + 1;
          const total = m.variants.length;
          const atFirst = (m.activeVariant ?? 0) === 0;
          const atLast  = (m.activeVariant ?? 0) === total - 1;
          actionsHtml += `
          <span class="variant-nav" title="Flip between prior wordings — each keeps its own AI replies and rerolls. Flipping restores that wording's whole branch below; it doesn't regenerate or spend tokens. To branch anew from a wording, flip to it and Edit.">
            <button class="variant-nav-btn" ${atFirst ? 'disabled' : ''} onclick="switchVariant(${i}, -1)" title="Previous wording (restores its branch)" aria-label="Previous wording">◀</button>
            <span class="variant-nav-label">${cur}/${total}</span>
            <button class="variant-nav-btn" ${atLast ? 'disabled' : ''} onclick="switchVariant(${i}, 1)" title="Next wording (restores its branch)" aria-label="Next wording">▶</button>
          </span>`;
        }
      } else {
        actionsHtml = `
          <button class="msg-action-btn btn-edit" onclick="editMessage(${i})" title="Edit">Edit</button>
          <button class="msg-action-btn" onclick="copyMessage(${i})" title="Copy">Copy</button>
          <button class="msg-action-btn btn-delete" onclick="deleteMessage(${i})" title="Delete">Del</button>`;

        // Reroll-variant navigator: shown on any AI message that has
        // more than one variant. Lets the user flip back to an earlier
        // regeneration without losing the current one. The navigator
        // is independent of "is this the last message" — earlier
        // messages with stored variants stay flippable too.
        if (Array.isArray(m.variants) && m.variants.length > 1) {
          const cur = (m.activeVariant ?? 0) + 1;
          const total = m.variants.length;
          const atFirst = (m.activeVariant ?? 0) === 0;
          const atLast  = (m.activeVariant ?? 0) === total - 1;
          actionsHtml += `
          <span class="variant-nav" title="Flip between reroll variants — every regeneration is kept">
            <button class="variant-nav-btn" ${atFirst ? 'disabled' : ''} onclick="switchVariant(${i}, -1)" title="Previous variant" aria-label="Previous variant">◀</button>
            <span class="variant-nav-label">${cur}/${total}</span>
            <button class="variant-nav-btn" ${atLast ? 'disabled' : ''} onclick="switchVariant(${i}, 1)" title="Next variant" aria-label="Next variant">▶</button>
          </span>`;
        }

        if (isLastAI) {
          actionsHtml += `\n          <button class="msg-action-btn btn-reroll" onclick="rerollMessage()" title="Regenerate (keeps the current response as a variant you can flip back to)">Reroll</button>`;
        }
      }
      // 1.8.5: ⑂ Branch, 🎨 Picture and 🔊 Listen sit in a small ▾ menu at
      // the end of the row (js/36-msg-menu.js), so the row keeps to Edit,
      // Copy, Del and Reroll. 🎨 Picture shows only while ComfyUI is on
      // (pictureCanMake, js/32-pictures.js), and 🔊 Listen only on a
      // character's reply once Kokoro is set up (js/34-voice.js).
      const moreItems = [{
        kind: 'branch', cls: 'btn-branch', label: '⑂ Branch',
        title: isUser ? 'Branch conversation from here'
          : 'Branch from this reply — start a new thread that keeps this reply as its last AI turn, then pick up fresh',
      }];
      if (typeof pictureCanMake === 'function' && pictureCanMake() && String(m.content || '').trim()) {
        moreItems.push({ kind: 'picture', cls: 'btn-picture', label: '🎨 Picture', title: 'Make a picture of this message and the character card' });
      }
      if (typeof voiceMenuItem === 'function') { const v = voiceMenuItem(m, i); if (v) moreItems.push(v); }
      if (typeof msgMenuHtml === 'function') actionsHtml += msgMenuHtml(i, moreItems);
    }

    if (isEditing) {
      const saveLabel = isUser ? 'Save &amp; Resend' : 'Save';
      return `
        <div class="${className} editing">
          <div class="msg-header">
            <span class="msg-avatar">${avatar}</span>
            <span class="message-role">${escapeHtml(roleLabel)}</span>
          </div>
          <textarea class="edit-textarea" id="edit-area">${escapeHtml(m.content || m.reasoning || '')}</textarea>
          <div class="edit-actions">
            <button class="btn btn-sm" onclick="cancelEdit()">Cancel</button>
            <button class="btn btn-sm btn-fill" onclick="saveEdit(${i})">${saveLabel}</button>
          </div>
        </div>`;
    }

    // Show typing indicator only when generating AND no content or reasoning yet
    const isCurrentlyGenerating = isGenerating && !isUser && i === thread.messages.length - 1;
    // ...or whenever a reply is being HELD, however much of it has already
    // arrived. renderStreamingUpdate is gated during held generation, but a
    // full renderMessages() is not: switching to another thread and back
    // mid-reply rebuilds from state, and state has the partial text. Without
    // this the held reply would be revealed by the round trip -- exactly the
    // spoiler the setting exists to prevent. isGenerating is already false by
    // the time the caller's post-generation renderMessages() runs, so the
    // finished reply still lands normally.
    const holdingReply = isCurrentlyGenerating && !shouldPaintWhileStreaming();
    const showTypingDots = isCurrentlyGenerating && (holdingReply || (!m.content && !m.reasoning));
    const searchBadge = m.searchData ? '<span class="search-badge" title="Web search results attached">&#128269;</span>' : '';

    // Response timer + smart-limit badges (assistant messages only). While
    // streaming, the ⏱ badge ticks live off genStartedAt (the gen-timer
    // interval refreshes its text each second); once the turn settles it
    // shows the recorded genMs. ✂ marks replies the smart limit trimmed.
    let genBadges = '';
    if (!isUser) {
      if (isCurrentlyGenerating && m.genStartedAt) {
        genBadges += `<span class="gen-time gen-time-live" id="gen-live-timer" data-t0="${Number(m.genStartedAt) || 0}" title="Generating&hellip;">&#9201; ${escapeHtml(formatGenTime(Date.now() - m.genStartedAt) || '0s')}</span>`;
      } else if (typeof m.genMs === 'number') {
        genBadges += `<span class="gen-time" title="Response generated in ${escapeHtml(formatGenTime(m.genMs))}">&#9201; ${escapeHtml(formatGenTime(m.genMs))}</span>`;
      }
      const capped = Math.round(Number(m.smartCapped) || 0);   // synced field: numbers only
      if (capped > 0 && !isCurrentlyGenerating) {
        genBadges += `<span class="gen-cap-badge" title="Smart limit: reply capped at ~${capped} tokens (est.), cut at the sentence end — adjust in CONFIG">&#9986; ~${capped}</span>`;
      }
      if (m.autoReroll && typeof m.autoReroll === 'object' && !isCurrentlyGenerating) genBadges += autoRerollBadge(m.autoReroll);
    }
    
    // Render search results as a visible, linkified block. Since 1.8.2 it can
    // hold whole articles: each shows its first paragraph, the rest of what
    // went to the model opens under it (js/18-utils.js, searchResultsCard).
    // key names this message's results, so one left open stays open when the
    // chat is redrawn (js/11-search.js).
    let searchBlock = '';
    if (m.searchData) {
      searchBlock = searchResultsCard(m.searchData, {
        key: (thread.id || '') + ':' + (m.timestamp || i),
        isOpen: typeof searchEntryOpen === 'function' ? searchEntryOpen : null,
      });
    }

    // Build chain-of-thought collapsible block
    let cotBlock = '';
    if (m.reasoning) {
      const cotOpen = isCurrentlyGenerating && !m.content ? ' open' : '';
      const cotStatus = isCurrentlyGenerating && !m.content ? ' cot-active' : '';
      const cotLabel = isCurrentlyGenerating && !m.content
        ? '&#9881; Thinking...'
        : '&#128161; Chain of Thought';
      const cotParsed = parseMarkdown(m.reasoning, dialogColor);
      cotBlock = `
        <details class="cot-block${cotStatus}"${cotOpen}>
          <summary class="cot-summary">${cotLabel}</summary>
          <div class="cot-content">${cotParsed}</div>
        </details>`;
    }

    // Tool calls the reply made through the card's code (runGenerationWithTools).
    // Its own classes, not .cot-block: renderStreamingUpdate (14-scroll.js)
    // finds the reasoning block by that class and would paint into this one.
    let toolBlock = '';
    if (Array.isArray(m.toolCalls) && m.toolCalls.length) {
      const names = Array.from(new Set(m.toolCalls.map(c => c.name)));
      const label = m.toolCalls.length === 1 ? 'used ' + names[0]
                  : 'used ' + m.toolCalls.length + ' tools';
      const items = m.toolCalls.map(c => {
        const ms = (typeof c.ms === 'number' && c.ms > 0) ? ' <span class="tool-call-ms">' + c.ms + ' ms</span>' : '';
        return `<div class="tool-call${c.error ? ' tool-call-error' : ''}">
            <div class="tool-call-name">${escapeHtml(c.name)}${ms}</div>
            <pre class="tool-call-args">${escapeHtml(c.args || '{}')}</pre>
            <pre class="tool-call-result">${escapeHtml(c.result || '')}</pre>
          </div>`;
      }).join('');
      toolBlock = `
        <details class="tool-block">
          <summary class="tool-summary">&#128295; ${escapeHtml(label)}</summary>
          <div class="tool-content">${items}</div>
        </details>`;
    }

    // Attachment chips (files the user attached to this message)
    let attachmentsHtml = '';
    const chipAtts = Array.isArray(m.attachments) ? m.attachments.filter(a => a && a.kind !== 'picture') : [];
    if (chipAtts.length) {
      attachmentsHtml = '<div class="msg-attachments">' + chipAtts.map(a => {
        if (a.kind === 'image' && a.dataUrl) {
          return `<span class="msg-attach-chip" title="${escapeHtml(a.name)} — image, not sent to model"><img class="msg-attach-thumb" src="${escapeHtml(safeDataUrl(a.dataUrl))}" alt="${escapeHtml(a.name)}"><span>${escapeHtml(a.name)}</span></span>`;
        }
        const icon = a.kind === 'text' ? '📄' : (a.kind === 'image' ? '🖼️' : '⚠️');
        const note = a.kind === 'text' ? (a.truncated ? ' (truncated)' : '') : (a.kind === 'image' ? ' (not sent)' : ' (not sent)');
        return `<span class="msg-attach-chip" title="${escapeHtml(a.name)}${escapeHtml(note)}">${icon} ${escapeHtml(a.name)}${escapeHtml(note)}</span>`;
      }).join('') + '</div>';
    }
    // Pictures ComfyUI made for this message, and those being made (1.8.4,
    // js/32-pictures.js). Kept in the chat; never sent to the model.
    if (typeof picturesHtmlFor === 'function') {
      try { attachmentsHtml += picturesHtmlFor(m, i); } catch (e) { console.error('[pictures]', e); }
    }

    // Build main content
    let mainContent = '';
    if (showTypingDots) {
      mainContent = '<div class="message-content"><span class="typing-indicator"><span></span><span></span><span></span></span></div>';
    } else if (m.content || !m.reasoning) {
      mainContent = `<div class="message-content"${textColorStyle}>${parsed}</div>${attachmentsHtml}${searchBlock}`;
    } else {
      // Has reasoning but no content yet — show a small waiting indicator
      mainContent = `<div class="message-content" style="opacity:0.5;font-style:italic;">Composing response...</div>${attachmentsHtml}`;
    }

    return `
      <div class="${className}" data-index="${i}">
        <div class="msg-header">
          <span class="msg-avatar">${avatar}</span>
          <span class="message-role">${escapeHtml(roleLabel)}</span>
          ${searchBadge}
          ${genBadges}
        </div>
        ${cotBlock}
        ${toolBlock}
        ${mainContent}
        <div class="message-actions">${actionsHtml}</div>
      </div>`;
  });

  // Inject fork-point indicators after each message where branches diverge,
  // and a single "folded into lore" divider just before the first live
  // message when archive content exists.
  const rowsWithForks = messageRows.map((rowHtml, i) => {
    let prefix = '';
    if (archivedCount > 0 && i === firstLiveIdx) {
      const noun = archivedCount === 1 ? 'message' : 'messages';
      prefix = `
      <div class="lore-divider" title="${archivedCount} earlier ${noun} folded into lore — still visible above, no longer sent to the model">
        <span class="lore-divider-icon">📝</span>
        <span>${archivedCount} ${noun} folded into lore</span>
      </div>`;
    }
    const forksHere = getForksAt(thread.id, i + 1);
    if (forksHere.length === 0) return prefix + rowHtml;
    const forkBtns = forksHere.map(ft =>
      `<button class="branch-fork-btn" onclick="switchToBranch('${escapeJsAttr(ft.id)}')" title="${escapeHtml(ft.name)}">⑂ ${escapeHtml(ft.name.replace(/^⑂\s*/, '').slice(0, 28))}</button>`
    ).join('');
    return prefix + rowHtml + `
      <div class="branch-fork-line">
        <span class="branch-fork-line-icon">⑂</span>
        <span class="branch-fork-label">${forksHere.length} branch${forksHere.length > 1 ? 'es' : ''} from here</span>
        ${forkBtns}
      </div>`;
  });

  const paintRows = () => { container.innerHTML = branchBannerHtml + rowsWithForks.join(''); };
  if (typeof keepFocusAcross === 'function') keepFocusAcross(container, paintRows); else paintRows();

  // Persistent lore-compression marker. summarizeForLore shows a transient
  // "compressing..." indicator while it runs, but that vanishes the moment
  // it returns — and renderMessages's innerHTML reset would wipe it anyway.
  // By re-injecting this banner after every render (gated on a flag set in
  // buildContextMessages and cleared at the next user turn), the compression
  // event stays visible alongside the streaming COT, which is the point of
  // showing it in the first place. Scoped to the active thread so it doesn't
  // leak into other threads on a switch.
  if (pendingLoreCompressionNote && pendingLoreCompressionNote.threadId === thread.id) {
    const n = pendingLoreCompressionNote.count;
    const banner = document.createElement('div');
    // Clickable: seeing THAT compression happened is only half the story.
    // What it produced is the part you need when the summary starts
    // repeating itself or dropping the details the character depends on.
    const _lg = Array.isArray(thread.loreLog) ? thread.loreLog[thread.loreLog.length - 1] : null;
    const _delta = _lg ? (_lg.after - _lg.before) : null;
    const _deltaTxt = (_delta === null) ? ''
      : ' &middot; summary ' + (_delta >= 0 ? '+' : '') + _delta + ' chars';
    const _kind = pendingLoreCompressionNote.kind || 'ok';
    const _interrupted = (_kind === 'interrupted');
    const _failed = (_kind !== 'ok' && _kind !== 'skip' && !_interrupted);

    if (_interrupted) {
      // Interrupted (1.8.2): Stop, the page left, the server restarted,
      // another generation took the model. Nothing was archived and nothing
      // was lost -- the messages are still in the conversation, and the next
      // turn tries again -- so this is a note, not the warning below.
      banner.className = 'message message-system-inject lore-compressed-banner lore-banner-retry';
      banner.innerHTML = '&#128221; Lore: the summary pass was interrupted &mdash; the ' + n + ' older '
        + (n === 1 ? 'message stays' : 'messages stay') + ' in the conversation and the next turn tries again'
        + ' <span class="lore-inspect-link">why?</span>';
      banner.title = pendingLoreCompressionNote.reason || '';
      banner.setAttribute('aria-label', 'Lore compression was interrupted. '
        + (pendingLoreCompressionNote.reason || '') + ' Activate for details.');
    } else if (_failed) {
      // The other half of item 4. A compressor that has stopped working
      // is invisible by design otherwise: the messages leave the context
      // quietly, the summary stops growing, and the only record is a
      // console line and a field in the lore inspector that nobody opens
      // because nothing told them to. This is what tells them to.
      //
      // Wording is about what the USER lost, not what the request did.
      // "HTTP 400 from the model server" is true and useless; "the oldest
      // N messages were dropped" is what actually happened to their
      // conversation, and it is why the reply that follows may not
      // remember something it should.
      banner.className = 'message message-system-inject lore-compressed-banner lore-banner-warn';
      banner.innerHTML = '&#9888; Lore: could not summarise ' + n + ' older '
        + (n === 1 ? 'message' : 'messages')
        + ' &mdash; ' + (n === 1 ? 'it was' : 'they were')
        + ' dropped from the model\'s memory to keep the chat working'
        + ' <span class="lore-inspect-link">why?</span>';
      // The reason belongs on the element itself rather than only behind
      // the click, so it reaches a tooltip and a screen reader without
      // opening the inspector first.
      banner.title = pendingLoreCompressionNote.reason || '';
      banner.setAttribute('aria-label', 'Lore compression failed. '
        + (pendingLoreCompressionNote.reason || '')
        + ' Activate for details.');
    } else {
      banner.className = 'message message-system-inject lore-compressed-banner';
      banner.innerHTML = '&#128221; Lore: folded ' + n + ' older '
        + (n === 1 ? 'message' : 'messages') + ' into the summary' + _deltaTxt
        + ' <span class="lore-inspect-link">inspect</span>';
      banner.title = 'Show the current summary and how it has grown';
    }
    banner.setAttribute('role', 'button');
    banner.setAttribute('tabindex', '0');
    banner.onclick = () => openLoreInspector();
    banner.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLoreInspector(); } };
    // Sit just above the streaming assistant message so the marker is
    // visually adjacent to the COT, not orphaned at the bottom.
    const aiMsgs = container.querySelectorAll('.message-assistant');
    const lastAssistant = aiMsgs[aiMsgs.length - 1];
    if (lastAssistant) container.insertBefore(banner, lastAssistant);
    else container.appendChild(banner);
  }

  // A turn this device started and lost before its reply began (1.8.2): the
  // page was closed or thrown away during the web search or the lore pass.
  // REPLY NOW starts it again; nothing is sent by itself.
  const _lostTurn = (typeof turnInterruptedFor === 'function' && !isGenerating) ? turnInterruptedFor(thread.id) : null;
  if (_lostTurn) {
    const bar = document.createElement('div');
    bar.className = 'message message-system-inject turn-interrupted';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'This reply was not started');
    const text = document.createElement('span');
    text.textContent = '\u26A0 This reply wasn\u2019t started \u2014 the page was closed before it began.';
    const now = document.createElement('button');
    now.type = 'button';
    now.className = 'btn btn-fill turn-reply-now';
    now.textContent = 'REPLY NOW';
    now.onclick = () => replyNow(thread.id);
    const later = document.createElement('button');
    later.type = 'button';
    later.className = 'btn turn-dismiss';
    later.textContent = 'DISMISS';
    later.onclick = () => dismissInterruptedTurn(thread.id);
    bar.append(text, now, later);
    container.appendChild(bar);
  }
}

function renderSearchIndicator(status) {
  const container = document.getElementById('messages');
  // Remove previous search indicator if any
  const prev = container.querySelector('.search-indicator');
  if (prev) prev.remove();
  const div = document.createElement('div');
  div.className = 'message message-system-inject search-indicator';
  div.innerHTML = '&#128269; Web search: ' + escapeHtml(status);
  container.appendChild(div);
  scrollToBottom();
}

/* Lore-compression indicator. Mirrors renderSearchIndicator: pass a
   non-empty status to show, pass '' to clear. Without this the user
   sees the UI freeze for ~30s during summarization with zero feedback. */
function renderLoreIndicator(status) {
  const container = document.getElementById('messages');
  const prev = container.querySelector('.lore-indicator');
  if (prev) prev.remove();
  if (!status) return;
  const div = document.createElement('div');
  div.className = 'message message-system-inject lore-indicator';
  div.innerHTML = '&#128221; Lore: ' + escapeHtml(status);
  container.appendChild(div);
  scrollToBottom();
}

/* ================================================================
   LORE INSPECTOR

   The compression banner tells you a fold happened. This shows what
   came out of it, and — more usefully — how the summary has changed
   across passes.

   The size history is the diagnostic that matters. A summary doing its
   job stays roughly flat: new events displace old ones. A summary that
   grows by a similar amount every pass is appending rather than
   rewriting, which is what makes standing facts like the location get
   restated on every fold. You can read that off the deltas without
   reading a word of the text.
================================================================ */

/** Rough token estimate for display. estimateTokens is the real one. */
function _loreTokens(txt) {
  try { return estimateTokens(txt || ''); } catch (e) { return Math.ceil((txt || '').length / 4); }
}

/**
 * Did this pass give up?
 *
 * Reads the verdict recorded at fold time. The old test was
 * `after === 0`, which worked only while a failing pass returned the
 * previous lore untouched AND that lore happened to be empty -- so a
 * failure in a thread with existing lore already read as a no-op, and
 * now that failures append a gap marker `after` is never 0. Rows written
 * before this change carry no `failed` field, so the old test stays as
 * the fallback for them.
 */
function _loreRowFailed(e) {
  if (!e) return false;
  // An interrupted pass (1.8.2) lost nothing: it is retried, not failed.
  if (e.interrupted) return false;
  if (typeof e.failed === 'boolean') return e.failed;
  return !!e.why && e.after === 0;
}

/** The job a pass ran as, for the inspector: the first 8 hex characters are
 *  enough to find it in the server's log ("[jobs] started lore <id>"). */
function _loreJobTag(e) {
  const id = (e && typeof e.job === 'string') ? e.job.replace(/[^0-9a-f]/gi, '').slice(0, 8) : '';
  return id ? ' (job ' + id + ')' : '';
}

/* ================================================================
   LORE EDITOR

   The summary is the model's running account of what happened, and it is
   wrong often enough to be worth correcting by hand: a mangled name, a beat
   recorded from the wrong character's point of view, a pass that appended
   something it should have folded. It also feeds straight back into every
   subsequent prompt, so an error in it propagates rather than sitting still.

   Two things here are deliberate and are the reasons this is not the obvious
   implementation.

   ONE RENDERER, TWO MODES. The inspector is not only the summary: it also
   shows the size-across-passes table and the failure notes, which are exactly
   what a person needs in front of them while deciding what to fix. Replacing
   the panel's whole body with a textarea would hide the evidence at the moment
   it is being acted on, so the editor swaps only the summary region and
   openLoreInspector renders both modes.

   REAL BUTTONS. SAVE and CANCEL are their own controls rather than COPY
   SUMMARY relabelled. Borrowing a button means putting it back afterwards,
   which means re-creating its original handler from memory — a copy that is
   correct only until copyLoreSummary changes, and that fails silently when it
   does.
================================================================ */

// Non-null only while the editor is open: the text as it was when editing
// started, for the unsaved-changes check.
let _loreEditBaseline = null;

function loreEditorIsOpen() { return _loreEditBaseline !== null; }

function _loreEditTextarea() { return document.getElementById('lore-edit-input'); }

function loreEditIsDirty() {
  const ta = _loreEditTextarea();
  return loreEditorIsOpen() && !!ta && ta.value !== _loreEditBaseline;
}

/** Show the right buttons for the mode we are in. */
function _renderLoreActions() {
  const editing = loreEditorIsOpen();
  const show = (id, on) => { const el = document.getElementById(id); if (el) el.hidden = !on; };
  show('lore-copy-btn', !editing);
  show('lore-edit-btn', !editing);
  show('lore-cancel-btn', editing);
  show('lore-save-btn', editing);
}

function startLoreEdit() {
  const thread = getActiveThread();
  if (!thread) return;
  _loreEditBaseline = getThreadLore(thread);
  openLoreInspector({ editing: true, keepOpen: true });
  const ta = _loreEditTextarea();
  if (ta) {
    ta.focus();
    // At the end rather than selected: the common edit is adding or fixing a
    // recent beat, and landing with everything selected means one keystroke
    // can replace the lot.
    try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {}
  }
}

function cancelLoreEdit() {
  if (loreEditIsDirty() &&
      !confirm('Discard your changes to this thread\u2019s lore summary?')) return;
  _loreEditBaseline = null;
  openLoreInspector({ keepOpen: true });
}

function saveLoreEdit() {
  const thread = getActiveThread();
  const ta = _loreEditTextarea();
  if (!thread || !ta) return;
  setThreadLore(thread, ta.value);
  _loreEditBaseline = null;
  saveState();
  // The summary is part of every subsequent prompt, so the token figures in
  // the status bar are wrong until something recomputes them.
  try { render(); } catch (e) { console.warn('[lore] render after edit failed:', e); }
  openLoreInspector({ keepOpen: true });
}

/** Live character count against the budget, so an edit that will be trimmed
 *  says so before it is saved rather than after the next pass silently eats
 *  the front of it. */
function updateLoreEditMeter() {
  const ta = _loreEditTextarea();
  const meter = document.getElementById('lore-edit-meter');
  if (!ta || !meter) return;
  const n = ta.value.length;
  const max = (typeof LORE_MAX_CHARS === 'number') ? LORE_MAX_CHARS : 2400;
  meter.textContent = n + ' / ' + max + ' chars';
  const over = n > max;
  meter.dataset.over = over ? 'true' : 'false';
  if (over) {
    meter.textContent += ' \u2014 over budget; the next compression pass trims from the front';
  }
}

function openLoreInspector(opts) {
  const editing = !!(opts && opts.editing);
  if (!editing && !(opts && opts.keepOpen)) _loreEditBaseline = null;
  const thread = getActiveThread();
  if (!thread) return;
  const lore = (thread.lore || '').trim();
  const log = Array.isArray(thread.loreLog) ? thread.loreLog : [];

  const body = document.getElementById('lore-inspect-body');
  if (!body) return;

  let html = '';

  // --- current summary -------------------------------------------------
  html += '<div class="lore-section-label">Current summary</div>';
  if (editing) {
    // The raw stored text, not the trimmed `lore` above: editing a copy that
    // has already had its whitespace changed would save that change back as
    // though the user had made it.
    html += '<textarea id="lore-edit-input" class="lore-edit-input" spellcheck="true" '
          + 'aria-label="Edit the lore summary for this thread" '
          + 'oninput="updateLoreEditMeter()" '
          + 'placeholder="One short beat per line.">'
          + escapeHtml(thread.lore || '') + '</textarea>';
    html += '<div class="lore-edit-meter" id="lore-edit-meter"></div>';
  } else if (lore) {
    const beatCount = lore.split('\n').filter(l => l.trim()).length;
    html += '<div class="lore-meta">' + beatCount + ' beat' + (beatCount === 1 ? '' : 's')
          + ' &middot; ' + lore.length + ' chars &middot; ~' + _loreTokens(lore)
          + ' tokens &middot; ' + log.length + ' pass'
          + (log.length === 1 ? '' : 'es') + ' recorded</div>';
    html += '<pre class="lore-summary-text">' + escapeHtml(lore) + '</pre>';
  } else {
    html += '<div class="lore-empty">No summary yet. Compression starts once the '
          + 'conversation outgrows the context budget.</div>';
  }

  // --- growth across passes -------------------------------------------
  if (log.length) {
    html += '<div class="lore-section-label">Size across passes</div>';
    const max = Math.max.apply(null, log.map(e => Number(e.after) || 0).concat([1]));
    html += '<table class="lore-history"><thead><tr>'
          + '<th>#</th><th>time</th><th>folded</th><th>before</th>'
          + '<th>after</th><th>change</th><th></th></tr></thead><tbody>';
    log.forEach((raw, i) => {
      // The log travels with the thread through sync, so its counts are
      // untrusted. They go into markup as numbers or not at all.
      const e = { ...raw, folded: Number(raw.folded) || 0, before: Number(raw.before) || 0, after: Number(raw.after) || 0 };
      const d = e.after - e.before;
      const cls = d > 0 ? 'lore-grow' : (d < 0 ? 'lore-shrink' : '');
      const t = new Date(e.at).toLocaleTimeString();
      const pct = Math.round((e.after / max) * 100);
      html += '<tr' + (_loreRowFailed(e) ? ' class="lore-failed"' : (raw && raw.interrupted ? ' class="lore-interrupted"' : '')) + '>'
        + '<td>' + (i + 1) + '</td>'
        + '<td>' + escapeHtml(t) + '</td>'
        + '<td>' + e.folded + '</td>'
        + '<td>' + e.before + '</td>'
        + '<td>' + e.after + '</td>'
        + '<td class="' + cls + '">' + (d >= 0 ? '+' : '') + d + '</td>'
        + '<td class="lore-bar-cell"><span class="lore-bar" style="width:' + pct + '%"></span></td>'
        + '</tr>';
    });
    html += '</tbody></table>';

    // Surface the give-up reasons. A pass that changed nothing because the
    // model had nothing to add and a pass that changed nothing because the
    // request 404'd look identical in the size column.
    // A recovered pass still produced a summary, so it is a note, not a
    // failure -- amber rows are for passes that yielded nothing.
    const failed = log.filter(e => e.why && _loreRowFailed(e));
    const interrupted = log.filter(e => e && e.interrupted);
    // A pass folded in after the page came back (1.8.2) is worth a line even
    // when it went well: it is the one the page was not there to see.
    const noted  = log.filter(e => (e.why || e.resumed) && !_loreRowFailed(e) && !(e && e.interrupted));
    // The job id rides along on each reason (1.8.2), so a pass can be matched
    // to the server's log, and a retried one shows up as a second job.
    const reasons = (rows) => {
      const seen = [];
      rows.forEach(e => {
        const w = String(e.why || (e.interrupted ? 'interrupted' : 'the summary was stored')) + _loreJobTag(e)
                + (e.resumed ? ' \u2014 settled after the page came back' : '');
        if (seen.indexOf(w) === -1) seen.push(w);
      });
      return seen;
    };
    if (failed.length) {
      html += '<div class="lore-warn"><b>' + failed.length + ' of ' + log.length
            + ' passes produced no summary.</b><br>';
      reasons(failed).forEach(w => { html += '&bull; ' + escapeHtml(w) + '<br>'; });
      html += '</div>';
    }
    if (interrupted.length) {
      html += '<div class="lore-meta lore-retry-note" style="margin-top:10px"><b>' + interrupted.length
            + ' of ' + log.length + ' passes ' + (interrupted.length === 1 ? 'was' : 'were')
            + ' interrupted and tried again on a later turn.</b> '
            + 'Nothing was dropped: the messages stayed in the conversation.<br>';
      reasons(interrupted).forEach(w => { html += '&bull; ' + escapeHtml(w) + '<br>'; });
      html += '</div>';
    }
    if (noted.length) {
      html += '<div class="lore-meta" style="margin-top:10px">';
      reasons(noted).forEach(w => { html += '&bull; ' + escapeHtml(w) + '<br>'; });
      html += '</div>';
    }

    // The old warning here fired when the log grew three passes running,
    // back when compression rewrote the whole summary and growth meant it
    // was appending instead. Appending is now the design, so that warning
    // flagged correct behaviour as a fault. The useful signal changed with
    // it: what matters is the SIZE of each addition. A beat is one
    // sentence, so a pass adding a paragraph means the model is ignoring
    // the length rule and the log will bloat one entry at a time.
    const adds = log.map(e => e.after - e.before).filter(n => n > 0);
    if (adds.length >= 3) {
      const avg = Math.round(adds.reduce((a, b) => a + b, 0) / adds.length);
      if (avg > 220) {
        html += '<div class="lore-warn">Beats are averaging ' + avg + ' characters. '
              + 'They should be one sentence, nearer 60-100. The model is not '
              + 'holding to the length rule, and the log will fill with prose '
              + 'rather than plot.</div>';
      }
    }
  }

  if (!log.length && !lore) {
    html += '<div class="lore-warn">Nothing has been recorded yet. If you have '
          + 'seen the compression banner but this stays empty, the pass is '
          + 'failing rather than deciding there is nothing to add \u2014 the '
          + 'browser console logs the reason under [lore].</div>';
  }

  body.innerHTML = html;
  _renderLoreActions();
  if (editing) updateLoreEditMeter();
  document.getElementById('lore-inspect-modal').classList.add('open');
}

function closeLoreInspector() {
  // The only way out of this modal, so it is the only place the guard is
  // needed -- unlike the character editor, nothing here dismisses on Escape
  // or on a backdrop click.
  if (loreEditIsDirty() &&
      !confirm('Discard your changes to this thread\u2019s lore summary?')) return;
  _loreEditBaseline = null;
  _renderLoreActions();
  const m = document.getElementById('lore-inspect-modal');
  if (m) m.classList.remove('open');
}

/** Copy the current summary, for pasting into a bug report.
 *  There is no shared clipboard helper in this codebase -- copyMessage and
 *  copyCodeBlock each roll their own with a per-button flash -- so this does
 *  the same dance rather than inventing a dependency. */
function copyLoreSummary(btn) {
  const thread = getActiveThread();
  const txt = (thread && thread.lore) || '';
  if (!txt) return;
  const done = (ok) => {
    if (!btn) return;
    const was = btn.textContent;
    btn.textContent = ok ? 'copied' : 'failed';
    setTimeout(() => { btn.textContent = was; }, 1200);
  };
  const fallback = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      done(ok);
    } catch (e) { done(false); }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => done(true)).catch(fallback);
  } else {
    fallback();
  }
}

/** Header chip: always-available entry point, hidden when there is no lore. */
function updateLoreChip() {
  const chip = document.getElementById('lore-chip');
  if (!chip) return;
  const thread = getActiveThread();
  const lore = (thread && thread.lore) || '';
  if (!lore.trim()) { chip.style.display = 'none'; return; }
  const passes = (thread && Array.isArray(thread.loreLog)) ? thread.loreLog.length : 0;
  chip.style.display = '';
  chip.textContent = 'LORE ~' + _loreTokens(lore) + 't';
  chip.title = 'Running summary: ' + lore.length + ' chars, '
             + passes + ' compression' + (passes === 1 ? '' : 's')
             + '. Click to inspect.';
}

function updateSidebarVisibility() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  sidebar.classList.toggle('collapsed', !state.sidebarOpen);
  overlay.classList.toggle('open', state.sidebarOpen);
}

function updateInputState() {
  const hasThread = !!getActiveThread();
  const inputArea = document.querySelector('.input-area');
  const contextInfo = document.getElementById('context-info');
  if (inputArea)   inputArea.style.display   = hasThread ? '' : 'none';
  if (!hasThread && typeof inputMenuClose === 'function') inputMenuClose(false);
  if (contextInfo) contextInfo.style.display = hasThread ? '' : 'none';
  // The cast-mismatch strip is not touched here. It is a live region that has
  // to stay in the DOM and unhidden to work at all, and an empty one occupies
  // no space, so there is nothing to hide. updateCastMismatch() clears it when
  // there is no thread.
  document.getElementById('send-btn').style.display = isGenerating ? 'none' : '';
  document.getElementById('stop-btn').style.display = isGenerating ? '' : 'none';
  // Keep the textarea editable while the model is thinking/generating so the
  // user can draft their next message uninterrupted. We only swap Send → Stop
  // (above); the actual send is gated by the isGenerating guard in
  // sendMessage(), so pressing Enter mid-generation simply no-ops rather than
  // interrupting. Generation is halted only via the Stop button.
  document.getElementById('msg-input').disabled = false;
  // Reconcile the follow-to-bottom FAB on every render (thread switches,
  // edits, deletes, generation start/end all route through here). The
  // thread-change guard inside updateFollowButton handles the post-render
  // scrollTop=0 transient so it never flashes on a switch.
  updateFollowButton();
  // The group bar shows who is replying and who is next, both of which
  // change exactly when this function is called (1.8.0, js/29-groups.js).
  if (typeof renderGroupBar === 'function') { try { renderGroupBar(); } catch (e) { console.error('[group]', e); } }
  // Chat inspiration (#80, js/30-inspire.js): its tray closes when a reply
  // starts or another chat is shown.
  if (typeof inspireSync === 'function') { try { inspireSync(); } catch (e) { console.error('[inspire]', e); } }
}

/* Who is about to answer, when that is not who last answered.

   Issue #19 was that old replies wore whoever was selected now. That is fixed
   — makeCastResolver() gives every message back the character that wrote it.
   This is the other half of the same confusion: switchThread() deliberately
   does not touch activeCardId, so you can open a thread full of CodeGoblin,
   type, and have Assistant answer. The history was honest and the next message
   was a surprise.

   Compared against the LAST assistant turn, not thread.cardId. A thread that
   genuinely changed hands ten messages ago has been Assistant's for ten
   messages; measuring against the thread's original owner would nag about a
   switch the user made on purpose and has clearly finished making. What is
   worth interrupting for is the reply that is about to differ from the one
   before it.

   Deliberately silent when:
     - there is no thread, or no assistant turn yet to differ from
     - the last speaker resolves to the active card (the normal case)
     - the last speaker cannot be identified at all (legacy threads carry no
       stamp; guessing would put a banner on every old conversation)

   Reports only. Mixed-character threads stay supported, which is why the
   button offers the switch rather than performing it. */
function updateCastMismatch() {
  const el = document.getElementById('cast-mismatch');
  if (!el) return;

  // Writing the same sentence again would make a screen reader read it again,
  // and render() runs on nearly every interaction. Only touch the DOM when the
  // message actually changes.
  const show = (html) => { if (el.innerHTML !== html) el.innerHTML = html; };
  const hide = () => show('');

  const thread = getActiveThread();
  if (!thread || !thread.messages || thread.messages.length === 0) return hide();
  // A group chat changes speaker on purpose, every turn; the bar under the
  // chat says who is next (1.8.0, js/29-groups.js).
  if (typeof threadGroup === 'function' && threadGroup(thread)) return hide();

  let lastAssistant = null;
  for (let i = thread.messages.length - 1; i >= 0; i--) {
    if (thread.messages[i].role === 'assistant') { lastAssistant = thread.messages[i]; break; }
  }
  if (!lastAssistant) return hide();

  // A message with no stamp on a thread with no stamp is a legacy conversation
  // whose author we genuinely do not know. Say nothing rather than guess.
  const stamped = lastAssistant.cardId || thread.cardId;
  if (!stamped) return hide();

  const active = getActiveCard();
  if (!active || active.id === stamped) return hide();

  // Resolve through the same table renderMessages uses, so the name here and
  // the name on the last bubble cannot disagree.
  const cast = makeCastResolver(thread);
  const previous = cast.cardFor(lastAssistant);
  if (!previous || previous.name === active.name) return hide();

  // A deleted card resolves to a tombstone with id null. Naming it is still
  // useful; offering to switch to it is not.
  const canSwitch = !!(previous.id) && (state.characterCards || []).some(c => c.id === previous.id);
  const button = canSwitch
    ? `<button class="cast-mismatch-btn" onclick="activateCard('${escapeJsAttr(previous.id)}')"
         aria-label="Switch back to ${escapeHtml(previous.name)}"
         title="Switch back to ${escapeHtml(previous.name)}">Switch</button>`
    : '';

  // aria-hidden on the dot: it is decoration, and "circle" read aloud before
  // every announcement is noise.
  show(
    `<div class="cast-mismatch">` +
    `<span class="cast-mismatch-dot" aria-hidden="true"></span>` +
    `<span class="cast-mismatch-text">Replying as <strong>${escapeHtml(active.name)}</strong>` +
    ` &mdash; this thread was last answered by <strong>${escapeHtml(previous.name)}</strong>.</span>` +
    button +
    `</div>`
  );
}

function updateContextInfo() {
  const el = document.getElementById('context-info');
  const thread = getActiveThread();
  if (!thread || thread.messages.length === 0) { el.textContent = ''; return; }
  // Whoever replies next: the active character, or in a group chat the
  // member whose turn it is, since each has its own context settings.
  const card = (typeof replyCardForThread === 'function') ? replyCardForThread(thread) : getActiveCard();

  // Mirror buildContextMessages's accounting exactly. Anything less and
  // the display drifts from the value that actually triggers compression.
  const total = thread.messages.length;
  const liveMsgs = thread.messages.filter(m => !m.archived);
  const archivedCount = total - liveMsgs.length;

  const systemTokens = card ? estimateTokens(card.writingStyle) + 4 : 0;
  const liveTokens   = estimateMessagesTokens(liveMsgs);

  // Personality is now a persistent block (counted every turn when present),
  // not a periodic reminder. Mirror buildContextMessages.
  const personalityText = (card && card.personality || '').trim();
  const personalityTokens = personalityText ? estimateTokens(personalityText) + 4 : 0;

  // Authored lore (fresh from card) and the running summary (thread.lore) are
  // now separate blocks; count both.
  const authoredLore = (card && card.loreEnabled && card.startingLore) ? card.startingLore.trim() : '';
  const authoredLoreTokens = authoredLore ? estimateTokens(authoredLore) + 4 : 0;
  const summary = getThreadLore(thread);
  const summaryTokens = (summary && card && card.loreEnabled) ? estimateTokens(summary) + 4 : 0;
  const loreTokens = authoredLoreTokens + summaryTokens;

  const projected = systemTokens + personalityTokens + liveTokens + loreTokens;
  // Same resolver as buildContextMessages, so the meter cannot drift from the
  // real trigger: these were separate copies of 0.9 and 0.20 until roadmap
  // 1.7.7 #6d made them per character. Showing % against `effectiveBudget`
  // makes the readout track the actual compression trigger; otherwise users
  // see compression fire at ~80% and wonder why.
  const ctxBudget = resolveContextBudget(card);
  const budget    = Math.floor(resolveContextLimit(card) * ctxBudget.input);
  const effectiveBudget = budget - Math.floor(budget * ctxBudget.reply);
  const pct       = effectiveBudget > 0 ? Math.round((projected / effectiveBudget) * 100) : 0;

  // Format: "~projected / effectiveBudget tok (pct%)" so the percentage
  // shows how close we are to triggering compression. Add a ⚠ marker
  // when we're inside 10% of the line, and "⚠ over" once we've crossed
  // it (which means compression will fire on the next turn).
  const warn = projected > effectiveBudget ? ' ⚠ over' : (pct >= 90 ? ' ⚠' : '');
  let info = archivedCount > 0
    ? `msgs: ${liveMsgs.length}/${total} | ~${projected}/${effectiveBudget} tok (${pct}%)${warn}`
    : `msgs: ${total} | ~${projected}/${effectiveBudget} tok (${pct}%)${warn}`;
  if (loreTokens > 0) info += ` | lore: ~${loreTokens}`;
  el.textContent = info;
}

function scrollToBottom(opts) {
  // behavior:  'auto' (instant, default) or 'smooth' (animated glide).
  // respectPin: when true, the scroll is abandoned if the user has unpinned
  //             by the time the deferred callback runs. Only the streaming/
  //             auto path passes this; forced actions (send, switch thread,
  //             reroll, FAB) leave it false and always land at the end.
  const behavior   = (opts && opts.behavior) || 'auto';
  const respectPin = !!(opts && opts.respectPin);
  const container = document.getElementById('messages');
  if (!container) return;
  // Double rAF: first fires before paint, second fires after layout has settled.
  // Critical for <details open> blocks whose height isn't known until after paint.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    // Honor the follow-pin at EXECUTION time, not schedule time. During a
    // stream we queue one of these every ~80ms while the user is pinned; two
    // frames later they may have touched the message area to stop following.
    // Re-checking here means a scroll queued a moment before that touch bails
    // instead of slamming the viewport back to the bottom and undoing the
    // stop — the single biggest reason a tap "didn't easily stop" the scroll.
    if (respectPin && !scrollPinnedToBottom) return;

    if (behavior === 'smooth') {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    } else {
      // Instant. The per-token chase MUST be instant: content grows every
      // tick, so an animated scroll chases a moving target it can never catch
      // and ends up trailing a few messages behind. A snap re-pin each tick
      // stays glued to the true bottom.
      container.scrollTop = container.scrollHeight;
    }
    // Also chase the bottom of the COT content box while it's actively streaming
    const cotContent = container.querySelector('.cot-block.cot-active .cot-content');
    if (cotContent) cotContent.scrollTop = cotContent.scrollHeight;

    // Avatars and markdown <img> tags load asynchronously — when they land
    // they grow scrollHeight and the position we just set is suddenly short
    // of the bottom. Re-anchor as each pending image finishes, but only if
    // the user is still pinned within ~one row of the bottom; if they've
    // scrolled up to read history we leave them alone. The dataset flag
    // guards against attaching duplicate handlers during streaming, where
    // scrollToBottom fires on every chunk.
    const imgs = container.querySelectorAll('img');
    imgs.forEach(img => {
      if (img.complete || img.dataset.scrollAnchored === '1') return;
      img.dataset.scrollAnchored = '1';
      const onDone = () => {
        const atBottom =
          container.scrollHeight - container.scrollTop - container.clientHeight < 32;
        if (atBottom) container.scrollTop = container.scrollHeight;
        img.removeEventListener('load', onDone);
        img.removeEventListener('error', onDone);
      };
      img.addEventListener('load', onDone);
      img.addEventListener('error', onDone);
    });
  }));
}

/* Auto Reroll's ↻ badge (1.8.0; runGenerationWithReroll in 03-generation.js).
   msg.autoReroll is synced state, so every part of it is coerced: the count
   to a number, the words to escaped text, the reason to one of three. */
function autoRerollBadge(ar) {
  const n = Math.max(0, Math.min(99, Math.round(Number(ar.rerolls) || 0)));
  const words = (Array.isArray(ar.words) ? ar.words : []).filter(w => typeof w === 'string').slice(0, 5);
  const list = words.map(w => '\u201c' + w + '\u201d').join(', ');
  const kept = { tries: 'tries', tool: 'tool', temperature: 'temperature' }[ar.kept] || '';
  if (!n && !kept) return '';
  let title;
  if (!kept) {
    title = 'Auto reroll: ' + n + (n === 1 ? ' reply was' : ' replies were') + ' written again for using ' + (list || 'an off-limits word') + '.';
  } else if (kept === 'tool') {
    title = 'Auto reroll: this reply uses ' + (list || 'an off-limits word') + ', but it ran a tool, and writing it again would run the tool again, so it was kept.';
  } else if (kept === 'temperature') {
    title = 'Auto reroll: this reply uses ' + (list || 'an off-limits word') + '. With Temperature 0 every try is the same, so it was not written again.';
  } else {
    title = 'Auto reroll: every try used ' + (list || 'an off-limits word') + ', so the last one was kept after ' + n + (n === 1 ? ' reroll.' : ' rerolls.');
  }
  const label = '&#8635; ' + (n ? n + (kept ? ' &middot; kept' : '') : 'kept');
  return `<span class="gen-reroll-badge${kept ? ' gen-reroll-kept' : ''}" title="${escapeHtml(title)}">${label}</span>`;
}
