/**
 * Chat inspiration (issue #80, js/30-inspire.js): the 💡 button asks the
 * local model for three ideas for the user's next message, from the persona
 * and the chat; picking one fills the message box and sends nothing.
 *
 *   A. Reading the model's answer (inspireParseIdeas).
 *   B. What the model is asked (inspireBuildMessages).
 *   C. One request, end to end, against a fake engine and a fake page.
 *   D. Wiring: the page, sendMessage, updateInputState, privacy.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const SRC = read('js/30-inspire.js');
const HTML = read('chat.html');
const CHAT = read('js/10-chat.js');
const DASH = read('js/13-dashboard.js');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); }
};
const eq = (a, b, l) => ok(JSON.stringify(a) === JSON.stringify(b), l, 'got:  ' + JSON.stringify(a) + '\n      want: ' + JSON.stringify(b));

/* A small fake page: the elements the module touches, and its listeners. */
function makePage() {
  const els = {};
  const mk = (id) => (els[id] = {
    id, innerHTML: '', value: '', style: {}, attrs: {}, focused: false, events: [],
    setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k]; },
    focus() { doc.activeElement = this; }, dispatchEvent(e) { this.events.push(e.type); return true; },
    setSelectionRange() {}, contains() { return false; },
  });
  mk('inspire-tray'); els['inspire-tray'].style.display = 'none';
  mk('inspire-btn'); mk('msg-input');
  const listeners = {};
  const doc = {
    activeElement: null,
    getElementById: (id) => els[id] || null,
    querySelector: () => null,
    addEventListener: (t, fn) => { (listeners[t] = listeners[t] || []).push(fn); },
  };
  return { els, doc, listeners };
}

function makeContext(opts = {}) {
  const page = makePage();
  const toasts = [], requests = [];
  const thread = opts.thread || { id: 't1', messages: [] };
  const persona = opts.persona || { id: 'p1', name: 'Rin', description: '{{user}} is a ranger who talks to {{char}} like an old friend.' };
  const card = { id: 'c1', name: 'Goblin' };
  const ctx = {
    console, setTimeout, clearTimeout, AbortController, TextDecoder, TextEncoder, JSON, Math, Number, String, RegExp, Array, Promise,
    Event: class { constructor(t) { this.type = t; } },
    document: page.doc,
    state: { threads: [thread] },
    isGenerating: !!opts.generating,
    _remoteMode: false,
    LLAMA_URL: 'http://pc/llm',
    getActiveThread: () => ctx._active,
    getActivePersona: () => persona,
    getActiveCard: () => card,
    replyCardForThread: () => card,
    threadGroup: () => opts.group || null,
    groupActiveMembers: (g) => g.members,
    makeCastResolver: () => ({ cardFor: (m) => ({ name: m.cardName || card.name }), personaFor: () => persona }),
    translateTemplates: (t, c, u) => String(t).replace(/\{\{char\}\}/g, c).replace(/\{\{user\}\}/g, u),
    getServerContextSize: async () => opts.ctx || null,
    getRequestModelName: () => 'model.gguf',
    escapeHtml: (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
    showModelSwitchToast: (msg) => toasts.push(msg),
    extractTokenFromLine: (line) => {
      if (!line.startsWith('data: ') || line.includes('[DONE]')) return null;
      const d = JSON.parse(line.slice(6)).choices[0].delta;
      return d.content ? { text: d.content, field: 'content' } : null;
    },
    processStreamDelta: (msg, text) => { msg.content += text; },
    finalizeStreamMessage: (msg) => { msg.content = msg.content.trim(); },
    privacyFetch: async (url, init) => {
      requests.push({ url, body: JSON.parse(init.body) });
      if (opts.status && opts.status !== 200) return { ok: false, status: opts.status };
      const answer = opts.answer !== undefined ? opts.answer : '1. *waves* Hello there!\n2. "What brings you here?"\n3. I sit by the fire and wait.';
      const chunks = [answer.slice(0, 7), answer.slice(7)].map(t => 'data: ' + JSON.stringify({ choices: [{ delta: { content: t } }] }) + '\n');
      chunks.push('data: [DONE]\n');
      let i = 0;
      return { ok: true, status: 200, body: { getReader: () => ({ read: async () => i < chunks.length ? { done: false, value: new TextEncoder().encode(chunks[i++]) } : { done: true } }) } };
    },
  };
  ctx._active = thread;
  vm.createContext(ctx);
  vm.runInContext(SRC, ctx, { filename: 'js/30-inspire.js' });
  return { ctx, page, toasts, requests, thread };
}

console.log('\n=== A. reading the answer ===');
{
  const { ctx } = makeContext();
  const P = (t, n) => Array.from(ctx.inspireParseIdeas(t, n || 'Rin'));
  eq(P('1. Hello\n2. Wave\n3. Leave'), ['Hello', 'Wave', 'Leave'], 'numbered lines become three ideas');
  eq(P('Here are some options:\n1) Hi\n2) *nods*\n3) Bye\n4) Extra'), ['Hi', '*nods*', 'Bye'], 'a preamble is dropped and only three are kept');
  eq(P('- one\n- two'), ['one', 'two'], 'a bulleted list works, and fewer than three is allowed');
  eq(P('1. "Where are we going?"'), ['Where are we going?'], 'quotes around the whole line are taken off');
  eq(P('1. "Run," I say. "Now."'), ['"Run," I say. "Now."'], 'speech inside a line keeps its quotes');
  eq(P('1. Rin: I draw my bow.'), ['I draw my bow.'], 'the persona\'s name in front is taken off');
  eq(P('1. **Option 1:** I laugh.'), ['I laugh.'], 'an "Option 1:" label is taken off');
  eq(P('1. Same\n2. same\n3. Other'), ['Same', 'Other'], 'repeats are dropped');
  eq(P('Just one idea with no numbers'), ['Just one idea with no numbers'], 'an unnumbered answer still gives its lines');
  eq(P(''), [], 'an empty answer gives no ideas');
  ok(P('1. ' + 'word '.repeat(200))[0].length <= 410, 'a runaway idea is cut short');
}

console.log('\n=== B. what the model is asked ===');
{
  const msgs = [];
  for (let i = 0; i < 20; i++) msgs.push({ role: i % 2 ? 'assistant' : 'user', content: 'message ' + i });
  msgs[0].archived = true;
  msgs.push({ role: 'system', content: 'hidden note' });
  const thread = { id: 't1', messages: msgs, lore: 'They met at the river.' };
  const { ctx } = makeContext({ thread });
  const b = ctx.inspireBuildMessages(thread, 6000);
  const sys = b.messages[0].content, user = b.messages[1].content;
  eq([b.messages[0].role, b.messages[1].role], ['system', 'user'], 'a system message and a user message');
  ok(/exactly 3 options for Rin's next message/.test(sys) && /in the first person/.test(sys), 'asks for three options written as the persona');
  ok(/numbered 1\. 2\. 3\./.test(sys), 'asks for a numbered list, which the reader expects');
  ok(/About Rin:\nRin is a ranger who talks to Goblin like an old friend\./.test(user), 'the persona\'s description goes in, with {{user}} and {{char}} filled in');
  ok(/The story so far:\nThey met at the river\./.test(user), 'the chat\'s lore goes in');
  ok(/Rin: message 18/.test(user) && /Goblin: message 19/.test(user), 'the newest messages go in, named');
  ok(!/message 7\b/.test(user) && /message 8\b/.test(user), 'only the last 12 messages go in');
  ok(!/hidden note/.test(user), 'messages that are not the user\'s or a character\'s stay out');
  ok(user.indexOf('message 18') < user.indexOf('message 19'), 'newest last');
  const wordy = { id: 'tw', messages: msgs.map(m => ({ ...m, content: m.content + ' ' + 'y'.repeat(600) })) };
  const small = ctx.inspireBuildMessages(wordy, 100).messages[1].content;
  ok(/message 19/.test(small) && !/message 18/.test(small), 'a small window keeps the newest message, and only what fits');
  const long = { id: 't2', messages: [{ role: 'user', content: 'start ' + 'x'.repeat(5000) + ' the end' }] };
  ok(/\[\.\.\.\] .*the end/.test(ctx.inspireBuildMessages(long, 6000).messages[1].content), 'a long message keeps its end');
  const empty = ctx.inspireBuildMessages({ id: 't3', messages: [] }, 6000).messages[1].content;
  ok(/has not started yet/.test(empty), 'an empty chat asks for ways to open it');
  const g = makeContext({ group: { members: [{ card: { name: 'Ada' } }, { card: { name: 'Bo' } }] } });
  eq(g.ctx.inspireBuildMessages({ id: 't', messages: [] }, 6000).charName, 'Ada, Bo', 'in a group chat, the members are who the persona talks to');
}

console.log('\n=== C. one request, end to end ===');
await (async () => {
  const thread = { id: 't1', messages: [{ role: 'user', content: 'Hi' }, { role: 'assistant', content: 'Hello, traveller.' }] };
  const { ctx, page, requests } = makeContext({ thread, ctx: 4096 });
  const input = page.els['msg-input'], tray = page.els['inspire-tray'];
  await ctx.inspireRequest();
  eq(requests.length, 1, 'one request');
  ok(requests[0].url === 'http://pc/llm/v1/chat/completions', 'it goes to this PC\'s engine, as a reply does', requests[0].url);
  ok(requests[0].body.chat_template_kwargs && requests[0].body.chat_template_kwargs.enable_thinking === false, 'the reasoning step is asked to stand down');
  ok(requests[0].body.stream === true && requests[0].body.max_tokens === 400, 'streamed, with a small answer limit');
  ok(tray.style.display === '' && (tray.innerHTML.match(/class="inspire-idea"/g) || []).length === 3, 'the tray shows three ideas', tray.innerHTML);
  ok(/&quot;What brings you here\?&quot;/.test(tray.innerHTML) || /What brings you here\?/.test(tray.innerHTML), 'the ideas are shown');
  ok(!/onclick=/.test(tray.innerHTML), 'the model\'s text is never put into an inline handler');
  ok(page.els['inspire-btn'].attrs['aria-expanded'] === 'true', 'the button says the tray is open');
  input.value = '';
  ctx.inspirePick(1);
  ok(input.value === 'What brings you here?', 'picking an idea fills an empty message box', input.value);
  ok(input.events.includes('input'), 'and the box is told, so it grows to fit');
  ok(tray.style.display === 'none', 'the tray closes after a pick');
  eq(requests.length, 1, 'picking sends nothing');

  await ctx.inspireRequest();
  input.value = 'I begin:  ';
  ctx.inspirePick(0);
  ok(input.value === 'I begin:\n*waves* Hello there!', 'picking adds to what is already in the box, on a new line', input.value);

  await ctx.inspireRequest();
  ctx._active = { id: 'other', messages: [] };
  ctx.inspireSync();
  ok(tray.style.display === 'none', 'the tray closes when another chat is shown');
  ctx._active = thread;
  await ctx.inspireRequest();
  ctx.isGenerating = true; ctx.inspireSync(); ctx.isGenerating = false;
  ok(tray.style.display === 'none', 'the tray closes when a reply starts');
})();
await (async () => {
  const { ctx, requests, toasts, page } = makeContext({ generating: true });
  await ctx.inspireRequest();
  ok(requests.length === 0 && toasts.length === 1 && page.els['inspire-tray'].style.display === 'none', 'while a reply is being written nothing is asked, and a note says why');
})();
await (async () => {
  const { ctx, page } = makeContext({ status: 503 });
  await ctx.inspireRequest();
  ok(/could not be reached \(HTTP 503\)/.test(page.els['inspire-tray'].innerHTML) && /TRY AGAIN/.test(page.els['inspire-tray'].innerHTML), 'an engine error is shown, with TRY AGAIN');
})();
await (async () => {
  const { ctx, page } = makeContext({ answer: '   ' });
  await ctx.inspireRequest();
  ok(/gave no ideas/.test(page.els['inspire-tray'].innerHTML), 'an empty answer says so');
})();
await (async () => {
  const { ctx, page } = makeContext({ answer: '1. <img src=x onerror=alert(1)>' });
  await ctx.inspireRequest();
  ok(!/<img/.test(page.els['inspire-tray'].innerHTML) && /&lt;img/.test(page.els['inspire-tray'].innerHTML), 'the model\'s text is escaped');
})();
await (async () => {
  const { ctx, page, requests } = makeContext();
  const p = ctx.inspireRequest();
  ctx.inspireClose(false);
  await p;
  ok(page.els['inspire-tray'].style.display === 'none' && requests.length <= 1, 'closing the tray mid-request leaves it closed');
})();

console.log('\n=== D. wiring ===');
{
  ok(/<script src="js\/29-groups\.js"><\/script>\s*<script src="js\/30-inspire\.js"><\/script>/.test(HTML), 'chat.html loads it last, after the groups module');
  ok(/id="inspire-btn"[^>]*onclick="inspireToggle\(\)"[^>]*aria-label=/.test(HTML), 'the 💡 button is in the message row, with a name');
  ok(/id="inspire-tray" style="display:none;"/.test(HTML), 'the tray starts hidden');
  ok(/if \(\(!content && !hasAttachments\) \|\| isGenerating\) return;\s*\/\/[^\n]*\n[^\n]*\n\s*if \(typeof inspireClose === 'function'\)/.test(CHAT), 'sendMessage closes the tray before it starts a reply');
  ok(/if \(typeof inspireSync === 'function'\)/.test(DASH), 'updateInputState keeps the tray to its chat');
  ok(!/buildContextMessages\s*\(/.test(SRC.replace(/\/\*[\s\S]*?\*\//g, '')), 'it does not use buildContextMessages, which can start a lore pass');
  const urls = SRC.match(/https?:\/\/[^\s'"`)]+/g) || [];
  ok(urls.length === 0 && /privacyFetch\(LLAMA_URL \+ '\/v1\/chat\/completions'/.test(SRC) && !/\bfetch\(/.test(SRC.replace(/privacyFetch\(/g, '')),
     'its one request goes to the local engine, and nowhere else', urls);
  ok(!/localStorage|saveState|saveNow/.test(SRC), 'it stores nothing');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
