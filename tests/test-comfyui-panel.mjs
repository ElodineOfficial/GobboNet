/**
 * ComfyUI (1.8.4): the CONFIG > Advanced box (js/31-comfyui.js), with
 * GobboNet setting ComfyUI up itself (mode "gobbonet") or using one the
 * person runs (mode "own").
 * The server's side is tested in Go (internal/comfy, internal/server).
 *
 *   A. The page: where the box is, what it holds, how it is loaded.
 *   B. What the box says: the workflow, a node, VRAM, a TEST.
 *   C. The box against a fake server: loading, SAVE then TEST, TEST from
 *      a phone, the model list, uploading and resetting a workflow.
 *   D. Setting it up: the plan and its size, the starter model, the
 *      progress bar, start and stop, setting up again and removing.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const SRC = read('js/31-comfyui.js');
const HTML = read('chat.html');
const CARDS = read('js/15-cards.js');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); }
};
const eq = (a, b, l) => ok(JSON.stringify(a) === JSON.stringify(b), l, 'got:  ' + JSON.stringify(a) + '\n      want: ' + JSON.stringify(b));

console.log('\n=== A. the page ===');
{
  const adv = HTML.indexOf('id="cfg-advanced"');
  const advEnd = HTML.indexOf('</details>', adv);
  const group = HTML.indexOf('id="comfy-group"');
  ok(adv > 0 && group > adv && group < advEnd, 'the ComfyUI box is in CONFIG > Advanced');
  ok(group > HTML.indexOf('id="mcp-group"') && group < HTML.indexOf('id="config-file-group"'), 'after MCP Servers, before the config file');
  const box = HTML.slice(group, HTML.indexOf('id="config-file-group"'));
  for (const id of ['set-comfy-enabled', 'set-comfy-url', 'comfy-workflow-summary', 'comfy-wf-upload', 'comfy-wf-reset', 'comfy-wf-file',
    'set-comfy-checkpoint', 'comfy-test', 'comfy-status', 'comfy-test-output',
    'set-comfy-mode-gobbonet', 'set-comfy-mode-own', 'comfy-managed', 'comfy-own', 'comfy-setup-info', 'comfy-starter',
    'comfy-progress', 'comfy-progress-bar', 'comfy-setup-btn', 'comfy-cancel-btn', 'comfy-start-btn', 'comfy-stop-btn',
    'comfy-open-btn', 'comfy-repair-btn', 'comfy-remove-btn', 'comfy-setup-status']) {
    ok(box.includes('id="' + id + '"'), 'it holds #' + id);
  }
  ok(!box.includes('id="comfy-save"') && !/SAVE COMFYUI/.test(box) && /SAVE at the bottom of CONFIG saves these/.test(box), 'there is no SAVE COMFYUI: CONFIG\'s SAVE saves the box');
  const saveFn = CARDS.slice(CARDS.indexOf('function saveSettings()'), CARDS.indexOf('function previewAvatarScale'));
  ok(/comfySaveWithConfig\(\)/.test(saveFn), 'CONFIG\'s SAVE saves the ComfyUI box too');
  ok(/id="comfy-wf-file" accept="\.json,application\/json" hidden/.test(box), 'the file picker takes JSON and is hidden behind its button');
  ok(/aria-describedby="tip-comfy"/.test(box) && /class="tip-body" id="tip-comfy" hidden/.test(box), 'its ? opens a note, as every box does');
  ok(/Export \(API\)/.test(box) && /\(Prompt\)/.test(box) && /comfyui_enabled/.test(box), 'the note says how to export a workflow, how to mark the prompt, and the config keys');
  ok(/SET UP COMFYUI/.test(box) && !/does not install it/.test(box) && /comfyui_mode/.test(box) && /comfyui_idle_minutes/.test(box),
     'the note says GobboNet sets ComfyUI up itself, with the new keys');
  ok(box.indexOf('set-comfy-mode-gobbonet') < box.indexOf('set-comfy-mode-own') && /recommended/.test(box.slice(box.indexOf('set-comfy-mode-gobbonet'), box.indexOf('set-comfy-mode-own'))),
     'GobboNet setting it up comes first, and is the recommended choice');
  ok(/id="comfy-own"[^>]*display:none[\s\S]*id="set-comfy-url"/.test(box), 'the address field is under “I already run ComfyUI myself”, hidden until it is chosen');
  ok(/class="dl-bar" role="progressbar"[^>]*><i id="comfy-progress-bar"><\/i>/.test(box), 'the progress bar is the one downloads use, announced as a progress bar');
  ok(/<script src="js\/30-inspire\.js"><\/script>\s*<script src="js\/31-comfyui\.js"><\/script>/.test(HTML), 'chat.html loads it after the inspiration module');
  ok(/loadMCPPanel\(\);\s*if \(typeof loadComfyPanel === 'function'\) loadComfyPanel\(\);/.test(CARDS), 'opening CONFIG loads it');
  ok(/live\.length\)[\s\S]{0,200}loadComfyPanel\(\)/.test(CARDS), 'a config.toml save that applies at once reloads it');
  const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  ok(!/innerHTML|insertAdjacentHTML|outerHTML/.test(code), 'nothing it shows is treated as HTML');
  const urls = code.match(/https?:\/\/[^\s'"`)]+/g) || [];
  ok(urls.length === 0 && (code.match(/fetch\(COMFY_URL \+/g) || []).length === (code.match(/\bfetch\(/g) || []).length,
     'it talks only to the GobboNet server, never to ComfyUI', urls);
  ok(!/localStorage|saveState|saveNow/.test(code), 'it keeps nothing in the browser: the settings are the server’s');
}

/* A small fake page: the elements the module touches. */
function el(id) {
  const e = {
    id, value: '', checked: false, disabled: false, textContent: '', style: {}, dataset: {}, children: [],
    listeners: {}, files: null, clicks: 0, attrs: {},
    addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); },
    appendChild(c) { this.children.push(c); return c; },
    append(...xs) { for (const x of xs) { this.children.push(x); this._t = (this._t || '') + (typeof x === 'string' ? x : x.textContent); } },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    removeAttribute(k) { delete this.attrs[k]; delete this.href; },
    get options() { return this.children; },
    click() { this.clicks++; (this.listeners.click || []).forEach(f => f({})); },
  };
  Object.defineProperty(e, 'textContent', {
    get() { return this._t || ''; },
    set(v) { this._t = String(v); if (v === '') this.children = []; },
  });
  return e;
}

function makePage(served = true) {
  const ids = ['set-comfy-enabled', 'set-comfy-url', 'set-comfy-checkpoint', 'comfy-ckpt-row', 'comfy-ckpt-hint', 'comfy-workflow-summary',
    'comfy-wf-upload', 'comfy-wf-reset', 'comfy-wf-file', 'comfy-test', 'comfy-status', 'comfy-test-output',
    'set-comfy-mode-gobbonet', 'set-comfy-mode-own', 'comfy-managed', 'comfy-own', 'comfy-setup-info', 'comfy-starter-row',
    'comfy-starter', 'comfy-starter-hint', 'comfy-progress', 'comfy-progress-label', 'comfy-progress-bar', 'comfy-progress-msg',
    'comfy-setup-btn', 'comfy-cancel-btn', 'comfy-start-btn', 'comfy-stop-btn', 'comfy-open-btn', 'comfy-repair-btn',
    'comfy-remove-btn', 'comfy-setup-status'];
  // 1.8.5: the presets. A page with only the 1.8.4 ids (served=old) still works.
  if (served !== 'no-presets') ids.push('comfy-preset', 'comfy-preset-hint', 'comfy-preset-files', 'comfy-preset-progress',
    'comfy-preset-progress-label', 'comfy-preset-progress-bar', 'comfy-preset-progress-msg', 'comfy-preset-stop', 'comfy-more',
    'set-comfy-prompt-from');
  const els = Object.fromEntries(ids.map(id => [id, el(id)]));
  const calls = [];
  const confirms = [];
  const opened = [];
  const routes = {};
  const ctx = {
    console, JSON, Array, Object, Number, String, Math, isFinite, Promise, setTimeout,
    setInterval: (f) => setInterval(f, 5), clearInterval,
    confirm: (q) => { confirms.push(q); return ctx.answers.length ? ctx.answers.shift() : true; },
    answers: [],
    IS_SERVED: !!served,
    window: { location: { origin: 'http://127.0.0.1:8080' }, open: (u) => opened.push(u) },
    document: {
      getElementById: (id) => els[id] || null,
      createElement: (tag) => el(tag),
    },
    fetch: async (url, opts = {}) => {
      const method = opts.method || 'GET';
      calls.push({ url, method, body: opts.body });
      const r = routes[method + ' ' + url.replace('http://127.0.0.1:8080', '')];
      const [status, body] = typeof r === 'function' ? r(opts) : (r || [404, { error: 'not found' }]);
      return { ok: status >= 200 && status < 300, status, json: async () => body };
    },
  };
  vm.createContext(ctx);
  vm.runInContext(SRC + '\n;this.__get = () => ({ comfyStatus, _comfyCheckpoints });', ctx, { filename: 'js/31-comfyui.js' });
  // The select's value is whatever option was set last, as in a browser.
  const sel = els['set-comfy-checkpoint'];
  const opts = () => sel.children.map(o => o.value);
  return { ctx, els, calls, routes, opts, confirms, opened };
}

const builtinWF = { source: 'built-in', name: 'Built-in: one picture from a checkpoint', nodes: 7, checkpoint: '' };
const userWF = {
  source: 'uploaded', name: 'my flux.json', nodes: 11, width: 832, height: 1216, checkpoint: 'flux1-dev.safetensors',
  prompt: { node: '90:77', input: 'text', class: 'CLIPTextEncode', title: 'CLIP Text Encode' },
  output: { node: '46', input: 'images', class: 'SaveImage' },
  seed: { node: '92', input: 'seed', class: 'SeedNode', title: 'Seed' },
  warnings: ['It saves pictures in 2 places; GobboNet shows the pictures of node 46.'],
};
const status = (over = {}) => ({ enabled: false, mode: 'own', url: 'http://127.0.0.1:8188', checkpoint: '', usable: false,
  detail: 'ComfyUI is switched off in CONFIG > Advanced.', workflow: builtinWF, editable: true, ...over });
const testOK = { ok: true, ready: true, url: 'http://127.0.0.1:8188', version: '0.3.75', ms: 41,
  devices: [{ name: 'cuda:0 NVIDIA GeForce RTX 4070 : cudaMallocAsync', type: 'cuda', vram_total: 12878086144, vram_free: 11811160064 }],
  checkpoints: ['dreamshaper_8.safetensors', 'juggernautXL.safetensors'],
  workflow: { ...builtinWF, checkpoint: 'dreamshaper_8.safetensors', warnings: ['No model is chosen, so the first ComfyUI lists is used: dreamshaper_8.safetensors.'] } };

console.log('\n=== B. what the box says ===');
{
  const { ctx } = makePage();
  eq(ctx.comfySlotText(userWF.prompt), 'node 90:77 (CLIP Text Encode)', 'a node by its number and its title');
  eq(ctx.comfySlotText(userWF.output), 'node 46 (SaveImage)', 'or its type, when it has no title');
  eq(ctx.comfyGB(12878086144), '12.0 GB', 'VRAM in GB');
  eq(ctx.comfyGB(0), '', 'and nothing for none');
  const b = ctx.comfyWorkflowLines(builtinWF, '');
  ok(/^Built-in/.test(b[0]) && b[1] === 'Model: the first one ComfyUI has', 'the built-in workflow, with no model chosen', b);
  eq(ctx.comfyWorkflowLines(builtinWF, 'juggernautXL.safetensors')[1], 'Model: juggernautXL.safetensors', 'and with one');
  const u = ctx.comfyWorkflowLines(userWF);
  eq(u, ['Yours: my flux.json, 11 nodes', 'The prompt goes into node 90:77 (CLIP Text Encode).', 'Pictures come from node 46 (SaveImage).',
    'A new seed for each picture, in node 92 (Seed).', 'Size: 832 × 1216', 'Model: flux1-dev.safetensors',
    'Note: It saves pictures in 2 places; GobboNet shows the pictures of node 46.'], 'an uploaded workflow, one fact a line');
  const bad = ctx.comfyWorkflowLines({ source: 'uploaded', name: 'x.json', problem: 'This is ComfyUI\'s editor format.' });
  eq(bad[bad.length - 1], 'This is ComfyUI\'s editor format.', 'a workflow that cannot be used says why');

  let r = ctx.comfyTestReport(testOK);
  ok(r.tone === 'ok' && /^Working: ComfyUI 0\.3\.75 answered in 41 ms/.test(r.status), 'a TEST that works says so', r.status);
  eq(r.lines[0], 'Graphics: NVIDIA GeForce RTX 4070 : cudaMallocAsync, 12.0 GB (11.0 GB free)', 'with the graphics card');
  eq(r.lines[1], 'Models: 2', 'and how many models');
  r = ctx.comfyTestReport({ ...testOK, ready: false, problem: 'ComfyUI lacks nodes this workflow uses: SeedNode.', missing_nodes: ['SeedNode'] });
  ok(r.tone === 'err' && /answered, but pictures will not work yet\. ComfyUI lacks nodes/.test(r.status), 'one that answers but cannot run the workflow says why', r.status);
  ok(r.lines.includes('Missing nodes: SeedNode'), 'naming the missing nodes');
  r = ctx.comfyTestReport({ ok: false, error: 'Nothing is answering at http://127.0.0.1:8188. Is ComfyUI running?', devices: [], checkpoints: [], workflow: builtinWF });
  ok(r.tone === 'err' && /Is ComfyUI running\?/.test(r.status), 'one that cannot reach ComfyUI says what to do');
  ok(!r.lines.some(l => /^Models/.test(l)), 'and does not say ComfyUI has no models, which it does not know');
}

console.log('\n=== C. against a fake server ===');
await (async () => {
  // From a file: nothing to talk to.
  {
    const { ctx, els, calls } = makePage(false);
    await ctx.loadComfyPanel();
    ok(calls.length === 0 && els['set-comfy-enabled'].disabled && els['comfy-test'].disabled && /Opened from a file/.test(els['comfy-status'].textContent),
       'opened as a file, the box is off and says why');
  }
  // An older server.
  {
    const { ctx, els } = makePage();
    await ctx.loadComfyPanel();
    ok(/older than this page/.test(els['comfy-status'].textContent) && els['comfy-test'].disabled, 'an older GobboNet program: the box says to restart with the new one');
  }
  // From a phone: read-only, TEST tries what is saved.
  {
    const p = makePage();
    p.routes['GET /comfy/status'] = [200, status({ editable: false, enabled: true, url: 'http://192.168.1.10:8188', checkpoint: 'juggernautXL.safetensors' })];
    p.routes['POST /comfy/test'] = [200, testOK];
    await p.ctx.loadComfyPanel();
    const e = p.els;
    ok(e['set-comfy-enabled'].checked && e['set-comfy-url'].value === 'http://192.168.1.10:8188', 'the saved settings are shown');
    ok(['set-comfy-enabled', 'set-comfy-url', 'set-comfy-checkpoint', 'comfy-wf-upload'].every(id => e[id].disabled) && !e['comfy-test'].disabled,
       'nothing can be changed from another device, but TEST can be pressed');
    ok(/set up on the PC GobboNet runs on/.test(e['comfy-status'].textContent), 'and it says where to change them');
    eq(p.opts(), ['', 'juggernautXL.safetensors'], 'the saved model is in the list before any TEST');
    await p.ctx.testComfyConnection();
    const t = p.calls.find(c => c.url.endsWith('/comfy/test'));
    eq(t.body, '', 'TEST from a phone sends nothing: the server tries what is saved');
    e['set-comfy-url'].value = 'http://elsewhere:8188';
    const n0 = p.calls.length;
    const r0 = await p.ctx.comfySaveWithConfig();
    ok(!r0.changed && p.calls.length === n0, "a phone's CONFIG SAVE never sends ComfyUI's settings");
  }
  // On this PC: SAVE with ComfyUI on runs TEST straight after.
  {
    const p = makePage();
    p.routes['GET /comfy/status'] = [200, status()];
    p.routes['POST /comfy/settings'] = (opts) => [200, status({ ...JSON.parse(opts.body), usable: true, detail: '' })];
    p.routes['POST /comfy/test'] = [200, testOK];
    await p.ctx.loadComfyPanel();
    const e = p.els;
    ok(!e['set-comfy-url'].disabled && e['comfy-wf-reset'].style.display === 'none' && e['comfy-ckpt-row'].style.display === '',
       'on this PC everything can be changed; with the built-in workflow, its model can be chosen and there is nothing to reset');
    let rc = await p.ctx.comfySaveWithConfig();
    ok(rc.ok && !rc.changed && !p.calls.some(c => c.url.endsWith('/comfy/settings')), "CONFIG's SAVE with the box untouched sends nothing");
    e['set-comfy-enabled'].checked = true;
    e['set-comfy-url'].value = '  127.0.0.1:8188 ';
    e['set-comfy-url'].listeners.input[0]();
    ok(p.ctx.comfyFormChanged(), 'a changed box is seen as changed');
    // A workflow upload refreshes the box; what was typed stays.
    p.routes['POST /comfy/workflow'] = [200, status()];
    await p.ctx.uploadComfyWorkflow({ name: 'w.json', size: 10, text: async () => '{}' });
    ok(e['set-comfy-enabled'].checked && e['set-comfy-url'].value === '  127.0.0.1:8188 ', 'a refresh keeps what was changed but not saved');
    rc = await p.ctx.comfySaveWithConfig();
    ok(rc.ok && rc.changed && !p.calls.some(c => c.url.endsWith('/comfy/test')), "CONFIG's SAVE saves the changed box, and does not start ComfyUI to test it");
    ok(!p.ctx.comfyFormChanged(), 'after which nothing is left unsaved');
    p.calls.length = 0;
    await p.ctx.saveComfySettings({ test: true });
    const save = p.calls.find(c => c.url.endsWith('/comfy/settings'));
    eq(JSON.parse(save.body), { enabled: true, mode: 'own', url: '127.0.0.1:8188', checkpoint: '', pause_chat: false, prompt_from: 'card' }, 'SAVE sends what is in the box');
    const test = p.calls.find(c => c.url.endsWith('/comfy/test'));
    ok(test && p.calls.indexOf(test) > p.calls.indexOf(save), 'and then tests it');
    eq(JSON.parse(test.body), { mode: 'own', url: '127.0.0.1:8188', checkpoint: '' }, 'TEST on this PC tries what is typed, not whether it is on');
    ok(/^Saved\. Working: ComfyUI 0\.3\.75/.test(e['comfy-status'].textContent) && e['comfy-status'].dataset.tone === 'ok', 'one press says it is saved and working', e['comfy-status'].textContent);
    eq(p.opts(), ['', 'dreamshaper_8.safetensors', 'juggernautXL.safetensors'], 'TEST fills the model list from ComfyUI');
    ok(/ComfyUI has 2 models/.test(e['comfy-ckpt-hint'].textContent), 'and says how many it has');
    ok(e['comfy-test-output'].style.display === 'block' && /Graphics: NVIDIA/.test(e['comfy-test-output'].textContent), 'the details are shown under it');

    // Switched off: no TEST.
    const n = p.calls.length;
    e['set-comfy-enabled'].checked = false;
    await p.ctx.saveComfySettings();
    ok(p.calls.length === n + 1 && /ComfyUI is off/.test(e['comfy-status'].textContent), 'saving it off does not test, and says no pictures are asked for');

    // A refused save keeps what is typed.
    p.routes['POST /comfy/settings'] = [400, { error: 'comfyui_url must start with http:// or https://' }];
    e['set-comfy-url'].value = 'ftp://x';
    await p.ctx.saveComfySettings();
    ok(e['set-comfy-url'].value === 'ftp://x' && e['comfy-status'].dataset.tone === 'err' && /http:\/\//.test(e['comfy-status'].textContent),
       'a refused address stays in the box, with the server’s reason');
  }
  // A saved model ComfyUI does not have is kept, and marked.
  {
    const p = makePage();
    p.routes['GET /comfy/status'] = [200, status({ checkpoint: 'gone.safetensors' })];
    p.routes['POST /comfy/test'] = [200, { ...testOK, ready: false, problem: 'ComfyUI does not have the chosen model, gone.safetensors. Choose one it has.' }];
    await p.ctx.loadComfyPanel();
    await p.ctx.testComfyConnection();
    const sel = p.els['set-comfy-checkpoint'];
    eq(p.opts(), ['', 'gone.safetensors', 'dreamshaper_8.safetensors', 'juggernautXL.safetensors'], 'a saved model ComfyUI lacks stays in the list');
    ok(sel.children[1].textContent === 'gone.safetensors (ComfyUI does not have it)' && sel.value === 'gone.safetensors', 'marked, and still chosen, so SAVE never changes it silently');
  }
  // Uploading and resetting a workflow.
  {
    const p = makePage();
    p.routes['GET /comfy/status'] = [200, status()];
    await p.ctx.loadComfyPanel();
    const e = p.els;
    e['comfy-wf-upload'].click();
    ok(e['comfy-wf-file'].clicks === 1, 'UPLOAD MY WORKFLOW opens the file picker');
    p.routes['POST /comfy/workflow'] = [400, { error: 'This is ComfyUI\'s editor format, which GobboNet cannot run. In ComfyUI, open the workflow and use Workflow > Export (API), then upload that file.' }];
    await p.ctx.uploadComfyWorkflow({ name: 'editor.json', size: 2000, text: async () => '{"nodes":[],"links":[]}' });
    ok(/Export \(API\)/.test(e['comfy-status'].textContent) && e['comfy-status'].dataset.tone === 'err' && /^Built-in/.test(e['comfy-workflow-summary'].textContent),
       'a workflow saved from the editor is refused with how to export it, and the built-in one stays');
    const up = p.calls.filter(c => c.url.endsWith('/comfy/workflow')).pop();
    eq(JSON.parse(up.body), { name: 'editor.json', text: '{"nodes":[],"links":[]}' }, 'the file goes to the server by name and text');
    p.routes['POST /comfy/workflow'] = [200, status({ workflow: userWF, uploaded_name: 'my flux.json', choice: 'uploaded' })];
    await p.ctx.uploadComfyWorkflow({ name: 'my flux.json', size: 4000, text: async () => '{}' });
    ok(/^Yours: my flux\.json/.test(e['comfy-workflow-summary'].textContent) && e['comfy-ckpt-row'].style.display === 'none' && e['comfy-wf-reset'].style.display === '',
       'an uploaded workflow is summarised; it names its own model, and can be reset');
    ok(e['comfy-preset'].value === 'uploaded', 'an upload is chosen in the Workflow list at once');
    ok(/Press TEST/.test(e['comfy-status'].textContent), 'and TEST is suggested, to check the nodes');
    const n = p.calls.length;
    await p.ctx.uploadComfyWorkflow({ name: 'huge.json', size: 5 * 1024 * 1024, text: async () => '' });
    ok(p.calls.length === n && /larger than 4 MB/.test(e['comfy-status'].textContent), 'a file too large is never sent');
    p.routes['DELETE /comfy/workflow'] = [200, status({ choice: 'builtin' })];
    e['comfy-wf-reset'].click();
    await new Promise(r => setTimeout(r, 0));
    await new Promise(r => setTimeout(r, 0));
    ok(/^Built-in/.test(e['comfy-workflow-summary'].textContent) && /removed/.test(e['comfy-status'].textContent) && /built-in workflow/.test(e['comfy-status'].textContent)
       && e['comfy-preset'].value === 'builtin' && e['comfy-wf-reset'].style.display === 'none', 'REMOVE MY WORKFLOW removes it, and the built-in one is used again');
  }
})();

console.log('\n=== D. setting it up ===');
await (async () => {
  const until = async (cond) => { for (let i = 0; i < 400 && !cond(); i++) await new Promise(r => setTimeout(r, 5)); return cond(); };
  const tick = async () => { for (let i = 0; i < 4; i++) await new Promise(r => setTimeout(r, 0)); };
  const sdxl = { key: 'sdxl', display: 'SDXL base 1.0', file: 'sd_xl_base_1.0.safetensors', bytes: 6938078334, license: 'CreativeML Open RAIL++-M', license_url: 'https://example.invalid/sdxl-licence', min_vram_gb: 8 };
  const sd15 = { key: 'sd15', display: 'Stable Diffusion 1.5', file: 'v1-5-pruned-emaonly.safetensors', bytes: 4265146304, license: 'CreativeML Open RAIL-M', license_url: 'https://example.invalid/sd15-licence', min_vram_gb: 0 };
  const plan = (over = {}) => ({ supported: true, comfyui_version: '0.48.2', gpu: { kind: 'nvidia', name: 'NVIDIA GeForce RTX 4070', vram_gb: 12 },
    gpu_label: 'NVIDIA GeForce RTX 4070', torch_label: 'NVIDIA CUDA', starter: sdxl, starters: [sdxl, sd15],
    download_bytes: 10 * 1073741824, disk_bytes: 16 * 1073741824, free_bytes: 200 * 1073741824, folder: '/data/comfyui', ...over });
  const installed = { comfyui_version: '0.48.2', torch: 'auto', torch_label: 'NVIDIA CUDA', device: 'cuda', device_name: 'NVIDIA GeForce RTX 4070',
    torch_version: '2.11.0+cu130', starter: 'v1-5-pruned-emaonly.safetensors', manager: true };
  const idle = { state: 'idle', steps: 8, percent: 0 };
  const setupView = (over = {}) => ({ plan: plan(), progress: idle, editable: true, log_path: '/data/comfyui/setup.log', ...over });
  const managed = (over = {}) => status({ mode: 'gobbonet', enabled: true, installed: false, ...over });

  // Not set up yet: the plan, with its size, and the starter model.
  {
    const p = makePage();
    p.routes['GET /comfy/status'] = [200, managed()];
    p.routes['GET /comfy/setup'] = [200, setupView()];
    await p.ctx.loadComfyPanel();
    await tick();
    const e = p.els;
    ok(e['set-comfy-mode-gobbonet'].checked && !e['set-comfy-mode-own'].checked, 'GobboNet’s own ComfyUI is the mode shown');
    ok(e['comfy-managed'].style.display === '' && e['comfy-own'].style.display === 'none', 'its setup is shown, and the address field hidden');
    ok(p.calls.some(c => c.url.endsWith('/comfy/setup') && c.method === 'GET'), 'the plan is asked for');
    const info = e['comfy-setup-info'].textContent;
    ok(/ComfyUI 0\.48\.2 for NVIDIA GeForce RTX 4070, with PyTorch for NVIDIA CUDA/.test(info), 'it says what it would set up, for which card', info);
    ok(/About 10\.0 GB to download; it needs about 16\.0 GB of space, and 200\.0 GB is free/.test(info), 'and the size, before anything is downloaded', info);
    ok(/Everything goes in \/data\/comfyui; nothing else on your PC changes/.test(info), 'and where it goes');
    eq(p.ctx.Array.from(e['comfy-starter'].options).map(o => o.value), ['sdxl', 'sd15', 'none'], 'the starter models, and none');
    ok(e['comfy-starter'].value === 'sdxl' && /best for your card/.test(e['comfy-starter'].children[0].textContent), 'the one for the card is chosen, and says so');
    ok(/Licence: CreativeML Open RAIL\+\+-M/.test(e['comfy-starter-hint'].textContent) && e['comfy-starter-hint'].children.some(c => c.href === sdxl.license_url && c.rel === 'noopener noreferrer'),
       'its licence is linked', e['comfy-starter-hint'].textContent);
    ok(e['comfy-setup-btn'].style.display === '' && !e['comfy-setup-btn'].disabled, 'SET UP COMFYUI can be pressed');
    ok(['comfy-start-btn', 'comfy-stop-btn', 'comfy-open-btn', 'comfy-repair-btn', 'comfy-remove-btn', 'comfy-cancel-btn'].every(id => e[id].style.display === 'none'),
       'and nothing else, with nothing set up');
    ok(e['comfy-progress'].style.display === 'none', 'no progress bar before a setup');

    // A smaller model makes the download smaller.
    e['comfy-starter'].value = 'sd15';
    e['comfy-starter'].listeners.change[0]();
    ok(/About 7\.5 GB to download/.test(e['comfy-setup-info'].textContent), 'choosing SD 1.5 shows the smaller download', e['comfy-setup-info'].textContent);

    // Saving before it is set up: no TEST, it says what to press.
    p.routes['POST /comfy/settings'] = (opts) => [200, managed(JSON.parse(opts.body))];
    const n = p.calls.length;
    await p.ctx.saveComfySettings();
    const save = p.calls.slice(n).find(c => c.url.endsWith('/comfy/settings'));
    ok(JSON.parse(save.body).mode === 'gobbonet', 'SAVE sends the mode');
    ok(!p.calls.slice(n).some(c => c.url.endsWith('/comfy/test')) && /Press SET UP COMFYUI/.test(e['comfy-status'].textContent),
       'saving before it is set up tests nothing, and says to set it up');

    // Saying no to the size asks nothing of the server.
    p.ctx.answers.push(false);
    const m = p.calls.length;
    await p.ctx.startComfySetup();
    ok(p.calls.length === m && /about 7\.5 GB/.test(p.confirms[p.confirms.length - 1]), 'SET UP COMFYUI says the size first, and no means nothing starts', p.confirms);

    // Yes: the setup runs, the bar moves, and it ends set up.
    const polls = [
      { state: 'running', step: 5, steps: 8, stage: 'torch', stage_label: 'Getting PyTorch for your graphics card', percent: 31.5, done: 1610612736, total: 3221225472, message: 'Downloaded torch' },
      { state: 'running', step: 7, steps: 8, stage: 'model', stage_label: 'Getting the starter model', percent: 80, message: '' },
      { state: 'done', step: 8, steps: 8, percent: 100, note: '' },
    ];
    let polled = 0;
    p.routes['POST /comfy/setup'] = [202, { progress: polls[0], editable: true }];
    p.routes['GET /comfy/setup?progress=1'] = () => [200, { progress: polls[Math.min(polled++, polls.length - 1)], editable: true, log_path: '/data/comfyui/setup.log' }];
    await p.ctx.startComfySetup();
    const post = p.calls.find(c => c.method === 'POST' && c.url.endsWith('/comfy/setup'));
    eq(JSON.parse(post.body), { starter: 'sd15' }, 'it sends the starter model chosen');
    ok(e['comfy-progress'].style.display === '' && /^Step 5 of 8: Getting PyTorch/.test(e['comfy-progress-label'].textContent), 'the progress bar shows the step', e['comfy-progress-label'].textContent);
    ok(e['comfy-progress-bar'].style.width === '31.5%' && /1\.5 GB of 3\.0 GB · Downloaded torch/.test(e['comfy-progress-msg'].textContent), 'how far it is, and what it is doing', e['comfy-progress-msg'].textContent);
    ok(e['comfy-cancel-btn'].style.display === '' && e['comfy-setup-btn'].style.display === 'none' && e['comfy-starter-row'].style.display === 'none',
       'while it runs, only CANCEL');
    p.routes['GET /comfy/setup'] = [200, setupView({ plan: plan({ installed }), runner: { state: 'running', url: 'http://127.0.0.1:8189', idle_minutes: 10 } })];
    p.routes['GET /comfy/status'] = [200, managed({ installed: true, checkpoint: installed.starter, checkpoints: [installed.starter] })];
    ok(await until(() => /ComfyUI is set up/.test(e['comfy-setup-status'].textContent)), 'it ends saying ComfyUI is set up', e['comfy-setup-status'].textContent);
    await until(() => e['comfy-stop-btn'].style.display === '');
    ok(e['comfy-progress'].style.display === 'none' && e['comfy-setup-status'].dataset.tone === 'ok', 'the bar goes');
    ok(/Set up: ComfyUI 0\.48\.2 with PyTorch 2\.11\.0\+cu130 \(NVIDIA CUDA\)/.test(e['comfy-setup-info'].textContent) && /Running\. It stops after 10 minutes unused/.test(e['comfy-setup-info'].textContent),
       'the box shows what was set up, and that it is running', e['comfy-setup-info'].textContent);
    await until(() => p.opts().includes(installed.starter));
    eq(p.opts(), ['', installed.starter], 'its models fill the model list, with no TEST');
    ok(e['set-comfy-checkpoint'].value === installed.starter, 'with the starter model chosen');
  }

  // Set up: start, stop, open, set up again, remove.
  {
    const p = makePage();
    const run = { state: 'running', url: 'http://127.0.0.1:8189', idle_minutes: 10 };
    p.routes['GET /comfy/status'] = [200, managed({ installed: true, checkpoints: [installed.starter] })];
    p.routes['GET /comfy/setup'] = [200, setupView({ plan: plan({ installed }), runner: run })];
    await p.ctx.loadComfyPanel();
    await tick();
    const e = p.els;
    ok(e['comfy-stop-btn'].style.display === '' && e['comfy-open-btn'].style.display === '' && e['comfy-start-btn'].style.display === 'none',
       'running: STOP and OPEN COMFYUI, not START');
    ok(e['comfy-repair-btn'].style.display === '' && e['comfy-remove-btn'].style.display === '' && e['comfy-setup-btn'].style.display === 'none',
       'SET UP AGAIN and REMOVE, not SET UP COMFYUI');
    e['comfy-open-btn'].click();
    eq(p.opened, ['http://127.0.0.1:8189'], 'OPEN COMFYUI opens it');
    p.routes['POST /comfy/run'] = [200, { progress: idle, runner: { state: 'off' }, editable: true }];
    p.routes['GET /comfy/setup'] = [200, setupView({ plan: plan({ installed }), runner: { state: 'off' } })];
    await p.ctx.comfyRun('stop');
    const r = p.calls.find(c => c.url.endsWith('/comfy/run'));
    eq(JSON.parse(r.body), { action: 'stop' }, 'STOP asks the server to stop it');
    ok(/starts again by itself/.test(e['comfy-setup-status'].textContent) && e['comfy-start-btn'].style.display === '' && e['comfy-stop-btn'].style.display === 'none',
       'stopped: it says it comes back by itself, and START is offered');
    ok(/Not running\. It starts by itself when a picture is asked for/.test(e['comfy-setup-info'].textContent), 'the box says so too');

    p.routes['POST /comfy/setup'] = [202, { progress: { state: 'running', step: 1, steps: 8, percent: 0 }, editable: true }];
    p.routes['GET /comfy/setup?progress=1'] = [200, { progress: { state: 'done', percent: 100 }, editable: true }];
    await p.ctx.startComfySetup(true);
    const again = p.calls.filter(c => c.method === 'POST' && c.url.endsWith('/comfy/setup')).pop();
    eq(JSON.parse(again.body), { starter: 'sd15' }, 'SET UP AGAIN keeps the starter model it has, so nothing more is downloaded');
    ok(/Your models and pictures are kept/.test(p.confirms[p.confirms.length - 1]), 'and says the models and pictures are kept');
    await until(() => /ComfyUI is set up/.test(e['comfy-setup-status'].textContent));

    let n = p.calls.length;
    p.ctx.answers.push(false);
    await p.ctx.removeComfy();
    ok(p.calls.length === n, 'REMOVE asks first, and no removes nothing');
    p.routes['POST /comfy/remove'] = [200, setupView()];
    p.routes['GET /comfy/setup'] = [200, setupView()];
    p.routes['GET /comfy/status'] = [200, managed()];
    p.ctx.answers.push(true, false);
    await p.ctx.removeComfy();
    const rm = p.calls.find(c => c.url.endsWith('/comfy/remove'));
    eq(JSON.parse(rm.body), { everything: false }, 'yes, then keeping the models and pictures');
    ok(/models and pictures are kept/.test(e['comfy-setup-status'].textContent) && e['comfy-setup-btn'].style.display === '', 'it says so, and SET UP COMFYUI is back');
    p.ctx.answers.push(true, true);
    await p.ctx.removeComfy();
    eq(JSON.parse(p.calls.filter(c => c.url.endsWith('/comfy/remove')).pop().body), { everything: true }, 'or with them');
  }

  // A setup that fails, and one that is cancelled.
  {
    const p = makePage();
    p.routes['GET /comfy/status'] = [200, managed({ setup: { state: 'running', step: 6, steps: 8, percent: 60 } })];
    p.routes['GET /comfy/setup'] = [200, setupView({ progress: { state: 'running', step: 6, steps: 8, percent: 60 } })];
    p.routes['GET /comfy/setup?progress=1'] = [200, { progress: { state: 'error', message: 'The download stalled.' }, log_path: '/data/comfyui/setup.log' }];
    await p.ctx.loadComfyPanel();
    const e = p.els;
    ok(await until(() => /^Setup stopped: The download stalled\. What happened is in \/data\/comfyui\/setup\.log\.$/.test(e['comfy-setup-status'].textContent)),
       'a panel opened during a setup follows it, and a failure says why and where the log is', e['comfy-setup-status'].textContent);
    ok(e['comfy-setup-status'].dataset.tone === 'err', 'in red');
    p.routes['DELETE /comfy/setup'] = [200, { progress: { state: 'cancelled' } }];
    await p.ctx.cancelComfySetup();
    ok(p.calls.some(c => c.method === 'DELETE' && c.url.endsWith('/comfy/setup')), 'CANCEL asks the server to stop it');
    p.ctx._comfySetupEnded({ state: 'cancelled' });
    ok(/carries on from where it stopped/.test(e['comfy-setup-status'].textContent), 'and a cancelled setup can be carried on');
  }

  // From a phone; on a PC GobboNet cannot set it up on; the own mode.
  {
    const p = makePage();
    p.routes['GET /comfy/status'] = [200, managed({ editable: false, installed: true })];
    p.routes['GET /comfy/setup'] = [200, setupView({ editable: false, log_path: '', plan: plan({ installed, folder: '' }), runner: { state: 'running', url: 'http://127.0.0.1:8189' } })];
    await p.ctx.loadComfyPanel();
    await tick();
    const e = p.els;
    ok(['comfy-stop-btn', 'comfy-repair-btn', 'comfy-remove-btn', 'set-comfy-mode-gobbonet', 'set-comfy-mode-own'].every(id => e[id].disabled),
       'from a phone nothing can be changed');
    ok(e['comfy-open-btn'].style.display === 'none', 'and OPEN COMFYUI is not offered, since its address is the PC’s own');

    const q = makePage();
    q.routes['GET /comfy/status'] = [200, managed()];
    q.routes['GET /comfy/setup'] = [200, setupView({ plan: plan({ supported: false, problem: 'GobboNet cannot set ComfyUI up on an Intel Mac.', download_bytes: 0 }) })];
    await q.ctx.loadComfyPanel();
    await tick();
    ok(q.els['comfy-setup-btn'].disabled && /Intel Mac/.test(q.els['comfy-setup-info'].textContent) && /I already run ComfyUI myself/.test(q.els['comfy-setup-info'].textContent),
       'where it cannot be set up, it says why, and that the own mode still works');

    const r = makePage();
    r.routes['GET /comfy/status'] = [200, managed()];
    r.routes['GET /comfy/setup'] = [200, setupView()];
    await r.ctx.loadComfyPanel();
    await tick();
    r.els['set-comfy-mode-own'].checked = true;
    r.els['set-comfy-mode-gobbonet'].checked = false;
    r.els['set-comfy-mode-own'].listeners.change[0]();
    ok(r.els['comfy-own'].style.display === '' && r.els['comfy-managed'].style.display === 'none', 'choosing “I already run ComfyUI myself” shows the address instead');
    const own = makePage();
    own.routes['GET /comfy/status'] = [200, status()];
    await own.ctx.loadComfyPanel();
    await tick();
    ok(!own.calls.some(c => c.url.includes('/comfy/setup')), 'the own mode never asks about a setup');
  }
})();

console.log('\n=== E. presets (1.8.5) ===');
await (async () => {
  const until = async (cond) => { for (let i = 0; i < 400 && !cond(); i++) await new Promise(r => setTimeout(r, 5)); return cond(); };
  const tick = async () => { for (let i = 0; i < 4; i++) await new Promise(r => setTimeout(r, 0)); };
  const file = (name, folder, bytes, have) => ({ name, folder, bytes, license: 'Apache 2.0', license_url: 'https://example.invalid/apache',
    url: 'https://example.invalid/' + name, sha256: 'ab'.repeat(32), ...(have ? { have: true } : {}) });
  const presets = (have) => [
    { key: 'fast-sdxl', display: 'Fast SDXL (4 steps)', about: 'SDXL in 4 steps.', min_vram_gb: 8, steps: 4, size: 1024,
      files: [file('sd_xl_base_1.0.safetensors', 'checkpoints', 6938078334, true), file('sdxl_lightning_4step_lora.safetensors', 'loras', 393854592, have)] },
    { key: 'fast-sd15', display: 'Fast SD 1.5 (LCM)', about: 'SD 1.5 in 6 steps.', min_vram_gb: 0, steps: 6, size: 512,
      files: [file('v1-5-pruned-emaonly.safetensors', 'checkpoints', 4265146304, have)] },
    { key: 'flux2-klein-4b', display: 'FLUX.2 klein 4B', about: 'Small FLUX.2.', min_vram_gb: 8, steps: 4, size: 1024,
      files: [file('flux-2-klein-4b-fp8.safetensors', 'diffusion_models', 4070624520, have)] },
    { key: 'z-image-turbo', display: 'Z-Image Turbo', about: 'The most lifelike.', min_vram_gb: 16, steps: 8, size: 1024,
      files: [file('z_image_turbo_bf16.safetensors', 'diffusion_models', 12309866400, have)] },
  ];
  const more = 'https://docs.example.invalid/templates';
  const withPresets = (over = {}) => status({ presets: presets(false), choice: 'builtin', more_workflows_url: more, ...over });
  const optValues = (e) => e['comfy-preset'].children.map(o => o.value);

  // Your own ComfyUI: the list, the link, and which file goes where.
  {
    const p = makePage();
    p.routes['GET /comfy/status'] = [200, withPresets()];
    await p.ctx.loadComfyPanel();
    const e = p.els;
    eq(optValues(e), ['builtin', 'fast-sdxl', 'fast-sd15', 'flux2-klein-4b', 'z-image-turbo'], 'the built-in workflow and the four presets, in one list');
    ok(e['comfy-preset'].value === 'builtin' && e['comfy-ckpt-row'].style.display === '', 'the built-in one is chosen, with its model row');
    ok(e['comfy-more'].href === more && e['comfy-more'].style.display === '', 'MORE WORKFLOWS opens the page the server names');
    ok(!p.ctx.comfyFormChanged(), 'nothing to save yet');
    e['comfy-preset'].value = 'fast-sdxl';
    e['comfy-preset'].listeners.change.forEach(f => f());
    ok(e['comfy-ckpt-row'].style.display === 'none', 'a preset hides the model row: it brings its own');
    ok(e['comfy-workflow-summary'].style.display === 'none', 'and the box stops describing the workflow in use until SAVE');
    const hint = e['comfy-preset-hint'].textContent;
    ok(/SDXL in 4 steps/.test(hint) && /8 GB of graphics memory/.test(hint) && /models folders/.test(hint) && /Licence: Apache 2\.0/.test(hint), 'its hint says what it is, what card it wants, and its licence', hint);
    const files = e['comfy-preset-files'];
    ok(files.style.display === '' && files.children.length === 2 && /^models\/loras\/sdxl_lightning/.test(files.children[1].textContent)
       && files.children[1].children.some(c => c.href === 'https://example.invalid/sdxl_lightning_4step_lora.safetensors'), 'each file, its folder and where to get it', files.children.map(c => c.textContent));
    ok(p.ctx.comfyFormChanged(), 'a new choice is something to SAVE');
    p.routes['POST /comfy/settings'] = [200, withPresets()];
    p.routes['POST /comfy/preset'] = (opts) => [200, { ...withPresets({ choice: JSON.parse(opts.body).choice }), downloading: false }];
    p.routes['POST /comfy/test'] = [200, testOK];
    const res = await p.ctx.saveComfySettings();
    const order = p.calls.filter(c => c.method === 'POST').map(c => c.url.replace('http://127.0.0.1:8080', ''));
    ok(res.ok && order[0] === '/comfy/settings' && order[1] === '/comfy/preset', 'SAVE saves the settings, then the choice', order);
    eq(JSON.parse(p.calls.find(c => c.url.endsWith('/comfy/preset')).body), { choice: 'fast-sdxl' }, 'with the preset’s key');
    ok(e['comfy-preset'].value === 'fast-sdxl' && !p.ctx.comfyFormChanged(), 'and it stays chosen, with nothing left to save');
    ok(e['comfy-workflow-summary'].style.display === '', 'once saved, the box describes it again');
    ok(!p.calls.some(c => c.method === 'DELETE'), 'your own ComfyUI is never downloaded into');
  }

  // GobboNet's ComfyUI: sizes, the card, the download and its end.
  {
    const p = makePage();
    const base = { mode: 'gobbonet', enabled: true, installed: true };
    p.routes['GET /comfy/status'] = [200, withPresets(base)];
    p.routes['GET /comfy/setup'] = [200, { plan: { supported: true, gpu: { vram_gb: 12 }, installed: { comfyui_version: '0.48.2' } }, progress: { state: 'idle' }, editable: true }];
    await p.ctx.loadComfyPanel();
    await tick();
    const e = p.els;
    const label = (k) => e['comfy-preset'].children.find(o => o.value === k).textContent;
    ok(/376 MB to download/.test(label('fast-sdxl')) && /11\.5 GB to download/.test(label('z-image-turbo')), 'each says how much is still to download', [label('fast-sdxl'), label('z-image-turbo')]);
    e['comfy-preset'].value = 'z-image-turbo';
    e['comfy-preset'].listeners.change.forEach(f => f());
    ok(/16 GB of graphics memory and your card has 12 GB/.test(e['comfy-preset-hint'].textContent), 'a card too small for it is said plainly');
    e['comfy-preset'].value = 'flux2-klein-4b';
    e['comfy-preset'].listeners.change.forEach(f => f());
    const hint = e['comfy-preset-hint'].textContent;
    ok(/card’s 12 GB is enough/.test(hint) && /SAVE downloads 1 file \(3\.8 GB\)/.test(hint), 'one that fits says so, and what SAVE will download', hint);
    ok(e['comfy-preset-files'].style.display === 'none', 'no file list: GobboNet puts them in place');
    let dl = { state: 'running', preset: 'flux2-klein-4b', display: 'FLUX.2 klein 4B', file: 'flux-2-klein-4b-fp8.safetensors', done: 1073741824, total: 4070624520, percent: 26 };
    p.routes['POST /comfy/settings'] = [200, withPresets(base)];
    p.routes['POST /comfy/preset'] = [200, { ...withPresets({ ...base, choice: 'flux2-klein-4b', preset_download: dl }), downloading: true }];
    p.routes['GET /comfy/status'] = () => [200, withPresets({ ...base, choice: 'flux2-klein-4b', preset_download: dl })];
    const res = await p.ctx.saveComfySettings();
    ok(res.ok && res.downloading && /Downloading FLUX\.2 klein 4B’s files/.test(e['comfy-status'].textContent), 'SAVE starts the download and says so', e['comfy-status'].textContent);
    ok(e['comfy-preset-progress'].style.display === '' && /flux-2-klein-4b-fp8/.test(e['comfy-preset-progress-label'].textContent)
       && /1\.0 GB of 3\.8 GB/.test(e['comfy-preset-progress-msg'].textContent), 'the bar shows which file and how far', e['comfy-preset-progress-msg'].textContent);
    ok(!p.ctx.comfyFormChanged(), 'a download under way is not asked for again');
    p.routes['DELETE /comfy/preset'] = [200, withPresets(base)];
    e['comfy-preset-stop'].click();
    await tick();
    ok(p.calls.some(c => c.method === 'DELETE' && c.url.endsWith('/comfy/preset')), 'STOP DOWNLOADING asks the server to stop');
    const done = presets(false);
    done[2].files[0].have = true;
    dl = { ...dl, state: 'done', percent: 100 };
    p.routes['GET /comfy/status'] = () => [200, withPresets({ ...base, presets: done, choice: 'flux2-klein-4b', preset_download: dl })];
    ok(await until(() => /ready for pictures/.test(e['comfy-status'].textContent)), 'when it ends, the box says it is ready', e['comfy-status'].textContent);
    ok(e['comfy-preset-progress'].style.display === 'none' && /\(downloaded\)/.test(label('flux2-klein-4b')), 'the bar goes, and the preset is marked downloaded');
  }

  // A chosen preset missing files is downloaded again on SAVE; a failure says why.
  {
    const p = makePage();
    const base = { mode: 'gobbonet', enabled: true, installed: true, choice: 'fast-sd15' };
    p.routes['GET /comfy/status'] = [200, withPresets(base)];
    p.routes['GET /comfy/setup'] = [200, { plan: { supported: true, installed: {} }, progress: { state: 'idle' }, editable: true }];
    await p.ctx.loadComfyPanel();
    await tick();
    ok(p.ctx.comfyFormChanged(), 'a chosen preset still missing files has something for SAVE to do');
    p.routes['POST /comfy/settings'] = [200, withPresets(base)];
    p.routes['POST /comfy/preset'] = [200, { ...withPresets(base), downloading: false, note: 'There is not enough free space: it needs 4.5 GB.' }];
    const res = await p.ctx.saveComfySettings();
    ok(res.ok && /not enough free space/.test(e(p)['comfy-status'].textContent) && e(p)['comfy-status'].dataset.tone === 'err', 'no space: it says so in red');
    function e(q) { return q.els; }
  }

  // From a phone the list can be read, not changed; a page with no address shows no link.
  {
    const p = makePage();
    p.routes['GET /comfy/status'] = [200, withPresets({ editable: false, more_workflows_url: 'javascript:alert(1)' })];
    await p.ctx.loadComfyPanel();
    ok(p.els['comfy-preset'].disabled && p.els['comfy-preset-stop'].disabled, 'from a phone the list and STOP are read-only');
    ok(p.els['comfy-more'].style.display === 'none' && !p.els['comfy-more'].href, 'only an https address becomes the link');
  }

  // An older page with no list still saves.
  {
    const p = makePage('no-presets');
    p.routes['GET /comfy/status'] = [200, withPresets()];
    await p.ctx.loadComfyPanel();
    ok(!p.ctx.comfyFormChanged(), 'without the list, nothing to save is invented');
  }
})();

console.log('\n=== F. what a picture\'s prompt is written from (1.8.5) ===');
await (async () => {
  {
    const p = makePage();
    p.routes['GET /comfy/status'] = [200, status()];
    await p.ctx.loadComfyPanel();
    const e = p.els;
    ok(e['set-comfy-prompt-from'].value === 'card', 'a server that says nothing means the character, the persona and the message');
    ok(!p.ctx.comfyFormChanged(), 'which is not an unsaved change');
    e['set-comfy-prompt-from'].value = 'message';
    e['set-comfy-prompt-from'].listeners.change[0]();
    ok(p.ctx.comfyFormChanged(), 'choosing only the message is an unsaved change');
    p.routes['POST /comfy/settings'] = (opts) => [200, status({ ...JSON.parse(opts.body) })];
    const rc = await p.ctx.comfySaveWithConfig();
    const save = p.calls.find(c => c.url.endsWith('/comfy/settings') && c.method === 'POST');
    ok(rc.ok && save && JSON.parse(save.body).prompt_from === 'message', "CONFIG's SAVE sends it", save && save.body);
    ok(!p.ctx.comfyFormChanged() && e['set-comfy-prompt-from'].value === 'message', 'and afterwards the box shows it, with nothing left unsaved');
  }
  {
    const p = makePage();
    p.routes['GET /comfy/status'] = [200, status({ prompt_from: 'message', editable: false })];
    await p.ctx.loadComfyPanel();
    ok(p.els['set-comfy-prompt-from'].value === 'message' && p.els['set-comfy-prompt-from'].disabled, 'another device sees what is saved, and cannot change it');
  }
  {
    const p = makePage('no-presets');
    p.routes['GET /comfy/status'] = [200, status()];
    await p.ctx.loadComfyPanel();
    ok(p.ctx._comfyBody().prompt_from === 'card' && !p.ctx.comfyFormChanged(), 'an older page without the switch still saves the default');
  }
})();

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
