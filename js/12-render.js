/* @gobbonet-split js/12-render.js
   Moved verbatim from chat.html lines 8066-8534.
   render entry, folders/tags/pins, sidebar, drag and drop
   Load order is a contract -- see REFACTOR-PLAN.md before reordering.
   @end-split-header */
/* ================================================================
   RENDERING
================================================================ */
function render() {
  renderSidebar();
  renderMessages();
  updateSidebarVisibility();
  updateInputState();
  updateContextInfo();
  updateCastMismatch();
  updatePrivacyBadge();
  updateLoreChip();
}

function updatePrivacyBadge() {
  const badge = document.getElementById('privacy-badge');
  if (!badge) return;
  badge.style.display = '';
  badge.title = 'llama.cpp — fully offline, zero telemetry';
}

/* ================================================================
   FOLDER / TAG / PIN HELPERS
================================================================ */
const TAG_PALETTE = ['#00ff73','#00b8ff','#d900ff','#ff4d6d','#fbbf24','#a78bfa','#34d399','#f97316'];
function getTagColor(name) {
  let h = 5381;
  for (let i = 0; i < name.length; i++) h = ((h << 5) + h) ^ name.charCodeAt(i);
  return TAG_PALETTE[Math.abs(h) % TAG_PALETTE.length];
}

/* ── Floating popover ──────────────────────────────────────────── */
let _popover = null;
function openPopover(anchorEl, html) {
  closePopover();
  const rect = anchorEl.getBoundingClientRect();
  const d = document.createElement('div');
  d.className = 'sidebar-popover';
  d.innerHTML = html;
  d.style.top  = (rect.bottom + 4) + 'px';
  d.style.left = rect.left + 'px';
  document.body.appendChild(d);
  _popover = d;
  requestAnimationFrame(() => {
    const pr = d.getBoundingClientRect();
    if (pr.right > window.innerWidth - 8)
      d.style.left = Math.max(8, window.innerWidth - pr.width - 8) + 'px';
    if (pr.bottom > window.innerHeight - 8)
      d.style.top  = Math.max(8, rect.top - pr.height - 4) + 'px';
  });
}
function closePopover() {
  if (_popover) { _popover.remove(); _popover = null; }
}

/* ── Folder management ─────────────────────────────────────────── */
function createFolder(name) {
  const folder = { id: generateId(), name: (name || 'New Folder').trim(), collapsed: false };
  state.folders.push(folder);
  saveState(); renderSidebar();
  return folder;
}

function deleteFolder(id, event) {
  if (event) event.stopPropagation();
  const at = state.folders.findIndex(f => f.id === id);
  if (at < 0) return;
  const folder = state.folders[at];
  const members = state.threads.filter(t => t.folderId === id).map(t => t.id);
  for (const t of state.threads) { if (t.folderId === id) t.folderId = null; }
  state.folders = state.folders.filter(f => f.id !== id);
  saveState(); renderSidebar();
  undoable({
    label: 'Deleted folder "' + String(folder.name || 'Folder').slice(0, 40) + '"',
    undo: () => {
      if (!state.folders.some(f => f.id === id)) state.folders.splice(Math.min(at, state.folders.length), 0, folder);
      // Only the chats it held, and only if nobody filed them elsewhere since.
      for (const t of state.threads) if (members.includes(t.id) && !t.folderId) t.folderId = id;
      renderSidebar();
    },
  });
}

function toggleFolderCollapse(id) {
  const f = state.folders.find(f => f.id === id);
  if (f) f.collapsed = !f.collapsed;
  saveState(); renderSidebar();
}

function startFolderRename(id, event) {
  event.stopPropagation(); closePopover();
  const el = document.querySelector(`[data-folder-id=${CSS.escape(id)}] .folder-name-text`);
  const folder = state.folders.find(f => f.id === id);
  if (!el || !folder) return;
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'rename-input';
  input.value = folder.name;
  input.addEventListener('blur', () => finishFolderRename(id, input.value));
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') input.blur();
    if (e.key === 'Escape') { input.value = folder.name; input.blur(); }
    e.stopPropagation();
  });
  el.replaceWith(input);
  input.focus(); input.select();
}

function finishFolderRename(id, newName) {
  const folder = state.folders.find(f => f.id === id);
  if (folder && newName.trim()) folder.name = newName.trim();
  saveState(); renderSidebar();
}

function startNewFolder() {
  const list = document.getElementById('thread-list');
  const existing = list.querySelector('.new-folder-input');
  if (existing) { existing.focus(); return; }
  const wrap = document.createElement('div');
  wrap.className = 'new-folder-input-wrap';
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'rename-input new-folder-input';
  input.placeholder = 'Folder name...';
  wrap.appendChild(input);
  const btn = list.querySelector('.new-folder-btn');
  if (btn) list.insertBefore(wrap, btn);
  else list.appendChild(wrap);
  input.focus();
  input.addEventListener('blur', () => {
    const name = input.value.trim();
    if (name) createFolder(name); else renderSidebar();
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') input.blur();
    if (e.key === 'Escape') { input.value = ''; input.blur(); }
    e.stopPropagation();
  });
}

/* ── Pin ───────────────────────────────────────────────────────── */
function togglePin(threadId, event) {
  event.stopPropagation(); closePopover();
  const t = state.threads.find(t => t.id === threadId);
  if (t) { t.pinned = !t.pinned; saveState(); renderSidebar(); }
}

/* ── Move to folder ────────────────────────────────────────────── */
function openFolderPicker(threadId, event) {
  event.stopPropagation();
  const t = state.threads.find(t => t.id === threadId);
  if (!t) return;
  const mkItem = (id, name, active) =>
    `<button class="pop-item${active?' pop-item-active':''}" onclick="moveThread('${escapeJsAttr(threadId)}','${escapeJsAttr(id)}')">&#128193; ${escapeHtml(name)}</button>`;
  // Same rule as renderSidebar: a folderId with no folder here is "No folder".
  const inFolder = !!t.folderId && state.folders.some(f => f.id === t.folderId);
  let items = mkItem('__none__', 'No folder', !inFolder);
  if (state.folders.length === 0)
    items += `<div class="pop-hint">No folders yet — click + FOLDER</div>`;
  else
    items += state.folders.map(f => mkItem(f.id, f.name, t.folderId === f.id)).join('');
  openPopover(event.currentTarget, `<div class="pop-list">${items}</div>`);
}

function moveThread(threadId, folderId) {
  const t = state.threads.find(t => t.id === threadId);
  if (!t) return;
  t.folderId = folderId === '__none__' ? null : folderId;
  saveState(); closePopover(); renderSidebar();
}

/* ── Tags ──────────────────────────────────────────────────────── */
function openTagEditor(threadId, event) {
  event.stopPropagation();
  const t = state.threads.find(t => t.id === threadId);
  if (!t) return;
  if (!t.tags) t.tags = [];
  const allTags = [...new Set(state.threads.flatMap(th => th.tags || []))];
  const suggestions = allTags.filter(tag => !t.tags.includes(tag));

  const currentHtml = t.tags.length > 0
    ? t.tags.map(tag =>
        `<span class="tag-pill pop-tag" style="--tc:${getTagColor(tag)}" onclick="removeTag('${escapeJsAttr(threadId)}','${escapeJsAttr(tag)}')">${escapeHtml(tag)} <span class="tag-x">×</span></span>`
      ).join('')
    : `<span class="pop-empty">none yet</span>`;

  const suggestHtml = suggestions.length > 0
    ? `<div class="pop-label">SUGGESTIONS</div><div class="pop-tags-row">${
        suggestions.map(tag =>
          `<span class="tag-pill pop-tag-sug" style="--tc:${getTagColor(tag)}" onclick="addTag('${escapeJsAttr(threadId)}','${escapeJsAttr(tag)}')">${escapeHtml(tag)}</span>`
        ).join('')
      }</div>`
    : '';

  openPopover(event.currentTarget, `
    <div class="pop-tag-editor">
      <div class="pop-label">TAGS &mdash; click to remove</div>
      <div class="pop-tags-row" id="pop-cur-tags">${currentHtml}</div>
      ${suggestHtml}
      <div class="pop-add-row">
        <input class="pop-tag-input" id="pop-tag-input" placeholder="new tag..." maxlength="24"
               onkeydown="handleTagKey('${escapeJsAttr(threadId)}',event)" autocomplete="off">
        <button class="pop-add-btn" aria-label="Add" onclick="addTagFromInput('${escapeJsAttr(threadId)}')">+</button>
      </div>
      <div class="pop-hint">Enter to add &nbsp;&middot;&nbsp; type #tag in search to filter</div>
    </div>`);
  document.getElementById('pop-tag-input')?.focus();
}

function handleTagKey(threadId, event) {
  if (event.key === 'Enter') addTagFromInput(threadId);
  if (event.key === 'Escape') closePopover();
  event.stopPropagation();
}

function addTagFromInput(threadId) {
  const input = document.getElementById('pop-tag-input');
  if (!input) return;
  const raw = input.value.trim().toLowerCase().replace(/[^a-z0-9_\-]/g, '').slice(0, 24);
  if (raw) addTag(threadId, raw);
}

function addTag(threadId, tag) {
  const t = state.threads.find(t => t.id === threadId);
  if (!t) return;
  if (!t.tags) t.tags = [];
  if (!t.tags.includes(tag)) t.tags.push(tag);
  saveState(); renderSidebar();
  const btn = document.querySelector(`[data-thread-id=${CSS.escape(threadId)}] .thread-tag-btn`);
  if (btn) openTagEditor(threadId, { stopPropagation: ()=>{}, currentTarget: btn });
}

/* Removing a tag asks first rather than offering UNDO: UNDO is kept for
   messages, chats, characters, personas, memory files, mods, macros, folders
   and the DATA panel (1.7.9, Elodine's call). */
function removeTag(threadId, tag) {
  const t = state.threads.find(t => t.id === threadId);
  if (!t || !t.tags) return;
  if (!confirm('Remove the tag "' + String(tag).slice(0, 40) + '" from this chat?')) return;
  t.tags = t.tags.filter(tg => tg !== tag);
  saveState(); renderSidebar();
  const btn = document.querySelector(`[data-thread-id=${CSS.escape(threadId)}] .thread-tag-btn`);
  if (btn) openTagEditor(threadId, { stopPropagation: ()=>{}, currentTarget: btn });
}

/* ================================================================
   SIDEBAR RENDERING
================================================================ */
function renderThreadItem(t) {
  const isActive = t.id === state.activeThreadId;
  const tagPills = (t.tags && t.tags.length > 0)
    ? `<div class="thread-tags-row">${t.tags.map(tag =>
        `<span class="tag-pill" style="--tc:${getTagColor(tag)}">${escapeHtml(tag)}</span>`
      ).join('')}</div>`
    : '';
  // Pin badge: visible at rest, hidden when controls appear on hover
  const pinBadge = t.pinned ? `<span class="thread-pin-badge" title="Pinned">&#128204;</span>` : '';
  // Branch badge
  const branchBadge = t.forkSource ? `<span class="thread-branch-badge" title="Branched conversation">⑂</span>` : '';
  // Detached-generation badge: this thread has a reply cooking on the server
  // (visible even if it was started before a page reload — that's the point).
  const genBadge = t.pendingJob ? `<span class="thread-gen-badge" title="Reply generating in the background">●</span>` : '';
  // Fork count badge (how many branches off THIS thread)
  const forkCount = getAllForksOf(t.id).length;
  const forkBadge = forkCount > 0 ? `<span class="thread-fork-count" title="${forkCount} branch${forkCount > 1 ? 'es' : ''}">⑂${forkCount}</span>` : '';
  // Group chat badge (1.8.0): a chat started with a group, named in the title.
  const groupBadge = t.groupId
    ? `<span class="thread-group-badge" title="Group chat${t.groupName ? ': ' + escapeHtml(t.groupName) : ''}">&#128101;</span>` : '';
  return `<div class="thread-item${isActive?' active':''}${t.pinned?' thread-pinned':''}"
       data-thread-id="${escapeHtml(t.id)}"
       draggable="true"
       onclick="switchThread('${escapeJsAttr(t.id)}')"
       ondragstart="onThreadDragStart('${escapeJsAttr(t.id)}',event)"
       ondragover="onThreadDragOver('${escapeJsAttr(t.id)}',event)"
       ondragleave="onThreadDragLeave('${escapeJsAttr(t.id)}',event)"
       ondrop="onThreadDrop('${escapeJsAttr(t.id)}',event)"
       ondragend="onThreadDragEnd(event)">
    <div class="thread-body">
      <div class="thread-name-row">
        <span class="thread-name" role="button" tabindex="0"${isActive ? ' aria-current="true"' : ''} title="${escapeHtml(t.name)}">${escapeHtml(t.name)}</span>
        ${genBadge}${pinBadge}${groupBadge}${branchBadge}${forkBadge}
      </div>
      ${tagPills}
    </div>
    <div class="thread-ctrl" role="group" aria-label="${escapeHtml(t.name)}">
      <button class="thread-ctrl-btn thread-pin-btn${t.pinned?' is-pinned':''}" onclick="togglePin('${escapeJsAttr(t.id)}',event)" title="${t.pinned?'Unpin':'Pin'}" aria-label="${t.pinned?'Unpin':'Pin'}">&#128204;</button>
      <button class="thread-ctrl-btn thread-folder-btn" onclick="openFolderPicker('${escapeJsAttr(t.id)}',event)" title="Move to folder" aria-label="Move to folder">&#128193;</button>
      <button class="thread-ctrl-btn thread-tag-btn" onclick="openTagEditor('${escapeJsAttr(t.id)}',event)" title="Tags" aria-label="Tags">&#127991;</button>
      <button class="thread-ctrl-btn thread-export-btn" onclick="exportThread('${escapeJsAttr(t.id)}',event)" title="Export this conversation as JSON, with the characters it was held with" aria-label="Export">&#8681;</button>
      <button class="thread-ctrl-btn thread-edit-btn" onclick="startRename('${escapeJsAttr(t.id)}',event)" title="Rename" aria-label="Rename">&#9998;</button>
      <button class="thread-ctrl-btn thread-del-btn" onclick="deleteThread('${escapeJsAttr(t.id)}',event)" title="Delete" aria-label="Delete">&times;</button>
    </div>
  </div>`;
}

function renderSidebar() {
  // The list's order is `thread.order` (js/04-state.js); the array is a sorted
  // cache of it. Restoring the invariant here rather than at every site that
  // can move a key means a reply that lands in another chat, a scheduled
  // message, or a conversation pulled from another device all rise to their
  // place on the next paint, with nothing to remember at the call site.
  sortThreadsByOrder();
  const list = document.getElementById('thread-list');
  const searchInput = document.getElementById('thread-search');
  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';

  const isTagFilter = query.startsWith('#');
  const tagQ = isTagFilter ? query.slice(1) : '';

  const matches = t => {
    if (!query) return true;
    if (isTagFilter) return (t.tags || []).some(tag => tag.includes(tagQ));
    return t.name.toLowerCase().includes(query);
  };

  // A folderId that names no folder on this install is unfiled, not invisible.
  // It happens when a thread arrives from somewhere its folder never existed --
  // an export from another install, or a folder deleted on another device --
  // and the thread then matched neither a folder section nor this list, so it
  // was stored but never drawn (issue #61). Decided at paint time rather than
  // by rewriting folderId on load: the stored value is left alone, so device
  // sync sees no change, and the thread drops back into place if the folder
  // turns up later.
  const folderIds = new Set(state.folders.map(f => f.id));
  const pinned  = state.threads.filter(t =>  t.pinned && matches(t));
  const unfiled = state.threads.filter(t => !t.pinned && !(t.folderId && folderIds.has(t.folderId)) && matches(t));

  let html = '';

  // ── Pinned section ──────────────────────────────────────────────
  if (pinned.length > 0) {
    html += `<div class="folder-section">
      <div class="folder-hdr pinned-hdr"><span>&#128204; PINNED</span></div>
      <div class="folder-threads">${pinned.map(renderThreadItem).join('')}</div>
    </div>`;
  }

  // ── Folders ─────────────────────────────────────────────────────
  for (const folder of state.folders) {
    const fThreads = state.threads.filter(t => t.folderId === folder.id && !t.pinned && matches(t));
    const totalInFolder = state.threads.filter(t => t.folderId === folder.id).length;
    if (query && fThreads.length === 0) continue;
    const isOpen = !folder.collapsed || !!query;
    html += `<div class="folder-section${folder.collapsed&&!query?' folder-collapsed':''}" data-folder-id="${escapeHtml(folder.id)}">
      <div class="folder-hdr" onclick="toggleFolderCollapse('${escapeJsAttr(folder.id)}')" ondragover="onFolderDragOver('${escapeJsAttr(folder.id)}',event)" ondragleave="onFolderDragLeave(event)" ondrop="onFolderDrop('${escapeJsAttr(folder.id)}',event)">
        <span class="folder-chevron">${isOpen?'&#9660;':'&#9658;'}</span>
        <span class="folder-icon">&#128193;</span>
        <span class="folder-name-text" role="button" tabindex="0" aria-expanded="${isOpen ? 'true' : 'false'}">${escapeHtml(folder.name)}</span>
        <span class="folder-count">${totalInFolder}</span>
        <div class="folder-hdr-btns">
          <button class="folder-btn" onclick="startFolderRename('${escapeJsAttr(folder.id)}',event)" title="Rename" aria-label="Rename folder ${escapeHtml(folder.name)}">&#9998;</button>
          <button class="folder-btn folder-del" onclick="deleteFolder('${escapeJsAttr(folder.id)}',event)" title="Delete" aria-label="Delete folder ${escapeHtml(folder.name)}">&times;</button>
        </div>
      </div>
      ${isOpen ? `<div class="folder-threads">${fThreads.length > 0 ? fThreads.map(renderThreadItem).join('') : '<div class="folder-empty">// empty</div>'}</div>` : ''}
    </div>`;
  }

  // ── Unfiled ──────────────────────────────────────────────────────
  if (state.threads.length === 0) {
    html += '<div class="empty-threads">No threads yet.<br>Click "+ THREAD" to start.</div>';
  } else if (unfiled.length > 0) {
    if (state.folders.length > 0 && !query)
      html += `<div class="unfiled-label" ondragover="onUnfiledDragOver(event)" ondragleave="onUnfiledDragLeave(event)" ondrop="onUnfiledDrop(event)">// UNFILED</div>`;
    html += `<div class="folder-threads">${unfiled.map(renderThreadItem).join('')}</div>`;
  }

  // ── No results message ───────────────────────────────────────────
  const totalVisible = pinned.length + unfiled.length +
    state.folders.reduce((s, f) =>
      s + state.threads.filter(t => t.folderId === f.id && !t.pinned && matches(t)).length, 0);
  if (query && totalVisible === 0 && state.threads.length > 0) {
    html += `<div class="empty-threads">No threads match<br>"${escapeHtml(query)}"</div>`;
  }

  // ── New folder button ────────────────────────────────────────────
  html += `<button class="new-folder-btn" onclick="startNewFolder()">+ FOLDER</button>`;

  if (!sameMarkup(list, html)) keepFocusAcross(list, () => { list.innerHTML = html; });
}

// Repainting replaces whatever has focus, and the browser drops focus to the top of the page.
// This notes what had it, repaints, and puts focus back on the same thing in the new copy.
function keepFocusAcross(container, paint) {
  const a = typeof document !== 'undefined' ? document.activeElement : null;
  if (!container || !a || a === document.body || !container.contains(a)) { paint(); return; }
  // "The same thing": same row (its data-*-id), same id or first two classes, and the same one of
  // those if several match (Edit and Copy share theirs). Its position is only used outside a row,
  // because rows move (pinning sends a chat to the top).
  const KEYS = ['data-thread-id', 'data-folder-id', 'data-index', 'data-card-id'];
  const row = a.closest('[' + KEYS.join('],[') + ']');
  const esc = v => (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(v) : String(v).replace(/["\\]/g, '\\$&');
  const rowSel = row ? KEYS.filter(k => row.hasAttribute(k)).map(k => '[' + k + '="' + esc(row.getAttribute(k)) + '"]').join('') : '';
  const ownSel = a.id ? '#' + esc(a.id)
    : a.tagName.toLowerCase() + Array.from(a.classList).slice(0, 2).map(c => '.' + esc(c)).join('');
  let nth = 0;
  try { if (row) nth = Math.max(0, Array.prototype.indexOf.call(row.querySelectorAll(ownSel), a)); } catch (_) {}
  const path = [];
  for (let n = a; n && n !== container; n = n.parentElement) path.unshift(Array.prototype.indexOf.call(n.parentElement.children, n));
  paint();
  const now = document.activeElement;
  if (now && now !== document.body && container.contains(now)) return;
  let b = null;
  try {
    if (rowSel) {
      const same = container.querySelectorAll(rowSel + ' ' + ownSel);
      b = same[nth] || same[0] || container.querySelector(rowSel + ownSel);
    }
  } catch (_) { b = null; }
  if (!b && !rowSel) {
    let n = container;
    for (const i of path) n = n && n.children[i];
    if (n && n.tagName === a.tagName) b = n;
  }
  if (b && typeof b.focus === 'function') {
    const root = document.documentElement, byPointer = root.hasAttribute('data-pointer-focus');
    b.focus({ preventScroll: true });
    root.toggleAttribute('data-pointer-focus', byPointer);   // putting focus back isn't a new move
  }
}

// A repaint that would change nothing is skipped: rebuilding moves focus, and a screen reader reads it out again.
function sameMarkup(container, html) {
  if (!container.childNodes) return false;
  const t = document.createElement('template');
  t.innerHTML = html;
  const now = container.childNodes, next = t.content.childNodes;
  return now.length === next.length && Array.prototype.every.call(now, (n, i) => n.isEqualNode(next[i]));
}

function filterThreads() {
  const input = document.getElementById('thread-search');
  const clearBtn = document.getElementById('thread-search-clear');
  if (clearBtn) clearBtn.style.display = input.value ? '' : 'none';
  renderSidebar();
}

function clearThreadSearch() {
  const input = document.getElementById('thread-search');
  const clearBtn = document.getElementById('thread-search-clear');
  if (input) input.value = '';
  if (clearBtn) clearBtn.style.display = 'none';
  renderSidebar();
  if (input) input.focus();
}
/* ================================================================
   DRAG AND DROP — thread reordering & folder assignment
================================================================ */
let _dragThreadId = null;

function onThreadDragStart(threadId, event) {
  _dragThreadId = threadId;
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', threadId);
  // Delay adding class so the drag image captures the normal look
  requestAnimationFrame(() => {
    const el = document.querySelector(`[data-thread-id=${CSS.escape(threadId)}]`);
    if (el) el.classList.add('dragging');
  });
}

function onThreadDragOver(threadId, event) {
  if (!_dragThreadId || _dragThreadId === threadId) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  // Clear all existing indicators
  document.querySelectorAll('.drag-over-before,.drag-over-after')
    .forEach(el => el.classList.remove('drag-over-before','drag-over-after'));
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.classList.add(event.clientY < rect.top + rect.height / 2 ? 'drag-over-before' : 'drag-over-after');
}

function onThreadDragLeave(threadId, event) {
  if (!event.currentTarget.contains(event.relatedTarget))
    event.currentTarget.classList.remove('drag-over-before','drag-over-after');
}

function onThreadDrop(threadId, event) {
  event.preventDefault();
  if (!_dragThreadId || _dragThreadId === threadId) return;

  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  const pos = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after';

  const moved  = state.threads.find(t => t.id === _dragThreadId);
  const target = state.threads.find(t => t.id === threadId);
  if (!moved || !target) return;

  // A reorder used to rewrite the whole list; it now writes one number on one
  // conversation, which is also the only thing it has to sync. If the place
  // could not be worked out, nothing moves and placeThreadBeside() has said
  // why — dropping the conversation somewhere the user did not point at would
  // be worse than the drag appearing not to take.
  if (!placeThreadBeside(moved, target, pos)) return;

  // Inherit the dropped-onto thread's folder so the move feels natural
  moved.folderId = target.folderId;

  saveState(); renderSidebar();
  _dragThreadId = null;
}

function onThreadDragEnd(event) {
  _dragThreadId = null;
  document.querySelectorAll('.dragging,.drag-over-before,.drag-over-after')
    .forEach(el => el.classList.remove('dragging','drag-over-before','drag-over-after'));
  document.querySelectorAll('.drag-folder-over')
    .forEach(el => el.classList.remove('drag-folder-over'));
}

function onFolderDragOver(folderId, event) {
  if (!_dragThreadId) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  document.querySelectorAll('.drag-folder-over').forEach(el => el.classList.remove('drag-folder-over'));
  document.querySelectorAll('.drag-over-before,.drag-over-after')
    .forEach(el => el.classList.remove('drag-over-before','drag-over-after'));
  event.currentTarget.classList.add('drag-folder-over');
}

function onFolderDragLeave(event) {
  if (!event.currentTarget.contains(event.relatedTarget))
    event.currentTarget.classList.remove('drag-folder-over');
}

function onFolderDrop(folderId, event) {
  event.preventDefault();
  if (!_dragThreadId) return;
  const t = state.threads.find(t => t.id === _dragThreadId);
  if (t) { t.folderId = folderId; saveState(); renderSidebar(); }
  _dragThreadId = null;
}

function onUnfiledDragOver(event) {
  if (!_dragThreadId) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  event.currentTarget.classList.add('drag-folder-over');
}

function onUnfiledDragLeave(event) {
  if (!event.currentTarget.contains(event.relatedTarget))
    event.currentTarget.classList.remove('drag-folder-over');
}

function onUnfiledDrop(event) {
  event.preventDefault();
  if (!_dragThreadId) return;
  const t = state.threads.find(t => t.id === _dragThreadId);
  if (t) { t.folderId = null; saveState(); renderSidebar(); }
  _dragThreadId = null;
}



