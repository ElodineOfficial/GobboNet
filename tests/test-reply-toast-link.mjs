/**
 * The "reply finished" toast opens its chat.
 *
 * A reply that finishes in a chat the user is not looking at puts a toast in
 * the header; clicking it (or Tab to it and Enter) opens that chat. Runs the
 * real showModelSwitchToast (js/02-model.js) and notifyReplyFinishedElsewhere
 * (js/10-chat.js) against a small stand-in for the toast element.
 *
 *   A. A plain toast is still a plain notice: no link, clicks pass through.
 *   B. A toast with a chat is a button that opens that chat, once.
 *   C. The link goes when the toast times out or another toast replaces it.
 *   D. notifyReplyFinishedElsewhere: only for another chat, only when the
 *      reply finished (a smart cap counts), never for the chat on screen.
 *   E. A chat deleted since the toast went up is not opened.
 *   F. Wiring: the three places a reply can finish off-screen, the resume
 *      toasts, the CSS, and the key handler that makes Enter work.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const MODEL = read('js/02-model.js');
const CHAT = read('js/10-chat.js');
const CSS = read('css/13-components.css');
const UTILS = read('js/18-utils.js');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + String(extra).slice(0, 500) : '')); }
};
const fn = (src, name, file) => {
  const a = src.indexOf('function ' + name + '(');
  if (a < 0) { console.error(`no function ${name} in ${file}`); process.exit(1); }
  // Walk braces from the first '{' after the signature.
  let i = src.indexOf('{', src.indexOf(')', a)), depth = 0;
  for (; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}' && --depth === 0) return src.slice(a, i + 1);
  }
  console.error(`unbalanced ${name}`); process.exit(1);
};

function makeEl() {
  const classes = new Set(), attrs = {}, listeners = [];
  const el = {
    textContent: '', dataset: {}, title: '',
    classList: {
      add: (...c) => c.forEach(x => classes.add(x)),
      remove: (...c) => c.forEach(x => classes.delete(x)),
      contains: (c) => classes.has(c),
    },
    get className() { return [...classes].join(' '); },
    set className(v) { classes.clear(); String(v).split(/\s+/).filter(Boolean).forEach(x => classes.add(x)); },
    setAttribute: (k, v) => { attrs[k] = String(v); },
    removeAttribute: (k) => { delete attrs[k]; if (k === 'title') el.title = ''; },
    getAttribute: (k) => (k in attrs ? attrs[k] : null),
    addEventListener: (type, f) => listeners.push([type, f]),
    click: () => listeners.filter(([t]) => t === 'click').forEach(([, f]) => f({})),
    _listeners: listeners,
  };
  return el;
}

function setup(threads, activeId) {
  const toast = makeEl();
  const timers = [];
  const calls = { switched: [], scrolled: 0 };
  const ctx = {
    document: { getElementById: (id) => (id === 'model-switch-toast' ? toast : null) },
    setTimeout: (f, ms) => { timers.push({ f, ms, live: true }); return timers.length; },
    clearTimeout: (h) => { if (timers[h - 1]) timers[h - 1].live = false; },
    state: { threads, activeThreadId: activeId },
    console,
  };
  ctx.switchThread = (id) => { calls.switched.push(id); ctx.state.activeThreadId = id; };
  ctx.scrollToBottom = () => { calls.scrolled++; };
  vm.createContext(ctx);
  vm.runInContext([
    'var _toastTimer = null;',
    fn(MODEL, 'showModelSwitchToast', '02-model'),
    fn(MODEL, '_toastSetLink', '02-model'),
    fn(MODEL, '_toastWireClick', '02-model'),
    fn(CHAT, 'notifyReplyFinishedElsewhere', '10-chat'),
  ].join('\n'), ctx);
  const fire = () => timers.filter(t => t.live).forEach(t => { t.live = false; t.f(); });
  return { ctx, toast, timers, calls, fire };
}

const THREADS = [{ id: 'a', name: 'Tavern night' }, { id: 'b', name: 'Space station' }];

console.log('A. a plain toast');
{
  const { ctx, toast } = setup(THREADS, 'a');
  ctx.showModelSwitchToast('Model loaded', 'ok', 3000);
  ok(toast.classList.contains('visible') && toast.classList.contains('t-ok'), 'it shows, in its colour');
  ok(!toast.classList.contains('t-link'), 'no link class');
  ok(toast.getAttribute('role') === null && toast.getAttribute('tabindex') === null, 'not a button, not in the tab order');
  ok(toast.dataset.threadId === undefined, 'no chat on it');
}

console.log('B. a toast with a chat');
{
  const { ctx, toast, calls } = setup(THREADS, 'a');
  ctx.showModelSwitchToast('Reply finished in "Space station" — click to open', 'ok', 8000, { threadId: 'b' });
  ok(toast.classList.contains('t-link') && toast.classList.contains('t-ok'), 'link class and colour');
  ok(toast.getAttribute('role') === 'button' && toast.getAttribute('tabindex') === '0', 'a button you can Tab to');
  ok(toast.dataset.threadId === 'b', 'carries the chat');
  ok(toast.title === 'Open this chat', 'has a tooltip');
  toast.click();
  ok(calls.switched.length === 1 && calls.switched[0] === 'b', 'click opens that chat', JSON.stringify(calls.switched));
  ok(!toast.classList.contains('visible'), 'and puts the toast away');
  ok(!toast.classList.contains('t-link') && toast.getAttribute('role') === null, 'the link is gone after');
  toast.click();
  ok(calls.switched.length === 1, 'a second click does nothing');
  ctx.showModelSwitchToast('x', 'ok', 8000, { threadId: 'a' });
  ctx.showModelSwitchToast('y', 'ok', 8000, { threadId: 'a' });
  ok(toast._listeners.filter(([t]) => t === 'click').length === 1, 'one click listener, however many toasts');
}

console.log('   from the landing page');
{
  const { ctx, toast, calls } = setup(THREADS, null);
  ctx.showModelSwitchToast('done', 'ok', 8000, { threadId: 'a' });
  toast.click();
  ok(calls.switched[0] === 'a', 'opens the chat from no active chat');
}

console.log('   the chat is already open');
{
  const { ctx, toast, calls } = setup(THREADS, 'b');
  ctx.showModelSwitchToast('Still generating', 'info', 4000, { threadId: 'b' });
  toast.click();
  ok(calls.switched.length === 0 && calls.scrolled === 1, 'no switch, just to the bottom');
}

console.log('C. the link goes with the toast');
{
  const { ctx, toast, fire, calls } = setup(THREADS, 'a');
  ctx.showModelSwitchToast('done', 'ok', 8000, { threadId: 'b' });
  fire();
  ok(!toast.classList.contains('visible'), 'timed out');
  ok(!toast.classList.contains('t-link') && toast.dataset.threadId === undefined, 'link cleared on time-out');
  toast.click();
  ok(calls.switched.length === 0, 'a click on the faded toast opens nothing');

  ctx.showModelSwitchToast('done', 'ok', 8000, { threadId: 'b' });
  ctx.showModelSwitchToast('Model loaded', 'ok', 3000);
  ok(!toast.classList.contains('t-link') && toast.getAttribute('tabindex') === null, 'a plain toast replacing it drops the link');
  toast.click();
  ok(calls.switched.length === 0, 'and clicking it opens nothing');

  ctx.showModelSwitchToast('Loading…', 'info', 0, { threadId: 'b' });
  ok(toast.classList.contains('t-link'), 'a toast that stays up (ms 0) keeps its link');
}

console.log('D. notifyReplyFinishedElsewhere');
{
  const { ctx, toast } = setup(THREADS, 'a');
  ctx.notifyReplyFinishedElsewhere(THREADS[1], { errored: false, aborted: false }, {});
  ok(toast.classList.contains('visible') && toast.dataset.threadId === 'b', 'another chat: toast that opens it');
  ok(/Space station/.test(toast.textContent) && /click to open/.test(toast.textContent), 'names the chat and says to click', toast.textContent);
}
{
  const { ctx, toast } = setup(THREADS, 'a');
  ctx.notifyReplyFinishedElsewhere(THREADS[0], { errored: false, aborted: false }, {});
  ok(!toast.classList.contains('visible'), 'the chat on screen: no toast');
}
{
  const { ctx, toast } = setup(THREADS, 'a');
  ctx.notifyReplyFinishedElsewhere(THREADS[1], { errored: true }, {});
  ok(!toast.classList.contains('visible'), 'an error: no toast');
  ctx.notifyReplyFinishedElsewhere(THREADS[1], { aborted: true }, {});
  ok(!toast.classList.contains('visible'), 'stopped: no toast');
  ctx.notifyReplyFinishedElsewhere(THREADS[1], { aborted: true }, { smartCapped: true });
  ok(toast.classList.contains('visible'), 'a smart cap is a finished reply: toast');
}
{
  const { ctx, toast } = setup(THREADS, 'a');
  ctx.notifyReplyFinishedElsewhere(THREADS[1], null, null, 'Reply finished while you were away —');
  ok(/^Reply finished while you were away — "Space station"/.test(toast.textContent), 'custom label', toast.textContent);
  ctx.notifyReplyFinishedElsewhere({ id: 'c', name: 'x'.repeat(80) }, {}, {});
  ok(toast.textContent.includes('"' + 'x'.repeat(32) + '"'), 'long name cut to 32');
}

console.log('E. a deleted chat');
{
  const threads = THREADS.slice();
  const { ctx, toast, calls } = setup(threads, 'a');
  ctx.showModelSwitchToast('done', 'ok', 8000, { threadId: 'b' });
  threads.splice(1, 1);
  toast.click();
  ok(calls.switched.length === 0, 'not opened');
  ok(!toast.classList.contains('visible'), 'the toast still goes');
}

console.log('F. wiring');
{
  const calls = CHAT.match(/notifyReplyFinishedElsewhere\(thread, outcome, (assistantMsg|msg)\)/g) || [];
  ok(calls.length === 3, 'called where a reply finishes off-screen: send, regenerate, re-attached', calls.length);
  ok(/if \(live\) notifyReplyFinishedElsewhere\(thread, outcome, msg\)/.test(CHAT), 're-attach only (the quiet replay has its own toast)');
  ok(/notifyReplyFinishedElsewhere\(thread, outcome, null, 'Reply finished while you were away —'\)/.test(CHAT), 'away toast opens the chat when it is not on screen');
  ok(/Still generating in[^\n]*\n[^\n]*thread\.id === state\.activeThreadId \? undefined : \{ threadId: thread\.id \}/.test(CHAT), 'still-generating toast opens its chat');
  ok(/#model-switch-toast\.visible\.t-link\s*\{[^}]*pointer-events:\s*auto/.test(CSS), 'CSS: only a showing linked toast takes clicks');
  ok(/#model-switch-toast\s*\{[^}]*pointer-events:\s*none/.test(CSS), 'CSS: the plain toast still lets clicks through');
  ok(UTILS.includes(`t.matches('[role="button"][tabindex]')`), 'Enter and Space click a role="button" (js/18-utils.js)');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
