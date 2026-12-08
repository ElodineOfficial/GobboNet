/**
 * Messages that survive tabbing (1.8.2, item 3: "all messages need better
 * protections for storing while tabbing so they don't get eaten").
 *
 * A message is safe once it is in IndexedDB or on the server. Both writes used
 * to wait on timers (IndexedDB 250 ms, the server 2 s) that a frozen page never
 * runs. These tests drive the REAL code with a fake IndexedDB in which a
 * transaction lands either when it is committed (tx.commit()) or when timers
 * run -- so "the page froze" is simply: timers stop.
 *
 *   A. js/05-persistence.js: saveNow commits at once, atomically with a
 *      device-local record, never resurrects a deleted chat; the full save
 *      waits on its timer and flushNow sends it; only dirty chats are written;
 *      a job is acknowledged only after a write that covers its reply.
 *   B. The hide flush (js/06-state-sync.js, js/24-boot.js): every hide, a
 *      waiting push goes with keepalive, none when nothing waits or a reply
 *      is still being written; freeze flushes too.
 *   C. Reply jobs (js/03-generation.js): the key is on disk before the POST, a
 *      POST whose answer was lost is found by its key, and the finished job is
 *      acknowledged after the reply is committed, not before.
 *   D. The turn record and REPLY NOW (js/10-chat.js).
 *   E. Schedules (js/22-scheduler.js): due once, after a frozen minute too,
 *      never for a minute the page was not there to see.
 *   F. Boot (js/24-boot.js): the notes are read first, a discarded page
 *      resumes first, persistent storage is asked for once.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const PERSIST = read('js/05-persistence.js');
const SYNC = read('js/06-state-sync.js');
const GEN = read('js/03-generation.js');
const CHAT = read('js/10-chat.js');
const SCHED = read('js/22-scheduler.js');
const BOOT = read('js/24-boot.js');
const DASH = read('js/13-dashboard.js');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + String(extra).slice(0, 700) : '')); }
};
const eq = (a, b, l) => ok(JSON.stringify(a) === JSON.stringify(b), l, 'got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b));
const between = (src, from, to, file) => {
  const a = src.indexOf(from), b = src.indexOf(to, a + 1);
  if (a < 0 || b < 0) { console.error(`could not locate ${JSON.stringify(from)} in ${file}`); process.exit(1); }
  return src.slice(a, b);
};
const settle = () => new Promise(r => setImmediate(r));
const copy = (x) => x === undefined ? undefined : structuredClone(x);

/* ---- a fake IndexedDB, and a clock that can stop -------------------------- */
function makeWorld() {
  const disk = { meta: new Map(), threads: new Map() };
  const log = [];                       // every transaction: { stores, puts, commit, landed }
  const timers = [];                    // pending setTimeout callbacks
  let frozen = false;
  const setT = (fn, ms) => { const t = { fn, ms, id: timers.length + 1 }; timers.push(t); return t.id; };
  const clearT = (id) => { const i = timers.findIndex(t => t.id === id); if (i >= 0) timers.splice(i, 1); };
  const runTimers = () => { if (frozen) return; while (timers.length) timers.shift().fn(); };
  const db = {
    transaction(names) {
      const stores = Array.isArray(names) ? names : [names];
      const staged = Object.fromEntries(stores.map(n => [n, new Map(disk[n])]));
      const rec = { stores, puts: [], commit: false, landed: false };
      log.push(rec);
      let done = false, aborted = false;
      const land = () => {
        if (done || aborted) return; done = true;
        for (const n of stores) disk[n] = staged[n];
        rec.landed = true;
        tx.oncomplete && tx.oncomplete();
      };
      const tx = {
        error: null,
        objectStore(n) {
          return {
            put(value, key) { staged[n].set(key ?? value.id, copy(value)); rec.puts.push(n + ':' + (key ?? value.id)); return {}; },
            delete(key) { staged[n].delete(key); rec.puts.push(n + ':-' + key); return {}; },
            clear() { staged[n].clear(); return {}; },
          };
        },
        // Committed: lands without waiting for the page to run anything else.
        commit() { rec.commit = true; queueMicrotask(land); },
        abort() { aborted = true; queueMicrotask(() => tx.onabort && tx.onabort()); },
      };
      // Not committed: lands when the event loop next gets to it -- which a
      // frozen page never does.
      setT(land, 0);
      return tx;
    }
  };
  return {
    disk, log, timers, db, setT, clearT, runTimers,
    freeze() { frozen = true; }, thaw() { frozen = false; },
  };
}

function persistence({ backend = 'idb' } = {}) {
  const w = makeWorld();
  const acks = [], pushes = [];
  const local = new Map();
  const c = {
    console: { log() {}, warn() {}, error() {} },
    setTimeout: w.setT, clearTimeout: w.clearT, structuredClone, queueMicrotask, Promise, JSON, Object, Array, Map, Set,
    Date, Math, String, Number, Error,
    STORAGE_KEY: 'state', LEGACY_STORAGE_KEY: 'legacy', STATE_SCHEMA_VERSION: 1,
    isQuotaError: () => false,
    localStorage: { getItem: k => local.get(k) ?? null, setItem: (k, v) => local.set(k, v), removeItem: k => local.delete(k),
                    get length() { return local.size; }, key: i => Array.from(local.keys())[i] },
    state: { threads: [], settings: { a: 1 }, activeThreadId: null },
    ackJob: (id) => acks.push(id),
    scheduleStateSync: () => pushes.push('scheduled'),
    syncEnabled: () => false,
    updateSyncIndicator() {},
  };
  c.globalThis = c;
  vm.createContext(c);
  vm.runInContext(PERSIST, c, { filename: 'js/05-persistence.js' });
  vm.runInContext(`STORAGE_BACKEND = ${JSON.stringify(backend)}; _idb = ${backend === 'idb' ? '__db' : 'null'};`,
    Object.assign(c, { __db: w.db }));
  c.getActiveThread = () => c.state.threads.find(t => t.id === c.state.activeThreadId) || null;
  return { c, w, acks, pushes, local, run: (s) => vm.runInContext(s, c) };
}
const chat = (id, n = 2) => ({ id, name: id, messages: Array.from({ length: n }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: 'm' + i })) });

/* ============================================================================ */
console.log('\n=== A. committed writes ===');
{
  const p = persistence();
  const t = chat('t1');
  p.c.state.threads = [t];
  p.w.freeze();                        // the page is frozen the moment after
  t.messages.push({ role: 'user', content: 'sent just before the app switch' });
  const done = p.c.saveNow(t);
  await settle();
  ok(p.w.disk.threads.get('t1') && p.w.disk.threads.get('t1').messages.length === 3,
     'saveNow lands with the page frozen: the message is on disk');
  ok(p.w.log[p.w.log.length - 1].commit, 'because it commits');
  eq(await done, true, 'and resolves once it has');

  // The old path, for contrast: the same save through saveState waits on a timer.
  t.messages.push({ role: 'user', content: 'a second one' });
  p.c.saveState();
  await settle();
  eq(p.w.disk.threads.get('t1').messages.length, 3, 'saveState alone waits on its 250 ms timer, which a frozen page never runs');
  p.c.flushNow();
  await settle();
  eq(p.w.disk.threads.get('t1').messages.length, 4, 'flushNow -- what hide and freeze run -- sends that full save now');
  ok(p.w.log[p.w.log.length - 1].commit, 'committed too');
}
{
  const p = persistence();
  const t = chat('t1');
  p.c.state.threads = [t];
  p.w.freeze();
  p.c.saveNow(t, { record: { name: 'turn-pending', value: { t1: { key: 'k1', kind: 'send' } } } });
  await settle();
  const last = p.w.log[p.w.log.length - 1];
  ok(last.puts.includes('threads:t1') && last.puts.includes('meta:local:turn-pending'),
     'a conversation and a device-local record go in one transaction', JSON.stringify(last.puts));
  eq(p.w.disk.meta.get('local:turn-pending'), { t1: { key: 'k1', kind: 'send' } }, 'and both land');
  p.c.saveNow(null, { record: { name: 'turn-pending', value: null } });
  await settle();
  ok(!p.w.disk.meta.has('local:turn-pending'), 'a null record is deleted');
}
{
  const p = persistence();
  const t = chat('t1');
  p.c.state.threads = [];               // deleted meanwhile
  await p.c.saveNow(t);
  ok(!p.w.disk.threads.has('t1'), 'saveNow never writes back a conversation deleted meanwhile');
  p.c.saveState({ skipServerSchedule: true, thread: t });
  await settle(); p.w.runTimers(); await settle();
  ok(!p.w.disk.threads.has('t1'), 'nor does the 2.5-second checkpoint');
}
{
  const p = persistence();
  const t = chat('t1');
  p.c.state.threads = [t];
  p.c.state.schedules = [{ id: 's1', time: '09:00', lastFired: 'today' }];
  p.w.freeze();
  await p.c.saveNow(t, { meta: true });
  const meta = p.w.disk.meta.get('app');
  ok(meta && meta.settings && meta._storageLayout === 1, 'saveNow({ meta: true }) writes the settings half in the same commit');
}
{
  // Dirty-only: a hide with nothing pending writes only what moved.
  const p = persistence();
  const lib = Array.from({ length: 30 }, (_, i) => chat('t' + i));
  p.c.state.threads = lib;
  p.c.saveState(); p.w.runTimers(); await settle();      // everything on disk once
  const before = p.w.log.length;
  p.c.flushNow(); await settle();
  eq(p.w.log.length, before, 'a hide with nothing changed writes nothing');
  lib[7].messages.push({ role: 'assistant', content: 'streamed since the last save' });
  p.c.markThreadDirty(lib[7]);
  p.c.flushNow(); await settle();
  const writes = p.w.log.slice(before);
  eq(writes.length, 1, 'a hide while a reply streams writes one transaction');
  eq(writes[0].puts, ['threads:t7'], 'holding only the conversation that moved, not the library');
  ok(writes[0].commit && p.w.disk.threads.get('t7').messages.length === 3, 'committed, with the new text');
  p.c.flushNow(); await settle();
  eq(p.w.log.length, before + 1, 'and is clean afterwards');
}
{
  // The conversation a turn is in is written even if nothing marked it.
  const p = persistence();
  const t = chat('t1');
  p.c.state.threads = [t];
  p.c.saveState(); p.w.runTimers(); await settle();
  p.c._turnLive = { threadId: 't1', key: 'k' };
  vm.runInContext('var _turnLive = globalThis._turnLive;', p.c);
  const before = p.w.log.length;
  p.c.flushNow(); await settle();
  ok(p.w.log.slice(before).some(x => x.puts.includes('threads:t1') && x.commit), 'flushNow writes the conversation a turn is running in');
}
{
  // Acknowledgements wait for a write that covers the reply.
  const p = persistence();
  const t = chat('t1');
  p.c.state.threads = [t];
  p.c.saveState();                                       // a snapshot taken BEFORE the reply settled
  p.c.ackJobAfterSave(t, 'job-1');                       // the reply settles: its job is queued
  p.w.runTimers(); await settle();
  eq(p.acks, [], 'a save whose snapshot was taken before the reply settled does not acknowledge its job');
  await p.c.saveNow(t);
  eq(p.acks, ['job-1'], 'a committed write taken after does');
  p.c.ackJobAfterSave(t, 'job-2');
  p.c.saveState({ skipServerSchedule: true, thread: t }); await settle(); p.w.runTimers(); await settle();
  eq(p.acks, ['job-1', 'job-2'], 'the 2.5-second checkpoint counts too, once committed');
  p.c.ackJobAfterSave(t, 'job-3');
  p.c.saveState(); p.w.runTimers(); await settle();
  eq(p.acks, ['job-1', 'job-2', 'job-3'], 'and so does a full save taken after');
  p.c.ackJobAfterSave(chat('gone'), 'job-4');
  p.c.saveState(); p.w.runTimers(); await settle();
  eq(p.acks.includes('job-4'), true, 'a full save covers a deleted conversation\'s job too');
}
{
  const p = persistence({ backend: 'localstorage' });
  const t = chat('t1');
  p.c.state.threads = [t];
  p.c.ackJobAfterSave(t, 'job-L');
  const done = await p.c.saveNow(t, { record: { name: 'turn-pending', value: { t1: { key: 'k' } } } });
  ok(done && JSON.parse(p.local.get('state')).threads[0].id === 't1', 'without IndexedDB, saveNow is the synchronous localStorage write');
  eq(JSON.parse(p.local.get('gobbonet_local_turn-pending')), { t1: { key: 'k' } }, 'and the record goes to localStorage');
  eq(p.acks, ['job-L'], 'acknowledging what it covers');
}

/* ============================================================================ */
console.log('\n=== A2. nothing is saved while the history is still being read (1.8.3) ===');
for (const backend of ['idb', 'localstorage']) {
  // While loadState() reads this device's history back, what is in memory is
  // the empty built-in state. A hide or a freeze in that window must not write
  // it over the real history -- on localStorage, the whole history at once.
  const p = persistence({ backend });
  p.local.set('state', JSON.stringify({ threads: [chat('kept')] }));
  p.run('stateLoading = true');
  p.c.state.threads = [];
  p.c.flushNow(); p.c.saveState(); p.c.saveState({ skipServerSchedule: true });
  await settle(); p.w.runTimers(); await settle();
  ok(p.w.log.length === 0 && JSON.parse(p.local.get('state')).threads.length === 1 && p.pushes.length === 0,
     backend + ': nothing is written, and nothing is scheduled, while the history is being read');
  p.run('stateLoading = false');
  p.c.state.threads = [chat('kept')];
  p.c.saveState(); p.w.runTimers(); await settle();
  ok(backend === 'idb' ? p.w.disk.threads.has('kept') : JSON.parse(p.local.get('state')).threads.length === 1,
     backend + ': and saving works again once it has been read');
}
ok(/stateLoading = true;\s*try \{ await loadStateFromStorage\(\); \}\s*finally \{ stateLoading = false; \}/.test(PERSIST),
   'loadState sets that for the length of the read, whatever happens in it');

/* ============================================================================ */
console.log('\n=== B. the hide flush ===');
{
  const exitSrc = between(SYNC, 'function flushBeforeExit(opts)', '\n/**', 'js/06-state-sync.js');
  const run = ({ beacon = false, push = false, pending = false, transient = false, inFlight = false, loading = false } = {}) => {
    const calls = [];
    const c = {
      syncBootSettled: !loading,   // 1.8.3: false until boot has loaded the page's own state
      flushNow: () => calls.push('flushNow'),
      syncEnabled: () => true,
      stateSyncWouldBeTransient: () => transient,
      stateSync: { pendingPush: pending, inFlight, pushTimer: 7 },
      clearTimeout: () => calls.push('clearTimer'),
      flushStateSync: (o) => { calls.push('flushStateSync:' + JSON.stringify(o)); return Promise.resolve(); },
      pushChangedConversations: (o) => { calls.push('push:' + JSON.stringify(o)); return Promise.resolve(); },
      commitPendingUndo: () => calls.push('commitUndo'),
    };
    vm.createContext(c); vm.runInContext(exitSrc, c);
    c.flushBeforeExit({ beacon, push });
    return calls;
  };
  eq(run({ push: true }), ['flushNow'], 'a hide always flushes, and with no push waiting sends nothing');
  eq(run({ push: true, pending: true }), ['flushNow', 'clearTimer', 'flushStateSync:{"keepalive":true}'],
     'a push already waiting goes on the hide, with keepalive');
  eq(run({ push: true, pending: true, transient: true }), ['flushNow'], 'but not while a reply is still being written');
  eq(run({ push: true, pending: true, inFlight: true }), ['flushNow'], 'nor on top of a push already in flight');
  eq(run({ beacon: true }), ['commitUndo', 'flushNow', 'push:{"keepalive":true}'], 'pagehide is as before: final UNDO, flush, keepalive push');
  eq(run({ beacon: true, loading: true }), ['commitUndo', 'flushNow'],
     'a page still loading its history sends nothing on pagehide (1.8.3; flushNow itself waits for the load)');
  eq(run({ push: true, pending: true, loading: true }), ['flushNow'], 'nor on a hide');
  ok(/visibilityState === 'hidden'\) flushBeforeExit\(\{ beacon: false, push: true \}\)/.test(BOOT) &&
     !/hidden' && isGenerating\) flushBeforeExit/.test(BOOT),
     'js/24-boot.js flushes on every hide, not only while a reply streams');
  ok(/addEventListener\('freeze', \(\) => flushBeforeExit\(\{ beacon: false \}\)\)/.test(BOOT), 'and on Chrome\'s freeze');
  ok(/async function flushStateSync\(opts\)/.test(SYNC) && /pushChangedConversations\(keepalive \? \{ keepalive: true \} : undefined\)/.test(SYNC),
     'flushStateSync passes keepalive through to the push');
  ok(/if \(typeof markThreadDirty === 'function'\) markThreadDirty\(thread\);/.test(GEN), 'a streaming reply marks its conversation dirty');
}

/* ============================================================================ */
console.log('\n=== C. reply jobs: the key on disk before the POST, the ack after the reply ===');
function generation({ postThrows = false, keyFound = true } = {}) {
  const events = [];
  const jobs = new Map();
  const c = {
    console: { log() {}, warn() {}, error() {} },
    Map, Set, Math, JSON, Object, Array, String, Number, Date, RegExp, Promise, Error, TypeError, Uint8Array, TextDecoder, TextEncoder,
    setTimeout, clearTimeout, encodeURIComponent, URL,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    crypto: { getRandomValues: (b) => { for (let i = 0; i < b.length; i++) b[i] = (i * 37 + 11) & 255; return b; } },
    isSecureContext: false, IS_SERVED: true, LLAMA_URL: '/llm',
    document: { visibilityState: 'visible' },
    state: { settings: {}, threads: [], activeThreadId: null },
    activeModel: { thinkingFormat: 'none' },
    abortController: null,
    renderSidebar() {}, renderStreamingUpdate() {}, shouldPaintWhileStreaming: () => true,
    noteLocked() {}, cotTimeoutLimitMinutes: () => 0,
    extractToolCallDeltas: () => null,
    resolveSmartLimit: () => ({ enabled: false, tokens: 0 }),
    autoRerollRule: () => null,
    extractTokenFromLine: (line) => {
      const t = String(line).trim();
      if (!t.startsWith('data:') || t.includes('[DONE]')) return null;
      try { const d = JSON.parse(t.slice(5)).choices?.[0]?.delta?.content; return d ? { text: d, field: 'content' } : null; } catch { return null; }
    },
    saveNow: async (thread) => { events.push('saveNow:' + JSON.stringify(thread.pendingJob || null)); return true; },
    saveState: (o) => events.push('saveState' + (o && o.thread ? ':thread' : '')),
    ackJobAfterSave: (t, id) => events.push('ackAfterSave:' + id),
    markThreadDirty: () => {},
  };
  const sse = 'data: ' + JSON.stringify({ choices: [{ delta: { content: 'The reply.' } }] }) + '\ndata: [DONE]\n';
  c.privacyFetch = async (url, opts = {}) => {
    const u = new URL(String(url), 'http://x');
    const method = (opts.method || 'GET').toUpperCase();
    if (u.pathname === '/llm/jobs' && method === 'POST') {
      events.push('POST:' + (u.searchParams.get('key') ? 'key' : 'nokey'));
      const id = 'a'.repeat(32);
      jobs.set(id, { key: u.searchParams.get('key') });
      if (postThrows) throw new TypeError('Failed to fetch');
      return { ok: true, status: 202, json: async () => ({ id, status: 'running' }) };
    }
    if (u.pathname === '/llm/jobs' && method === 'GET') {
      events.push('lookup');
      const hit = [...jobs].find(([, j]) => j.key === u.searchParams.get('key'));
      if (!hit || !keyFound) return { ok: false, status: 404, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => ({ id: hit[0], status: 'running', size: 0, next: 0 }) };
    }
    if (method === 'DELETE') { events.push('DELETE'); return { ok: true, status: 200, json: async () => ({}) }; }
    // a poll
    return { ok: true, status: 200, json: async () => ({ id: 'x', status: 'done', size: sse.length, next: sse.length,
             chunk_b64: Buffer.from(sse).toString('base64') }) };
  };
  c.globalThis = c;
  vm.createContext(c);
  vm.runInContext(GEN, c, { filename: 'js/03-generation.js' });
  vm.runInContext('_wakeableSleep = () => Promise.resolve();', c);
  return { c, events };
}
{
  const g = generation();
  const thread = { id: 't1', messages: [] };
  const msg = { role: 'assistant', content: '' };
  thread.messages.push(msg);
  const out = await g.c.runGenerationStream(thread, msg, { messages: [] });
  const iSave = g.events.findIndex(e => /^saveNow:\{"key":/.test(e));
  const iPost = g.events.indexOf('POST:key');
  ok(iSave >= 0 && iPost > iSave, 'the job\'s key is committed with the reply slot before the POST goes out', g.events.join(' | '));
  ok(/^saveState:thread/.test(g.events[iPost + 1]), 'and the id is saved as soon as it arrives');
  eq(msg.content.trim(), 'The reply.', 'the reply arrives');
  ok(g.events.includes('ackAfterSave:' + 'a'.repeat(32)) && !g.events.includes('DELETE'),
     'the finished job is queued to be acknowledged after the reply is committed, not deleted at once');
  ok(!thread.pendingJob && !out.errored, 'and the breadcrumb is cleared');
}
{
  const g = generation({ postThrows: true });
  g.c.jobsAvailable = true;
  vm.runInContext('jobsAvailable = true;', g.c);
  const thread = { id: 't1', messages: [] };
  const msg = { role: 'assistant', content: '' };
  const out = await g.c.runGenerationStream(thread, msg, { messages: [] });
  eq(g.events.filter(e => e === 'POST:key').length, 1, 'a POST whose answer was lost is not sent again');
  ok(g.events.includes('lookup') && !out.errored && msg.content.trim() === 'The reply.', 'its key finds the job, and the reply arrives', g.events.join(' | '));
}
{
  const g = generation({ postThrows: true, keyFound: false });
  vm.runInContext('jobsAvailable = true;', g.c);
  const thread = { id: 't1', messages: [] };
  const msg = { role: 'assistant', content: '' };
  const out = await g.c.runGenerationStream(thread, msg, { messages: [] });
  ok(out.errored && !thread.pendingJob, 'a POST that never arrived is an error, with no breadcrumb left behind');
}

/* ============================================================================ */
console.log('\n=== D. the turn record and REPLY NOW ===');
function turns({ crumbs = null } = {}) {
  const writes = [], regen = [], toasts = [];
  const src = between(CHAT, 'function beginTurn(', 'function stopGeneration', 'js/10-chat.js')
            + between(CHAT, 'function applyVariantToMessage(msg)', '\n/**', 'js/10-chat.js');
  const c = {
    console: { log() {}, warn() {}, error() {} }, Object, JSON, Date, String, Map, Promise,
    isGenerating: false, turnPhase: '', _turnStopRequested: false,
    state: { threads: [], activeThreadId: null },
    newJobKey: (() => { let n = 0; return () => 'key' + (++n); })(),
    readLocalRecord: async () => crumbs,
    saveNow: async (thread, o) => { writes.push({ thread: thread && thread.id, msgs: thread && thread.messages.length, record: o && o.record ? JSON.parse(JSON.stringify(o.record.value)) : undefined }); return true; },
    saveState() {}, updateInputState() {}, renderLoreIndicator() {}, renderAutoContinueIndicator() {},
    renderMessages() {}, renderSidebar() {}, updateContextInfo() {},
    showModelSwitchToast: (m) => toasts.push(m),
    getActiveThread: () => c.state.threads.find(t => t.id === c.state.activeThreadId) || null,
    switchThread: (id) => { c.state.activeThreadId = id; },
    regenerateFromThread: (o) => { regen.push(o); },
  };
  vm.createContext(c); vm.runInContext(src, c);
  return { c, writes, regen, toasts };
}
{
  const T = turns();
  const thread = chat('t1'); thread.messages.push({ role: 'user', content: 'new' });
  T.c.state.threads = [thread];
  await T.c.turnCrumbsLoad();
  T.c.beginTurn(thread, { kind: 'send', search: true });
  const w = T.writes[0];
  ok(w && w.thread === 't1' && w.msgs === 3 && w.record.t1 && w.record.t1.kind === 'send' && w.record.t1.search === true,
     'beginTurn commits the message just added and a note of the turn, together', JSON.stringify(w));
  ok(T.c.isGenerating && T.c.turnPhase === 'prepare', 'and raises the turn guard');
  await T.c.turnCrumbEnd(thread);
  eq(T.writes[1].record, null, 'when the turn settles, the note goes in the same committed write');
  T.c.beginTurn(thread, { kind: 'send' });
  T.c.endTurnEarly(thread, {});
  eq(T.writes[T.writes.length - 1].record, null, 'a turn ended early (Stop, nobody to reply) leaves no note');
}
{
  // A page lost during the search or the lore pass: the note is all that is left.
  const T = turns({ crumbs: { t1: { key: 'k', kind: 'send', at: 1, search: true }, t2: { key: 'k2', kind: 'send', at: 1 },
                              t3: { key: 'k3', kind: 'regenerate', at: 1, reroll: true }, gone: { key: 'k4', kind: 'send', at: 1 } } });
  const asked = chat('t1'); asked.messages.push({ role: 'user', content: 'and then?' });
  const answered = chat('t2');                                       // the reply is there after all
  const reroll = chat('t3'); reroll.messages[1].variants = [{ content: 'm1' }, { content: '' }]; reroll.messages[1].activeVariant = 1; reroll.messages[1].content = '';
  T.c.state.threads = [asked, answered, reroll];
  T.c.state.activeThreadId = 't1';
  await T.c.resumeInterruptedTurns();
  ok(T.c.turnInterruptedFor('t1') && T.c.turnInterruptedFor('t1').search === true, 'an unanswered message with a note offers REPLY NOW');
  ok(!T.c.turnInterruptedFor('t2'), 'an answered one does not');
  ok(T.c.turnInterruptedFor('t3'), 'a reroll left empty does');
  const rec = T.writes[T.writes.length - 1].record;
  ok(rec && !rec.t2 && !rec.gone && rec.t1 && rec.t3, 'notes for answered or deleted chats are dropped', JSON.stringify(rec));
  eq(T.toasts.length, 1, 'and one toast says where to look');
  T.c.replyNow('t1');
  eq(T.regen[0], { withSearch: true, rerollIntoLastMessage: false, kind: 'send' }, 'REPLY NOW starts the turn again, with its web search');
  ok(!T.c.turnInterruptedFor('t1'), 'and the offer goes');
  T.c.dismissInterruptedTurn('t3');
  ok(reroll.messages[1].content === 'm1' && reroll.messages[1].variants.length === 1 && !T.c.turnInterruptedFor('t3'),
     'DISMISS puts back the reply a reroll had emptied');
}
{
  const T = turns({ crumbs: { t1: { key: 'k', kind: 'send', at: 1 } } });
  const live = chat('t1'); live.messages.push({ role: 'user', content: 'x' });
  T.c.state.threads = [live];
  await T.c.turnCrumbsLoad();
  T.c.beginTurn(live, { kind: 'send' });                         // this page's own turn
  await T.c.resumeInterruptedTurns();
  ok(!T.c.turnInterruptedFor('t1'), 'a turn this page is still running is never offered');
}
{
  const T = turns({ crumbs: { t1: { key: 'k', kind: 'send', at: 1 } } });
  const job = chat('t1'); job.messages.push({ role: 'user', content: 'x' }); job.pendingJob = { key: 'jk' };
  T.c.state.threads = [job];
  await T.c.resumeInterruptedTurns();
  ok(!T.c.turnInterruptedFor('t1'), 'nor one whose reply job is still being followed');
}
{
  const send = between(CHAT, 'async function sendMessage(overrideContent)', '\nfunction stopGeneration', 'js/10-chat.js');
  ok(/beginTurn\(thread, \{ kind: isProgrammatic \? 'continue' : 'send', search: !!\(searchEnabled && !isProgrammatic\) \}\)/.test(send),
     'sendMessage records the turn (a send, or an auto-continue post) when the message is added');
  ok(/saveState\(\);\s*\n(?:\s*\/\/[^\n]*\n)*\s*turnCrumbEnd\(thread\);/.test(send), 'and commits the settled reply with the note removed');
  const regen = between(CHAT, 'async function regenerateFromThread(options = {})', 'JOB RESUME', 'js/10-chat.js');
  ok(/beginTurn\(thread, \{/.test(regen) && /turnCrumbEnd\(thread\);/.test(regen), 'regenerateFromThread does the same');
  const resume = between(CHAT, 'async function resumePendingJobs()', '\n}\n', 'js/10-chat.js');
  ok(/findJobByKey\(thread\.pendingJob\.key\)/.test(resume), 'resume finds a reply by its key when the id never arrived');
  ok(/undoEmptyReplySlot\(thread\);/.test(resume), 'a reply that never started has its empty slot taken back');
  ok((resume.match(/resumeInterruptedTurns\(\)/g) || []).length >= 2, 'and every resume ends by offering REPLY NOW where due');
  ok(/turnInterruptedFor\(thread\.id\)/.test(DASH) && /REPLY NOW/.test(DASH) && /DISMISS/.test(DASH), 'the chat shows REPLY NOW and DISMISS under the message');
  ok(/\{ withSearch: schedRef\.useSearch, kind: 'schedule' \}/.test(SCHED), 'a schedule\'s turn is recorded as one');
}

/* ============================================================================ */
console.log('\n=== E. schedules ===');
function scheduler(pageStart) {
  let nowMs = pageStart;
  class FakeDate extends Date {
    constructor(...a) { if (a.length) super(...a); else super(nowMs); }
    static now() { return nowMs; }
  }
  const fired = [], saves = [];
  const src = between(SCHED, 'const SCHED_PAGE_START', '\n// Close modals', 'js/22-scheduler.js');
  const c = {
    console: { log() {}, warn() {}, error() {} }, Date: FakeDate, Map, Number, String, isNaN,
    isGenerating: false, serverConnected: true,
    state: { schedules: [], threads: [{ id: 't1', name: 'Daily', messages: [] }], activeThreadId: null },
    getActivePersona: () => ({ id: 'p' }),
    saveNow: (t, o) => { saves.push({ t: t.id, meta: !!(o && o.meta), msgs: t.messages.length }); return Promise.resolve(true); },
    saveState() {}, render() {}, scrollToBottom() {}, updateSchedCount() {},
    regenerateFromThread: (o) => { fired.push(o); return Promise.resolve(); },
  };
  vm.createContext(c); vm.runInContext(src, c);
  return { c, fired, saves, at: (ms) => { nowMs = ms; } };
}
const day = new Date(2026, 11, 2, 0, 0, 0).getTime();
const hm = (h, m, s = 0) => day + ((h * 60 + m) * 60 + s) * 1000;
{
  const S = scheduler(hm(8, 0));
  S.c.state.schedules = [{ id: 's1', time: '09:00', prompt: 'Good morning', threadId: 't1', recurring: 'daily', useSearch: false, lastFired: null }];
  S.at(hm(8, 59, 40)); S.c.checkSchedules();
  eq(S.fired.length, 0, 'not before its minute');
  S.at(hm(9, 0, 10)); S.c.checkSchedules();
  eq(S.fired.length, 1, 'in its minute, as before');
  ok(S.saves[0] && S.saves[0].meta && S.saves[0].msgs === 1, 'the message and lastFired are committed together before the reply starts');
  S.at(hm(9, 0, 40)); S.c.checkSchedules(); S.at(hm(13, 0)); S.c.checkSchedules();
  eq(S.fired.length, 1, 'once a day');
}
{
  const S = scheduler(hm(8, 0));
  S.c.state.schedules = [{ id: 's1', time: '09:00', prompt: 'Good morning', threadId: 't1', recurring: 'daily', lastFired: null }];
  S.at(hm(8, 59)); S.c.checkSchedules();
  // frozen from 8:59 to 9:07: no checks ran
  S.at(hm(9, 7)); S.c.checkSchedules();
  eq(S.fired.length, 1, 'a minute missed while the page was frozen fires on the next check or wake, once');
  S.at(hm(9, 8)); S.c.checkSchedules();
  eq(S.fired.length, 1, 'and only once');
}
{
  const S = scheduler(hm(8, 0));
  S.c.state.schedules = [{ id: 's1', time: '09:00', prompt: 'x', threadId: 't1', recurring: 'daily', lastFired: null }];
  S.c.isGenerating = true;
  S.at(hm(9, 0, 30)); S.c.checkSchedules();
  S.at(hm(9, 2)); S.c.checkSchedules();
  S.c.isGenerating = false;
  S.at(hm(9, 3)); S.c.checkSchedules();
  eq(S.fired.length, 1, 'a reply that ran past its minute no longer costs the schedule its day');
}
{
  const S = scheduler(hm(12, 0));           // opened at noon
  S.c.state.schedules = [{ id: 's1', time: '09:00', prompt: 'x', threadId: 't1', recurring: 'daily', lastFired: null }];
  S.at(hm(12, 0, 30)); S.c.checkSchedules();
  eq(S.fired.length, 0, 'a page opened at noon does not send the 9:00 one');
}
{
  const S = scheduler(hm(8, 0));
  S.at(hm(8, 1)); S.c.checkSchedules();     // the page has checked once
  S.at(hm(15, 0));
  S.c.state.schedules = [{ id: 'new', time: '09:00', prompt: 'x', threadId: 't1', recurring: 'daily', lastFired: null }];
  S.c.schedWatchFromNow('new');             // made at 15:00 for 9:00
  S.c.checkSchedules();
  eq(S.fired.length, 0, 'one made at 15:00 for 9:00 waits until tomorrow');
  S.c.state.schedules.push({ id: 'synced', time: '10:00', prompt: 'x', threadId: 't1', recurring: 'daily', lastFired: null });
  S.at(hm(15, 1)); S.c.checkSchedules();
  eq(S.fired.length, 0, 'and so does one that arrives from another device for a time already past');
}
{
  const S = scheduler(hm(9, 0, 5));          // opened during the minute
  S.c.state.schedules = [{ id: 's1', time: '09:00', prompt: 'x', threadId: 't1', recurring: 'daily', lastFired: null }];
  S.at(hm(9, 0, 35)); S.c.checkSchedules();
  eq(S.fired.length, 1, 'a page opened during the minute still sends it, as the old check did');
}
{
  const S = scheduler(hm(8, 0));
  S.c.state.schedules = [
    { id: 'a', time: '09:00', prompt: 'x', threadId: 't1', recurring: 'daily', lastFired: null },
    { id: 'b', time: '09:00', prompt: 'y', threadId: 't1', recurring: 'daily', lastFired: null }];
  S.at(hm(9, 5)); S.c.checkSchedules();
  eq(S.fired.length, 1, 'one per check: the second waits for the first reply');
  S.at(hm(9, 6)); S.c.checkSchedules();
  eq(S.fired.length, 2, 'then goes');
  ok(/checkSchedules\(\);/.test(between(BOOT, 'function handleAppWake(reason)', '\n}\n', 'js/24-boot.js')), 'a wake checks schedules at once');
}

// Two devices. Each page checks the schedules itself, and lastFired goes to
// the PC but never comes back from it; the chats do. A page that syncs pulls
// before it sends, and does not send what its chat already has.
const settleSched = async () => { for (let i = 0; i < 8; i++) await new Promise(r => setImmediate(r)); };
function syncedScheduler(pageStart, pull) {
  const S = scheduler(pageStart);
  S.pulls = [];
  S.c.stateSync = { lastReconcileAt: 0 };
  S.c.syncEnabled = () => true;
  S.c.setTimeout = setTimeout;
  S.c.reconcileWithServer = async (o) => {
    S.pulls.push(o);
    await null;
    if (pull) pull(S);
  };
  return S;
}
const pulledNothing = (S) => { S.c.stateSync.lastReconcileAt = S.c.Date.now(); };
{
  const S = syncedScheduler(hm(8, 0), pulledNothing);
  S.c.state.schedules = [{ id: 's1', time: '09:00', prompt: 'Good morning', threadId: 't1', recurring: 'daily', lastFired: null }];
  S.at(hm(8, 59)); S.c.checkSchedules();
  S.at(hm(11, 0)); S.c.checkSchedules();     // the phone slept from 8:59 to 11:00
  eq(S.fired.length, 0, 'a page that syncs does not send a schedule on a pull older than half a minute');
  ok(S.pulls.length === 1 && S.pulls[0].focus === 't1' && S.pulls[0].reason === 'schedule', 'it pulls first, that chat first');
  await settleSched();
  eq(S.fired.length, 1, 'and sends it once the pull shows the chat does not have it');
}
{
  // The PC sent it at 9:00:12; the phone, asleep then, pulls at 11:00 and finds it.
  const S = syncedScheduler(hm(8, 0), (S) => {
    S.c.state.threads[0].messages.push(
      { role: 'user', content: 'Good morning', scheduled: true, timestamp: hm(9, 0, 12) },
      { role: 'assistant', content: 'Morning!', timestamp: hm(9, 0, 30) });
    S.c.stateSync.lastReconcileAt = S.c.Date.now();
  });
  S.c.state.schedules = [{ id: 's1', time: '09:00', prompt: 'Good morning', threadId: 't1', recurring: 'once', lastFired: null }];
  S.at(hm(8, 59)); S.c.checkSchedules();
  S.at(hm(11, 0)); S.c.checkSchedules();
  await settleSched();
  eq(S.fired.length, 0, 'a schedule another device already sent is not sent again');
  eq(S.c.state.threads[0].messages.length, 2, 'and its message is not added twice');
  eq(S.c.state.schedules.length, 0, 'a one-time one is put away here too, as the sender did');
}
{
  const S = syncedScheduler(hm(8, 0), (S) => {
    S.c.state.threads[0].messages.push({ role: 'user', content: 'Good morning', scheduled: true, timestamp: hm(9, 0, 12) });
    S.c.stateSync.lastReconcileAt = S.c.Date.now();
  });
  S.c.state.schedules = [{ id: 's1', time: '09:00', prompt: 'Good morning', threadId: 't1', recurring: 'daily', lastFired: null }];
  S.at(hm(9, 0, 40)); S.c.checkSchedules();   // both awake: the PC's landed first
  await settleSched();
  eq(S.fired.length, 0, 'on time too: a page that pulls the other device\'s send in its minute does not send it again');
  eq(S.c.state.schedules[0].lastFired, new Date(hm(9, 0, 40)).toDateString(), 'and counts it as sent today');
  S.at(hm(9, 2)); S.c.checkSchedules(); await settleSched();
  eq(S.pulls.length, 1, 'and asks no more');
}
{
  const S = syncedScheduler(hm(8, 0), () => {});   // the pull does not get through
  S.c.state.schedules = [{ id: 's1', time: '09:00', prompt: 'x', threadId: 't1', recurring: 'daily', lastFired: null }];
  S.at(hm(9, 0, 10)); S.c.checkSchedules(); S.c.checkSchedules();
  await settleSched();
  eq(S.fired.length, 0, 'a pull that does not get through sends nothing');
  eq(S.pulls.length, 1, 'one pull at a time, and no loop: the next check asks again');
  S.at(hm(9, 0, 40)); S.c.checkSchedules(); await settleSched();
  eq(S.pulls.length, 2, 'the next check does');
  S.c.reconcileWithServer = async (o) => { S.pulls.push(o); S.c.stateSync.lastReconcileAt = S.c.Date.now(); };
  S.at(hm(9, 1, 10)); S.c.checkSchedules(); await settleSched();
  eq(S.fired.length, 1, 'and once one gets through, it is sent');
}
{
  const S = syncedScheduler(hm(8, 0), pulledNothing);
  S.c.state.schedules = [{ id: 's1', time: '09:00', prompt: 'Good morning', threadId: 't1', recurring: 'daily', lastFired: null }];
  S.c.state.threads[0].messages.push(
    { role: 'user', content: 'Good morning', scheduled: true, timestamp: hm(9, 0, 12) - 86400000 },   // yesterday's run
    { role: 'user', content: 'Good morning', timestamp: hm(9, 0, 5) });                               // typed, not sent by a schedule
  S.c.stateSync.lastReconcileAt = hm(9, 0, 20);
  S.at(hm(9, 0, 30)); S.c.checkSchedules();
  eq(S.pulls.length, 0, 'a pull from the last half minute is enough');
  eq(S.fired.length, 1, 'yesterday\'s run, and the same words typed by hand, do not count as today\'s');
}
{
  const S = syncedScheduler(hm(8, 0), pulledNothing);
  S.c.syncEnabled = () => false;
  S.c.state.schedules = [{ id: 's1', time: '09:00', prompt: 'x', threadId: 't1', recurring: 'daily', lastFired: null }];
  S.at(hm(9, 4)); S.c.checkSchedules();
  ok(S.fired.length === 1 && S.pulls.length === 0, 'a device that does not sync sends it with no pull');
}
{
  const recon = between(SYNC, 'async function reconcileWithServer(opts)', '\n}\n', 'js/06-state-sync.js');
  ok(recon.indexOf('const askedAt = Date.now();') < recon.indexOf('await fetchStateIndex()') &&
     /stateSync\.lastReconcileAt = askedAt;/.test(recon) &&
     recon.indexOf('stateSync.lastReconcileAt = askedAt;') > recon.indexOf('if (!idx) return;'),
     'a reconcile records when it asked the server, and only when it got an answer');
}

/* ============================================================================ */
console.log('\n=== F. boot ===');
{
  const boot = between(BOOT, 'window.GobboNet.ready = (async function boot() {', 'loadServerPresets()', 'js/24-boot.js');
  ok(boot.indexOf('await turnCrumbsLoad()') > boot.indexOf('await loadState()') && boot.indexOf('await loreCrumbsLoad()') > 0,
     'the notes of turns and lore passes are read right after the chats, before anything can start a turn');
  ok(/const _discarded = !!document\.wasDiscarded;/.test(BOOT) &&
     /if \(!initialStateError && _discarded\) \{\s*Promise\.resolve\(\)\.then\(\(\) => resumePendingJobs\(\)\)/.test(BOOT),
     'a page the browser discarded resumes what it left before pulling from the server, and says so');
  const ask = between(BOOT, 'async function requestPersistentStorage()', '\n}\n', 'js/24-boot.js') + '\n}\n';
  const run = async (persisted, asked) => {
    const calls = [];
    const store = new Map(asked ? [['gobbonet_local_persist_asked', '1']] : []);
    const c = { console: { log() {} }, localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
      navigator: { storage: { persisted: async () => persisted, persist: async () => { calls.push('persist'); return true; } } } };
    vm.createContext(c); vm.runInContext(ask, c); await c.requestPersistentStorage();
    return { calls, store };
  };
  const first = await run(false, false);
  ok(first.calls.length === 1 && first.store.get('gobbonet_local_persist_asked') === '1', 'persistent storage is asked for once');
  eq((await run(false, true)).calls, [], 'and never again');
  eq((await run(true, false)).calls, [], 'nor when it is already granted');
  ok(/requestPersistentStorage\(\);/.test(BOOT), 'boot asks');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
