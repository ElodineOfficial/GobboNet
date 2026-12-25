/* @gobbonet-split js/34-voice.js
   Hand-written module -- NOT produced by refactor-split.py.
   Kokoro's voice (1.8.5): replies read aloud.
   Load order is a contract -- see REFACTOR-PLAN.md before reordering.
   @end-split-header */
/* ================================================================
   VOICE (KOKORO)

   Replies read aloud by Kokoro, a small voice model the GobboNet server
   runs on the PC's CPU (internal/tts, internal/server/tts.go). This page
   only asks the server for a WAV of some words in a voice and plays it,
   so a phone hears the same voices as the PC, and nothing is sent
   anywhere else.

   - 🔊 Listen, in the ▾ menu on a character's reply (js/36-msg-menu.js),
     reads it, and turns into ⏹ Stop while it does.
   - "Read replies aloud" in the input bar's ▲ menu reads every new reply
     as it finishes. It is off until switched on, and is this device's own
     switch (localStorage), like web search: the PC may want silence while
     a phone talks.
   - Each character speaks in the voice its card names (card.voice, in the
     card editor, under the model for the character); a card with none uses the default
     voice from CONFIG.
   - tts_read = "quotes" reads only the words in quotation marks: the
     speech, not the narration around it.
   - A long reply is sent a few sentences at a time, so the first ones
     play while the rest are made.

   The CONFIG box (Advanced > Voice) sets Kokoro up, the way the ComfyUI
   box above it does, and chooses the voice, the speed and what is read.
   On the PC GobboNet runs on ("editable" from the server) CONFIG's SAVE
   writes them to config.toml. Another device, such as a phone on the
   wifi, cannot change the PC's settings: the server refuses, as it does
   for every setting. Instead, its voice and speed are its own choice,
   kept in that browser (VOICE_DEVICE_KEY) and sent with each request;
   until it picks, it uses the PC's (1.8.5).

   Everything is built with textContent; a voice name is not HTML.
================================================================ */

const VOICE_URL = (typeof IS_SERVED !== 'undefined' && IS_SERVED) ? window.location.origin + '/tts' : '';
const VOICE_AUTO_KEY = 'gobbonet.voice.autoread';
// This device's own voice and speed, on a device that is not the PC
// GobboNet runs on: {"voice": "bm_george", "speed": 1.2}. Absent: the PC's.
const VOICE_DEVICE_KEY = 'gobbonet.voice.device';
// A request carries at most this much (the server takes 2000); smaller
// pieces start sooner.
const VOICE_CHUNK_CHARS = 280;
const VOICE_CHUNK_MAX = 600;

// Kokoro's voices that GobboNet offers, for when the server has not said
// (the same list as internal/tts/voices.go, less Japanese and Mandarin).
const VOICE_KNOWN = [
  'af_alloy', 'af_aoede', 'af_bella', 'af_heart', 'af_jessica', 'af_kore', 'af_nicole', 'af_nova', 'af_river', 'af_sarah', 'af_sky',
  'am_adam', 'am_echo', 'am_eric', 'am_fenrir', 'am_liam', 'am_michael', 'am_onyx', 'am_puck', 'am_santa',
  'bf_alice', 'bf_emma', 'bf_isabella', 'bf_lily', 'bm_daniel', 'bm_fable', 'bm_george', 'bm_lewis',
  'ef_dora', 'em_alex', 'em_santa', 'ff_siwis', 'hf_alpha', 'hf_beta', 'hm_omega', 'hm_psi',
  'if_sara', 'im_nicola', 'pf_dora', 'pm_alex', 'pm_santa'
];
const VOICE_LANGS = {
  a: 'American English', b: 'British English', e: 'Spanish', f: 'French',
  h: 'Hindi', i: 'Italian', p: 'Brazilian Portuguese'
};
const VOICE_DEFAULT = 'af_heart';

// The last /tts/status: {enabled, voice, speed, read, installed, usable,
// running, editable, voices, setup, plan?, max_text}.
let voiceStatus = null;
let voiceAuto = false;
try { voiceAuto = (typeof localStorage !== 'undefined') && localStorage.getItem(VOICE_AUTO_KEY) === 'on'; } catch (e) {}

/* ── Voices ──────────────────────────────────────────────────────── */

/** Is id one of the voices GobboNet offers? */
function voiceIsKnown(id) {
  return typeof id === 'string' && /^[abefhip][fm]_[a-z]{2,20}$/.test(id);
}

/** A voice for a person: "Heart (American English, female)". */
function voiceLabel(id) {
  if (!voiceIsKnown(id)) return String(id || '');
  const name = id.charAt(3).toUpperCase() + id.slice(4);
  return name + ' (' + VOICE_LANGS[id.charAt(0)] + ', ' + (id.charAt(1) === 'f' ? 'female' : 'male') + ')';
}

/** The voices to offer: the server's, or the built-in list. */
function voiceList() {
  const fromServer = voiceStatus && Array.isArray(voiceStatus.voices) ? voiceStatus.voices.map(v => v && v.id).filter(voiceIsKnown) : [];
  return fromServer.length ? fromServer : VOICE_KNOWN.slice();
}

/** Fill a <select> with the voices, by language. `blank`, when given, is
 *  the words for an empty first choice (a card's "use the default"). */
function voiceFillSelect(sel, selected, blank) {
  if (!sel || typeof document === 'undefined') return;
  sel.textContent = '';
  if (blank) {
    const o = document.createElement('option');
    o.value = '';
    o.textContent = blank;
    sel.appendChild(o);
  }
  const groups = {};
  for (const id of voiceList()) {
    const lang = VOICE_LANGS[id.charAt(0)];
    if (!groups[lang]) {
      groups[lang] = document.createElement('optgroup');
      groups[lang].label = lang;
      sel.appendChild(groups[lang]);
    }
    const o = document.createElement('option');
    o.value = id;
    o.textContent = id.charAt(3).toUpperCase() + id.slice(4) + ' (' + (id.charAt(1) === 'f' ? 'female' : 'male') + ')' + (id === VOICE_DEFAULT ? ', Kokoro’s best' : '');
    groups[lang].appendChild(o);
  }
  const want = voiceIsKnown(selected) ? selected : (blank ? '' : VOICE_DEFAULT);
  // A card's voice this GobboNet does not list is still shown, not lost.
  if (want && !Array.from(sel.querySelectorAll('option')).some(o => o.value === want)) {
    const o = document.createElement('option');
    o.value = want;
    o.textContent = voiceLabel(want);
    sel.appendChild(o);
  }
  sel.value = want;
}

/* ── This device's own voice (not the PC GobboNet runs on) ──────── */

/** Is this device's own choice in use? Only where the server says this
 *  device cannot change the PC's settings. */
function voiceDeviceApplies() {
  return !!(voiceStatus && voiceStatus.editable === false);
}

/** This device's saved choice, {voice?, speed?}, or null. */
function voiceDeviceChoice() {
  let raw = null;
  try { raw = (typeof localStorage !== 'undefined') ? localStorage.getItem(VOICE_DEVICE_KEY) : null; } catch (e) {}
  if (!raw) return null;
  let d = null;
  try { d = JSON.parse(raw); } catch (e) { return null; }
  if (!d || typeof d !== 'object') return null;
  const out = {};
  if (voiceIsKnown(d.voice)) out.voice = d.voice;
  const sp = Number(d.speed);
  if (isFinite(sp) && sp >= 0.5 && sp <= 2) out.speed = sp;
  return (out.voice || out.speed) ? out : null;
}

/** Keep this device's choice; one the same as the PC's is not kept, so
 *  the device follows the PC again. Returns what is kept, or null. */
function voiceDeviceSave(voice, speed) {
  const pcVoice = (voiceStatus && voiceIsKnown(voiceStatus.voice)) ? voiceStatus.voice : VOICE_DEFAULT;
  const pcSpeed = Number(voiceStatus && voiceStatus.speed) || 1;
  const keep = {};
  if (voiceIsKnown(voice) && voice !== pcVoice) keep.voice = voice;
  const sp = Number(speed);
  if (isFinite(sp) && sp >= 0.5 && sp <= 2 && Math.abs(sp - pcSpeed) > 0.001) keep.speed = Math.round(sp * 100) / 100;
  try {
    if (keep.voice || keep.speed) localStorage.setItem(VOICE_DEVICE_KEY, JSON.stringify(keep));
    else localStorage.removeItem(VOICE_DEVICE_KEY);
  } catch (e) {}
  return (keep.voice || keep.speed) ? keep : null;
}

/** Forget this device's choice: it follows the PC's again. */
function voiceDeviceForget() {
  try { localStorage.removeItem(VOICE_DEVICE_KEY); } catch (e) {}
}

/** The default voice here: this device's own, or the PC's. */
function voiceDefaultVoice() {
  const d = voiceDeviceApplies() ? voiceDeviceChoice() : null;
  if (d && d.voice) return d.voice;
  return (voiceStatus && voiceIsKnown(voiceStatus.voice)) ? voiceStatus.voice : VOICE_DEFAULT;
}

/** The speed to ask for here: this device's own, or null for the PC's. */
function voiceDeviceSpeed() {
  const d = voiceDeviceApplies() ? voiceDeviceChoice() : null;
  return d && d.speed ? d.speed : null;
}

/** The voice message m is read in: its character's own, or the default. */
function voiceForMessage(thread, m) {
  let card = null;
  try {
    const cast = (typeof makeCastResolver === 'function' && thread) ? makeCastResolver(thread) : null;
    if (cast && m && m.role === 'assistant') card = cast.cardFor(m);
  } catch (e) {}
  if (!card) {
    try { card = (typeof replyCardForThread === 'function' && thread) ? replyCardForThread(thread) : null; } catch (e) {}
  }
  if (card && voiceIsKnown(card.voice)) return card.voice;
  return voiceDefaultVoice();
}

/* ── What is read ────────────────────────────────────────────────── */

/** A reply's words as they should be heard: no markdown, code, links or
 *  tags. `read` "quotes" keeps only what is inside quotation marks. */
function voiceTextOf(content, read) {
  let t = String(content || '');
  // GobboNet's own notes at the end of a reply ("*(stopped ...)*") are not
  // the character's words.
  t = t.replace(/(\n\n\*\([^\n]*\)\*\s*)+$/, '');
  t = t.replace(/<(think|thinking|reasoning)>[\s\S]*?<\/\1>/gi, ' ');
  t = t.replace(/```[\s\S]*?(```|$)/g, ' ');           // code blocks
  t = t.replace(/`[^`\n]*`/g, ' ');                      // inline code
  t = t.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ');           // pictures
  t = t.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');         // links: their words
  t = t.replace(/<[^>\n]{1,200}>/g, ' ');                // tags
  t = t.replace(/\bhttps?:\/\/\S+/gi, ' ');               // bare addresses
  t = t.replace(/^\s{0,3}(#{1,6}|>+|[-*+]|\d+[.)])\s+/gm, '');  // headings, quotes, lists
  t = t.replace(/(\*\*|__|\*|~~)/g, '');                 // emphasis
  t = t.replace(/(^|\s)_([^_\n]+)_(?=\s|$|[.,!?;:])/g, '$1$2');
  t = t.replace(/^\s*([-*_]\s*){3,}$/gm, ' ');           // rules
  if (read === 'quotes') {
    const said = [];
    const re = /"([^"\n]{1,2000})"|“([^”]{1,2000})”|«([^»]{1,2000})»|「([^」]{1,2000})」/g;
    let m;
    while ((m = re.exec(t)) !== null) {
      const s = (m[1] || m[2] || m[3] || m[4] || '').trim();
      if (s) said.push(s);
    }
    t = said.join(' \n');
  }
  return t.replace(/[ \t ]+/g, ' ').replace(/ ([.,!?;:])/g, '$1').replace(/\s*\n\s*/g, '\n').replace(/\n{2,}/g, '\n').trim();
}

/** Split text into pieces of about VOICE_CHUNK_CHARS, at sentence ends
 *  where it can, never more than VOICE_CHUNK_MAX. */
function voiceChunks(text) {
  const t = String(text || '').trim();
  if (!t) return [];
  const sentences = t.match(/[^.!?…\n]+(?:[.!?…]+["'”’)\]]*|\n|$)/g) || [t];
  const out = [];
  let cur = '';
  const push = (s) => { s = s.trim(); if (/[\p{L}\p{N}]/u.test(s)) out.push(s); };
  for (let s of sentences) {
    s = s.replace(/\n/g, ' ').trim();
    if (!s) continue;
    while (s.length > VOICE_CHUNK_MAX) {
      // A sentence too long for one piece is cut at a comma or a space.
      let at = Math.max(s.lastIndexOf(', ', VOICE_CHUNK_MAX), s.lastIndexOf('; ', VOICE_CHUNK_MAX));
      if (at < VOICE_CHUNK_CHARS / 2) at = s.lastIndexOf(' ', VOICE_CHUNK_MAX);
      if (at < 1) at = VOICE_CHUNK_MAX;
      if (cur) { push(cur); cur = ''; }
      push(s.slice(0, at + 1));
      s = s.slice(at + 1).trim();
    }
    if (cur && (cur.length + 1 + s.length) > VOICE_CHUNK_CHARS) { push(cur); cur = ''; }
    cur = cur ? cur + ' ' + s : s;
  }
  if (cur) push(cur);
  return out;
}

/* ── Playing ─────────────────────────────────────────────────────── */

// What is being read: {msg, ctl, urls, queue}. One at a time.
let _voiceNow = null;
// Replies waiting to be read aloud, in order (a group chat's round).
const _voiceQueue = [];
let _voiceAudio = null;
let _voiceUnlocked = false;

function _voiceToast(msg, kind) {
  try { if (typeof showModelSwitchToast === 'function') { showModelSwitchToast(msg, kind || 'info', 6000); return; } } catch (e) {}
  try { console.log('[voice] ' + msg); } catch (e) {}
}

function _voiceAudioEl() {
  if (!_voiceAudio && typeof Audio !== 'undefined') {
    _voiceAudio = new Audio();
    _voiceAudio.preload = 'auto';
  }
  return _voiceAudio;
}

// A moment of silence, played inside a tap, so a phone lets the same
// player speak later without one (a reply read aloud as it finishes).
const _VOICE_SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
function voiceUnlock() {
  if (_voiceUnlocked) return;
  const a = _voiceAudioEl();
  if (!a) return;
  _voiceUnlocked = true;
  try {
    if (!_voiceNow) {
      a.src = _VOICE_SILENCE;
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(() => { _voiceUnlocked = false; });
    }
  } catch (e) { _voiceUnlocked = false; }
}

/** Can a reply be read aloud now? */
function voiceCanSpeak() {
  return !!(VOICE_URL && voiceStatus && voiceStatus.usable);
}

function voiceIsPlaying(m) {
  return !!(_voiceNow && m && _voiceNow.msg === m);
}

/** Ask the server for one piece. */
async function voiceFetch(text, voice, signal, speedNow) {
  const body = { text, voice };
  // TRY in CONFIG hears the speed on the slider; otherwise this device's own.
  const speed = (speedNow && speedNow >= 0.5 && speedNow <= 2) ? speedNow : voiceDeviceSpeed();
  if (speed) body.speed = speed;
  const resp = await fetch(VOICE_URL + '/speak', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal
  });
  if (!resp.ok) {
    let err = {};
    try { err = await resp.json(); } catch (e) {}
    throw new Error(err.error || ('GobboNet answered HTTP ' + resp.status));
  }
  return await resp.blob();
}

function _voicePlayBlob(blob, now) {
  return new Promise((resolve, reject) => {
    const a = _voiceAudioEl();
    if (!a) { reject(new Error('This browser cannot play sound.')); return; }
    const url = URL.createObjectURL(blob);
    now.urls.push(url);
    const done = () => { cleanup(); resolve(); };
    const fail = () => { cleanup(); reject(new Error('The browser could not play the voice.')); };
    const stop = () => { cleanup(); resolve(); };
    const cleanup = () => {
      a.removeEventListener('ended', done);
      a.removeEventListener('error', fail);
      now.ctl.signal.removeEventListener('abort', stop);
    };
    a.addEventListener('ended', done);
    a.addEventListener('error', fail);
    now.ctl.signal.addEventListener('abort', stop);
    a.src = url;
    const p = a.play();
    if (p && typeof p.catch === 'function') {
      p.catch((e) => {
        cleanup();
        if (now.ctl.signal.aborted) { resolve(); return; }
        if (e && e.name === 'NotAllowedError') reject(new Error('The browser held the voice back until the page is tapped. Press 🔊 Listen on the reply.'));
        else reject(e);
      });
    }
  });
}

/** Read message m aloud (thread is its chat). Resolves when it has been
 *  read, or stopped. */
async function voiceSpeakMessage(thread, m, opts) {
  opts = opts || {};
  if (!voiceCanSpeak() || !m) return false;
  const read = (voiceStatus && voiceStatus.read) || 'all';
  let text = voiceTextOf(m.content, read);
  if (!text && read === 'quotes' && opts.fallbackAll) text = voiceTextOf(m.content, 'all');
  const chunks = voiceChunks(text);
  if (!chunks.length) {
    if (opts.fallbackAll) _voiceToast('That reply has no words to read.', 'info');
    return false;
  }
  voiceStop(true);
  const voice = voiceForMessage(thread, m);
  const now = { msg: m, ctl: new AbortController(), urls: [] };
  _voiceNow = now;
  _voiceRefreshButtons();
  let ok = true;
  try {
    // One piece ahead is fetched while the one before it plays.
    let next = voiceFetch(chunks[0], voice, now.ctl.signal);
    for (let k = 0; k < chunks.length; k++) {
      const blob = await next;
      if (now.ctl.signal.aborted) break;
      next = k + 1 < chunks.length ? voiceFetch(chunks[k + 1], voice, now.ctl.signal) : null;
      if (next) next.catch(() => {});
      await _voicePlayBlob(blob, now);
      if (now.ctl.signal.aborted) break;
    }
  } catch (e) {
    ok = false;
    if (!now.ctl.signal.aborted) _voiceToast('Could not read that aloud: ' + (e && e.message ? e.message : e), 'warn');
  } finally {
    for (const u of now.urls) { try { URL.revokeObjectURL(u); } catch (e) {} }
    if (_voiceNow === now) {
      _voiceNow = null;
      _voiceRefreshButtons();
      _voiceNext();
    }
  }
  return ok;
}

/** Stop reading. `keepQueue` leaves replies waiting their turn. */
function voiceStop(keepQueue) {
  if (!keepQueue) _voiceQueue.length = 0;
  const now = _voiceNow;
  if (!now) return;
  _voiceNow = null;
  try { now.ctl.abort(); } catch (e) {}
  const a = _voiceAudio;
  if (a) { try { a.pause(); } catch (e) {} }
  _voiceRefreshButtons();
}

function _voiceNext() {
  if (_voiceNow) return;
  const item = _voiceQueue.shift();
  if (item) voiceSpeakMessage(item.thread, item.msg);
}

/** The 🔊 Listen / ⏹ Stop action under message i of the chat on screen. */
function voiceToggleMessage(i) {
  const thread = (typeof getActiveThread === 'function') ? getActiveThread() : null;
  const m = thread && Array.isArray(thread.messages) ? thread.messages[i] : null;
  if (!m) return;
  if (voiceIsPlaying(m)) { voiceStop(); return; }
  voiceUnlock();
  _voiceQueue.length = 0;
  voiceSpeakMessage(thread, m, { fallbackAll: true });
}

/** Called when a reply has finished (js/10-chat.js): read it if this
 *  device reads replies aloud. */
function voiceReplyDone(thread, m, outcome) {
  if (!voiceAuto || !voiceCanSpeak() || !m || m.role !== 'assistant') return;
  if (outcome && (outcome.errored || (outcome.aborted && !m.smartCapped))) return;
  if (typeof state !== 'undefined' && thread && state.activeThreadId && thread.id !== state.activeThreadId) return;
  if (!String(m.content || '').trim()) return;
  _voiceQueue.push({ thread, msg: m });
  _voiceNext();
}

/** The menu items show Listen or Stop, and a message being read shows 🔊
 *  on its ▾. */
function _voiceRefreshButtons() {
  if (typeof document === 'undefined') return;
  const thread = (typeof getActiveThread === 'function') ? getActiveThread() : null;
  const at = (b) => {
    const i = parseInt(b.getAttribute('data-index'), 10);
    return thread && Array.isArray(thread.messages) ? thread.messages[i] : null;
  };
  for (const b of document.querySelectorAll('.btn-voice')) {
    const on = voiceIsPlaying(at(b));
    b.classList.toggle('playing', on);
    b.textContent = on ? '⏹ Stop' : '🔊 Listen';
    b.setAttribute('aria-label', on ? 'Stop reading this reply' : 'Read this reply aloud');
  }
  for (const b of document.querySelectorAll('.msg-more-btn')) {
    const on = voiceIsPlaying(at(b));
    b.classList.toggle('speaking', on);
    b.textContent = (on ? '🔊' : '') + '▾';
  }
}

/** The 🔊 Listen item of a reply's ▾ menu, for js/13-dashboard.js, or null
 *  where there is none: a character's reply with words, once Kokoro can
 *  speak. */
function voiceMenuItem(m, i) {
  if (!voiceCanSpeak() || !m || m.role !== 'assistant' || !String(m.content || '').trim()) return null;
  const on = voiceIsPlaying(m);
  return {
    kind: 'listen',
    cls: 'btn-voice' + (on ? ' playing' : ''),
    label: on ? '⏹ Stop' : '🔊 Listen',
    title: 'Read this reply aloud with Kokoro',
    ariaLabel: on ? 'Stop reading this reply' : 'Read this reply aloud',
  };
}

/* ── The ▲ menu's switch ─────────────────────────────────────────── */

function voiceShowSwitch() {
  if (typeof document === 'undefined') return;
  const b = document.getElementById('voice-auto-toggle');
  if (!b) return;
  const can = voiceCanSpeak();
  b.style.display = can ? '' : 'none';
  b.classList.toggle('active', voiceAuto);
  b.setAttribute('aria-checked', voiceAuto ? 'true' : 'false');
  const st = document.getElementById('voice-auto-state');
  if (st) st.textContent = voiceAuto ? 'ON' : 'OFF';
  b.title = voiceAuto
    ? 'Replies are read aloud on this device as they finish. Click to stop.'
    : 'Read each reply aloud on this device as it finishes.';
  if (typeof inputMenuSync === 'function') inputMenuSync();
}

function voiceToggleAuto() {
  voiceAuto = !voiceAuto;
  try { localStorage.setItem(VOICE_AUTO_KEY, voiceAuto ? 'on' : 'off'); } catch (e) {}
  if (voiceAuto) voiceUnlock();
  else voiceStop();
  voiceShowSwitch();
}

/* ── The server's state ──────────────────────────────────────────── */

/** Take a /tts/status answer; the buttons come and go with it. */
function voiceApplyStatus(data) {
  const was = voiceCanSpeak();
  if (data && typeof data === 'object') voiceStatus = data;
  const can = voiceCanSpeak();
  if (!can) voiceStop();
  voiceShowSwitch();
  if (can !== was && typeof renderMessages === 'function' && typeof getActiveThread === 'function' && getActiveThread() && !(typeof isGenerating !== 'undefined' && isGenerating)) {
    renderMessages();
  }
}

async function voiceLoad() {
  if (!VOICE_URL) { voiceApplyStatus(null); return null; }
  try {
    const resp = await fetch(VOICE_URL + '/status', { cache: 'no-store' });
    if (resp.ok) { const d = await resp.json(); voiceApplyStatus(d); return d; }
  } catch (e) { /* stays as it was */ }
  return null;
}

/* ── CONFIG > Advanced > Voice ───────────────────────────────────── */

let _voicePollTimer = null;
let _voiceWired = false;

function _voiceEls() {
  const $ = (id) => document.getElementById(id);
  return {
    enabled: $('set-tts-enabled'), info: $('tts-setup-info'),
    prog: $('tts-progress'), progLabel: $('tts-progress-label'), progBar: $('tts-progress-bar'), progMsg: $('tts-progress-msg'),
    setupBtn: $('tts-setup-btn'), cancelBtn: $('tts-cancel-btn'), repairBtn: $('tts-repair-btn'), removeBtn: $('tts-remove-btn'),
    setupStatus: $('tts-setup-status'), voice: $('set-tts-voice'), tryBtn: $('tts-try'),
    speed: $('set-tts-speed'), speedOut: $('tts-speed-val'), read: $('set-tts-read'),
    status: $('tts-status'), settings: $('tts-settings'),
    deviceRow: $('tts-device-row'), deviceHint: $('tts-device-hint'), deviceReset: $('tts-device-reset'),
  };
}

function _voiceLine(el, msg, tone) {
  if (!el) return;
  el.textContent = msg || '';
  if (tone) el.dataset.tone = tone; else delete el.dataset.tone;
}

function voiceSize(bytes) {
  const n = Number(bytes);
  if (!isFinite(n) || n <= 0) return '0 MB';
  if (n < 1073741824) return Math.max(1, Math.round(n / 1048576)) + ' MB';
  return (n / 1073741824).toFixed(1) + ' GB';
}

/** What the box says about Kokoro: set up, or what setting up takes. */
function voiceSetupLines(v) {
  const plan = (v && v.plan) || {};
  const lines = [];
  if (v && v.installed) {
    lines.push('Set up: Kokoro (kokoro-onnx ' + ((plan.installed && plan.installed.kokoro_onnx_version) || plan.kokoro_onnx_version || '') + ') on this PC’s CPU.');
    lines.push(v.running ? 'Running. It stops by itself after 10 minutes with nothing to say.' : 'Not running. It starts by itself when something is read aloud.');
  } else if (plan && plan.supported === false) {
    lines.push(plan.problem || 'GobboNet cannot set Kokoro up on this PC.');
  } else if (plan && plan.supported) {
    lines.push('Kokoro reads replies aloud in one of ' + voiceList().length + ' voices, on this PC’s CPU: no graphics card needed, and nothing is sent anywhere.');
    lines.push('About ' + voiceSize(plan.download_bytes) + ' to download; it needs about ' + voiceSize(plan.disk_bytes) + ' of space' +
      (plan.free_bytes ? ', and ' + voiceSize(plan.free_bytes) + ' is free.' : '.'));
    if (v.editable && plan.folder) lines.push('Everything goes in ' + plan.folder + '; nothing else on your PC changes.');
  }
  return lines;
}

// True once someone changes Voice, speed, What is read or the tick in an
// open CONFIG panel, until CONFIG's SAVE saves it or CONFIG is opened again.
// A refresh after setting Kokoro up or removing it keeps those changes on
// screen, so they are not lost before SAVE.
let _voiceEdited = false;

function _voiceShow(v) {
  const f = _voiceEls();
  if (!f.info || !v) return;
  const running = v.setup && v.setup.state === 'running';
  const editable = !!v.editable;
  const show = (el, on) => { if (el) el.style.display = on ? '' : 'none'; };
  f.info.textContent = voiceSetupLines(v).join('\n');
  const supported = !!(v.plan ? v.plan.supported : true);
  show(f.setupBtn, !v.installed && !running);
  show(f.cancelBtn, running);
  show(f.repairBtn, !!v.installed && !running);
  show(f.removeBtn, !!v.installed && !running);
  for (const el of [f.setupBtn, f.cancelBtn, f.repairBtn, f.removeBtn, f.enabled, f.read]) {
    if (el) el.disabled = !editable;
  }
  // The voice and speed can be picked on any device: on the PC they are
  // saved to config.toml, elsewhere kept as this device's own choice.
  for (const el of [f.voice, f.speed]) if (el) el.disabled = false;
  if (f.setupBtn && !supported) f.setupBtn.disabled = true;
  if (f.tryBtn) f.tryBtn.disabled = !voiceCanSpeak();
  const mine = editable ? null : voiceDeviceChoice();
  if (_voiceEdited) {
    // Keep what was changed but not saved yet; only the voice list is redone.
    voiceFillSelect(f.voice, (f.voice && f.voice.value) || v.voice || VOICE_DEFAULT);
    if (!editable) {
      if (f.enabled) f.enabled.checked = !!v.enabled;
      if (f.read) f.read.value = v.read === 'quotes' ? 'quotes' : 'all';
    }
  } else {
    _voiceEdited = false;
    if (f.enabled) f.enabled.checked = !!v.enabled;
    voiceFillSelect(f.voice, (mine && mine.voice) || v.voice || VOICE_DEFAULT);
    if (f.speed) f.speed.value = String((mine && mine.speed) || v.speed || 1);
    if (f.read) f.read.value = v.read === 'quotes' ? 'quotes' : 'all';
  }
  show(f.deviceRow, !editable);
  if (f.deviceReset) f.deviceReset.style.display = (!editable && voiceDeviceChoice()) ? '' : 'none';
  if (f.deviceHint) {
    const pc = voiceLabel(v.voice || VOICE_DEFAULT) + ' at ' + (Number(v.speed) || 1).toFixed(2) + '×';
    f.deviceHint.textContent = !editable
      ? (voiceDeviceChoice() ? 'This device uses its own voice and speed. The PC’s are ' + pc + '.' : 'This device uses the PC’s voice and speed: ' + pc + '.')
      : '';
  }
  if (f.speedOut) f.speedOut.textContent = Number(f.speed ? f.speed.value : 1).toFixed(2) + '×';
  _voiceShowProgress(v.setup);
}

function _voiceShowProgress(p) {
  const f = _voiceEls();
  if (!f.prog) return;
  const running = p && p.state === 'running';
  f.prog.style.display = running ? '' : 'none';
  if (!running) return;
  if (f.progLabel) f.progLabel.textContent = p.step ? 'Step ' + p.step + ' of ' + p.steps + ': ' + (p.stage_label || '') : 'Getting ready…';
  const pct = Math.max(0, Math.min(100, Number(p.percent) || 0));
  if (f.progBar) f.progBar.style.width = pct.toFixed(1) + '%';
  const bar = f.progBar && f.progBar.parentElement;
  if (bar) bar.setAttribute('aria-valuenow', String(Math.round(pct)));
  if (f.progMsg) {
    const got = p.total ? voiceSize(p.done) + ' of ' + voiceSize(p.total) : '';
    f.progMsg.textContent = [got, p.message || ''].filter(Boolean).join(' · ');
  }
}

function _voiceWire() {
  if (_voiceWired) return;
  const f = _voiceEls();
  if (!f.enabled) return;
  _voiceWired = true;
  for (const el of [f.enabled, f.voice, f.speed, f.read]) {
    if (!el) continue;
    el.addEventListener('change', () => { _voiceEdited = true; });
    el.addEventListener('input', () => { _voiceEdited = true; });
  }
  if (f.setupBtn) f.setupBtn.addEventListener('click', () => startVoiceSetup(false));
  if (f.repairBtn) f.repairBtn.addEventListener('click', () => startVoiceSetup(true));
  if (f.cancelBtn) f.cancelBtn.addEventListener('click', () => cancelVoiceSetup());
  if (f.removeBtn) f.removeBtn.addEventListener('click', () => removeVoice());
  if (f.tryBtn) f.tryBtn.addEventListener('click', () => voiceTry(f.voice ? f.voice.value : VOICE_DEFAULT, '', f.speed ? Number(f.speed.value) : null));
  if (f.deviceReset) f.deviceReset.addEventListener('click', () => voiceUsePCVoice());
  if (f.speed) f.speed.addEventListener('input', () => {
    if (f.speedOut) f.speedOut.textContent = Number(f.speed.value).toFixed(2) + '×';
  });
}

/** Fill CONFIG's Voice box from the server. Opening CONFIG starts afresh;
 *  { keepEdits: true } (after setup or REMOVE) keeps unsaved changes. */
async function loadVoicePanel(opts) {
  const f = _voiceEls();
  if (!f.enabled) return;
  _voiceWire();
  if (!(opts && opts.keepEdits)) _voiceEdited = false;
  if (!VOICE_URL) {
    for (const el of [f.enabled, f.voice, f.speed, f.read, f.setupBtn, f.tryBtn]) if (el) el.disabled = true;
    _voiceLine(f.status, 'Opened from a file rather than the GobboNet server, so the voice cannot be used.');
    return;
  }
  try {
    const resp = await fetch(VOICE_URL + '/status?plan=1', { cache: 'no-store' });
    if (resp.status === 404 || resp.status === 401) {
      for (const el of [f.enabled, f.voice, f.speed, f.read, f.setupBtn, f.tryBtn]) if (el) el.disabled = true;
      _voiceLine(f.status, 'The GobboNet program running is older than this page; restart GobboNet with the new program file.');
      return;
    }
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) { _voiceLine(f.status, data.error || ('The server could not read the voice settings (error ' + resp.status + ').'), 'err'); return; }
    voiceApplyStatus(data);
    _voiceShow(data);
    _voiceLine(f.status, data.editable ? '' : 'The voice and speed you pick here are this device’s own, kept in this browser; SAVE keeps them. Turning the voice on, setting Kokoro up and What is read are changed on the PC GobboNet runs on.');
    if (data.setup && data.setup.state === 'running') _voicePoll();
  } catch (e) {
    _voiceLine(f.status, 'Could not reach the server to read the voice settings.', 'err');
  }
}

/** What CONFIG's Voice box says now, as /tts/settings takes it. */
function voiceFormValues() {
  const f = _voiceEls();
  return {
    enabled: !!(f.enabled && f.enabled.checked),
    voice: f.voice && f.voice.value ? f.voice.value : VOICE_DEFAULT,
    speed: f.speed ? Number(f.speed.value) : 1,
    read: f.read && f.read.value === 'quotes' ? 'quotes' : 'all',
  };
}

/** True when the Voice box differs from what the server has saved. */
function voiceFormChanged() {
  if (!voiceStatus) return false;
  const v = voiceFormValues();
  return v.enabled !== !!voiceStatus.enabled
    || v.voice !== (voiceStatus.voice || VOICE_DEFAULT)
    || Math.abs(v.speed - (Number(voiceStatus.speed) || 1)) > 0.001
    || v.read !== (voiceStatus.read === 'quotes' ? 'quotes' : 'all');
}

/** Save the Voice box to config.toml. CONFIG's SAVE calls this (1.8.5 has
 *  no SAVE VOICE of its own). Resolves to { ok, error }. */
async function saveVoiceSettings() {
  const f = _voiceEls();
  if (!f.enabled || !VOICE_URL) return { ok: false, error: 'This page was not opened from the GobboNet server.' };
  const body = voiceFormValues();
  _voiceLine(f.status, 'Saving…');
  try {
    const resp = await fetch(VOICE_URL + '/settings', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const error = data.error || ('Could not save the voice settings (error ' + resp.status + ').');
      _voiceLine(f.status, error, 'err');
      return { ok: false, error };
    }
    data.plan = voiceStatus && voiceStatus.plan;
    _voiceEdited = false;
    voiceApplyStatus(data);
    _voiceShow(data);
    if (!data.enabled) _voiceLine(f.status, 'Saved: the voice is off, so nothing is read aloud.', 'ok');
    else if (!data.installed) _voiceLine(f.status, 'Saved. Press SET UP KOKORO above to download it; replies can be read aloud once that is done.', 'ok');
    else _voiceLine(f.status, 'Saved. 🔊 Listen is in the ▾ menu on each reply, and “Read replies aloud” is in the ▲ menu by the message box.', 'ok');
    return { ok: true, data };
  } catch (e) {
    _voiceLine(f.status, 'Could not reach the server.', 'err');
    return { ok: false, error: 'Could not reach the server.' };
  }
}

/** Another device's CONFIG: does the box differ from what it uses now? */
function voiceDeviceFormChanged() {
  if (!voiceStatus) return false;
  const v = voiceFormValues();
  const d = voiceDeviceChoice() || {};
  const voice = d.voice || (voiceIsKnown(voiceStatus.voice) ? voiceStatus.voice : VOICE_DEFAULT);
  const speed = d.speed || Number(voiceStatus.speed) || 1;
  return v.voice !== voice || Math.abs(v.speed - speed) > 0.001;
}

/** The USE THE PC'S button: this device follows the PC's voice again. */
function voiceUsePCVoice() {
  voiceDeviceForget();
  _voiceEdited = false;
  if (voiceStatus) _voiceShow(voiceStatus);
  _voiceLine(_voiceEls().status, 'This device uses the PC’s voice and speed again.', 'ok');
}

/** CONFIG's SAVE: save the Voice box too when it was changed, and say so
 *  if that fails, since CONFIG has closed. On the PC GobboNet runs on it
 *  goes to config.toml; on another device the voice and speed are kept as
 *  that device's own. */
async function voiceSaveWithConfig() {
  if (VOICE_URL && voiceStatus && voiceStatus.editable === false) {
    if (!voiceDeviceFormChanged()) return { ok: true, changed: false, device: true };
    const v = voiceFormValues();
    const kept = voiceDeviceSave(v.voice, v.speed);
    _voiceEdited = false;
    _voiceToast(kept ? 'Voice saved for this device: ' + voiceLabel(voiceDefaultVoice()) + ' at ' + (voiceDeviceSpeed() || Number(voiceStatus.speed) || 1).toFixed(2) + '×.'
      : 'This device uses the PC’s voice and speed again.', 'info');
    return { ok: true, changed: true, device: true, kept };
  }
  if (!VOICE_URL || !voiceStatus || !voiceStatus.editable || !voiceFormChanged()) return { ok: true, changed: false };
  const res = await saveVoiceSettings();
  if (!res.ok) {
    _voiceToast('The voice settings were not saved: ' + res.error, 'warn');
  } else if (res.data && res.data.enabled && !res.data.installed) {
    _voiceToast('Voice saved. Press SET UP KOKORO in CONFIG > Advanced > Voice to download Kokoro.', 'info');
  }
  return Object.assign({ changed: true }, res);
}

/** Say a line in a voice, for TRY (CONFIG and the card editor). */
async function voiceTry(voice, words, speed) {
  if (!voiceCanSpeak()) {
    _voiceToast('Switch the voice on and set Kokoro up in CONFIG > Advanced > Voice first.', 'info');
    return;
  }
  voiceUnlock();
  voiceStop();
  const id = voiceIsKnown(voice) ? voice : (voiceStatus && voiceStatus.voice) || VOICE_DEFAULT;
  const text = String(words || '').trim() || ('Hello! This is ' + id.charAt(3).toUpperCase() + id.slice(4) + ', one of Kokoro’s voices.');
  const fake = { content: text, role: 'assistant' };
  const now = { msg: fake, ctl: new AbortController(), urls: [] };
  _voiceNow = now;
  try {
    const blob = await voiceFetch(text, id, now.ctl.signal, speed);
    await _voicePlayBlob(blob, now);
  } catch (e) {
    if (!now.ctl.signal.aborted) _voiceToast('Could not try that voice: ' + (e && e.message ? e.message : e), 'warn');
  } finally {
    for (const u of now.urls) { try { URL.revokeObjectURL(u); } catch (e) {} }
    if (_voiceNow === now) _voiceNow = null;
  }
}

async function startVoiceSetup(again) {
  const f = _voiceEls();
  if (!VOICE_URL) return;
  const plan = (voiceStatus && voiceStatus.plan) || {};
  const ask = again
    ? 'Set Kokoro up again? GobboNet checks every file and downloads again what is missing or damaged.'
    : 'Set up Kokoro? GobboNet will download about ' + voiceSize(plan.download_bytes) + ' into its data folder. You can keep chatting while it works.';
  if (!confirm(ask)) return;
  _voiceLine(f.setupStatus, '');
  try {
    const resp = await fetch(VOICE_URL + '/setup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) { _voiceLine(f.setupStatus, data.error || ('Setup could not start (error ' + resp.status + ').'), 'err'); return; }
    data.plan = plan;
    voiceApplyStatus(data);
    _voiceShow(data);
    _voicePoll();
  } catch (e) {
    _voiceLine(f.setupStatus, 'Could not reach the server.', 'err');
  }
}

function _voicePoll() {
  if (_voicePollTimer) return;
  const tick = async () => {
    let data = null;
    try {
      const resp = await fetch(VOICE_URL + '/setup?progress=1', { cache: 'no-store' });
      if (resp.ok) data = await resp.json();
    } catch (e) { /* tried again */ }
    if (!data) return;
    _voiceShowProgress(data.setup);
    if (data.setup && data.setup.state !== 'running') {
      clearInterval(_voicePollTimer);
      _voicePollTimer = null;
      const f = _voiceEls();
      const p = data.setup;
      const log = data.log_path ? ' What happened is in ' + data.log_path + '.' : '';
      if (p.state === 'done') {
        _voiceLine(f.setupStatus, data.enabled
          ? 'Kokoro is set up. 🔊 Listen is in the ▾ menu on each reply now.'
          : 'Kokoro is set up. Tick “Turn on Kokoro’s voice” and press SAVE to use it.', 'ok');
      } else if (p.state === 'cancelled') {
        _voiceLine(f.setupStatus, 'Setup was cancelled. SET UP KOKORO carries on from where it stopped.');
      } else if (p.state === 'error') {
        _voiceLine(f.setupStatus, 'Setup stopped: ' + (p.message || 'something went wrong.') + log, 'err');
      }
      await loadVoicePanel({ keepEdits: true });
    }
  };
  _voicePollTimer = setInterval(tick, 1000);
}

async function cancelVoiceSetup() {
  const f = _voiceEls();
  if (!VOICE_URL) return;
  if (f.cancelBtn) f.cancelBtn.disabled = true;
  _voiceLine(f.setupStatus, 'Cancelling…');
  try {
    const resp = await fetch(VOICE_URL + '/setup', { method: 'DELETE' });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) _voiceLine(f.setupStatus, data.error || ('Could not cancel (error ' + resp.status + ').'), 'err');
  } catch (e) {
    _voiceLine(f.setupStatus, 'Could not reach the server.', 'err');
  } finally {
    if (f.cancelBtn) f.cancelBtn.disabled = false;
  }
}

async function removeVoice() {
  const f = _voiceEls();
  if (!VOICE_URL) return;
  if (!confirm('Remove Kokoro? Its model, voices and Python are deleted from the data folder. SET UP KOKORO brings them back.')) return;
  voiceStop();
  _voiceLine(f.setupStatus, 'Removing…');
  try {
    const resp = await fetch(VOICE_URL + '/remove', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) _voiceLine(f.setupStatus, data.error || ('Could not remove it (error ' + resp.status + ').'), 'err');
    else _voiceLine(f.setupStatus, 'Removed.', 'ok');
  } catch (e) {
    _voiceLine(f.setupStatus, 'Could not reach the server.', 'err');
  }
  await loadVoicePanel({ keepEdits: true });
}

/* ── The card editor ─────────────────────────────────────────────── */

/** Fill the card editor's voice choice (js/15-cards.js editCard). */
function voiceCardEditorFill(card) {
  if (typeof document === 'undefined') return;
  const sel = document.getElementById('card-voice');
  voiceFillSelect(sel, card && voiceIsKnown(card.voice) ? card.voice : '', 'The default voice (CONFIG > Advanced > Voice)');
  const tryBtn = document.getElementById('card-voice-try');
  if (tryBtn) tryBtn.disabled = !voiceCanSpeak();
}

/** The card editor's voice, for saving: a voice id or ''. */
function voiceCardEditorValue() {
  if (typeof document === 'undefined') return '';
  const sel = document.getElementById('card-voice');
  const v = sel ? sel.value : '';
  return voiceIsKnown(v) ? v : '';
}

function voiceCardEditorTry() {
  const name = (typeof document !== 'undefined' && document.getElementById('card-name')) ? document.getElementById('card-name').value.trim() : '';
  const v = voiceCardEditorValue();
  voiceTry(v, name ? 'Hello, I’m ' + name + '.' : '');
}

/* ── Start ───────────────────────────────────────────────────────── */

if (typeof document !== 'undefined' && document.addEventListener && typeof window !== 'undefined') {
  const start = () => {
    voiceLoad();
    // Sending a message stops a reply being read, and is a tap the voice
    // can use to be allowed to speak the next reply.
    const send = document.getElementById('send-btn');
    if (send && send.addEventListener) send.addEventListener('click', () => { voiceStop(); if (voiceAuto) voiceUnlock(); });
    const input = document.getElementById('msg-input');
    if (input && input.addEventListener) input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { voiceStop(); if (voiceAuto) voiceUnlock(); }
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
  window.addEventListener('focus', () => { voiceLoad(); });
}
