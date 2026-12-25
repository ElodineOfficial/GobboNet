/**
 * Each message's ▾ menu (1.8.5, js/36-msg-menu.js): ⑂ Branch, 🎨 Picture
 * and 🔊 Listen moved off the row of buttons into a small drop menu.
 *
 *   A. The markup (msgMenuHtml): a labelled menu button and a closed menu,
 *      only the three known kinds, everything escaped.
 *   B. Picking an item does what its kind says, to that message, and
 *      closes the menu.
 *   C. Opening and closing: mouse, keyboard, a click elsewhere, and upward
 *      when there is no room below.
 *   D. Wiring: renderMessages, the page, the styles.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const SRC = read('js/36-msg-menu.js');
const DASH = read('js/13-dashboard.js');
const HTML = read('chat.html');
const CSS = read('css/04-chat.css');
const RESP = read('css/10-responsive.css');

let pass = 0, fail = 0;
const ok = (cond, label, extra) => {
  if (cond) { pass++; console.log('  ✓ ' + label); }
  else { fail++; console.log('  ✗ ' + label + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); }
};

/* A small fake page: elements with classes, attributes, focus and a box. */
class El {
  constructor(tag, id) {
    this.tagName = tag; this.id = id || ''; this.attrs = {}; this.children = []; this.parentElement = null;
    this.hidden = false; this.disabled = false; this.isConnected = true; this.box = { top: 0, bottom: 100 };
    const cls = new Set();
    this.classList = {
      add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c),
      toggle: (c, on) => { if (on === undefined ? !cls.has(c) : on) cls.add(c); else cls.delete(c); },
    };
  }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  appendChild(c) { c.parentElement = this; this.children.push(c); return c; }
  contains(e) { for (let x = e; x; x = x.parentElement) if (x === this) return true; return false; }
  closest(sel) {
    for (let x = this; x; x = x.parentElement) {
      if (sel === '#messages' && x.id === 'messages') return x;
      if (sel === '.message' && x.classList.contains('message')) return x;
    }
    return null;
  }
  getBoundingClientRect() { return this.box; }
  focus() { page.active = this; }
}
const page = { active: null };

function makePage(opts = {}) {
  const els = {};
  const listeners = {};
  const messages = new El('DIV', 'messages'); messages.box = { top: 0, bottom: opts.chatBottom || 800 };
  const msg = new El('DIV'); msg.classList.add('message'); messages.appendChild(msg);
  const wrap = new El('SPAN'); msg.appendChild(wrap);
  const btn = new El('BUTTON', 'msg-more-btn-3'); wrap.appendChild(btn);
  const list = new El('SPAN', 'msg-more-list-3'); list.hidden = true; wrap.appendChild(list);
  list.box = { top: 500, bottom: opts.listBottom || 600 };
  for (const kind of ['branch', 'picture', 'listen']) {
    const b = new El('BUTTON'); b.setAttribute('data-kind', kind); list.appendChild(b);
  }
  for (const e of [btn, list]) els[e.id] = e;
  const calls = [];
  const ctx = {
    console, Number, Object, Array, String, Math,
    window: { innerHeight: opts.innerHeight || 900 },
    document: {
      getElementById: (id) => els[id] || null,
      addEventListener: (t, f) => { (listeners[t] = listeners[t] || []).push(f); },
      get activeElement() { return page.active; },
    },
    escapeHtml: (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'),
    forkAt: (i) => calls.push(['branch', i]),
    pictureOfMessage: (i) => calls.push(['picture', i]),
    voiceToggleMessage: (i) => calls.push(['listen', i]),
  };
  vm.createContext(ctx);
  vm.runInContext(SRC + '\n;globalThis.__m = { msgMenuHtml, msgMenuOpen, msgMenuClose, msgMenuToggle, msgMenuPick, msgMenuKey, msgMenuIsOpen, MSG_MENU_ACTIONS };', ctx);
  const click = (target) => { for (const f of listeners.click || []) f({ target }); };
  return { m: ctx.__m, btn, list, wrap, msg, calls, click, items: list.children };
}
const key = (k, target) => ({ key: k, target, prevented: false, preventDefault() { this.prevented = true; }, stopPropagation() {} });

console.log('\nA. The markup');
{
  const { m } = makePage();
  const items = [
    { kind: 'branch', cls: 'btn-branch', label: '⑂ Branch', title: 'Branch conversation from here' },
    { kind: 'picture', cls: 'btn-picture', label: '🎨 Picture', title: 'Make a picture' },
    { kind: 'listen', cls: 'btn-voice', label: '🔊 Listen', title: 'Read this reply aloud with Kokoro', ariaLabel: 'Read this reply aloud' },
  ];
  const h = m.msgMenuHtml(4, items);
  ok(/<button type="button" class="msg-action-btn msg-more-btn" id="msg-more-btn-4" data-index="4" aria-haspopup="menu" aria-expanded="false" aria-controls="msg-more-list-4"/.test(h), 'a ▾ button that says it opens a menu, closed', h);
  ok(/aria-label="More for this message">▾<\/button>/.test(h) && /title="More: Branch, Picture, Listen"/.test(h), 'labelled, and its tip names what is inside');
  ok(/<span class="msg-more-list" id="msg-more-list-4" role="menu" aria-labelledby="msg-more-btn-4" hidden/.test(h), 'the menu is closed when drawn');
  const rows = [...h.matchAll(/<button type="button" role="menuitem"[^>]*>([^<]*)<\/button>/g)];
  ok(rows.map(r => r[1]).join('|') === '⑂ Branch|🎨 Picture|🔊 Listen', 'three items, in order', rows.map(r => r[1]));
  ok(rows.every(r => /onclick="msgMenuPick\(event, 4, this\)"/.test(r[0]) && /data-index="4"/.test(r[0])), 'each one says which message, and nothing else runs from it');
  ok(/data-kind="listen" aria-label="Read this reply aloud"/.test(h), 'Listen keeps its own spoken label');
  eq(m.msgMenuHtml(4, []), '', 'no items, no menu');
  eq(m.msgMenuHtml('x', items), '', 'not a message index, no menu');
  const odd = m.msgMenuHtml(1, [{ kind: 'alert(1)', label: 'x' }, { kind: 'branch', label: '<b>"hi"</b>', title: '"><img>' }]);
  ok(!/alert/.test(odd) && /&lt;b&gt;&quot;hi&quot;&lt;\/b&gt;/.test(odd) && !/<img>/.test(odd), 'an unknown kind is left out, and labels and tips are escaped', odd);
}

console.log('\nB. Picking an item');
{
  const { m, calls, list, btn } = makePage();
  m.msgMenuOpen(3);
  for (const b of list.children) m.msgMenuPick({ stopPropagation() {} }, 3, b);
  ok(JSON.stringify(calls) === JSON.stringify([['branch', 3], ['picture', 3], ['listen', 3]]), 'each kind does its own thing to that message', calls);
  ok(list.hidden && btn.getAttribute('aria-expanded') === 'false', 'and the menu closes');
  m.msgMenuPick({ stopPropagation() {} }, 3, { getAttribute: () => 'constructor' });
  m.msgMenuPick({ stopPropagation() {} }, 3, { getAttribute: () => 'toString' });
  ok(calls.length === 3, 'a kind that is not one of the three does nothing');
}

console.log('\nC. Opening and closing');
{
  const { m, btn, list, wrap, msg, click, items } = makePage();
  m.msgMenuToggle(3, { detail: 1, stopPropagation() {} });
  ok(!list.hidden && btn.getAttribute('aria-expanded') === 'true' && wrap.classList.contains('open'), 'a click opens it');
  ok(msg.classList.contains('menu-open'), 'its message is lifted, and its buttons stay shown');
  ok(!list.classList.contains('up'), 'it drops down when there is room');
  click(items[0]);
  ok(!list.hidden, 'a click inside it is not a click elsewhere');
  click({ parentElement: null });
  ok(list.hidden && !msg.classList.contains('menu-open'), 'a click elsewhere closes it');

  m.msgMenuKey(key('ArrowDown', btn), 3);
  ok(!list.hidden && page.active === items[0], '↓ on ▾ opens it at the first item');
  m.msgMenuKey(key('ArrowDown', items[0]), 3);
  ok(page.active === items[1], '↓ moves down');
  m.msgMenuKey(key('End', items[1]), 3);
  ok(page.active === items[2], 'End goes to the last');
  m.msgMenuKey(key('ArrowDown', items[2]), 3);
  ok(page.active === items[0], 'and ↓ wraps round');
  m.msgMenuKey(key('ArrowUp', items[0]), 3);
  ok(page.active === items[2], '↑ wraps the other way');
  const esc = key('Escape', items[2]);
  m.msgMenuKey(esc, 3);
  ok(list.hidden && page.active === btn && esc.prevented, 'Esc closes it and goes back to ▾');
  m.msgMenuKey(key('ArrowUp', btn), 3);
  ok(!list.hidden && page.active === items[2], '↑ on ▾ opens it at the last item');
  m.msgMenuKey(key('Tab', items[2]), 3);
  ok(list.hidden, 'Tab closes it');
  const ent = key('Enter', btn);
  m.msgMenuKey(ent, 3);
  ok(!list.hidden && page.active === items[0] && ent.prevented, 'Enter on ▾ opens it');
  m.msgMenuKey(key(' ', btn), 3);
  ok(list.hidden && page.active === btn, 'and Space closes it again');
  m.msgMenuToggle(3, { detail: 0, stopPropagation() {} });
  ok(!list.hidden && page.active === items[0], 'a keyboard press of ▾ puts the focus on the first item');
  m.msgMenuToggle(3, { detail: 1, stopPropagation() {} });
  ok(list.hidden, 'pressing ▾ again closes it');

  const low = makePage({ listBottom: 950, chatBottom: 880, innerHeight: 900 });
  low.m.msgMenuOpen(3);
  ok(low.list.classList.contains('up'), 'it opens upward when the chat has no room below');
  low.m.msgMenuClose(false);
  ok(!low.list.classList.contains('up'), 'and forgets that when it closes');

  const gone = makePage();
  gone.m.msgMenuOpen(3);
  gone.list.isConnected = false;   // the chat was drawn again
  gone.click({ parentElement: null });
  ok(!gone.m.msgMenuIsOpen(), 'a menu the chat took away when it was drawn again is let go');
}

console.log('\nD. Wiring');
{
  const at = DASH.indexOf('let actionsHtml');
  const block = DASH.slice(at, DASH.indexOf('if (isEditing)', at));
  ok(!/onclick="forkAt/.test(block) && !/btn-branch" onclick/.test(block), 'the row has no ⑂ Branch button of its own');
  ok(/kind: 'branch'/.test(block) && /kind: 'picture'/.test(block) && /voiceMenuItem\(m, i\)/.test(block), 'Branch, Picture and Listen are the ▾ items');
  ok(block.indexOf("kind: 'branch'") > block.lastIndexOf('rerollMessage()'), 'after both kinds of message, so yours and the character\'s have it');
  ok(/msgMenuHtml\(i, moreItems\)/.test(block), 'renderMessages asks for the menu');
  ok(/onclick="editMessage\(\$\{i\}\)"/.test(block) && /onclick="copyMessage\(\$\{i\}\)"/.test(block) && /onclick="deleteMessage\(\$\{i\}\)"/.test(block), 'Edit, Copy and Del stay on the row');
  ok(/<script src="js\/35-browse-cards\.js"><\/script>\s*<script src="js\/36-msg-menu\.js"><\/script>/.test(HTML), 'the page loads js/36-msg-menu.js last');
  ok(/\.msg-more-list\.up \{ top: auto; bottom:/.test(CSS) && /\.message\.menu-open \.message-actions \{ opacity: 1; \}/.test(CSS) && /\.message\.menu-open \{ z-index:/.test(CSS), 'styles: up or down, the row stays shown, the message is lifted');
  ok(/\.msg-more-list \{ right: auto; left: 0; \}/.test(RESP), 'on a phone it opens from the left, where the row is');
  ok(!/innerHTML|insertAdjacentHTML|eval\(|new Function/.test(SRC), 'js/36-msg-menu.js puts nothing into the page itself and runs no text');
}

function eq(a, b, label) { ok(a === b, label, a); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
