/* @gobbonet-split js/31-comfyui.js
   Hand-written module -- NOT produced by refactor-split.py.
   ComfyUI pictures (1.8.4): CONFIG > Advanced > ComfyUI.
   Load order is a contract -- see REFACTOR-PLAN.md before reordering.
   @end-split-header */
/* ================================================================
   COMFYUI

   Pictures from the user's own ComfyUI. The GobboNet server talks to
   ComfyUI (internal/comfy, internal/server/comfy.go); this page only
   talks to the GobboNet server, so a phone works the same as the PC
   and ComfyUI needs no CORS.

   This file is the CONFIG box: switched on or off, the address, the
   workflow (the user's own, exported from ComfyUI in API format, or
   the built-in one and its model), SAVE and TEST. The server decides
   who may change what; the page only reflects it:

     - changing anything needs a browser on this PC (the server says
       so with "editable"); elsewhere the box is read-only and TEST
       tries what is saved;
     - SAVE with ComfyUI switched on runs TEST straight after, so one
       press says whether pictures will work.

   1.8.4 also sets ComfyUI up itself (mode "gobbonet", the default):
   SET UP COMFYUI downloads a pinned ComfyUI, PyTorch for the card and
   a starter model into the data folder (internal/comfy/setup.go), and
   the server starts and stops it (internal/supervisor/comfy.go). The
   box shows the plan and its size first, then the progress, polled
   from /comfy/setup. "I already run ComfyUI myself" (mode "own") is
   the address field of before.

   Everything is built with textContent. A model name, a node title,
   a workflow file's name: none of it is HTML.
================================================================ */

const COMFY_URL = IS_SERVED ? window.location.origin + '/comfy' : '';

// The last status from the server: {enabled, url, checkpoint, usable,
// detail, workflow, editable, env_override}. Read by the chat for 🎨.
let comfyStatus = null;
// The models the last TEST found, for the built-in workflow's choice.
let _comfyCheckpoints = null;

function _comfyEls() {
  const $ = (id) => document.getElementById(id);
  return {
    enabled: $('set-comfy-enabled'), url: $('set-comfy-url'), ckpt: $('set-comfy-checkpoint'),
    ckptRow: $('comfy-ckpt-row'), ckptHint: $('comfy-ckpt-hint'), summary: $('comfy-workflow-summary'),
    upload: $('comfy-wf-upload'), reset: $('comfy-wf-reset'), file: $('comfy-wf-file'),
    test: $('comfy-test'), status: $('comfy-status'), out: $('comfy-test-output'),
    modeG: $('set-comfy-mode-gobbonet'), modeO: $('set-comfy-mode-own'),
    managed: $('comfy-managed'), own: $('comfy-own'), info: $('comfy-setup-info'),
    starterRow: $('comfy-starter-row'), starter: $('comfy-starter'), starterHint: $('comfy-starter-hint'),
    prog: $('comfy-progress'), progLabel: $('comfy-progress-label'), progBar: $('comfy-progress-bar'),
    progMsg: $('comfy-progress-msg'), setupBtn: $('comfy-setup-btn'), cancelBtn: $('comfy-cancel-btn'),
    startBtn: $('comfy-start-btn'), stopBtn: $('comfy-stop-btn'), openBtn: $('comfy-open-btn'),
    repairBtn: $('comfy-repair-btn'), removeBtn: $('comfy-remove-btn'), setupStatus: $('comfy-setup-status'),
    pause: $('set-comfy-pause-chat'), pauseHint: $('comfy-pause-hint'),
    promptFrom: $('set-comfy-prompt-from'),
    preset: $('comfy-preset'), presetHint: $('comfy-preset-hint'), presetFiles: $('comfy-preset-files'),
    presetProg: $('comfy-preset-progress'), presetProgLabel: $('comfy-preset-progress-label'),
    presetProgBar: $('comfy-preset-progress-bar'), presetProgMsg: $('comfy-preset-progress-msg'),
    presetStop: $('comfy-preset-stop'), more: $('comfy-more'),
  };
}

function _comfyStatusLine(msg, tone) {
  const el = _comfyEls().status;
  if (!el) return;
  el.textContent = msg || '';
  if (tone) el.dataset.tone = tone; else delete el.dataset.tone;
}

function _comfyOutput(lines) {
  const el = _comfyEls().out;
  if (!el) return;
  el.textContent = (lines || []).join('\n');
  el.style.display = lines && lines.length ? 'block' : 'none';
}

/* A node, for a person: "node 6 (CLIP Text Encode)". */
function comfySlotText(slot) {
  if (!slot) return '';
  const name = slot.title && slot.title !== slot.class ? slot.title : slot.class;
  return 'node ' + slot.node + (name ? ' (' + name + ')' : '');
}

/* GB, from bytes, as ComfyUI reports VRAM. */
function comfyGB(bytes) {
  const n = Number(bytes);
  if (!isFinite(n) || n <= 0) return '';
  return (n / 1073741824).toFixed(1) + ' GB';
}

/* The workflow, one fact a line. wf is a summary from the server. */
function comfyWorkflowLines(wf, checkpoint) {
  if (!wf) return [];
  const lines = [];
  if (wf.source === 'built-in') {
    lines.push('Built-in: one picture from a checkpoint, sized from the model’s name.');
    const model = wf.checkpoint || checkpoint;
    lines.push('Model: ' + (model || 'the first one ComfyUI has'));
  } else if (wf.source === 'preset') {
    lines.push('Preset: ' + (wf.name || wf.preset || 'a ready-made workflow') + '.');
    if (wf.width && wf.height) lines.push('Size: ' + wf.width + ' × ' + wf.height);
    if (wf.checkpoint) lines.push('Model: ' + wf.checkpoint);
  } else {
    lines.push('Yours: ' + (wf.name || 'workflow.json') + (wf.nodes ? ', ' + wf.nodes + ' nodes' : ''));
    if (wf.prompt) lines.push('The prompt goes into ' + comfySlotText(wf.prompt) + '.');
    if (wf.output) lines.push('Pictures come from ' + comfySlotText(wf.output) + '.');
    if (wf.seed) lines.push('A new seed for each picture, in ' + comfySlotText(wf.seed) + '.');
    if (wf.width && wf.height) lines.push('Size: ' + wf.width + ' × ' + wf.height);
    if (wf.checkpoint) lines.push('Model: ' + wf.checkpoint);
  }
  for (const w of (Array.isArray(wf.warnings) ? wf.warnings : [])) lines.push('Note: ' + w);
  if (wf.problem) lines.push(wf.problem);
  return lines;
}

function _comfyShowWorkflow(wf, checkpoint) {
  const f = _comfyEls();
  if (!f.summary) return;
  f.summary.textContent = comfyWorkflowLines(wf, checkpoint).join('\n');
  if (wf && wf.problem) f.summary.dataset.tone = 'err'; else delete f.summary.dataset.tone;
  // The model row is for the built-in workflow, as chosen on the page.
  const chosen = f.preset ? f.preset.value : (!wf || wf.source === 'built-in' ? 'builtin' : '');
  if (f.ckptRow) f.ckptRow.style.display = chosen === 'builtin' ? '' : 'none';
  if (f.reset) f.reset.style.display = comfyStatus && comfyStatus.uploaded_name ? '' : 'none';
}

/* ================================================================
   PRESETS (1.8.5)

   Four ready-made workflows, each optional, picked from the Workflow
   list beside the built-in one and the person's own upload. The list
   is saved by CONFIG's SAVE like everything else: POST /comfy/preset.
   With GobboNet's own ComfyUI, choosing a preset downloads what it
   still lacks (pinned files, each checked); with the person's own
   ComfyUI the box lists which file goes in which models folder. Every
   address shown comes from the server: this page has none of its own.
================================================================ */

function _comfyPresets() {
  return comfyStatus && Array.isArray(comfyStatus.presets) ? comfyStatus.presets : [];
}

function _comfyPresetByKey(key) {
  return _comfyPresets().find(p => p.key === key) || null;
}

/* The files a preset still needs in GobboNet's ComfyUI. */
function comfyPresetMissing(p) {
  return (p && Array.isArray(p.files) ? p.files : []).filter(x => !x.have);
}

function _comfyBytes(files) {
  return files.reduce((n, x) => n + (Number(x.bytes) || 0), 0);
}

function _comfyPresetDownloading() {
  const d = comfyStatus && comfyStatus.preset_download;
  return d && d.state === 'running' ? d : null;
}

/* The list: built-in, the four, and the person's own when one is kept.
   keep is the value to hold on to (an edit not saved yet). */
function _comfyFillPresets(keep) {
  const f = _comfyEls();
  if (!f.preset || !comfyStatus) return;
  const own = _comfyMode() === 'own';
  const installed = !!comfyStatus.installed;
  f.preset.textContent = '';
  const add = (value, label) => {
    const o = document.createElement('option');
    o.value = value;
    o.textContent = label;
    f.preset.appendChild(o);
  };
  add('builtin', 'Built-in: your model, 25 steps');
  for (const p of _comfyPresets()) {
    const missing = comfyPresetMissing(p);
    let tail;
    if (!own && installed && !missing.length) tail = 'downloaded';
    else if (!own && installed) tail = comfySize(_comfyBytes(missing)) + ' to download';
    else tail = comfySize(_comfyBytes(Array.isArray(p.files) ? p.files : []));
    add(p.key, p.display + ' (' + tail + ')');
  }
  if (comfyStatus.uploaded_name) add('uploaded', 'Yours: ' + comfyStatus.uploaded_name);
  const values = Array.from(f.preset.options).map(o => o.value);
  const want = keep && values.includes(keep) ? keep : (comfyStatus.choice || 'builtin');
  f.preset.value = values.includes(want) ? want : 'builtin';
  if (f.more) {
    const url = String(comfyStatus.more_workflows_url || '');
    if (/^https:\/\//.test(url)) { f.more.href = url; f.more.style.display = ''; }
    else { f.more.removeAttribute('href'); f.more.style.display = 'none'; }
  }
  _comfyShowPresetChoice();
}

/* What the chosen entry is, will cost and needs, under the list. */
function _comfyShowPresetChoice() {
  const f = _comfyEls();
  if (!f.preset || !f.presetHint) return;
  const key = f.preset.value;
  const p = _comfyPresetByKey(key);
  const own = _comfyMode() === 'own';
  const installed = !!(comfyStatus && comfyStatus.installed);
  f.presetHint.textContent = '';
  if (f.presetFiles) { f.presetFiles.textContent = ''; f.presetFiles.style.display = 'none'; }
  // The summary describes the workflow in use; while another is picked and
  // not saved yet, the hint describes that one instead.
  if (f.summary) f.summary.style.display = comfyStatus && key !== (comfyStatus.choice || 'builtin') ? 'none' : '';
  if (f.ckptRow) f.ckptRow.style.display = key === 'builtin' ? '' : 'none';
  if (key === 'builtin') {
    f.presetHint.textContent = 'One picture from a model you choose below, in 25 steps.';
    return;
  }
  if (key === 'uploaded') {
    f.presetHint.textContent = 'The workflow you uploaded, as you built it in ComfyUI.';
    return;
  }
  if (!p) return;
  const parts = [p.about || ''];
  const vram = _comfySetup && _comfySetup.plan && _comfySetup.plan.gpu ? Number(_comfySetup.plan.gpu.vram_gb) || 0 : 0;
  if (p.min_vram_gb) {
    if (!own && vram && vram < p.min_vram_gb) {
      parts.push('It wants about ' + p.min_vram_gb + ' GB of graphics memory and your card has ' + vram + ' GB, so pictures may be slow or fail.');
    } else if (!own && vram) {
      parts.push('Your card’s ' + vram + ' GB is enough for it.');
    } else {
      parts.push('It wants about ' + p.min_vram_gb + ' GB of graphics memory.');
    }
  } else {
    parts.push('It runs on any card, and on the CPU.');
  }
  const files = Array.isArray(p.files) ? p.files : [];
  const missing = comfyPresetMissing(p);
  const dl = _comfyPresetDownloading();
  if (own) {
    parts.push('Put the files below in your ComfyUI’s models folders, then press TEST.');
  } else if (!installed) {
    parts.push('Set ComfyUI up first; after that, SAVE downloads its files (' + comfySize(_comfyBytes(files)) + ').');
  } else if (dl && dl.preset === p.key) {
    parts.push('Its files are downloading now.');
  } else if (missing.length) {
    parts.push('SAVE downloads ' + missing.length + ' file' + (missing.length === 1 ? '' : 's') + ' (' + comfySize(_comfyBytes(missing)) + ') into GobboNet’s ComfyUI, checking each one. You can keep chatting meanwhile.');
  } else {
    parts.push('Its files are already downloaded.');
  }
  f.presetHint.append(parts.filter(Boolean).join(' '));
  // The licences, once each, with their pages.
  const seen = new Set();
  const lic = files.filter(x => x.license && !seen.has(x.license) && seen.add(x.license));
  if (lic.length) {
    f.presetHint.append(' Licence' + (lic.length === 1 ? '' : 's') + ': ');
    lic.forEach((x, i) => {
      if (i) f.presetHint.append(', ');
      if (/^https:\/\//.test(String(x.license_url || ''))) {
        const a = document.createElement('a');
        a.href = x.license_url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = x.license;
        f.presetHint.append(a);
      } else {
        f.presetHint.append(x.license);
      }
    });
    f.presetHint.append('.');
  }
  if (own && f.presetFiles) {
    for (const x of files) {
      const li = document.createElement('li');
      li.append('models/' + x.folder + '/');
      if (/^https:\/\//.test(String(x.url || ''))) {
        const a = document.createElement('a');
        a.href = x.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = x.name;
        li.append(a);
      } else {
        li.append(x.name);
      }
      li.append(' (' + comfySize(x.bytes) + ')');
      f.presetFiles.appendChild(li);
    }
    f.presetFiles.style.display = files.length ? '' : 'none';
  }
}

/* True when SAVE has preset work to do: another entry was chosen, or the
   chosen preset still lacks files GobboNet can download now. */
function _comfyPresetPending() {
  const f = _comfyEls();
  if (!f.preset || !comfyStatus || !Array.isArray(comfyStatus.presets)) return false;
  const key = f.preset.value;
  if (key !== (comfyStatus.choice || 'builtin')) return true;
  const p = _comfyPresetByKey(key);
  return !!(p && _comfyMode() === 'gobbonet' && comfyStatus.mode !== 'own' && comfyStatus.installed &&
    comfyPresetMissing(p).length && !_comfyPresetDownloading());
}

function _comfyShowPresetProgress() {
  const f = _comfyEls();
  if (!f.presetProg) return;
  const d = _comfyPresetDownloading();
  f.presetProg.style.display = d ? '' : 'none';
  if (!d) return;
  if (f.presetProgLabel) {
    f.presetProgLabel.textContent = 'Downloading ' + (d.display || d.preset || 'the preset') + (d.file ? ': ' + d.file : '') + '…';
  }
  const pct = Math.max(0, Math.min(100, Number(d.percent) || 0));
  if (f.presetProgBar) f.presetProgBar.style.width = pct.toFixed(1) + '%';
  const bar = f.presetProgBar && f.presetProgBar.parentElement;
  if (bar) bar.setAttribute('aria-valuenow', String(Math.round(pct)));
  if (f.presetProgMsg) {
    const got = d.total ? comfySize(d.done) + ' of ' + comfySize(d.total) : '';
    f.presetProgMsg.textContent = [got, d.message || ''].filter(Boolean).join(' · ');
  }
}

let _comfyPresetTimer = null;

/* Follows a preset download until it ends, then says how it went. */
function _comfyPollPreset() {
  if (_comfyPresetTimer) return;
  const tick = async () => {
    let data = null;
    try {
      const resp = await fetch(COMFY_URL + '/status', { cache: 'no-store' });
      if (resp.ok) data = await resp.json();
    } catch (e) { /* a missed poll is tried again */ }
    if (!data) return;
    const d = data.preset_download;
    if (d && d.state === 'running') {
      if (comfyStatus) comfyStatus.preset_download = d;
      _comfyShowPresetProgress();
      return;
    }
    clearInterval(_comfyPresetTimer);
    _comfyPresetTimer = null;
    _comfyShow(data);
    _comfyPresetEnded(d);
  };
  _comfyPresetTimer = setInterval(tick, 1000);
}

function _comfyPresetEnded(d) {
  if (!d) return;
  const name = d.display || d.preset || 'The preset';
  const say = (msg, kind) => { try { if (typeof showModelSwitchToast === 'function') showModelSwitchToast(msg, kind, 6000); } catch (_) {} };
  if (d.state === 'done') {
    _comfyStatusLine(name + ' is downloaded and ready for pictures. TEST checks it.', 'ok');
    say(name + ' is downloaded and ready for pictures.', 'info');
  } else if (d.state === 'cancelled') {
    _comfyStatusLine('Downloading ' + name + ' was stopped. SAVE carries on from where it stopped.', '');
  } else if (d.state === 'error') {
    _comfyStatusLine('Downloading ' + name + ' stopped: ' + (d.message || 'something went wrong.') + ' SAVE tries again.', 'err');
    say('Downloading ' + name + ' stopped: ' + (d.message || 'something went wrong.'), 'warn');
  }
}

async function stopComfyPresetDownload() {
  if (!COMFY_URL) return;
  const f = _comfyEls();
  if (f.presetStop) f.presetStop.disabled = true;
  try {
    const resp = await fetch(COMFY_URL + '/preset', { method: 'DELETE' });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) _comfyStatusLine(data.error || ('Could not stop the download (error ' + resp.status + ').'), 'err');
  } catch (e) {
    _comfyStatusLine('Could not reach the server.', 'err');
  } finally {
    if (f.presetStop) f.presetStop.disabled = !(comfyStatus && comfyStatus.editable);
  }
}

/* SAVE's part for the list: choose the entry, which may start a download.
   Resolves to { ok, error, downloading, data }. */
async function _comfySavePreset() {
  const f = _comfyEls();
  try {
    const resp = await fetch(COMFY_URL + '/preset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ choice: f.preset.value })
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) return { ok: false, error: data.error || ('The workflow could not be chosen (error ' + resp.status + ').') };
    return { ok: true, downloading: !!data.downloading, note: data.note || '', data };
  } catch (e) {
    return { ok: false, error: 'Could not reach the server.' };
  }
}

/* The model list: what TEST found, with the saved choice kept even when
   ComfyUI does not have it, so that saving never changes it silently. */
function _comfyFillCheckpoints(selected) {
  const f = _comfyEls();
  if (!f.ckpt) return;
  const names = Array.isArray(_comfyCheckpoints) ? _comfyCheckpoints.slice() : [];
  f.ckpt.textContent = '';
  const add = (value, label) => {
    const o = document.createElement('option');
    o.value = value;
    o.textContent = label;
    f.ckpt.appendChild(o);
  };
  add('', 'The first one ComfyUI has');
  if (selected && !names.includes(selected)) {
    add(selected, selected + (_comfyCheckpoints ? ' (ComfyUI does not have it)' : ''));
  }
  for (const n of names) add(n, n);
  f.ckpt.value = selected || '';
  if (f.ckptHint) {
    f.ckptHint.textContent = _comfyCheckpoints
      ? (names.length ? 'ComfyUI has ' + names.length + ' model' + (names.length === 1 ? '' : 's') + '.' : 'ComfyUI has no models yet: put one in its models/checkpoints folder.')
      : 'TEST lists the models ComfyUI has.';
  }
}

function _comfyNotes(data) {
  const notes = [];
  if (!data.editable) notes.push('ComfyUI is set up on the PC GobboNet runs on; TEST tries it from here.');
  if (data.env_override && data.env_override.length) {
    notes.push(data.env_override.join(', ') + ' set where GobboNet starts will choose again at the next start, whatever is saved here.');
  }
  return notes.join(' ');
}

// True once someone changes the tick, the address, GobboNet's or their own
// ComfyUI, the model or the pause tick in an open CONFIG, until CONFIG's SAVE
// saves it or CONFIG is opened again (1.8.5). A refresh after setup, a
// workflow upload or REMOVE keeps those changes on screen until SAVE.
let _comfyEdited = false;

function _comfyShow(data) {
  comfyStatus = data;
  if (typeof pictureShowButton === 'function') { try { pictureShowButton(data); } catch (e) {} }
  const f = _comfyEls();
  const editable = !!data.editable;
  const keep = _comfyEdited && editable;
  if (!keep) _comfyEdited = false;
  if (!keep) {
    if (f.enabled) f.enabled.checked = !!data.enabled;
    if (f.url) f.url.value = data.url || '';
    const m = data.mode === 'own' ? 'own' : 'gobbonet';
    if (f.modeG) f.modeG.checked = m === 'gobbonet';
    if (f.modeO) f.modeO.checked = m === 'own';
  }
  const mode = data.mode === 'own' ? 'own' : 'gobbonet';
  // GobboNet's own ComfyUI: its models are known without starting it.
  if (mode === 'gobbonet' && data.installed) {
    _comfyCheckpoints = Array.isArray(data.checkpoints) ? data.checkpoints : [];
  }
  _comfyFillCheckpoints(keep && f.ckpt ? f.ckpt.value : (data.checkpoint || ''));
  _comfyFillPresets(keep && f.preset ? f.preset.value : '');
  _comfyShowWorkflow(data.workflow, data.checkpoint);
  _comfyShowPresetProgress();
  if (f.pause && !keep) f.pause.checked = !!data.pause_chat;
  if (f.promptFrom && !keep) f.promptFrom.value = _comfyPromptFrom(data);
  _comfyShowPause(data);
  for (const el of [f.enabled, f.url, f.ckpt, f.upload, f.reset, f.modeG, f.modeO, f.pause, f.promptFrom, f.preset, f.presetStop]) if (el) el.disabled = !editable;
  if (f.test) f.test.disabled = false;
  _comfyShowMode();
}

/* The pause setting's hint says when it has nothing to pause: the chat
   model is another server's (remote mode), not one GobboNet runs. */
const _COMFY_PAUSE_HINT = 'Gives ComfyUI all of the graphics card\'s memory; your next message loads the chat model again.';
function _comfyShowPause(data) {
  const f = _comfyEls();
  if (!f.pauseHint) return;
  f.pauseHint.textContent = data && data.chat_local === false
    ? 'GobboNet is not running the chat model itself here, so there is no chat model for it to pause.'
    : _COMFY_PAUSE_HINT;
}

/* The mode chosen on the page (saved or not). */
function _comfyMode() {
  const f = _comfyEls();
  return f.modeO && f.modeO.checked ? 'own' : 'gobbonet';
}

function _comfyShowMode() {
  const f = _comfyEls();
  const own = _comfyMode() === 'own';
  if (f.own) f.own.style.display = own ? '' : 'none';
  if (f.managed) f.managed.style.display = own ? 'none' : '';
  if (!own && COMFY_URL && !_comfySetup) loadComfySetup();
  if (comfyStatus) _comfyFillPresets(f.preset ? f.preset.value : '');
}

function _comfyWire() {
  const f = _comfyEls();
  if (!f.test || f.test.dataset.wired) return;
  f.test.dataset.wired = '1';
  f.test.addEventListener('click', () => testComfyConnection());
  f.upload.addEventListener('click', () => { if (f.file) { f.file.value = ''; f.file.click(); } });
  f.file.addEventListener('change', () => { if (f.file.files && f.file.files[0]) uploadComfyWorkflow(f.file.files[0]); });
  f.reset.addEventListener('click', () => resetComfyWorkflow());
  if (f.preset) f.preset.addEventListener('change', () => _comfyShowPresetChoice());
  if (f.presetStop) f.presetStop.addEventListener('click', () => stopComfyPresetDownload());
  for (const r of [f.modeG, f.modeO]) if (r) r.addEventListener('change', () => _comfyShowMode());
  if (f.starter) f.starter.addEventListener('change', () => _comfyShowPlan());
  if (f.setupBtn) f.setupBtn.addEventListener('click', () => startComfySetup());
  if (f.repairBtn) f.repairBtn.addEventListener('click', () => startComfySetup(true));
  if (f.cancelBtn) f.cancelBtn.addEventListener('click', () => cancelComfySetup());
  if (f.startBtn) f.startBtn.addEventListener('click', () => comfyRun('start'));
  if (f.stopBtn) f.stopBtn.addEventListener('click', () => comfyRun('stop'));
  if (f.openBtn) f.openBtn.addEventListener('click', () => {
    const run = _comfySetup && _comfySetup.runner;
    if (run && run.url) window.open(run.url, '_blank', 'noopener');
  });
  if (f.removeBtn) f.removeBtn.addEventListener('click', () => removeComfy());
  // Last, so each field's own handler stays first.
  for (const el of [f.enabled, f.url, f.ckpt, f.modeG, f.modeO, f.pause, f.promptFrom, f.preset]) {
    if (!el) continue;
    el.addEventListener('change', () => { _comfyEdited = true; });
    el.addEventListener('input', () => { _comfyEdited = true; });
  }
}

/** Fill CONFIG's ComfyUI box from the server. Opening CONFIG starts afresh. */
async function loadComfyPanel() {
  const f = _comfyEls();
  if (!f.enabled || !f.test) return;
  _comfyWire();
  _comfyEdited = false;
  _comfyOutput(null);
  const off = (why) => {
    for (const el of [f.enabled, f.url, f.ckpt, f.test, f.upload, f.reset, f.modeG, f.modeO,
      f.setupBtn, f.repairBtn, f.startBtn, f.stopBtn, f.removeBtn, f.cancelBtn, f.starter, f.pause,
      f.promptFrom, f.preset, f.presetStop]) if (el) el.disabled = true;
    _comfyStatusLine(why);
  };
  if (!COMFY_URL) {
    off('Opened from a file rather than the GobboNet server, so ComfyUI cannot be used.');
    return;
  }
  try {
    const resp = await fetch(COMFY_URL + '/status', { cache: 'no-store' });
    if (resp.status === 404 || resp.status === 401) {
      off('The GobboNet program running is older than this page; restart GobboNet with the new program file.');
      return;
    }
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      off(data.error || ('The server could not read ComfyUI’s settings (error ' + resp.status + ').'));
      return;
    }
    _comfyShow(data);
    _comfyStatusLine(_comfyNotes(data));
    if (data.setup && data.setup.state === 'running') _comfyPollSetup();
    if (data.preset_download && data.preset_download.state === 'running') _comfyPollPreset();
  } catch (e) {
    off('Could not reach the server to read ComfyUI’s settings.');
  }
}

/* What a picture's prompt is written from (comfyui_prompt_from, 1.8.5):
   'card' (the character, the persona and the message) unless the server
   says 'message'. An older server sends nothing, which is 'card'. */
function _comfyPromptFrom(data) {
  return data && data.prompt_from === 'message' ? 'message' : 'card';
}

function _comfyBody() {
  const f = _comfyEls();
  return {
    enabled: !!(f.enabled && f.enabled.checked),
    mode: _comfyMode(),
    url: f.url ? f.url.value.trim() : '',
    checkpoint: f.ckpt ? f.ckpt.value : '',
    pause_chat: !!(f.pause && f.pause.checked),
    prompt_from: f.promptFrom && f.promptFrom.value === 'message' ? 'message' : 'card',
  };
}

/** True when the ComfyUI box differs from what the server has saved. */
function comfyFormChanged() {
  if (!comfyStatus) return false;
  const b = _comfyBody();
  return b.enabled !== !!comfyStatus.enabled
    || b.mode !== (comfyStatus.mode === 'own' ? 'own' : 'gobbonet')
    || b.url !== String(comfyStatus.url || '').trim()
    || b.checkpoint !== (comfyStatus.checkpoint || '')
    || b.pause_chat !== !!comfyStatus.pause_chat
    || b.prompt_from !== _comfyPromptFrom(comfyStatus)
    || _comfyPresetPending();
}

/** Save the ComfyUI box for every device. CONFIG's SAVE calls this (1.8.5
 *  has no SAVE COMFYUI of its own). { test: true } tries ComfyUI straight
 *  after, as TEST does. Resolves to { ok, error, data }. */
async function saveComfySettings(opts) {
  const f = _comfyEls();
  if (!f.enabled || !COMFY_URL) return { ok: false, error: 'This page was not opened from the GobboNet server.' };
  const body = _comfyBody();
  _comfyOutput(null);
  _comfyStatusLine('Saving…');
  try {
    const resp = await fetch(COMFY_URL + '/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    let data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      // Nothing was saved; what is typed stays, so it can be corrected.
      const error = data.error || ('Could not save ComfyUI’s settings (error ' + resp.status + ').');
      _comfyStatusLine(error, 'err');
      return { ok: false, error };
    }
    // The list goes second, so a preset meets the mode just saved.
    let pre = null;
    if (_comfyPresetPending()) {
      pre = await _comfySavePreset();
      if (!pre.ok) {
        _comfyShow(data);
        _comfyStatusLine('Saved, but ' + pre.error, 'err');
        return { ok: false, error: pre.error, data };
      }
      data = pre.data;
    }
    _comfyEdited = false;
    _comfyShow(data);
    if (pre && pre.downloading) {
      const p = _comfyPresetByKey(data.choice);
      const name = p ? p.display : 'the preset';
      _comfyStatusLine('Saved. Downloading ' + name + '’s files' + (p ? ' (' + comfySize(_comfyBytes(comfyPresetMissing(p))) + ')' : '') + '; pictures use it once that is done.', 'ok');
      _comfyPollPreset();
      return { ok: true, data, downloading: true, preset: name };
    }
    if (pre && pre.note) {
      _comfyStatusLine('Saved, but its files were not downloaded: ' + pre.note, 'err');
      return { ok: true, data, note: pre.note };
    }
    if (!data.enabled) {
      _comfyStatusLine(('Saved: ComfyUI is off, so no pictures are asked for. ' + _comfyNotes(data)).trim(), 'ok');
    } else if (data.mode !== 'own' && !data.installed) {
      _comfyStatusLine('Saved. Press SET UP COMFYUI above to download it; pictures work once that is done.', 'ok');
    } else if (opts && opts.test) {
      await testComfyConnection('Saved. ');
    } else {
      _comfyStatusLine(('Saved. TEST checks that pictures will work. ' + _comfyNotes(data)).trim(), 'ok');
    }
    return { ok: true, data };
  } catch (e) {
    _comfyStatusLine('Could not reach the server.', 'err');
    return { ok: false, error: 'Could not reach the server.' };
  }
}

/** CONFIG's SAVE: save the ComfyUI box too when it was changed on the PC
 *  GobboNet runs on, and say so if that fails, since CONFIG has closed. */
async function comfySaveWithConfig() {
  if (!COMFY_URL || !comfyStatus || !comfyStatus.editable || !comfyFormChanged()) return { ok: true, changed: false };
  const res = await saveComfySettings();
  const say = (msg, kind) => { try { if (typeof showModelSwitchToast === 'function') showModelSwitchToast(msg, kind, 6000); } catch (_) {} };
  if (!res.ok) say('ComfyUI’s settings were not saved: ' + res.error, 'warn');
  else if (res.downloading) say('ComfyUI saved. Downloading ' + res.preset + '’s files; CONFIG > Advanced > ComfyUI shows how far along.', 'info');
  else if (res.note) say('ComfyUI saved, but the preset’s files were not downloaded: ' + res.note, 'warn');
  else if (res.data && res.data.enabled && res.data.mode !== 'own' && !res.data.installed) {
    say('ComfyUI saved. Press SET UP COMFYUI in CONFIG > Advanced > ComfyUI to download it.', 'info');
  }
  return Object.assign({ changed: true }, res);
}

/* What TEST found, for a person: the status line and the details. */
function comfyTestReport(data) {
  const lines = [];
  for (const d of (Array.isArray(data.devices) ? data.devices : [])) {
    const vram = comfyGB(d.vram_total);
    lines.push('Graphics: ' + String(d.name || d.type || 'unknown').replace(/^cuda:\d+\s*/, '') +
      (vram ? ', ' + vram + (comfyGB(d.vram_free) ? ' (' + comfyGB(d.vram_free) + ' free)' : '') : ''));
  }
  if (data.ok && Array.isArray(data.checkpoints)) lines.push('Models: ' + data.checkpoints.length);
  if (Array.isArray(data.missing_nodes) && data.missing_nodes.length) {
    lines.push('Missing nodes: ' + data.missing_nodes.join(', '));
  }
  lines.push(...comfyWorkflowLines(data.workflow).map(l => 'Workflow: ' + l));
  let status, tone;
  if (!data.ok) {
    status = data.error || 'ComfyUI could not be reached.';
    tone = 'err';
  } else if (data.ready) {
    status = 'Working: ComfyUI' + (data.version ? ' ' + data.version : '') + ' answered in ' + data.ms + ' ms, and the workflow is ready to make pictures.';
    tone = 'ok';
  } else {
    status = 'ComfyUI' + (data.version ? ' ' + data.version : '') + ' answered, but pictures will not work yet. ' + (data.problem || '');
    tone = 'err';
  }
  return { status: status.trim(), tone, lines };
}

/* TEST, from CONFIG. On this PC it tries what is typed; elsewhere what is
   saved, which is all the server lets another device try. */
async function testComfyConnection(prefix) {
  const f = _comfyEls();
  if (!COMFY_URL || !f.test) return;
  const editable = !!(comfyStatus && comfyStatus.editable);
  const body = editable ? _comfyBody() : null;
  if (body) { delete body.enabled; delete body.pause_chat; delete body.prompt_from; }
  f.test.disabled = true;
  _comfyOutput(null);
  _comfyStatusLine((prefix || '') + (body && body.mode === 'own' ? 'Testing ComfyUI…' : 'Testing ComfyUI, starting it first if it is not running (that can take a minute)…'));
  try {
    const resp = await fetch(COMFY_URL + '/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : ''
    });
    const data = await resp.json().catch(() => ({}));
    if (resp.status === 404 || resp.status === 401) {
      _comfyStatusLine('The GobboNet program running is older than this page; restart GobboNet with the new program file.', 'err');
      return;
    }
    if (!resp.ok) {
      _comfyStatusLine(data.error || ('The test could not run (error ' + resp.status + ').'), 'err');
      return;
    }
    if (data.ok) {
      _comfyCheckpoints = Array.isArray(data.checkpoints) ? data.checkpoints : [];
      _comfyFillCheckpoints(body ? body.checkpoint : (comfyStatus && comfyStatus.checkpoint) || '');
    }
    const rep = comfyTestReport(data);
    _comfyStatusLine((prefix || '') + rep.status, rep.tone);
    _comfyOutput(rep.lines);
  } catch (e) {
    _comfyStatusLine('Could not reach the server.', 'err');
  } finally {
    f.test.disabled = false;
  }
}

async function uploadComfyWorkflow(file) {
  if (!COMFY_URL || !file) return;
  _comfyOutput(null);
  if (file.size > 4 * 1024 * 1024) {
    _comfyStatusLine('That file is larger than 4 MB, which no ComfyUI workflow should be. Is it the right file?', 'err');
    return;
  }
  _comfyStatusLine('Reading ' + file.name + '…');
  let text;
  try { text = await file.text(); } catch (e) {
    _comfyStatusLine('That file could not be read.', 'err');
    return;
  }
  try {
    const resp = await fetch(COMFY_URL + '/workflow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: file.name, text })
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      // Nothing was kept: the workflow in use is unchanged.
      _comfyStatusLine(data.error || ('The workflow could not be used (error ' + resp.status + ').'), 'err');
      return;
    }
    const f = _comfyEls();
    if (f.preset) f.preset.value = 'uploaded';
    _comfyShow(data);
    if (f.preset) f.preset.value = data.choice || 'uploaded';
    _comfyShowPresetChoice();
    _comfyStatusLine('Using your workflow, for every device. Press TEST to check that ComfyUI has every node it needs.', 'ok');
  } catch (e) {
    _comfyStatusLine('Could not reach the server.', 'err');
  }
}

async function resetComfyWorkflow() {
  if (!COMFY_URL) return;
  _comfyOutput(null);
  try {
    const resp = await fetch(COMFY_URL + '/workflow', { method: 'DELETE' });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      _comfyStatusLine(data.error || ('Could not remove your workflow (error ' + resp.status + ').'), 'err');
      return;
    }
    const f = _comfyEls();
    const wasYours = f.preset && f.preset.value === 'uploaded';
    _comfyShow(data);
    if (wasYours && f.preset) { f.preset.value = data.choice || 'builtin'; _comfyShowPresetChoice(); }
    const now = _comfyPresetByKey(data.choice);
    _comfyStatusLine('Your workflow was removed from GobboNet’s data folder. Pictures now use ' +
      (now ? now.display : 'the built-in workflow') + '.', 'ok');
  } catch (e) {
    _comfyStatusLine('Could not reach the server.', 'err');
  }
}

/* ================================================================
   SETTING COMFYUI UP (mode "gobbonet")

   GET /comfy/setup gives the plan (what would be downloaded for this
   PC's card, and how big it is), the progress of a setup under way and
   GobboNet's ComfyUI's state. POST starts a setup, DELETE cancels it;
   /comfy/run starts or stops ComfyUI and /comfy/remove takes it away.
================================================================ */

// The last answer from GET /comfy/setup: {plan, progress, runner, editable, log_path}.
let _comfySetup = null;
let _comfyPollTimer = null;

/* "6.4 GB", from bytes, for sizes on disk and downloads. */
function comfySize(bytes) {
  const n = Number(bytes);
  if (!isFinite(n) || n <= 0) return '0 GB';
  if (n < 1073741824) return Math.max(1, Math.round(n / 1048576)) + ' MB';
  return (n / 1073741824).toFixed(1) + ' GB';
}

function _comfySetupLine(msg, tone) {
  const el = _comfyEls().setupStatus;
  if (!el) return;
  el.textContent = msg || '';
  if (tone) el.dataset.tone = tone; else delete el.dataset.tone;
}

/* GobboNet's ComfyUI, for a person, from the runner's state. */
function comfyRunnerText(run) {
  if (!run) return 'Not running. It starts by itself when a picture is asked for.';
  const idle = run.idle_minutes ? ' It stops after ' + run.idle_minutes + ' minute' + (run.idle_minutes === 1 ? '' : 's') + ' unused.' : '';
  switch (run.state) {
    case 'starting': return 'Starting…';
    case 'running': return 'Running.' + idle;
    case 'standby': return 'Standing by with the chat model. It starts again when a picture is asked for.';
    case 'failed': return 'It stopped unexpectedly' + (run.detail ? ': ' + run.detail : '.') + ' START tries again.';
    case 'external': return 'Using a ComfyUI that was already running' + (run.url ? ' at ' + run.url : '') + '.';
    default: return 'Not running. It starts by itself when a picture is asked for.';
  }
}

/* The starter model chosen, and the sizes with it. */
function comfyPlanSizes(plan, key) {
  const starters = Array.isArray(plan.starters) ? plan.starters : [];
  const base = plan.starter && plan.starter.bytes ? plan.starter.bytes : 0;
  const chosen = key === 'none' ? null : (starters.find(m => m.key === key) || plan.starter || null);
  const add = (chosen && chosen.bytes ? chosen.bytes : 0) - base;
  return {
    starter: chosen,
    download: (plan.download_bytes || 0) + add,
    disk: (plan.disk_bytes || 0) + add,
  };
}

function _comfyFillStarters(plan) {
  const f = _comfyEls();
  if (!f.starter) return;
  const keep = f.starter.value;
  f.starter.textContent = '';
  for (const m of (Array.isArray(plan.starters) ? plan.starters : [])) {
    const o = document.createElement('option');
    o.value = m.key;
    o.textContent = m.display + ' (' + comfySize(m.bytes) + ')' + (plan.starter && m.key === plan.starter.key ? ', best for your card' : '');
    f.starter.appendChild(o);
  }
  const none = document.createElement('option');
  none.value = 'none';
  none.textContent = 'No starter model (I will add my own)';
  f.starter.appendChild(none);
  const keys = Array.from(f.starter.options).map(o => o.value);
  f.starter.value = keys.includes(keep) ? keep : (plan.starter && plan.starter.key) || 'none';
}

/* The plan or the installed state, with the right buttons. */
function _comfyShowPlan() {
  const f = _comfyEls();
  const v = _comfySetup;
  if (!v || !f.info) return;
  const plan = v.plan || {};
  const prog = v.progress || {};
  const running = prog.state === 'running';
  const inst = plan.installed;
  const editable = !!v.editable;
  const lines = [];
  const show = (el, on) => { if (el) el.style.display = on ? '' : 'none'; };

  if (inst) {
    lines.push('Set up: ComfyUI ' + (inst.comfyui_version || '') + ' with PyTorch ' + (inst.torch_version || '') +
      ' (' + (inst.torch_label || inst.torch || '') + ').');
    lines.push('Draws on: ' + (inst.device === 'cpu' ? 'the CPU (slow: a picture takes minutes)' : (inst.device_name || inst.device || 'your graphics card')) + '.');
    if (inst.starter) lines.push('Starter model: ' + inst.starter);
    lines.push(comfyRunnerText(v.runner));
    if (plan.comfyui_version && inst.comfyui_version && plan.comfyui_version !== inst.comfyui_version) {
      lines.push('This GobboNet comes with ComfyUI ' + plan.comfyui_version + ': SET UP AGAIN moves to it, keeping your models and pictures.');
    }
  } else if (!plan.supported) {
    lines.push(plan.problem || 'GobboNet cannot set ComfyUI up on this PC.');
    lines.push('“I already run ComfyUI myself” still works with a ComfyUI you set up yourself.');
  } else {
    const key = f.starter && f.starter.value ? f.starter.value : (plan.starter && plan.starter.key) || 'none';
    const sz = comfyPlanSizes(plan, key);
    lines.push('ComfyUI ' + (plan.comfyui_version || '') + ' for ' + (plan.gpu_label || 'this PC') + ', with PyTorch for ' + (plan.torch_label || 'it') + '.');
    lines.push('About ' + comfySize(sz.download) + ' to download; it needs about ' + comfySize(sz.disk) + ' of space' +
      (plan.free_bytes ? ', and ' + comfySize(plan.free_bytes) + ' is free.' : '.'));
    if (plan.free_bytes && plan.free_bytes < sz.disk) {
      lines.push('That is not enough space: free some up, or choose no starter model.');
    }
    if (editable && plan.folder) lines.push('Everything goes in ' + plan.folder + '; nothing else on your PC changes.');
  }
  f.info.textContent = lines.join('\n');

  // The starter model: chosen only before a setup.
  show(f.starterRow, !inst && plan.supported && !running);
  if (f.starterHint) {
    f.starterHint.textContent = '';
    const key = f.starter ? f.starter.value : '';
    const m = (Array.isArray(plan.starters) ? plan.starters : []).find(x => x.key === key);
    if (m) {
      f.starterHint.append('Licence: ');
      if (m.license_url) {
        const a = document.createElement('a');
        a.href = m.license_url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = m.license;
        f.starterHint.append(a);
      } else {
        f.starterHint.append(m.license || '');
      }
      f.starterHint.append('. You can add other models to ComfyUI later.');
      const vram = plan.gpu ? plan.gpu.vram_gb : 0;
      if (m.min_vram_gb && vram && vram < m.min_vram_gb) {
        f.starterHint.append(' It wants about ' + m.min_vram_gb + ' GB of graphics memory and your card has ' + vram + ' GB, so pictures may be slow.');
      }
    } else if (key === 'none') {
      f.starterHint.textContent = 'Put a model in ComfyUI’s models/checkpoints folder after setting it up.';
    }
  }

  const run = v.runner;
  const on = run && (run.state === 'running' || run.state === 'starting' || run.state === 'external');
  show(f.setupBtn, !inst && !running);
  show(f.cancelBtn, running);
  show(f.startBtn, !!inst && !running && !on);
  show(f.stopBtn, !!inst && !running && !!on && run.state !== 'external');
  show(f.openBtn, !!inst && !running && !!on && editable && !!run.url);
  show(f.repairBtn, !!inst && !running);
  show(f.removeBtn, !!inst && !running);
  for (const el of [f.setupBtn, f.cancelBtn, f.startBtn, f.stopBtn, f.repairBtn, f.removeBtn, f.starter]) {
    if (el) el.disabled = !editable;
  }
  if (f.setupBtn && !plan.supported) f.setupBtn.disabled = true;
  _comfyShowProgress(prog);
}

function _comfyShowProgress(p) {
  const f = _comfyEls();
  if (!f.prog) return;
  const running = p && p.state === 'running';
  f.prog.style.display = running ? '' : 'none';
  if (!running) return;
  if (f.progLabel) {
    f.progLabel.textContent = p.step ? 'Step ' + p.step + ' of ' + p.steps + ': ' + (p.stage_label || '') : 'Getting ready…';
  }
  const pct = Math.max(0, Math.min(100, Number(p.percent) || 0));
  if (f.progBar) f.progBar.style.width = pct.toFixed(1) + '%';
  const bar = f.progBar && f.progBar.parentElement;
  if (bar) bar.setAttribute('aria-valuenow', String(Math.round(pct)));
  if (f.progMsg) {
    const got = p.total ? comfySize(p.done) + ' of ' + comfySize(p.total) : '';
    f.progMsg.textContent = [got, p.message || ''].filter(Boolean).join(' · ');
  }
}

/* What a setup that has ended came to, on the status line. */
function _comfySetupEnded(p, logPath) {
  const log = logPath ? ' What happened is in ' + logPath + '.' : '';
  if (p.state === 'done') {
    _comfySetupLine(('ComfyUI is set up and pictures are ready. ' + (p.note || '')).trim(), 'ok');
  } else if (p.state === 'cancelled') {
    _comfySetupLine('Setup was cancelled. SET UP COMFYUI carries on from where it stopped.', '');
  } else if (p.state === 'error') {
    _comfySetupLine('Setup stopped: ' + (p.message || 'something went wrong.') + log, 'err');
  }
}

async function loadComfySetup(quiet) {
  if (!COMFY_URL) return null;
  try {
    const resp = await fetch(COMFY_URL + '/setup', { cache: 'no-store' });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      if (!quiet) _comfySetupLine(data.error || ('Could not read ComfyUI’s setup (error ' + resp.status + ').'), 'err');
      return null;
    }
    _comfySetup = data;
    _comfyFillStarters(data.plan || {});
    _comfyShowPlan();
    if (comfyStatus) _comfyShowPresetChoice(); // the card's memory is known now
    if (data.progress && data.progress.state === 'running') _comfyPollSetup();
    return data;
  } catch (e) {
    if (!quiet) _comfySetupLine('Could not reach the server.', 'err');
    return null;
  }
}

function _comfyPollSetup() {
  if (_comfyPollTimer) return;
  const tick = async () => {
    let data = null;
    try {
      const resp = await fetch(COMFY_URL + '/setup?progress=1', { cache: 'no-store' });
      if (resp.ok) data = await resp.json();
    } catch (e) { /* a missed poll is tried again */ }
    if (data) {
      if (_comfySetup) {
        _comfySetup.progress = data.progress;
        _comfySetup.runner = data.runner;
      }
      _comfyShowProgress(data.progress);
      if (data.progress && data.progress.state !== 'running') {
        clearInterval(_comfyPollTimer);
        _comfyPollTimer = null;
        _comfySetupEnded(data.progress, data.log_path);
        // The plan now has what was installed, and the models it brought.
        await loadComfySetup(true);
        await _comfyRefreshStatus();
      }
    }
  };
  _comfyPollTimer = setInterval(tick, 1000);
}

/* The settings box again, after a setup or a removal changed the models. */
async function _comfyRefreshStatus() {
  try {
    const resp = await fetch(COMFY_URL + '/status', { cache: 'no-store' });
    if (resp.ok) _comfyShow(await resp.json());
  } catch (e) { /* the box keeps what it shows */ }
}

/* Setting up again keeps the starter model it had (already on disk, so
   only checked, not downloaded), or none. */
function _comfyInstalledStarterKey(plan) {
  const file = plan.installed && plan.installed.starter;
  const m = file && (Array.isArray(plan.starters) ? plan.starters : []).find(x => x.file === file);
  return m ? m.key : 'none';
}

async function startComfySetup(again) {
  const f = _comfyEls();
  const v = _comfySetup;
  if (!COMFY_URL || !v) return;
  const plan = v.plan || {};
  const key = again ? 'none' : (f.starter ? f.starter.value : '');
  const sz = comfyPlanSizes(plan, key || (plan.starter && plan.starter.key) || 'none');
  const ask = again
    ? 'Set ComfyUI up again? GobboNet downloads ComfyUI and PyTorch again (about ' + comfySize(sz.download) + '). Your models and pictures are kept.'
    : 'Set up ComfyUI? GobboNet will download about ' + comfySize(sz.download) + ' into its data folder. You can keep chatting while it works.';
  if (!confirm(ask)) return;
  _comfySetupLine('');
  try {
    const resp = await fetch(COMFY_URL + '/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ starter: again ? _comfyInstalledStarterKey(plan) : key })
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      _comfySetupLine(data.error || ('Setup could not start (error ' + resp.status + ').'), 'err');
      return;
    }
    _comfySetup = Object.assign(_comfySetup || {}, { progress: data.progress, runner: data.runner });
    _comfyShowPlan();
    _comfyPollSetup();
  } catch (e) {
    _comfySetupLine('Could not reach the server.', 'err');
  }
}

async function cancelComfySetup() {
  if (!COMFY_URL) return;
  const f = _comfyEls();
  if (f.cancelBtn) f.cancelBtn.disabled = true;
  _comfySetupLine('Cancelling…');
  try {
    const resp = await fetch(COMFY_URL + '/setup', { method: 'DELETE' });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) _comfySetupLine(data.error || ('Could not cancel (error ' + resp.status + ').'), 'err');
  } catch (e) {
    _comfySetupLine('Could not reach the server.', 'err');
  } finally {
    if (f.cancelBtn) f.cancelBtn.disabled = false;
  }
}

async function comfyRun(action) {
  if (!COMFY_URL) return;
  const f = _comfyEls();
  for (const el of [f.startBtn, f.stopBtn]) if (el) el.disabled = true;
  _comfySetupLine(action === 'start' ? 'Starting ComfyUI; the first start can take a minute or two…' : 'Stopping ComfyUI…');
  try {
    const resp = await fetch(COMFY_URL + '/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action })
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      _comfySetupLine(data.error || ('That did not work (error ' + resp.status + ').'), 'err');
    } else {
      _comfySetupLine(action === 'start' ? 'ComfyUI is running.' : 'ComfyUI is stopped. It starts again by itself when a picture is asked for.', 'ok');
    }
  } catch (e) {
    _comfySetupLine('Could not reach the server.', 'err');
  }
  await loadComfySetup(true);
}

async function removeComfy() {
  if (!COMFY_URL) return;
  if (!confirm('Remove GobboNet’s ComfyUI? ComfyUI and PyTorch are deleted from the data folder. Your models and pictures are kept unless you choose otherwise next.')) return;
  const everything = confirm('Delete your ComfyUI models and pictures too?\n\nOK deletes them as well. Cancel keeps them for a later setup.');
  _comfySetupLine('Removing…');
  try {
    const resp = await fetch(COMFY_URL + '/remove', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ everything })
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      _comfySetupLine(data.error || ('Could not remove it (error ' + resp.status + ').'), 'err');
    } else {
      _comfySetupLine(everything ? 'Removed, with its models and pictures.' : 'Removed. Your models and pictures are kept for a later setup.', 'ok');
    }
  } catch (e) {
    _comfySetupLine('Could not reach the server.', 'err');
  }
  _comfyCheckpoints = null;
  await loadComfySetup(true);
  await _comfyRefreshStatus();
}
