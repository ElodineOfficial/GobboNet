/**
 * The input bar's menu (1.8.5, js/33-input-menu.js): right of the message
 * box there is SEND (or STOP) and one ▲ button; 💡, 🎨 and 🔍 open upward
 * from it, and a mod's button beside SEND is offered there too.
 *
 *   A. The page: what is right of the message box, and the items' markup.
 *   B. Opening, moving and closing, by mouse and by keyboard.
 *   C. What ▲ shows while web search is on or a picture is being made.
 *   D. A mod's button (the ImageGen Button mod puts "🎨 ImageGen" before
 *      SEND): offered in the menu, never moved, and kept in step.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const SRC = read('js/33-input-menu.js');
const HTML = read('chat.html');
const CSS = read('css/04-chat.css');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); }
};

/* ── A small DOM: elements, events with capture and bubble, and a
      MutationObserver that reports at the next flush(). ── */
function makeDom() {
  const observers = [];
  let pending = [];
  const notify = (node, type) => {
    for (const o of observers) {
      for (const w of o.watch) {
        let n = node, hit = false;
        while (n) {
          if (n === w.target) { hit = n === node || w.opts.subtree; break; }
          n = n.parentNode;
        }
        if (!hit) continue;
        if (type === 'childList' && !w.opts.childList) continue;
        if (type === 'attributes' && !w.opts.attributes) continue;
        pending.push([o, { type, target: node }]);
      }
    }
  };
  class El {
    constructor(tag, id) {
      this.tagName = tag.toUpperCase(); this.nodeType = 1; this.children = []; this.parentNode = null;
      this._id = id || ''; this.attrs = {}; this.style = {}; this._text = ''; this.listeners = [];
      this._hidden = false; this._disabled = false; this.title = ''; this.type = '';
      const cls = new Set(); const self = this;
      this.classList = {
        add: c => { cls.add(c); notify(self, 'attributes'); }, remove: c => { cls.delete(c); notify(self, 'attributes'); },
        toggle: (c, on) => { (on === undefined ? !cls.has(c) : on) ? cls.add(c) : cls.delete(c); notify(self, 'attributes'); },
        contains: c => cls.has(c),
      };
      this._cls = cls;
    }
    get id() { return this._id; }
    set className(v) { this._cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach(c => this._cls.add(c)); }
    get className() { return [...this._cls].join(' '); }
    get hidden() { return this._hidden; } set hidden(v) { this._hidden = !!v; notify(this, 'attributes'); }
    get disabled() { return this._disabled; } set disabled(v) { this._disabled = !!v; notify(this, 'attributes'); }
    get textContent() { return this._text + this.children.map(c => c.textContent).join(''); }
    set textContent(v) { this.children = []; this._text = String(v); notify(this, 'childList'); }
    setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'id') this._id = String(v); notify(this, 'attributes'); }
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    appendChild(c) { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = this; this.children.push(c); notify(this, 'childList'); return c; }
    insertBefore(c, ref) { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = this; const i = this.children.indexOf(ref); this.children.splice(i < 0 ? this.children.length : i, 0, c); notify(this, 'childList'); return c; }
    removeChild(c) { this.children = this.children.filter(x => x !== c); c.parentNode = null; notify(this, 'childList'); return c; }
    contains(n) { while (n) { if (n === this) return true; n = n.parentNode; } return false; }
    closest(sel) { let n = this; while (n) { if (sel === 'button' && n.tagName === 'BUTTON') return n; n = n.parentNode; } return null; }
    addEventListener(type, fn, capture) { this.listeners.push({ type, fn, capture: !!capture }); }
    focus() { doc.activeElement = this; }
    click() { dispatch(this, 'click'); }
    get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return n === doc.body; }
  }
  const dispatch = (target, type, extra) => {
    const path = []; for (let n = target.parentNode; n; n = n.parentNode) path.unshift(n);
    path.unshift(doc);
    let stopped = false, prevented = false;
    const ev = Object.assign({ type, target, preventDefault() { prevented = true; }, stopPropagation() { stopped = true; } }, extra || {});
    for (const n of path) { for (const l of n.listeners) if (l.type === type && l.capture) l.fn(ev); if (stopped) return ev; }
    for (const l of target.listeners) if (l.type === type) l.fn(ev);
    if (type === 'click' && typeof target.onclick === 'function' && !target.disabled) target.onclick(ev);
    for (const n of path.slice().reverse()) { if (stopped) break; for (const l of n.listeners) if (l.type === type && !l.capture) l.fn(ev); }
    ev.prevented = prevented;
    return ev;
  };
  const doc = { listeners: [], activeElement: null, readyState: 'complete', body: new El('body') };
  doc.addEventListener = (type, fn, capture) => doc.listeners.push({ type, fn, capture: !!capture });
  const all = () => { const out = []; const walk = n => { out.push(n); n.children.forEach(walk); }; walk(doc.body); return out; };
  doc.getElementById = id => all().find(n => n.id === id) || null;
  doc.querySelector = sel => sel === '.input-area' ? (all().find(n => n.classList.contains('input-area')) || null) : null;
  doc.createElement = tag => new El(tag);
  class MO {
    constructor(cb) { this.cb = cb; this.watch = []; observers.push(this); }
    observe(target, opts) { this.watch.push({ target, opts }); }
  }
  const flush = () => {
    for (let round = 0; round < 10 && pending.length; round++) {
      const now = pending; pending = [];
      const by = new Map();
      for (const [o, r] of now) { if (!by.has(o)) by.set(o, []); by.get(o).push(r); }
      for (const [o, rs] of by) o.cb(rs);
    }
  };
  return { El, doc, dispatch, MO, flush, el: (tag, id, cls) => { const e = new El(tag, id); if (cls) e.className = cls; return e; } };
}

/* The input bar as chat.html builds it, with the three items' handlers
   standing in for js/30-inspire.js, js/32-pictures.js and js/11-search.js. */
function page(opts = {}) {
  const D = makeDom();
  const { doc, el } = D;
  const area = el('div', '', 'input-area');
  doc.body.appendChild(area);
  area.appendChild(el('button', 'attach-btn', 'attach-btn'));
  const box = area.appendChild(el('textarea', 'msg-input'));
  const wrap = area.appendChild(el('div', 'input-menu', 'input-menu'));
  const btn = wrap.appendChild(el('button', 'input-menu-btn', 'input-menu-btn'));
  btn.setAttribute('aria-expanded', 'false');
  const list = wrap.appendChild(el('div', 'input-menu-list', 'input-menu-list'));
  list.hidden = true;
  const ideas = list.appendChild(el('button', 'inspire-btn', 'inspire-btn'));
  ideas.setAttribute('aria-expanded', 'false');
  const picture = list.appendChild(el('button', 'picture-btn', 'picture-btn'));
  picture.style.display = opts.comfy ? '' : 'none';
  const search = list.appendChild(el('button', 'search-toggle', 'search-toggle'));
  const send = area.appendChild(el('button', 'send-btn', 'btn btn-fill'));
  send.textContent = 'Send';
  const stop = area.appendChild(el('button', 'stop-btn', 'btn'));
  stop.style.display = 'none';
  const calls = [];
  const ctx = {
    document: doc, console, MutationObserver: opts.noObserver ? undefined : D.MO,
    getComputedStyle: e => ({ display: e.style.display === 'none' || e.classList.contains('input-menu-adopted') ? 'none' : 'flex' }),
    queueMicrotask: fn => fn(), setTimeout: fn => fn(), Map, Set, Array,
  };
  vm.createContext(ctx);
  vm.runInContext(SRC, ctx);
  ideas.onclick = () => { calls.push('ideas'); ideas.setAttribute('aria-expanded', 'true'); ctx.inputMenuSync(); box.focus(); };
  picture.onclick = () => { calls.push('picture'); };
  search.onclick = () => { calls.push('search'); search.classList.toggle('active'); ctx.inputMenuSync(); };
  const key = (target, k) => D.dispatch(target, 'keydown', { key: k });
  return { ...D, ctx, area, box, wrap, btn, list, ideas, picture, search, send, calls, key };
}

console.log('\n=== A. the page ===');
{
  const a = HTML.indexOf('<div class="input-area"');
  const area = HTML.slice(a, HTML.indexOf('</div>\n\n', a));
  const right = area.slice(area.indexOf('id="msg-input"'));
  const buttons = [...right.matchAll(/<button [^>]*id="([^"]+)"/g)].map(m => m[1]);
  ok(JSON.stringify(buttons) === JSON.stringify(['input-menu-btn', 'inspire-btn', 'picture-btn', 'search-toggle', 'voice-auto-toggle', 'send-btn', 'stop-btn']),
     'right of the message box: ▲ with 💡, 🎨, 🔍 and 🔊 Read replies aloud inside it, then SEND and STOP', buttons);
  const menu = right.slice(right.indexOf('id="input-menu-list"'), right.indexOf('id="send-btn"'));
  ok(/id="input-menu-list" role="menu" aria-label="[^"]+" hidden>/.test(right), 'the menu is a labelled menu, closed when the page opens');
  ok(['inspire-btn', 'picture-btn', 'search-toggle'].every(id => menu.includes('id="' + id + '"')), 'the three items are inside it');
  ok(/id="input-menu-btn" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="input-menu-list" aria-label="[^"]+"/.test(right),
     '▲ says it opens a menu, and whether it is open');
  ok(/id="inspire-btn"[^>]*role="menuitem"/.test(menu) && /id="picture-btn"[^>]*role="menuitem"/.test(menu)
     && /id="search-toggle"[^>]*role="menuitemcheckbox" aria-checked="false"/.test(menu), 'each item is a menu item; web search is a checkbox');
  ok(/Ideas for my next message<\/span>/.test(menu) && /Make a picture<\/span>/.test(menu) && /Web search<\/span>/.test(menu),
     'each item says in words what it does, beside its icon');
  ok(/onclick="inspireToggle\(\)"/.test(menu) && /onclick="pictureButtonClick\(\)"/.test(menu) && /onclick="toggleSearch\(\)"/.test(menu),
     'and does what the button did before');
  ok(/<script src="js\/32-pictures\.js"><\/script>\n<script src="js\/33-input-menu\.js"><\/script>/.test(HTML), 'the menu script loads last');
  ok(/\.input-area > \.input-menu-adopted \{ display: none !important; \}/.test(CSS), 'a mod\'s button it offers is kept out of sight');
  ok(/\.input-menu-list \{[^}]*bottom: calc\(100% \+ 8px\)/.test(CSS), 'the menu opens upward');
  ok(/\.input-area:has\(#gobbonet-imagegen-button\) \.picture-btn \{ display: none !important; \}/.test(CSS),
     'with the ImageGen Button mod on, GobboNet\'s own 🎨 item still steps aside');
}

console.log('\n=== B. opening, moving, closing ===');
{
  const p = page();
  ok(p.list.hidden && p.btn.getAttribute('aria-expanded') === 'false', 'closed at first');
  p.btn.click();
  ok(!p.list.hidden && p.btn.getAttribute('aria-expanded') === 'true' && p.wrap.classList.contains('open'), 'a click on ▲ opens it');
  ok(p.doc.activeElement === p.ideas, 'and puts the focus on the first item');
  p.key(p.ideas, 'ArrowDown');
  ok(p.doc.activeElement === p.search, '↓ skips 🎨 while ComfyUI is off', p.doc.activeElement && p.doc.activeElement.id);
  p.key(p.search, 'ArrowDown');
  ok(p.doc.activeElement === p.ideas, 'and wraps round');
  p.key(p.ideas, 'End');
  ok(p.doc.activeElement === p.search, 'End goes to the last');
  p.key(p.search, 'Escape');
  ok(p.list.hidden && p.doc.activeElement === p.btn, 'Esc closes it and goes back to ▲');

  p.key(p.btn, 'ArrowUp');
  ok(!p.list.hidden && p.doc.activeElement === p.search, '↑ on ▲ opens it at the last item');
  p.search.click();
  ok(p.calls.join() === 'search' && p.search.classList.contains('active'), 'choosing an item does what it did before');
  ok(p.list.hidden && p.doc.activeElement === p.btn, 'and the menu closes, with the focus back on ▲');

  p.btn.click();
  p.ideas.click();
  ok(p.calls.join() === 'search,ideas' && p.doc.activeElement === p.box,
     'an item that moves the focus keeps it there (the menu closes first)', p.doc.activeElement && p.doc.activeElement.id);

  p.btn.click();
  p.dispatch(p.box, 'pointerdown');
  ok(p.list.hidden, 'a click elsewhere closes it');
  p.btn.click();
  p.dispatch(p.ideas, 'pointerdown');
  ok(!p.list.hidden, 'a click inside does not');
  p.key(p.ideas, 'Tab');
  ok(p.list.hidden, 'Tab closes it');
  p.btn.click(); p.btn.click();
  ok(p.list.hidden && p.doc.activeElement === p.btn, 'a second click on ▲ closes it');
  p.btn.click();
  p.ctx.inputMenuClose(false);
  ok(p.list.hidden, 'and so does leaving the chat (updateInputState calls inputMenuClose)');
}
{
  const p = page({ comfy: true });
  p.btn.click();
  p.key(p.ideas, 'ArrowDown');
  ok(p.doc.activeElement === p.picture, 'with ComfyUI on, 🎨 is the second item');
  p.picture.disabled = true;
  p.ideas.focus();
  p.key(p.ideas, 'ArrowDown');
  ok(p.doc.activeElement === p.search, 'an item that cannot be used is skipped');
}

console.log('\n=== C. what ▲ shows ===');
{
  const p = page();
  const label = () => p.btn.getAttribute('aria-label');
  ok(!p.wrap.classList.contains('search-on') && !/on/.test(label().replace('More', '')), 'web search off: ▲ is plain', label());
  p.btn.click(); p.search.click();
  ok(p.wrap.classList.contains('search-on') && /Web search is on/.test(label()) && /ON/.test(p.btn.title),
     'web search on: ▲ carries 🔍 and says so', label());
  p.picture.classList.add('busy'); p.ctx.inputMenuSync();
  ok(p.wrap.classList.contains('busy') && /A picture is being made/.test(label()), 'a picture being made: ▲ pulses and says so');
  p.picture.classList.remove('busy'); p.ctx.inputMenuSync();
  ok(!p.wrap.classList.contains('busy'), 'and stops when it is done');
  p.btn.click(); p.ideas.click();
  ok(p.wrap.classList.contains('ideas-open'), 'the ideas tray open: ▲ is lit');
  ok(/\.input-menu\.search-on \.input-menu-on \{ display: block; \}/.test(CSS), 'the 🔍 mark shows only while web search is on');
  ok(/prefers-reduced-motion: reduce\) \{ \.input-menu\.busy \.input-menu-btn \{ animation: none; \} \}/.test(CSS), 'the pulse stops for reduced motion');
  const S = read('js/11-search.js'), I = read('js/30-inspire.js'), P = read('js/32-pictures.js');
  ok(/inputMenuSync\(\)/.test(S) && (I.match(/inputMenuSync\(\)/g) || []).length === 2 && /inputMenuSync\(\)/.test(P),
     'web search, the ideas tray and the picture busy flag each tell ▲');
  ok(/aria-checked/.test(S) && /search-toggle-state/.test(S), 'the web search item says ON or OFF, as a checkbox');
}

console.log('\n=== D. a mod\'s button ===');
{
  const p = page({ comfy: true });
  // The ImageGen Button mod: "🎨 ImageGen" put right before SEND.
  const mod = p.el('button', 'gobbonet-imagegen-button');
  mod.textContent = '🎨 ImageGen';
  mod.title = 'Generate an image';
  let pressed = 0;
  mod.onclick = () => { pressed++; mod.textContent = 'Generating…'; };
  p.area.insertBefore(mod, p.send);
  p.flush();
  const item = p.list.children.find(c => c.classList.contains('input-menu-proxy'));
  ok(!!item, 'it is offered in the menu');
  ok(mod.parentNode === p.area && p.area.children[p.area.children.indexOf(p.send) - 1] === mod,
     'its own button is not moved: it is still right before SEND, where the mod checks for it');
  ok(mod.classList.contains('input-menu-adopted'), 'and is kept out of sight there');
  ok(item.textContent === '🎨 ImageGen' && item.title === 'Generate an image' && item.getAttribute('role') === 'menuitem',
     'the item shows the button\'s own words');
  p.btn.click();
  item.click();
  ok(pressed === 1, 'choosing the item presses the mod\'s button');
  p.flush();
  ok(item.textContent === 'Generating…', 'and what the mod writes on it shows in the menu too', item.textContent);
  mod.disabled = true; p.flush();
  ok(item.disabled, 'a button the mod switches off is off in the menu');
  mod.disabled = false; mod.style.display = 'none'; mod.setAttribute('data-x', '1'); p.flush();
  ok(item.hidden, 'and one it hides is hidden');
  p.area.removeChild(mod); p.flush();
  ok(!p.list.children.includes(item), 'a button the mod takes away leaves the menu');

  const left = p.el('button', 'left-mod'); left.textContent = 'L';
  p.area.insertBefore(left, p.box); p.flush();
  ok(!left.classList.contains('input-menu-adopted') && p.list.children.length === 3, 'a mod\'s button left of the message box stays where it is');
  const note = p.el('span', 'mod-note'); note.textContent = 'note';
  p.area.insertBefore(note, p.send); p.flush();
  ok(!note.classList.contains('input-menu-adopted'), 'something that is not a button stays where it is');
  ok(!p.send.classList.contains('input-menu-adopted') && !p.list.children.some(c => c.textContent === 'Send'), 'SEND is never folded in');
}
{
  const p = page({ noObserver: true });
  const mod = p.el('button', 'm'); mod.textContent = 'M';
  p.area.insertBefore(mod, p.send);
  p.btn.click();
  ok(p.list.children.some(c => c.textContent === 'M'), 'without MutationObserver a mod\'s button is still found when the menu opens');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
