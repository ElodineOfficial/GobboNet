/* ================================================================
   THE INPUT BAR'S MENU (1.8.5)

   Right of the message box there is SEND (STOP while a reply is written)
   and one button, ▲, that opens a menu upward with the rest:
     💡 Ideas for my next message   (js/30-inspire.js)
     🎨 Make a picture              (js/32-pictures.js; only while ComfyUI is on)
     🔍 Web search  ON / OFF        (js/11-search.js; this device's switch)
   The items are those same buttons, with the same ids and handlers, moved
   into the menu: what each one does has not changed.

   - Web search changes every message sent, so while it is on the ▲ button
     carries a small 🔍 and says so to a screen reader. While a picture is
     being made the button pulses, as 🎨 did.
   - A mod that puts its own button right of the message box (the
     community's ImageGen Button puts "🎨 ImageGen" before SEND) is offered
     in the menu too. Its button is not moved, because a mod may put it back
     where it had it and the two would fight; it stays where the mod put it,
     out of sight, and the menu's item presses it. The item shows the
     button's own words, so "Generating…" shows there as well.
   - Keyboard: Enter, Space or ↑/↓ on ▲ opens it; ↑/↓, Home and End move;
     Esc closes it and goes back to ▲; Tab closes it. A click elsewhere
     closes it.

   Loaded last; nothing calls it before the page is in use, and its callers
   check `typeof` first.
================================================================ */

const INPUT_MENU_ADOPTED = 'input-menu-adopted';
const _inputMenuProxies = new Map();   // a mod's button -> its menu item
let _inputMenuWired = false;
let _inputMenuAreaObs = null;
let _inputMenuButtonObs = null;
let _inputMenuQueued = false;

function _inputMenuEls() {
  if (typeof document === 'undefined') return {};
  return {
    wrap: document.getElementById('input-menu'),
    btn: document.getElementById('input-menu-btn'),
    list: document.getElementById('input-menu-list'),
    area: document.querySelector('.input-area'),
  };
}

function inputMenuIsOpen() {
  const { list } = _inputMenuEls();
  return !!(list && !list.hidden);
}

/** Is a menu item on show? Its own style says so (the 🎨 item is hidden
 *  while ComfyUI is off, or while the ImageGen Button mod is on). */
function _inputMenuShown(item) {
  if (!item || item.hidden) return false;
  if (item.style && item.style.display === 'none') return false;
  try {
    if (typeof getComputedStyle === 'function' && getComputedStyle(item).display === 'none') return false;
  } catch (e) {}
  return true;
}

/** The items a keyboard can move between, in order. */
function _inputMenuItems() {
  const { list } = _inputMenuEls();
  if (!list) return [];
  return Array.from(list.children).filter(el => el.tagName === 'BUTTON' && !el.disabled && _inputMenuShown(el));
}

function inputMenuOpen(focusWhich) {
  const { wrap, btn, list } = _inputMenuEls();
  if (!list || !btn) return;
  inputMenuAdopt();
  list.hidden = false;
  btn.setAttribute('aria-expanded', 'true');
  if (wrap) wrap.classList.add('open');
  const items = _inputMenuItems();
  const target = focusWhich === 'last' ? items[items.length - 1] : items[0];
  if (target) target.focus();
}

function inputMenuClose(refocus) {
  const { wrap, btn, list } = _inputMenuEls();
  if (!list || list.hidden) return;
  list.hidden = true;
  if (btn) btn.setAttribute('aria-expanded', 'false');
  if (wrap) wrap.classList.remove('open');
  if (refocus && btn) btn.focus();
}

function inputMenuToggle() {
  if (inputMenuIsOpen()) inputMenuClose(true);
  else inputMenuOpen('first');
}

/** Show on the ▲ button what the hidden items are doing: web search on, a
 *  picture being made, the ideas tray open. Called by those three. */
function inputMenuSync() {
  const { wrap, btn } = _inputMenuEls();
  if (!wrap || !btn) return;
  const search = document.getElementById('search-toggle');
  const picture = document.getElementById('picture-btn');
  const ideas = document.getElementById('inspire-btn');
  const searchOn = !!(search && search.classList.contains('active'));
  const busy = !!(picture && picture.classList.contains('busy'));
  const ideasOpen = !!(ideas && ideas.getAttribute('aria-expanded') === 'true');
  wrap.classList.toggle('search-on', searchOn);
  wrap.classList.toggle('busy', busy);
  wrap.classList.toggle('ideas-open', ideasOpen);
  let label = 'More: ideas, pictures and web search';
  if (searchOn) label += '. Web search is on';
  if (busy) label += '. A picture is being made';
  const voice = document.getElementById('voice-auto-toggle');
  if (voice && voice.style.display !== 'none' && voice.classList.contains('active')) label += '. Replies are read aloud';
  btn.setAttribute('aria-label', label);
  btn.title = searchOn ? 'Ideas, pictures and web search (web search is ON)' : 'Ideas, pictures and web search';
}

/* ── A mod's buttons ─────────────────────────────────────────────── */

function _inputMenuIsForeignButton(el) {
  if (!el || el.nodeType !== 1) return false;
  if (el.id === 'input-menu' || el.id === 'send-btn' || el.id === 'stop-btn' || el.id === 'msg-input') return false;
  const tag = el.tagName;
  if (tag === 'BUTTON') return true;
  if (tag === 'INPUT') return /^(button|submit)$/i.test(el.type || '');
  return el.getAttribute && el.getAttribute('role') === 'button';
}

function _inputMenuWords(real) {
  const text = (real.tagName === 'INPUT' ? real.value : real.textContent) || '';
  return text.replace(/\s+/g, ' ').trim()
    || (real.getAttribute('aria-label') || '').trim()
    || (real.title || '').trim()
    || 'A mod’s button';
}

/** Make a menu item say and show what a mod's button says and shows. */
function _inputMenuSyncProxy(real, item) {
  const words = _inputMenuWords(real);
  if (item.textContent !== words) item.textContent = words;
  const title = real.title || '';
  if (item.title !== title) item.title = title;
  const off = !!(real.disabled || real.getAttribute('aria-disabled') === 'true');
  if (item.disabled !== off) item.disabled = off;
  const away = !!(real.hidden || (real.style && real.style.display === 'none'));
  if (item.hidden !== away) item.hidden = away;
}

/** Offer in the menu every button a mod has put right of the message box,
 *  and drop the items of buttons that are gone. */
function inputMenuAdopt() {
  const { list, area } = _inputMenuEls();
  if (!list || !area) return;
  const box = document.getElementById('msg-input');
  let after = !box;
  const seen = new Set();
  for (const el of Array.from(area.children)) {
    if (el === box) { after = true; continue; }
    if (!after || !_inputMenuIsForeignButton(el)) continue;
    seen.add(el);
    let item = _inputMenuProxies.get(el);
    if (!item) {
      el.classList.add(INPUT_MENU_ADOPTED);
      item = document.createElement('button');
      item.type = 'button';
      item.className = 'input-menu-proxy';
      item.setAttribute('role', 'menuitem');
      _inputMenuProxies.set(el, item);
      list.appendChild(item);
      if (_inputMenuButtonObs) _inputMenuButtonObs.observe(el, { attributes: true, characterData: true, childList: true, subtree: true });
    }
    _inputMenuSyncProxy(el, item);
  }
  for (const [el, item] of Array.from(_inputMenuProxies)) {
    if (seen.has(el)) continue;
    _inputMenuProxies.delete(el);
    if (item.parentNode) item.parentNode.removeChild(item);
  }
}

function _inputMenuQueue() {
  if (_inputMenuQueued) return;
  _inputMenuQueued = true;
  const run = () => { _inputMenuQueued = false; inputMenuAdopt(); };
  if (typeof queueMicrotask === 'function') queueMicrotask(run); else setTimeout(run, 0);
}

/* ── Wiring ──────────────────────────────────────────────────────── */

function inputMenuInit() {
  if (_inputMenuWired) return;
  const { wrap, btn, list, area } = _inputMenuEls();
  if (!wrap || !btn || !list) return;
  _inputMenuWired = true;

  btn.addEventListener('click', () => inputMenuToggle());
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      inputMenuOpen(e.key === 'ArrowUp' ? 'last' : 'first');
    } else if (e.key === 'Escape' && inputMenuIsOpen()) {
      e.preventDefault();
      inputMenuClose(true);
    }
  });

  // Capture: the menu closes before the item does its work, so an item that
  // moves the focus (💡 closing its tray puts it back in the message box)
  // keeps it there. A mod's item presses the mod's own button.
  list.addEventListener('click', (e) => {
    const item = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!item || !list.contains(item) || item.disabled) return;
    inputMenuClose(true);
    for (const [real, proxy] of _inputMenuProxies) {
      if (proxy === item) { real.click(); break; }
    }
  }, true);

  list.addEventListener('keydown', (e) => {
    const items = _inputMenuItems();
    const at = items.indexOf(document.activeElement);
    let next = null;
    if (e.key === 'ArrowDown') next = items[(at + 1) % items.length];
    else if (e.key === 'ArrowUp') next = items[(at - 1 + items.length) % items.length];
    else if (e.key === 'Home') next = items[0];
    else if (e.key === 'End') next = items[items.length - 1];
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); inputMenuClose(true); return; }
    else if (e.key === 'Tab') { inputMenuClose(false); return; }
    if (next) { e.preventDefault(); next.focus(); }
  });

  document.addEventListener('pointerdown', (e) => {
    if (inputMenuIsOpen() && !wrap.contains(e.target)) inputMenuClose(false);
  }, true);

  if (typeof MutationObserver === 'function') {
    _inputMenuButtonObs = new MutationObserver((records) => {
      for (const r of records) {
        let n = r.target;
        while (n && !_inputMenuProxies.has(n)) n = n.parentNode;
        if (n) _inputMenuSyncProxy(n, _inputMenuProxies.get(n));
      }
    });
    if (area) {
      _inputMenuAreaObs = new MutationObserver(_inputMenuQueue);
      _inputMenuAreaObs.observe(area, { childList: true });
    }
  }
  inputMenuAdopt();
  inputMenuSync();
}

if (typeof document !== 'undefined' && document.getElementById) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inputMenuInit);
  else inputMenuInit();
}
