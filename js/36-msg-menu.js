/* @gobbonet-split js/36-msg-menu.js
   Hand-written module -- NOT produced by refactor-split.py.
   Each message's ▾ menu (1.8.5): Branch, Picture and Listen.
   Load order is a contract -- see REFACTOR-PLAN.md before reordering.
   @end-split-header */
/* ================================================================
   EACH MESSAGE'S ▾ MENU (1.8.5)

   The buttons on a message keep to Edit, Copy, Del (and Reroll and ◀ ▶
   where they apply). The rest open from a small ▾ at the end of the row:
     ⑂ Branch       (forkAt, js/09-threads.js)
     🎨 Picture     (pictureOfMessage, js/32-pictures.js; while ComfyUI is on)
     🔊 Listen      (voiceToggleMessage, js/34-voice.js; a character's reply,
                     once Kokoro is set up; ⏹ Stop while it reads)
   renderMessages (js/13-dashboard.js) decides which items a message has
   and asks msgMenuHtml for the markup; this file opens and closes it.

   - It opens downward, or upward when there is no room below in the
     chat, so the last message's menu is not cut off.
   - Keyboard: Enter, Space or ↓ on ▾ opens it at the first item, ↑ at
     the last; ↑/↓, Home and End move; Esc closes it and goes back to ▾;
     Tab closes it. A click elsewhere closes it, and so does picking an
     item.
   - While Kokoro reads a message, its ▾ shows 🔊, so Stop is easy to
     find.

   Loaded last; renderMessages checks `typeof` first.
================================================================ */

let _msgMenuOpen = null;   // { wrap, btn, list } of the open menu, or null

// What each kind of item does with message i. Only these can be put in
// the menu, so nothing in its markup is a handler written elsewhere.
const MSG_MENU_ACTIONS = {
  branch:  (i) => forkAt(i),                // js/09-threads.js
  picture: (i) => pictureOfMessage(i),      // js/32-pictures.js
  listen:  (i) => voiceToggleMessage(i),    // js/34-voice.js
};

/** The markup of message i's ▾ menu. `items` are {kind, cls, label, title,
 *  ariaLabel?}, kind being one of MSG_MENU_ACTIONS. */
function msgMenuHtml(i, items) {
  const n = Number(i);
  if (!Number.isInteger(n) || !Array.isArray(items)) return '';
  items = items.filter(it => it && Object.prototype.hasOwnProperty.call(MSG_MENU_ACTIONS, it.kind));
  if (!items.length) return '';
  const rows = items.map(it => {
    const label = String(it.label || '');
    const title = String(it.title || label);
    const aria = it.ariaLabel ? ` aria-label="${escapeHtml(String(it.ariaLabel))}"` : '';
    return `\n            <button type="button" role="menuitem" class="msg-more-item ${escapeHtml(it.cls || '')}" tabindex="-1" data-index="${n}" data-kind="${escapeHtml(it.kind)}"${aria} onclick="msgMenuPick(event, ${n}, this)" title="${escapeHtml(title)}">${escapeHtml(label)}</button>`;
  }).join('');
  const speaking = (typeof voiceIsPlaying === 'function' && typeof getActiveThread === 'function')
    ? (() => { try { const t = getActiveThread(); return voiceIsPlaying(t && t.messages ? t.messages[n] : null); } catch (e) { return false; } })()
    : false;
  return `
          <span class="msg-more" data-index="${n}">
            <button type="button" class="msg-action-btn msg-more-btn${speaking ? ' speaking' : ''}" id="msg-more-btn-${n}" data-index="${n}" aria-haspopup="menu" aria-expanded="false" aria-controls="msg-more-list-${n}" onclick="msgMenuToggle(${n}, event)" onkeydown="msgMenuKey(event, ${n})" title="More: ${escapeHtml(items.map(it => String(it.label || '').replace(/^\S+\s+/, '')).join(', '))}" aria-label="More for this message">${speaking ? '🔊' : ''}▾</button>
            <span class="msg-more-list" id="msg-more-list-${n}" role="menu" aria-labelledby="msg-more-btn-${n}" hidden onkeydown="msgMenuKey(event, ${n})">${rows}
            </span>
          </span>`;
}

function _msgMenuEls(i) {
  if (typeof document === 'undefined') return {};
  const btn = document.getElementById('msg-more-btn-' + i);
  const list = document.getElementById('msg-more-list-' + i);
  return { btn, list, wrap: btn ? btn.parentElement : null };
}

function _msgMenuItems(list) {
  if (!list) return [];
  return Array.from(list.children).filter(el => el.tagName === 'BUTTON' && !el.disabled);
}

function msgMenuIsOpen() {
  return !!(_msgMenuOpen && _msgMenuOpen.list && !_msgMenuOpen.list.hidden && _msgMenuOpen.list.isConnected !== false);
}

/** Open message i's menu; focusWhich is 'first', 'last' or nothing. */
function msgMenuOpen(i, focusWhich) {
  msgMenuClose(false);
  const { btn, list, wrap } = _msgMenuEls(i);
  if (!btn || !list) return;
  list.hidden = false;
  list.classList.remove('up');
  btn.setAttribute('aria-expanded', 'true');
  if (wrap) wrap.classList.add('open');
  const msg = btn.closest ? btn.closest('.message') : null;
  if (msg) msg.classList.add('menu-open');
  _msgMenuOpen = { btn, list, wrap, msg };
  // Upward when the chat has no room for it below.
  try {
    const box = list.getBoundingClientRect();
    const scroller = btn.closest ? (btn.closest('#messages') || null) : null;
    const bottom = scroller ? Math.min(scroller.getBoundingClientRect().bottom, window.innerHeight) : window.innerHeight;
    if (box && box.bottom > bottom) list.classList.add('up');
  } catch (e) {}
  const items = _msgMenuItems(list);
  const target = focusWhich === 'last' ? items[items.length - 1] : (focusWhich === 'first' ? items[0] : null);
  if (target) target.focus();
}

/** Close the open menu; refocus puts the focus back on its ▾. */
function msgMenuClose(refocus) {
  const o = _msgMenuOpen;
  _msgMenuOpen = null;
  if (!o) return;
  if (o.list) { o.list.hidden = true; o.list.classList.remove('up'); }
  if (o.btn) o.btn.setAttribute('aria-expanded', 'false');
  if (o.wrap) o.wrap.classList.remove('open');
  if (o.msg) o.msg.classList.remove('menu-open');
  if (refocus && o.btn && o.btn.isConnected !== false) o.btn.focus();
}

function msgMenuToggle(i, e) {
  if (e && e.stopPropagation) e.stopPropagation();
  const { list } = _msgMenuEls(i);
  if (list && !list.hidden) { msgMenuClose(true); return; }
  // A mouse click opens it without moving the focus into it; the
  // keyboard goes through msgMenuKey.
  msgMenuOpen(i, (e && e.detail === 0) ? 'first' : null);
}

/** An item was picked: close the menu, then do what its kind says. */
function msgMenuPick(e, i, item) {
  if (e && e.stopPropagation) e.stopPropagation();
  msgMenuClose(false);
  const kind = item && item.getAttribute ? item.getAttribute('data-kind') : item;
  if (!Object.prototype.hasOwnProperty.call(MSG_MENU_ACTIONS, kind)) return;
  try { MSG_MENU_ACTIONS[kind](Number(i)); } catch (err) { console.error('[message menu]', err); }
}

function msgMenuKey(e, i) {
  const { btn, list } = _msgMenuEls(i);
  if (!btn || !list) return;
  const open = !list.hidden;
  const onBtn = e.target === btn;
  const items = _msgMenuItems(list);
  const at = items.indexOf(document.activeElement);
  const go = (k) => { if (items.length) items[(k + items.length) % items.length].focus(); };
  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault();
      if (!open) msgMenuOpen(i, 'first'); else go(at < 0 ? 0 : at + 1);
      break;
    case 'ArrowUp':
      e.preventDefault();
      if (!open) msgMenuOpen(i, 'last'); else go(at < 0 ? items.length - 1 : at - 1);
      break;
    case 'Home': if (open && !onBtn) { e.preventDefault(); go(0); } break;
    case 'End': if (open && !onBtn) { e.preventDefault(); go(items.length - 1); } break;
    case 'Escape': if (open) { e.preventDefault(); e.stopPropagation(); msgMenuClose(true); } break;
    case 'Tab': if (open) msgMenuClose(false); break;
    case 'Enter': case ' ':
      if (onBtn) { e.preventDefault(); if (open) msgMenuClose(true); else msgMenuOpen(i, 'first'); }
      break;
  }
}

if (typeof document !== 'undefined' && document.addEventListener) {
  // A click anywhere else closes the open menu.
  document.addEventListener('click', (e) => {
    const o = _msgMenuOpen;
    if (!o) return;
    // The chat being drawn again takes the open menu with it.
    if (o.list && o.list.isConnected === false) { _msgMenuOpen = null; return; }
    if (o.wrap && o.wrap.contains && o.wrap.contains(e.target)) return;
    msgMenuClose(false);
  });
}
