/* ================================================================================
   SIDEBAR OVERHAUL  --  a character-first sidebar for GobboNet 1.8

   v0.13.0 (thin section headers; always on for a phone held sideways). See README.md and CHANGELOG.md. Plan: ~/.local/share/gobbonet/sidebar-overhaul-PLAN.md

   WHAT IT DOES
   ------------
   Replaces the conversation list on the left with panes:
     CHARACTERS  each character, its chats under it
     GROUPS      each group (1.8.0), its chats under it
     SCHEDULED   scheduled tasks, soonest first: tap one for its chat
     PERSONAS    who you speak as: tap one to switch
   Panes open and close on their own and share the height; drag the border
   between two open panes to resize them (double-click it to share evenly).
   Each character or group is a tile: its picture (a group shows up to four
   of its members' faces), its name, the start of its writing style (a
   group: who is in it), and buttons that are always there:
     💬 new chat   ✍️ edit   📌 pin to the top of the pane
     📁 new chat folder   AZ / 🕒 sort its chats A-Z / by last use
   Delete, copy and export live in the CHARS window.
   Folders work at two levels: folders of characters / groups inside a pane,
   and folders of chats inside a character or group. Panes, folders and
   tiles all sort with the same two square buttons, AZ and 🕒 (last used).
   Opening a chat makes its character the one that answers and restores the
   persona that chat last used. A group chat leaves the active character
   alone: the group decides who speaks.

   It replaces the Character Folders mod, but does not read its folders:
   the two are built too differently to carry them over.

   The six footer buttons become one row that scrolls sideways; ⋯ opens
   the full grid, and a click anywhere else folds it back.

   ✍️ and the "new" buttons open the CHARS window straight on its editor;
   saving, cancelling or deleting there closes the window again.

   The home screen keeps its header and DEFAULT CHARACTERS, with buttons
   for a new character, group, scheduled task and persona; the lists it
   had are in the sidebar. The sidebar's HOME / + THREAD / + GROUP row is
   hidden (chats start from 💬), and the GOBBONET title goes home.

   Drag-and-drop (phase 4): reorder characters, groups, personas, folders
   and chats; drop into folders, onto a pane header to leave a folder, or a
   chat onto another character. Long-press to pick up on touch.

   WHERE THINGS ARE KEPT
   ---------------------
   Synced with everything else (state.settings.sidebarOverhaul):
     sort      per pane: 'recent' (last used, the default), 'az', or
               'manual' (a dragged order, phase 4)
     folders   per pane: [{ id, name, sort }]   folders of characters/groups;
               sort is unset (follow the pane), 'recent', 'az' or 'manual'
     assign    per pane: { itemId: folderId }   which folder an item is in
     pins      per pane: [itemId]   pinned to the top, in the order pinned
     chatSort  { ownerKey: 'az' }   a character's or group's chats A-Z
     stockBackup / stockNote   see 6b (folders from the stock sidebar)
   Chat folders are core's own state.folders, tagged with soOwner
   ('card:<id>' / 'group:<id>') and soSort ('az', or unset for last used).
   This device only (localStorage gobbonet_mod_sidebar_overhaul_v1): which
   panes, characters, groups and folders are open, pane heights.

   Importing (0.11.0): 📥 takes several files at once, reviewed in a window
   up to 20 and imported as they are above that; a single import is held,
   unsaved and out of the sidebar, until its editor's SAVE. See 5c.

   HOW IT HOOKS IN
   ---------------
   renderSidebar  -> draws the panes instead of core's list
   switchThread   -> sets the chat's character and persona first, then core's
   toggleSidebar  -> opening the sidebar reveals the current chat
   It never calls activateCard(): the Group Chat mod wraps that to toggle
   group members, so the active card is set directly.
   ================================================================================ */

(function () {
  'use strict';

  const VERSION = '0.13.0';
  const LS_KEY = 'gobbonet_mod_sidebar_overhaul_v1';
  const LOG = '[sidebar-overhaul]';
  const PANES = ['char', 'group', 'sched', 'persona'];
  const PANE_TITLES = { char: 'CHARACTERS', group: 'GROUPS', sched: 'SCHEDULED', persona: 'PERSONAS' };
  const ITEM_WORD = { char: 'characters', group: 'groups', sched: 'scheduled tasks', persona: 'personas' };
  const SORTS = ['recent', 'az', 'manual'];
  const SNIPPET_CHARS = 120;

  if (window.SidebarOverhaul && typeof window.SidebarOverhaul.uninstall === 'function') {
    try { window.SidebarOverhaul.uninstall(); } catch (e) {}
  }
  let alive = true;

  /* ==============================================================
     1. PURE HELPERS (no DOM; exported for tests)
  ============================================================== */

  /** Which character or group a chat lives under. */
  function ownerKeyOf(t, cardIds, groupIds) {
    if (!t) return 'unsorted';
    if (t.groupId && groupIds.has(t.groupId)) return 'group:' + t.groupId;
    if (t.cardId && cardIds.has(t.cardId)) return 'card:' + t.cardId;
    if (t.cardId || t.cardName) return 'deleted';
    return 'unsorted';
  }

  function activityAt(t) {
    if (typeof threadActivityAt === 'function') return threadActivityAt(t);
    return (t && t.createdAt) || 0;
  }

  /** Map ownerKey -> chats (in the order given), plus each owner's last use. */
  function groupChats(threads, cards, groups) {
    const cardIds = new Set(cards.map(c => c.id));
    const groupIds = new Set(groups.map(g => g.id));
    const byOwner = new Map();
    const lastUsed = new Map();
    for (const t of threads) {
      const k = ownerKeyOf(t, cardIds, groupIds);
      if (!byOwner.has(k)) byOwner.set(k, []);
      byOwner.get(k).push(t);
      lastUsed.set(k, Math.max(lastUsed.get(k) || 0, activityAt(t)));
    }
    return { byOwner, lastUsed };
  }

  /** When each persona last spoke: its newest user message in any chat,
   *  else the chats it started. */
  function personaLastUsed(threads) {
    const at = new Map();
    const bump = (id, t) => { if (id && t > (at.get(id) || 0)) at.set(id, t); };
    for (const t of threads) {
      const msgs = Array.isArray(t.messages) ? t.messages : [];
      for (const m of msgs) if (m && m.role === 'user' && m.personaId) bump(m.personaId, Number(m.timestamp) || 0);
      if (t.personaId) bump(t.personaId, Number(t.createdAt) || 0);
    }
    return at;
  }

  /** Items in display order. 'recent': most recently used first, unused ones
   *  after them in their saved order. 'az': by name. 'manual': the saved order. */
  function orderItems(items, mode, lastUsedOf) {
    if (mode === 'az') return items.slice().sort(byName);
    if (mode !== 'recent') return items.slice();
    return items
      .map((it, i) => ({ it, i, at: lastUsedOf(it) || 0 }))
      .sort((a, b) => (b.at - a.at) || (a.i - b.i))
      .map(x => x.it);
  }

  const byName = (a, b) => String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' });

  /** The first words of a text for a tile: whitespace folded, cut at a word
   *  boundary near `max` characters, with an ellipsis when anything was cut. */
  function snippet(text, max) {
    const t = String(text || '').replace(/\s+/g, ' ').trim();
    if (t.length <= max) return t;
    let cut = t.slice(0, max);
    const sp = cut.lastIndexOf(' ');
    if (sp > max * 0.6) cut = cut.slice(0, sp);
    return cut.replace(/[\s,.;:!?\-\u2013\u2014]+$/, '') + '\u2026';
  }

  /** Put the given ids, in the given order, into the slots they already
   *  hold in `list` (objects with .id). Everything else stays where it is,
   *  so other folders keep their own order. Returns a new array. */
  function placeWithin(list, orderedIds) {
    const want = new Set(orderedIds);
    const byId = new Map(list.filter(x => x && want.has(x.id)).map(x => [x.id, x]));
    const slots = [];
    list.forEach((x, i) => { if (x && want.has(x.id)) slots.push(i); });
    const out = list.slice();
    const seq = orderedIds.filter(id => byId.has(id));
    slots.forEach((slot, n) => { out[slot] = byId.get(seq[n]); });
    return out;
  }

  /** Pinned items first, in the order they were pinned; the rest after. */
  function splitPinned(items, pinIds) {
    const byId = new Map(items.map(it => [it.id, it]));
    const pinned = pinIds.map(id => byId.get(id)).filter(Boolean);
    const set = new Set(pinned.map(it => it.id));
    return { pinned, rest: items.filter(it => !set.has(it.id)) };
  }

  /* ==============================================================
     2. STORAGE
  ============================================================== */

  function cfg() {
    const s = state.settings || (state.settings = {});
    let c = s.sidebarOverhaul;
    if (!c || typeof c !== 'object') c = s.sidebarOverhaul = {};
    for (const key of ['sort', 'folders', 'assign', 'pins', 'chatSort', 'hide']) if (!c[key] || typeof c[key] !== 'object' || Array.isArray(c[key])) c[key] = {};
    for (const p of PANES) {
      if (!SORTS.includes(c.sort[p])) c.sort[p] = 'recent';
      if (!Array.isArray(c.folders[p])) c.folders[p] = [];
      if (!c.assign[p] || typeof c.assign[p] !== 'object') c.assign[p] = {};
      if (!Array.isArray(c.pins[p])) c.pins[p] = [];
    }
    return c;
  }

  // Pane weights share the height: Personas starts near 15% (decision 2).
  // tiles / chatActs / footer are the per-device choices in CONFIG (0.9.0).
  const UI_DEFAULT = { panes: { char: { open: true, w: 2.4 }, group: { open: true, w: 1 }, sched: { open: true, w: 0.5 }, persona: { open: true, w: 0.6 } }, owners: {}, closedSF: {},
    tiles: 'tall', chatActs: 'all', footer: 'row', strips: 'tall' };
  const LOOK_CHOICES = { tiles: ['tall', 'compact'], chatActs: ['all', 'open'], footer: ['row', 'grid'], strips: ['tall', 'thin'] };
  // A phone held sideways has no height to spare: thin section headers
  // there whatever the setting says (0.13.0).
  const SIDEWAYS_PHONE = window.matchMedia ? window.matchMedia('(pointer: coarse) and (max-height: 500px)') : null;
  const onSideways = () => { if (alive) applyLook(); };
  let ui = loadUi();
  function loadUi() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) {}
    const u = JSON.parse(JSON.stringify(UI_DEFAULT));
    if (raw && typeof raw === 'object') {
      for (const p of PANES) if (raw.panes && raw.panes[p]) {
        u.panes[p].open = raw.panes[p].open !== false;
        const w = Number(raw.panes[p].w);
        if (isFinite(w) && w > 0) u.panes[p].w = w;
      }
      if (raw.owners && typeof raw.owners === 'object') u.owners = raw.owners;
      if (raw.closedSF && typeof raw.closedSF === 'object') u.closedSF = raw.closedSF;
      for (const [k, ok] of Object.entries(LOOK_CHOICES)) if (ok.includes(raw[k])) u[k] = raw[k];
    }
    return u;
  }
  function saveUi() { try { localStorage.setItem(LS_KEY, JSON.stringify(ui)); } catch (e) {} }

  /* ==============================================================
     3. LOOKUPS
  ============================================================== */

  const cards  = () => Array.isArray(state.characterCards) ? state.characterCards : [];
  const groups = () => Array.isArray(state.groups) ? state.groups : [];
  const personas = () => Array.isArray(state.personaCards) ? state.personaCards : [];
  const schedules = () => Array.isArray(state.schedules) ? state.schedules : [];
  const list   = (pane) => pane === 'group' ? groups() : pane === 'persona' ? personas() : pane === 'sched' ? schedules() : cards().filter(c => !isHeld(c));
  const cardById  = (id) => cards().find(c => c.id === id) || null;
  const groupByIdSafe = (id) => groups().find(g => g && g.id === id) || null;
  const esc = (s) => (typeof escapeHtml === 'function') ? escapeHtml(String(s == null ? '' : s))
    : String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  function entityOf(ownerKey) {
    const [kind, id] = String(ownerKey).split(':');
    if (kind === 'card') return cardById(id);
    if (kind === 'group') return groupByIdSafe(id);
    return null;
  }

  function sectionFolderOf(pane, itemId) {
    const c = cfg();
    const fid = c.assign[pane][itemId];
    return fid && c.folders[pane].some(f => f.id === fid) ? fid : null;
  }

  function personaForThread(t) {
    const ids = new Set((state.personaCards || []).map(p => p.id));
    const msgs = Array.isArray(t.messages) ? t.messages : [];
    for (let i = msgs.length - 1; i >= 0; i--) {
      const m = msgs[i];
      if (m && m.role === 'user' && m.personaId && ids.has(m.personaId)) return m.personaId;
    }
    return (t.personaId && ids.has(t.personaId)) ? t.personaId : null;
  }

  /** The chat folders shown under one owner: its own, plus untagged ones
   *  that hold any of its chats (made in the stock sidebar, or imported). */
  function chatFoldersFor(ownerKey, chats) {
    const used = new Set(chats.map(t => t.folderId).filter(Boolean));
    return (state.folders || []).filter(f => f && (f.soOwner === ownerKey || (!f.soOwner && used.has(f.id))));
  }

  /* ==============================================================
     4. RENDERING
  ============================================================== */

  let root = null;
  const bodies = {};
  const reveal = { folders: new Set() };   // chat folders opened for this view only

  function ensureRoot() {
    const sidebar = document.getElementById('sidebar');
    const coreList = document.getElementById('thread-list');
    if (!sidebar || !coreList) return false;
    if (root && root.isConnected) return true;
    root = document.createElement('div');
    root.id = 'so-root';
    PANES.forEach((p, i) => {
      if (i > 0) {
        const split = document.createElement('div');
        split.className = 'so-split';
        split.dataset.split = String(i);
        split.title = 'Drag to resize. Double-click to share the height evenly.';
        root.appendChild(split);
      }
      const pane = document.createElement('section');
      pane.className = 'so-pane-' + p + ' so-pane';   // first class names the pane (a theme editor picks by it)
      pane.dataset.pane = p;
      pane.innerHTML = `<div class="so-pane-hdr" role="button" tabindex="0" data-act="pane-toggle" data-pane="${p}"></div><div class="so-pane-body"></div>`;
      root.appendChild(pane);
      bodies[p] = pane.querySelector('.so-pane-body');
    });
    coreList.insertAdjacentElement('afterend', root);
    // Core's own rows must not linger hidden: startRename() and
    // startFolderRename() take the FIRST matching row in the document.
    coreList.replaceChildren();
    sidebar.classList.add('so-on');
    root.addEventListener('click', onClick);
    root.addEventListener('keydown', onKey);
    root.addEventListener('dblclick', onDblClick);
    root.addEventListener('pointerdown', onSplitDown);
    root.addEventListener('pointerdown', onDragDown);
    root.addEventListener('contextmenu', onDragContextMenu);
    return true;
  }

  function searchQuery() {
    const el = document.getElementById('thread-search');
    return el ? el.value.trim().toLowerCase() : '';
  }

  function draw() {
    if (!alive || !ensureRoot()) return;
    if (dnd.active || dnd.pending) { dnd.redraw = true; return; }   // don't pull rows out from under a drag
    // Don't pull an input out from under someone typing a name.
    const focused = document.activeElement;
    if (focused && root.contains(focused) && focused.tagName === 'INPUT') return;
    if (typeof sortThreadsByOrder === 'function') sortThreadsByOrder();
    const q = searchQuery();
    const data = groupChats(state.threads || [], cards(), groups());
    const active = (typeof getActiveThread === 'function') ? getActiveThread() : null;
    const activeOwner = active ? ownerKeyOf(active, new Set(cards().map(c => c.id)), new Set(groups().map(g => g.id))) : null;
    const ctx = { q, data, active, activeOwner, personaUsed: personaLastUsed(state.threads || []) };
    applyLook();
    for (const p of PANES) drawPane(p, ctx);
    applyPaneSizes();
  }

  /** A section switched off in CONFIG. GROUPS still shows while the
   *  current chat is a group chat, so that chat is never nowhere. */
  function paneHidden(pane, ctx) {
    if (pane === 'char' || !cfg().hide[pane]) return false;
    return !(pane === 'group' && ctx.activeOwner && ctx.activeOwner.startsWith('group:'));
  }

  function drawPane(pane, ctx) {
    const el = root.querySelector(`.so-pane[data-pane="${pane}"]`);
    const hdr = el.querySelector('.so-pane-hdr');
    const hidden = paneHidden(pane, ctx);
    el.hidden = hidden;
    if (hidden) { el.classList.remove('so-open'); hdr.innerHTML = ''; bodies[pane].innerHTML = ''; return; }
    const open = ui.panes[pane].open || (!!ctx.q && (pane === 'char' || pane === 'group'));
    el.classList.toggle('so-open', open);
    hdr.setAttribute('aria-expanded', String(open));
    hdr.innerHTML =
      `<span class="so-chev" aria-hidden="true">${open ? '&#9662;' : '&#9656;'}</span>` +
      `<span class="so-pane-title">${PANE_TITLES[pane]} <span class="so-pane-count">${list(pane).length}</span>` +
      (pane === 'persona' && !open ? activePersonaChip() : '') + `</span>` +
      (pane === 'sched'
        ? `<button type="button" class="so-sq" data-act="new-sched" title="New scheduled task" aria-label="New scheduled task">&#9200;<sup>+</sup></button>`
        : pane === 'group'
        ? `<button type="button" class="so-sq" data-act="new-group" title="New group" aria-label="New group">&#128101;<sup>+</sup></button>`
        : pane === 'persona'
        ? `<button type="button" class="so-sq" data-act="new-persona" title="New persona" aria-label="New persona">&#127917;<sup>+</sup></button>`
        : `<button type="button" class="so-sq" data-act="new-card" title="New character" aria-label="New character">&#128100;<sup>+</sup></button>` +
          `<label class="so-sq" role="button" tabindex="0" data-act="import-label" title="Import characters (SillyTavern / TavernAI .png, .json, .charx, .zip). Pick several to import them together." aria-label="Import characters">&#128229;` +
          `<input type="file" accept=".png,.jpg,.jpeg,.zip,.json,.charx,image/png,image/jpeg,application/zip,application/json" data-act="import-card" multiple hidden></label>`) +
      (pane === 'sched' ? '' :
      `<button type="button" class="so-sq" data-act="sf-new" data-pane="${pane}" title="New folder in ${PANE_TITLES[pane].toLowerCase()}" aria-label="New folder">&#128193;<sup>+</sup></button>` +
      sortButtons(cfg().sort[pane], `data-act="pane-sort" data-pane="${pane}"`, PANE_TITLES[pane].toLowerCase()));
    // The import input listens for itself, not through root: every repaint
    // rebuilds this header, and a repaint while the file picker is open
    // (a sync, the home screen's 5 s refresh) takes the input out of the
    // page. Its change event then never bubbles to root and the pick was
    // lost. Its own listener still runs on the detached input (0.10.1).
    const imp = hdr.querySelector('input[data-act="import-card"]');
    if (imp) imp.addEventListener('change', onImportChange);
    if (!open) { bodies[pane].innerHTML = ''; return; }
    bodies[pane].innerHTML = pane === 'sched' ? schedBody(ctx) : paneBody(pane, ctx);
  }

  /** The two square sort buttons, AZ and 🕒 (last used). Neither is lit for
   *  a dragged ('manual') order. `attrs` says what they sort. */
  function sortButtons(mode, attrs, what) {
    const b = (m, label, title) => `<button type="button" class="so-sq so-sort${mode === m ? ' so-on' : ''}" ${attrs} data-mode="${m}" aria-pressed="${mode === m}" title="${esc(title)}" aria-label="${esc(title)}">${label}</button>`;
    return b('az', '<span class="so-az">AZ</span>', 'Sort ' + what + ' A to Z') +
           b('recent', '&#128338;', 'Sort ' + what + ' by last used');
  }

  function paneBody(pane, ctx) {
    const c = cfg();
    const items = list(pane);
    const lastUsedOf = pane === 'persona'
      ? (it) => ctx.personaUsed.get(it.id) || 0
      : (it) => ctx.data.lastUsed.get((pane === 'group' ? 'group:' : 'card:') + it.id) || 0;
    const visible = (it) => ownerVisible(pane, it, ctx);
    const ownerBlock = pane === 'persona' ? (pn, it, cx) => personaBlock(it, cx) : ownerBlockFor;
    const { pinned, rest } = splitPinned(items, c.pins[pane]);
    let html = '';

    if (pane === 'char' && !ctx.q) html += stockNoteHtml();
    // Pinned items sit above everything, whatever folder they are in.
    html += pinned.filter(visible).map(it => ownerBlock(pane, it, ctx)).join('');
    // Then the section folders, then the items not in a folder.
    for (const f of c.folders[pane]) {
      const inside = rest.filter(it => sectionFolderOf(pane, it.id) === f.id);
      const shown = inside.filter(visible);
      if (ctx.q && !shown.length) continue;
      const open = ctx.q ? true : !ui.closedSF[f.id];
      const mode = SORTS.includes(f.sort) ? f.sort : c.sort[pane];
      const fid = esc(f.id);
      html += `<div class="so-sfolder" data-sf="${fid}">` +
        `<div class="so-sf-row so-row so-folder-row" role="button" tabindex="0" aria-expanded="${open}" data-act="sf-toggle" data-drag="sfolder" data-pane="${pane}" data-id="${fid}">` +
        `<span class="so-chev" aria-hidden="true">${open ? '&#9662;' : '&#9656;'}</span><span class="so-folder-icon" aria-hidden="true">&#128193;</span>` +
        `<span class="so-txt"><span class="so-name so-sf-name">${esc(f.name)}</span></span>` +
        `<span class="so-count">${inside.length}</span>` +
        `<span class="so-fbtns">` +
        `<button type="button" class="so-sq" data-act="sf-members" data-pane="${pane}" data-id="${fid}" title="Choose what is in this folder" aria-label="Choose what is in this folder">+</button>` +
        sortButtons(mode, `data-act="sf-sort" data-pane="${pane}" data-id="${fid}"`, 'this folder') +
        `<button type="button" class="so-sq" data-act="sf-rename" data-pane="${pane}" data-id="${fid}" title="Rename" aria-label="Rename folder">&#9998;</button>` +
        `<button type="button" class="so-sq so-danger" data-act="sf-del" data-pane="${pane}" data-id="${fid}" title="Delete folder (what is inside is kept)" aria-label="Delete folder">&times;</button></span>` +
        `</div>` +
        (open ? `<div class="so-kids">${orderItems(shown, mode, lastUsedOf).map(it => ownerBlock(pane, it, ctx)).join('') ||
          `<div class="so-empty">Empty. Use + on this folder to put ${ITEM_WORD[pane]} in it.</div>`}</div>` : '') +
        `</div>`;
    }
    const loose = rest.filter(it => !sectionFolderOf(pane, it.id)).filter(visible);
    html += orderItems(loose, c.sort[pane], lastUsedOf).map(it => ownerBlock(pane, it, ctx)).join('');

    if (pane === 'char') {
      for (const special of ['unsorted', 'deleted']) {
        const chats = ctx.data.byOwner.get(special) || [];
        if (!chats.length) continue;
        const shownChats = chats.filter(t => chatMatches(t, ctx.q, false));
        if (ctx.q && !shownChats.length) continue;
        html += ownerBlockFor(pane, null, ctx, special);
      }
    }
    if (!items.length) {
      html += pane === 'group'
        ? '<div class="so-empty">No groups yet. A group puts several of your characters in one chat: &#128101;+ above makes one.</div>'
        : pane === 'persona'
        ? '<div class="so-empty">No personas yet. &#127917;+ above makes one.</div>'
        : '<div class="so-empty">No characters yet. &#128100;+ above makes one, &#128229; imports one.</div>';
    } else if (ctx.q && !/so-owner/.test(html)) {
      html += `<div class="so-empty">Nothing matches "${esc(ctx.q)}".</div>`;
    }
    return html;
  }

  function chatMatches(t, q, ownerMatched) {
    if (!q) return true;
    if (q.startsWith('#')) {
      const tq = q.slice(1);
      return (t.tags || []).some(tag => String(tag).toLowerCase().includes(tq));
    }
    return ownerMatched || String(t.name || '').toLowerCase().includes(q);
  }

  function ownerNameMatches(it, q) {
    return !!q && !q.startsWith('#') && String(it.name || '').toLowerCase().includes(q);
  }

  function ownerVisible(pane, it, ctx) {
    if (!ctx.q) return true;
    if (ownerNameMatches(it, ctx.q)) return true;
    if (pane === 'persona') return false;
    const key = (pane === 'group' ? 'group:' : 'card:') + it.id;
    return (ctx.data.byOwner.get(key) || []).some(t => chatMatches(t, ctx.q, false));
  }

  function memberLine(g) {
    const present = (typeof groupMembers === 'function') ? groupMembers(g) : [];
    const names = present.map(p => p.card.name || 'Unnamed');
    if (!names.length) return 'no characters yet';
    return names.length <= 3 ? names.join(', ') : names.slice(0, 2).join(', ') + ', +' + (names.length - 2);
  }

  /** One face: the picture if there is one core allows, else the initial. */
  function faceHtml(avatar, name) {
    const src = (typeof safeImageUrl === 'function') ? safeImageUrl(avatar) : '';
    return src ? `<span class="so-face"><img src="${esc(src)}" alt=""></span>`
               : `<span class="so-face so-face-initial">${esc(String(name || '?').charAt(0).toUpperCase())}</span>`;
  }

  /** A round avatar. A group with its own picture shows that; otherwise up
   *  to four members' faces, in halves, thirds or quarters. */
  function avatarHtml(pane, it, special) {
    if (special === 'unsorted') return '<span class="so-av so-av-n1"><span class="so-face so-face-initial">?</span></span>';
    if (special === 'deleted') return '<span class="so-av so-av-n1"><span class="so-face so-face-initial">&#10013;</span></span>';
    if (pane !== 'group') return `<span class="so-av so-av-n1">${faceHtml(it.avatar, it.name)}</span>`;
    const own = (typeof safeImageUrl === 'function') ? safeImageUrl(it.avatar) : '';
    if (own) return `<span class="so-av so-av-n1">${faceHtml(it.avatar, it.name)}</span>`;
    const faces = ((typeof groupMembers === 'function') ? groupMembers(it) : []).slice(0, 4);
    if (!faces.length) return `<span class="so-av so-av-n1">${faceHtml('', it.name)}</span>`;
    return `<span class="so-av so-av-n${faces.length}">${faces.map(p => faceHtml(p.card.avatar, p.card.name)).join('')}</span>`;
  }

  function ownerBlockFor(pane, it, ctx, special) {
    const key = special || ((pane === 'group' ? 'group:' : 'card:') + it.id);
    const chats = ctx.data.byOwner.get(key) || [];
    const ownerMatched = it ? ownerNameMatches(it, ctx.q) : false;
    const shownChats = chats.filter(t => chatMatches(t, ctx.q, ownerMatched));
    const open = ctx.q ? true : !!ui.owners[key];
    const gen = chats.some(t => t.pendingJob);
    const c = cfg();
    let name, sub;
    if (special === 'unsorted') { name = 'Unsorted'; sub = 'Chats from before GobboNet recorded which character they were with.'; }
    else if (special === 'deleted') { name = 'Deleted characters'; sub = 'Chats whose character was deleted. Use &#8943; on one, then Move to character.'; }
    else if (pane === 'group') { name = esc(it.name); sub = esc(memberLine(it)); }
    else { name = esc(it.name); sub = esc(snippet(it.writingStyle, SNIPPET_CHARS)); }
    const pinned = !special && c.pins[pane].includes(it.id);

    let btns = '';
    if (!special) {
      const id = esc(it.id), ek = esc(key);
      const kind = pane === 'group' ? 'group' : 'character';
      const b = (act, label, title, on) => `<button type="button" class="so-sq${on ? ' so-on' : ''}" data-act="${act}" data-id="${id}" data-pane="${pane}" data-owner="${ek}" title="${esc(title)}" aria-label="${esc(title)}"${on === undefined ? '' : ` aria-pressed="${!!on}"`}>${label}</button>`;
      btns = `<span class="so-tbtns">` +
        b(pane === 'group' ? 'group-chat' : 'card-chat', '&#128172;', 'New chat with this ' + kind) +
        b(pane === 'group' ? 'group-edit' : 'card-edit', '&#9997;&#65039;', 'Edit this ' + kind + ' (delete, copy and export are there too)') +
        b('item-pin', '&#128204;', pinned ? 'Unpin' : 'Pin to the top of ' + PANE_TITLES[pane].toLowerCase(), pinned) +
        b('cf-new', '&#128193;', 'New folder for this ' + kind + '\'s chats') +
        sortButtons(c.chatSort[key] === 'az' ? 'az' : 'recent', `data-act="owner-sort" data-owner="${ek}"`, 'its chats') +
        `</span>`;
    }

    let html = `<div class="so-owner-${special ? 'other' : pane} so-owner${special ? ' so-owner-special' : ''}${key === ctx.activeOwner ? ' so-current' : ''}${pinned ? ' so-pinned' : ''}${open ? ' so-is-open' : ''}" data-owner="${esc(key)}">` +
      `<div class="so-tile-${special ? 'other' : pane} so-row so-owner-row so-tile" role="button" tabindex="0" aria-expanded="${open}" data-act="owner-toggle" data-owner="${esc(key)}"` +
      (special ? '' : ` data-drag="item" data-pane="${pane}" data-id="${esc(it.id)}"`) + ` title="${open ? 'Hide' : 'Show'} its chats">` +
      `<span class="so-avwrap">${avatarHtml(pane, it, special)}` +
      `<span class="so-badge" title="${chats.length} chat${chats.length === 1 ? '' : 's'}">${chats.length}</span>` +
      (gen ? '<span class="so-gen" title="A reply is being written in the background">&#9679;</span>' : '') + `</span>` +
      `<span class="so-txt"><span class="so-line1"><span class="so-name" title="${name}">${name}</span>${btns}</span>` +
      (sub ? `<span class="so-sub so-snip">${sub}</span>` : '') + `</span>` +
      `</div>`;
    if (open) {
      html += '<div class="so-kids">';
      const ordered = (!special && c.chatSort[key] === 'az') ? shownChats.slice().sort(byName) : shownChats;
      html += chatTree(key, ordered, ctx, !!special);
      if (!shownChats.length && !special) html += `<div class="so-empty">No chats yet. &#128172; starts one.</div>`;
      html += '</div>';
    }
    return html + '</div>';
  }

  /** SCHEDULED: core's scheduled tasks (state.schedules), soonest first.
   *  Tapping one opens the chat it posts into; ✍️ edits it, 📋 copies it,
   *  🗑️ deletes it (core asks first). They only run while GobboNet is open somewhere. */
  function schedBody(ctx) {
    const list = schedules().slice().sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));
    if (!list.length) return '<div class="so-empty">No scheduled tasks. &#9200;+ above sends a prompt into a chat at a set time, once or daily, while GobboNet is open.</div>';
    const now = new Date();
    const hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    return list.map(sc => {
      const id = esc(sc.id);
      const t = (state.threads || []).find(x => x.id === sc.threadId);
      // As the old home screen judged it: fired today, or a one-off whose time has passed.
      const done = sc.lastFired === now.toDateString() || (sc.recurring !== 'daily' && String(sc.time) < hhmm);
      const b = (act, label, title, extra) => `<button type="button" class="so-sq${extra || ''}" data-act="${act}" data-id="${id}" title="${esc(title)}" aria-label="${esc(title)}">${label}</button>`;
      const kind = sc.recurring === 'daily' ? '&#128257; daily' : '&#9201; once';
      return `<div class="so-sched so-owner${done ? ' so-done' : ''}${t && ctx.active && ctx.active.id === t.id ? ' so-current' : ''}" data-sched="${id}">` +
        `<div class="so-tile-sched so-row so-tile" role="button" tabindex="0" data-act="sched-open" data-id="${id}" title="${t ? 'Open the chat it posts into' : 'Its chat was deleted'}">` +
        `<span class="so-avwrap"><span class="so-av so-av-n1 so-sched-time"><span class="so-face">${esc(sc.time || '--:--')}</span></span></span>` +
        `<span class="so-txt"><span class="so-line1"><span class="so-name">${t ? esc(t.name) : '<i>deleted chat</i>'}</span>` +
        `<span class="so-tbtns">` + b('sched-edit', '&#9997;&#65039;', 'Edit this scheduled task') + b('sched-copy', '&#128203;', 'Copy this scheduled task') + b('sched-del', '&#128465;&#65039;', 'Delete this scheduled task', ' so-danger') + `</span></span>` +
        `<span class="so-sub so-snip">${kind}${sc.useSearch ? ' &#183; &#128269;' : ''}${done ? ' &#183; done' : ''} &#183; ${esc(snippet(sc.prompt, 90))}</span></span>` +
        `</div></div>`;
    }).join('');
  }

  /** A persona tile. Tapping it makes it the one you speak as, from the next
   *  message; ✍️ edits it, 📌 pins it. Personas hold no chats. */
  function personaBlock(p, ctx) {
    const c = cfg();
    const id = esc(p.id);
    const active = p.id === state.activePersonaId;
    const pinned = c.pins.persona.includes(p.id);
    const used = ctx.personaUsed.get(p.id) || 0;
    const b = (act, label, title, on) => `<button type="button" class="so-sq${on ? ' so-on' : ''}" data-act="${act}" data-id="${id}" data-pane="persona" title="${esc(title)}" aria-label="${esc(title)}"${on === undefined ? '' : ` aria-pressed="${!!on}"`}>${label}</button>`;
    const sub = snippet(p.description, SNIPPET_CHARS);
    return `<div class="so-persona so-owner${active ? ' so-current' : ''}${pinned ? ' so-pinned' : ''}" data-persona="${id}">` +
      `<div class="so-tile-persona so-row so-tile" role="button" tabindex="0" data-act="persona-use" data-drag="item" data-pane="persona" data-id="${id}" aria-pressed="${active}" title="${active ? 'You are speaking as this persona' : 'Speak as this persona from your next message'}">` +
      `<span class="so-avwrap"><span class="so-av so-av-n1">${faceHtml(p.avatar, p.name)}</span>` +
      (active ? '<span class="so-badge so-badge-on" aria-label="in use">&#10003;</span>' : '') + `</span>` +
      `<span class="so-txt"><span class="so-line1"><span class="so-name" title="${esc(p.name)}">${esc(p.name || 'Unnamed')}</span>` +
      `<span class="so-tbtns">` + b('persona-edit', '&#9997;&#65039;', 'Edit this persona (delete and copy are there too)') +
      b('item-pin', '&#128204;', pinned ? 'Unpin' : 'Pin to the top of personas', pinned) + `</span></span>` +
      `<span class="so-sub so-snip">${sub ? esc(sub) : (used ? '' : '<i>not used yet</i>')}</span></span>` +
      `</div></div>`;
  }

  /** The closed PERSONAS header still says who you are speaking as. */
  function activePersonaChip() {
    const p = personas().find(x => x.id === state.activePersonaId);
    if (!p) return '';
    return ` <span class="so-pane-who" title="Speaking as ${esc(p.name)}"><span class="so-av so-av-n1 so-av-mini">${faceHtml(p.avatar, p.name)}</span>${esc(p.name)}</span>`;
  }

  /** Pinned chats first, then this owner's chat folders, then the rest. */
  function chatTree(ownerKey, chats, ctx, special) {
    let html = '';
    const pinned = chats.filter(t => t.pinned);
    const rest = chats.filter(t => !t.pinned);
    html += pinned.map(t => chatRow(t, ownerKey, ctx)).join('');
    const folders = special ? [] : chatFoldersFor(ownerKey, chats);
    const folderIds = new Set(folders.map(f => f.id));
    for (const f of folders) {
      const inside = rest.filter(t => t.folderId === f.id);
      if (ctx.q && !inside.length) continue;
      const open = ctx.q || reveal.folders.has(f.id) || !f.collapsed;
      const ordered = f.soSort === 'az' ? inside.slice().sort(byName) : inside;
      html += `<div class="so-cfolder" data-folder-id="${esc(f.id)}">` +
        `<div class="so-cf-row so-row so-folder-row" role="button" tabindex="0" aria-expanded="${!!open}" data-act="cf-toggle" data-id="${esc(f.id)}">` +
        `<span class="so-chev" aria-hidden="true">${open ? '&#9662;' : '&#9656;'}</span><span class="so-folder-icon" aria-hidden="true">&#128193;</span>` +
        `<span class="so-txt"><span class="so-name folder-name-text">${esc(f.name)}</span></span>` +
        `<span class="so-count">${inside.length}</span>` +
        `<span class="so-fbtns">` + sortButtons(f.soSort === 'az' ? 'az' : 'recent', `data-act="cf-sort" data-id="${esc(f.id)}"`, 'this folder') +
        `<button type="button" class="so-sq" data-act="cf-rename" data-id="${esc(f.id)}" title="Rename" aria-label="Rename folder">&#9998;</button>` +
        `<button type="button" class="so-sq so-danger" data-act="cf-del" data-id="${esc(f.id)}" title="Delete folder (its chats are kept)" aria-label="Delete folder">&times;</button></span>` +
        `</div>` +
        (open ? `<div class="so-kids">${capped(ordered, 'f:' + f.id, ownerKey, ctx) || '<div class="so-empty">// empty</div>'}</div>` : '') +
        `</div>`;
    }
    html += capped(rest.filter(t => !(t.folderId && folderIds.has(t.folderId))), 'o:' + ownerKey, ownerKey, ctx);
    return html;
  }

  /** Long lists show their first CHAT_CAP chats and a "Show N more" row, so
   *  a character with hundreds of chats stays quick to draw. The open chat
   *  is always shown; a search shows everything. Memory only. */
  const CHAT_CAP = 50;
  const showAll = new Set();
  function capped(list, key, ownerKey, ctx) {
    let n = list.length;
    if (!ctx.q && !showAll.has(key) && list.length > CHAT_CAP) {
      n = CHAT_CAP;
      const ai = ctx.active ? list.findIndex(t => t.id === ctx.active.id) : -1;
      if (ai >= n) n = ai + 1;
    }
    let html = list.slice(0, n).map(t => chatRow(t, ownerKey, ctx)).join('');
    const more = list.length - n;
    if (more > 0) html += `<button type="button" class="so-btn so-more-chats" data-act="chats-all" data-key="${esc(key)}">Show ${more} more</button>`;
    return html;
  }

  /** A chat's message count and lore size, worked out again only when the
   *  chat has changed (more messages, or new lore). */
  const metricsCache = new WeakMap();
  function chatMetrics(t) {
    const msgs = Array.isArray(t.messages) ? t.messages : [];
    const lore = (typeof getThreadLore === 'function') ? getThreadLore(t) : (t.lore || '');
    const c = metricsCache.get(t);
    if (c && c.n === msgs.length && c.lore === lore && c.last === msgs[msgs.length - 1]) return c;
    const m = {
      n: msgs.length, lore, last: msgs[msgs.length - 1],
      count: msgs.filter(x => x && (x.role === 'user' || x.role === 'assistant')).length,
      tok: lore ? ((typeof estimateTokens === 'function') ? estimateTokens(lore) : Math.ceil(lore.split(/\s+/).length * 1.43)) : 0,
    };
    metricsCache.set(t, m);
    return m;
  }

  /** 1234 -> "1.2k" */
  function shortNum(n) {
    n = Number(n) || 0;
    if (n < 1000) return String(n);
    if (n < 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return Math.round(n / 1000) + 'k';
  }

  /** A chat row: its name (and tags), then one line that is always there:
   *  icon buttons on the left, its message count and lore size on the right. */
  function chatRow(t, ownerKey, ctx) {
    const id = esc(t.id);
    const isActive = ctx.active && ctx.active.id === t.id;
    const badges =
      (t.pendingJob ? '<span class="thread-gen-badge" title="Reply generating in the background">&#9679;</span>' : '') +
      (t.forkSource ? '<span class="thread-branch-badge" title="Branched conversation">&#8258;</span>' : '');
    const tags = (t.tags && t.tags.length)
      ? `<div class="thread-tags-row">${t.tags.map(tag => `<span class="tag-pill" style="--tc:${(typeof getTagColor === 'function') ? getTagColor(tag) : 'var(--cyan-mid)'}">${esc(tag)}</span>`).join('')}</div>` : '';
    const deletedNote = ownerKey === 'deleted' && t.cardName ? `<span class="so-sub">was ${esc(t.cardName)}</span>` : '';
    const b = (act, label, title, extra) => `<button type="button" class="so-sq${extra || ''}" data-act="${act}" data-id="${id}" title="${esc(title)}" aria-label="${esc(title)}">${label}</button>`;
    const inGroup = t.groupId && groupByIdSafe(t.groupId);
    const met = chatMetrics(t);
    const msgs = met.count, loreTok = met.tok;
    const line = '<div class="so-chat-line">' +
      '<span class="so-chat-acts">' +
        b('chat-rename', '&#9999;&#65039;', 'Rename') +
        b('chat-pin', '&#128204;', t.pinned ? 'Unpin' : 'Pin to the top', t.pinned ? ' so-on' : '') +
        (ownerKey.includes(':') ? b('chat-folder', '&#128193;', 'Put in a folder') : '') +
        b('chat-tags', '&#127991;&#65039;', 'Tags') +
        b('chat-export', '&#128228;', 'Export') +
        b('chat-move', '&#128256;', inGroup ? 'Move to another group' : 'Move to another character') +
        b('chat-del', '&#128465;&#65039;', 'Delete (UNDO for 10 seconds)', ' so-danger') +
      '</span>' +
      `<span class="so-chat-meta"><span title="${msgs} message${msgs === 1 ? '' : 's'}">&#128172;${shortNum(msgs)}</span>` +
      `<span title="${loreTok ? 'About ' + loreTok + ' tokens of lore (the summary of older messages)' : 'No lore yet'}">&#128220;${shortNum(loreTok)}</span></span>` +
      '</div>';
    return `<div class="thread-item so-chat${isActive ? ' active' : ''}${t.pinned ? ' thread-pinned' : ''}" data-thread-id="${id}" data-act="chat-open" data-drag="chat" role="button" tabindex="0">` +
      `<div class="thread-body"><div class="thread-name-row"><span class="thread-name" title="${esc(t.name)}">${esc(t.name)}</span>${badges}</div>${deletedNote}${tags}${line}</div>` +
      `</div>`;
  }


  /* ==============================================================
     5. PANE SIZES AND THE SPLIT HANDLE
  ============================================================== */

  function applyPaneSizes() {
    const panes = [...root.querySelectorAll('.so-pane')];
    for (const el of panes) {
      el.style.flex = el.classList.contains('so-open') ? `${ui.panes[el.dataset.pane].w} 1 0px` : '';
    }
    // A divider is only there when it can resize something: an open pane
    // right below it and an open pane somewhere above.
    root.querySelectorAll('.so-split').forEach(split => {
      const at = Number(split.dataset.split);
      const usable = panes[at] && !panes[at].hidden && panes[at].classList.contains('so-open') && panes.slice(0, at).some(p => p.classList.contains('so-open'));
      split.style.display = usable ? '' : 'none';
    });
  }

  let drag = null;
  function onSplitDown(e) {
    const split = e.target.closest && e.target.closest('.so-split');
    if (!split || !root.contains(split)) return;
    const panes = [...root.querySelectorAll('.so-pane')];
    const at = Number(split.dataset.split);
    const above = panes.slice(0, at).reverse().find(p => p.classList.contains('so-open'));
    const below = panes.slice(at).find(p => p.classList.contains('so-open'));
    if (!above || !below) return;
    e.preventDefault();
    split.setPointerCapture(e.pointerId);
    split.classList.add('so-dragging');
    const open = panes.filter(p => p.classList.contains('so-open'));
    // Start from pixel heights so nothing jumps when the drag begins.
    open.forEach(p => { ui.panes[p.dataset.pane].w = p.getBoundingClientRect().height; });
    applyPaneSizes();
    drag = { split, above, below, y: e.clientY, a: above.getBoundingClientRect().height, b: below.getBoundingClientRect().height };
    split.addEventListener('pointermove', onSplitMove);
    split.addEventListener('pointerup', onSplitUp);
    split.addEventListener('pointercancel', onSplitUp);
  }
  function onSplitMove(e) {
    if (!drag) return;
    const MIN = window.innerHeight <= 500 ? 96 : 132;
    let dy = e.clientY - drag.y;
    dy = Math.max(MIN - drag.a, Math.min(drag.b - MIN, dy));
    ui.panes[drag.above.dataset.pane].w = drag.a + dy;
    ui.panes[drag.below.dataset.pane].w = drag.b - dy;
    applyPaneSizes();
  }
  function onSplitUp() {
    if (!drag) return;
    drag.split.classList.remove('so-dragging');
    drag.split.removeEventListener('pointermove', onSplitMove);
    drag.split.removeEventListener('pointerup', onSplitUp);
    drag.split.removeEventListener('pointercancel', onSplitUp);
    drag = null;
    saveUi();
  }
  function onDblClick(e) {
    if (!e.target.closest('.so-split')) return;
    for (const p of PANES) ui.panes[p].w = UI_DEFAULT.panes[p].w;
    saveUi(); applyPaneSizes();
  }

  /* ==============================================================
     5b. DRAG AND DROP (phase 4)
     Pointer events, so one path serves mouse, pen and touch. A mouse
     drag starts after a few pixels of movement; on touch, hold a row
     still for a moment (a short buzz says it is picked up), then move it.
     A touch that moves first is a scroll, as usual.

     What can go where:
       a character / group / persona  - between others in its own pane
             (that list's order becomes "manual": neither sort button lit),
             onto a folder row in its pane (into the folder), onto the
             pane header (out of any folder), or into the pinned block.
       a section folder               - between other folders in its pane
       a chat                         - between chats of the same
             character or group (as core's own sidebar ordered them: until
             the chat is next used), onto a chat folder, or onto another
             character's (group's) tile to move it there (asks first).
     Escape cancels. Nothing redraws while a row is being dragged.
     The keyboard does the same with Alt+↑/↓ on a focused row (see onKey).
  ============================================================== */

  const dnd = { pending: null, active: null, redraw: false, swallow: 0, swallowEl: null, scrollRaf: 0 };
  const PANE_ARR = { char: 'characterCards', group: 'groups', persona: 'personaCards' };

  function onDragContextMenu(e) {
    // A long press on touch would otherwise open the browser's menu.
    if (dnd.pending || dnd.active) e.preventDefault();
  }

  /** Gobbo Glamour's PICK ON SCREEN is on: a click there chooses what to style. */
  const glamourPicking = () => document.documentElement.classList.contains('theme-editor-picking');

  function onDragDown(e) {
    if (dnd.active || e.button > 0 || !e.isPrimary) return;
    if (glamourPicking()) return;   // a pick, not a drag
    const src = e.target.closest && e.target.closest('[data-drag]');
    if (!src || !root.contains(src)) return;
    // The square buttons, the rename box and the file input are not handles.
    if (e.target.closest('button, input, label, textarea, select, a')) return;
    const touch = e.pointerType !== 'mouse';
    dnd.pending = { src, id: e.pointerId, x: e.clientX, y: e.clientY, touch, timer: 0 };
    if (touch) dnd.pending.timer = setTimeout(() => { if (dnd.pending) beginDrag(dnd.pending.x, dnd.pending.y); }, 420);
    document.addEventListener('pointermove', onDragMove, true);
    document.addEventListener('pointerup', onDragUp, true);
    document.addEventListener('pointercancel', onDragCancel, true);
  }

  function clearPending() {
    if (dnd.pending && dnd.pending.timer) clearTimeout(dnd.pending.timer);
    dnd.pending = null;
  }

  function stopListening() {
    document.removeEventListener('pointermove', onDragMove, true);
    document.removeEventListener('pointerup', onDragUp, true);
    document.removeEventListener('pointercancel', onDragCancel, true);
    document.removeEventListener('touchmove', onTouchMoveBlock, { capture: true });
    window.removeEventListener('keydown', onDragKey, true);
  }

  function onTouchMoveBlock(e) { if (dnd.active && e.cancelable) e.preventDefault(); }

  function describe(src) {
    const kind = src.dataset.drag;
    if (kind === 'chat') {
      const owner = src.closest('.so-owner');
      return { kind, id: src.dataset.threadId, owner: owner ? owner.dataset.owner : '' };
    }
    return { kind, id: src.dataset.id, pane: src.dataset.pane };
  }

  function beginDrag(x, y) {
    const p = dnd.pending;
    if (!p) return;
    if (p.timer) clearTimeout(p.timer);
    dnd.pending = null;
    const info = describe(p.src);
    if (!info.id) return;
    const r = p.src.getBoundingClientRect();
    const ghost = p.src.cloneNode(true);
    ghost.classList.add('so-drag-ghost');
    ghost.removeAttribute('id');
    ghost.style.width = r.width + 'px';
    document.body.appendChild(ghost);
    dnd.active = { ...info, src: p.src, ghost, dx: x - r.left, dy: y - r.top, x, y, target: null, pointerId: p.id };
    p.src.classList.add('so-dragging');
    document.body.classList.add('so-drag-active');
    document.addEventListener('touchmove', onTouchMoveBlock, { capture: true, passive: false });
    // On window, which hears the key before any document listener (another
    // mod's Escape would otherwise act on it too, e.g. close a rail).
    window.addEventListener('keydown', onDragKey, true);
    if (p.touch && navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
    moveGhost(x, y);
    autoScrollLoop();
  }

  function onDragMove(e) {
    if (dnd.pending && e.pointerId === dnd.pending.id) {
      const moved = Math.hypot(e.clientX - dnd.pending.x, e.clientY - dnd.pending.y);
      if (dnd.pending.touch) {
        if (moved > 10) { clearPending(); stopListening(); flushRedraw(); }   // a scroll, not a drag
      } else if (moved > 6) {
        beginDrag(e.clientX, e.clientY);
      }
      return;
    }
    if (!dnd.active || e.pointerId !== dnd.active.pointerId) return;
    e.preventDefault();
    dnd.active.x = e.clientX; dnd.active.y = e.clientY;
    moveGhost(e.clientX, e.clientY);
  }

  function moveGhost(x, y) {
    const a = dnd.active;
    a.ghost.style.transform = `translate(${Math.round(x - a.dx)}px, ${Math.round(y - a.dy)}px)`;
    setTarget(findTarget(x, y));
  }

  function setTarget(t) {
    const a = dnd.active;
    const prev = a.target;
    if (prev && t && prev.el === t.el && prev.where === t.where) return;
    if (prev) prev.el.classList.remove('so-drop-before', 'so-drop-after', 'so-drop-into');
    a.target = t;
    if (t) t.el.classList.add('so-drop-' + t.where);
  }

  /** What the pointer is over, as { el, where: before|after|into, ...what }. */
  function findTarget(x, y) {
    const a = dnd.active;
    const hit = document.elementFromPoint(x, y);
    if (!hit || !root.contains(hit)) return null;
    const half = (el) => (y < el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2) ? 'before' : 'after';
    if (a.kind === 'item') {
      const tile = hit.closest('.so-tile[data-drag="item"]');
      if (tile && tile.dataset.pane === a.pane) {
        if (tile.dataset.id === a.id) return null;
        return { el: tile, where: half(tile), op: 'beside', ref: tile.dataset.id };
      }
      const frow = hit.closest('.so-folder-row[data-drag="sfolder"]');
      if (frow && frow.dataset.pane === a.pane) return { el: frow, where: 'into', op: 'folder', ref: frow.dataset.id };
      const hdr = hit.closest('.so-pane-hdr');
      if (hdr && hdr.dataset.pane === a.pane) return { el: hdr, where: 'into', op: 'loose' };
      return null;
    }
    if (a.kind === 'sfolder') {
      const frow = hit.closest('.so-folder-row[data-drag="sfolder"]');
      if (frow && frow.dataset.pane === a.pane && frow.dataset.id !== a.id) return { el: frow, where: half(frow), op: 'fbeside', ref: frow.dataset.id };
      return null;
    }
    // a chat
    const kindOf = (key) => key.startsWith('group:') ? 'group' : 'card';
    const fromKind = kindOf(a.owner);
    const row = hit.closest('.so-chat[data-drag="chat"]');
    if (row) {
      if (row.dataset.threadId === a.id) return null;
      const owner = row.closest('.so-owner');
      const key = owner ? owner.dataset.owner : '';
      if (key === a.owner) return { el: row, where: half(row), op: 'cbeside', ref: row.dataset.threadId };
      if (key.includes(':') && kindOf(key) === fromKind) return { el: owner.querySelector(':scope > .so-tile'), where: 'into', op: 'cowner', ref: key };
      return null;
    }
    const cf = hit.closest('.so-cfolder > .so-folder-row');
    if (cf) {
      const owner = cf.closest('.so-owner');
      const key = owner ? owner.dataset.owner : '';
      if (key === a.owner || (key.includes(':') && kindOf(key) === fromKind)) return { el: cf, where: 'into', op: 'cfolder', ref: cf.dataset.id, owner: key };
      return null;
    }
    const tile = hit.closest('.so-owner-row.so-tile');
    if (tile) {
      const key = tile.dataset.owner || '';
      if (key.includes(':') && kindOf(key) === fromKind) return { el: tile, where: 'into', op: 'cowner', ref: key };
    }
    return null;
  }

  /** While dragging near the top or bottom of a scrolling list, scroll it. */
  function autoScrollLoop() {
    cancelAnimationFrame(dnd.scrollRaf);
    const step = () => {
      const a = dnd.active;
      if (!a) return;
      const hit = document.elementFromPoint(a.x, a.y);
      let box = hit && hit.closest && hit.closest('.so-pane-body');
      if (!box || box.scrollHeight <= box.clientHeight) box = root;
      const r = box.getBoundingClientRect();
      const edge = 36;
      if (a.y < r.top + edge) box.scrollTop -= Math.ceil((r.top + edge - a.y) / 4);
      else if (a.y > r.bottom - edge) box.scrollTop += Math.ceil((a.y - (r.bottom - edge)) / 4);
      dnd.scrollRaf = requestAnimationFrame(step);
    };
    dnd.scrollRaf = requestAnimationFrame(step);
  }

  function onDragKey(e) { if (e.key === 'Escape' && dnd.active) { e.preventDefault(); e.stopPropagation(); endDrag(false); } }
  function onDragCancel(e) {
    if (dnd.pending && e.pointerId === dnd.pending.id) { clearPending(); stopListening(); flushRedraw(); return; }
    if (dnd.active && e.pointerId === dnd.active.pointerId) endDrag(false);
  }
  function onDragUp(e) {
    if (dnd.pending && e.pointerId === dnd.pending.id) { clearPending(); stopListening(); flushRedraw(); return; }
    if (dnd.active && e.pointerId === dnd.active.pointerId) endDrag(true);
  }

  function endDrag(drop) {
    const a = dnd.active;
    if (!a) return;
    cancelAnimationFrame(dnd.scrollRaf);
    stopListening();
    a.ghost.remove();
    a.src.classList.remove('so-dragging');
    if (a.target) a.target.el.classList.remove('so-drop-before', 'so-drop-after', 'so-drop-into');
    document.body.classList.remove('so-drag-active');
    dnd.active = null;
    // The pointerup may be followed by a click on the dragged row itself;
    // that is the end of the drag, not a tap. Other clicks are untouched.
    dnd.swallow = Date.now() + 400;
    dnd.swallowEl = a.src;
    let changed = false;
    if (drop && a.target) { try { changed = applyDrop(a, a.target); } catch (err) { console.error(LOG, err); } }
    if (changed) { persist(); }
    dnd.redraw = false;
    draw();
  }

  function flushRedraw() { if (dnd.redraw) { dnd.redraw = false; draw(); } }

  /** Ids of a pane's items in one container, in the order on screen. */
  function shownIds(pane, container) {
    const body = bodies[pane];
    if (!body) return [];
    let tiles;
    if (container === 'pinned' || container === 'loose') {
      const pins = cfg().pins[pane];
      tiles = [...body.querySelectorAll(':scope > .so-owner > .so-tile[data-drag="item"]')]
        .filter(t => (pins.includes(t.dataset.id)) === (container === 'pinned'));
    } else {
      const f = body.querySelector(`.so-sfolder[data-sf="${CSS.escape(container)}"] > .so-kids`);
      tiles = f ? [...f.querySelectorAll(':scope > .so-owner > .so-tile[data-drag="item"]')] : [];
    }
    return tiles.map(t => t.dataset.id);
  }

  function containerOf(pane, id) {
    if (cfg().pins[pane].includes(id)) return 'pinned';
    return sectionFolderOf(pane, id) || 'loose';
  }

  function applyDrop(a, t) {
    const c = cfg();
    if (a.kind === 'item') {
      const pane = a.pane, arrKey = PANE_ARR[pane];
      const pins = c.pins[pane];
      const unpin = () => { const i = pins.indexOf(a.id); if (i >= 0) pins.splice(i, 1); };
      if (t.op === 'folder') {
        unpin();
        c.assign[pane][a.id] = t.ref;   // a closed folder stays closed
        return true;
      }
      if (t.op === 'loose') {
        unpin();
        delete c.assign[pane][a.id];
        return true;
      }
      // beside another item: take on its container, then its place
      const dest = containerOf(pane, t.ref);
      if (dest === 'pinned') {
        unpin();
        const at = pins.indexOf(t.ref);
        pins.splice(at + (t.where === 'after' ? 1 : 0), 0, a.id);
        return true;
      }
      unpin();
      if (dest === 'loose') delete c.assign[pane][a.id]; else c.assign[pane][a.id] = dest;
      const ids = shownIds(pane, dest).filter(id => id !== a.id);
      const at = ids.indexOf(t.ref);
      ids.splice(at + (t.where === 'after' ? 1 : 0), 0, a.id);
      state[arrKey] = placeWithin(state[arrKey], ids);
      if (dest === 'loose') c.sort[pane] = 'manual';
      else { const f = c.folders[pane].find(x => x.id === dest); if (f) f.sort = 'manual'; }
      return true;
    }
    if (a.kind === 'sfolder') {
      const list = c.folders[a.pane];
      const from = list.findIndex(f => f.id === a.id);
      if (from < 0) return false;
      const [f] = list.splice(from, 1);
      const to = list.findIndex(x => x.id === t.ref);
      list.splice(to + (t.where === 'after' ? 1 : 0), 0, f);
      return true;
    }
    // a chat
    const th = (state.threads || []).find(x => x.id === a.id);
    if (!th) return false;
    if (t.op === 'cbeside') {
      const ref = state.threads.find(x => x.id === t.ref);
      if (!ref) return false;
      th.folderId = ref.folderId || null;
      th.pinned = !!ref.pinned;
      const folder = th.folderId && (state.folders || []).find(f => f.id === th.folderId);
      const az = (folder && folder.soSort === 'az') || (!folder && c.chatSort[a.owner] === 'az');
      if (!az && typeof placeThreadBeside === 'function') placeThreadBeside(th, ref, t.where);
      return true;
    }
    if (t.op === 'cfolder') {
      if (t.owner !== a.owner) { if (!confirmChatMove(th, t.owner)) return false; moveChatTo(th, t.owner); }
      th.folderId = t.ref;   // a closed folder stays closed
      return true;
    }
    if (t.op === 'cowner') {
      if (t.ref === a.owner) { th.folderId = null; return true; }
      if (!confirmChatMove(th, t.ref)) return false;
      moveChatTo(th, t.ref);
      ui.owners[t.ref] = true; saveUi();
      return true;
    }
    return false;
  }

  /** A dropped chat changing hands is easy to do by accident: ask first.
   *  (The drop has already ended, so the dialog does not interrupt a drag.) */
  function confirmChatMove(th, ownerKey) {
    const ent = entityOf(ownerKey);
    if (!ent) return false;
    if (cfg().confirmMoves === false) return true;   // switched off in CONFIG
    const group = ownerKey.startsWith('group:');
    return confirm('Move "' + String(th.name || 'this chat').slice(0, 60) + '" to ' + (group ? 'the group ' : '') + ent.name + '?\n\n' +
      (group ? 'That group will carry it on from now on.' : ent.name + ' will answer in it from now on.'));
  }

  /** Give a chat to another character or group (same kind only). */
  function moveChatTo(th, ownerKey) {
    const [kind, oid] = ownerKey.split(':');
    th.folderId = null;
    if (kind === 'group') {
      const g = groupByIdSafe(oid);
      if (!g) return;
      th.groupId = g.id; th.groupName = g.name;
    } else {
      const card = cardById(oid);
      if (!card) return;
      th.cardId = card.id; th.cardName = card.name;
      if (state.activeThreadId === th.id) setActiveCardQuietly(card.id);
    }
  }

  /* ==============================================================
     6. ACTIONS
  ============================================================== */

  const fakeEvent = (el) => ({ stopPropagation() {}, preventDefault() {}, currentTarget: el, target: el });
  const rerender = () => { try { (window.renderSidebar || draw)(); } catch (e) { console.error(LOG, e); } };
  const persist = () => { try { saveState(); } catch (e) { console.error(LOG, e); } };

  /** A popover of choices next to `anchor`, built on core's own popover. */
  function choose(anchor, hint, choices) {
    if (typeof openPopover !== 'function') return;
    openPopover(anchor, '<div class="pop-list so-pop"></div>');
    const pops = document.querySelectorAll('.sidebar-popover');
    const pop = pops.length ? pops[pops.length - 1] : null;
    const box = pop && pop.querySelector('.so-pop');
    if (!box) return;
    if (hint) { const h = document.createElement('div'); h.className = 'pop-hint'; h.textContent = hint; box.appendChild(h); }
    for (const ch of choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pop-item' + (ch.active ? ' pop-item-active' : '');
      btn.textContent = ch.label;
      btn.addEventListener('click', (e) => { e.stopPropagation(); if (typeof closePopover === 'function') closePopover(); ch.run(); });
      box.appendChild(btn);
    }
  }

  /** Inline rename of a row's name, for section folders. */
  function inlineRename(nameEl, current, done) {
    if (!nameEl) return;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'so-rename';
    input.value = current;
    let finished = false;
    const finish = (save) => {
      if (finished) return; finished = true;
      const v = input.value.trim();
      input.blur();
      if (save && v) done(v); else rerender();
    };
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') finish(true);
      if (e.key === 'Escape') finish(false);
    });
    input.addEventListener('blur', () => finish(true));
    input.addEventListener('click', (e) => e.stopPropagation());
    nameEl.replaceWith(input);
    input.focus(); input.select();
  }

  function setActiveCardQuietly(cardId) {
    if (!cardId || !cardById(cardId) || state.activeCardId === cardId) return;
    state.activeCardId = cardId;
    try { if (typeof applyCardCode === 'function') applyCardCode(); } catch (e) { console.error('[card-code]', e); }
  }

  function warnManual(what) {
    return confirm('This replaces the order you set by hand for ' + what + '.\n\nUNDO is offered for 10 seconds afterwards.');
  }

  function offerUndo(label, undo) {
    if (typeof undoable === 'function') undoable({ label, undo: () => { undo(); persist(); rerender(); } });
  }

  /** A pane's sort button. Leaving a dragged order warns first and offers UNDO. */
  function paneSort(pane, mode) {
    const c = cfg();
    const prev = c.sort[pane];
    if (prev === mode) return;
    if (prev === 'manual' && !warnManual('this pane')) return;
    c.sort[pane] = mode; persist(); rerender();
    if (prev === 'manual') offerUndo('Sorted ' + PANE_TITLES[pane].toLowerCase(), () => { cfg().sort[pane] = prev; });
  }

  /** A section folder's sort button. Until one is pressed the folder
   *  follows its pane. */
  function sectionFolderSort(pane, folderId, mode) {
    const c = cfg();
    const f = c.folders[pane].find(x => x.id === folderId);
    if (!f) return;
    const prev = f.sort;
    const effective = SORTS.includes(prev) ? prev : c.sort[pane];
    if (prev === mode) return;
    if (effective === 'manual' && !warnManual('this folder')) return;
    f.sort = mode; persist(); rerender();
    if (effective === 'manual') offerUndo('Folder sorted', () => { if (prev) f.sort = prev; else delete f.sort; });
  }

  /** A character's or group's own sort buttons: its chats A-Z, or by last use. */
  function ownerSort(ownerKey, mode) {
    const c = cfg();
    if (mode === 'az') c.chatSort[ownerKey] = 'az'; else delete c.chatSort[ownerKey];
    persist(); rerender();
  }

  function chatFolderSort(folderId, mode) {
    const f = (state.folders || []).find(x => x.id === folderId);
    if (!f) return;
    if (mode === 'az') f.soSort = 'az'; else delete f.soSort;
    persist(); rerender();
  }

  /** 📌: pin to the top of the pane, above folders and every sort. */
  function togglePinItem(pane, id) {
    const pins = cfg().pins[pane];
    const at = pins.indexOf(id);
    if (at >= 0) pins.splice(at, 1); else pins.push(id);
    persist(); rerender();
  }

  /** A section folder's +: a list of the pane's items to tick in or out.
   *  It stays open while you tick, and closes on a click outside. */
  function sectionFolderMembers(pane, folderId, anchor) {
    const c = cfg();
    const f = c.folders[pane].find(x => x.id === folderId);
    if (!f || typeof openPopover !== 'function') return;
    openPopover(anchor, '<div class="pop-list so-pop so-check"></div>');
    const pops = document.querySelectorAll('.sidebar-popover');
    const box = pops.length && pops[pops.length - 1].querySelector('.so-pop');
    if (!box) return;
    const hint = document.createElement('div');
    hint.className = 'pop-hint';
    hint.textContent = 'In "' + f.name + '":';
    box.appendChild(hint);
    const items = list(pane).slice().sort(byName);
    if (!items.length) { const e = document.createElement('div'); e.className = 'pop-hint'; e.textContent = 'Nothing to put in it yet.'; box.appendChild(e); }
    for (const it of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pop-item';
      const paint = () => {
        const cur = sectionFolderOf(pane, it.id);
        const other = cur && cur !== f.id ? c.folders[pane].find(x => x.id === cur) : null;
        btn.textContent = (cur === f.id ? '\u2611 ' : '\u2610 ') + (it.name || 'Unnamed') + (other ? '  (in ' + other.name + ')' : '');
        btn.setAttribute('aria-pressed', String(cur === f.id));
      };
      paint();
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (sectionFolderOf(pane, it.id) === f.id) delete c.assign[pane][it.id];
        else c.assign[pane][it.id] = f.id;   // a closed folder stays closed
        persist(); draw(); paint();
      });
      box.appendChild(btn);
    }
  }

  function newSectionFolder(pane) {
    const c = cfg();
    const f = { id: (typeof generateId === 'function' ? generateId() : String(Date.now())), name: 'New folder' };
    c.folders[pane].push(f);
    ui.panes[pane].open = true; saveUi();
    persist(); rerender();
    const row = root.querySelector(`.so-sfolder[data-sf="${CSS.escape(f.id)}"] .so-sf-name`);
    inlineRename(row, f.name, (v) => { f.name = v; persist(); rerender(); });
  }

  function deleteSectionFolder(pane, folderId) {
    const c = cfg();
    const at = c.folders[pane].findIndex(f => f.id === folderId);
    if (at < 0) return;
    const folder = c.folders[pane][at];
    const members = Object.keys(c.assign[pane]).filter(k => c.assign[pane][k] === folderId);
    members.forEach(k => { delete c.assign[pane][k]; });
    c.folders[pane].splice(at, 1);
    persist(); rerender();
    offerUndo('Deleted folder "' + String(folder.name).slice(0, 40) + '"', () => {
      const cc = cfg();
      if (!cc.folders[pane].some(f => f.id === folderId)) cc.folders[pane].splice(Math.min(at, cc.folders[pane].length), 0, folder);
      members.forEach(k => { if (!cc.assign[pane][k]) cc.assign[pane][k] = folderId; });
    });
  }

  function newChatFolder(ownerKey) {
    if (typeof createFolder !== 'function') return;
    ui.owners[ownerKey] = true; saveUi();
    const f = createFolder('New folder');
    f.soOwner = ownerKey;
    persist(); rerender();
    const el = root.querySelector(`.so-cfolder[data-folder-id="${CSS.escape(f.id)}"] .folder-name-text`);
    if (el && typeof startFolderRename === 'function') startFolderRename(f.id, fakeEvent(el));
  }

  function pickChatFolder(threadId, anchor) {
    const t = (state.threads || []).find(x => x.id === threadId);
    if (!t) return;
    const ownerKey = ownerKeyOf(t, new Set(cards().map(c => c.id)), new Set(groups().map(g => g.id)));
    const sameOwner = (state.threads || []).filter(x => ownerKeyOf(x, new Set(cards().map(c => c.id)), new Set(groups().map(g => g.id))) === ownerKey);
    const folders = chatFoldersFor(ownerKey, sameOwner);
    const choices = [{ label: 'No folder', active: !t.folderId, run: () => { t.folderId = null; persist(); rerender(); } }];
    for (const f of folders) choices.push({ label: '\u{1F4C1} ' + f.name, active: t.folderId === f.id, run: () => { t.folderId = f.id; persist(); rerender(); } });
    choices.push({ label: '+ New chat folder…', run: () => {
      const f = createFolder('New folder'); f.soOwner = ownerKey; t.folderId = f.id; persist(); rerender();
      const el = root.querySelector(`.so-cfolder[data-folder-id="${CSS.escape(f.id)}"] .folder-name-text`);
      if (el) startFolderRename(f.id, fakeEvent(el));
    } });
    choose(anchor, 'Put this chat in:', choices);
  }

  function moveChat(threadId, anchor) {
    const t = (state.threads || []).find(x => x.id === threadId);
    if (!t) return;
    if (t.groupId && groupByIdSafe(t.groupId)) {
      choose(anchor, 'Move this chat to:', groups().map(g => ({ label: g.name, active: g.id === t.groupId, run: () => {
        t.groupId = g.id; t.groupName = g.name; t.folderId = null; persist(); rerender();
      } })));
      return;
    }
    choose(anchor, 'Move this chat to:', cards().map(c => ({ label: c.name, active: c.id === t.cardId, run: () => {
      t.cardId = c.id; t.cardName = c.name; t.folderId = null;
      if (state.activeThreadId === t.id) setActiveCardQuietly(c.id);
      ui.owners['card:' + c.id] = true; saveUi();
      persist(); rerender();
    } })));
  }

  /* --------------------------------------------------------------
     Editing from the sidebar (phase 3, decision 5): core's CHARS window
     opens straight on the editor, and saving, cancelling or deleting
     closes the window rather than leaving you on its list. Core's editors
     all end by showing #char-modal-list again; that is the signal. Opening
     CHARS any other way (the footer, the tour) behaves as it always has.
  -------------------------------------------------------------- */
  let directEdit = false;
  function editDirect(open) {
    if (typeof openCharacters !== 'function') return;
    openCharacters();          // its wrapper clears directEdit
    directEdit = true;
    try { open(); } catch (e) { directEdit = false; console.error(LOG, e); }
  }
  function castListShowing() {
    const el = document.getElementById('char-modal-list');
    return !!el && el.style.display !== 'none';
  }
  const EDITOR_EXITS = ['saveCard', 'cancelCardEdit', 'deleteCard', 'savePersona', 'cancelPersonaEdit',
    'deletePersona', 'saveGroup', 'cancelGroupEdit', 'deleteGroup'];
  function afterEditorExit() {
    // A Cancel the user backed out of (unsaved changes) leaves the editor up.
    if (!directEdit || !castListShowing()) return;
    directEdit = false;
    if (typeof closeCharacters === 'function') closeCharacters();
    draw();
  }

  /* The scheduler window, the same way: straight to its editor, closed again
     by SAVE or Cancel. Core's editor ends by showing #sched-footer again. */
  let directSched = false;
  function schedDirect(open) {
    if (typeof openScheduler !== 'function') return;
    openScheduler();           // its wrapper clears directSched
    directSched = true;
    try { open(); } catch (e) { directSched = false; console.error(LOG, e); }
  }
  function afterSchedExit() {
    const foot = document.getElementById('sched-footer');
    if (directSched && foot && foot.style.display !== 'none') {   // a SAVE with an empty field leaves the editor up
      directSched = false;
      if (typeof closeScheduler === 'function') closeScheduler();
    }
    draw();
  }

  /* --------------------------------------------------------------
     The edit windows (Jacob, 2026-11-13): copying and exporting live here,
     not on the tiles. Each editor gets COPY to the right of DELETE; the
     character and group editors get a row of export buttons above, the
     character's two from core plus EXPORT JSON (GobboNet's own format).
     COPY copies what is saved, so unsaved changes are asked about first,
     then opens the copy in the same editor to rename it.
  -------------------------------------------------------------- */
  const editorMods = [];   // what to undo on uninstall
  // Core keeps the id being edited in top-level `let`s, readable by name from any script.
  function editingId(kind) {
    try {
      if (kind === 'card') return typeof editingCardId !== 'undefined' ? editingCardId : null;
      if (kind === 'persona') return typeof editingPersonaId !== 'undefined' ? editingPersonaId : null;
      return typeof editingGroupId !== 'undefined' ? editingGroupId : null;
    } catch (e) { return null; }
  }
  function soButton(label, title, onClick, cls) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls || 'btn';
    b.textContent = label;
    b.title = title;
    b.dataset.so = '1';
    b.addEventListener('click', onClick);
    return b;
  }
  function copyAndEdit(kind) {
    if (typeof charDismissGuard === 'function' && !charDismissGuard()) return;
    const arr = kind === 'card' ? 'characterCards' : kind === 'persona' ? 'personaCards' : 'groups';
    const id = editingId(kind);
    const copy = kind === 'card' ? window.copyCard : kind === 'persona' ? window.copyPersona : window.copyGroup;
    const edit = kind === 'card' ? window.editCard : kind === 'persona' ? window.editPersona : window.editGroup;
    if (!id || typeof copy !== 'function' || typeof edit !== 'function') return;
    // Copying a single import that is still under review keeps it (5c).
    if (kind === 'card' && held && held.card.id === id) held = null;
    const before = (state[arr] || []).length;
    copy(id);
    const list = state[arr] || [];
    if (list.length === before + 1) edit(list[list.length - 1].id);
    draw();
  }
  function decorateEditor(kind) {
    const del = document.getElementById(kind + '-delete-btn');
    const row = del && del.parentElement;
    if (!row || row.querySelector('[data-so]')) return;
    const undo = { del, margin: del.style.marginRight, added: [], moved: [] };
    const copyBtn = soButton('COPY', 'Make a copy of this ' + (kind === 'card' ? 'character' : kind) + ' (as last saved) and edit the copy',
      () => copyAndEdit(kind), 'btn btn-sm');
    del.style.marginRight = '';
    copyBtn.style.marginRight = 'auto';
    del.insertAdjacentElement('afterend', copyBtn);
    undo.added.push(copyBtn);
    if (kind !== 'persona') {
      const exp = document.createElement('div');
      exp.className = 'modal-actions so-export-row';
      exp.dataset.so = '1';
      if (kind === 'card') {
        for (const b of [...row.querySelectorAll('button[onclick^="exportCard"]')]) {
          undo.moved.push({ b, next: b.nextElementSibling });
          exp.appendChild(b);
        }
      }
      exp.appendChild(soButton('EXPORT JSON', 'Export as JSON in GobboNet\'s own format: nothing lost. DATA > Import reads it back.' +
        (kind === 'group' ? ' Includes the group\'s characters.' : ''), () => {
        const id = editingId(kind);
        if (!id) return;
        if (kind === 'card') exportCharacter(id); else exportGroup(id);
      }));
      row.parentElement.insertBefore(exp, row);
      undo.added.push(exp);
    }
    editorMods.push(undo);
  }
  function decorateEditors() { for (const k of ['card', 'persona', 'group']) { try { decorateEditor(k); } catch (e) { console.error(LOG, e); } } }
  function undecorateEditors() {
    for (const u of editorMods.splice(0)) {
      for (const m of u.moved.reverse()) { if (m.next && m.next.parentElement) m.next.parentElement.insertBefore(m.b, m.next); }
      u.added.forEach(el => el.remove());
      u.del.style.marginRight = u.margin;
    }
  }

  /* --------------------------------------------------------------
     The home screen: every list on it now lives in the sidebar, so it
     keeps its header (title, connection, the offline line) and DEFAULT
     CHARACTERS, with four buttons between them. Core redraws it every few
     seconds, so the mod trims what core draws each time.
  -------------------------------------------------------------- */
  const HOME_BUTTONS = [
    ['card', '&#128100;', 'NEW CHARACTER'], ['group', '&#128101;', 'NEW GROUP'],
    ['sched', '&#9200;', 'NEW SCHEDULED TASK'], ['persona', '&#127917;', 'NEW PERSONA'],
  ];
  function trimLanding(html) {
    try {
      const tpl = document.createElement('template');
      tpl.innerHTML = html;
      const page = tpl.content.querySelector('.landing-page');
      if (!page) return html;
      const keep = page.querySelector('.landing-section[data-tour="help"]');
      page.querySelectorAll('.landing-section').forEach(sec => { if (sec !== keep) sec.remove(); });
      page.querySelectorAll('.landing-hint').forEach(h => h.remove());
      const row = document.createElement('div');
      // Its own class only: themes frame every .landing-section, and this
      // row of buttons is not a box.
      row.className = 'so-home-actions';
      row.innerHTML = HOME_BUTTONS.map(([k, icon, label]) =>
        `<button type="button" class="btn so-home-btn" onclick="SidebarOverhaul.homeNew('${k}')"><span class="so-home-ic" aria-hidden="true">${icon}</span>${label}</button>`).join('');
      if (keep) page.insertBefore(row, keep); else page.appendChild(row);
      return tpl.innerHTML;
    } catch (e) { console.error(LOG, e); return html; }
  }
  function homeNew(kind) {
    if (kind === 'card') editDirect(() => createCard());
    else if (kind === 'group') editDirect(() => createGroup());
    else if (kind === 'persona') editDirect(() => createPersona());
    else if (kind === 'sched') schedDirect(() => createSched());
  }

  /* The sidebar's top row (HOME, + THREAD, + GROUP) is hidden by the
     stylesheet: chats start from 💬 on a tile. The GOBBONET title goes home. */
  let homeTitle = null;
  function onTitleClick() { if (typeof goHome === 'function') goHome(); }
  function onTitleKey(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTitleClick(); } }
  function linkTitle() {
    homeTitle = document.querySelector('#sidebar .sidebar-header h1');
    if (!homeTitle) return;
    homeTitle.classList.add('so-home-link');
    homeTitle.setAttribute('role', 'link');
    homeTitle.setAttribute('tabindex', '0');
    homeTitle.title = 'Home';
    homeTitle.addEventListener('click', onTitleClick);
    homeTitle.addEventListener('keydown', onTitleKey);
  }
  function unlinkTitle() {
    if (!homeTitle) return;
    homeTitle.classList.remove('so-home-link');
    homeTitle.removeAttribute('role'); homeTitle.removeAttribute('tabindex'); homeTitle.removeAttribute('title');
    homeTitle.removeEventListener('click', onTitleClick);
    homeTitle.removeEventListener('keydown', onTitleKey);
    homeTitle = null;
  }

  function usePersona(id) {
    if (!id || id === state.activePersonaId || !personas().some(p => p.id === id)) return;
    if (typeof activatePersona === 'function') activatePersona(id);   // saves, repaints the messages
    else { state.activePersonaId = id; persist(); }
    draw();
  }

  function openChat(threadId) {
    if (typeof switchThread === 'function') switchThread(threadId);
  }

  /* Keyboard: ↑/↓ move between rows (headers, tiles, folders, chats);
     Alt+↑/↓ moves the focused row one place, the keyboard's drag-and-drop,
     by the same rules. Enter/Space press the row. */
  function rowsInOrder() {
    return [...root.querySelectorAll('[role="button"][tabindex="0"]')].filter(el => el.getClientRects().length);
  }
  function siblingsOf(el) {
    const kind = el.dataset.drag;
    let rows = [];
    if (kind === 'item') {
      const owner = el.closest('.so-owner');
      rows = owner ? [...owner.parentElement.children].map(c => c.querySelector(':scope > .so-tile[data-drag="item"]')).filter(Boolean) : [];
    } else if (kind === 'sfolder') {
      const sf = el.closest('.so-sfolder');
      rows = sf ? [...sf.parentElement.children].map(c => c.querySelector(':scope > .so-folder-row[data-drag="sfolder"]')).filter(Boolean) : [];
    } else if (kind === 'chat') {
      rows = [...el.parentElement.children].filter(c => c.matches('.so-chat[data-drag="chat"]'));
    }
    return rows;
  }
  function keyMove(el, dir) {
    const rows = siblingsOf(el);
    const i = rows.indexOf(el);
    const other = rows[i + dir];
    if (i < 0 || !other) return;
    const info = describe(el);
    const t = info.kind === 'item' ? { op: 'beside', ref: other.dataset.id }
      : info.kind === 'sfolder' ? { op: 'fbeside', ref: other.dataset.id }
      : { op: 'cbeside', ref: other.dataset.threadId };
    t.where = dir < 0 ? 'before' : 'after';
    if (!applyDrop(info, t)) return;
    persist(); draw();
    const sel = info.kind === 'chat' ? `.so-chat[data-thread-id="${CSS.escape(info.id)}"]`
      : `[data-drag="${info.kind}"][data-id="${CSS.escape(info.id)}"]` + (info.pane ? `[data-pane="${info.pane}"]` : '');
    const again = root.querySelector(sel);
    if (again) { again.focus(); try { again.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
  }

  function onKey(e) {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.target.matches && e.target.matches('[role="button"][tabindex="0"]')) {
      e.preventDefault();
      const dir = e.key === 'ArrowDown' ? 1 : -1;
      if (e.altKey) { if (e.target.dataset.drag) keyMove(e.target, dir); return; }
      const rows = rowsInOrder();
      const next = rows[rows.indexOf(e.target) + dir];
      if (next) { next.focus(); try { next.scrollIntoView({ block: 'nearest' }); } catch (err) {} }
      return;
    }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest && e.target.closest('[role="button"][data-act]');
    if (!el || el !== e.target) return;
    e.preventDefault();
    el.click();
  }

  function onClick(e) {
    if (dnd.swallow && Date.now() < dnd.swallow && dnd.swallowEl && (dnd.swallowEl === e.target || dnd.swallowEl.contains(e.target))) {
      dnd.swallow = 0; dnd.swallowEl = null; e.stopPropagation(); e.preventDefault(); return;
    }
    const el = e.target.closest && e.target.closest('[data-act]');
    if (!el || !root.contains(el)) return;
    const act = el.dataset.act;
    // The import label opens its file input by default; the input's own
    // click and change handle themselves. Neither may fold the pane.
    if (act === 'import-card') return;
    if (act === 'import-label') { e.stopPropagation(); return; }
    const id = el.dataset.id;
    const pane = el.dataset.pane;
    e.stopPropagation();
    if (typeof closePopover === 'function') closePopover();   // actions that need one open it again

    switch (act) {
      case 'pane-toggle':
        ui.panes[pane].open = !ui.panes[pane].open; saveUi(); draw(); break;
      case 'pane-sort': paneSort(pane, el.dataset.mode); break;
      case 'sf-new': newSectionFolder(pane); break;
      case 'sf-toggle': ui.closedSF[id] = !ui.closedSF[id]; saveUi(); draw(); break;
      case 'sf-sort': sectionFolderSort(pane, id, el.dataset.mode); break;
      case 'sf-members': sectionFolderMembers(pane, id, el); break;
      case 'sf-rename': {
        const f = cfg().folders[pane].find(x => x.id === id);
        if (f) inlineRename(el.closest('.so-row').querySelector('.so-sf-name'), f.name, (v) => { f.name = v; persist(); rerender(); });
        break;
      }
      case 'sf-del': deleteSectionFolder(pane, id); break;
      case 'owner-toggle': {
        const k = el.dataset.owner;
        ui.owners[k] = !ui.owners[k]; saveUi(); draw(); break;
      }
      case 'card-chat':
        setActiveCardQuietly(id);
        if (typeof createThread === 'function') createThread();
        break;
      case 'card-edit': editDirect(() => editCard(id)); break;
      case 'group-chat': startGroupChat(id); break;
      case 'group-edit': editDirect(() => editGroup(id)); break;
      case 'item-pin': togglePinItem(pane, id); break;
      case 'owner-sort': ownerSort(el.dataset.owner, el.dataset.mode); break;
      case 'cf-new': newChatFolder(el.dataset.owner); break;
      case 'cf-toggle': reveal.folders.delete(id); toggleFolderCollapse(id); break;
      case 'cf-sort': chatFolderSort(id, el.dataset.mode); break;
      case 'cf-rename': {
        const nameEl = el.closest('.so-row').querySelector('.folder-name-text');
        startFolderRename(id, fakeEvent(nameEl)); break;
      }
      case 'cf-del': deleteFolder(id, fakeEvent(el)); break;
      case 'chat-open': openChat(el.dataset.threadId); break;
      case 'chats-all': showAll.add(el.dataset.key); draw(); break;
      case 'stock-split': splitStockFolders(); break;
      case 'stock-dismiss': cfg().stockNote = 'dismissed'; persist(); draw(); break;
      case 'chat-rename': startRename(id, fakeEvent(el)); break;
      case 'chat-pin': togglePin(id, fakeEvent(el)); break;
      case 'chat-folder': pickChatFolder(id, el); break;
      case 'chat-tags': openTagEditor(id, fakeEvent(el)); break;
      case 'chat-export': exportThread(id, fakeEvent(el)); break;
      case 'chat-move': moveChat(id, el); break;
      case 'chat-del': deleteThread(id, fakeEvent(el)); break;
      case 'new-card': editDirect(() => createCard()); break;
      case 'new-group': editDirect(() => createGroup()); break;
      case 'new-persona': editDirect(() => createPersona()); break;
      case 'persona-use': usePersona(id); break;
      case 'new-sched': schedDirect(() => createSched()); break;
      case 'sched-edit': schedDirect(() => editSchedItem(id)); break;
      case 'sched-del': if (typeof deleteSched === 'function') { deleteSched(id); draw(); } break;
      case 'sched-copy': if (typeof copySched === 'function') { copySched(id); draw(); } break;
      case 'sched-open': {
        const sc = schedules().find(x => x.id === id);
        if (sc && (state.threads || []).some(t => t.id === sc.threadId)) openChat(sc.threadId);
        break;
      }
      case 'persona-edit': editDirect(() => editPersona(id)); break;
    }
  }

  function onImportChange(e) {
    const input = e.target;
    if (!input || input.dataset.act !== 'import-card') return;
    // Several files (0.11.0): read them all, then review them or import
    // them as they are (5c below). One file is a single import, as before.
    const picked = Array.from(input.files || []);
    if (picked.length > 1) { input.value = ''; importMany(picked); return; }
    if (typeof importCharacterCard !== 'function') return;
    // Core imports into the CHARS window's editor, assuming that window is
    // open (its own import button is inside it). Ours is in the sidebar, so
    // open the window on the new card the way ✍️ does. A failed import adds
    // no card, shows core's message and opens nothing.
    const before = new Set(cards().map(c => c.id));
    Promise.resolve(importCharacterCard(input)).then(() => {
      const added = cards().find(c => c && !before.has(c.id));
      if (added && typeof editCard === 'function') editDirect(() => editCard(added.id));
      rerender();
    }, rerender);
  }

  /* ==============================================================
     5c. IMPORTING CHARACTERS (0.11.0)
     A single import is HELD until its editor's SAVE is pressed (0.11.1).
     Core adds an imported card to the cast and saves it the moment it has
     read it, then opens it in the editor. The card has to be in
     state.characterCards for that editor (and the mods hooked into it) to
     work, so it stays there, but held: left out of every save and sync
     (buildStateMeta is the one place both read the cast from) and out of
     the sidebar. SAVE lets go of it and core saves it as usual. Cancel, or
     opening another character instead, drops it, with UNDO; a reload or a
     closed tab simply never saved it. Both import buttons get this (the
     sidebar's 📥 and the CHARS window's IMPORT CARD): the hook is core's
     importCharacterCard.

     📥 also takes several files. They are read with core's own readers
     (the same ones importCharacterCard uses, so a card's custom code
     arrives switched off) and nothing is saved until the end:
       - up to REVIEW_MAX cards: a review window, one row per card, opened
         one at a time to check or change the main fields; untick a row to
         leave it out; SAVE ALL adds the rest at once.
       - more than that: one question, how many will be imported as they
         are, and IMPORT or CANCEL.
     Either way a saved batch offers UNDO, and files that are not character
     cards are listed and skipped.
  ============================================================== */

  const REVIEW_MAX = 20;
  let held = null;          // { card, name }: a single import, open in its editor, not saved
  let saveCardRan = false;  // core's saveCard ran since the last SAVE click (see onSaveClickCapture)
  let importingIds = null;  // while core's import runs: the ids there before it
  /** Left out of saves and sync: the held import, and whatever core's import
   *  is adding right now (it saves before it returns). */
  const isHeld = (c) => !!c && ((held && c.id === held.card.id) || (!!importingIds && !importingIds.has(c.id)));
  /** buildStateMeta's cast, without anything held. */
  function withoutHeld(meta) {
    if (meta && Array.isArray(meta.characterCards) && (held || importingIds)) {
      meta.characterCards = meta.characterCards.filter(c => !isHeld(c));
    }
    return meta;
  }
  function holdImport(card) {
    held = { card, name: String(card.name || 'Unnamed') };
    rerender();   // out of the sidebar until it is saved
  }
  /** SAVE in the held card's editor: let go first, so core's save keeps it.
   *  Put back first if a sync replaced the cast meanwhile, or the save would
   *  find no card to write to. */
  function releaseHeldForSave() {
    if (!held || editingId('card') !== held.card.id) return;
    if (!cards().some(c => c.id === held.card.id)) state.characterCards.push(held.card);
    held = null;
  }
  /** The held card's editor has gone without SAVE: drop it, with UNDO. */
  function settleHeldImport() {
    if (!held) return;
    const { card, name } = held;
    if (editingId('card') === card.id) return;   // still being reviewed
    held = null;
    if (!cards().some(c => c.id === card.id)) return;   // DELETE in its editor got there first
    state.characterCards = cards().filter(c => c.id !== card.id);
    if (state.activeCardId === card.id && cards().length) state.activeCardId = cards()[0].id;
    refreshCast();   // nothing to save: it never was
    if (typeof undoable === 'function') {
      undoable({
        label: 'Import of "' + name.slice(0, 40) + '" cancelled',
        undo: () => {
          if (!cards().some(c => c.id === card.id)) state.characterCards.push(card);
          saveState();
          refreshCast();
        },
      });
    }
  }
  /** 0.11.0 saved a single import straight away and noted its id here until
   *  it was settled; one left unsettled by a reload is removed once. */
  const OLD_PENDING_KEY = 'gobbonet_mod_sidebar_overhaul_import_v1';
  function sweepLeftoverImports() {
    let ids = [];
    try { ids = JSON.parse(localStorage.getItem(OLD_PENDING_KEY) || '[]'); localStorage.removeItem(OLD_PENDING_KEY); } catch (e) {}
    ids = (Array.isArray(ids) ? ids : []).filter(id => cards().some(c => c.id === id));
    if (ids.length) removeCardsWithUndo(ids, 'Removed an import that was never saved');
  }

  function refreshCast() {
    try { if (typeof renderCardGrid === 'function') renderCardGrid(); } catch (e) {}
    try { if (typeof renderPersonaGrid === 'function') renderPersonaGrid(); } catch (e) {}
    rerender();
  }

  /** Take cards out of the cast with UNDO. Core never leaves the cast empty,
   *  so neither does this: the last card standing stays. */
  function removeCardsWithUndo(ids, label) {
    const set = new Set(ids);
    const removed = [];
    cards().forEach((c, at) => { if (c && set.has(c.id)) removed.push({ card: c, at }); });
    if (!removed.length) return 0;
    if (removed.length >= cards().length) removed.splice(0, 1);
    if (!removed.length) return 0;
    const gone = new Set(removed.map(r => r.card.id));
    const wasActive = gone.has(state.activeCardId);
    state.characterCards = cards().filter(c => !gone.has(c.id));
    if (wasActive) state.activeCardId = state.characterCards[0].id;
    saveState();
    if (wasActive) { try { applyCardCode(); } catch (e) { console.error(LOG, e); } }
    refreshCast();
    if (typeof undoable === 'function') {
      undoable({
        label,
        undo: () => {
          for (const r of removed) {
            if (!cards().some(c => c.id === r.card.id)) state.characterCards.splice(Math.min(r.at, cards().length), 0, r.card);
          }
          saveState();
          refreshCast();
        },
        commit: () => {
          const store = state._cardCodeStore;
          if (!store) return;
          let changed = false;
          for (const r of removed) {
            if (!cards().some(c => c.id === r.card.id) && store[r.card.id]) { delete store[r.card.id]; changed = true; }
          }
          if (changed) saveState();
        },
      });
    }
    return removed.length;
  }

  function onSaveClickCapture(e) {
    const b = e.target && e.target.closest && e.target.closest('#card-editor button[onclick^="saveCard"]');
    if (!b) return;
    const was = held;
    saveCardRan = false;
    try { releaseHeldForSave(); } catch (err) { console.error(LOG, err); }
    if (!was || held) return;
    // Something may swallow this click before core sees it (Gobbo Glamour's
    // PICK ON SCREEN does), so saveCard never runs. Then the card was let go
    // for nothing: hold it again, or the next save would keep it.
    setTimeout(() => {
      try {
        if (saveCardRan || held || editingId('card') !== was.card.id || !cards().some(c => c.id === was.card.id)) return;
        held = was;
        rerender();
      } catch (err) { console.error(LOG, err); }
    }, 0);
  }

  /* ---- Reading files, with core's readers ---- */

  const CORE_READERS = ['_readCardJsonFromPng', '_readCardFromCharx', '_readCardFromZipTail', '_findZipEocd',
    '_imageMimeFromMagic', '_shrinkImageToDataUrl', '_unwrapCardObject', '_cardDataToInternal', '_uniqueCardName'];
  const canReadMany = () => CORE_READERS.every(n => typeof window[n] === 'function');

  /** One file to an internal card, not saved. Follows importCharacterCard's
   *  own steps (js/16-card-io.js), which this GobboNet does not expose on
   *  their own. Throws with a short reason. */
  async function readCardFile(file) {
    const lower = (file.name || '').toLowerCase();
    const isPng = file.type === 'image/png' || lower.endsWith('.png') || lower.endsWith('.apng');
    const isCharx = lower.endsWith('.charx');
    const isJson = file.type === 'application/json' || lower.endsWith('.json');
    let jsonStr, image = '';
    if (isJson) {
      jsonStr = await file.text();
    } else {
      const buf = await file.arrayBuffer();
      const portrait = async () => {
        try { return await window._shrinkImageToDataUrl(new Blob([buf], { type: 'image/png' }), 256); } catch (e) { return ''; }
      };
      const head = new Uint8Array(buf.slice(0, 8));
      const pngMagic = head[0] === 137 && head[1] === 80 && head[2] === 78 && head[3] === 71;
      if (isCharx) {
        const r = await window._readCardFromCharx(buf); jsonStr = r.json; image = r.imageDataUrl;
      } else if (isPng || (!isCharx && pngMagic && window._findZipEocd(buf) < 0)) {
        jsonStr = await window._readCardJsonFromPng(buf); image = await portrait();
      } else if (window._findZipEocd(buf) >= 0) {
        const r = await window._readCardFromZipTail(buf); jsonStr = r.json; image = r.imageDataUrl;
      } else if (window._imageMimeFromMagic(buf)) {
        throw new Error('a picture with no character card inside it');
      } else {
        jsonStr = new TextDecoder('utf-8').decode(new Uint8Array(buf));
      }
    }
    let obj;
    try { obj = JSON.parse(jsonStr); } catch (e) { throw new Error('not a character card'); }
    const { data, spec } = window._unwrapCardObject(obj);
    const card = window._cardDataToInternal(data, spec, image);
    if (!card.writingStyle && !card.greeting && !card.personality) throw new Error('no description, greeting or personality in it');
    return card;
  }
  const firstLine = (err) => String((err && err.message) || err || 'could not be read').split('\n')[0].replace(/\.$/, '').slice(0, 120);
  const specOf = (card) => String((card._import && card._import.spec) || '').toUpperCase().replace('CHARA_CARD_', 'V');

  /* ---- The window ---- */

  let importWin = null;   // { el, job }
  function closeImportWindow() {
    if (!importWin) return;
    importWin.job.cancelled = true;
    importWin.el.remove();
    importWin = null;
  }
  function openImportWindow(job) {
    closeImportWindow();
    const el = document.createElement('div');
    el.className = 'modal-backdrop open';
    el.id = 'so-import';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'so-import-title');
    el.innerHTML = '<div class="modal so-imp"><h2 id="so-import-title">IMPORT CHARACTERS</h2><div class="so-imp-main"></div></div>';
    document.body.appendChild(el);
    importWin = { el, job };
    return el.querySelector('.so-imp-main');
  }
  function skippedList(bad) {
    if (!bad.length) return '';
    return `<details class="so-imp-skipped"><summary>${bad.length} file${bad.length === 1 ? ' is' : 's are'} not ${bad.length === 1 ? 'a character card' : 'character cards'} and will be skipped</summary><ul>` +
      bad.map(b => `<li><b>${esc(b.file)}</b>: ${esc(b.error)}</li>`).join('') + '</ul></details>';
  }
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : (many || one + 's'));

  async function importMany(files) {
    if (!canReadMany()) {
      if (typeof showModelSwitchToast === 'function') showModelSwitchToast('This GobboNet cannot read several cards at once. Pick them one at a time.', 'err');
      return;
    }
    const job = { cancelled: false };
    const main = openImportWindow(job);
    main.innerHTML = '<p class="so-imp-sum" aria-live="polite"></p>' +
      '<div class="so-imp-actions"><button type="button" class="btn" data-imp="cancel">CANCEL</button></div>';
    const sum = main.querySelector('.so-imp-sum');
    main.querySelector('[data-imp="cancel"]').addEventListener('click', closeImportWindow);
    const items = [];
    for (let i = 0; i < files.length; i++) {
      sum.textContent = `Reading ${i + 1} of ${files.length}…`;
      try { items.push({ file: files[i].name, card: await readCardFile(files[i]), include: true }); }
      catch (err) { items.push({ file: files[i].name, error: firstLine(err) }); }
      if (job.cancelled) return;
    }
    const good = items.filter(x => x.card), bad = items.filter(x => x.error);
    if (!good.length) showNoneReadable(main, files.length, bad);
    else if (good.length > REVIEW_MAX) showTooMany(main, files.length, good, bad);
    else showReview(main, good, bad);
  }

  function showNoneReadable(main, n, bad) {
    main.innerHTML = `<p class="so-imp-sum">None of the ${n} files is a character card, so nothing was imported.</p>` +
      skippedList(bad).replace('<details ', '<details open ') +
      '<div class="so-imp-actions"><button type="button" class="btn btn-fill" data-imp="cancel">CLOSE</button></div>';
    main.querySelector('[data-imp="cancel"]').addEventListener('click', closeImportWindow);
    main.querySelector('[data-imp="cancel"]').focus();
  }

  function showTooMany(main, n, good, bad) {
    main.innerHTML =
      `<p class="so-imp-sum">You picked ${n} files. That is more than can be reviewed one by one here (up to ${REVIEW_MAX}).</p>` +
      `<p class="so-imp-sum"><b>${plural(good.length, 'character')} will be imported as ${good.length === 1 ? 'it is' : 'they are'}.</b> ` +
      `Each can be checked and changed afterwards in its editor.</p>` +
      skippedList(bad) +
      `<div class="so-imp-actions"><button type="button" class="btn" data-imp="cancel">CANCEL</button>` +
      `<button type="button" class="btn btn-fill" data-imp="save">IMPORT ${good.length}</button></div>`;
    main.querySelector('[data-imp="cancel"]').addEventListener('click', closeImportWindow);
    main.querySelector('[data-imp="save"]').addEventListener('click', () => { saveBatch(good.map(g => g.card), bad.length); closeImportWindow(); });
    main.querySelector('[data-imp="save"]').focus();
  }

  const FIELDS = [
    ['name', 'Character Name', 'input'],
    ['writingStyle', 'Writing Style', 6],
    ['personality', 'Personality', 3],
    ['greeting', 'Opening Greeting', 3],
    ['altGreetings', 'Alt Greetings (separate entries with a blank line)', 3],
    ['startingLore', 'Starting Lore', 3],
  ];

  function showReview(main, good, bad) {
    let edited = false;
    main.innerHTML =
      `<p class="so-imp-sum">${plural(good.length, 'character')} read. Open one to check or change it; untick any you don't want. ` +
      `Nothing is saved until SAVE ALL, and the full editor is there afterwards for everything else.</p>` +
      skippedList(bad) +
      '<div class="so-imp-list"></div>' +
      '<div class="so-imp-actions"><button type="button" class="btn" data-imp="cancel">CANCEL</button>' +
      '<button type="button" class="btn btn-fill" data-imp="save"></button></div>';
    const list = main.querySelector('.so-imp-list');
    const saveBtn = main.querySelector('[data-imp="save"]');
    const taken = () => new Set(cards().map(c => c.name));
    const notesFor = (it) => {
      const c = it.card, notes = [];
      const name = (c.name || '').trim() || 'Imported Character';
      const dupInBatch = good.slice(0, good.indexOf(it)).some(o => o.include && ((o.card.name || '').trim() || 'Imported Character') === name);
      if (taken().has(name) || dupInBatch) notes.push('name already taken: saved as "' + name + ' (Imported)"');
      if (!String(c.greeting || '').trim()) notes.push('no greeting');
      if (String(c.customCode || '').trim()) notes.push('has custom code, switched off');
      return notes;
    };
    const head = (it) => {
      const c = it.card, spec = specOf(c);
      const face = c.avatar
        ? `<img class="so-imp-face" src="${esc(c.avatar)}" alt="">`
        : `<span class="so-imp-face so-imp-initial" aria-hidden="true">${esc(((c.name || '?').trim()[0] || '?').toUpperCase())}</span>`;
      const notes = notesFor(it);
      return face + `<span class="so-imp-title"><span class="so-imp-name">${esc((c.name || '').trim() || 'Imported Character')}</span>` +
        (spec ? ` <span class="so-imp-spec">${esc(spec)}</span>` : '') +
        `<span class="so-imp-file">${esc(it.file)}</span>` +
        (notes.length ? `<span class="so-imp-notes">${esc(notes.join(' · '))}</span>` : '') + '</span>' +
        '<span class="so-imp-chev" aria-hidden="true">&#9656;</span>';
    };
    const updateSave = () => {
      const n = good.filter(g => g.include).length;
      saveBtn.textContent = n ? 'SAVE ALL (' + n + ')' : 'SAVE ALL';
      saveBtn.disabled = !n;
    };
    const refreshHeads = () => good.forEach((it, i) => {
      const t = list.querySelector(`.so-imp-item[data-i="${i}"] .so-imp-toggle`);
      if (t) t.innerHTML = head(it);
    });
    const buildBody = (it) => FIELDS.map(([k, label, kind], j) => {
      const id = 'so-imp-f' + j;
      const v = esc(it.card[k] == null ? '' : it.card[k]);
      return `<div class="form-group"><label for="${id}">${esc(label)}</label>` +
        (kind === 'input' ? `<input type="text" id="${id}" data-k="${k}" value="${v}">`
                          : `<textarea id="${id}" data-k="${k}" rows="${kind}">${v}</textarea>`) + '</div>';
    }).join('');
    const setOpen = (i) => {
      list.querySelectorAll('.so-imp-item').forEach(row => {
        const open = Number(row.dataset.i) === i && !row.classList.contains('so-open');
        const body = row.querySelector('.so-imp-body');
        const t = row.querySelector('.so-imp-toggle');
        row.classList.toggle('so-open', open);
        t.setAttribute('aria-expanded', String(open));
        // Only the open card has a form: twenty full forms would be a lot
        // of page for nothing. What was typed is already on the card.
        body.hidden = !open;
        body.innerHTML = open ? buildBody(good[Number(row.dataset.i)]) : '';
      });
      const row = list.querySelector('.so-imp-item.so-open');
      if (row) row.scrollIntoView({ block: 'nearest' });
    };
    list.innerHTML = good.map((it, i) =>
      `<div class="so-imp-item" data-i="${i}"><div class="so-imp-head">` +
      `<input type="checkbox" class="so-imp-inc" checked aria-label="Import ${esc(it.card.name || 'this character')}">` +
      `<button type="button" class="so-imp-toggle" aria-expanded="false">${head(it)}</button></div>` +
      '<div class="so-imp-body" hidden></div></div>').join('');
    list.addEventListener('click', (e) => {
      const t = e.target.closest('.so-imp-toggle');
      if (t) setOpen(Number(t.closest('.so-imp-item').dataset.i));
    });
    list.addEventListener('change', (e) => {
      if (!e.target.classList.contains('so-imp-inc')) return;
      const row = e.target.closest('.so-imp-item');
      good[Number(row.dataset.i)].include = e.target.checked;
      row.classList.toggle('so-off', !e.target.checked);
      edited = true;
      updateSave(); refreshHeads();
    });
    list.addEventListener('input', (e) => {
      const k = e.target.dataset && e.target.dataset.k;
      if (!k) return;
      const row = e.target.closest('.so-imp-item');
      const it = good[Number(row.dataset.i)];
      it.card[k] = e.target.value;
      if (k === 'altGreetings') it.card.altGreetingsEnabled = !!e.target.value.trim();
      edited = true;
      if (k === 'name') refreshHeads();
    });
    main.querySelector('[data-imp="cancel"]').addEventListener('click', () => {
      if (edited && !confirm('Close without importing? The changes you made here are lost.')) return;
      closeImportWindow();
    });
    saveBtn.addEventListener('click', () => {
      const chosen = good.filter(g => g.include).map(g => g.card);
      if (!chosen.length) return;
      saveBatch(chosen, bad.length, good.length - chosen.length);
      closeImportWindow();
    });
    updateSave();
    const first = list.querySelector('.so-imp-toggle');
    if (first) first.focus();
  }

  /** Add the cards to the cast in one save, with UNDO for the whole batch. */
  function saveBatch(batch, skippedFiles, leftOut) {
    const ids = [];
    for (const card of batch) {
      card.name = window._uniqueCardName(String(card.name || '').trim() || 'Imported Character');
      state.characterCards.push(card);
      ids.push(card.id);
    }
    saveState();
    refreshCast();
    const extra = [skippedFiles ? plural(skippedFiles, 'file') + ' skipped' : '', leftOut ? leftOut + ' left out' : ''].filter(Boolean).join(', ');
    const label = 'Imported ' + plural(ids.length, 'character') + (extra ? ' (' + extra + ')' : '');
    if (typeof undoable === 'function') {
      undoable({
        label,
        undo: () => {
          const gone = new Set(ids);
          if (gone.has(state.activeCardId)) {
            const rest = cards().filter(c => !gone.has(c.id));
            if (!rest.length) return;
            state.activeCardId = rest[0].id;
            try { applyCardCode(); } catch (e) { console.error(LOG, e); }
          }
          state.characterCards = cards().filter(c => !gone.has(c.id));
          saveState();
          refreshCast();
        },
      });
    } else if (typeof showModelSwitchToast === 'function') {
      showModelSwitchToast(label, 'ok');
    }
  }

  /* ==============================================================
     6b. FOLDERS FROM THE STOCK SIDEBAR
     A folder made in GobboNet's own sidebar belongs to no character, so
     this mod shows it under every character with a chat in it. "Split by
     character" gives each of those characters its own folder of the same
     name (a folder whose chats all have one owner is simply given to it,
     keeping its id). Nothing is deleted: what was there is recorded first
     (settings.sidebarOverhaul.stockBackup, which syncs) and "Restore stock
     folders" puts it back exactly, ids and all. The record can also be
     downloaded, and restored from the file, in DATA.
     A record: { id, name, collapsed, index, chats: [threadId], tagged,
                 created: [new folder ids] }
  ============================================================== */

  const isStock = (f) => f && !f.soOwner;

  function stockReport() {
    const cardIds = new Set(cards().map(c => c.id)), groupIds = new Set(groups().map(g => g.id));
    const out = [];
    (state.folders || []).forEach((f, index) => {
      if (!isStock(f)) return;
      const chats = (state.threads || []).filter(t => t.folderId === f.id);
      const owners = new Set(chats.map(t => ownerKeyOf(t, cardIds, groupIds)).filter(k => k.includes(':')));
      out.push({ f, index, chats, owners, shared: owners.size > 1 });
    });
    return out;
  }

  function stockNoteHtml() {
    if (cfg().stockNote === 'dismissed') return '';
    const n = stockReport().filter(r => r.shared).length;
    if (!n) return '';
    return `<div class="so-note" role="status">${n} folder${n === 1 ? '' : 's'} from the stock sidebar show${n === 1 ? 's' : ''} under several characters. ` +
      `<b>Split by character</b> gives each of them their own copy; nothing is deleted, and DATA can restore ${n === 1 ? 'it' : 'them'} as ${n === 1 ? 'it was' : 'they were'}.` +
      `<span class="so-note-btns"><button type="button" class="so-btn" data-act="stock-split">Split by character</button>` +
      `<button type="button" class="so-btn" data-act="stock-dismiss">Leave as is</button></span></div>`;
  }

  /** Split every stock folder that holds chats. Returns how many. */
  function splitStockFolders() {
    const cardIds = new Set(cards().map(c => c.id)), groupIds = new Set(groups().map(g => g.id));
    const records = [];
    for (const r of stockReport()) {
      if (!r.chats.length) continue;
      const f = r.f;
      const rec = { id: f.id, name: String(f.name || ''), collapsed: !!f.collapsed, index: r.index, chats: r.chats.map(t => t.id), tagged: false, created: [] };
      const byOwner = new Map();
      for (const t of r.chats) {
        const k = ownerKeyOf(t, cardIds, groupIds);
        if (!byOwner.has(k)) byOwner.set(k, []);
        byOwner.get(k).push(t);
      }
      const real = [...byOwner.keys()].filter(k => k.includes(':'));
      if (real.length === 1 && byOwner.size === 1) {
        f.soOwner = real[0];
        rec.tagged = true;
      } else {
        let at = state.folders.indexOf(f);
        for (const k of real) {
          const nf = { id: generateId(), name: f.name, collapsed: !!f.collapsed, soOwner: k, soFrom: f.id };
          state.folders.splice(++at, 0, nf);
          byOwner.get(k).forEach(t => { t.folderId = nf.id; });
          rec.created.push(nf.id);
        }
        // chats with no character (Unsorted, Deleted characters) are left unfiled
        (byOwner.get('unsorted') || []).concat(byOwner.get('deleted') || []).forEach(t => { t.folderId = null; });
        state.folders = state.folders.filter(x => x !== f);
      }
      records.push(rec);
    }
    if (!records.length) return 0;
    const c = cfg();
    const prev = (c.stockBackup && Array.isArray(c.stockBackup.folders)) ? c.stockBackup.folders : [];
    c.stockBackup = { at: Date.now(), folders: prev.concat(records) };
    persist(); draw(); renderDataSection();
    offerUndo('Split ' + records.length + ' stock folder' + (records.length === 1 ? '' : 's') + ' by character', () => {
      restoreStock(records);
      forgetRecords(records.map(x => x.id));
    });
    return records.length;
  }

  /** DATA's "Delete all stock folders" (Jacob, 2026-11-16), for someone with
   *  many of them. A bulk delete, so it asks first, then offers UNDO. Their
   *  chats are kept, just unfiled. Each folder is recorded in the backup
   *  first, as a split does, so Restore stock folders puts them back.
   *  Returns how many were deleted. */
  function deleteStockFolders() {
    const rep = stockReport();
    if (!rep.length) return 0;
    const n = rep.length;
    const chats = rep.reduce((sum, r) => sum + r.chats.length, 0);
    if (!confirm('Delete all ' + n + ' folder' + (n === 1 ? '' : 's') + ' from GobboNet\'s own sidebar?\n\n' +
      (chats ? 'The ' + chats + ' chat' + (chats === 1 ? '' : 's') + ' in ' + (n === 1 ? 'it' : 'them') + ' stay' + (chats === 1 ? 's' : '') + ', just not in a folder. ' : '') +
      'Restore stock folders, here in DATA, puts ' + (n === 1 ? 'it' : 'them') + ' back.')) return 0;
    const records = rep.map(r => ({ id: r.f.id, name: String(r.f.name || ''), collapsed: !!r.f.collapsed, index: r.index, chats: r.chats.map(t => t.id), tagged: false, created: [] }));
    const gone = new Set(records.map(r => r.id));
    for (const t of (state.threads || [])) if (t.folderId && gone.has(t.folderId)) t.folderId = null;
    state.folders = state.folders.filter(f => !gone.has(f.id));
    const c = cfg();
    const prev = (c.stockBackup && Array.isArray(c.stockBackup.folders)) ? c.stockBackup.folders.filter(r => !gone.has(r.id)) : [];
    c.stockBackup = { at: Date.now(), folders: prev.concat(records) };
    persist(); draw(); renderDataSection();
    offerUndo('Deleted ' + n + ' stock folder' + (n === 1 ? '' : 's'), () => {
      restoreStock(records);
      forgetRecords(records.map(x => x.id));
    });
    return n;
  }

  /** Put recorded stock folders back as they were. Chats the user has
   *  since filed somewhere else are left where they are. */
  function restoreStock(records) {
    let n = 0;
    for (const rec of records.slice().sort((a, b) => a.index - b.index)) {
      if (!rec || typeof rec.id !== 'string') continue;
      // The copies this record made, plus any copy of the same folder from a
      // later split (each copy is marked with the folder it came from).
      const created = new Set((rec.created || []).concat((state.folders || []).filter(f => f && f.soFrom === rec.id).map(f => f.id)));
      if (rec.tagged) {
        const f = (state.folders || []).find(x => x.id === rec.id);
        if (f) { delete f.soOwner; n++; }
        continue;
      }
      if (!(state.folders || []).some(x => x.id === rec.id)) {
        state.folders.splice(Math.min(Math.max(0, rec.index | 0), state.folders.length), 0, { id: rec.id, name: String(rec.name || 'Folder'), collapsed: !!rec.collapsed });
      }
      for (const tid of (rec.chats || [])) {
        const t = (state.threads || []).find(x => x.id === tid);
        if (t && (!t.folderId || created.has(t.folderId))) t.folderId = rec.id;
      }
      // the per-character copies go, unless something else was filed in them since
      state.folders = state.folders.filter(f => !(created.has(f.id) && !(state.threads || []).some(t => t.folderId === f.id)));
      n++;
    }
    persist(); draw(); renderDataSection();
    return n;
  }

  function forgetRecords(ids) {
    const c = cfg();
    if (!c.stockBackup || !Array.isArray(c.stockBackup.folders)) return;
    const gone = new Set(ids);
    c.stockBackup.folders = c.stockBackup.folders.filter(r => !gone.has(r.id));
    if (!c.stockBackup.folders.length) delete c.stockBackup;
    persist(); renderDataSection();
  }

  /** What "Download backup" saves: the split record if there is one, else a
   *  snapshot of the stock folders as they are now. */
  function backupRecords() {
    const c = cfg();
    if (c.stockBackup && Array.isArray(c.stockBackup.folders) && c.stockBackup.folders.length) return c.stockBackup.folders;
    return stockReport().map(r => ({ id: r.f.id, name: String(r.f.name || ''), collapsed: !!r.f.collapsed, index: r.index, chats: r.chats.map(t => t.id), tagged: false, created: [] }));
  }

  function downloadStockBackup() {
    const recs = backupRecords();
    if (!recs.length || typeof downloadJSON !== 'function') return;
    downloadJSON({ gobbonet_mod: 'sidebar-overhaul', kind: 'stock-folders', version: 1, exported: Date.now(), folders: recs },
      'gobbonet-stock-folders-' + new Date().toISOString().slice(0, 10) + '.json');
  }

  /** Read a downloaded backup back in. Everything in it is checked: ids and
   *  names must be strings, lists must be lists of strings. */
  function restoreFromFile(file, statusEl) {
    const say = (msg) => { if (statusEl) statusEl.textContent = msg; };
    if (!file) return;
    file.text().then(text => {
      let data;
      try { data = JSON.parse(text); } catch (e) { say('That file is not JSON.'); return; }
      if (!data || data.kind !== 'stock-folders' || !Array.isArray(data.folders)) { say('That is not a stock folders backup from Sidebar Overhaul.'); return; }
      const strList = (a) => Array.isArray(a) ? a.filter(x => typeof x === 'string').slice(0, 100000) : [];
      const recs = data.folders.filter(r => r && typeof r.id === 'string' && r.id).map(r => ({
        id: r.id.slice(0, 64), name: String(r.name == null ? '' : r.name).slice(0, 200), collapsed: !!r.collapsed,
        index: Number(r.index) || 0, chats: strList(r.chats), tagged: r.tagged === true, created: strList(r.created) }));
      const n = restoreStock(recs);
      forgetRecords(recs.map(r => r.id));
      say(n ? 'Restored ' + n + ' folder' + (n === 1 ? '' : 's') + ' from the file.' : 'Nothing in that file needed restoring.');
    }).catch(() => say('Could not read that file.'));
  }

  /* The DATA window gets a section, under IMPORT. */
  let dataSection = null;
  function installDataSection() {
    const modal = document.getElementById('data-modal');
    if (!modal || dataSection) return;
    const sections = [...modal.querySelectorAll('.data-section')];
    const imp = sections.find(sec => /IMPORT/.test((sec.querySelector('.data-section-header') || {}).textContent || ''));
    dataSection = document.createElement('div');
    dataSection.className = 'data-section so-data-section';
    dataSection.id = 'so-data-stock';
    dataSection.innerHTML = '<div class="data-section-header">&#128193; SIDEBAR OVERHAUL: STOCK FOLDERS</div><div class="data-section-body"></div>';
    if (imp) imp.insertAdjacentElement('afterend', dataSection);
    else (sections[sections.length - 1] || modal.querySelector('.modal')).insertAdjacentElement('afterend', dataSection);
    dataSection.addEventListener('click', (e) => {
      const b = e.target.closest('[data-stock]');
      if (!b || b.disabled) return;
      if (b.dataset.stock === 'split') splitStockFolders();
      else if (b.dataset.stock === 'download') downloadStockBackup();
      else if (b.dataset.stock === 'delete') {
        const n = deleteStockFolders();
        const st = dataSection.querySelector('.so-data-status');
        if (n && st) st.textContent = 'Deleted ' + n + ' folder' + (n === 1 ? '' : 's') + '. Their chats are kept.';
      }
      else if (b.dataset.stock === 'restore') {
        const c = cfg();
        const recs = (c.stockBackup && c.stockBackup.folders) || [];
        const n = restoreStock(recs);
        forgetRecords(recs.map(r => r.id));
        const st = dataSection.querySelector('.so-data-status');
        if (st) st.textContent = 'Restored ' + n + ' folder' + (n === 1 ? '' : 's') + '.';
      }
    });
    dataSection.addEventListener('change', (e) => {
      if (e.target.matches('input[type=file][data-stock-file]')) {
        restoreFromFile(e.target.files && e.target.files[0], dataSection.querySelector('.so-data-status'));
        e.target.value = '';
      }
    });
    renderDataSection();
  }

  function renderDataSection() {
    if (!dataSection) return;
    const body = dataSection.querySelector('.data-section-body');
    const rep = stockReport();
    const withChats = rep.filter(r => r.chats.length).length;
    const shared = rep.filter(r => r.shared).length;
    const c = cfg();
    const bk = c.stockBackup && Array.isArray(c.stockBackup.folders) ? c.stockBackup : null;
    const status = body.querySelector('.so-data-status');
    const keep = status ? status.textContent : '';
    body.innerHTML =
      `<div class="form-hint" style="margin-bottom:10px;">` +
      (rep.length
        ? `${rep.length} folder${rep.length === 1 ? '' : 's'} from GobboNet's own sidebar${shared ? `, ${shared} of them shown under several characters` : ''}. ` +
          `<b>Split by character</b> gives each character its own copy. Nothing is deleted, and a backup is kept. ` +
          `<b>Delete all</b> removes ${rep.length === 1 ? 'it and keeps its' : 'them and keeps their'} chats; the backup records ${rep.length === 1 ? 'it' : 'them'} too.`
        : `No folders from GobboNet's own sidebar.`) +
      (bk ? ` Backup from ${esc(new Date(bk.at).toLocaleString())}: ${bk.folders.length} folder${bk.folders.length === 1 ? '' : 's'}. <b>Restore</b> puts ${bk.folders.length === 1 ? 'it' : 'them'} back as before; do that before switching the mod off if you want your old folders in the stock sidebar.` : '') +
      `</div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">` +
      `<button class="btn btn-sm" type="button" data-stock="split"${withChats ? '' : ' disabled'} title="Give each character its own copy of each stock folder">Split by character</button>` +
      `<button class="btn btn-sm" type="button" data-stock="download"${(bk || rep.length) ? '' : ' disabled'} title="Save the backup as a file (or, before splitting, the stock folders as they are)">Download backup</button>` +
      `<button class="btn btn-sm" type="button" data-stock="restore"${bk ? '' : ' disabled'} title="Put the stock folders back as they were before splitting or deleting">Restore stock folders</button>` +
      `<label class="avatar-file-btn" style="margin:0;" title="Restore from a downloaded backup">Restore from file&hellip;<input type="file" accept=".json,application/json" data-stock-file hidden></label>` +
      `<button class="btn btn-sm btn-danger" type="button" data-stock="delete"${rep.length ? '' : ' disabled'} title="Delete every folder from GobboNet's own sidebar. Their chats are kept, and Restore stock folders puts the folders back.">Delete all stock folders</button>` +
      `</div><div class="form-hint so-data-status" role="status" style="margin-top:8px;min-height:1.2em;">${esc(keep)}</div>`;
  }

  /* ==============================================================
     6c. GOBBO GLAMOUR'S SAMPLE CHAT (0.12.0)
     Gobbo Glamour (a theme editor mod) has a SAMPLE CHAT button that
     makes six sample chats with core's createThread(). That files each
     under the ACTIVE character, puts that character's greeting in it and
     can switch to its linked model, so here they would land among a real
     character's chats. Just before Glamour's button runs (capture phase),
     a "Theme Sample" character is made active instead, so the chats are
     born under it. REMOVE SAMPLE takes the character away again, unless
     someone has since given it chats of its own.
     Glamour marks what it makes with sample: 'theme-sample'. Nothing here
     runs unless that button is pressed.
  ============================================================== */

  const GLAMOUR_SAMPLE = 'theme-sample';
  const GLAMOUR_BUTTONS = '#theme-editor-rail [data-act="sample-add"], #theme-editor-rail [data-act="sample-remove"]';
  let sampleReturnTo = null;   // the character that was active before the sample

  const glamourSampleChats = () => (state.threads || []).filter(t => t && t.sample === GLAMOUR_SAMPLE);
  const sampleCard = () => cards().find(c => c && c.soThemeSample === true) || null;

  function makeSampleCard() {
    // core's own defaults, so the card is as complete as one made in CHARS
    let base = {};
    try { if (typeof DEFAULT_CARD !== 'undefined' && DEFAULT_CARD) base = JSON.parse(JSON.stringify(DEFAULT_CARD)); } catch (e) {}
    return Object.assign(base, {
      id: generateId(),
      name: 'Theme Sample',
      avatar: '',
      writingStyle: "Holds Gobbo Glamour's sample chats, so they stay out of your own characters' chats. REMOVE SAMPLE in Glamour takes it away again.",
      personality: '',
      greeting: '', altGreetingsEnabled: false, altGreetings: '',
      startingLore: '', memoryFiles: [],
      customCode: '', customCodeEnabled: false, toolsEnabled: false,
      preferredModel: '',
      soThemeSample: true,
    });
  }

  function onGlamourSampleClick(e) {
    if (!alive) return;
    const btn = e.target && e.target.closest && e.target.closest(GLAMOUR_BUTTONS);
    if (!btn) return;
    try {
      if (btn.dataset.act === 'sample-add') beforeGlamourSample();
      else setTimeout(() => { try { afterGlamourRemove(); } catch (err) { console.error(LOG, err); } }, 0);
    } catch (err) { console.error(LOG, err); }
  }

  /** Before Glamour's own handler: make the sample character the active one. */
  function beforeGlamourSample() {
    if (glamourSampleChats().length) return;          // Glamour will say it is already there
    if (typeof generateId !== 'function') return;
    const prev = state.activeCardId;
    let card = sampleCard(), made = false;
    if (!card) { card = makeSampleCard(); state.characterCards.push(card); made = true; }
    if (prev !== card.id) sampleReturnTo = prev;
    setActiveCardQuietly(card.id);
    // Glamour's handler runs straight after this one; tidy up once it has.
    setTimeout(() => { try { afterGlamourSample(card, made, prev); } catch (err) { console.error(LOG, err); } }, 0);
  }

  function afterGlamourSample(card, made, prev) {
    const mine = glamourSampleChats().filter(t => t.cardId === card.id);
    if (!mine.length) {
      // Glamour made nothing (it refused, or failed): put things back.
      if (made && !(state.threads || []).some(t => t && t.cardId === card.id)) {
        state.characterCards = cards().filter(c => c.id !== card.id);
      }
      if (state.activeCardId === card.id || !cardById(state.activeCardId)) setActiveCardQuietly(cardById(prev) ? prev : (cards()[0] && cards()[0].id));
      sampleReturnTo = null;
      persist(); refreshCast();
      return;
    }
    // Its folder belongs to the sample character, so DATA's stock-folder
    // tools (split, backup, delete all) leave it alone.
    const key = 'card:' + card.id;
    for (const f of state.folders || []) {
      if (!f || f.sample !== GLAMOUR_SAMPLE || f.soOwner) continue;
      if ((state.threads || []).every(t => t.folderId !== f.id || t.cardId === card.id)) f.soOwner = key;
    }
    persist();
    refreshCast();
    revealActive();
  }

  /** After Glamour's REMOVE SAMPLE: the sample character goes too, if
   *  nothing else is using it. */
  function afterGlamourRemove() {
    const card = sampleCard();
    if (!card) return;
    if ((state.threads || []).some(t => t && t.cardId === card.id)) return;   // it has chats of its own now
    if (groups().some(g => Array.isArray(g.members) && g.members.some(m => m && m.cardId === card.id))) return;
    if (cards().length <= 1) return;                                           // core never leaves the cast empty
    const wasActive = state.activeCardId === card.id;
    state.characterCards = cards().filter(c => c.id !== card.id);
    if (wasActive) {
      const back = cardById(sampleReturnTo) ? sampleReturnTo : cards()[0].id;
      setActiveCardQuietly(back);
    }
    sampleReturnTo = null;
    persist();
    refreshCast();
  }

  /* ==============================================================
     7. HOOKS INTO CORE
  ============================================================== */

  const originals = {};
  function wrap(name, make) {
    const cur = window[name];
    if (typeof cur !== 'function') { console.warn(LOG, 'core has no', name); return; }
    originals[name] = cur;
    const fn = make(cur);
    fn.__sidebarOverhaul = true;
    window[name] = fn;
  }

  /** Open the pane, owner and folders that hold the current chat; scroll to it. */
  function revealActive() {
    const t = (typeof getActiveThread === 'function') ? getActiveThread() : null;
    if (!t) return;
    const key = ownerKeyOf(t, new Set(cards().map(c => c.id)), new Set(groups().map(g => g.id)));
    const pane = key.startsWith('group:') ? 'group' : 'char';
    ui.panes[pane].open = true;
    ui.owners[key] = true;
    const [kind, oid] = key.split(':');
    if (oid) {
      const sf = sectionFolderOf(kind === 'group' ? 'group' : 'char', oid);
      if (sf) ui.closedSF[sf] = false;
    }
    if (t.folderId) reveal.folders.add(t.folderId);
    saveUi();
    draw();
    requestAnimationFrame(() => {
      const row = root && root.querySelector(`.so-chat[data-thread-id="${CSS.escape(t.id)}"]`);
      if (row && row.scrollIntoView) { try { row.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
    });
  }

  /* ==============================================================
     8. THE COMPACT FOOTER (decision 6)
     Core's six buttons stay where they are, in their own rows, so the tour
     targets, ids and onclick handlers are untouched: the rows are flattened
     with CSS into one row that scrolls sideways. ⋯ opens the full grid;
     a click anywhere else (or on one of the buttons) folds it back.
  ============================================================== */

  let footerMore = null;
  function onDocClickForFooter(e) {
    const footer = document.querySelector('#sidebar .sidebar-footer');
    if (!footer || !footer.classList.contains('so-footer-open')) return;
    if (footerMore && footerMore.contains(e.target)) return;
    // Gobbo Glamour: its rail, and its PICK ON SCREEN clicks, leave the grid open to be styled.
    if (glamourPicking() || (e.target && e.target.closest && e.target.closest('#theme-editor-rail'))) return;
    footer.classList.add('so-compact');
    footer.classList.remove('so-footer-open');
    footerMore.setAttribute('aria-expanded', 'false');
  }
  function compactFooter() {
    const footer = document.querySelector('#sidebar .sidebar-footer');
    if (!footer || footerMore) return;
    footerMore = document.createElement('button');
    footerMore.type = 'button';
    footerMore.className = 'btn so-footer-more';
    footerMore.innerHTML = '&#8943;';
    footerMore.title = 'Show all the buttons';
    footerMore.setAttribute('aria-label', 'Show all the buttons');
    footerMore.setAttribute('aria-expanded', 'false');
    footerMore.addEventListener('click', (e) => {
      e.stopPropagation();
      const opening = !footer.classList.contains('so-footer-open');
      footer.classList.toggle('so-footer-open', opening);
      footer.classList.toggle('so-compact', !opening);
      footerMore.setAttribute('aria-expanded', String(opening));
    });
    footer.appendChild(footerMore);
    footer.classList.add('so-compact');
    footer.addEventListener('wheel', onFooterWheel, { passive: false });
    // Capture phase: core's buttons may stop propagation.
    document.addEventListener('click', onDocClickForFooter, true);
  }
  /** A mouse wheel scrolls the one-row footer sideways. */
  function onFooterWheel(e) {
    const footer = e.currentTarget;
    if (!footer.classList.contains('so-compact') || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    if (footer.scrollWidth <= footer.clientWidth) return;
    footer.scrollLeft += e.deltaY;
    e.preventDefault();
  }
  function restoreFooter() {
    document.removeEventListener('click', onDocClickForFooter, true);
    const footer = document.querySelector('#sidebar .sidebar-footer');
    if (footer) { footer.classList.remove('so-compact', 'so-footer-open'); footer.removeEventListener('wheel', onFooterWheel); }
    if (footerMore) footerMore.remove();
    footerMore = null;
  }

  /* ==============================================================
     9. SETTINGS IN CONFIG (0.9.0)
     A box at the end of CONFIG > Characters & Chat. It is a .form-group
     directly in a .cfg-section, so CONFIG's search finds it like core's
     own. Filled when CONFIG opens, kept by CONFIG's SAVE, like core's.
     Which sections show and the move question are synced (settings);
     tiles, chat buttons and the footer are this device's (localStorage).
  ============================================================== */

  let lookFooter = null;
  /** Put the look choices on the page. Cheap: draw() calls it every time. */
  function applyLook() {
    const c = cfg();
    if (root) {
      root.classList.toggle('so-tiles-compact', ui.tiles === 'compact');
      root.classList.toggle('so-acts-open', ui.chatActs === 'open');
      root.classList.toggle('so-strips-thin', ui.strips === 'thin' || !!(SIDEWAYS_PHONE && SIDEWAYS_PHONE.matches));
    }
    const sb = document.getElementById('sidebar');
    if (sb) {
      sb.classList.toggle('so-stock-footer', ui.footer === 'grid');
      // A hidden section's things are still reachable: SCHED for scheduled
      // tasks, CHARS (which holds groups and personas) for the other two.
      sb.classList.toggle('so-show-sched', !!c.hide.sched);
      sb.classList.toggle('so-show-chars', !!(c.hide.group || c.hide.persona));
    }
    if (lookFooter !== ui.footer) {
      lookFooter = ui.footer;
      if (ui.footer === 'grid') restoreFooter(); else compactFooter();
    }
  }

  let cfgBox = null;
  function installConfigBox() {
    const sec = document.querySelector('#settings-modal .cfg-section[data-cfg-section="chat"]');
    if (!sec || cfgBox) return;
    cfgBox = document.createElement('div');
    cfgBox.className = 'form-group so-cfg';
    cfgBox.id = 'so-cfg';
    const row = (id, text) => `<label class="code-enable-row"><input type="checkbox" id="${id}"> <span>${text}</span></label>`;
    cfgBox.innerHTML =
      `<label>&#9776; Sidebar Overhaul</label>` +
      `<div class="form-hint" style="margin-top:2px;margin-bottom:10px;">How the Sidebar Overhaul mod lays out the sidebar.` +
      `<button type="button" class="tip-btn" aria-label="More about the Sidebar Overhaul settings" aria-describedby="tip-so-cfg" aria-expanded="false">?</button></div>` +
      `<div class="tip-body" id="tip-so-cfg" hidden>Which sections show, and asking before a chat moves, follow you to every device. ` +
      `Compact tiles, chat buttons, the footer and thin section headers are for this device only, so a phone and a PC can differ. ` +
      `A phone held sideways always gets thin section headers. ` +
      `A hidden section's things are still there: the SCHED button comes back for scheduled tasks, and CHARS for groups and personas. ` +
      `GROUPS still shows while the chat you are in is a group chat.</div>` +
      `<div class="so-cfg-sub">Sections</div>` +
      `<div class="so-cfg-row">` + row('so-cfg-show-group', 'GROUPS') + row('so-cfg-show-sched', 'SCHEDULED') + row('so-cfg-show-persona', 'PERSONAS') + `</div>` +
      `<div class="so-cfg-sub">Behaviour</div>` +
      row('so-cfg-confirm', 'Ask before moving a chat to another character or group') +
      `<div class="so-cfg-sub">On this device</div>` +
      row('so-cfg-compact', 'Compact tiles (no writing-style preview)') +
      row('so-cfg-acts', 'Chat buttons on the open chat only') +
      row('so-cfg-footer', 'One-row footer') +
      row('so-cfg-strips', 'Thin section headers (always on for a phone held sideways)');
    sec.appendChild(cfgBox);
    fillConfigBox();
  }
  function fillConfigBox() {
    if (!cfgBox) return;
    const c = cfg();
    const set = (id, v) => { const el = cfgBox.querySelector('#' + id); if (el) el.checked = !!v; };
    set('so-cfg-show-group', !c.hide.group);
    set('so-cfg-show-sched', !c.hide.sched);
    set('so-cfg-show-persona', !c.hide.persona);
    set('so-cfg-confirm', c.confirmMoves !== false);
    set('so-cfg-compact', ui.tiles === 'compact');
    set('so-cfg-acts', ui.chatActs === 'open');
    set('so-cfg-footer', ui.footer !== 'grid');
    set('so-cfg-strips', ui.strips === 'thin');
  }
  /** Read the box into settings and this device's choices. Called before
   *  core's saveSettings(), which then saves state with them in it. */
  function readConfigBox() {
    if (!cfgBox) return;
    const c = cfg();
    const on = (id) => { const el = cfgBox.querySelector('#' + id); return !!(el && el.checked); };
    c.hide = { group: !on('so-cfg-show-group'), sched: !on('so-cfg-show-sched'), persona: !on('so-cfg-show-persona') };
    c.confirmMoves = on('so-cfg-confirm');
    ui.tiles = on('so-cfg-compact') ? 'compact' : 'tall';
    ui.chatActs = on('so-cfg-acts') ? 'open' : 'all';
    ui.footer = on('so-cfg-footer') ? 'row' : 'grid';
    ui.strips = on('so-cfg-strips') ? 'thin' : 'tall';
    saveUi();
  }

  function install() {
    if (!ensureRoot()) return false;
    try { if (SIDEWAYS_PHONE) SIDEWAYS_PHONE.addEventListener('change', onSideways); } catch (e) {}
    wrap('renderSidebar', () => function () { draw(); });
    wrap('switchThread', (orig) => function (id) {
      try {
        const t = (state.threads || []).find(x => x.id === id);
        if (t) {
          const inGroup = t.groupId && groupByIdSafe(t.groupId);
          if (!inGroup) setActiveCardQuietly(t.cardId);
          const pid = personaForThread(t);
          if (pid && pid !== state.activePersonaId) state.activePersonaId = pid;
        }
      } catch (e) { console.error(LOG, e); }
      return orig.apply(this, arguments);
    });
    wrap('toggleSidebar', (orig) => function () {
      const r = orig.apply(this, arguments);
      if (state.sidebarOpen) revealActive();
      return r;
    });
    for (const name of EDITOR_EXITS) {
      wrap(name, (orig) => function () {
        if (name === 'saveCard') { saveCardRan = true; try { releaseHeldForSave(); } catch (e) { console.error(LOG, e); } }
        const r = orig.apply(this, arguments);
        try {
          // A held single import leaves its editor without SAVE: dropped (5c).
          settleHeldImport();
        } catch (e) { console.error(LOG, e); }
        try { afterEditorExit(); } catch (e) { console.error(LOG, e); }
        return r;
      });
    }
    wrap('openCharacters', (orig) => function () { directEdit = false; return orig.apply(this, arguments); });
    // A single import is kept only by SAVE (5c). Both import buttons end in
    // core's importCharacterCard, which saves the card and opens its editor.
    wrap('importCharacterCard', (orig) => async function () {
      const before = new Set(cards().map(c => c.id));
      importingIds = before;
      try { return await orig.apply(this, arguments); }
      finally {
        importingIds = null;
        try {
          const added = cards().find(c => c && !before.has(c.id));
          if (added) holdImport(added);
        } catch (e) { console.error(LOG, e); }
      }
    });
    // Every save and every sync reads the cast through buildStateMeta.
    wrap('buildStateMeta', (orig) => function () { return withoutHeld(orig.apply(this, arguments)); });
    // Opening another character's editor leaves an unsaved import behind.
    wrap('editCard', (orig) => function () {
      const r = orig.apply(this, arguments);
      try { settleHeldImport(); } catch (e) { console.error(LOG, e); }
      return r;
    });
    for (const name of ['saveSched', 'cancelSchedEdit', 'deleteSched', 'copySched']) {
      wrap(name, (orig) => function () { const r = orig.apply(this, arguments); try { afterSchedExit(); } catch (e) { console.error(LOG, e); } return r; });
    }
    wrap('openScheduler', (orig) => function () { directSched = false; return orig.apply(this, arguments); });
    wrap('closeScheduler', (orig) => function () { directSched = false; return orig.apply(this, arguments); });
    wrap('renderLandingPage', (orig) => function () { return trimLanding(orig.apply(this, arguments)); });
    linkTitle();
    decorateEditors();
    installDataSection();
    installConfigBox();
    wrap('openSettings', (orig) => function () { const r = orig.apply(this, arguments); try { fillConfigBox(); } catch (e) { console.error(LOG, e); } return r; });
    wrap('saveSettings', (orig) => function () {
      try { readConfigBox(); } catch (e) { console.error(LOG, e); }
      const r = orig.apply(this, arguments);
      try { draw(); } catch (e) { console.error(LOG, e); }
      return r;
    });
    wrap('openDataManager', (orig) => function () { const r = orig.apply(this, arguments); try { renderDataSection(); } catch (e) { console.error(LOG, e); } return r; });
    wrap('closeCharacters', (orig) => function () { directEdit = false; const r = orig.apply(this, arguments); draw(); return r; });
    // A persona picked anywhere else (the CHARS window, a mod) shows here too.
    wrap('activatePersona', (orig) => function () { const r = orig.apply(this, arguments); draw(); return r; });
    wrap('renderPersonaGrid', (orig) => function () { const r = orig.apply(this, arguments); draw(); return r; });
    draw();   // applyLook() sets up the footer
    try { sweepLeftoverImports(); } catch (e) { console.error(LOG, e); }
    document.addEventListener('click', onSaveClickCapture, true);
    document.addEventListener('click', onGlamourSampleClick, true);
    try { if (!state.activeThreadId && typeof renderMessages === 'function') renderMessages(); } catch (e) {}
    if (state.sidebarOpen) revealActive();
    return true;
  }

  function uninstall() {
    try { if (dnd.active) endDrag(false); clearPending(); stopListening(); } catch (e) {}
    try {
      closeImportWindow();
      document.removeEventListener('click', onSaveClickCapture, true);
      document.removeEventListener('click', onGlamourSampleClick, true);
      // Without the hook a held card would be saved by the next save.
      if (held) { const id = held.card.id; held = null; state.characterCards = cards().filter(c => c.id !== id); }
    } catch (e) {}
    alive = false;
    for (const [name, orig] of Object.entries(originals)) {
      if (window[name] && window[name].__sidebarOverhaul) window[name] = orig;
    }
    if (root) root.remove();
    restoreFooter();
    unlinkTitle();
    undecorateEditors();
    if (dataSection) { dataSection.remove(); dataSection = null; }
    if (cfgBox) { cfgBox.remove(); cfgBox = null; }
    try { if (SIDEWAYS_PHONE) SIDEWAYS_PHONE.removeEventListener('change', onSideways); } catch (e) {}
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('so-on', 'so-stock-footer', 'so-show-sched', 'so-show-chars');
    try { if (typeof renderSidebar === 'function') renderSidebar(); } catch (e) {}
    try { if (typeof renderMessages === 'function') renderMessages(); } catch (e) {}
  }

  window.SidebarOverhaul = {
    version: VERSION, uninstall, redraw: draw, revealActive, homeNew,
    _pure: { ownerKeyOf, groupChats, orderItems, snippet, splitPinned, personaLastUsed, shortNum, placeWithin },
    _stock: { splitStockFolders, deleteStockFolders, restoreStock, backupRecords },
  };

  // Mods may load before or after the first render. Wait for core's state
  // and sidebar, then draw; draw again once boot finishes.
  // Built on GobboNet 1.8.0: native groups, the scheduler, core's chat
  // ordering. On anything older, stay out of the way.
  function coreIsNewEnough() {
    const need = ['normalizeGroup', 'groupMembers', 'startGroupChat', 'placeThreadBeside', 'threadActivityAt', 'createSched', 'editSchedItem', 'getThreadLore'];
    const missing = need.filter(n => typeof window[n] !== 'function');
    if (missing.length) console.warn(LOG, 'needs GobboNet 1.8.0 or newer; not starting (missing: ' + missing.join(', ') + ')');
    return !missing.length;
  }

  (function start(tries) {
    const ready = typeof state !== 'undefined' && state && Array.isArray(state.threads) && document.getElementById('thread-list');
    if (ready) {
      if (!coreIsNewEnough()) { alive = false; return; }
      if (install() && window.GobboNet && window.GobboNet.ready) {
        window.GobboNet.ready.then(() => { if (alive) { draw(); if (state.sidebarOpen) revealActive(); } }).catch(() => {});
      }
      return;
    }
    if (tries > 200) { console.warn(LOG, 'core never became ready'); return; }
    setTimeout(() => start(tries + 1), 50);
  })(0);
})();
