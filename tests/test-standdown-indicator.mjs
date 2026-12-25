/**
 * Discord request (11 Dec 2026): "Change our indicators to note between
 * genuinely offline and standing down for less jumpscares that users aren't
 * connecting".
 *
 * Idle stand-down unloads the model to free memory; the next message reloads
 * it. The header used to show that as a red dot and "Error: HTTP 503", and the
 * home screen as "OFFLINE -- llama-server is not responding". This holds:
 *
 *   A. what the header shows for each state (connectionIndicator);
 *   B. checkConnection, run for real against a fake server: standing down
 *      (with /swap-status, and from the proxy's 503 alone), loading, a failed
 *      load, GobboNet unreachable, and back to connected;
 *   C. the home screen pill;
 *   D. scheduled messages are not held back by a stand-down;
 *   E. the styles.
 */
import fs from 'fs';
import vm from 'vm';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const SEARCH = read('js/11-search.js');
const DASH = read('js/13-dashboard.js');
const SCHED = read('js/22-scheduler.js');
const CHAT_CSS = read('css/04-chat.css');
const DASH_CSS = read('css/09-dashboard.css');

let pass = 0, fail = 0;
const ok = (cond, label, extra) => {
  if (cond) { pass++; console.log('  ✓ ' + label); }
  else { fail++; console.log('  ✗ ' + label + (extra !== undefined ? '\n      ' + String(extra).slice(0, 600) : '')); }
};
const slice = (src, from, to, what) => {
  const a = src.indexOf(from); const b = src.indexOf(to, a + 1);
  if (a < 0 || b < 0) throw new Error('cannot find ' + what);
  return src.slice(a, b);
};
const fnBody = (src, sig) => {
  const a = src.indexOf(sig); if (a < 0) throw new Error('cannot find ' + sig);
  let i = src.indexOf('{', a), depth = 0;
  for (; i < src.length; i++) { if (src[i] === '{') depth++; else if (src[i] === '}' && --depth === 0) return src.slice(a, i + 1) + '\n'; }
  throw new Error('unbalanced ' + sig);
};

class ClassList {
  constructor() { this.s = new Set(); }
  add(c) { this.s.add(c); } remove(c) { this.s.delete(c); }
  toggle(c, on) { if (on === undefined) on = !this.s.has(c); on ? this.s.add(c) : this.s.delete(c); return on; }
  contains(c) { return this.s.has(c); }
}
const el = () => ({ classList: new ClassList(), style: {}, textContent: 'Checking...', title: '' });

function harness() {
  const dot = el(), label = el();
  const routes = {};
  const res = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => (typeof body === 'string' ? JSON.parse(body) : body) });
  const call = (url) => {
    const r = routes[url];
    if (!r) return Promise.resolve(res(404, { error: 'not found' }));
    if (r === 'throw') return Promise.reject(new TypeError('Failed to fetch'));
    return Promise.resolve(res(r[0], r[1]));
  };
  const ctx = vm.createContext({
    console, IS_SERVED: true, LLAMA_URL: 'http://x/llm',
    document: { getElementById: (id) => (id === 'status-dot' ? dot : id === 'status-label' ? label : null) },
    privacyFetch: (u) => call(u), fetch: (u) => call(u),
  });
  vm.runInContext("let serverConnected = false, serverOfflineReason = '', serverOfflinePhase = '', serverOfflineCause = '', serverOfflineAdvice = '';", ctx);
  vm.runInContext(slice(SEARCH, 'const STANDING_DOWN_NOTE', '/* ================================================================\n   WHY IS IT DOWN?', 'the connection check'), ctx);
  vm.runInContext(fnBody(SEARCH, 'async function refreshOfflineReason()'), ctx);
  return { ctx, dot, label, routes, get: (n) => vm.runInContext(n, ctx) };
}

console.log('\n=== A. what the header shows ===');
{
  const { ctx } = harness();
  const ci = (c) => ctx.connectionIndicator(c);
  let v = ci({ ok: true, ready: true });
  ok(v.dot === 'connected' && v.label === 'Connected' && v.color === '', 'up and ready: Connected');
  v = ci({ ok: true, ready: false });
  ok(v.dot === 'connected' && v.label === 'Loading model...', 'up, model loading: Loading model...');
  v = ci({ status: 503, phase: 'stood_down' });
  ok(v.dot === 'standing-down' && v.label === 'Standing down' && !/red/.test(v.color), 'stood down: Standing down, never red', JSON.stringify(v));
  ok(/next message reloads it/.test(v.title), 'and says the next message reloads it', v.title);
  v = ci({ status: 503, phase: 'starting', name: 'qwen4.gguf' });
  ok(v.dot === 'loading' && v.label === 'Loading model...' && v.title === 'Loading qwen4.gguf' && !/red/.test(v.color), 'reloading: Loading model..., not an error', JSON.stringify(v));
  v = ci({ status: 502, phase: 'error', advice: 'Out of GPU memory.' });
  ok(v.dot === '' && v.label === 'Error: HTTP 502' && /red/.test(v.color) && v.title === 'Out of GPU memory.', 'a failed load: red, as before, with the advice as its tip');
  v = ci({ failedFetch: true, error: 'Failed to fetch' });
  ok(v.dot === '' && v.label === 'No connection' && /red/.test(v.color), 'GobboNet unreachable: No connection, red');
  v = ci({ error: 'NetworkError when attempting to fetch resource but much longer' });
  ok(v.label === 'Error: ' + 'NetworkError when attempting to fetch resource but much longer'.slice(0, 30), 'another failure: its message, cut short as before');
}

console.log('\n=== B. checkConnection against a fake server ===');
{
  const h = harness();
  const { routes, dot, label } = h;
  const red = () => /red/.test(label.style.color);

  routes['http://x/llm/health'] = [200, { status: 'ok' }];
  await h.ctx.checkConnection();
  ok(h.get('serverConnected') && dot.classList.contains('connected') && label.textContent === 'Connected', 'up: Connected, green dot');

  routes['http://x/llm/health'] = [503, { error: 'the model is stood down to free VRAM', detail: 'it reloads automatically on your next message' }];
  routes['/swap-status'] = [200, { phase: 'stood_down', message: 'Model unloaded to free VRAM. It will reload on the next message.' }];
  await h.ctx.checkConnection();
  ok(!h.get('serverConnected') && h.get('serverStandingDown()'), 'stood down: not connected, but standing down');
  ok(dot.classList.contains('standing-down') && !dot.classList.contains('connected') && label.textContent === 'Standing down' && !red(),
     'the header says Standing down with a calm dot', label.textContent + ' ' + label.style.color);
  ok(/next message reloads it/.test(label.title) && dot.title === label.title, 'hovering says why');
  ok(h.get('serverOfflineReason') === '', 'and there is no "reason" to show as a fault');

  delete routes['/swap-status'];
  await h.ctx.checkConnection();
  ok(label.textContent === 'Standing down' && h.get("serverOfflinePhase") === 'stood_down', 'with no /swap-status, the proxy\'s 503 alone still says standing down');

  routes['http://x/llm/health'] = [503, { error: { code: 503, message: 'Loading model' } }];
  routes['/swap-status'] = [200, { phase: 'starting', name: 'qwen4.gguf', message: 'Reloading model after idle stand-down' }];
  await h.ctx.checkConnection();
  ok(label.textContent === 'Loading model...' && dot.classList.contains('loading') && !dot.classList.contains('standing-down') && !red(),
     'reloading after a message: Loading model..., not an error', label.textContent);

  routes['http://x/llm/health'] = [503, { error: 'busy' }];
  delete routes['/swap-status'];
  await h.ctx.checkConnection();
  ok(label.textContent === 'Error: HTTP 503' && red() && !dot.classList.contains('loading'), 'any other 503: an error, red, as before');

  routes['http://x/llm/health'] = [502, 'not json at all'];
  routes['/swap-status'] = [200, { phase: 'error', message: 'ggml_vulkan: ErrorOutOfDeviceMemory', cause: 'vram', advice: 'Not enough GPU memory.' }];
  await h.ctx.checkConnection();
  ok(label.textContent === 'Error: HTTP 502' && red() && label.title === 'Not enough GPU memory.', 'a failed load: red, with the advice on hover');

  routes['http://x/llm/health'] = 'throw';
  routes['/swap-status'] = 'throw';
  await h.ctx.checkConnection();
  ok(label.textContent === 'No connection' && red() && !h.get('serverStandingDown()'), 'GobboNet itself unreachable: No connection, red');

  routes['http://x/llm/health'] = [200, { status: 'ok' }];
  await h.ctx.checkConnection();
  ok(dot.classList.contains('connected') && !dot.classList.contains('standing-down') && !dot.classList.contains('loading') && label.textContent === 'Connected' && label.title === '',
     'back up: Connected, and the other states are cleared');
}

console.log('\n=== B2. the server side it reads ===');
{
  const GO = read('internal/server/standdown.go');
  const SUP = read('internal/supervisor/standdown.go');
  ok(/"the model is stood down to free VRAM"/.test(GO) && /StatusServiceUnavailable,\s*"the model is stood down/.test(GO),
     'a health check while stood down gets a 503 that says "stood down" (what the page matches)');
  ok(/PhaseStoodDown = "stood_down"/.test(SUP) && /setStatus\(PhaseStoodDown/.test(SUP), '/swap-status reports the phase as stood_down');
  ok(/setStatus\(PhaseStarting, file, file, "Reloading model after idle stand-down"/.test(SUP), 'and starting while it reloads');
}

console.log('\n=== C. the home screen ===');
{
  const ctx = vm.createContext({ escapeHtml: (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
    STANDING_DOWN_NOTE: 'Resting.', serverConnected: false, serverOfflineReason: '', serverOfflinePhase: 'stood_down', serverOfflineCause: '', serverOfflineAdvice: '' });
  vm.runInContext(fnBody(DASH, 'function offlineStatusHtml()') + fnBody(DASH, 'function offlineDetailsHtml()'), ctx);
  const pill = ctx.offlineStatusHtml();
  ok(/class="landing-status-idle"/.test(pill) && /STANDING DOWN/.test(pill) && !/OFFLINE/.test(pill), 'stood down: STANDING DOWN, not OFFLINE', pill);
  ok(/next message reloads it/.test(pill) && /title="Resting\."/.test(pill), 'says the next message reloads it, with the note on hover');
  ok(ctx.offlineDetailsHtml() === '', 'no "details" box: nothing failed');
  ctx.serverOfflinePhase = '';
  ok(/OFFLINE — llama-server is not responding/.test(ctx.offlineStatusHtml()), 'genuinely offline still says OFFLINE');
}

console.log('\n=== D. scheduled messages ===');
{
  const guard = fnBody(SCHED, 'function checkSchedules()').split('\n').slice(0, 6).join('\n');
  ok(/!serverConnected && !\(typeof serverStandingDown === 'function' && serverStandingDown\(\)\)/.test(guard),
     'a scheduled message goes out while the model is stood down (it reloads it); not while offline', guard);
  ok(/isGenerating \|\|/.test(guard), 'and still not while a reply is being written');
}

console.log('\n=== E. styles ===');
{
  ok(/\.status-dot\.standing-down\s*\{[^}]*background:\s*transparent[^}]*box-shadow:\s*none/.test(CHAT_CSS), 'the standing-down dot is hollow and unlit');
  ok(/\.status-dot\.loading\s*\{/.test(CHAT_CSS), 'the loading dot has its own colour');
  ok(/\.landing-status-idle\s*\{[^}]*color:\s*var\(--cyan-mid\)/.test(DASH_CSS), 'the home screen pill is calm blue');
  ok(/--cyan-mid:/.test(read('css/01-tokens.css')), 'and that colour exists');
}

console.log('\n=== F. phone widths: the header keeps its right end on screen (1.8.5) ===');
{
  const RESP = read('css/10-responsive.css');
  const block = (q) => { const i = RESP.indexOf('@media (max-width: ' + q + ')'); return i < 0 ? '' : RESP.slice(i, RESP.indexOf('\n}\n', i)); };
  const m700 = block('700px'), m400 = block('400px');
  const rule = (css, sel) => { const i = css.indexOf(sel + ' {'); return i < 0 ? '' : css.slice(i, css.indexOf('}', i)); };
  ok(/flex-shrink:\s*1/.test(rule(m700, '.chat-header .header-model-wrap')) && /min-width:\s*0/.test(rule(m700, '.chat-header .header-model-wrap')),
     'on a phone the model picker gives up room first');
  ok(/display:\s*none/.test(rule(m700, '.chat-header .header-model-label')), 'the MODEL word is hidden on a phone (the picker still names the model)');
  const sel = rule(m700, '.chat-header #header-model-select');
  ok(/max-width:\s*120px/.test(sel) && /min-width:\s*64px/.test(sel), 'the picker is at most 120px wide on a phone', sel);
  ok(/max-width:\s*96px/.test(rule(m400, '.chat-header #header-model-select')), 'and 96px on a small phone');
  const lab = rule(m700, '.chat-header .status-label');
  ok(/flex-shrink:\s*0/.test(lab) && /white-space:\s*normal/.test(lab) && /line-clamp:\s*2/.test(lab),
     'the status words never shrink away and may take two lines', lab);
  ok(/flex-shrink:\s*0/.test(rule(m700, '.status-dot')) && /flex-shrink:\s*0/.test(rule(m700, '.privacy-badge')),
     'the dot and the lock keep their size');
  ok(/min-width:\s*56px/.test(rule(m700, '.chat-header .thread-title')), "a few letters of the chat's name stay");
  // These rules must beat the plain ones in css/13-components.css, which loads after 10-responsive.css.
  const HTML = read('chat.html');
  ok(HTML.indexOf('css/10-responsive.css') < HTML.indexOf('css/13-components.css') &&
     /^\.header-model-wrap\s*\{[^}]*flex-shrink:\s*0/m.test(read('css/13-components.css')),
     'the phone rules are more specific than the later plain rules they override');
  ok(/#msg-input::placeholder\s*\{[^}]*white-space:\s*nowrap[^}]*text-overflow:\s*ellipsis/.test(m700),
     'the hint in the empty message box stays on one line on a phone');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
