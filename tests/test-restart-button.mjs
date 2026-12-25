/**
 * 1.8.5 — RESTART in CONFIG > Basics (js/28-update.js, POST /restart).
 *
 * A. The box is in Basics, with its tip.
 * B. The button: enabled only on the PC GobboNet runs on, and only when the
 *    server can restart itself; an older server says so.
 * C. Pressing it asks first, asks the server once, and reloads the page only
 *    once a new start answers (a later `started`, or 401), not while the old
 *    one is still up.
 */
import fs from 'fs';
import vm from 'vm';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = f => fs.readFileSync(`${ROOT}/${f}`, 'utf8');
const HTML = read('chat.html');
const SRC = read('js/28-update.js');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + String(extra).slice(0, 400) : '')); }
};

console.log('\n=== A. the box ===');
{
  const basics = HTML.slice(HTML.indexOf('id="open-browser-group"'), HTML.indexOf('id="cfg-tour-group"'));
  ok(/id="restart-group"/.test(basics) && /<button type="button" class="btn btn-sm" id="restart-btn" onclick="restartGobboNet\(\)">RESTART<\/button>/.test(basics), 'CONFIG > Basics has RESTART, after When GobboNet Starts');
  ok(/id="tip-restart"/.test(basics) && /only be pressed on the PC GobboNet runs on/.test(basics) && /gobbonet restart/.test(basics), 'its tip says where it works and names the commands');
  ok(/loadRestartPanel\(\)/.test(read('js/15-cards.js')), 'opening CONFIG reads whether it can restart');
}

function page(routes, opts = {}) {
  const els = {};
  const el = (id) => (els[id] = els[id] || { id, disabled: false, textContent: '', dataset: {} });
  const calls = [];
  let reloads = 0;
  const ctx = {
    console, JSON, Number, String, Date, Promise, Math,
    setTimeout: (f) => setTimeout(f, 1),
    IS_SERVED: opts.served !== false,
    window: { location: { origin: 'http://127.0.0.1:9066' } },
    location: { reload: () => { reloads++; } },
    document: { getElementById: (id) => (['restart-btn', 'restart-status'].includes(id) ? el(id) : null) },
    confirm: () => opts.confirm !== false,
    fetch: async (url, init) => {
      const method = (init && init.method) || 'GET';
      const key = method + ' ' + url.replace('http://127.0.0.1:9066', '');
      calls.push(key);
      const r = routes[key];
      const next = r && r.seq ? (r.seq.length > 1 ? r.seq.shift() : r.seq[0]) : r;
      if (!next) return { ok: false, status: 404, json: async () => ({}) };
      if (next === 'down') throw new TypeError('Failed to fetch');
      const [status, body] = next;
      return { ok: status < 300, status, json: async () => body };
    },
  };
  vm.createContext(ctx);
  vm.runInContext(SRC.replace(/^const UPDATE_RESTART_WAIT_MS = \d+;/m, 'const UPDATE_RESTART_WAIT_MS = 400;'), ctx);
  return { ctx, els, calls, reloads: () => reloads };
}

console.log('\n=== B. when it can be pressed ===');
await (async () => {
  let p = page({ 'GET /restart': [200, { can_restart: true, on_this_pc: true }] });
  await p.ctx.loadRestartPanel();
  ok(p.els['restart-btn'].disabled === false && p.els['restart-status'].textContent === '', 'on the PC: enabled');
  p = page({ 'GET /restart': [200, { can_restart: true, on_this_pc: false }] });
  await p.ctx.loadRestartPanel();
  ok(p.els['restart-btn'].disabled && /only be restarted from the PC it runs on/.test(p.els['restart-status'].textContent), 'another device: disabled, and says why');
  p = page({ 'GET /restart': [200, { can_restart: false, on_this_pc: true }] });
  await p.ctx.loadRestartPanel();
  ok(p.els['restart-btn'].disabled && /cannot restart itself/.test(p.els['restart-status'].textContent), 'a server that cannot restart itself: disabled');
  p = page({});
  await p.ctx.loadRestartPanel();
  ok(p.els['restart-btn'].disabled && /older than this page/.test(p.els['restart-status'].textContent), 'an older server: disabled, and says to start it again');
  p = page({}, { served: false });
  await p.ctx.loadRestartPanel();
  ok(p.els['restart-btn'].disabled && p.calls.length === 0, 'opened from a file: disabled, nothing asked');
})();

console.log('\n=== C. pressing it ===');
await (async () => {
  let p = page({ 'POST /restart': [202, { restarting: true, started: 1000 }] }, { confirm: false });
  await p.ctx.restartGobboNet();
  ok(p.calls.length === 0, 'Cancel on the question does nothing');

  p = page({
    'POST /restart': [202, { restarting: true, started: 1000 }],
    'GET /health-fileserver': { seq: [[200, { started: 1000 }], 'down', 'down', [200, { started: 2000 }]] },
  });
  await p.ctx.restartGobboNet();
  ok(p.calls.filter(c => c === 'POST /restart').length === 1, 'asks the server once');
  ok(p.reloads() === 1 && p.calls.filter(c => c === 'GET /health-fileserver').length === 4, 'reloads only once the new start answers, not while the old one is still up');

  p = page({ 'POST /restart': [202, { started: 1000 }], 'GET /health-fileserver': { seq: ['down', [401, { login: '/login' }]] } });
  await p.ctx.restartGobboNet();
  ok(p.reloads() === 1, 'with the password on, the 401 of the new start reloads it');

  p = page({ 'POST /restart': [403, { error: 'GobboNet can only be restarted from the PC it runs on (at http://localhost).' }] });
  await p.ctx.restartGobboNet();
  ok(p.reloads() === 0 && /did not restart: GobboNet can only be restarted from the PC/.test(p.els['restart-status'].textContent) && !p.els['restart-btn'].disabled, 'a refusal is shown, and the button works again');

  p = page({ 'POST /restart': [202, { started: 1000 }], 'GET /health-fileserver': { seq: ['down'] } });
  await p.ctx.restartGobboNet();
  ok(p.reloads() === 0 && /has not come back yet/.test(p.els['restart-status'].textContent), 'if it never comes back, it says what to do');
})();

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
