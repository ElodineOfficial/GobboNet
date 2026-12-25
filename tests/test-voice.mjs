/**
 * Voice (1.8.5, js/34-voice.js): replies read aloud by Kokoro through
 * GobboNet's /tts/speak.
 *
 *   A. What is read (voiceTextOf): no code, links, markdown or notes;
 *      "quotes" keeps only what is said.
 *   B. How it is sent (voiceChunks): sentences, a few at a time.
 *   C. The voices match the server's list (internal/tts/voices.go).
 *   D. Reading a reply, end to end, against a fake /tts/speak and player.
 *   E. "Read replies aloud" (voiceReplyDone): off until switched on, only
 *      a finished reply in the chat on screen, one after another.
 *   F. 🔊 Listen in a reply's ▾ menu (voiceMenuItem).
 *   G. Wiring: the page, the menu, CONFIG, the card editor, card files.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const SRC = read('js/34-voice.js');
const HTML = read('chat.html');
const DASH = read('js/13-dashboard.js');
const CHAT = read('js/10-chat.js');
const CARDS = read('js/15-cards.js');
const CARDIO = read('js/16-card-io.js');
const MENU = read('js/33-input-menu.js');
const CSS = read('css/04-chat.css');
const GOVOICES = read('internal/tts/voices.go');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); }
};
const eq = (a, b, l) => ok(JSON.stringify(a) === JSON.stringify(b), l, 'got:  ' + JSON.stringify(a) + '\n      want: ' + JSON.stringify(b));

function makeContext(opts = {}) {
  const asks = [], played = [], toasts = [], revoked = [];
  let renders = 0, blobs = 0;
  const thread = opts.thread || { id: 't1', messages: [
    { role: 'user', content: 'Hello there.' },
    { role: 'assistant', content: 'Grub waves. "Welcome, traveller!" He grins.' },
    { role: 'assistant', content: '"Second." Then more.' },
  ] };
  const card = opts.card === undefined ? { id: 'c1', name: 'Grub', voice: 'bm_george' } : opts.card;
  const store = new Map(opts.store || []);
  class FakeAudio {
    constructor() { this.listeners = {}; this.src = ''; }
    addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }
    removeEventListener(t, f) { this.listeners[t] = (this.listeners[t] || []).filter(x => x !== f); }
    pause() { this.paused = true; }
    play() {
      const src = this.src;
      played.push(src);
      if (opts.refusePlay && !String(src).startsWith('data:')) return Promise.reject(Object.assign(new Error('no'), { name: 'NotAllowedError' }));
      setTimeout(() => { if (this.src === src) for (const f of (this.listeners.ended || []).slice()) f(); }, 2);
      return Promise.resolve();
    }
  }
  const ctx = {
    console: { log() {}, error() {}, warn() {} }, setTimeout, clearTimeout, setInterval, clearInterval, AbortController, JSON, Math, Number, String, RegExp, Array, Promise, Map, Set, Date, Error, Object, parseInt,
    IS_SERVED: opts.served !== false,
    window: { location: { origin: 'http://pc:8080' } },
    document: undefined,
    localStorage: { getItem: (k) => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
    Audio: FakeAudio,
    URL: { createObjectURL: () => 'blob:' + (++blobs), revokeObjectURL: (u) => revoked.push(u) },
    state: { activeThreadId: opts.active || 't1' },
    isGenerating: false,
    getActiveThread: () => thread,
    replyCardForThread: () => card,
    makeCastResolver: () => ({ cardFor: () => card }),
    renderMessages: () => { renders++; },
    showModelSwitchToast: (msg, kind) => toasts.push({ msg, kind }),
    fetch: async (url, init) => {
      const body = init && init.body ? JSON.parse(init.body) : null;
      asks.push({ url, method: (init && init.method) || 'GET', body });
      if (opts.speakFails && String(url).endsWith('/speak')) {
        return { ok: false, status: 409, json: async () => ({ error: 'Kokoro is not set up yet' }) };
      }
      return { ok: true, status: 200, blob: async () => ({ type: 'audio/wav', text: body && body.text }), json: async () => ({}) };
    },
  };
  vm.createContext(ctx);
  vm.runInContext(SRC + '\n;globalThis.__v = { voiceTextOf, voiceChunks, voiceIsKnown, voiceLabel, voiceList, VOICE_KNOWN, voiceForMessage, voiceSpeakMessage, voiceStop, voiceToggleMessage, voiceReplyDone, voiceMenuItem, voiceApplyStatus, voiceCanSpeak, voiceIsPlaying, voiceToggleAuto, voiceSetupLines, voiceSize, get auto() { return voiceAuto; } };', ctx);
  return { ctx, v: ctx.__v, asks, played, toasts, revoked, thread, card, store, get renders() { return renders; } };
}
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const USABLE = { enabled: true, installed: true, usable: true, voice: 'af_heart', speed: 1, read: 'all', voices: [] };

console.log('\nA. What is read');
{
  const { v } = makeContext();
  eq(v.voiceTextOf('**Hello** _there_, *friend*.'), 'Hello there, friend.', 'emphasis is dropped');
  eq(v.voiceTextOf('See [the map](https://x.example/map) now. https://y.example/z ok'), 'See the map now. ok', 'a link keeps its words, a bare address goes');
  eq(v.voiceTextOf('Look:\n```js\nalert(1)\n```\nand `x = 2` done'), 'Look:\nand done', 'code is not read');
  eq(v.voiceTextOf('# Title\n- one\n- two\n> quoted'), 'Title\none\ntwo\nquoted', 'headings, lists and quotes read as words');
  eq(v.voiceTextOf('<think>plan</think>Hi <b>you</b>.'), 'Hi you.', 'thinking and tags are not read');
  eq(v.voiceTextOf('He nods.\n\n*(stopped: the reply was cut short)*'), 'He nods.', "GobboNet's note at the end is not read");
  eq(v.voiceTextOf('Grub waves. "Welcome, traveller!" He grins. “Sit.”', 'quotes'), 'Welcome, traveller!\nSit.', 'quotes: only what is said');
  eq(v.voiceTextOf('No speech here.', 'quotes'), '', 'quotes: nothing when nobody speaks');
  eq(v.voiceTextOf('![pic](data:image/png;base64,AAAA) Done.'), 'Done.', 'a picture is not read');
}

console.log('\nB. How it is sent');
{
  const { v } = makeContext();
  eq(v.voiceChunks('One. Two! Three?'), ['One. Two! Three?'], 'short text is one piece');
  const s = 'This sentence has some words in it. ';
  const long = s.repeat(30).trim();
  const parts = v.voiceChunks(long);
  ok(parts.length > 1 && parts.every(p => p.length <= 600), 'long text is cut into pieces of at most 600', parts.map(p => p.length));
  ok(parts.every(p => p.endsWith('.')), 'pieces end at a sentence');
  eq(parts.join(' '), long, 'nothing is lost or repeated');
  const run = ('word ').repeat(400).trim();
  const rp = v.voiceChunks(run);
  ok(rp.length > 1 && rp.every(p => p.length <= 601), 'one endless sentence is cut at spaces', rp.map(p => p.length));
  eq(rp.join(' ').replace(/\s+/g, ' '), run, 'and nothing is lost');
  eq(v.voiceChunks('...  !!  ---'), [], 'punctuation alone is not sent');
  eq(v.voiceChunks(''), [], 'nothing to read, nothing sent');
}

console.log('\nC. The voices');
{
  const { v } = makeContext();
  const goAll = (GOVOICES.match(/var knownVoices = \[\]string\{([\s\S]*?)\n\}/) || [])[1] || '';
  const goIds = (goAll.match(/"([a-z]{2}_[a-z]+)"/g) || []).map(s => s.slice(1, -1));
  const offered = goIds.filter(id => !/^[jz]/.test(id));
  eq([...v.VOICE_KNOWN], offered, 'the page offers the same voices as the server (no Japanese or Mandarin)');
  eq(v.VOICE_KNOWN.length, 41, '41 voices');
  ok(v.voiceIsKnown('af_heart') && v.voiceIsKnown('pm_santa'), 'known ids pass');
  ok(!v.voiceIsKnown('jf_alpha') && !v.voiceIsKnown('af_heart"><x') && !v.voiceIsKnown('../x') && !v.voiceIsKnown(''), 'other text does not');
  eq(v.voiceLabel('bm_george'), 'George (British English, male)', 'a voice reads as a name');
  v.voiceApplyStatus({ ...USABLE, voices: [{ id: 'af_heart' }, { id: 'bad id' }, { id: 'if_sara' }] });
  eq([...v.voiceList()], ['af_heart', 'if_sara'], "the server's list is used, checked");
}

console.log('\nD. Reading a reply');
{
  const t = makeContext();
  ok(!t.v.voiceCanSpeak(), 'nothing can be read before the server says so');
  t.v.voiceApplyStatus(USABLE);
  ok(t.v.voiceCanSpeak(), 'and can once Kokoro is usable');
  const m = t.thread.messages[1];
  m.content = 'First sentence here. ' + 'More words follow in this part. '.repeat(15);
  const done = t.v.voiceSpeakMessage(t.thread, m);
  ok(t.v.voiceIsPlaying(m), 'the reply shows as being read');
  const res = await done;
  ok(res === true, 'it finishes');
  const speaks = t.asks.filter(a => a.url === 'http://pc:8080/tts/speak');
  ok(speaks.length >= 2, 'a long reply is sent in pieces', speaks.length);
  ok(speaks.every(a => a.method === 'POST' && a.body.voice === 'bm_george'), "each piece is in the character's own voice");
  eq(speaks.map(a => a.body.text).join(' '), t.v.voiceTextOf(m.content), 'every word is sent once, in order');
  eq(t.played.filter(s => s.startsWith('blob:')).length, speaks.length, 'and every piece is played');
  eq(t.revoked.length, speaks.length, 'each played piece is let go afterwards');
  ok(!t.v.voiceIsPlaying(m), 'and it no longer shows as being read');

  const t2 = makeContext({ card: { id: 'c2', name: 'Plain' } });
  t2.v.voiceApplyStatus({ ...USABLE, voice: 'bf_emma' });
  await t2.v.voiceSpeakMessage(t2.thread, t2.thread.messages[1]);
  ok(t2.asks.filter(a => a.url.endsWith('/speak')).every(a => a.body.voice === 'bf_emma'), 'a card with no voice uses the one chosen in CONFIG');

  // Another device (a phone on the wifi) uses its own voice and speed,
  // kept in its browser; on the PC GobboNet runs on, that is ignored.
  const DEV = [['gobbonet.voice.device', JSON.stringify({ voice: 'am_onyx', speed: 1.3 })]];
  const td = makeContext({ card: { id: 'c2', name: 'Plain' }, store: DEV });
  td.v.voiceApplyStatus({ ...USABLE, voice: 'bf_emma', editable: false });
  await td.v.voiceSpeakMessage(td.thread, td.thread.messages[1]);
  const tdSpeaks = td.asks.filter(a => a.url.endsWith('/speak'));
  ok(tdSpeaks.length && tdSpeaks.every(a => a.body.voice === 'am_onyx' && a.body.speed === 1.3), "another device reads in its own voice and speed", tdSpeaks.map(a => a.body));
  const tdc = makeContext({ store: DEV });
  tdc.v.voiceApplyStatus({ ...USABLE, voice: 'bf_emma', editable: false });
  await tdc.v.voiceSpeakMessage(tdc.thread, tdc.thread.messages[1]);
  ok(tdc.asks.filter(a => a.url.endsWith('/speak')).every(a => a.body.voice === 'bm_george' && a.body.speed === 1.3), "a character's own voice still wins there, at that device's speed");
  const tdp = makeContext({ card: { id: 'c2', name: 'Plain' }, store: DEV });
  tdp.v.voiceApplyStatus({ ...USABLE, voice: 'bf_emma', editable: true });
  await tdp.v.voiceSpeakMessage(tdp.thread, tdp.thread.messages[1]);
  ok(tdp.asks.filter(a => a.url.endsWith('/speak')).every(a => a.body.voice === 'bf_emma' && !('speed' in a.body)), "on the PC GobboNet runs on, CONFIG's saved voice is used and no speed is sent");
  const tdn = makeContext({ card: { id: 'c2', name: 'Plain' } });
  tdn.v.voiceApplyStatus({ ...USABLE, voice: 'bf_emma', editable: false });
  await tdn.v.voiceSpeakMessage(tdn.thread, tdn.thread.messages[1]);
  ok(tdn.asks.filter(a => a.url.endsWith('/speak')).every(a => a.body.voice === 'bf_emma' && !('speed' in a.body)), "a device that has picked nothing uses the PC's");
  const tdb = makeContext({ card: { id: 'c2', name: 'Plain' }, store: [['gobbonet.voice.device', '{"voice":"x\" onclick","speed":9}']] });
  tdb.v.voiceApplyStatus({ ...USABLE, voice: 'bf_emma', editable: false });
  await tdb.v.voiceSpeakMessage(tdb.thread, tdb.thread.messages[1]);
  ok(tdb.asks.filter(a => a.url.endsWith('/speak')).every(a => a.body.voice === 'bf_emma' && !('speed' in a.body)), 'a stored choice that is not a voice or a speed is ignored');

  const t3 = makeContext({ card: { id: 'c3', voice: 'xx_evil' } });
  t3.v.voiceApplyStatus(USABLE);
  await t3.v.voiceSpeakMessage(t3.thread, t3.thread.messages[1]);
  ok(t3.asks.filter(a => a.url.endsWith('/speak')).every(a => a.body.voice === 'af_heart'), 'a card voice that is not a voice is not sent');

  const t4 = makeContext();
  t4.v.voiceApplyStatus(USABLE);
  const m4 = t4.thread.messages[1];
  m4.content = 'One. '.repeat(400);
  const p4 = t4.v.voiceSpeakMessage(t4.thread, m4);
  await wait(5);
  t4.v.voiceStop();
  await p4;
  ok(!t4.v.voiceIsPlaying(m4), 'Stop stops it');
  const sent = t4.asks.filter(a => a.url.endsWith('/speak')).length;
  await wait(30);
  eq(t4.asks.filter(a => a.url.endsWith('/speak')).length, sent, 'and nothing more is asked for');

  const t5 = makeContext({ speakFails: true });
  t5.v.voiceApplyStatus(USABLE);
  const r5 = await t5.v.voiceSpeakMessage(t5.thread, t5.thread.messages[1]);
  ok(r5 === false && t5.toasts.some(x => /Kokoro is not set up yet/.test(x.msg)), "the server's reason is shown when it cannot", t5.toasts);

  const t6 = makeContext({ refusePlay: true });
  t6.v.voiceApplyStatus(USABLE);
  await t6.v.voiceSpeakMessage(t6.thread, t6.thread.messages[1]);
  ok(t6.toasts.some(x => /tapped/.test(x.msg)), 'a browser that holds sound back says how to hear it', t6.toasts);

  const t7 = makeContext();
  t7.v.voiceApplyStatus({ ...USABLE, read: 'quotes' });
  await t7.v.voiceSpeakMessage(t7.thread, t7.thread.messages[1]);
  eq(t7.asks.filter(a => a.url.endsWith('/speak')).map(a => a.body.text), ['Welcome, traveller!'], 'quotes: only the speech is sent');
  const t8 = makeContext({ thread: { id: 't1', messages: [{ role: 'assistant', content: 'Only narration.' }] } });
  t8.v.voiceApplyStatus({ ...USABLE, read: 'quotes' });
  t8.v.voiceToggleMessage(0);
  await wait(20);
  eq(t8.asks.filter(a => a.url.endsWith('/speak')).map(a => a.body.text), ['Only narration.'], '🔊 Listen reads the whole reply when nobody speaks in it');

  const t9 = makeContext();
  t9.v.voiceApplyStatus(USABLE);
  t9.v.voiceApplyStatus({ ...USABLE, usable: false });
  ok(t9.renders >= 2, 'the buttons come and go with the server', t9.renders);
}

console.log('\nE. Read replies aloud');
{
  const t = makeContext();
  t.v.voiceApplyStatus(USABLE);
  const [, a, b] = t.thread.messages;
  t.v.voiceReplyDone(t.thread, a, {});
  await wait(20);
  eq(t.asks.filter(x => x.url.endsWith('/speak')).length, 0, 'off by default: nothing is read');
  t.v.voiceToggleAuto();
  ok(t.v.auto && t.store.get('gobbonet.voice.autoread') === 'on', 'the switch is kept on this device');
  t.v.voiceReplyDone(t.thread, a, {});
  t.v.voiceReplyDone(t.thread, b, {});
  await wait(60);
  eq(t.asks.filter(x => x.url.endsWith('/speak')).map(x => x.body.text), ['Grub waves. "Welcome, traveller!" He grins.', '"Second." Then more.'], 'replies are read one after another');
  const before = t.asks.length;
  t.v.voiceReplyDone(t.thread, a, { errored: true });
  t.v.voiceReplyDone(t.thread, a, { aborted: true });
  t.v.voiceReplyDone(t.thread, t.thread.messages[0], {});
  t.v.voiceReplyDone({ id: 'elsewhere' }, a, {});
  await wait(20);
  eq(t.asks.length, before, 'not a failed or stopped reply, your own message, or a chat you are not looking at');
  t.v.voiceReplyDone(t.thread, Object.assign({}, a, { smartCapped: true }), { aborted: true });
  await wait(20);
  ok(t.asks.length > before, 'a reply cut at its length limit is still read');
  t.v.voiceToggleAuto();
  ok(!t.v.auto && t.store.get('gobbonet.voice.autoread') === 'off', 'and it switches off again');

  const t2 = makeContext({ store: [['gobbonet.voice.autoread', 'on']] });
  ok(t2.v.auto, 'the switch is remembered');
}

console.log('\nF. 🔊 Listen');
{
  const t = makeContext();
  const [u, a] = t.thread.messages;
  eq(t.v.voiceMenuItem(a, 1), null, 'nothing while Kokoro is not usable');
  t.v.voiceApplyStatus(USABLE);
  const it = t.v.voiceMenuItem(a, 1);
  ok(it && it.kind === 'listen' && it.cls === 'btn-voice' && it.label === '🔊 Listen', 'a Listen item for a reply', it);
  ok(it && it.ariaLabel === 'Read this reply aloud', 'it says what it does');
  eq(t.v.voiceMenuItem(u, 0), null, 'none on your own messages');
  eq(t.v.voiceMenuItem({ role: 'assistant', content: '  ' }, 2), null, 'none on an empty reply');
  const t2 = makeContext({ served: false });
  t2.v.voiceApplyStatus(USABLE);
  eq(t2.v.voiceMenuItem(a, 1), null, 'none when the page was opened as a file');
}

console.log('\nG. Wiring');
{
  ok(/<script src="js\/33-input-menu\.js"><\/script>\s*<script src="js\/34-voice\.js"><\/script>/.test(HTML), 'the page loads js/34-voice.js after the menu');
  ok(/id="voice-auto-toggle"[^>]*role="menuitemcheckbox"/.test(HTML) && /onclick="voiceToggleAuto\(\)"/.test(HTML), '"Read replies aloud" is in the ▲ menu');
  const menu = HTML.slice(HTML.indexOf('id="input-menu-list"'), HTML.indexOf('id="send-btn"'));
  ok(menu.includes('voice-auto-toggle'), 'inside the menu, not beside SEND');
  for (const id of ['tts-group', 'set-tts-enabled', 'tts-setup-btn', 'tts-cancel-btn', 'tts-repair-btn', 'tts-remove-btn', 'set-tts-voice', 'tts-try', 'set-tts-speed', 'set-tts-read', 'tts-status', 'tts-progress-bar', 'card-voice', 'card-voice-try']) {
    ok(HTML.includes('id="' + id + '"'), 'chat.html has #' + id);
  }
  const adv = HTML.slice(HTML.indexOf('id="cfg-advanced"'));
  ok(adv.includes('id="tts-group"'), 'the voice box is in CONFIG > Advanced');
  ok(/tts_enabled<\/code>, <code>tts_voice<\/code>, <code>tts_speed<\/code> and <code>tts_read<\/code>/.test(HTML), 'its tip names the config.toml keys');
  ok(!HTML.includes('id="tts-save"') && !/SAVE VOICE/.test(HTML) && /SAVE at the bottom of CONFIG saves these/.test(HTML), 'there is no SAVE VOICE: CONFIG\'s SAVE saves the voice');
  const saveFn = CARDS.slice(CARDS.indexOf('function saveSettings()'), CARDS.indexOf('function previewAvatarScale'));
  ok(/voiceSaveWithConfig\(\)/.test(saveFn), 'CONFIG\'s SAVE saves the voice box too');
  ok(/voiceMenuItem\(m, i\)/.test(DASH) && /msgMenuHtml\(i, moreItems\)/.test(DASH), 'Listen is in each reply\'s ▾ menu');
  eq((CHAT.match(/voiceReplyDone\(thread, assistantMsg, outcome\)/g) || []).length, 2, 'both reply paths offer the finished reply to be read');
  eq((CARDS.match(/loadVoicePanel\(\)/g) || []).length, 2, 'CONFIG loads the voice box when it opens and after a config.toml save');
  ok(/voiceCardEditorFill\(card\)/.test(CARDS) && /card\.voice = voice; else delete card\.voice;/.test(CARDS), 'the card editor shows and saves the voice');
  ok(/g\.voice = card\.voice/.test(CARDIO) && /ext\.voice/.test(CARDIO), 'a card file carries its voice both ways');
  ok(CARDIO.includes("/^[abefhip][fm]_[a-z]{2,20}$/.test(ext.voice)"), 'and only a voice id comes in');
  ok(/Replies are read aloud/.test(MENU), 'the ▲ button says when replies are read aloud');
  ok(/\.msg-more-item\.btn-voice\.playing/.test(CSS) && /\.msg-more-btn\.speaking/.test(CSS) && /\.voice-auto-toggle\.active/.test(CSS), 'styles for Listen, Stop, a ▾ whose reply is being read, and the switch');
  ok(!/innerHTML|insertAdjacentHTML|outerHTML/.test(SRC), 'js/34-voice.js builds nothing from HTML strings');
  ok(!/https?:\/\/(?!www\.)/.test(SRC.replace(/window\.location\.origin/g, '')), 'and asks nowhere but GobboNet');
}

console.log('\nH. The CONFIG box');
{
  // A small fake page: enough elements for the Voice box.
  class El {
    constructor(tag, id) { this.tagName = tag; this.id = id || ''; this.children = []; this.style = {}; this.dataset = {}; this.attrs = {}; this.listeners = {}; this._text = ''; this.value = ''; this.disabled = false; this.checked = false; this.parentElement = null; this.classList = { toggle() {}, contains: () => false }; }
    set textContent(v) { this._text = String(v); this.children = []; }
    get textContent() { return this._text + this.children.map(c => c.textContent).join(''); }
    appendChild(c) { c.parentElement = this; this.children.push(c); if (this.tagName === 'SELECT' && this.value === '' && c.tagName === 'OPTION') {} return c; }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    getAttribute(k) { return this.attrs[k]; }
    addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }
    querySelectorAll(sel) { const out = []; const walk = (e) => { for (const c of e.children) { if (sel === 'option' && c.tagName === 'OPTION') out.push(c); walk(c); } }; walk(this); return out; }
  }
  const ids = ['set-tts-enabled', 'tts-setup-info', 'tts-progress', 'tts-progress-label', 'tts-progress-bar', 'tts-progress-msg', 'tts-setup-btn', 'tts-cancel-btn', 'tts-repair-btn', 'tts-remove-btn', 'tts-setup-status', 'set-tts-voice', 'tts-try', 'set-tts-speed', 'tts-speed-val', 'set-tts-read', 'tts-status', 'tts-settings', 'card-voice', 'card-voice-try', 'tts-device-row', 'tts-device-hint', 'tts-device-reset'];
  const els = {};
  for (const id of ids) els[id] = new El(/voice$|read$/.test(id) ? 'SELECT' : 'DIV', id);
  els['tts-progress-bar'].parentElement = new El('DIV');
  const plan = { supported: true, kokoro_onnx_version: '0.6.1', download_bytes: 200 * 1048576, disk_bytes: 440 * 1048576, free_bytes: 9 * 1073741824, folder: '/data/kokoro' };
  const view = { ...USABLE, installed: false, usable: false, editable: true, voice: 'bf_emma', speed: 1.25, read: 'quotes', plan, setup: { state: 'idle' } };
  const t = makeContext();
  const posts = [];
  t.ctx.document = {
    getElementById: (id) => els[id] || null,
    createElement: (tag) => new El(tag.toUpperCase()),
    querySelectorAll: () => [],
  };
  t.ctx.confirm = () => true;
  t.ctx.fetch = async (url, init) => {
    const method = (init && init.method) || 'GET';
    if (method !== 'GET') posts.push({ url, method, body: init.body ? JSON.parse(init.body) : null });
    let body = view;
    // Like the server, a save is kept: the next load reads it back.
    if (url.endsWith('/settings')) { Object.assign(view, JSON.parse(init.body), { installed: true, usable: true }); body = view; }
    return { ok: true, status: 200, json: async () => body };
  };
  vm.runInContext('globalThis.__p = { loadVoicePanel, saveVoiceSettings, voiceSaveWithConfig, voiceFormChanged, voiceCardEditorFill, voiceCardEditorValue, voiceDeviceSave };', t.ctx);
  const P = t.ctx.__p;
  await P.loadVoicePanel();
  ok(/41 voices/.test(els['tts-setup-info'].textContent) && /200 MB to download/.test(els['tts-setup-info'].textContent) && /440 MB/.test(els['tts-setup-info'].textContent),
     'before setup it says what it downloads and the space it needs', els['tts-setup-info'].textContent);
  ok(/\/data\/kokoro/.test(els['tts-setup-info'].textContent), 'and, on this PC, where it goes');
  ok(els['tts-setup-btn'].style.display === '' && els['tts-repair-btn'].style.display === 'none' && els['tts-remove-btn'].style.display === 'none', 'SET UP KOKORO shows; SET UP AGAIN and REMOVE do not');
  eq(els['set-tts-voice'].value, 'bf_emma', 'the saved voice is chosen');
  const groups = els['set-tts-voice'].children.map(g => g.label);
  eq(groups, ['American English', 'British English', 'Spanish', 'French', 'Hindi', 'Italian', 'Brazilian Portuguese'], 'voices are grouped by language');
  eq(els['set-tts-voice'].querySelectorAll('option').length, 41, 'all 41 are offered');
  eq([els['set-tts-speed'].value, els['set-tts-read'].value], ['1.25', 'quotes'], 'speed and what is read are shown');
  ok(els['tts-try'].disabled, 'TRY waits until Kokoro can speak');
  let r0 = await P.voiceSaveWithConfig();
  ok(r0.ok && !r0.changed && posts.length === 0, "CONFIG's SAVE with the voice box untouched sends nothing");
  els['set-tts-enabled'].checked = true;
  els['set-tts-voice'].value = 'am_onyx';
  els['set-tts-speed'].value = '1.5';
  els['set-tts-read'].value = 'all';
  for (const id of ['set-tts-voice', 'set-tts-speed']) for (const f of els[id].listeners.change || []) f();
  ok(P.voiceFormChanged(), 'a changed voice box is seen as changed');
  // Setting Kokoro up refreshes the box; unsaved changes stay on screen.
  await P.loadVoicePanel({ keepEdits: true });
  eq([els['set-tts-enabled'].checked, els['set-tts-voice'].value, els['set-tts-speed'].value, els['set-tts-read'].value], [true, 'am_onyx', '1.5', 'all'], 'a refresh after setup keeps what was changed but not saved');
  r0 = await P.voiceSaveWithConfig();
  ok(r0.ok && r0.changed, "CONFIG's SAVE saves a changed voice box");
  eq(posts.pop(), { url: 'http://pc:8080/tts/settings', method: 'POST', body: { enabled: true, voice: 'am_onyx', speed: 1.5, read: 'all' } }, 'with all four settings');
  ok(/Listen/.test(els['tts-status'].textContent), 'and says where to find Listen', els['tts-status'].textContent);
  ok(!P.voiceFormChanged(), 'after which nothing is left unsaved');
  els['set-tts-voice'].value = 'bf_emma'; els['set-tts-speed'].value = '0.75';
  await P.loadVoicePanel();
  eq([els['set-tts-enabled'].checked, els['set-tts-voice'].value, els['set-tts-speed'].value, els['set-tts-read'].value], [true, 'am_onyx', '1.5', 'all'], 'opening CONFIG again shows what was saved, not what was left unsaved');
  r0 = await P.voiceSaveWithConfig();
  ok(!r0.changed && posts.length === 0, 'and SAVE then sends nothing more');
  // Another device: the PC's settings stay the PC's; its voice and speed
  // are its own, kept in its browser (1.8.5).
  view.editable = false;
  await P.loadVoicePanel();
  ok(els['tts-setup-btn'].disabled && els['set-tts-enabled'].disabled && els['set-tts-read'].disabled, 'another device cannot set Kokoro up, turn it on or change what is read');
  ok(!els['set-tts-voice'].disabled && !els['set-tts-speed'].disabled, 'but can pick a voice and a speed');
  ok(/this device’s own/.test(els['tts-status'].textContent) && /PC GobboNet runs on/.test(els['tts-status'].textContent), 'and is told how that works', els['tts-status'].textContent);
  ok(els['tts-device-row'].style.display === '' && /uses the PC’s voice/.test(els['tts-device-hint'].textContent) && els['tts-device-reset'].style.display === 'none', "until it picks, it says it uses the PC's", els['tts-device-hint'].textContent);
  r0 = await P.voiceSaveWithConfig();
  ok(!r0.changed && posts.length === 0 && !t.store.has('gobbonet.voice.device'), "an untouched box keeps nothing and sends nothing");
  els['set-tts-voice'].value = 'bf_emma'; els['set-tts-speed'].value = '1.2';
  for (const f of els['set-tts-voice'].listeners.change || []) f();
  r0 = await P.voiceSaveWithConfig();
  ok(r0.ok && r0.changed && r0.device && posts.length === 0, "another device's SAVE keeps its voice and never sends it to the PC");
  eq(JSON.parse(t.store.get('gobbonet.voice.device')), { voice: 'bf_emma', speed: 1.2 }, 'it is kept in this browser');
  ok(t.toasts.some(x => /saved for this device/.test(x.msg) && /Emma/.test(x.msg)), 'and SAVE says so');
  await P.loadVoicePanel();
  eq([els['set-tts-voice'].value, els['set-tts-speed'].value], ['bf_emma', '1.2'], "opening CONFIG again shows this device's own");
  ok(/uses its own voice/.test(els['tts-device-hint'].textContent) && els['tts-device-reset'].style.display === '', "with the PC's beside it and USE THE PC'S VOICE");
  els['set-tts-voice'].value = view.voice; els['set-tts-speed'].value = String(view.speed);
  for (const f of els['set-tts-voice'].listeners.change || []) f();
  r0 = await P.voiceSaveWithConfig();
  ok(r0.changed && !t.store.has('gobbonet.voice.device'), "picking the PC's own voice and speed follows the PC again");
  P.voiceDeviceSave('pm_alex', 1);
  await P.loadVoicePanel();
  for (const f of els['tts-device-reset'].listeners.click || []) f();
  ok(!t.store.has('gobbonet.voice.device') && els['set-tts-voice'].value === view.voice, "USE THE PC'S VOICE forgets this device's own");
  view.editable = true;
  t.store.set('gobbonet.voice.device', JSON.stringify({ voice: 'pm_alex' }));
  await P.loadVoicePanel();
  ok(els['set-tts-voice'].value === view.voice && els['tts-device-row'].style.display === 'none', "on the PC, CONFIG shows config.toml's voice, not a device's");
  P.voiceCardEditorFill({ voice: 'pm_alex' });
  eq(els['card-voice'].value, 'pm_alex', "the card editor shows the character's voice");
  ok(els['card-voice'].children[0].value === '' && /default voice/.test(els['card-voice'].children[0].textContent), 'with "the default voice" first');
  els['card-voice'].value = '';
  eq(P.voiceCardEditorValue(), '', 'the default saves as no voice');
  els['card-voice'].value = 'bad" onclick="x';
  eq(P.voiceCardEditorValue(), '', 'and anything that is not a voice is not saved');
  P.voiceCardEditorFill({});
  eq(els['card-voice'].value, '', 'a card with none shows the default');
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
