/* ================================================================
   CHAT INSPIRATION (issue #80)

   The 💡 item in the input bar's menu (js/33-input-menu.js) asks the loaded model for three
   short ideas for what you could say or do next, written as your persona,
   from the persona and the conversation so far. Picking one puts it in the
   message box to edit; nothing is sent until you press Send.

   - It asks this PC's own engine (LLAMA_URL), like every reply does. No web
     search, nothing stored: the ideas live in the tray until it closes.
   - It reads the chat as it stands and changes nothing in it. It does NOT go
     through buildContextMessages(), which can start a lore pass and archive
     messages; it builds its own short prompt (inspireBuildMessages).
   - It never runs beside a reply. The button is refused while one is being
     written, and sendMessage() closes the tray and cancels an unfinished
     request (inspireClose), so the engine is never asked twice at once.
   - The tray closes when the chat on screen changes (inspireSync, called
     from updateInputState), so ideas for one chat never land in another.

   Loaded after js/29-groups.js; nothing calls it before the page is in use,
   and its callers check `typeof` first.
================================================================ */

const INSPIRE_COUNT = 3;
const INSPIRE_MAX_TOKENS = 400;
const INSPIRE_TIMEOUT_MS = 90000;
const INSPIRE_RECENT_MSGS = 12;
const INSPIRE_MSG_CHARS = 1200;      // one message, keeping its end
const INSPIRE_IDEA_CHARS = 400;      // one idea, at most

let _inspireAbort = null;
let _inspireThreadId = null;
let _inspireIdeas = [];

/** Keep the END of a long message: it ends on what was just said. */
function _inspireClipTail(text, max) {
  const s = String(text || '').trim();
  if (s.length <= max) return s;
  const cut = s.slice(s.length - max);
  const sp = cut.indexOf(' ');
  return '[...] ' + (sp > 0 && sp < 40 ? cut.slice(sp + 1) : cut);
}

function _inspireClipHead(text, max) {
  const s = String(text || '').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return (sp > max - 40 ? cut.slice(0, sp) : cut) + ' [...]';
}

/** Who {{char}} is in this chat: the group's members, or its one character. */
function _inspireCharName(thread) {
  try {
    const g = (typeof threadGroup === 'function') ? threadGroup(thread) : null;
    if (g && typeof groupActiveMembers === 'function') {
      const names = groupActiveMembers(g).map(p => (p.card && p.card.name) || 'Unnamed');
      if (names.length) return names.join(', ');
    }
  } catch (e) {}
  const card = (typeof replyCardForThread === 'function') ? replyCardForThread(thread) : getActiveCard();
  return (card && card.name) || 'Assistant';
}

/**
 * The request's messages. Pure apart from reading `state` through the
 * resolvers, so tests can call it.
 *   budgetChars: how much of the conversation may go in (the newest part).
 * Returns { messages, userName, charName }.
 */
function inspireBuildMessages(thread, budgetChars) {
  const persona = getActivePersona();
  const userName = (persona && persona.name) || 'Anonymous';
  const charName = _inspireCharName(thread);
  const tr = (s) => (typeof translateTemplates === 'function') ? translateTemplates(String(s || ''), charName, userName) : String(s || '');

  const cast = (typeof makeCastResolver === 'function') ? makeCastResolver(thread) : null;
  const live = (thread && Array.isArray(thread.messages) ? thread.messages : [])
    .filter(m => m && !m.archived && (m.role === 'user' || m.role === 'assistant') && String(m.content || '').trim());
  let budget = Math.max(800, budgetChars | 0);
  const lines = [];
  for (let i = live.length - 1; i >= 0 && lines.length < INSPIRE_RECENT_MSGS; i--) {
    const m = live[i];
    const who = m.role === 'user'
      ? ((cast && cast.personaFor(m) && cast.personaFor(m).name) || userName)
      : ((cast && cast.cardFor(m) && cast.cardFor(m).name) || charName);
    const line = who + ': ' + _inspireClipTail(m.content, INSPIRE_MSG_CHARS);
    if (lines.length && line.length > budget) break;
    lines.unshift(line);
    budget -= line.length;
  }

  const sys = [
    'You suggest what ' + userName + ' could write next in a conversation with ' + charName + '.',
    'Write exactly ' + INSPIRE_COUNT + ' options for ' + userName + "'s next message, written as " + userName + ', in the first person.',
    'Make them clearly different from each other. Each can be something ' + userName + ' says, something ' + userName + ' does, or both, in the same style ' + userName + ' has been writing in.',
    'Keep each one short: one or two sentences.',
    'Put each option on its own line, numbered 1. 2. 3. Write nothing else: no titles, no explanations, no reply from ' + charName + '.'
  ].join('\n');

  const parts = [];
  const pdesc = persona && persona.description ? _inspireClipHead(tr(persona.description), 800) : '';
  if (pdesc) parts.push('About ' + userName + ':\n' + pdesc);
  const lore = thread && thread.lore ? _inspireClipTail(thread.lore, 800) : '';
  if (lore) parts.push('The story so far:\n' + lore);
  parts.push(lines.length
    ? 'The conversation so far (newest last):\n' + lines.join('\n\n')
    : 'The conversation has not started yet. Suggest ways ' + userName + ' could open it.');
  parts.push('Now write the ' + INSPIRE_COUNT + ' numbered options for ' + userName + "'s next message.");

  return {
    messages: [{ role: 'system', content: sys }, { role: 'user', content: parts.join('\n\n') }],
    userName, charName
  };
}

/** The model's answer as up to INSPIRE_COUNT ideas. Pure; tests call it. */
function inspireParseIdeas(text, userName) {
  const raw = String(text || '').replace(/\r/g, '').split('\n').map(l => l.trim()).filter(Boolean);
  const listed = /^(?:\d{1,2}\s*[.):]|[-*•]\s)\s*/;
  let lines = raw.filter(l => listed.test(l));
  if (!lines.length) lines = raw;
  const name = String(userName || '').trim();
  const out = [];
  for (let l of lines) {
    l = l.replace(listed, '')
         .replace(/^(?:option|idea)\s*\d*\s*[:.)-]\s*/i, '')
         .replace(/^\*\*(?:option|idea)?\s*\d*\s*[:.)]?\s*\*\*\s*/i, '');
    if (name) {
      const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      l = l.replace(new RegExp('^\\**' + esc + '\\**\\s*:\\s*', 'i'), '');
    }
    // Quotes around the whole line are wrapping, not speech the user wrote.
    const m = l.match(/^["“](.*)["”]$/);
    if (m && !/["“”]/.test(m[1])) l = m[1];
    l = l.trim();
    if (!l || /^(?:here are|sure[,!]|options?:?$)/i.test(l)) continue;
    if (l.length > INSPIRE_IDEA_CHARS) l = _inspireClipHead(l, INSPIRE_IDEA_CHARS);
    if (!out.some(o => o.toLowerCase() === l.toLowerCase())) out.push(l);
    if (out.length >= INSPIRE_COUNT) break;
  }
  return out;
}

/* ── The tray ───────────────────────────────────────────────────── */

function _inspireTray() { return document.getElementById('inspire-tray'); }

function _inspireShow(html) {
  const tray = _inspireTray();
  if (!tray) return;
  tray.innerHTML = html;
  tray.style.display = '';
  const btn = document.getElementById('inspire-btn');
  if (btn) btn.setAttribute('aria-expanded', 'true');
  if (typeof inputMenuSync === 'function') inputMenuSync();
}

function inspireClose(refocus) {
  inspireCancel();
  _inspireIdeas = [];
  _inspireThreadId = null;
  const tray = _inspireTray();
  if (tray) { tray.style.display = 'none'; tray.innerHTML = ''; }
  const btn = document.getElementById('inspire-btn');
  if (btn) btn.setAttribute('aria-expanded', 'false');
  if (typeof inputMenuSync === 'function') inputMenuSync();
  if (refocus) { const input = document.getElementById('msg-input'); if (input) input.focus(); }
}

/** Stop an unfinished request (a reply is starting, or the tray closed). */
function inspireCancel() {
  if (_inspireAbort) { try { _inspireAbort.abort(); } catch (e) {} }
  _inspireAbort = null;
}

/** Called from updateInputState(): the tray belongs to one chat, and to the
 *  moment before a reply. A reply starting, or another chat on screen, closes
 *  it (ideas written before the reply would answer the wrong message). */
function inspireSync() {
  const tray = _inspireTray();
  if (!tray || tray.style.display === 'none') return;
  const t = getActiveThread();
  if (!t || t.id !== _inspireThreadId || isGenerating) inspireClose(false);
}

function _inspireHeader(status) {
  return '<div class="inspire-head">'
    + '<span class="inspire-title">Ideas for your next message</span>'
    + '<span class="inspire-status" role="status">' + escapeHtml(status || '') + '</span>'
    + '<button type="button" class="inspire-x" data-inspire="close" aria-label="Close the ideas" title="Close">&times;</button>'
    + '</div>';
}

function _inspireRenderIdeas(note) {
  const items = _inspireIdeas.map((t, i) =>
    '<button type="button" class="inspire-idea" data-inspire="pick" data-i="' + i + '" title="Put this in the message box to edit">'
    + escapeHtml(t) + '</button>').join('');
  _inspireShow(_inspireHeader(note || '')
    + '<div class="inspire-list" role="group" aria-label="Ideas for your next message">' + items + '</div>'
    + '<div class="inspire-foot"><button type="button" class="btn btn-sm" data-inspire="more">MORE IDEAS</button>'
    + '<span class="inspire-note">Picking one puts it in the box to edit. Nothing is sent until you press Send.</span></div>');
}

/** Put idea i in the message box: into an empty box, or after what is there. */
function inspirePick(i) {
  const text = _inspireIdeas[i | 0];
  const input = document.getElementById('msg-input');
  if (!text || !input) return;
  const cur = input.value.replace(/\s+$/, '');
  input.value = cur ? cur + '\n' + text : text;
  input.dispatchEvent(new Event('input', { bubbles: true }));   // grows the box
  inspireClose(false);
  input.focus();
  try { input.setSelectionRange(input.value.length, input.value.length); } catch (e) {}
}

/** The 💡 button: open the tray and ask, or close it. */
function inspireToggle() {
  const tray = _inspireTray();
  if (tray && tray.style.display !== 'none') { inspireClose(true); return; }
  inspireRequest();
}

async function inspireRequest() {
  const thread = getActiveThread();
  if (!thread) return;
  if (isGenerating) {
    if (typeof showModelSwitchToast === 'function') showModelSwitchToast('A reply is being written. Ask for ideas when it finishes.', 'info', 3500);
    return;
  }
  inspireCancel();
  const ctl = new AbortController();
  _inspireAbort = ctl;
  _inspireThreadId = thread.id;
  _inspireIdeas = [];
  _inspireShow(_inspireHeader('Thinking of ideas…') + '<div class="inspire-list inspire-wait" aria-hidden="true">…</div>');
  const timer = setTimeout(() => ctl.abort(), INSPIRE_TIMEOUT_MS);
  try {
    // The prompt fits the engine's window when it says what that is; about
    // three characters a token, leaving room for the system part and answer.
    let ctx = null;
    try { ctx = (typeof getServerContextSize === 'function') ? await getServerContextSize() : null; } catch (e) {}
    const budget = ctx ? Math.min(12000, Math.max(1500, (ctx - INSPIRE_MAX_TOKENS - 600) * 3)) : 6000;
    const built = inspireBuildMessages(thread, budget);
    const body = {
      model: getRequestModelName(),
      messages: built.messages,
      stream: true,
      max_tokens: INSPIRE_MAX_TOKENS,
      temperature: 0.9,
      repeat_penalty: 1.1
    };
    // Short ideas need no reasoning step (as groupDMRequest asks). Left out
    // for a remote server, which may refuse a field it does not know.
    if (!(typeof _remoteMode !== 'undefined' && _remoteMode)) body.chat_template_kwargs = { enable_thinking: false };
    const resp = await privacyFetch(LLAMA_URL + '/v1/chat/completions', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      signal: ctl.signal, body: JSON.stringify(body)
    });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    // The chat's own parser, so thinking ends up in .reasoning, not the ideas.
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
    if (_inspireAbort !== ctl) return;                        // closed or replaced meanwhile
    const now = getActiveThread();
    if (!now || now.id !== thread.id) { inspireClose(false); return; }
    _inspireIdeas = inspireParseIdeas(tmp.content, built.userName);
    if (!_inspireIdeas.length) {
      _inspireShow(_inspireHeader('The model gave no ideas this time.')
        + '<div class="inspire-foot"><button type="button" class="btn btn-sm" data-inspire="more">TRY AGAIN</button></div>');
    } else {
      _inspireRenderIdeas(_inspireIdeas.length < INSPIRE_COUNT ? 'Only ' + _inspireIdeas.length + ' this time.' : '');
      const first = document.querySelector('#inspire-tray .inspire-idea');
      if (first && document.activeElement && /^(inspire-btn|input-menu-btn)$/.test(document.activeElement.id)) first.focus();
    }
  } catch (e) {
    if (_inspireAbort !== ctl) return;                        // cancelled on purpose: say nothing
    const timedOut = ctl.signal.aborted;
    console.warn('[inspire]', e);
    _inspireShow(_inspireHeader(timedOut ? 'The model took too long to answer.' : 'The model could not be reached (' + (e && e.message || 'error') + ').')
      + '<div class="inspire-foot"><button type="button" class="btn btn-sm" data-inspire="more">TRY AGAIN</button></div>');
  } finally {
    clearTimeout(timer);
    if (_inspireAbort === ctl) _inspireAbort = null;
  }
}

/* One listener for the tray's buttons and its Escape key. The ideas are the
   model's text, so they are never put into an inline handler. */
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', (e) => {
    const b = e.target && e.target.closest && e.target.closest('#inspire-tray [data-inspire]');
    if (!b) return;
    const what = b.getAttribute('data-inspire');
    if (what === 'pick') inspirePick(Number(b.getAttribute('data-i')));
    else if (what === 'more') inspireRequest();
    else if (what === 'close') inspireClose(true);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const tray = _inspireTray();
    if (!tray || tray.style.display === 'none') return;
    if (!tray.contains(e.target) && !(e.target && /^(inspire-btn|input-menu-btn)$/.test(e.target.id))) return;
    e.preventDefault();
    inspireClose(true);
  });
}
