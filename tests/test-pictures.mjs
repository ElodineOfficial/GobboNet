/**
 * Pictures in the chat (1.8.4, ComfyUI step 2, js/32-pictures.js): one
 * picture made by ComfyUI through GobboNet, kept in the chat under the
 * newest message.
 *
 *   A. Reading the model's prompt (pictureCleanPrompt).
 *   B. What the model is asked (pictureBuildPromptMessages).
 *   C. One picture, end to end, against a fake GobboNet and a fake engine.
 *   D. Drawing it (picturesHtmlFor), escaped.
 *   E. Wiring: the page, renderMessages, the styles, privacy.
 *   F. Asking for a picture (step 3): the 🎨 button, ImageGen, and
 *      window.GobboNetImageGen for the ImageGen Button mod.
 *   G. comfyui_pause_chat (step 4).
 *   H. 1.8.5: 🎨 Picture in one message's ▾ menu, the user's or the
 *      character's, drawn from that message and the character card.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const SRC = read('js/32-pictures.js');
const HTML = read('chat.html');
const DASH = read('js/13-dashboard.js');
const CSS = read('css/13-components.css');
const CHATCSS = read('css/04-chat.css');
const CHAT = read('js/10-chat.js');
const PANEL = read('js/31-comfyui.js');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); }
};
const eq = (a, b, l) => ok(JSON.stringify(a) === JSON.stringify(b), l, 'got:  ' + JSON.stringify(a) + '\n      want: ' + JSON.stringify(b));

const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');

function makeContext(opts = {}) {
  const toasts = [], fetches = [], modelAsks = [];
  let saves = 0, renders = 0;
  const thread = opts.thread || { id: 't1', name: 'Tavern night', messages: [
    { role: 'assistant', content: 'Welcome, traveller.' },
    { role: 'user', content: 'I sit by the fire.' },
    { role: 'assistant', content: 'Grub pours you a mug of something green.' },
  ] };
  const persona = { id: 'p1', name: 'Rin', description: '{{user}} is a ranger in a green cloak.' };
  const card = { id: 'c1', name: 'Grub', personality: '{{char}} is a short goblin innkeeper with big ears and a leather apron.' };
  let polls = 0;
  const job = (state, extra) => Object.assign({ id: '0123456789abcdef', state, detail: state === 'making' ? 'ComfyUI is making the picture…' : '' }, extra || {});
  const ctx = {
    console, setTimeout, clearTimeout, setInterval, clearInterval, AbortController, TextDecoder, TextEncoder, JSON, Math, Number, String, RegExp, Array, Promise, Map, Date, Uint8Array, Blob, URL,
    DOMException,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    IS_SERVED: true,
    window: { location: { origin: 'http://pc:8080' }, open: () => {} },
    document: undefined,
    state: { threads: [thread], activeThreadId: opts.active || 't1' },
    isGenerating: !!opts.generating,
    _remoteMode: false,
    LLAMA_URL: 'http://pc:8080/llm',
    getActiveThread: () => thread,
    getActivePersona: () => persona,
    getActiveCard: () => card,
    replyCardForThread: () => card,
    makeCastResolver: () => ({ cardFor: () => card, personaFor: () => persona }),
    translateTemplates: (t, c, u) => String(t).replace(/\{\{char\}\}/g, c).replace(/\{\{user\}\}/g, u),
    getRequestModelName: () => 'model.gguf',
    escapeHtml: (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
    safeImageUrl: (v) => /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=\s]*$/i.test(String(v)) ? String(v) : '',
    showModelSwitchToast: (msg, kind, ms, o) => toasts.push({ msg, kind, threadId: o && o.threadId }),
    saveState: () => { saves++; },
    renderMessages: () => { renders++; },
    confirm: () => true,
    FileReader: class {
      readAsDataURL(blob) {
        blob.arrayBuffer().then(b => { this.result = 'data:' + (blob.type || 'image/png') + ';base64,' + Buffer.from(b).toString('base64'); this.onload(); });
      }
    },
    extractTokenFromLine: (line) => {
      if (!line.startsWith('data: ') || line.includes('[DONE]')) return null;
      const d = JSON.parse(line.slice(6)).choices[0].delta;
      return d.content ? { text: d.content, field: 'content' } : null;
    },
    processStreamDelta: (msg, text) => { msg.content += text; },
    finalizeStreamMessage: (msg) => { msg.content = msg.content.trim(); },
    privacyFetch: async (url, init) => {
      modelAsks.push({ url, body: JSON.parse(init.body) });
      const answer = opts.answer !== undefined ? opts.answer : 'Prompt: a short goblin innkeeper, big ears, leather apron, pouring green drink,\ncozy tavern, firelight';
      const chunks = ['data: ' + JSON.stringify({ choices: [{ delta: { content: answer } }] }) + '\n', 'data: [DONE]\n'];
      let i = 0;
      return { ok: true, status: 200, body: { getReader: () => ({ read: async () => i < chunks.length ? { done: false, value: new TextEncoder().encode(chunks[i++]) } : { done: true } }) } };
    },
    fetch: async (url, init) => {
      init = init || {};
      const method = init.method || 'GET';
      fetches.push({ url, method, body: init.body ? JSON.parse(init.body) : undefined });
      if (init.signal && init.signal.aborted) throw new DOMException('aborted', 'AbortError');
      const json = (status, body) => ({ ok: status < 300, status, json: async () => body });
      if (opts.hook) { const r = opts.hook(ctx, url, method, polls); if (r) return r; }
      if (method === 'POST') return opts.refuse ? json(409, { error: opts.refuse }) : json(202, job('starting', { detail: 'Starting ComfyUI…' }));
      if (method === 'DELETE') return json(204, {});
      if (/\/image\?/.test(url)) return { ok: true, status: 200, blob: async () => new Blob([PNG], { type: 'image/png' }) };
      polls++;
      if (opts.failAt && polls >= opts.failAt) return json(200, job('error', { error: 'The graphics card ran out of memory making this picture.' }));
      if (polls < 3) return json(200, job('making'));
      return json(200, job('done', { seed: 4242, checkpoint: 'sd_xl_base_1.0.safetensors', width: 1024, height: 1024, seconds: 12.5, mime: 'image/png' }));
    },
  };
  vm.createContext(ctx);
  vm.runInContext(SRC.replace(/^const PICTURE_POLL_MS = \d+;/m, 'const PICTURE_POLL_MS = 1;') + '\n;this.__pending = _picturePending;', ctx, { filename: 'js/32-pictures.js' });
  return { ctx, toasts, fetches, modelAsks, thread, counts: () => ({ saves, renders }) };
}

console.log('\n=== A. reading the prompt ===');
{
  const { ctx } = makeContext();
  const C = (t) => ctx.pictureCleanPrompt(t);
  eq(C('a goblin, a tavern'), 'a goblin, a tavern', 'a plain prompt stays as it is');
  eq(C('Prompt: a goblin, a tavern'), 'a goblin, a tavern', 'a "Prompt:" label is taken off');
  eq(C("Here's the prompt:\n\"a goblin, firelight\""), 'a goblin, firelight', 'a preamble and wrapping quotes are taken off');
  eq(C('```\na goblin\nfirelight\n```'), 'a goblin, firelight', 'a code block and line breaks become one line');
  eq(C('- a goblin\n- firelight'), 'a goblin, firelight', 'a list becomes one line');
  eq(C('**a goblin**, , firelight,'), 'a goblin, firelight', 'bold and empty commas are tidied');
  ok(C(('word, ').repeat(400)).length <= 1000, 'a runaway prompt is cut short, at a comma');
  eq(C(''), '', 'nothing gives nothing');
}

console.log('\n=== B. what the model is asked ===');
{
  const msgs = [];
  for (let i = 0; i < 12; i++) msgs.push({ role: i % 2 ? 'assistant' : 'user', content: 'message ' + i });
  msgs[0].archived = true;
  msgs.push({ role: 'system', content: 'hidden note' });
  const thread = { id: 't1', messages: msgs };
  const { ctx } = makeContext({ thread });
  const b = ctx.pictureBuildPromptMessages(thread);
  const sys = b.messages[0].content, user = b.messages[1].content;
  eq([b.messages[0].role, b.messages[1].role], ['system', 'user'], 'a system message and a user message');
  ok(/image generator/.test(sys) && /does not know anyone by name/.test(sys) && /at most 60 words/.test(sys), 'asks for a short prompt that describes looks, not names');
  ok(/About Grub:\nGrub is a short goblin innkeeper/.test(user), 'the character\'s description goes in, with {{char}} filled in');
  ok(/About Rin:\nRin is a ranger in a green cloak\./.test(user), 'the persona\'s description goes in');
  ok(/Grub: message 11/.test(user) && /Rin: message 10/.test(user), 'the newest messages go in, named');
  ok(!/message 5\b/.test(user) && /message 6\b/.test(user), 'only the last six');
  ok(!/hidden note/.test(user), 'other messages stay out');
  const empty = ctx.pictureBuildPromptMessages({ id: 't3', messages: [] }).messages[1].content;
  ok(/has not started yet\. Draw Grub\./.test(empty), 'an empty chat asks for a picture of the character');
}

console.log('\n=== C. one picture, end to end ===');
await (async () => {
  const { ctx, toasts, fetches, modelAsks, thread, counts } = makeContext();
  const target = thread.messages[2];
  const p = ctx.comfyMakePicture();
  await new Promise(r => setTimeout(r, 0));
  ok(ctx.__pending.size === 1, 'while it is made, a placeholder stands under the message');
  const html = ctx.picturesHtmlFor(target, 2);
  ok(/data-picture-pending=/.test(html) && /data-picture-act="stop"/.test(html), 'the placeholder has a STOP button');
  const att = await p;
  ok(att && att.kind === 'picture', 'it resolves to the picture', att);
  ok(Array.isArray(target.attachments) && target.attachments[0] === att, 'the picture is kept under the newest message');
  ok(/^data:image\/png;base64,/.test(att.dataUrl), 'kept as a data URL, in the chat itself');
  eq(att.prompt, 'a short goblin innkeeper, big ears, leather apron, pouring green drink, cozy tavern, firelight', 'the model wrote the prompt, tidied');
  ok(att.seed === 4242 && att.checkpoint === 'sd_xl_base_1.0.safetensors' && att.width === 1024 && /^picture-.*\.png$/.test(att.name), 'with its seed, model and size', att);
  ok(modelAsks.length === 1 && modelAsks[0].url === 'http://pc:8080/llm/v1/chat/completions' && modelAsks[0].body.max_tokens === 300, 'the model was asked once, on this PC');
  const post = fetches.find(f => f.method === 'POST');
  ok(post && post.url === 'http://pc:8080/comfy/picture' && post.body.prompt === att.prompt, 'GobboNet was asked for it, with the prompt');
  ok(fetches.some(f => f.method === 'DELETE' && /\?id=0123456789abcdef$/.test(f.url)), 'GobboNet was told it can let the picture go');
  ok(fetches.every(f => f.url.startsWith('http://pc:8080/comfy/picture')), 'the page only talks to GobboNet, never to ComfyUI');
  ok(counts().saves === 1 && ctx.__pending.size === 0, 'saved with the chat, and the placeholder is gone');
  eq(toasts, [], 'nothing to say for the chat on screen');
  ok(thread.messages.length === 3, 'no message is added: the context the model sees is unchanged');
})();
await (async () => {
  const { ctx, modelAsks, fetches } = makeContext();
  const att = await ctx.comfyMakePicture({ prompt: 'a red door', negative: 'blurry' });
  ok(att && att.prompt === 'a red door' && att.negative === 'blurry' && modelAsks.length === 0, 'a prompt given is used as it is, without asking the model');
  ok(fetches.find(f => f.method === 'POST').body.negative === 'blurry', 'and so is what it should not show');
})();
await (async () => {
  const { ctx, toasts } = makeContext({ active: 'other' });
  await ctx.comfyMakePicture({ prompt: 'a red door' });
  ok(toasts.length === 1 && /ready in "Tavern night"/.test(toasts[0].msg) && toasts[0].threadId === 't1', 'finished in another chat: a toast that opens it', toasts);
})();
await (async () => {
  const { ctx, toasts, thread, fetches } = makeContext({ failAt: 2 });
  const att = await ctx.comfyMakePicture({ prompt: 'a red door' });
  ok(att === null && !thread.messages[2].attachments, 'a failed picture keeps nothing');
  ok(toasts.length === 1 && toasts[0].kind === 'err' && /No picture: The graphics card ran out of memory/.test(toasts[0].msg), 'and says why', toasts);
  ok(fetches.some(f => f.method === 'DELETE'), 'and lets GobboNet forget it');
})();
await (async () => {
  const { ctx, toasts } = makeContext({ refuse: 'ComfyUI is switched off in CONFIG > Advanced.' });
  const att = await ctx.comfyMakePicture({ prompt: 'a red door' });
  ok(att === null && /No picture: ComfyUI is switched off/.test(toasts[0].msg), 'GobboNet\'s refusal is passed on', toasts);
})();
await (async () => {
  const { ctx, toasts, thread, fetches } = makeContext({ hook: (c, url, method, polls) => {
    if (method === 'GET' && !/image/.test(url) && polls === 1) { for (const k of c.__pending.keys()) c.pictureStop(k); }
    return null;
  } });
  const att = await ctx.comfyMakePicture({ prompt: 'a red door' });
  ok(att === null && !thread.messages[2].attachments && toasts.length === 0, 'STOP stops it quietly and keeps nothing', toasts);
  ok(fetches.some(f => f.method === 'DELETE'), 'and stops it in GobboNet too');
})();
await (async () => {
  const { ctx, toasts, fetches } = makeContext({ generating: true });
  ok(await ctx.comfyMakePicture() === null && /reply is being written/.test(toasts[0].msg) && fetches.length === 0, 'not while a reply is being written');
})();
await (async () => {
  const { ctx, toasts } = makeContext({ thread: { id: 't1', messages: [] } });
  ok(await ctx.comfyMakePicture({ prompt: 'x' }) === null && /no messages yet/.test(toasts[0].msg), 'not in an empty chat: there is nothing to put it under');
})();
await (async () => {
  const c = makeContext({ hook: (ctx, url, method) => {
    if (/image/.test(url)) ctx.state.threads = [];
    return null;
  } });
  const att = await c.ctx.comfyMakePicture({ prompt: 'x' });
  ok(c.toasts.length === 1 && /its chat or message is gone/.test(c.toasts[0].msg) && !c.thread.messages[2].attachments, 'a chat deleted meanwhile is not written back');
})();

console.log('\n=== D. drawing ===');
{
  const { ctx } = makeContext();
  const m = { role: 'assistant', content: 'x', attachments: [
    { kind: 'image', name: 'a.png', dataUrl: 'data:image/png;base64,AAAA' },
    { kind: 'picture', name: 'p.webp', dataUrl: 'data:image/webp;base64,AAAA', prompt: '<img src=x onerror=alert(1)>', seed: 7, checkpoint: 'm"x', width: 512, height: 768 },
    { kind: 'picture', dataUrl: 'javascript:alert(1)' },
  ] };
  const html = ctx.picturesHtmlFor(m, 4);
  ok((html.match(/<figure/g) || []).length === 1, 'one picture is drawn: an attached image is the chips\' to draw, and an unsafe source is skipped');
  ok(!/<img src=x/.test(html) && /&lt;img src=x onerror/.test(html) && /m&quot;x/.test(html), 'the prompt and facts are escaped');
  ok(/data-msg="4" data-pic="1"/.test(html) && /width="512" height="768"/.test(html), 'it knows its message and place, and its size');
  ok(/data-picture-act="save"/.test(html) && /data-picture-act="remove"/.test(html) && /data-picture-act="open"/.test(html), 'it can be opened, saved and removed');
  ok(!/onclick=/i.test(html), 'no inline handlers');
}

console.log('\n=== E. wiring ===');
{
  ok(/<script src="js\/31-comfyui\.js"><\/script>\s*<script src="js\/32-pictures\.js"><\/script>/.test(HTML), 'chat.html loads it after the ComfyUI box');
  ok(/a && a\.kind !== 'picture'/.test(DASH) && /picturesHtmlFor\(m, i\)/.test(DASH), 'renderMessages draws pictures under the message, not as chips');
  ok(/\.msg-picture-img \{/.test(CSS) && /prefers-reduced-motion: reduce\) \{ \.msg-picture-spin/.test(CSS), 'it has styles, and a still spinner for reduced motion');
  const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '');
  ok(!/buildContextMessages\s*\(/.test(code), 'it does not use buildContextMessages, which can start a lore pass');
  ok(/privacyFetch\(LLAMA_URL \+ '\/v1\/chat\/completions'/.test(code), 'the model is asked through the privacy guard, on this PC');
  const fetchTargets = code.match(/\bfetch\(([^,)]+)/g) || [];
  ok(fetchTargets.every(f => /PICTURE_URL|window\.location\.origin \+ '\/comfy\/status'/.test(f)), 'every other request goes to GobboNet (/comfy/picture, and /comfy/status for the button)', fetchTargets);
  ok(!/https?:\/\//.test(code), 'no address is written into it');
}

console.log('\n=== F. asking for a picture (step 3) ===');
{
  const { ctx } = makeContext();
  const T = (t) => ctx.pictureTrigger(t);
  eq(T('ImageGen'), { focus: '' }, '"ImageGen" asks for a picture of the moment');
  eq(T('  imagegen  '), { focus: '' }, 'in any case, with spaces');
  eq(T('ImageGen Grub pouring drinks'), { focus: 'Grub pouring drinks' }, '"ImageGen <words>" says what to show');
  eq(T('ImageGen: the tavern at night'), { focus: 'the tavern at night' }, '"ImageGen: <words>" too');
  eq(T('ImageGenerator please'), null, 'a longer word is not the trigger');
  eq(T('I typed ImageGen'), null, 'only at the start of the message');
  eq(T(''), null, 'nothing is not the trigger');
}
{
  const thread = { id: 't1', messages: [{ role: 'user', content: 'hello' }] };
  const { ctx } = makeContext({ thread });
  const u = ctx.pictureBuildPromptMessages(thread, 'Grub juggling mugs').messages[1].content;
  ok(/Rin asks for a picture of: Grub juggling mugs\n\nNow write/.test(u), 'the words after ImageGen go to the model, just before the ask', u.slice(-120));
  ok(!/asks for a picture of/.test(ctx.pictureBuildPromptMessages(thread).messages[1].content), 'and nothing is added without them');
}
await (async () => {
  const { ctx, modelAsks, thread } = makeContext();
  const input = { value: 'ImageGen Grub juggling', style: {} };
  ok(ctx.pictureFromMessage('ImageGen Grub juggling', input) === true && input.value === '', 'ImageGen is taken as a picture request, and the box is cleared');
  await new Promise(r => setTimeout(r, 30));
  for (let i = 0; i < 50 && ctx.__pending.size; i++) await new Promise(r => setTimeout(r, 5));
  ok(/asks for a picture of: Grub juggling/.test(modelAsks[0].body.messages[1].content), 'and the model is told what to show');
  ok(thread.messages[2].attachments && thread.messages[2].attachments[0].kind === 'picture', 'and the picture is kept');
  ok(ctx.pictureFromMessage('hello there', input) === false, 'any other message is sent as usual');
})();
{
  const { ctx, toasts, fetches } = makeContext();
  ctx.pictureShowButton({ enabled: false });
  const input = { value: 'ImageGen a door', style: {} };
  ok(ctx.pictureFromMessage('ImageGen a door', input) === true && input.value === 'ImageGen a door', 'with ComfyUI off, the message is not sent and stays in the box');
  ok(/switch it on in CONFIG > Advanced > ComfyUI/.test(toasts[0].msg) && fetches.length === 0, 'and a note says where to switch it on');
  ctx.pictureButtonClick();
  ok(toasts.length === 2 && fetches.length === 0, 'the 🎨 button says the same, and asks for nothing');
}
await (async () => {
  const { ctx } = makeContext();
  const api = ctx.window.GobboNetImageGen;
  ok(api && api.native === true && typeof api.run === 'function' && api.config.trigger === 'ImageGen', 'window.GobboNetImageGen is there for the ImageGen Button mod');
  const p = api.run();
  await new Promise(r => setTimeout(r, 0));
  ok(ctx.window.__GobboNetImageGenBusy === true, 'busy while a picture is made (the mod\'s button shows it)');
  ok(await p === true, 'run() resolves to true when the picture was kept');
  ok(ctx.window.__GobboNetImageGenBusy === false, 'and not busy afterwards');
})();
{
  // A mod that defined its own GobboNetImageGen first keeps it, and its busy flag is left alone.
  const theirs = { run: () => 'theirs' };
  const ctx = { console, window: { GobboNetImageGen: theirs, __GobboNetImageGenBusy: true, location: { origin: 'http://pc' } }, IS_SERVED: true, Map, Promise, Date, Math, String, JSON, setTimeout, clearTimeout, setInterval, clearInterval, AbortController };
  vm.createContext(ctx);
  vm.runInContext(SRC, ctx);
  ok(ctx.window.GobboNetImageGen === theirs, 'a GobboNetImageGen already there is not replaced');
  ok(ctx.window.__GobboNetImageGenBusy === true, 'nor is its busy flag');
}
{
  ok(/<button class="picture-btn" id="picture-btn" type="button" onclick="pictureButtonClick\(\)" style="display:none;"/.test(HTML), 'chat.html has the 🎨 button, hidden until ComfyUI is on');
  const ia = HTML.slice(HTML.indexOf('<div class="input-area"'), HTML.indexOf('</div>', HTML.indexOf('<div class="input-area"')));
  ok(ia.indexOf('id="inspire-btn"') < ia.indexOf('id="picture-btn"') && ia.indexOf('id="picture-btn"') < ia.indexOf('id="search-toggle"'), 'between 💡 and 🔍, so the mod still finds web search and then SEND');
  ok(!/\bsend\b/i.test(/id="picture-btn"[^>]*title="([^"]*)"/.exec(HTML)[1] + /id="picture-btn"[^>]*aria-label="([^"]*)"/.exec(HTML)[1]), 'its label never says "send", which the mod looks for');
  const sendAt = CHAT.indexOf('async function sendMessage');
  const hook = CHAT.indexOf('pictureFromMessage(content, input)', sendAt);
  ok(hook > CHAT.indexOf('inspireClose', sendAt) && hook < CHAT.indexOf('cancelAutoContinue', sendAt) && hook < CHAT.indexOf('createThread', sendAt), 'sendMessage asks pictureFromMessage before anything else is done for a reply');
  ok(/if \(!isProgrammatic && content && typeof pictureFromMessage === 'function'/.test(CHAT), 'never for the auto-continue chain');
  ok(/function _comfyShow\(data\) \{\n  comfyStatus = data;\n  if \(typeof pictureShowButton === 'function'\)/.test(PANEL), 'saving ComfyUI\'s settings shows or hides the button at once');
  ok(/\.input-area:has\(#gobbonet-imagegen-button\) \.picture-btn \{ display: none !important; \}/.test(CHATCSS), 'with the ImageGen Button mod on, GobboNet\'s own button steps aside');
  ok(/prefers-reduced-motion: reduce\) \{ \.picture-btn\.busy/.test(CHATCSS), 'the busy pulse stops for reduced motion');
}

// --- G: comfyui_pause_chat (step 4) ------------------------------------
{
  const { ctx } = makeContext();
  const now = Date.now();
  const plain = ctx.picturePendingText({ detail: 'ComfyUI is making the picture…', started: now });
  const paused = ctx.picturePendingText({ detail: 'ComfyUI is making the picture…', started: now, chatPaused: true });
  ok(!/paused/.test(plain) && /· chat model paused$/.test(paused), 'the waiting picture says when the chat model is paused for it');
  ok((SRC.match(/p\.chatPaused = !!job\.chat_paused;/g) || []).length === 2, 'it is read from the job when started and on every look');
  ok(/<input type="checkbox" id="set-comfy-pause-chat">/.test(HTML) && /Pause the chat model while a picture is made/.test(HTML), 'CONFIG > Advanced > ComfyUI has the setting');
  ok(!/id="set-comfy-pause-chat"[^>]*checked/.test(HTML), 'off until it is ticked');
  ok(/<code>comfyui_pause_chat<\/code>( and <code>comfyui_prompt_from<\/code>)? in <code>config\.toml<\/code>/.test(HTML), 'the tip names its config.toml key');
  ok(/pause_chat: !!\(f\.pause && f\.pause\.checked\)/.test(PANEL) && /if \(f\.pause && !keep\) f\.pause\.checked = !!data\.pause_chat;/.test(PANEL), "CONFIG's SAVE sends it, and the panel shows what is saved");
  ok(/f\.modeG, f\.modeO, f\.pause(, f\.promptFrom)?(, f\.preset, f\.presetStop)?\]\) if \(el\) el\.disabled = !editable;/.test(PANEL), 'only the PC GobboNet runs on can change it');
  ok(/data\.chat_local === false/.test(PANEL), 'where GobboNet does not run the chat model, the hint says there is nothing to pause');
  const SEARCH = read('js/11-search.js');
  ok(/if \(\/picture\|ComfyUI\/\.test\(String\(s\.message \|\| ''\)\)\) serverOfflineReason = String\(s\.message\);/.test(SEARCH), 'while the reload waits for a picture, the loading pill says so');
}

console.log('\n=== H. a picture of one message (1.8.5) ===');
{
  const thread = { id: 't1', messages: [
    { role: 'assistant', content: 'Welcome, traveller.' },
    { role: 'user', content: '{{user}} draws a bow and aims at the rafters.' },
    { role: 'assistant', content: 'Grub ducks behind the bar.' },
  ] };
  const { ctx } = makeContext({ thread });
  const b = ctx.pictureBuildPromptMessages(thread, '', thread.messages[1]);
  const sys = b.messages[0].content, u = b.messages[1].content;
  ok(/draws one picture of what a single message describes/.test(sys) && /Draw what that message says is happening/.test(sys), 'the model is told to draw that one message', sys);
  ok(/About Grub:\n.*short goblin innkeeper/.test(u), 'with the character card', u);
  ok(/About Rin:\nRin is a ranger in a green cloak\./.test(u), 'and the persona, so the user is drawn as described', u);
  ok(/The message to draw, written by Rin:\nRin draws a bow and aims at the rafters\./.test(u), 'the user\'s own message, named as theirs, with {{user}} filled in', u);
  ok(!/Welcome, traveller|ducks behind the bar|story so far/.test(u), 'and nothing else from the chat', u);
  const a = ctx.pictureBuildPromptMessages(thread, '', thread.messages[2]).messages[1].content;
  ok(/The message to draw, written by Grub:\nGrub ducks behind the bar\./.test(a), 'a character\'s message is named as the character\'s', a);
  const story = ctx.pictureBuildPromptMessages(thread).messages[1].content;
  ok(/The story so far/.test(story) && /draws one picture of the story at this moment/.test(ctx.pictureBuildPromptMessages(thread).messages[0].content), 'the ▲ menu\'s 🎨 still draws the story so far');
  const long = { role: 'assistant', content: 'x'.repeat(5000) };
  const longCard = { id: 'c2', name: 'Grub', personality: 'y'.repeat(5000) };
  const c2 = makeContext({ thread: { id: 't1', messages: [long] } });
  c2.ctx.replyCardForThread = () => longCard; c2.ctx.makeCastResolver = () => ({ cardFor: () => longCard, personaFor: () => null });
  const lu = c2.ctx.pictureBuildPromptMessages(c2.thread, '', long).messages[1].content;
  ok(/y{2000} …/.test(lu) && !/y{2001}/.test(lu) && /x{2400} …/.test(lu) && !/x{2401}/.test(lu), 'more of the card (2000) and of the message (2400) fit, and both are cut', lu.length);
}
{
  // In a group chat, the card and persona are the ones of that message.
  const grub = { id: 'c1', name: 'Grub', personality: 'Grub is a goblin.' };
  const mira = { id: 'c3', name: 'Mira', personality: 'Mira is a tall elf with silver hair.' };
  const rin = { id: 'p1', name: 'Rin', description: 'Rin wears a green cloak.' };
  const kai = { id: 'p2', name: 'Kai', description: 'Kai has a red scarf.' };
  const m1 = { role: 'assistant', content: 'Mira sings.', characterId: 'c3' };
  const m2 = { role: 'user', content: 'Kai claps.', personaId: 'p2' };
  const { ctx } = makeContext({ thread: { id: 't1', messages: [m1, m2] } });
  ctx.replyCardForThread = () => grub; ctx.getActivePersona = () => rin;
  ctx.makeCastResolver = () => ({ cardFor: (m) => m.characterId === 'c3' ? mira : grub, personaFor: (m) => m.personaId === 'p2' ? kai : rin });
  const u1 = ctx.pictureBuildPromptMessages({ messages: [m1, m2] }, '', m1).messages[1].content;
  ok(/About Mira:\nMira is a tall elf/.test(u1) && !/About Grub/.test(u1) && /written by Mira/.test(u1), 'a group member\'s message is drawn with its own card', u1);
  const u2 = ctx.pictureBuildPromptMessages({ messages: [m1, m2] }, '', m2).messages[1].content;
  ok(/About Kai:\nKai has a red scarf\./.test(u2) && /written by Kai/.test(u2), 'and a user message with its own persona', u2);
}
await (async () => {
  const { ctx, modelAsks, thread, counts } = makeContext();
  ctx.pictureShowButton({ enabled: true });
  ok(ctx.pictureCanMake() === true, 'with ComfyUI on, a picture can be asked for');
  const att = await ctx.pictureOfMessage(1);
  ok(att && att.kind === 'picture' && att.basis === 'message', 'the 🎨 Picture action makes a picture, marked as drawn from its message', att && att.basis);
  ok(thread.messages[1].attachments && thread.messages[1].attachments[0] === att && !thread.messages[2].attachments, 'kept under that message, the user\'s own, not the newest');
  ok(/The message to draw, written by Rin:\nI sit by the fire\./.test(modelAsks[0].body.messages[1].content), 'the model was asked about that message', modelAsks[0].body.messages[1].content);
  ok(thread.messages.length === 3 && counts().saves === 1, 'no message is added, and the chat is saved');
})();
await (async () => {
  const { ctx, toasts, fetches, modelAsks } = makeContext();
  ctx.pictureShowButton({ enabled: false });
  ok(ctx.pictureCanMake() === false, 'with ComfyUI off, no picture can be asked for');
  ok(ctx.pictureOfMessage(1) === null && /switch it on in CONFIG > Advanced > ComfyUI/.test(toasts[0].msg) && fetches.length === 0 && modelAsks.length === 0, 'the action says where to switch it on, and asks for nothing');
})();
await (async () => {
  const thread = { id: 't1', messages: [{ role: 'user', content: '   ' }, { role: 'system', content: 'note' }, { role: 'assistant', content: 'x', archived: true }] };
  const { ctx, toasts, fetches } = makeContext({ thread });
  ok(await ctx.pictureOfMessage(0) === null && /no words to draw from/.test(toasts[0].msg), 'an empty message has nothing to draw', toasts);
  ok(ctx.pictureOfMessage(1) === null && ctx.pictureOfMessage(2) === null && ctx.pictureOfMessage(9) === null && fetches.length === 0, 'a note, a hidden message or one that is gone is skipped');
})();
{
  const { ctx, counts } = makeContext();
  ctx.document = { getElementById: (id) => id === 'picture-btn' ? btn : null };
  const btn = { style: { display: 'none' } };
  ctx.pictureShowButton({ enabled: true });
  ok(btn.style.display === '' && counts().renders === 1, 'switching ComfyUI on redraws the chat, so each message shows 🎨 Picture');
  ctx.pictureShowButton({ enabled: true });
  ok(counts().renders === 1, 'and an unchanged state does not');
  ctx.pictureShowButton({ enabled: false });
  ok(btn.style.display === 'none' && counts().renders === 2, 'switching it off redraws it again, without them');
}
{
  const at = DASH.indexOf('btn-picture');
  ok(at > 0 && /if \(typeof pictureCanMake === 'function' && pictureCanMake\(\) && String\(m\.content \|\| ''\)\.trim\(\)\) \{/.test(DASH), 'renderMessages shows 🎨 Picture only while ComfyUI is on, on messages with words');
  ok(/kind: 'picture'/.test(DASH) && /picture: *\(i\) => pictureOfMessage\(i\)/.test(read('js/36-msg-menu.js')), 'it is in the message\'s ▾ menu, and draws that message');
  const block = DASH.slice(DASH.indexOf("if (!isGenerating) {", DASH.indexOf('let actionsHtml')), at);
  ok(/if \(isUser\) \{/.test(block) && /\} else \{/.test(block) && /rerollMessage\(\)/.test(block), 'after the user and the AI branches, so both kinds of message have it, and not while a reply is written');
  ok(!/\bsend\b/i.test(/kind: 'picture'[^\n]*/.exec(DASH)[0]), 'its label never says "send", which the ImageGen Button mod looks for');
  const inf = JSON.parse(read('default-characters.json')).find(c => /Informant/.test(c.name));
  ok(/🎨 Picture in the ▾ menu of any message, yours or the character's, draws just that message with the character card/.test(inf.writingStyle), 'the Informant knows about it');
}

console.log('\n=== I. what the prompt is written from (1.8.5) ===');
{
  const thread = { id: 't1', messages: [
    { role: 'assistant', content: 'Welcome, traveller.' },
    { role: 'user', content: '{{user}} draws a bow and aims at the rafters.' },
    { role: 'assistant', content: 'A dragon lands on the roof.' },
  ] };
  const { ctx } = makeContext({ thread });
  ok(ctx.pictureWritesFrom() === 'card', 'the character, the persona and the message until the server says otherwise');
  const card = ctx.pictureBuildPromptMessages(thread, '', thread.messages[1], 'card').messages[1].content;
  ok(/About Grub/.test(card) && /About Rin/.test(card), "'card' keeps today's prompt, with the card and the persona", card);
  const b = ctx.pictureBuildPromptMessages(thread, '', thread.messages[1], 'message');
  const sys = b.messages[0].content, u = b.messages[1].content;
  ok(!/About /.test(u) && !/goblin innkeeper|green cloak/.test(u), "'message' leaves the card and the persona out", u);
  ok(/The message to draw, written by Rin:\nRin draws a bow and aims at the rafters\./.test(u), 'and draws that one message', u);
  ok(/add no people or details it does not mention/.test(sys) && !/as their descriptions say/.test(sys), 'the model is told to draw only what the message says', sys);
  const moment = ctx.pictureBuildPromptMessages(thread, '', null, 'message').messages[1].content;
  ok(/The message to draw, written by Grub:\nA dragon lands on the roof\./.test(moment) && !/story so far|Welcome, traveller|draws a bow/.test(moment), "🎨 Make a picture draws the newest message alone", moment);
  const words = ctx.pictureBuildPromptMessages(thread, 'a castle at dawn', null, 'message').messages[1].content;
  ok(/asks for a picture of: a castle at dawn/.test(words) && !/The message to draw|dragon/.test(words), 'ImageGen <words> draws just those words', words);
  const none = ctx.pictureBuildPromptMessages({ id: 't3', messages: [] }, '', null, 'message').messages[1].content;
  ok(/Nothing has been written yet/.test(none) && !/About /.test(none), 'an empty chat still gets a prompt, with no card', none);
  ctx.pictureShowButton({ enabled: true, prompt_from: 'message' });
  ok(ctx.pictureWritesFrom() === 'message' && !/About /.test(ctx.pictureBuildPromptMessages(thread, '', thread.messages[1]).messages[1].content), 'the saved setting is followed when none is given');
  ctx.pictureShowButton({ enabled: true, prompt_from: 'sideways' });
  ok(ctx.pictureWritesFrom() === 'card', 'anything else is read as the default');
}
await (async () => {
  const { ctx, modelAsks } = makeContext();
  ctx.pictureShowButton({ enabled: true, prompt_from: 'message' });
  await ctx.pictureOfMessage(1);
  const u = modelAsks[0].body.messages[1].content;
  ok(/I sit by the fire\./.test(u) && !/About /.test(u), 'a picture made with the switch on asks the model about the message alone', u);
})();
{
  ok(/<select id="set-comfy-prompt-from">/.test(HTML) && /<option value="card">The character, your persona and the message<\/option>/.test(HTML) && /<option value="message">Only the message<\/option>/.test(HTML), 'CONFIG > Advanced > ComfyUI has the switch, the character first');
  ok(!/value="message"[^>]*selected/.test(HTML), 'the character, the persona and the message is the default');
  ok(/prompt_from: f\.promptFrom && f\.promptFrom\.value === 'message' \? 'message' : 'card'/.test(PANEL) && /if \(f\.promptFrom && !keep\) f\.promptFrom\.value = _comfyPromptFrom\(data\);/.test(PANEL), "CONFIG's SAVE sends it, and the panel shows what is saved");
  ok(/\|\| b\.prompt_from !== _comfyPromptFrom\(comfyStatus\)/.test(PANEL), 'a change to it counts as an unsaved change');
  ok(/f\.pause, f\.promptFrom, f\.preset, f\.presetStop\]\) if \(el\) el\.disabled = !editable;/.test(PANEL), 'only the PC GobboNet runs on can change it');
  ok(/<code>comfyui_prompt_from<\/code>/.test(HTML), 'the tip names its config.toml key');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
