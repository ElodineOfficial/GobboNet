/**
 * Lore passes as detached jobs (1.8.2, item 2: "lore not firing while tabbed
 * out").
 *
 * Drives the REAL lore code (js/07-prompt.js), the REAL job transport
 * (js/03-generation.js) and the REAL buildContextMessages (js/08-rag.js)
 * against a fake /llm/jobs server and an in-memory stand-in for this device's
 * storage. What is pinned:
 *
 *   A. A pass is a job: the breadcrumb and the held messages are committed
 *      BEFORE the POST, the POST carries kind=lore, the key and the lore
 *      timeout, and the page runs no timer of its own.
 *   B. How a pass ends: stored; failed the model's way (gap marker, as
 *      before); interrupted (no gap marker, lore untouched) -- superseded,
 *      Stop, model not loadable, server restarted.
 *   C. The 400 re-fit and the short-entry reroll are new jobs, under new keys.
 *   D. No jobs route, or a lost POST answer: the direct stream, or the key.
 *   E. buildContextMessages holds, then archives only what the pass stored;
 *      an interrupted pass leaves every message live.
 *   F. Coming back: a finished pass is replayed and folded in, a running one
 *      followed, a lost one let go, a stale one let go, a moved-on
 *      conversation left alone, a borrowed model put back, and boot, wake and
 *      Send never fold one pass twice.
 *   G. The turn guard and Stop (source and small functional checks).
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const GEN = read('js/03-generation.js');
const PROMPT = read('js/07-prompt.js');
const RAG = read('js/08-rag.js');
const CHAT = read('js/10-chat.js');
const SYNC = read('js/06-state-sync.js');
const PERSIST = read('js/05-persistence.js');
const DASH = read('js/13-dashboard.js');
const THREADS = read('js/09-threads.js');
const DATA = read('js/21-data.js');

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
const tick = (ms = 0) => new Promise(r => setTimeout(r, ms));

/* ---- the fake /llm/jobs server --------------------------------------------

   Each POST takes the next entry of `plan`:
     { text }                       done, with this reply as an SSE stream
     { upstream: 400 }              the model server refused it
     { cause: 'superseded' }        cancelled: a newer generation took the model
     { cause: 'expired' }           its runtime limit
     { cause: 'not_ready' }         the model could not be loaded
     { interrupted: true }          the server stopped
     { hold: true, text }           running until cancelled (or released)
     { runningPolls: n, text }      running for n polls, then done
   and { dropAnswer: true } on any entry makes the POST throw after creating
   the job, as a page that slept through the answer sees it. */
function sse(text) {
  return text.split(' ').map(w => 'data: ' + JSON.stringify({ choices: [{ delta: { content: w + ' ' } }] }) + '\n').join('')
    + 'data: [DONE]\n';
}
function makeServer({ nCtx = 32768, jobsRoute = true } = {}) {
  const srv = { plan: [], jobs: new Map(), byKey: new Map(), events: [], posts: [], acks: [], cancels: [], direct: [], seq: 0 };
  const b64 = (u8) => Buffer.from(u8).toString('base64');
  srv.add = (id, job) => { srv.jobs.set(id, job); if (job.key) srv.byKey.set(job.key, id); };
  srv.envelope = (job, from = 0, max = 1 << 20) => {
    if (job.runningPolls > 0) job.runningPolls--;
    else if (job.status === 'running' && !job.hold) {
      job.status = job.finalStatus; job.cause = job.finalCause; job.upstreamStatus = job.finalUpstream; job.error = job.finalError;
    }
    const all = job.bytes;
    const end = Math.min(all.length, from + max);
    const out = { id: job.id, status: job.status, size: all.length, next: end };
    if (end > from) out.chunk_b64 = b64(all.slice(from, end));
    if (job.status === 'running') out.phase = job.loading ? 'loading' : 'generating';
    if (job.cause) out.cause = job.cause;
    if (job.upstreamStatus) out.upstream_status = job.upstreamStatus;
    if (job.error) out.error = job.error;
    if (job.status !== 'running') { out.started_at = 1; out.updated_at = 2; }
    return out;
  };
  const json = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body, text: async () => JSON.stringify(body) });
  srv.fetch = async (url, opts = {}) => {
    url = String(url);
    const method = (opts.method || 'GET').toUpperCase();
    if (url.endsWith('/props')) return json(200, { default_generation_settings: { n_ctx: nCtx } });
    if (url.startsWith('/llm/v1/chat/completions')) {
      srv.direct.push(JSON.parse(opts.body));
      srv.events.push('direct');
      const bytes = new TextEncoder().encode(sse('The party crossed the river at dawn.'));
      let done = false;
      return { ok: true, status: 200, body: { getReader: () => ({ read: async () => done ? { done: true } : (done = true, { done: false, value: bytes }) }) } };
    }
    if (!url.startsWith('/llm/jobs')) return json(404, {});
    if (!jobsRoute) return json(404, { error: 'no' });
    const u = new URL(url, 'http://x');
    const m = u.pathname.match(/^\/llm\/jobs\/([0-9a-f]+)(\/cancel)?$/);
    if (u.pathname === '/llm/jobs' && method === 'POST') {
      const q = Object.fromEntries(u.searchParams);
      srv.events.push('post');
      srv.posts.push({ q, body: JSON.parse(opts.body) });
      if (q.key && srv.byKey.has(q.key)) return json(200, { id: srv.byKey.get(q.key), status: 'running', existing: true });
      const p = srv.plan.shift() || { text: 'The party crossed the river at dawn.' };
      const id = (++srv.seq).toString(16).padStart(32, '0');
      const job = {
        id, key: q.key, kind: q.kind, status: 'running', bytes: new Uint8Array(0), hold: !!p.hold, loading: !!p.loading,
        runningPolls: p.runningPolls || 0, finalStatus: 'done', finalCause: null, finalUpstream: null, finalError: null
      };
      if (p.text) job.bytes = new TextEncoder().encode(sse(p.text));
      if (p.upstream) { job.finalStatus = 'error'; job.finalCause = 'upstream'; job.finalUpstream = p.upstream; job.finalError = 'upstream HTTP ' + p.upstream; }
      if (p.cause === 'superseded') { job.finalStatus = 'cancelled'; job.finalCause = 'superseded'; }
      if (p.cause === 'expired') { job.finalStatus = 'error'; job.finalCause = 'expired'; job.finalError = 'this generation ran past its 45s runtime limit and was stopped. The limit is set in CONFIG.'; }
      if (p.cause === 'not_ready') { job.finalStatus = 'error'; job.finalCause = 'not_ready'; job.finalError = 'the model could not be loaded: out of memory'; }
      if (p.interrupted) { job.finalStatus = 'interrupted'; job.finalCause = 'shutdown'; }
      srv.add(id, job);
      if (p.dropAnswer) throw new TypeError('Failed to fetch');
      return json(202, { id, status: 'running' });
    }
    if (u.pathname === '/llm/jobs' && method === 'GET') {
      const id = srv.byKey.get(u.searchParams.get('key'));
      const job = id && srv.jobs.get(id);
      if (!job) return json(404, { error: 'unknown job key' });
      return json(200, srv.envelope(job, 0, 0));
    }
    if (m) {
      const job = srv.jobs.get(m[1]);
      if (!job) return json(404, { error: 'unknown job' });
      if (m[2]) {
        srv.cancels.push(m[1]);
        if (job.status === 'running') { job.status = 'cancelled'; job.cause = 'cancelled'; job.hold = false; }
        return json(200, { id: job.id, status: 'cancelling' });
      }
      if (method === 'DELETE') { srv.acks.push(m[1]); srv.jobs.delete(m[1]); if (job.key) srv.byKey.delete(job.key); return json(200, { status: 'deleted' }); }
      return json(200, srv.envelope(job, Number(u.searchParams.get('from') || 0), u.searchParams.has('max') ? Number(u.searchParams.get('max')) : 1 << 20));
    }
    return json(404, {});
  };
  return srv;
}

/* ---- the page, as far as the lore code needs it ---------------------------- */
function page({ server = makeServer(), store = {}, loaded = 'chat.gguf', settings = {} } = {}) {
  const swaps = [];
  const c = {
    console: { log() {}, warn() {}, error() {}, debug() {} },
    Map, Set, Math, JSON, Object, Array, String, Number, Date, RegExp, Promise, Error, TypeError, Symbol,
    Uint8Array, TextEncoder, TextDecoder, AbortController, setTimeout, clearTimeout, parseInt, parseFloat, isFinite, isNaN,
    encodeURIComponent, decodeURIComponent, URL, Buffer,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    crypto: { getRandomValues: (b) => { for (let i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 256); return b; } },
    isSecureContext: false,
    window: { dispatchEvent() {} }, CustomEvent: function () {}, performance: { now: () => 0 },
    IS_SERVED: true, LLAMA_URL: '/llm',
    state: { settings: { loreTimeoutSeconds: 45, ...settings }, threads: [], activeThreadId: null },
    activeModel: { name: 'test', family: 'llama', thinkingFormat: 'none' },
    STORAGE_BACKEND: 'memory', _idb: null, EMBED_URL: '/embed',
    _currentModelFile: loaded,
    getRequestModelName: () => 'local',
    getActivePersona: () => ({ name: 'Ren', description: '', injectionFrequency: 0 }),
    translateTemplates: (t) => String(t ?? ''),
    runCardHook: () => {}, pickCarouselLine: () => '',
    resolveContextLimit: () => 4096,
    resolveContextBudget: () => ({ input: 0.9, reply: 0.2, land: 0.65, keep: 0.22 }),
    runRetrieval: async () => ({ retrievalTokens: 0, injections: [] }),
    escapeHtml: (s) => String(s ?? ''),
    extractTokenFromLine: (line) => {
      const t = String(line).trim();
      if (!t.startsWith('data:') || t.includes('[DONE]')) return null;
      try { const d = JSON.parse(t.slice(5)).choices?.[0]?.delta?.content; return d ? { text: d, field: 'content' } : null; } catch { return null; }
    },
    renderLoreIndicator: (s) => { c.indicators.push(s); },
    renderMessages: () => { c.renders++; }, renderSidebar: () => {},
    showModelSwitchToast: (m, k) => { c.toasts.push(k + ':' + m); },
    noteLocked: () => {},
    saveState: () => { c.saves++; },
    // This device's storage: the committed write records what it wrote, in order.
    readLocalRecord: async (name) => (name in store) ? JSON.parse(JSON.stringify(store[name])) : null,
    saveThreadNow: async (thread, record) => {
      const holds = thread ? thread.messages.filter(m => m.loreHold).length : null;
      if (record && record.name) {
        if (record.value === null || record.value === undefined) delete store[record.name];
        else store[record.name] = JSON.parse(JSON.stringify(record.value));
      }
      c.server.events.push({ commit: true, holds, crumbs: store['lore-pending'] ? JSON.parse(JSON.stringify(store['lore-pending'])) : null });
      return true;
    },
    privacyFetch: (u, o) => server.fetch(u, o),
    fetch: async (u) => (String(u) === '/swap-status')
      ? { ok: true, json: async () => ({ phase: 'ready', file: c._loadedFile }) }
      : { ok: false, status: 404, json: async () => ({}) },
    swapToModelFile: async (f) => { swaps.push(f); c._loadedFile = f; },
    _swapInFlight: false,
  };
  c._loadedFile = loaded;
  c.server = server; c.store = store; c.swaps = swaps;
  c.indicators = []; c.toasts = []; c.renders = 0; c.saves = 0;
  c.globalThis = c;
  vm.createContext(c);
  vm.runInContext(GEN, c, { filename: 'js/03-generation.js' });
  vm.runInContext(PROMPT, c, { filename: 'js/07-prompt.js' });
  vm.runInContext(RAG, c, { filename: 'js/08-rag.js' });
  // The poll loop sleeps between polls; keep the tests quick.
  vm.runInContext('_wakeableSleep = (ms) => new Promise(r => setTimeout(r, 1));', c);
  vm.runInContext(`
    globalThis.__probe = () => ({ kind: _loreLastKind, outcome: _loreLastOutcome });
    globalThis.__live = () => _loreLive;
    globalThis.__crumbs = () => _loreCrumbs;
    globalThis.__setStop = (v) => { _turnStopRequested = v; };
    globalThis.__jobsAvailable = () => jobsAvailable;
  `, c);
  return c;
}

const words = (n, w = 'word') => (w + ' ').repeat(n).trim();
function convo(n, chars = 40) {
  return Array.from({ length: n }, (_, i) => ({
    role: i % 2 ? 'assistant' : 'user', content: 'Message ' + i + ': ' + words(chars), timestamp: 1000 + i
  }));
}
function holdFirst(thread, k, pass) { thread.messages.slice(0, k).forEach(m => { m.loreHold = pass; }); return thread.messages.slice(0, k); }
function runFor(thread, pass, before, count) {
  return { thread, pass, before, count, cardId: 'c1', startedAt: Date.now(), jobIds: [] };
}
const BEFORE = '- The party left the capital at night.';

/* ============================================================================ */
console.log('\n=== A. a pass is a job, and its breadcrumb is on disk first ===');
{
  const c = page();
  const thread = { id: 't1', name: 'Road', lore: BEFORE, messages: convo(10) };
  c.state.threads = [thread]; c.state.activeThreadId = 't1';
  const held = holdFirst(thread, 6, 'P1');
  const run = runFor(thread, 'P1', BEFORE, 6);
  const out = await c.summarizeForLore(BEFORE, held, '', 4096, c.LORE_DEFAULT_PROMPT, run);
  const ev = c.server.events;
  const firstCommit = ev.findIndex(e => e && e.commit);
  const firstPost = ev.indexOf('post');
  ok(firstCommit >= 0 && firstPost > firstCommit, 'the breadcrumb is committed before the POST', JSON.stringify(ev));
  const crumb = ev[firstCommit].crumbs && ev[firstCommit].crumbs.t1;
  ok(crumb && crumb.pass === 'P1' && crumb.id === null && crumb.before === BEFORE && crumb.count === 6,
     'it names the pass, the lore it started from, and no job id yet', JSON.stringify(crumb));
  eq(ev[firstCommit].holds, 6, 'and the held messages go in the same write');
  const q = c.server.posts[0].q;
  ok(q.kind === 'lore' && q.key === crumb.key && q.thread === 't1' && q.max_runtime_s === '45',
     'the POST carries kind=lore, the breadcrumb\'s key, the thread and the lore timeout', JSON.stringify(q));
  const after = ev.slice(firstPost).find(e => e && e.commit);
  ok(after && after.crumbs.t1.id === c.server.posts.length.toString(16).padStart(32, '0'), 'the job id is saved once the POST answers', JSON.stringify(after));
  eq(c.__probe().kind, 'ok', 'the pass stores an entry');
  ok(/crossed the river at dawn/.test(out) && out.startsWith(BEFORE), 'appended to the lore it started from', out);
  eq(c.server.direct.length, 0, 'the page streamed nothing itself');
  eq(run.jobIds.length, 1, 'the pass records its job for the caller to acknowledge');
  ok(held.every(m => m.loreHold === 'P1' && !m.archived), 'summarizeForLore archives nothing: that is the caller\'s, once stored');
  eq(c.__live(), null, 'and nothing is left marked as running in this page');
  ok(!/setTimeout\(\(\) => _loreAbort\.abort\(\), _loreTimeoutMs\)/.test(between(PROMPT, 'async function _loreJobSend(', 'function loreReleaseHold', 'js/07-prompt.js')),
     'the job path arms no page timer (the server times the pass)');
}

/* ============================================================================ */
console.log('\n=== B. how a pass ends ===');
async function onePass(plan, opts = {}) {
  const c = page(opts);
  c.server.plan = plan.slice();
  const thread = { id: 't1', name: 'Road', lore: BEFORE, messages: convo(10) };
  c.state.threads = [thread]; c.state.activeThreadId = 't1';
  const held = holdFirst(thread, 6, 'P1');
  const run = runFor(thread, 'P1', BEFORE, 6);
  const out = await c.summarizeForLore(BEFORE, held, '', 4096, c.LORE_DEFAULT_PROMPT, run);
  return { c, out, run, probe: c.__probe() };
}
{
  const r = await onePass([{ cause: 'superseded' }]);
  eq(r.probe.kind, 'interrupted', 'superseded by another generation: interrupted');
  eq(r.out, BEFORE, 'the lore is returned untouched -- no gap marker');
  ok(/another generation took the model/.test(r.probe.outcome) && /stay in context/.test(r.probe.outcome), 'and it says why, and that the messages stay', r.probe.outcome);
}
{
  const r = await onePass([{ cause: 'not_ready' }]);
  eq([r.probe.kind, r.out], ['interrupted', BEFORE], 'the model could not be loaded: interrupted, nothing written');
}
{
  const r = await onePass([{ interrupted: true }]);
  eq([r.probe.kind, r.out], ['interrupted', BEFORE], 'the server stopped mid-pass: interrupted');
}
{
  const r = await onePass([{ upstream: 500 }]);
  eq(r.probe.kind, 'failed', 'an HTTP error from the model server is the model\'s failure');
  ok(/\[6 earlier messages dropped without being summarised\.\]/.test(r.out), 'and writes the gap marker, as before', r.out);
}
{
  const r = await onePass([{ cause: 'expired' }]);
  eq(r.probe.kind, 'failed', 'its own time limit is the model\'s failure');
  ok(/timed out after 45s/.test(r.probe.outcome) && /dropped without being summarised/.test(r.out), 'reported as the timeout it is', r.probe.outcome);
}
{
  const r = await onePass([{ text: 'SKIP' }]);
  eq([r.probe.kind, r.out], ['skip', BEFORE], 'SKIP stores nothing and is not a failure');
}
{
  const r = await onePass([{ text: '<who> <did what> <to whom or where>.' }]);
  eq(r.probe.kind, 'failed', 'the template echoed back is not stored');
}
// Stop, mid-pass.
{
  const c = page();
  c.server.plan = [{ hold: true, text: 'Never sent.' }];
  const thread = { id: 't1', name: 'Road', lore: BEFORE, messages: convo(10) };
  c.state.threads = [thread]; c.state.activeThreadId = 't1';
  const held = holdFirst(thread, 6, 'P1');
  const pending = c.summarizeForLore(BEFORE, held, '', 4096, c.LORE_DEFAULT_PROMPT, runFor(thread, 'P1', BEFORE, 6));
  for (let i = 0; i < 100 && !(c.__live() && c.__live().jobId); i++) await tick(2);
  ok(c.__live() && c.__live().jobId, 'while it runs, the page knows which job is its pass');
  c.__setStop(true);
  ok(c.loreStopLive(), 'Stop reaches the pass');
  const out = await pending;
  eq(c.server.cancels.length, 1, 'and cancels its job on the server');
  eq([c.__probe().kind, out], ['interrupted', BEFORE], 'a stopped pass is interrupted: nothing lost, nothing written');
  ok(/stopped/.test(c.__probe().outcome), 'and says it was stopped', c.__probe().outcome);
}
// Stop before the POST goes out.
{
  const c = page();
  const thread = { id: 't1', name: 'Road', lore: BEFORE, messages: convo(10) };
  c.state.threads = [thread];
  const held = holdFirst(thread, 6, 'P1');
  c.__setStop(true);
  const out = await c.summarizeForLore(BEFORE, held, '', 4096, c.LORE_DEFAULT_PROMPT, runFor(thread, 'P1', BEFORE, 6));
  eq([c.__probe().kind, out, c.server.posts.length], ['interrupted', BEFORE, 0], 'a turn already stopped sends no pass at all');
}

/* ============================================================================ */
console.log('\n=== C. a re-fit and a reroll are new jobs ===');
{
  const r = await onePass([{ upstream: 400 }, { text: 'The party crossed the river at dawn.' }]);
  eq(r.c.server.posts.length, 2, 'a 400 is followed by one more request');
  ok(r.c.server.posts[0].q.key !== r.c.server.posts[1].q.key, 'under a new key');
  ok(r.c.server.posts[1].body.messages[1].content.length <= r.c.server.posts[0].body.messages[1].content.length,
     'with the prompt re-fitted to 60% of the window');
  eq(r.probe.kind, 'ok', 'and the re-fitted pass stores its entry');
  eq(r.run.jobIds.length, 2, 'both jobs are recorded for acknowledging');
}
{
  const r = await onePass([{ upstream: 400 }, { upstream: 400 }]);
  eq(r.probe.kind, 'noroom', 'two 400s: no room, as before');
}
{
  const r = await onePass([{ text: 'He left.' }, { text: 'The party crossed the river at dawn.' }]);
  eq(r.c.server.posts.length, 2, 'a too-short entry is written again');
  eq(r.c.server.posts[1].body.temperature > r.c.server.posts[0].body.temperature, true, 'warmer');
  ok(r.c.server.posts[0].q.key !== r.c.server.posts[1].q.key, 'as a new job under a new key');
  const crumbAt2 = r.c.server.events.filter(e => e && e.commit && e.crumbs && e.crumbs.t1).map(e => e.crumbs.t1.reroll);
  ok(crumbAt2.includes(1), 'and the breadcrumb says which reroll it is on', JSON.stringify(crumbAt2));
  eq(r.probe.kind, 'ok', 'the second entry is stored');
}

/* ============================================================================ */
console.log('\n=== D. no jobs route; a POST whose answer was lost ===');
{
  const c = page({ server: makeServer({ jobsRoute: false }) });
  const thread = { id: 't1', name: 'Road', lore: BEFORE, messages: convo(10) };
  c.state.threads = [thread];
  const held = holdFirst(thread, 6, 'P1');
  const out = await c.summarizeForLore(BEFORE, held, '', 4096, c.LORE_DEFAULT_PROMPT, runFor(thread, 'P1', BEFORE, 6));
  eq(c.__jobsAvailable(), false, 'a 404 from /llm/jobs marks jobs unavailable');
  eq(c.server.direct.length, 1, 'and the page streams the pass itself, as before');
  eq(c.__probe().kind, 'ok', 'which stores its entry');
  ok(/crossed the river/.test(out), 'appended', out);
  ok(!('lore-pending' in c.store), 'and no breadcrumb is left behind for a job that never was');
}
{
  const r = await onePass([{ dropAnswer: true, text: 'The party crossed the river at dawn.' }]);
  eq(r.c.server.posts.length, 1, 'a POST whose answer was lost is not sent twice');
  eq(r.probe.kind, 'ok', 'its key finds the job, and the pass completes');
}
{
  // Without the page: summarizeForLore called with no run streams it, as it always did.
  const c = page();
  const out = await c.summarizeForLore(BEFORE, convo(6), '', 4096, c.LORE_DEFAULT_PROMPT);
  eq([c.server.posts.length, c.server.direct.length], [0, 1], 'a caller without a pass gets the direct stream');
  ok(/crossed the river/.test(out), 'and the same entry');
}

/* ============================================================================ */
console.log('\n=== E. buildContextMessages: held, then archived only once stored ===');
const card = () => ({ id: 'c1', name: 'Guide', loreEnabled: true, systemPrompt: 'You are a guide.', startingLore: '' });
function longThread() {
  return { id: 't1', name: 'Road', lore: '', messages: convo(40, 60) };
}
{
  const c = page();
  const thread = longThread();
  c.state.threads = [thread]; c.state.activeThreadId = 't1';
  // Watch the messages while the pass is out: held, not archived.
  let seenDuring = null;
  const realSend = c.server.fetch;
  c.server.fetch = async (u, o) => {
    if (String(u).startsWith('/llm/jobs?') && (o.method || '') === 'POST' && !seenDuring) {
      seenDuring = { held: thread.messages.filter(m => m.loreHold).length, archived: thread.messages.filter(m => m.archived).length };
    }
    return realSend(u, o);
  };
  const out = await c.buildContextMessages(thread, card(), {});
  ok(seenDuring && seenDuring.held > 0 && seenDuring.archived === 0, 'while the pass runs, its messages are held, not archived', JSON.stringify(seenDuring));
  const archived = thread.messages.filter(m => m.archived).length;
  eq(archived, seenDuring.held, 'once stored, exactly the held messages are archived');
  eq(thread.messages.filter(m => m.loreHold).length, 0, 'and none is left held');
  ok(/crossed the river/.test(thread.lore), 'the entry is in the lore', thread.lore);
  ok(!('lore-pending' in c.store), 'the breadcrumb is gone');
  const last = thread.messages.filter(m => m.loreHold === undefined);
  eq(c.server.acks.length, 1, 'and the job is acknowledged');
  const row = thread.loreLog[thread.loreLog.length - 1];
  ok(row && row.job && !row.failed && !row.interrupted, 'the inspector row names the job', JSON.stringify(row));
  eq(c.pendingLoreCompressionNote && c.pendingLoreCompressionNote.kind, 'ok', 'the banner reports a fold');
  ok(out.apiMessages.length > 0, 'the turn goes on');
}
{
  const c = page();
  c.server.plan = [{ cause: 'superseded' }];
  const thread = longThread();
  c.state.threads = [thread]; c.state.activeThreadId = 't1';
  const out = await c.buildContextMessages(thread, card(), {});
  eq(thread.messages.filter(m => m.archived).length, 0, 'an interrupted pass archives nothing');
  eq(thread.messages.filter(m => m.loreHold).length, 0, 'and lets its hold go');
  eq(thread.lore, '', 'writes nothing -- no gap marker');
  const row = thread.loreLog[thread.loreLog.length - 1];
  ok(row && row.interrupted === true && row.failed === false && row.job, 'the inspector row is marked interrupted, with its job', JSON.stringify(row));
  eq(c.pendingLoreCompressionNote && c.pendingLoreCompressionNote.kind, 'interrupted', 'the banner says interrupted, not dropped');
  ok(!('lore-pending' in c.store), 'the breadcrumb is gone');
  eq(c.server.acks.length, 1, 'the job is acknowledged');
  const sent = out.apiMessages.map(m => m.content).join('\n');
  ok(sent.length > 0, 'the turn still goes on, inside its budget (the trim safety net)');
}
{
  const c = page();
  c.server.plan = [{ upstream: 500 }];
  const thread = longThread();
  c.state.threads = [thread]; c.state.activeThreadId = 't1';
  await c.buildContextMessages(thread, card(), {});
  const n = thread.messages.filter(m => m.archived).length;
  ok(n > 0 && /dropped without being summarised/.test(thread.lore), 'a model failure archives and writes the gap marker, as before', thread.lore);
}
{
  // A conversation deleted while its pass ran is not written back.
  const c = page();
  c.server.plan = [{ runningPolls: 3, text: 'The party crossed the river at dawn.' }];
  const thread = longThread();
  c.state.threads = [thread]; c.state.activeThreadId = 't1';
  const p = c.buildContextMessages(thread, card(), {});
  for (let i = 0; i < 100 && !c.server.posts.length; i++) await tick(1);
  c.state.threads = [];
  await p;
  const wrote = c.server.events.filter(e => e && e.commit && e.holds !== null).length;
  const wroteAfter = c.server.events.slice(c.server.events.indexOf('post')).filter(e => e && e.commit && e.holds !== null).length;
  eq(wroteAfter, 0, 'a conversation deleted mid-pass is never written back by it');
  ok(wrote >= 1, 'it was written before the POST, while it existed');
}

/* ============================================================================ */
console.log('\n=== F. coming back ===');
function leftBehind({ pass = 'P9', count = 4, jobId = null, key = 'k-0123456789', startedAt = Date.now(), borrowed = null, reroll = 0 } = {}) {
  const thread = { id: 't1', name: 'Road', lore: BEFORE, messages: convo(12) };
  holdFirst(thread, count, pass);
  const crumb = { pass, threadId: 't1', key, id: jobId, startedAt, reroll, before: BEFORE, count, cardId: 'c1', borrowed };
  return { thread, store: { 'lore-pending': { t1: crumb } }, crumb };
}
function serverWith(job) {
  const s = makeServer();
  const id = '00000000000000000000000000000abc';
  s.add(id, {
    id, key: job.key || 'k-0123456789', kind: 'lore', status: job.status || 'done',
    bytes: new TextEncoder().encode(sse(job.text || 'The party crossed the river at dawn.')), hold: false,
    runningPolls: job.runningPolls || 0, finalStatus: 'done', cause: job.cause || null, upstreamStatus: job.upstream || null,
    error: job.error || null, finalCause: null, finalUpstream: null, finalError: null
  });
  return { s, id };
}
{
  const { s, id } = serverWith({});
  const lb = leftBehind({ jobId: id });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [lb.thread];
  await c.resumePendingLore();
  eq(lb.thread.messages.filter(m => m.archived).length, 4, 'a pass that finished while the page was gone is folded in: its held messages archived');
  ok(/crossed the river/.test(lb.thread.lore) && lb.thread.lore.startsWith(BEFORE), 'its entry appended to the lore it started from', lb.thread.lore);
  ok(!('lore-pending' in c.store), 'the breadcrumb is gone');
  eq(s.acks, [id], 'the job is acknowledged');
  const row = lb.thread.loreLog[lb.thread.loreLog.length - 1];
  ok(row && row.resumed && row.job === id && !row.failed, 'the inspector row says it was settled on return', JSON.stringify(row));
  ok(c.saves > 0, 'and it is saved');
}
{
  // The page never got the POST's answer: the key finds the job.
  const { s, id } = serverWith({ key: 'k-lost-answer-1' });
  const lb = leftBehind({ jobId: null, key: 'k-lost-answer-1' });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [lb.thread];
  await c.resumePendingLore();
  eq(lb.thread.messages.filter(m => m.archived).length, 4, 'a pass whose id never arrived is found by its key and folded in');
  eq(s.acks, [id], 'and acknowledged');
}
{
  const { s } = serverWith({ status: 'running', runningPolls: 3 });
  const lb = leftBehind({ jobId: '00000000000000000000000000000abc' });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [lb.thread];
  await c.resumePendingLore();
  eq(lb.thread.messages.filter(m => m.archived).length, 4, 'a pass still running is followed to its end and folded in');
}
{
  const s = makeServer();
  const lb = leftBehind({ jobId: '00000000000000000000000000000def' });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [lb.thread];
  await c.resumePendingLore();
  eq(lb.thread.messages.filter(m => m.archived).length, 0, 'a pass the server no longer has archives nothing');
  eq(lb.thread.messages.filter(m => m.loreHold).length, 0, 'its hold is let go');
  eq(lb.thread.lore, BEFORE, 'and no gap marker is written');
  const row = lb.thread.loreLog[lb.thread.loreLog.length - 1];
  ok(row && row.interrupted && row.resumed, 'the inspector row says it was interrupted', JSON.stringify(row));
  ok(!('lore-pending' in c.store), 'the breadcrumb is gone');
}
{
  const s = makeServer();
  const lb = leftBehind({ jobId: null, key: 'k-never-arrived' });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [lb.thread];
  await c.resumePendingLore();
  eq([lb.thread.messages.filter(m => m.loreHold).length, lb.thread.lore], [0, BEFORE], 'a POST that never arrived: the key is unknown, the hold let go');
}
{
  const { s } = serverWith({ status: 'error', cause: 'expired', error: 'ran past its 45s runtime limit' });
  const lb = leftBehind({ jobId: '00000000000000000000000000000abc' });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [lb.thread];
  await c.resumePendingLore();
  ok(lb.thread.messages.filter(m => m.archived).length === 4 && /dropped without being summarised/.test(lb.thread.lore),
     'a pass that ran past its limit while away failed the model\'s way: archived, gap marker', lb.thread.lore);
}
{
  const { s } = serverWith({ status: 'error', upstream: 400 });
  const lb = leftBehind({ jobId: '00000000000000000000000000000abc' });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [lb.thread];
  await c.resumePendingLore();
  eq([lb.thread.messages.filter(m => m.archived).length, lb.thread.lore], [0, BEFORE], 'a 400 cannot be re-fitted without its turn: let go, the next turn fits it afresh');
}
{
  const { s } = serverWith({ text: 'He left.' });
  const lb = leftBehind({ jobId: '00000000000000000000000000000abc', reroll: 0 });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [lb.thread];
  await c.resumePendingLore();
  eq(lb.thread.messages.filter(m => m.archived).length, 0, 'a too-short entry with rerolls left is let go for the next turn to do again');
}
{
  // Unreachable, and stale.
  const s = makeServer();
  s.fetch = async () => { throw new TypeError('Failed to fetch'); };
  const lb = leftBehind({ jobId: null, startedAt: Date.now() - 20 * 60 * 1000 });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [lb.thread];
  await c.resumePendingLore();
  eq(lb.thread.messages.filter(m => m.loreHold).length, 0, 'a breadcrumb unsettled for 15 minutes is let go');
  ok(!('lore-pending' in c.store), 'and dropped');
}
{
  // Unreachable, but recent: kept for a later wake.
  const s = makeServer();
  s.fetch = async () => { throw new TypeError('Failed to fetch'); };
  const lb = leftBehind({ jobId: null });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [lb.thread];
  await c.resumePendingLore();
  eq(lb.thread.messages.filter(m => m.loreHold).length, 4, 'a recent one the server cannot be asked about is kept for later');
  ok('lore-pending' in c.store, 'with its breadcrumb');
}
{
  // The conversation moved on: none of the held messages are left.
  const { s, id } = serverWith({});
  const lb = leftBehind({ jobId: '00000000000000000000000000000abc' });
  lb.thread.messages.forEach(m => { delete m.loreHold; });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [lb.thread];
  await c.resumePendingLore();
  eq([lb.thread.messages.filter(m => m.archived).length, lb.thread.lore], [0, BEFORE], 'a conversation that moved on is left alone');
  eq(s.acks, [id], 'the job is still acknowledged');
}
{
  // Deleted conversation.
  const { s, id } = serverWith({});
  const lb = leftBehind({ jobId: '00000000000000000000000000000abc' });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [];
  await c.resumePendingLore();
  ok(!('lore-pending' in c.store) && s.acks.includes(id), 'a deleted conversation: breadcrumb dropped, job acknowledged');
}
{
  // A hold that synced from another device has no breadcrumb here: ignored.
  const c = page();
  const thread = { id: 't1', name: 'Road', lore: BEFORE, messages: convo(12) };
  holdFirst(thread, 4, 'FROM-PHONE');
  c.state.threads = [thread];
  await c.resumePendingLore();
  eq([thread.messages.filter(m => m.loreHold === 'FROM-PHONE').length, c.server.posts.length, c.server.acks.length], [4, 0, 0],
     'a hold with no breadcrumb on this device is left alone, and nothing is asked of the server');
}
{
  // A borrowed lore model, still loaded, is swapped back.
  const { s } = serverWith({});
  const lb = leftBehind({ jobId: '00000000000000000000000000000abc', borrowed: { lore: 'small-lore.gguf', chat: 'chat-24b.gguf' } });
  const c = page({ server: s, store: lb.store, loaded: 'small-lore.gguf' });
  c.state.threads = [lb.thread];
  await c.resumePendingLore();
  eq(c.swaps, ['chat-24b.gguf'], 'the chat model is put back when the lore model is still loaded');
}
{
  const { s } = serverWith({});
  const lb = leftBehind({ jobId: '00000000000000000000000000000abc', borrowed: { lore: 'small-lore.gguf', chat: 'chat-24b.gguf' } });
  const c = page({ server: s, store: lb.store, loaded: 'other.gguf' });
  c.state.threads = [lb.thread];
  await c.resumePendingLore();
  eq(c.swaps, [], 'but not over a model someone has chosen since');
}
{
  // Boot, wake and Send at once: one fold.
  const { s, id } = serverWith({ status: 'running', runningPolls: 4 });
  const lb = leftBehind({ jobId: '00000000000000000000000000000abc' });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [lb.thread];
  let replays = 0;
  const inner = s.fetch;
  s.fetch = async (u, o) => { if (/\/llm\/jobs\/[0-9a-f]+\?from=0$/.test(String(u))) replays++; return inner(u, o); };
  await Promise.all([c.resumePendingLore(), c.resumePendingLore(), c.loreSettleThread(lb.thread)]);
  eq(replays, 1, 'one follower replays the job, not three');
  eq(lb.thread.loreLog.length, 1, 'boot, wake and Send settling the same pass fold it once');
  eq((lb.thread.lore.match(/crossed the river/g) || []).length, 1, 'one entry, not three');
  eq(s.acks, [id], 'one acknowledgement');
}
{
  // Send in that conversation waits for the pass from before, then builds on it.
  const { s } = serverWith({});
  const lb = leftBehind({ jobId: '00000000000000000000000000000abc' });
  const c = page({ server: s, store: lb.store });
  c.state.threads = [lb.thread]; c.state.activeThreadId = 't1';
  await c.buildContextMessages(lb.thread, card(), {});
  ok(/crossed the river/.test(lb.thread.lore) && lb.thread.messages.slice(0, 4).every(m => m.archived),
     'a new turn settles the pass left from before first', lb.thread.lore);
}

/* ============================================================================ */
console.log('\n=== G. the turn guard and Stop ===');
{
  const send = between(CHAT, 'async function sendMessage(overrideContent)', '\nfunction stopGeneration', 'js/10-chat.js');
  const iBegin = send.indexOf('beginTurn(thread');
  ok(iBegin > 0 && iBegin < send.indexOf('await groupTurnCard') && iBegin < send.indexOf('await runWebSearch')
     && iBegin < send.indexOf('await buildContextMessages'),
     'sendMessage raises the guard before the group pick, the search and the lore pass');
  ok(send.indexOf("turnPhase = 'reply';") > send.indexOf('await buildContextMessages'), 'and moves to the reply only after them');
  ok(/await buildContextMessages\(thread, card\)\);\s*\n(?:\s*\/\/[^\n]*\n)*\s*if \(_turnStopRequested\) \{ endTurnEarly\(thread, \{ group: _group \}\); return; \}/.test(send),
     'Stop during the lore pass ends the turn before a reply');
  ok(/catch \(e\) \{\s*endTurnEarly\(thread\);\s*throw e;\s*\}/.test(send), 'something thrown before the reply cannot leave the guard up');
  const regen = between(CHAT, 'async function regenerateFromThread(options = {})', 'JOB RESUME', 'js/10-chat.js');
  const r1 = regen.indexOf('beginTurn(thread');
  ok(r1 > 0 && r1 < regen.indexOf('await groupTurnCard') && r1 < regen.indexOf('await runWebSearch')
     && r1 < regen.indexOf('await buildContextMessages'), 'regenerateFromThread raises it as early');
  ok(/if \(_turnStopRequested\) \{ endTurnEarly\(thread, _early\); return; \}/.test(regen), 'and ends as early on Stop, putting a reroll back');
  const stop = between(CHAT, 'function stopGeneration(opts = {})', 'COT INFINITE RUNTIME WATCHDOG', 'js/10-chat.js');
  ok(/_turnStopRequested = true;\s*\n\s*if \(typeof loreStopLive === 'function'\) loreStopLive\(\);/.test(stop), 'Stop marks the turn stopped and cancels the lore pass');
  ok(/if \(!opts\.keepChain\) \{/.test(stop), 'but not the smart limit\'s or Auto Reroll\'s own stops');
  ok(/try \{ await resumePendingLore\(\); \}/.test(between(CHAT, 'async function resumePendingJobs()', '\n}\n', 'js/10-chat.js')),
     'resumePendingJobs (boot and every wake) settles lore passes too');
  ok(/loreForgetThread\(id\)/.test(THREADS), 'deleting a conversation cancels its pass');
  ok(/loreCrumbsReset\(\)/.test(DATA), 'PURGE ALL forgets the breadcrumbs it erased');
  ok(/k\.indexOf\('gobbonet_local_'\) === 0/.test(PERSIST), 'and erases device-local records kept in localStorage');
}
{
  // The push: deferred while a reply is written, not during search and lore.
  const fn = between(SYNC, 'function stateSyncWouldBeTransient()', '\n/**', 'js/06-state-sync.js');
  const run = (isGenerating, turnPhase) => {
    const c = { isGenerating, turnPhase, getActiveThread: () => null };
    vm.createContext(c); vm.runInContext(fn + '\nglobalThis.__r = stateSyncWouldBeTransient();', c);
    return c.__r;
  };
  eq([run(true, 'prepare'), run(true, 'reply'), run(true, ''), run(false, '')], [false, true, true, false],
     'the server push waits for a reply, but not for the search or the lore pass');
}
{
  // endTurnEarly puts back a reroll's reply.
  const src = between(CHAT, 'function beginTurn(', 'function stopGeneration', 'js/10-chat.js')
            + between(CHAT, 'function applyVariantToMessage(msg)', '\n/**', 'js/10-chat.js');
  const c = {
    isGenerating: true, turnPhase: 'prepare', _turnStopRequested: false, state: { activeThreadId: 't1' },
    updateInputState() {}, renderLoreIndicator() {}, saveState() {}, renderAutoContinueIndicator() {},
    renderMessages() {}, renderSidebar() {}, updateContextInfo() {},
  };
  vm.createContext(c); vm.runInContext(src, c);
  const msg = { role: 'assistant', content: '', reasoning: '', activeVariant: 1,
                variants: [{ content: 'The old reply.', reasoning: '', timestamp: 5 }, { content: '', reasoning: '', timestamp: 6 }] };
  const thread = { id: 't1', messages: [{ role: 'user', content: 'hi' }, msg] };
  c.endTurnEarly(thread, { reroll: true });
  eq([msg.content, msg.variants.length, msg.activeVariant, c.isGenerating, c.turnPhase], ['The old reply.', 1, 0, false, ''],
     'a reroll stopped before its reply starts gets its old reply back, and the guard comes down');
  c.beginTurn();
  eq([c.isGenerating, c.turnPhase, c._turnStopRequested], [true, 'prepare', false], 'beginTurn raises it and clears an old Stop');
}
{
  // The inspector: interrupted rows are notes, with their job.
  ok(/if \(e\.interrupted\) return false;/.test(DASH), 'an interrupted row is not counted as a failure');
  ok(/interrupted and tried again on a later turn/.test(DASH), 'the inspector lists interrupted passes on their own');
  ok(/lore-banner-retry/.test(DASH), 'and the banner says interrupted, not dropped');
  ok(/_loreJobTag\(e\)/.test(DASH), 'with the job each pass ran as');
  ok(/\(e\.why \|\| e\.resumed\)/.test(DASH) && /settled after the page came back/.test(DASH),
     'and a pass settled after the page came back gets a line even when it went well');
  ok(/#lore-inspect-modal \.btn\[hidden\] \{ display: none; \}/.test(read('css/15-lore-view.css')),
     'the editor\'s CANCEL and SAVE stay hidden outside edit mode (.btn used to override [hidden])');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
