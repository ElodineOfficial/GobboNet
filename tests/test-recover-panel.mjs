// DATA > RECOVER (1.8.3): the panel that puts chats back.
//
// Drives the real panel code in js/21-data.js against a small fake DOM and a
// fake server, and checks what it builds and what it sends:
//
//   A  a chat's name is text, never markup -- it is whatever someone typed
//   B  each button sends the request it says, to this device's sync target
//   C  with sync off, or no server, it says why there is nothing to show
//   D  it is wired into DATA, and its markup is where the page expects it
//
// The server half is internal/state/recovery_test.go; a real browser run is in
// the 1.8.3 changelog (docs/changelog/CHANGELOG-1.8.3-chat-rescue.md).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = n => fs.readFileSync(new URL('../' + n, import.meta.url), 'utf8');
let passed = 0, failed = 0;
async function check(name, fn) {
  try { await fn(); console.log('  ✓ ' + name); passed++; }
  catch (e) { console.log('  ✗ ' + name + '\n      ' + (e && e.message)); failed++; }
}

// ---- a fake DOM: just what the panel uses ---------------------------------
function el(tag) {
  const e = {
    tag, children: [], className: '', title: '', dataset: {}, listeners: {}, _text: '',
    set innerHTML(v) { if (v === '') this.children = []; else this._html = v; },
    get innerHTML() { return this._html || ''; },
    set textContent(v) { this._text = String(v); this.children = []; },
    get textContent() { return this._text + this.children.map(c => c.textContent).join(''); },
    appendChild(c) { this.children.push(c); return c; },
    addEventListener(type, fn) { this.listeners[type] = fn; },
    click() { return this.listeners.click && this.listeners.click(); },
  };
  return e;
}
const find = (root, pred, out = []) => { if (pred(root)) out.push(root); for (const c of root.children) find(c, pred, out); return out; };
const buttons = root => find(root, n => n.tag === 'button');
const button = (root, label) => buttons(root).find(b => b.textContent === label);

function panel({ sync = 'shared', served = true, trash = [], copies = [], diff = null } = {}) {
  const calls = [];
  const nodes = { 'recover-trash': el('div'), 'recover-copies': el('div'), 'recover-status': el('div') };
  const ctx = {
    console: { log() {}, warn() {}, error() {} }, Date, Math, JSON, Promise, encodeURIComponent, Array, Object,
    STATE_SYNC_AVAILABLE: served,
    syncIsOff: () => sync === 'off',
    stateSyncUrl: (s) => '/state' + (s || '') + (sync === 'profile' ? '?profile=phone' : ''),
    serverError: (resp, m) => new Error(m || 'HTTP ' + resp.status),
    _syncAgo: () => 'just now',
    confirm: () => true,
    reconcileWithServer: async () => { calls.push('reconcile'); },
    render: () => calls.push('render'),
    document: { getElementById: id => nodes[id] || null, createElement: tag => el(tag) },
    fetch: async (url, opts = {}) => {
      calls.push((opts.method || 'GET') + ' ' + url + (opts.body ? ' ' + opts.body : ''));
      let body = {};
      if (url.startsWith('/state/trash') && !opts.method) body = { keepDays: 7, items: trash };
      else if (url.startsWith('/state/copies/') && !opts.method) body = diff;
      else if (url.startsWith('/state/copies') && !opts.method) body = { keep: 3, copies };
      else if (url.includes('/restore')) body = { status: 'ok', name: 'Back', copy: false, restored: [{ id: 'x', name: 'x', copy: false }] };
      else body = { status: 'ok' };
      return { ok: true, status: 200, json: async () => body };
    },
  };
  const src = read('js/21-data.js');
  const code = src.slice(src.indexOf('function _recoverStatus('), src.indexOf('function closeDataManager()'));
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  return { ctx, nodes, calls };
}

const evil = '<img src=x onerror=alert(1)>';

console.log('\n=== A. a chat’s name is text ===');
await check('recently deleted: the name goes in as text, never as markup', async () => {
  const p = panel({ trash: [{ key: '1796746259126-0badc0de', id: 'x', name: evil, messages: 3, at: 1, why: 'deleted' }] });
  await p.ctx.renderRecoverPanel();
  const names = find(p.nodes['recover-trash'], n => n.className === 'ri-name');
  assert.equal(names.length, 1);
  assert.equal(names[0].textContent, evil);
  assert.equal(names[0].innerHTML, '', 'no markup was set');
  assert.ok(!/innerHTML\s*=\s*[^'"\s]/.test(read('js/21-data.js').slice(read('js/21-data.js').indexOf('function _recoverStatus('),
    read('js/21-data.js').indexOf('function closeDataManager()'))), 'the panel only ever clears with innerHTML');
});
await check('a daily copy’s missing chats: the same', async () => {
  const p = panel({ copies: [{ day: '2026-12-08', size: 4096, threads: 3 }],
                    diff: { day: '2026-12-08', missing: [{ id: 'm', name: evil, messages: 2 }], longer: [] } });
  await p.ctx.renderRecoverPanel();
  const holder = find(p.nodes['recover-copies'], n => n.className === 'recover-diff')[0];
  await p.ctx.showCopyDifferences('2026-12-08', holder);
  const names = find(holder, n => n.className === 'ri-name');
  assert.equal(names[0].textContent, evil);
});

console.log('\n=== B. each button sends what it says ===');
await check('PUT BACK restores that one chat, then this device looks', async () => {
  const p = panel({ sync: 'profile', trash: [{ key: '1796746259126-0badc0de', id: 'x', name: 'Chat X', messages: 3, at: 1, why: 'deleted' }] });
  await p.ctx.renderRecoverPanel();
  await button(p.nodes['recover-trash'], 'PUT BACK').click();
  assert.ok(p.calls.includes('POST /state/trash/1796746259126-0badc0de/restore?profile=phone'), p.calls.join(' | '));
  assert.ok(p.calls.indexOf('reconcile') > p.calls.findIndex(c => c.startsWith('POST')), 'and pulls it onto this device');
  assert.match(p.nodes['recover-status'].textContent, /Put back/);
});
await check('DELETE FOREVER and EMPTY delete, after asking', async () => {
  const p = panel({ trash: [{ key: '1796746259126-0badc0de', id: 'x', name: 'Chat X', messages: 3, at: 1, why: 'deleted' }] });
  await p.ctx.renderRecoverPanel();
  await button(p.nodes['recover-trash'], 'DELETE FOREVER').click();
  assert.ok(p.calls.includes('DELETE /state/trash/1796746259126-0badc0de'), p.calls.join(' | '));
  await button(p.nodes['recover-trash'], 'EMPTY').click();
  assert.ok(p.calls.includes('DELETE /state/trash'), p.calls.join(' | '));
  const q = panel({ trash: [{ key: '1796746259126-0badc0de', id: 'x', name: 'Chat X', messages: 3, at: 1, why: 'deleted' }] });
  q.ctx.confirm = () => false;
  await q.ctx.renderRecoverPanel();
  await button(q.nodes['recover-trash'], 'EMPTY').click();
  assert.ok(!q.calls.some(c => c.startsWith('DELETE')), 'nothing is deleted when the answer is no');
});
await check('a daily copy: PUT BACK sends the chat’s id; a longer one comes back as a copy', async () => {
  const p = panel({ copies: [{ day: '2026-12-08', size: 4096, threads: 3 }],
                    diff: { day: '2026-12-08', missing: [{ id: 'm1', name: 'Gone', messages: 2 }, { id: 'm2', name: 'Also gone', messages: 1 }],
                            longer: [{ id: 'l', name: 'Shorter now', messages: 9, now: 2 }] } });
  await p.ctx.renderRecoverPanel();
  const holder = find(p.nodes['recover-copies'], n => n.className === 'recover-diff')[0];
  await button(p.nodes['recover-copies'], 'LOOK FOR MISSING CHATS').click();
  assert.ok(button(holder, 'PUT BACK AS A COPY'), 'the longer one is offered as a copy');
  await button(holder, 'PUT BACK ALL 2 MISSING').click();
  assert.ok(p.calls.includes('POST /state/copies/2026-12-08/restore {"ids":["m1","m2"]}'), p.calls.join(' | '));
});
await check('the reason a chat was kept is said plainly', async () => {
  const p = panel({ trash: [
    { key: '1796746259126-0badc0d1', id: 'a', name: 'A', messages: 1, at: 1, why: 'deleted' },
    { key: '1796746259126-0badc0d2', id: 'b', name: 'B', messages: 1, at: 1, why: 'left out' },
    { key: '1796746259126-0badc0d3', id: 'c', name: 'C', messages: 1, at: 1, why: 'backup deleted', live: true } ] });
  await p.ctx.renderRecoverPanel();
  const metas = find(p.nodes['recover-trash'], n => n.className === 'ri-meta').map(n => n.textContent);
  assert.match(metas[0], /deleted just now/);
  assert.match(metas[1], /left out of a whole-history upload/);
  assert.match(metas[2], /its backup was deleted/);
  assert.match(metas[2], /you have it again/);
});

console.log('\n=== C. nothing to show, and why ===');
await check('sync off: says so, and asks the server nothing', async () => {
  const p = panel({ sync: 'off' });
  await p.ctx.renderRecoverPanel();
  assert.match(p.nodes['recover-trash'].textContent, /DEVICE SYNC is off/);
  assert.deepEqual(p.calls, []);
});
await check('no server (a page opened from a file): says so', async () => {
  const p = panel({ served: false });
  await p.ctx.renderRecoverPanel();
  assert.match(p.nodes['recover-trash'].textContent, /nothing kept to recover/);
  assert.deepEqual(p.calls, []);
});
await check('nothing kept: says so', async () => {
  const p = panel();
  await p.ctx.renderRecoverPanel();
  assert.match(p.nodes['recover-trash'].textContent, /Nothing deleted from this history in the last 7 days/);
  assert.match(p.nodes['recover-copies'].textContent, /None yet/);
});

console.log('\n=== D. wired in ===');
await check('DATA opens it, and the page has its section', () => {
  const data = read('js/21-data.js');
  const open = data.slice(data.indexOf('function openDataManager()'), data.indexOf('function openDataManager()') + 600);
  assert.match(open, /renderRecoverPanel\(\)/);
  const html = read('chat.html');
  for (const id of ['recover-section', 'recover-trash', 'recover-copies', 'recover-status', 'tip-recover']) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.ok(html.indexOf('id="recover-section"') > html.indexOf('DEVICE SYNC') &&
            html.indexOf('id="recover-section"') < html.indexOf('&#128465; PURGE'), 'between DEVICE SYNC and PURGE');
  assert.match(html, /keeps deleted chats for <strong>7 days<\/strong>/, 'the 7 days, as the server keeps them');
  assert.match(html, /last <strong>3 days<\/strong>/, 'and the 3 daily copies');
  const go = read('internal/state/recovery.go');
  assert.match(go, /TrashDays = 7\b/);
  assert.match(go, /DailyCopies = 3\b/);
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
