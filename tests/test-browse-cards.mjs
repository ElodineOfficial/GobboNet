/**
 * BROWSE CARDS (1.8.5, js/35-browse-cards.js): a character card site in a
 * window inside GobboNet.
 *
 *   A. The sites: the two that allow it, https, nothing else.
 *   B. Opening: the person picks first; the pick is remembered on this
 *      device; the frame loads only then, sandboxed, with no referrer.
 *   C. Closing empties the frame; Escape closes only this window.
 *   D. Importing what was downloaded: through GobboNet's own importer.
 *   E. Wiring: CAST's button, the window's markup, styles, privacy notes,
 *      and nothing in it asks a site for anything by itself.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const SRC = read('js/35-browse-cards.js');
const HTML = read('chat.html');
const CSS = read('css/05-modals.css');
const INFORMANT = read('default-characters.json');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); }
};
const eq = (a, b, l) => ok(JSON.stringify(a) === JSON.stringify(b), l, 'got:  ' + JSON.stringify(a) + '\n      want: ' + JSON.stringify(b));

// A small fake page: just what the window uses.
class El {
  constructor(tag, id) {
    this.tagName = tag; this.id = id || ''; this.children = []; this.style = {}; this.dataset = {}; this.attrs = {};
    this.listeners = {}; this._text = ''; this.title = ''; this.href = ''; this.value = ''; this.files = [];
    const cls = new Set();
    this.classList = { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c), toggle: (c, on) => { if (on === undefined ? !cls.has(c) : on) cls.add(c); else cls.delete(c); } };
  }
  set textContent(v) { this._text = String(v); this.children = []; }
  get textContent() { return this._text + this.children.map(c => c.textContent).join(''); }
  appendChild(c) { this.children.push(c); return c; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }
  fire(t, e) { for (const f of (this.listeners[t] || [])) f(Object.assign({ target: this, preventDefault() {}, stopPropagation() {} }, e || {})); }
  querySelector(sel) { return sel === '.browse-pick-list' ? (this._list || (this._list = new El('DIV'))) : null; }
  querySelectorAll(sel) {
    const out = [];
    const walk = (e) => { for (const c of e.children) { if (sel === '[data-site]' && c.getAttribute('data-site')) out.push(c); walk(c); } };
    walk(this);
    return out;
  }
}

function makeContext(opts = {}) {
  const ids = ['browse-modal', 'browse-frame', 'browse-pick', 'browse-stage', 'browse-tabs', 'browse-newtab', 'browse-note', 'browse-slow', 'browse-drop', 'browse-status', 'browse-file', 'browse-review'];
  const els = {};
  for (const id of ids) els[id] = new El(id === 'browse-frame' ? 'IFRAME' : 'DIV', id);
  const store = new Map(opts.store || []);
  const docListeners = [];
  const imports = [];
  const cards = [];
  const ctx = {
    console, setTimeout, clearTimeout, JSON, Math, Array, Promise, String, Object,
    localStorage: { getItem: (k) => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)) },
    document: {
      getElementById: (id) => els[id] || null,
      createElement: (tag) => new El(tag.toUpperCase()),
      addEventListener: (t, f, cap) => docListeners.push({ t, f, cap }),
    },
    state: { characterCards: cards },
    importCharacterCard: async (input) => {
      const file = input.files[0];
      imports.push(file.name);
      input.value = '';
      if (!/bad/.test(file.name)) cards.push({ name: file.name.replace(/\.\w+$/, '') });
    },
    fetch: () => { throw new Error('BROWSE CARDS must not fetch anything'); },
  };
  vm.createContext(ctx);
  vm.runInContext(SRC + '\n;globalThis.__b = { BROWSE_SITES, BROWSE_SANDBOX, openBrowseCards, closeBrowseCards, browseShowSite, browseShowPicker, browseImportFiles, browseReview };', ctx);
  return { ctx, b: ctx.__b, els, store, docListeners, imports, cards };
}

console.log('\nA. The sites');
{
  const { b } = makeContext();
  eq(b.BROWSE_SITES.map(s => s.name), ['AI Character Cards', 'Character Tavern'], 'the two sites that let themselves be shown inside another page');
  ok(b.BROWSE_SITES.every(s => /^https:\/\/[a-z0-9.-]+\//.test(s.url)), 'each is an https address');
  ok(b.BROWSE_SITES.every(s => !/chub\.ai|pygmalion/i.test(s.url)), 'Chub and Pygmalion, which refuse to be shown inside a page, are not offered');
  ok(b.BROWSE_SITES.every(s => !/api|json/i.test(s.url)), 'each is the site a person visits, not an API');
}

console.log('\nB. Opening');
{
  const t = makeContext();
  t.b.openBrowseCards();
  ok(t.els['browse-modal'].classList.contains('open'), 'BROWSE CARDS opens the window');
  ok(t.els['browse-pick'].style.display === '' && t.els['browse-stage'].style.display === 'none', 'the first time, the person picks a site');
  eq(t.els['browse-frame'].getAttribute('src'), null, 'and nothing is loaded until they do');
  const pickButtons = t.els['browse-pick']._list.children;
  eq(pickButtons.map(x => x.children[0].textContent), ['AI Character Cards', 'Character Tavern'], 'both sites are offered, by name');
  eq(pickButtons.map(x => x.children[1].textContent), ['aicharactercards.com', 'character-tavern.com'], 'with where each is');
  pickButtons[1].fire('click');
  eq(t.els['browse-frame'].getAttribute('src'), 'https://character-tavern.com/search/cards', 'picking one shows it in the window');
  eq(t.store.get('gobbonet.browse.site'), 'tavern', 'the pick is kept on this device');
  const sb = t.els['browse-frame'].getAttribute('sandbox').split(' ');
  ok(sb.includes('allow-scripts') && sb.includes('allow-downloads') && sb.includes('allow-forms'), 'the site can run, sign in and download');
  ok(!sb.some(x => /top-navigation/.test(x)), 'but cannot move GobboNet\'s page away');
  eq(t.els['browse-frame'].getAttribute('referrerpolicy'), 'no-referrer', 'and is not told GobboNet\'s address');
  eq(t.els['browse-newtab'].href, 'https://character-tavern.com/search/cards', 'OPEN IN NEW TAB goes to the same site');
  const tabs = t.els['browse-tabs'].children;
  eq(tabs.map(x => x.getAttribute('aria-pressed')), ['false', 'true'], 'the tab of the site shown is marked');
  tabs[0].fire('click');
  eq(t.els['browse-frame'].getAttribute('src'), 'https://aicharactercards.com/', 'the other tab switches site');
  eq(t.store.get('gobbonet.browse.site'), 'aicc', 'and is remembered');
  ok(/moderated/i.test(t.els['browse-note'].textContent), 'a line says what the site is');
  t.b.closeBrowseCards();
  const t2 = makeContext({ store: [['gobbonet.browse.site', 'aicc']] });
  t2.b.openBrowseCards();
  eq(t2.els['browse-frame'].getAttribute('src'), 'https://aicharactercards.com/', 'next time it opens on the site picked last');
  const t3 = makeContext({ store: [['gobbonet.browse.site', 'https://evil.example/']] });
  t3.b.openBrowseCards();
  eq(t3.els['browse-frame'].getAttribute('src'), null, 'a stored value that is not one of the sites loads nothing');
}

console.log('\nC. Closing');
{
  const t = makeContext({ store: [['gobbonet.browse.site', 'aicc']] });
  t.b.openBrowseCards();
  t.b.closeBrowseCards();
  ok(!t.els['browse-modal'].classList.contains('open'), 'the window closes');
  eq(t.els['browse-frame'].getAttribute('src'), 'about:blank', 'and the frame is emptied, so the site gets nothing more');
  t.b.openBrowseCards();
  eq(t.els['browse-frame'].getAttribute('src'), 'https://aicharactercards.com/', 'opening again loads it again');
  const esc = t.docListeners.find(l => l.t === 'keydown');
  ok(esc && esc.cap === true, 'Escape is heard before the other panels\' handlers');
  let stopped = false;
  esc.f({ key: 'Escape', preventDefault() {}, stopImmediatePropagation() { stopped = true; } });
  ok(!t.els['browse-modal'].classList.contains('open') && stopped, 'Escape closes this window and stops there, so CAST stays open');
  stopped = false;
  esc.f({ key: 'Escape', preventDefault() {}, stopImmediatePropagation() { stopped = true; } });
  ok(!stopped, 'with the window closed, Escape is left to the others');
  t.b.openBrowseCards();
  t.els['browse-modal'].fire('click', { target: t.els['browse-modal'] });
  ok(!t.els['browse-modal'].classList.contains('open'), 'a click on the backdrop closes it');
}

console.log('\nD. Importing what was downloaded');
{
  const t = makeContext({ store: [['gobbonet.browse.site', 'aicc']] });
  t.b.openBrowseCards();
  const got = await t.b.browseImportFiles([{ name: 'Grub.png' }]);
  eq(got, 1, 'a card file goes through GobboNet\'s importer');
  eq(t.imports, ['Grub.png'], 'the same importer CAST\'s IMPORT CARD uses');
  ok(/Imported “Grub”/.test(t.els['browse-status'].textContent) && /switched off/.test(t.els['browse-status'].textContent), 'it says what came in, and that its code is off', t.els['browse-status'].textContent);
  ok(t.els['browse-review'].style.display === '', 'REVIEW IT is offered');
  t.b.browseReview();
  ok(!t.els['browse-modal'].classList.contains('open'), 'and closes the window onto the editor');
  t.b.openBrowseCards();
  eq(await t.b.browseImportFiles([{ name: 'A.png' }, { name: 'B.json' }]), 2, 'several at once, one after another');
  ok(/Imported 2 characters/.test(t.els['browse-status'].textContent), 'counted');
  eq(await t.b.browseImportFiles([{ name: 'bad.png' }]), 0, 'a file that does not import');
  ok(/did not import/.test(t.els['browse-status'].textContent), 'says so');
  // Dropping a file on the window.
  const files = [{ name: 'Dropped.charx' }];
  const types = ['Files'];
  t.els['browse-modal'].fire('dragenter', { dataTransfer: { types } });
  ok(t.els['browse-drop'].classList.contains('dragging') && t.els['browse-frame'].style.pointerEvents === 'none', 'dragging a file over the window lights the drop bar, and the frame lets it through');
  t.els['browse-modal'].fire('drop', { dataTransfer: { types, files } });
  await new Promise(r => setTimeout(r, 5));
  ok(t.imports.includes('Dropped.charx'), 'dropping it imports it');
  ok(!t.els['browse-drop'].classList.contains('dragging') && t.els['browse-frame'].style.pointerEvents === '', 'and the window goes back to normal');
  t.els['browse-modal'].fire('drop', { dataTransfer: { types: ['text/plain'], files: [] } });
  await new Promise(r => setTimeout(r, 5));
  eq(t.imports.length, 5, 'dropped text is not a card and is left alone');
  t.els['browse-file'].files = [{ name: 'Picked.png' }];
  t.els['browse-file'].fire('change');
  await new Promise(r => setTimeout(r, 5));
  ok(t.imports.includes('Picked.png') && t.els['browse-file'].value === '', 'IMPORT CARD under the window imports what is picked');
}

console.log('\nE. Wiring');
{
  ok(/<script src="js\/34-voice\.js"><\/script>\s*<script src="js\/35-browse-cards\.js"><\/script>/.test(HTML), 'the page loads js/35-browse-cards.js');
  const cast = HTML.slice(HTML.indexOf('id="char-modal"'), HTML.indexOf('importCharacterCard(this)'));
  ok(/id="browse-cards-btn"[^>]*onclick="openBrowseCards\(\)"/.test(cast), 'CAST has BROWSE CARDS, above IMPORT CARD');
  const win = HTML.slice(HTML.indexOf('id="browse-modal"'), HTML.indexOf('<!-- SCHEDULER MODAL -->'));
  for (const id of ['browse-frame', 'browse-tabs', 'browse-pick', 'browse-stage', 'browse-newtab', 'browse-drop', 'browse-file', 'browse-status', 'browse-review', 'browse-slow']) {
    ok(win.includes('id="' + id + '"'), 'the window has #' + id);
  }
  const frameTag = (win.match(/<iframe[^>]*>/) || [''])[0];
  ok(!/\ssrc=/.test(frameTag), 'the frame starts with nothing in it');
  ok(/sandbox="[^"]*allow-downloads[^"]*"/.test(frameTag) && !/top-navigation/.test(frameTag) && /referrerpolicy="no-referrer"/.test(frameTag), 'and is sandboxed in the markup too');
  ok(/rel="noopener noreferrer"/.test(win) && /target="_blank"/.test(win), 'OPEN IN NEW TAB opens a separate tab with no link back');
  ok(/\.browse-backdrop\s*\{\s*z-index:\s*105/.test(CSS), 'the window sits over CAST');
  ok(/BROWSE CARDS in CAST shows a character card site/.test(HTML), 'Privacy Status says what it does');
  ok(/CAST > BROWSE CARDS/.test(INFORMANT), 'the Informant knows where it is');
  ok(!/\bfetch\(|XMLHttpRequest|innerHTML|insertAdjacentHTML/.test(SRC), 'the module fetches nothing and builds nothing from HTML strings');
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
