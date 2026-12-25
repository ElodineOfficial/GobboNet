/* @gobbonet-split js/32-pictures.js
   Hand-written module -- NOT produced by refactor-split.py.
   ComfyUI pictures in the chat (1.8.4, steps 2 and 3).
   Load order is a contract -- see REFACTOR-PLAN.md before reordering.
   @end-split-header */

/* ================================================================
   PICTURES IN THE CHAT (1.8.4, step 2)

   comfyMakePicture() makes one picture of the chat as it stands and keeps
   it in the chat, under the newest message:

   1. Unless it is given a prompt, it asks this PC's model to describe the
      moment as a picture (pictureBuildPromptMessages), the way the 💡
      ideas are asked for (js/30-inspire.js): a short prompt of its own,
      never through buildContextMessages(). CONFIG > Advanced > ComfyUI
      says what it is written from (1.8.5): the character, the persona and
      the message, or only the message.
   2. It asks GobboNet for the picture (POST /comfy/picture). GobboNet,
      not this page, talks to ComfyUI: started first if it is GobboNet's
      own, waited for, and the picture fetched (internal/comfy/picture.go).
      So a phone works the same as the PC.
   3. It keeps the picture IN THE CHAT, as an attachment of kind "picture"
      on that message: a WebP (or JPEG) data URL made in this browser, with
      the prompt, seed and model it was made with. It is saved, synced and
      exported with the conversation like the rest of it, and never sent
      to the model (attachments are display only).
   4. It tells GobboNet it has the picture (DELETE), which lets it go.

   While a picture is being made, a placeholder with a STOP button stands
   where it will go. That is only on screen (_picturePending): a reload
   forgets it, and GobboNet forgets the picture half an hour later.

   Three ways ask for one (step 3), all calling comfyMakePicture():
   - 🎨 Make a picture in the input bar's menu (#picture-btn), shown while ComfyUI is
     switched on in CONFIG > Advanced;
   - a message that starts with ImageGen (sendMessage asks
     pictureTrigger first): "ImageGen" alone draws the moment, and
     "ImageGen <words>" tells the model what the picture should show;
   - window.GobboNetImageGen.run(), the name the community's ImageGen
     Button mod calls. With that mod on, its button is the one shown and
     GobboNet's own 🎨 steps aside, so there is one button, not two. The
     older "Comfy UI Image Gen" mod, if a user still has it, loads after
     this file and puts its own GobboNetImageGen in place: it then works
     as it always did.

   Loaded after js/31-comfyui.js; nothing calls it before the page is in
   use, and its callers check `typeof` first.
================================================================ */

const PICTURE_URL = (typeof IS_SERVED !== 'undefined' && IS_SERVED) ? window.location.origin + '/comfy/picture' : '';
const PICTURE_POLL_MS = 1000;
const PICTURE_MAX_SIDE = 2048;          // larger pictures are scaled down for the chat
const PICTURE_QUALITY = 0.9;
const PICTURE_PROMPT_TOKENS = 300;
const PICTURE_PROMPT_TIMEOUT_MS = 120000;
const PICTURE_PROMPT_CHARS = 1000;      // the prompt the model writes, at most
const PICTURE_RECENT_MSGS = 6;
const PICTURE_MSG_CHARS = 900;
const PICTURE_ONE_MSG_CHARS = 2400;     // the one message a 🎨 Picture action draws

// The pictures being made, by message: job id -> { msg, threadId, state,
// detail, ahead, started, stop }. On screen only.
const _picturePending = new Map();

/* ── The prompt ─────────────────────────────────────────────────── */

function _pictureClip(text, max, fromEnd) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  return fromEnd ? '… ' + s.slice(s.length - max) : s.slice(0, max) + ' …';
}

/**
 * The request that asks the model for a picture's prompt. Pure apart from
 * reading `state` through the resolvers, so tests can call it.
 *
 * `only` (1.8.5) is one message to draw, from the 🎨 Picture action under
 * it, the user's own messages as much as the character's. The picture is
 * then of that message and the character card alone: the rest of the story
 * stays out, so it shows what that message says.
 * Returns { messages, charName, userName }.
 */
function pictureBuildPromptMessages(thread, focus, only, from) {
  // CONFIG > Advanced > ComfyUI says what the prompt is written from
  // (comfyui_prompt_from, 1.8.5): 'card' (the character, the persona and
  // the message, as before) or 'message' (only the message).
  if (from !== 'card' && from !== 'message') from = pictureWritesFrom();
  const msgOnly = from === 'message';
  const cast = (typeof makeCastResolver === 'function') ? makeCastResolver(thread) : null;
  let persona = (typeof getActivePersona === 'function') ? getActivePersona() : null;
  let card = (typeof replyCardForThread === 'function') ? replyCardForThread(thread)
           : ((typeof getActiveCard === 'function') ? getActiveCard() : null);
  let charName = (typeof _inspireCharName === 'function') ? _inspireCharName(thread) : ((card && card.name) || 'Assistant');
  // The card and persona of that one message: in a group chat the one who
  // wrote it (an AI message's own character, a user message's own persona).
  if (only && cast) {
    if (only.role === 'assistant' && cast.cardFor(only)) { card = cast.cardFor(only); charName = card.name || charName; }
    if (only.role === 'user' && cast.personaFor(only)) persona = cast.personaFor(only);
  }
  const userName = (persona && persona.name) || 'Anonymous';
  const tr = (s) => (typeof translateTemplates === 'function') ? translateTemplates(String(s || ''), charName, userName) : String(s || '');
  const nameOf = (m) => m.role === 'user'
    ? ((cast && cast.personaFor(m) && cast.personaFor(m).name) || userName)
    : ((cast && cast.cardFor(m) && cast.cardFor(m).name) || charName);

  const live = (thread && Array.isArray(thread.messages) ? thread.messages : [])
    .filter(m => m && !m.archived && (m.role === 'user' || m.role === 'assistant') && String(m.content || '').trim());
  const want = _pictureClip(String(focus || '').trim(), 400);
  // Only the message: the one picked, else the words after ImageGen, else
  // the newest message. Nothing from the cards.
  const draw = msgOnly ? (only || (want ? null : live[live.length - 1] || null)) : only;

  const lines = [];
  for (let i = live.length - 1; !msgOnly && i >= 0 && lines.length < PICTURE_RECENT_MSGS; i--) {
    const m = live[i];
    lines.unshift(nameOf(m) + ': ' + _pictureClip(m.content, PICTURE_MSG_CHARS, true));
  }

  const sys = msgOnly ? [
    'You write the prompt for an image generator (Stable Diffusion) that draws one picture of what a single message describes.',
    'Describe only what can be seen: the people and things the message mentions, what is happening, the place, the light, and the mood.',
    'The image generator does not know anyone by name, so describe people by what the message says about them instead of naming them.',
    'Draw what the message says, and add no people or details it does not mention.',
    'Write in English, as one line of short descriptive phrases separated by commas, at most 60 words.',
    'Write only the prompt: no title, no explanation, no quotes, and no words to appear in the picture.'
  ].join('\n') : [
    only
      ? 'You write the prompt for an image generator (Stable Diffusion) that draws one picture of what a single message describes.'
      : 'You write the prompt for an image generator (Stable Diffusion) that draws one picture of the story at this moment.',
    'Describe only what can be seen: who is in the picture and what they look like, what they are doing, the place, the light, and the mood.',
    'The image generator does not know anyone by name, so describe each person\'s looks (body, hair, clothes) instead of naming them.',
    only
      ? 'Draw what that message says is happening, with the people looking as their descriptions say.'
      : 'Follow the last message: draw what is happening now, unless the user asks for something else to be shown.',
    'Write in English, as one line of short descriptive phrases separated by commas, at most 60 words.',
    'Write only the prompt: no title, no explanation, no quotes, and no words to appear in the picture.'
  ].join('\n');

  const parts = [];
  if (!msgOnly) {
    // With one message to draw there is room for more of the card, which is
    // what the picture is drawn from besides the message.
    const about = card && card.personality ? _pictureClip(tr(card.personality), only ? 2000 : 1200) : '';
    if (about) parts.push('About ' + charName + ':\n' + about);
    const pdesc = persona && persona.description ? _pictureClip(tr(persona.description), 600) : '';
    if (pdesc) parts.push('About ' + userName + ':\n' + pdesc);
  }
  if (draw) {
    parts.push('The message to draw, written by ' + (only ? (draw.role === 'user' ? userName : charName) : nameOf(draw)) + ':\n'
      + _pictureClip(tr(draw.content), PICTURE_ONE_MSG_CHARS, false));
  } else if (msgOnly) {
    if (!want) parts.push('Nothing has been written yet. Draw a calm, simple scene.');
  } else {
    parts.push(lines.length
      ? 'The story so far (newest last):\n' + lines.join('\n\n')
      : 'The story has not started yet. Draw ' + charName + '.');
  }
  if (want) parts.push(userName + ' asks for a picture of: ' + want);
  parts.push('Now write the picture\'s prompt.');
  return {
    messages: [{ role: 'system', content: sys }, { role: 'user', content: parts.join('\n\n') }],
    charName, userName, from
  };
}

/** What CONFIG says a picture's prompt is written from: 'card' or
 *  'message'. 'card' until /comfy/status has said otherwise. */
function pictureWritesFrom() {
  return (typeof _pictureComfy !== 'undefined' && _pictureComfy && _pictureComfy.prompt_from === 'message') ? 'message' : 'card';
}

/** The model's answer as one prompt line. Pure; tests call it. */
function pictureCleanPrompt(text) {
  let s = String(text || '').replace(/\r/g, '');
  s = s.replace(/```[a-z]*\n?/gi, '').replace(/```/g, '');
  let lines = s.split('\n').map(l => l.trim()).filter(Boolean);
  lines = lines.filter(l => !/^(?:here(?:'s| is) (?:the|a|your) (?:image )?prompt|sure[,!.]|okay[,!.])/i.test(l));
  s = lines.map(l => l.replace(/^(?:\*\*)?(?:image )?prompt(?:\*\*)?\s*:\s*/i, '').replace(/^[-*•]\s+/, ''))
           .join(', ');
  s = s.replace(/^["“'](.*)["”']$/, '$1').replace(/\*\*/g, '');
  s = s.replace(/\s*,\s*(,\s*)+/g, ', ').replace(/\s+/g, ' ').replace(/^[,\s]+|[,\s]+$/g, '');
  if (s.length > PICTURE_PROMPT_CHARS) {
    const cut = s.slice(0, PICTURE_PROMPT_CHARS);
    const c = cut.lastIndexOf(',');
    s = c > PICTURE_PROMPT_CHARS / 2 ? cut.slice(0, c) : cut;
  }
  return s.trim();
}

/** Ask this PC's model for the picture's prompt. */
async function pictureAskModelForPrompt(thread, signal, focus, only) {
  const built = pictureBuildPromptMessages(thread, focus, only);
  const body = {
    model: getRequestModelName(),
    messages: built.messages,
    stream: true,
    max_tokens: PICTURE_PROMPT_TOKENS,
    temperature: 0.7
  };
  // A short prompt needs no reasoning step (as the 💡 ideas ask). Left out
  // for a remote server, which may refuse a field it does not know.
  if (!(typeof _remoteMode !== 'undefined' && _remoteMode)) body.chat_template_kwargs = { enable_thinking: false };
  const resp = await privacyFetch(LLAMA_URL + '/v1/chat/completions', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    signal, body: JSON.stringify(body)
  });
  if (!resp.ok) throw new Error('the model answered HTTP ' + resp.status);
  const tmp = { role: 'assistant', content: '', reasoning: '' };
  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split('\n');
    buf = lines.pop() || '';
    for (const line of lines) {
      const tok = extractTokenFromLine(line);
      if (tok) processStreamDelta(tmp, tok.text, tok.field);
    }
  }
  finalizeStreamMessage(tmp);
  return pictureCleanPrompt(tmp.content);
}

/* ── Keeping the picture in the chat ────────────────────────────── */

/** The picture as a data URL small enough to keep in the chat: WebP where
 *  this browser writes it, else JPEG, else the picture as it came. */
async function pictureForChat(blob) {
  const asIs = () => new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve({ dataUrl: String(fr.result), width: 0, height: 0 });
    fr.onerror = () => reject(new Error('could not read the picture'));
    fr.readAsDataURL(blob);
  });
  let bmp = null;
  try {
    if (typeof createImageBitmap === 'function') bmp = await createImageBitmap(blob);
  } catch (e) { bmp = null; }
  if (!bmp || typeof document === 'undefined') return asIs();
  const scale = Math.min(1, PICTURE_MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale)), h = Math.max(1, Math.round(bmp.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const g = canvas.getContext('2d');
  g.drawImage(bmp, 0, 0, w, h);
  if (bmp.close) bmp.close();
  let url = canvas.toDataURL('image/webp', PICTURE_QUALITY);
  if (!/^data:image\/webp/.test(url)) url = canvas.toDataURL('image/jpeg', PICTURE_QUALITY);
  // Never bigger than what came, when it was not scaled down.
  if (scale === 1 && blob.size && url.length * 0.75 > blob.size) {
    const orig = await asIs();
    return { dataUrl: orig.dataUrl, width: w, height: h };
  }
  return { dataUrl: url, width: w, height: h };
}

/** The message a picture goes under: the newest one in the chat. */
function pictureTargetMessage(thread) {
  const msgs = thread && Array.isArray(thread.messages) ? thread.messages : [];
  for (let i = msgs.length - 1; i >= 0; i--) {
    const m = msgs[i];
    if (m && !m.archived && (m.role === 'user' || m.role === 'assistant')) return m;
  }
  return null;
}

function _pictureToast(msg, kind, threadId) {
  if (typeof showModelSwitchToast !== 'function') return;
  const opts = threadId && typeof state !== 'undefined' && threadId !== state.activeThreadId ? { threadId } : undefined;
  showModelSwitchToast(msg, kind, kind === 'err' ? 10000 : 8000, opts);
}

function _pictureRefresh(threadId) {
  if (typeof state === 'undefined' || state.activeThreadId !== threadId) return;
  if (typeof renderMessages === 'function') renderMessages();
}

/** Update the placeholder's words without drawing the chat again. */
function _pictureShowPending(id) {
  const p = _picturePending.get(id);
  if (!p || typeof document === 'undefined') return;
  const el = document.querySelector('[data-picture-pending="' + id + '"] .msg-picture-wait-text');
  if (el) el.textContent = picturePendingText(p);
}

function picturePendingText(p) {
  const secs = Math.max(0, Math.round((Date.now() - p.started) / 1000));
  const t = secs >= 60 ? Math.floor(secs / 60) + ' min ' + (secs % 60) + ' s' : secs + ' s';
  // comfyui_pause_chat: the chat model is unloaded until the picture is
  // done, so a message sent now waits for it.
  const paused = p.chatPaused ? ' · chat model paused' : '';
  return (p.detail || 'Making a picture…') + ' (' + t + ')' + paused;
}

/**
 * Make one picture and keep it in the chat. opts:
 *   prompt   what the picture shows; without it the model writes it
 *   focus    what the picture should show, in the user's words, for the
 *            model to describe (ImageGen <words>); left out, it draws
 *            the moment
 *   negative what it should not show (the workflow's own otherwise)
 *   thread   the chat (the one on screen otherwise)
 *   message  the message it goes under (the newest otherwise)
 *   basis    'message': draw that message and its character card, not
 *            the story so far (1.8.5, the 🎨 Picture action)
 * Resolves to the picture's attachment, or null when it was not made (the
 * reason is shown).
 */
async function comfyMakePicture(opts) {
  opts = opts || {};
  const thread = opts.thread || ((typeof getActiveThread === 'function') ? getActiveThread() : null);
  if (!thread) { _pictureToast('Open a chat first, then ask for a picture.', 'warn'); return null; }
  if (!PICTURE_URL) { _pictureToast('Pictures need GobboNet\'s own page.', 'err'); return null; }
  if (typeof isGenerating !== 'undefined' && isGenerating && thread.id === state.activeThreadId) {
    _pictureToast('A reply is being written. Ask for a picture when it finishes.', 'info');
    return null;
  }
  const msg = opts.message || pictureTargetMessage(thread);
  if (!msg) { _pictureToast('This chat has no messages yet. Say something first, then ask for a picture.', 'info'); return null; }
  const only = opts.basis === 'message' ? msg : null;
  if (only && !String(only.content || '').trim() && !String(opts.prompt || '').trim()) {
    _pictureToast('That message has no words to draw from.', 'info');
    return null;
  }

  const key = 'local-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const ctl = new AbortController();
  const p = { msg, threadId: thread.id, state: 'prompt', detail: 'Writing the picture\'s description…', started: Date.now(), ctl, jobId: '' };
  _picturePending.set(key, p);
  _pictureBusy();
  _pictureRefresh(thread.id);
  const tick = setInterval(() => _pictureShowPending(key), 1000);
  const done = () => { clearInterval(tick); _picturePending.delete(key); _pictureBusy(); _pictureRefresh(thread.id); };

  try {
    let prompt = String(opts.prompt || '').trim();
    if (!prompt) {
      const timer = setTimeout(() => ctl.abort(), PICTURE_PROMPT_TIMEOUT_MS);
      try { prompt = await pictureAskModelForPrompt(thread, ctl.signal, opts.focus, only); }
      finally { clearTimeout(timer); }
      if (!prompt) throw new Error('The model did not describe a picture. Try again.');
    }
    p.state = 'starting';
    p.detail = 'Asking ComfyUI…';
    _pictureShowPending(key);

    const resp = await fetch(PICTURE_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
      body: JSON.stringify({ prompt, negative: String(opts.negative || '').trim() })
    });
    let job = {};
    try { job = await resp.json(); } catch (e) {}
    if (!resp.ok) throw new Error(job.error || ('GobboNet answered HTTP ' + resp.status));
    p.jobId = job.id;
    p.detail = job.detail || p.detail;
    p.chatPaused = !!job.chat_paused;
    _pictureShowPending(key);

    while (job.state !== 'done') {
      if (job.state === 'error') throw new Error(job.error || 'ComfyUI could not make the picture.');
      if (job.state === 'cancelled') throw new DOMException('stopped', 'AbortError');
      await new Promise(r => setTimeout(r, PICTURE_POLL_MS));
      if (ctl.signal.aborted) throw new DOMException('stopped', 'AbortError');
      const r = await fetch(PICTURE_URL + '?id=' + encodeURIComponent(p.jobId), { cache: 'no-store', signal: ctl.signal });
      try { job = await r.json(); } catch (e) { job = {}; }
      if (!r.ok) throw new Error(job.error || ('GobboNet answered HTTP ' + r.status));
      p.detail = job.detail || p.detail;
      p.chatPaused = !!job.chat_paused;
      _pictureShowPending(key);
    }

    p.detail = 'Keeping the picture in the chat…';
    _pictureShowPending(key);
    const img = await fetch(PICTURE_URL + '/image?id=' + encodeURIComponent(p.jobId), { cache: 'no-store', signal: ctl.signal });
    if (!img.ok) throw new Error('GobboNet would not hand the picture over (HTTP ' + img.status + ').');
    const kept = await pictureForChat(await img.blob());
    if (!safeImageUrl(kept.dataUrl)) throw new Error('The picture is not one GobboNet can show.');

    const att = {
      kind: 'picture',
      name: 'picture-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + (/^data:image\/webp/.test(kept.dataUrl) ? '.webp' : /^data:image\/jpeg/.test(kept.dataUrl) ? '.jpg' : '.png'),
      dataUrl: kept.dataUrl,
      width: kept.width || job.width || 0,
      height: kept.height || job.height || 0,
      prompt,
      seed: job.seed || 0,
      checkpoint: job.checkpoint || '',
      workflow: job.workflow || '',
      made: new Date().toISOString(),
      seconds: Math.round(job.seconds || (Date.now() - p.started) / 1000)
    };
    if (opts.negative) att.negative = String(opts.negative).trim();
    if (only) att.basis = 'message';
    const live = (state.threads || []).find(t => t && t.id === thread.id);
    if (live && live.messages.includes(msg)) {
      if (!Array.isArray(msg.attachments)) msg.attachments = [];
      msg.attachments.push(att);
      if (typeof saveState === 'function') saveState();
      if (live.id !== state.activeThreadId) _pictureToast('Your picture is ready in "' + (live.name || 'thread').slice(0, 32) + '" — click to open', 'ok', live.id);
    } else {
      _pictureToast('The picture was made, but its chat or message is gone, so it was not kept.', 'warn');
    }
    fetch(PICTURE_URL + '?id=' + encodeURIComponent(p.jobId), { method: 'DELETE' }).catch(() => {});
    return att;
  } catch (e) {
    const stopped = ctl.signal.aborted || (e && e.name === 'AbortError');
    if (p.jobId) fetch(PICTURE_URL + '?id=' + encodeURIComponent(p.jobId), { method: 'DELETE' }).catch(() => {});
    if (!stopped) {
      console.warn('[pictures]', e);
      _pictureToast('No picture: ' + ((e && e.message) || 'something went wrong') , 'err', thread.id);
    }
    return null;
  } finally {
    done();
  }
}

/** Stop a picture being made (its STOP button). */
function pictureStop(key) {
  const p = _picturePending.get(key);
  if (!p) return;
  p.detail = 'Stopping…';
  _pictureShowPending(key);
  p.ctl.abort();
}

/* ── Drawing ────────────────────────────────────────────────────── */

/** The pictures under message `m` (its index is `i`), and the placeholders
 *  of those being made for it. Called by renderMessages (js/13-dashboard.js). */
function picturesHtmlFor(m, i) {
  let html = '';
  const atts = Array.isArray(m && m.attachments) ? m.attachments : [];
  atts.forEach((a, j) => {
    if (!a || a.kind !== 'picture') return;
    const src = safeImageUrl(a.dataUrl);
    if (!src) return;
    const alt = a.prompt ? 'Picture: ' + _pictureClip(a.prompt, 200) : 'Picture';
    const size = a.width && a.height ? ' width="' + (a.width | 0) + '" height="' + (a.height | 0) + '"' : '';
    const facts = [];
    if (a.checkpoint) facts.push(a.checkpoint);
    if (a.seed) facts.push('seed ' + a.seed);
    if (a.seconds) facts.push(a.seconds + ' s');
    html += '<figure class="msg-picture" data-msg="' + i + '" data-pic="' + j + '">'
      + '<img class="msg-picture-img" src="' + escapeHtml(src) + '" alt="' + escapeHtml(alt) + '"' + size + ' loading="lazy" data-picture-act="open" title="Open full size">'
      + '<figcaption class="msg-picture-cap">'
      + (a.prompt ? '<details><summary>Prompt</summary><div class="msg-picture-prompt">' + escapeHtml(a.prompt) + '</div>'
          + (facts.length ? '<div class="msg-picture-facts">' + escapeHtml(facts.join(' · ')) + '</div>' : '') + '</details>' : '')
      + '<span class="msg-picture-btns">'
      + '<button type="button" class="btn btn-sm" data-picture-act="save" title="Save the picture as a file">SAVE</button>'
      + '<button type="button" class="btn btn-sm" data-picture-act="remove" title="Take the picture out of the chat">REMOVE</button>'
      + '</span></figcaption></figure>';
  });
  for (const [key, p] of _picturePending) {
    if (p.msg !== m) continue;
    html += '<div class="msg-picture msg-picture-wait" data-picture-pending="' + escapeHtml(key) + '" role="status">'
      + '<span class="msg-picture-spin" aria-hidden="true"></span>'
      + '<span class="msg-picture-wait-text">' + escapeHtml(picturePendingText(p)) + '</span>'
      + '<button type="button" class="btn btn-sm" data-picture-act="stop">STOP</button></div>';
  }
  return html;
}

function _pictureAt(el) {
  const fig = el && el.closest && el.closest('.msg-picture[data-msg]');
  if (!fig) return null;
  const thread = getActiveThread();
  const m = thread && thread.messages[Number(fig.getAttribute('data-msg'))];
  const j = Number(fig.getAttribute('data-pic'));
  const a = m && Array.isArray(m.attachments) ? m.attachments[j] : null;
  return a && a.kind === 'picture' ? { thread, m, j, a } : null;
}

function _pictureBlob(dataUrl) {
  const [head, b64] = String(dataUrl).split(',');
  const mime = (head.match(/^data:([^;]+)/) || [])[1] || 'image/png';
  const bin = atob(b64 || '');
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

function pictureOpen(a) {
  if (!safeImageUrl(a.dataUrl)) return;
  const url = URL.createObjectURL(_pictureBlob(a.dataUrl));
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function pictureSave(a) {
  if (!safeImageUrl(a.dataUrl)) return;
  const url = URL.createObjectURL(_pictureBlob(a.dataUrl));
  const link = document.createElement('a');
  link.href = url;
  link.download = a.name || 'picture.webp';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function pictureRemove(at) {
  if (!confirm('Take this picture out of the chat? It cannot be brought back.')) return;
  at.m.attachments.splice(at.j, 1);
  if (!at.m.attachments.length) delete at.m.attachments;
  if (typeof saveState === 'function') saveState();
  renderMessages();
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', (e) => {
    const b = e.target && e.target.closest && e.target.closest('[data-picture-act]');
    if (!b) return;
    const act = b.getAttribute('data-picture-act');
    if (act === 'stop') {
      const w = b.closest('[data-picture-pending]');
      if (w) pictureStop(w.getAttribute('data-picture-pending'));
      return;
    }
    const at = _pictureAt(b);
    if (!at) return;
    e.preventDefault();
    if (act === 'open') pictureOpen(at.a);
    else if (act === 'save') pictureSave(at.a);
    else if (act === 'remove') pictureRemove(at);
  });
}

/* ── Asking for a picture (step 3) ─────────────────────────────── */

/* ComfyUI's state as /comfy/status last gave it: null until read. */
let _pictureComfy = null;
const PICTURE_TRIGGER = 'ImageGen';

/** A message that asks for a picture: "ImageGen", or "ImageGen <words>"
 *  (also "ImageGen: <words>"). Returns { focus } or null. Pure; tests
 *  call it. */
function pictureTrigger(text) {
  const m = /^\s*imagegen(?![\p{L}\p{N}_])[\s:,.\-–—]*([\s\S]*)$/iu.exec(String(text || ''));
  return m ? { focus: m[1].trim() } : null;
}

/** sendMessage's question: is this message a request for a picture? If it
 *  is, the picture is asked for and true is returned, so nothing is sent
 *  to the model. While ComfyUI is known to be off, the message stays in
 *  the box and a note says where to switch it on. */
function pictureFromMessage(text, input) {
  const t = pictureTrigger(text);
  if (!t) return false;
  if (_pictureComfy && !_pictureComfy.enabled) {
    _pictureToast('Pictures need ComfyUI: switch it on in CONFIG > Advanced > ComfyUI.', 'info');
    return true;
  }
  if (input) { input.value = ''; input.style.height = 'auto'; }
  comfyMakePicture({ focus: t.focus });
  return true;
}

/** Can a picture be asked for now? ComfyUI switched on, on GobboNet's own
 *  page. renderMessages shows the 🎨 Picture action only then. */
function pictureCanMake() {
  return !!(PICTURE_URL && _pictureComfy && _pictureComfy.enabled);
}

/** The 🎨 Picture action under message `i` of the chat on screen (1.8.5):
 *  a picture of that message and its character card, kept under it. The
 *  user's own messages have it as much as the character's. */
function pictureOfMessage(i) {
  if (_pictureComfy && !_pictureComfy.enabled) {
    _pictureToast('Pictures need ComfyUI: switch it on in CONFIG > Advanced > ComfyUI.', 'info');
    return null;
  }
  const thread = (typeof getActiveThread === 'function') ? getActiveThread() : null;
  const m = thread && Array.isArray(thread.messages) ? thread.messages[i] : null;
  if (!m || m.archived || (m.role !== 'user' && m.role !== 'assistant')) return null;
  return comfyMakePicture({ thread, message: m, basis: 'message' });
}

/** The 🎨 button. */
function pictureButtonClick() {
  if (_pictureComfy && !_pictureComfy.enabled) {
    _pictureToast('Pictures need ComfyUI: switch it on in CONFIG > Advanced > ComfyUI.', 'info');
    return;
  }
  comfyMakePicture();
}

/* The busy flag the ImageGen Button mod reads, and the 🎨 button's look,
   while a picture is being made. */
function _pictureBusy() {
  const busy = _picturePending.size > 0;
  try { if (_pictureApiIsOurs()) window.__GobboNetImageGenBusy = busy; } catch (e) {}
  const btn = (typeof document !== 'undefined') ? document.getElementById('picture-btn') : null;
  if (btn) {
    btn.classList.toggle('busy', busy);
    btn.setAttribute('aria-busy', busy ? 'true' : 'false');
  }
  if (typeof inputMenuSync === 'function') inputMenuSync();
}

/** Show the 🎨 button while ComfyUI is switched on. `status` is what
 *  /comfy/status answered (js/31-comfyui.js passes it on too). */
function pictureShowButton(status) {
  if (status && typeof status === 'object') _pictureComfy = status;
  const btn = (typeof document !== 'undefined') ? document.getElementById('picture-btn') : null;
  if (!btn) return;
  const on = pictureCanMake();
  const was = btn.style.display !== 'none';
  btn.style.display = on ? '' : 'none';
  // The 🎨 Picture action under each message comes and goes with it.
  if (on !== was && typeof renderMessages === 'function' && typeof getActiveThread === 'function' && getActiveThread()) renderMessages();
}

/** Read ComfyUI's state for the button. Quiet: no answer leaves it hidden. */
async function pictureLoadButton() {
  if (!PICTURE_URL) { pictureShowButton(null); return; }
  try {
    const resp = await fetch(window.location.origin + '/comfy/status', { cache: 'no-store' });
    if (resp.ok) pictureShowButton(await resp.json());
  } catch (e) { /* stays as it was */ }
}

/* window.GobboNetImageGen: the name mods call. run() makes a picture of
   the chat on screen and resolves to true when it was kept. */
const _pictureApi = {
  native: true,
  version: 'gobbonet-1.8.5',
  config: { trigger: PICTURE_TRIGGER },
  run: (opts) => comfyMakePicture(opts && typeof opts === 'object' ? opts : undefined).then(a => !!a),
  makePicture: comfyMakePicture
};
function _pictureApiIsOurs() {
  return typeof window !== 'undefined' && window.GobboNetImageGen === _pictureApi;
}
if (typeof window !== 'undefined' && !window.GobboNetImageGen) {
  try { window.GobboNetImageGen = _pictureApi; } catch (e) {}
}

if (typeof document !== 'undefined' && document.addEventListener && typeof window !== 'undefined') {
  const start = () => { pictureLoadButton(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
  // A setting changed on another device or in config.toml shows on return.
  window.addEventListener('focus', () => { pictureLoadButton(); });
}
