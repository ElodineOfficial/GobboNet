// A chat is never deleted by sync unless somebody deleted that chat (1.8.3).
//
// On 2026-12-08 a phone lost every chat. The page pushed on its way out
// (pagehide) before it had read its own chats back from the browser's storage:
// with an empty list in memory and the sync ledger still naming every chat,
// "in the ledger but not here" read as "deleted here", and it sent a DELETE for
// each. The server removed them, and every device -- the phone too, on its next
// load -- then saw "unchanged here, gone from the server" and removed its copy.
//
//   A  a page that has not loaded its chats sends nothing (the incident itself)
//   B  only a chat deleted on purpose here is deleted on the server
//   C  a device removes its copy only when the server says that chat was deleted
//   D  what a deliberate delete still does: UNDO, purge, a full-backup import
//   E  a chat missing from this device for any other reason comes back
//
// Drives the real js/06-state-sync.js against an in-memory server that keeps
// the real protocol's rules, including the record of deletions the 1.8.3 server
// keeps (index.deleted). internal/state tests the server half.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = n => fs.readFileSync(new URL('../js/' + n, import.meta.url), 'utf8');
let passed = 0, failed = 0;
async function check(name, fn) {
  try { await fn(); console.log('  ✓ ' + name); passed++; }
  catch (e) { console.log('  ✗ ' + name + '\n      ' + (e && e.message)); failed++; }
}
const settle = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };

// ---- an in-memory state server with the protocol's rules -----------------
function stateServer(opts = {}) {
  let doc = null, n = 0, mtime = 1700000000000;
  const calls = [];
  const tombstones = new Map();      // id -> { id, at }: the server's record of deletions
  const etag = () => '"e' + (++n) + '"';
  const ok = (status, body, headers = {}) => ({
    ok: status >= 200 && status < 300, status,
    headers: { get: k => headers[k] || (k === 'X-State-Protocol' ? '2' : null) },
    json: async () => body, text: async () => JSON.stringify(body)
  });
  const index = () => {
    const out = {
      documentEtag: doc.etag, meta: doc.metaEtag, mtime: doc.mtime,
      threads: [...doc.threads.values()].map(t => ({ id: t.id, etag: t.etag, messages: t.body.messages.length, bytes: 1 }))
    };
    // A server older than 1.8.3 has no such field at all.
    if (!opts.noTombstones) out.deleted = [...tombstones.values()];
    return out;
  };
  const srv = {
    calls, tombstones, get doc() { return doc; },
    // The server losing chats without anybody deleting them: a whole-history
    // upload from a device that did not have them, a file restored by hand.
    lose(...ids) { for (const id of ids) doc.threads.delete(id); doc.etag = etag(); doc.mtime = ++mtime; },
    async fetch(url, o = {}) {
      const u = new URL(url, 'http://local'); const method = o.method || 'GET';
      const h = o.headers || {}; const path = u.pathname;
      calls.push(method + ' ' + path + (h['If-None-Match'] ? ' INM' : h['If-Match'] ? ' IM' : ''));
      if (path === '/state/info') return doc ? ok(200, { size: 1000, mtime: doc.mtime }) : ok(404, {});
      if (path === '/state/index') return doc ? ok(200, index()) : ok(404, {});
      if (path === '/state' && method === 'PUT') {
        if (h['If-None-Match'] === '*' && doc) return ok(412, { etag: doc.etag });
        if (h['If-Match'] && (!doc || h['If-Match'] !== doc.etag)) return ok(412, { etag: doc && doc.etag });
        const body = JSON.parse(o.body);
        doc = { threads: new Map(), metaEtag: etag(), etag: etag(), mtime: ++mtime, meta: body.settings };
        for (const t of body.threads || []) { doc.threads.set(t.id, { id: t.id, etag: etag(), body: t }); tombstones.delete(t.id); }
        return ok(200, { status: 'ok', mtime: doc.mtime });
      }
      let m = path.match(/^\/state\/threads\/([^/]+)$/);
      if (m && method === 'PUT') {
        const id = decodeURIComponent(m[1]); const cur = doc && doc.threads.get(id);
        if (h['If-None-Match'] === '*' && cur) return ok(412, { etag: cur.etag, messages: cur.body.messages.length });
        if (h['If-Match'] && (!cur || h['If-Match'] !== cur.etag)) return ok(412, { etag: cur && cur.etag });
        const t = { id, etag: etag(), body: JSON.parse(o.body) };
        doc.threads.set(id, t); doc.etag = etag(); doc.mtime = ++mtime;
        tombstones.delete(id);       // alive again
        return ok(200, { etag: t.etag, messages: t.body.messages.length, mtime: doc.mtime });
      }
      m = path.match(/^\/state\/threads\/([^/]+)\/append$/);
      if (m && method === 'POST') {
        const cur = doc && doc.threads.get(decodeURIComponent(m[1]));
        if (!cur || h['If-Match'] !== cur.etag) return ok(412, { etag: cur && cur.etag });
        cur.body = { ...cur.body, messages: cur.body.messages.concat(JSON.parse(o.body)) };
        cur.etag = etag(); doc.etag = etag(); doc.mtime = ++mtime;
        return ok(200, { etag: cur.etag, messages: cur.body.messages.length, mtime: doc.mtime });
      }
      m = path.match(/^\/state\/threads\/([^/]+)$/);
      if (m && method === 'DELETE') {
        if (srv.hangDeletes) return new Promise(() => {});   // the page is gone: no answer ever arrives
        const id = decodeURIComponent(m[1]); const cur = doc && doc.threads.get(id);
        // As internal/state does: the precondition is checked first, so a
        // conditional delete of a chat it does not hold is a 412 that names
        // no version, not a 404.
        if (!cur) return h['If-Match'] ? ok(412, { error: 'no such resource' }) : ok(404, {});
        if (h['If-Match'] && h['If-Match'] !== '*' && h['If-Match'] !== cur.etag) return ok(412, { etag: cur.etag });
        doc.threads.delete(id); doc.etag = etag(); doc.mtime = ++mtime;
        tombstones.set(id, { id, at: mtime });
        return ok(200, { status: 'ok', mtime: doc.mtime });
      }
      if (m && method === 'GET') {
        const cur = doc && doc.threads.get(decodeURIComponent(m[1]));
        return cur ? ok(200, cur.body, { ETag: cur.etag }) : ok(404, {});
      }
      if (path === '/state/meta' && method === 'PUT') {
        if (h['If-None-Match'] === '*' && doc) return ok(412, { etag: doc.metaEtag });
        if (h['If-Match'] && h['If-Match'] !== doc.metaEtag) return ok(412, { etag: doc.metaEtag });
        doc.meta = JSON.parse(o.body).settings;
        doc.metaEtag = etag(); doc.etag = etag(); doc.mtime = ++mtime;
        return ok(200, { etag: doc.metaEtag, mtime: doc.mtime });
      }
      return ok(404, {});
    }
  };
  return srv;
}

const chat = (id, n, extra) => ({ id, name: id, createdAt: 1, pinned: false, folderId: null, tags: [], forkSource: null,
  messages: Array.from({ length: n }, (_, i) => ({ role: 'user', content: id + i, timestamp: 1000 + i })), ...(extra || {}) });

// One page load. `store` is the browser's localStorage, shared by every page
// load of the same browser -- that is where the sync ledger lives, and why a
// page that has not read its chats yet still "remembers" all of them.
function page(srv, threads, store = new Map(), settings = { theme: 'mine' }) {
  const saves = [];
  const ctx = {
    console: { log() {}, warn() {}, error() {} }, IS_SERVED: true, isGenerating: false, TextEncoder,
    window: { location: { origin: 'http://local' }, innerWidth: 1000, addEventListener() {} },
    location: { reload() { throw new Error('unexpected reload'); }, href: 'http://local/' },
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    sessionStorage: { getItem: () => null, setItem() {} },
    document: { addEventListener() {}, getElementById: () => null, querySelector: () => null, visibilityState: 'visible' },
    state: { threads, settings, activeThreadId: null }, RUNTIME_MESSAGE_FIELDS: ['_reasoningDone', '_parseState', '_smartLimitAt'],
    STORAGE_BACKEND: 'localstorage',
    setTimeout: () => 1, clearTimeout() {}, setInterval() {}, clearInterval() {}, alert() {}, confirm: () => true, structuredClone,
    buildStateMeta: () => ({ settings: ctx.state.settings }),
    cleanThread: t => structuredClone(t),
    redactedSyncJson: () => JSON.stringify({ threads: ctx.state.threads, settings: ctx.state.settings }),
    getActiveThread: () => null,
    saveState: (o) => { saves.push(o || {}); },
    flushNow: () => {},
    fetch: (u, o) => srv.fetch(u, o)
  };
  vm.createContext(ctx);
  vm.runInContext(read('06-state-sync.js'), ctx);
  vm.runInContext('updateSyncIndicator = () => {};', ctx);
  const p = { ctx, store, saves, get: e => vm.runInContext(e, ctx) };
  // What js/24-boot.js does once the page has read its chats and settled the
  // server check. Before it, nothing may be written to the server.
  p.booted = () => { if (p.get('typeof settleSyncBoot') === 'function') p.get('settleSyncBoot()'); return p; };
  p.ids = () => p.ctx.state.threads.map(t => t.id).sort();
  return p;
}

// A device that has synced a, b and c before: the server holds them, and so
// does this browser's ledger.
async function syncedDevice(srv, store = new Map(), threads = [chat('a', 3), chat('b', 2), chat('c', 1)]) {
  const p = page(srv, threads, store).booted();
  p.get('invalidateLedger()');
  await p.ctx.pushChangedConversations();
  // A second device joining an existing backup learns its versions here.
  await p.ctx.reconcileWithServer();
  assert.deepEqual([...srv.doc.threads.keys()].sort(), threads.map(t => t.id).sort(), 'seeded');
  assert.deepEqual(Object.keys(p.get('currentLedger()').threads).sort(), threads.map(t => t.id).sort(), 'and the ledger knows them all');
  return p;
}
const serverIds = srv => [...srv.doc.threads.keys()].sort();
const deletesSince = (srv, at) => srv.calls.slice(at).filter(x => x.startsWith('DELETE'));
// A deliberate delete, the way js/09-threads.js deleteThread records it.
function deleteHere(p, id) {
  const doomed = p.ctx.state.threads.find(t => t.id === id);
  if (p.get('typeof noteChatsDeleted') === 'function') p.ctx.noteChatsDeleted([doomed]);
  p.ctx.state.threads = p.ctx.state.threads.filter(t => t.id !== id);
}

console.log('\n=== A. a page that has not loaded its chats sends nothing ===');
await check('the incident: leaving a page before its chats are read back deletes nothing', async () => {
  const srv = stateServer();
  const store = new Map();
  await syncedDevice(srv, store);
  const before = srv.calls.length;
  // The next visit. Its chats are still being read from the browser's storage
  // (a large history on a phone takes seconds), and the person leaves.
  const next = page(srv, [], store);
  next.ctx.flushBeforeExit({ beacon: true });
  await settle();
  assert.deepEqual(deletesSince(srv, before), [], 'DELETEs sent: ' + JSON.stringify(deletesSince(srv, before)));
  assert.deepEqual(serverIds(srv), ['a', 'b', 'c']);
});
await check('nor does a hidden tab, a freeze, or a push that was already queued', async () => {
  const srv = stateServer();
  const store = new Map();
  await syncedDevice(srv, store);
  const before = srv.calls.length;
  const next = page(srv, [], store);
  next.get('stateSync.pendingPush = true');
  next.ctx.flushBeforeExit({ beacon: false, push: true });
  next.ctx.flushBeforeExit({ beacon: false });
  await next.ctx.flushStateSync({ keepalive: true });
  await next.ctx.pushChangedConversations();
  await settle();
  assert.deepEqual(srv.calls.slice(before).filter(x => !x.startsWith('GET')), [], 'writes: ' + srv.calls.slice(before).join(', '));
});
await check('settings are not written over before the page has loaded them either', async () => {
  const srv = stateServer();
  const store = new Map();
  await syncedDevice(srv, store);
  // Before its own settings are read, a page holds the built-in defaults.
  const next = page(srv, [], store, { theme: 'default' });
  next.ctx.flushBeforeExit({ beacon: true });
  await settle();
  assert.equal(srv.doc.meta && srv.doc.meta.theme, 'mine', 'the server’s settings were replaced by defaults');
});
await check('once loaded, the queued change goes out', async () => {
  const srv = stateServer();
  const store = new Map();
  await syncedDevice(srv, store);
  const next = page(srv, [chat('a', 3), chat('b', 2), chat('c', 1)], store);
  next.ctx.state.threads[0].messages.push({ role: 'user', content: 'new', timestamp: 9000 });
  next.get('stateSync.pendingPush = true');
  await next.ctx.pushChangedConversations();      // still loading: held
  assert.equal(srv.doc.threads.get('a').body.messages.length, 3);
  next.booted();
  await next.ctx.pushChangedConversations();
  assert.equal(srv.doc.threads.get('a').body.messages.length, 4);
});

console.log('\n=== B. only a chat deleted here is deleted on the server ===');
await check('chats missing from memory for any reason other than a delete are not deleted', async () => {
  const srv = stateServer();
  const store = new Map();
  await syncedDevice(srv, store);
  const before = srv.calls.length;
  // A load that came up short: storage evicted a record, a read failed and
  // fell back to an older copy. The page is "loaded", but b and c are absent.
  const next = page(srv, [chat('a', 3)], store).booted();
  await next.ctx.pushChangedConversations();
  next.ctx.flushBeforeExit({ beacon: true });
  await settle();
  assert.deepEqual(deletesSince(srv, before), []);
  assert.deepEqual(serverIds(srv), ['a', 'b', 'c']);
});
await check('a chat deleted here is deleted on the server', async () => {
  const srv = stateServer();
  const p = await syncedDevice(srv);
  deleteHere(p, 'b');
  await p.ctx.pushChangedConversations();
  assert.deepEqual(serverIds(srv), ['a', 'c']);
  assert.ok(srv.tombstones.has('b'), 'and the server records that b was deleted');
  assert.deepEqual(Object.keys(p.get('currentLedger()').deleted || {}), [], 'the note is cleared once it is done');
});
await check('the record of a delete survives the page closing before it is sent', async () => {
  const srv = stateServer();
  const store = new Map();
  const p = await syncedDevice(srv, store);
  srv.hangDeletes = true;
  deleteHere(p, 'b');
  p.ctx.flushBeforeExit({ beacon: true });
  await settle();
  srv.hangDeletes = false;
  // The keepalive request never answered. The next visit sends it again.
  const next = page(srv, [chat('a', 3), chat('c', 1)], store).booted();
  await next.ctx.pushChangedConversations();
  assert.deepEqual(serverIds(srv), ['a', 'c']);
});
await check('leaving the page sends every deletion at once', async () => {
  const srv = stateServer();
  const p = await syncedDevice(srv);
  for (const id of ['a', 'b', 'c']) deleteHere(p, id);
  srv.hangDeletes = true;
  const before = srv.calls.length;
  p.ctx.pushChangedConversations({ keepalive: true });
  await settle();
  assert.equal(deletesSince(srv, before).length, 3, JSON.stringify(deletesSince(srv, before)));
});
await check('a chat deleted here but extended on another device comes back instead', async () => {
  const srv = stateServer();
  const p = await syncedDevice(srv);
  const other = await syncedDevice(srv, new Map());
  other.ctx.state.threads.find(t => t.id === 'b').messages.push({ role: 'user', content: 'more', timestamp: 7000 });
  await other.ctx.pushChangedConversations();
  deleteHere(p, 'b');
  await p.ctx.pushChangedConversations();
  assert.ok(srv.doc.threads.has('b'), 'the DELETE was refused: the version moved');
  await p.ctx.reconcileWithServer();
  assert.deepEqual(p.ids(), ['a', 'b', 'c'], 'brought back rather than dropped');
  await p.ctx.pushChangedConversations();
  assert.ok(srv.doc.threads.has('b'), 'and not deleted on the next push');
});

console.log('\n=== C. a device removes a chat only when the server says it was deleted ===');
await check('a chat the server lacks, with no record of a delete, is put back', async () => {
  const srv = stateServer();
  const p = await syncedDevice(srv);
  srv.lose('b', 'c');
  await p.ctx.reconcileWithServer();
  assert.deepEqual(p.ids(), ['a', 'b', 'c'], 'kept here');
  await p.ctx.pushChangedConversations();
  assert.deepEqual(serverIds(srv), ['a', 'b', 'c'], 'and uploaded again');
});
await check('a chat deleted on another device is removed here', async () => {
  const srv = stateServer();
  const a = await syncedDevice(srv);
  const b = await syncedDevice(srv, new Map());
  deleteHere(a, 'c');
  await a.ctx.pushChangedConversations();
  await b.ctx.reconcileWithServer();
  assert.deepEqual(b.ids(), ['a', 'b']);
});
await check('one with changes here that were never sent is kept, and re-created', async () => {
  const srv = stateServer();
  const a = await syncedDevice(srv);
  const b = await syncedDevice(srv, new Map());
  deleteHere(a, 'c');
  await a.ctx.pushChangedConversations();
  b.ctx.state.threads.find(t => t.id === 'c').messages.push({ role: 'user', content: 'unsent', timestamp: 8000 });
  await b.ctx.reconcileWithServer();
  assert.deepEqual(b.ids(), ['a', 'b', 'c']);
  await b.ctx.pushChangedConversations();
  assert.ok(srv.doc.threads.has('c'));
  assert.ok(!srv.tombstones.has('c'), 'alive again on the server');
});
await check('a server that keeps no record of deletes never causes one', async () => {
  const srv = stateServer({ noTombstones: true });
  const a = await syncedDevice(srv);
  const b = await syncedDevice(srv, new Map());
  deleteHere(a, 'c');
  await a.ctx.pushChangedConversations();
  await b.ctx.reconcileWithServer();
  assert.deepEqual(b.ids(), ['a', 'b', 'c'], 'kept: without the record it cannot tell a delete from a loss');
});
await check('the incident end to end: the other devices keep their chats', async () => {
  const srv = stateServer();
  const phoneStore = new Map();
  await syncedDevice(srv, phoneStore);
  const pc = await syncedDevice(srv, new Map());
  page(srv, [], phoneStore).ctx.flushBeforeExit({ beacon: true });   // the phone, leaving mid-load
  await settle();
  await pc.ctx.reconcileWithServer();
  assert.deepEqual(pc.ids(), ['a', 'b', 'c'], 'the PC');
  const phone = page(srv, [chat('a', 3), chat('b', 2), chat('c', 1)], phoneStore).booted();
  await phone.ctx.reconcileWithServer();
  assert.deepEqual(phone.ids(), ['a', 'b', 'c'], 'the phone, on its next load');
});

console.log('\n=== D. deliberate deletes still work ===');
await check('UNDO inside the window: nothing is deleted anywhere', async () => {
  const srv = stateServer();
  const p = await syncedDevice(srv);
  const doomed = p.ctx.state.threads.find(t => t.id === 'b');
  deleteHere(p, 'b');
  p.ctx.state.threads.push(doomed);                         // UNDO puts it back
  p.ctx.forgetChatsDeleted(['b']);
  await p.ctx.pushChangedConversations();
  assert.deepEqual(serverIds(srv), ['a', 'b', 'c']);
  assert.deepEqual(Object.keys(p.get('currentLedger()').deleted || {}), []);
});
await check('a chat put back by any other route is not deleted either', async () => {
  const srv = stateServer();
  const p = await syncedDevice(srv);
  const doomed = p.ctx.state.threads.find(t => t.id === 'b');
  deleteHere(p, 'b');
  p.ctx.state.threads.push(doomed);                         // re-imported, say, without the UNDO path
  await p.ctx.pushChangedConversations();
  assert.deepEqual(serverIds(srv), ['a', 'b', 'c']);
});
await check('a purge deletes every chat on the server', async () => {
  const srv = stateServer();
  const p = await syncedDevice(srv);
  p.ctx.noteChatsDeleted(p.ctx.state.threads.map(t => t.id));
  p.ctx.state.threads = [];
  await p.ctx.pushChangedConversations();
  assert.deepEqual(serverIds(srv), []);
});
await check('a delete with no version on record waits for the server’s, then goes', async () => {
  const srv = stateServer();
  const store = new Map();
  await syncedDevice(srv, store);
  // A fresh ledger (after a restore, say) knows no versions yet.
  const p = page(srv, [chat('a', 3), chat('b', 2), chat('c', 1)], store).booted();
  p.get('invalidateLedger()');
  p.get('currentLedger().seeded = true');
  deleteHere(p, 'b');
  await p.ctx.pushChangedConversations();
  await p.ctx.reconcileWithServer();
  await p.ctx.pushChangedConversations();
  assert.deepEqual(serverIds(srv), ['a', 'c']);
  assert.deepEqual(p.ids(), ['a', 'c'], 'and it is not pulled back in the meantime');
});
await check('… unless the server’s copy is not the one deleted here: then it comes back', async () => {
  const srv = stateServer();
  const store = new Map();
  await syncedDevice(srv, store);
  const other = await syncedDevice(srv, new Map());
  const p = page(srv, [chat('a', 3), chat('b', 2), chat('c', 1)], store).booted();
  p.get('invalidateLedger()');
  p.get('currentLedger().seeded = true');
  deleteHere(p, 'b');
  other.ctx.state.threads.find(t => t.id === 'b').messages.push({ role: 'user', content: 'unseen here', timestamp: 7000 });
  await other.ctx.pushChangedConversations();
  await p.ctx.reconcileWithServer();
  await p.ctx.pushChangedConversations();
  assert.ok(srv.doc.threads.has('b'), 'not deleted: it holds a message this device never saw');
  assert.deepEqual(p.ids(), ['a', 'b', 'c']);
});
await check('deleted here and on another device as well: done, with no conflict left behind', async () => {
  const srv = stateServer();
  const a = await syncedDevice(srv);
  const b = await syncedDevice(srv, new Map());
  deleteHere(b, 'c');
  await b.ctx.pushChangedConversations();
  deleteHere(a, 'c');
  await a.ctx.pushChangedConversations();
  assert.deepEqual(Object.keys(a.get('currentLedger().deleted')), []);
  assert.notEqual(a.get('stateSync.status'), 'conflict');
});
await check('keeping this device over the backup sends its deletes first, so they count as deletes', async () => {
  const srv = stateServer();
  const a = await syncedDevice(srv);
  const b = await syncedDevice(srv, new Map());
  deleteHere(a, 'b');
  a.get('invalidateLedger(undefined, true)');        // "Keep this device's data and overwrite the backup"
  await a.ctx.pushChangedConversations();
  assert.deepEqual(serverIds(srv), ['a', 'c']);
  assert.ok(srv.tombstones.has('b'), 'recorded as deleted, not merely left out of the upload');
  await b.ctx.reconcileWithServer();
  assert.deepEqual(b.ids(), ['a', 'c'], 'so the other device drops it instead of putting it back');
});
await check('a chat the upload merely left out is put back by the device that has it', async () => {
  const srv = stateServer();
  const a = await syncedDevice(srv);
  const b = await syncedDevice(srv, new Map(), [chat('a', 3), chat('b', 2), chat('c', 1)]);
  // A third device with only "a" keeps its data over the backup.
  const c = page(srv, [chat('a', 3)], new Map()).booted();
  c.get('invalidateLedger(undefined, true)');
  await c.ctx.pushChangedConversations();
  assert.deepEqual(serverIds(srv), ['a']);
  await b.ctx.reconcileWithServer();
  await b.ctx.pushChangedConversations();
  assert.deepEqual(b.ids(), ['a', 'b', 'c']);
  assert.deepEqual(serverIds(srv), ['a', 'b', 'c']);
  await a.ctx.reconcileWithServer();
  assert.deepEqual(a.ids(), ['a', 'b', 'c']);
});

await check('a chat created and deleted here before it was ever sent leaves no note behind', async () => {
  const srv = stateServer();
  const p = await syncedDevice(srv);
  p.ctx.state.threads.push(chat('brief', 1));
  deleteHere(p, 'brief');
  await p.ctx.pushChangedConversations();
  await p.ctx.reconcileWithServer();
  assert.deepEqual(Object.keys(p.get('currentLedger().deleted')), []);
  assert.deepEqual(serverIds(srv), ['a', 'b', 'c']);
});
await check('with sync off there is nobody to tell, so nothing is noted', async () => {
  const store = new Map([['gobbonet_sync_target', JSON.stringify({ mode: 'off', profile: '' })]]);
  const p = page(stateServer(), [chat('a', 1)], store).booted();
  deleteHere(p, 'a');
  assert.equal(store.has('gobbonet_sync_ledger') ? Object.keys(JSON.parse(store.get('gobbonet_sync_ledger')).byTarget.off?.deleted || {}).length : 0, 0);
});

console.log('\n=== E. a chat missing here comes back ===');
await check('a chat the ledger knows, missing here and not deleted here, is pulled back', async () => {
  const srv = stateServer();
  const store = new Map();
  await syncedDevice(srv, store);
  const p = page(srv, [chat('a', 3)], store).booted();
  await p.ctx.reconcileWithServer();
  assert.deepEqual(p.ids(), ['a', 'b', 'c']);
});
await check('a ledger from 1.8.2 (no record of deletes) is read without deleting anything', async () => {
  const srv = stateServer();
  const store = new Map();
  await syncedDevice(srv, store);
  const raw = JSON.parse(store.get('gobbonet_sync_ledger'));
  for (const L of Object.values(raw.byTarget)) delete L.deleted;
  store.set('gobbonet_sync_ledger', JSON.stringify(raw));
  const before = srv.calls.length;
  const p = page(srv, [chat('a', 3)], store).booted();
  await p.ctx.pushChangedConversations();
  await p.ctx.reconcileWithServer();
  assert.deepEqual(deletesSince(srv, before), []);
  assert.deepEqual(p.ids(), ['a', 'b', 'c']);
});

console.log('\n=== F. every way to delete a chat on purpose records it ===');
await check('deleteThread, PURGE and a full-backup import each note what they delete', () => {
  const threads = read('09-threads.js');
  const data = read('21-data.js');
  const del = threads.slice(threads.indexOf('function deleteThread('), threads.indexOf('function switchThread('));
  assert.match(del, /noteChatsDeleted\(\[doomed\]\)/, 'deleteThread');
  assert.match(del, /forgetChatsDeleted\(\[id\]\)/, 'and its UNDO takes it back');
  const purge = data.slice(data.indexOf('async function purgeData('));
  assert.ok((purge.match(/noteChatsDeleted\(/g) || []).length >= 2, 'PURGE threads and PURGE ALL');
  const imp = data.slice(data.indexOf('function importData('), data.indexOf('function _purgeSnapshot('));
  assert.match(imp, /noteChatsDeleted\(/, 'a full-backup import, for the chats it replaces');
});
await check('nothing else in the page removes a chat from the list', () => {
  // A new way to remove one must decide whether it is a delete, and say so.
  const allowed = {
    '05-persistence.js': ['state.threads = saved.threads || [];'],
    '06-state-sync.js': ['state.threads = state.threads.filter(t => t.id !== id);'],
    '09-threads.js': ['state.threads = state.threads.filter(t => t.id !== id);'],
    '21-data.js': ['state.threads = [...state.threads, ...newThreads];', 'state.threads        = data.threads        || [];',
                   'state.threads = [];', 'state.threads        = [];']
  };
  for (const f of fs.readdirSync(new URL('../js/', import.meta.url)).filter(f => f.endsWith('.js'))) {
    const lines = read(f).split('\n').map(l => l.trim()).filter(l => /state\.threads\s*=[^=]/.test(l) && !l.startsWith('//') && !l.startsWith('*'));
    for (const l of lines) assert.ok((allowed[f] || []).includes(l), f + ': ' + l);
  }
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
