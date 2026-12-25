/**
 * Discord request (11 Dec 2026): split the character editor, then CONFIG,
 * into Standard (always there, folds) and Advanced.
 *
 *   A. the folding helpers (js/18-utils.js), run for real: a person's choice
 *      is remembered, a fold or unfold from code is not, storage that throws
 *      is tolerated, revealCollapsed opens every folded section around a box;
 *   B. the character editor: two sections, what sits in each, and every id
 *      it had before is still there exactly once;
 *   C. Advanced's "On here: ..." line, run for real;
 *   D. the wiring: editCard, the Compression Model menu, CONFIG, the tour
 *      and GO TO AUTO REROLL.
 *   E. MODS's sections fold the same way (Eli, 22 Dec 2026): the markup, the
 *      shared heading rules, and initModsSections run for real.
 *
 * The browser side (real <details>, real toggle events) is checked by the
 * console snippet shipped with this change.
 */
import fs from 'fs';
import vm from 'vm';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const HTML = read('chat.html');
const UTILS = read('js/18-utils.js');
const CARDS = read('js/15-cards.js');
const GEN = read('js/03-generation.js');
const TOUR = read('js/25-tutorial.js');
const CSS = read('css/18-config-sections.css');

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

// A fake <details>: setting open queues a toggle event, as a browser does.
class FakeDetails extends EventTarget {
  constructor(open, parent) { super(); this._open = !!open; this.parentElement = parent || null; this.tagName = 'DETAILS'; }
  get open() { return this._open; }
  set open(v) {
    v = !!v; if (v === this._open) return;
    this._open = v;
    queueMicrotask(() => this.dispatchEvent(new Event('toggle')));
  }
  closest(sel) {
    for (let n = this; n; n = n.parentElement) if (sel === 'details' && n.tagName === 'DETAILS') return n;
    return null;
  }
}
class FakeEl {
  constructor(parent) { this.parentElement = parent; this.tagName = 'DIV'; }
  closest(sel) { return FakeDetails.prototype.closest.call(this, sel); }
}
const tick = () => new Promise(r => setTimeout(r, 0));

function harness(store, throwing) {
  const localStorage = {
    getItem(k) { if (throwing) throw new Error('denied'); return k in store ? store[k] : null; },
    setItem(k, v) { if (throwing) throw new Error('denied'); store[k] = String(v); },
  };
  const ctx = vm.createContext({ localStorage, console });
  vm.runInContext(slice(UTILS, 'function sectionSetOpen', '/* ====', 'the folding helpers'), ctx);
  return ctx;
}

console.log('\n=== A. folding helpers ===');
{
  const store = {};
  const h = harness(store);
  const d = new FakeDetails(true);
  h.sectionRemember(d, 'k.std');
  d.open = false; await tick();
  ok(store['k.std'] === '0', 'folding it by hand is remembered', JSON.stringify(store));
  d.open = true; await tick();
  ok(store['k.std'] === '1', 'and unfolding it');
  h.sectionSetOpen(d, false); await tick();
  ok(d.open === false && store['k.std'] === '1', 'folding it from code is not remembered');
  h.sectionSetOpen(d, true); await tick();
  ok(d.open === true && store['k.std'] === '1', 'nor unfolding it from code');
  d.open = false; await tick();
  ok(store['k.std'] === '0', 'a hand toggle after a code one is still remembered');
  h.sectionRemember(d, 'k.other');
  d.open = true; await tick();
  ok(!('k.other' in store) && store['k.std'] === '1', 'wiring twice does not add a second listener or key');

  const e = new FakeDetails(false);
  h.sectionRestore(e, 'k.none', true);
  ok(e.open === true, 'never touched: takes the default (open)');
  const f = new FakeDetails(true);
  h.sectionRestore(f, 'k.none', false);
  ok(f.open === false, 'never touched: takes the default (closed)');
  store['k.saved'] = '0';
  const g = new FakeDetails(true);
  h.sectionRemember(g, 'k.saved');
  h.sectionRestore(g, 'k.saved', true); await tick();
  ok(g.open === false && store['k.saved'] === '0', 'left folded: comes back folded, and restoring is not a new choice');
  store['k.junk'] = 'maybe';
  const j = new FakeDetails(false);
  h.sectionRestore(j, 'k.junk', true);
  ok(j.open === true, 'an unreadable stored value falls back to the default');

  const th = harness({}, true);
  const t = new FakeDetails(false);
  let threw = null;
  try { th.sectionRemember(t, 'k'); th.sectionRestore(t, 'k', true); t.open = false; await tick(); } catch (x) { threw = x; }
  ok(!threw && t.open === false, 'storage that throws is tolerated', threw);

  const outer = new FakeDetails(false);
  const inner = new FakeDetails(false, new FakeEl(outer));
  const box = new FakeEl(new FakeEl(inner));
  const s2 = {};
  const h2 = harness(s2);
  h2.sectionRemember(outer, 'k.outer'); h2.sectionRemember(inner, 'k.inner');
  h2.revealCollapsed(box); await tick();
  ok(outer.open && inner.open, 'revealCollapsed opens every folded section around a box');
  ok(Object.keys(s2).length === 0, 'and that is not remembered as a choice', JSON.stringify(s2));
  let t2 = null;
  try { h2.revealCollapsed(null); h2.revealCollapsed(new FakeEl(null)); } catch (x) { t2 = x; }
  ok(!t2, 'nothing around it, or no box: no error', t2);
}

console.log('\n=== B. the character editor ===');
const ED = slice(HTML, 'id="card-editor"', 'class="modal-actions"', 'the card editor');
const STD = slice(ED, 'id="card-sec-standard"', 'id="card-sec-advanced"', 'Standard');
const ADV = ED.slice(ED.indexOf('id="card-sec-advanced"'));
{
  ok(/<details class="card-section card-standard" id="card-sec-standard" data-card-section="standard" open>\s*<summary class="card-section-title" id="card-h-standard">Standard/.test(ED),
     'Standard is a <details> that starts open, headed Standard');
  ok(/<details class="card-section card-advanced" id="card-sec-advanced" data-card-section="advanced">\s*<summary class="card-section-title" id="card-h-advanced">Advanced/.test(ED),
     'Advanced is a <details> that starts closed, headed Advanced');
  ok(/id="card-adv-inuse"/.test(slice(ADV, '<summary', '</summary>', 'Advanced summary')), "Advanced's heading holds the On here line");
  ok((ED.match(/<details/g) || []).length === 2 && (ED.match(/<\/details>/g) || []).length === 2, 'two sections, both closed off');
  const balanced = (src) => (src.match(/<div\b/g) || []).length === (src.match(/<\/div>/g) || []).length;
  const stdBody = STD.slice(0, STD.lastIndexOf('</details>'));
  const advBody = ADV.slice(0, ADV.lastIndexOf('</details>'));
  ok(stdBody.length > 0 && advBody.length > 0 && balanced(stdBody) && balanced(advBody),
     'no <div> crosses a section edge (each opens and closes inside one)');
  const inStd = ['card-name', 'card-avatar', 'card-bg', 'card-textcolor', 'card-style', 'card-personality', 'card-greeting',
    'card-alt-greetings', 'card-lore-toggle', 'card-preferred-model', 'card-starting-lore', 'card-rag-storybook', 'card-rag-words', 'card-memory-list'];
  const inAdv = ['card-lore-model', 'card-lore-prompt-group', 'card-code-enabled', 'card-custom-code', 'card-tools-enabled',
    'card-context-limit', 'card-smart-limit-enabled', 'card-thinking-enabled', 'card-truncate-from', 'card-temperature',
    'card-top-p', 'card-dry-mult', 'card-banned-phrases', 'card-logit-strength', 'card-auto-reroll-group'];
  const has = (src, id) => src.includes('id="' + id + '"');
  ok(inStd.every(id => has(STD, id)), 'Standard: who, how they look, what they know', inStd.filter(id => !has(STD, id)));
  ok(inAdv.every(id => has(ADV, id)), 'Advanced: lore tuning, custom code, context, samplers, Auto Reroll', inAdv.filter(id => !has(ADV, id)));
  ok(ADV.indexOf('id="card-lore-model"') < ADV.indexOf('id="card-lore-prompt-group"') && ADV.indexOf('id="card-lore-prompt-group"') < ADV.indexOf('id="card-custom-code"'),
     'Compression Model and the lore prompt open Advanced');
  const OLD = ["card-editor", "card-name", "card-avatar-preview", "card-avatar", "card-bg-preview", "card-bg", "card-textcolor", "card-textcolor-hex", "card-dialogcolor", "card-dialogcolor-hex", "card-color-preview", "card-style", "card-carousel-enabled", "carousel-toggle-label", "carousel-body", "card-carousel-prompts", "tip-carousel", "carousel-mode-random", "carousel-mode-sequential", "carousel-counter", "card-personality", "card-greeting", "tip-greeting", "card-alt-greetings-enabled", "alt-greetings-toggle-label", "alt-greetings-body", "card-alt-greetings", "tip-alt-greetings", "alt-greetings-counter", "card-lore-toggle", "card-preferred-model-group", "card-preferred-model", "tip-preferred-model", "card-preferred-model-note", "card-lore-model", "tip-lore-model", "tip-lore-model-cost", "card-starting-lore", "tip-starting-lore", "card-lore-prompt-group", "card-lore-prompt-custom", "card-lore-prompt-body", "card-lore-prompt", "tip-lore-prompt", "card-rag-storybook", "tip-storybook", "storybook-readout", "card-rag-words", "tip-rag-words", "card-memory-group", "card-memory-list", "card-memory-input", "card-memory-files", "tip-memory-files", "card-memory-readout", "card-code-enabled", "card-custom-code", "tip-card-code", "card-tools-enabled", "tip-card-tools", "card-code-status", "card-context-limit", "card-ctx-hint", "card-smart-limit-tokens", "card-smart-limit-enabled", "card-thinking-enabled", "tip-thinking", "tip-context-budget", "card-ctx-input-pct", "card-ctx-reply-pct", "card-ctx-land-pct", "card-ctx-keep-pct", "card-budget-hint", "card-truncate-from", "tip-truncate-from", "card-temperature", "card-temp-val", "card-min-p", "card-minp-val", "card-top-k", "card-top-p", "card-topp-val", "card-repeat-penalty", "card-rep-val", "card-repeat-last-n", "tip-xtc-dry", "card-xtc-prob", "card-xtc-prob-val", "card-xtc-threshold", "card-xtc-threshold-val", "card-dry-mult", "card-dry-mult-val", "tip-dry", "card-banned-phrases", "tip-banned", "banned-phrases-readout", "banned-reroll-pointer", "card-logit-strength", "card-logit-strength-val", "card-auto-reroll-group", "card-auto-reroll-enabled", "tip-auto-reroll", "card-auto-reroll-words", "card-auto-reroll-max", "card-auto-reroll-note"];
  const ids = [...ED.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  const missing = OLD.filter(id => !ids.includes(id));
  ok(OLD.length > 90 && missing.length === 0, `all ${OLD.length} ids the editor had are still there`, missing);
  const twice = OLD.filter(id => ids.filter(x => x === id).length !== 1);
  ok(twice.length === 0, 'each exactly once', twice);
  // 1.8.5 adds the character's voice, in Standard beside its model.
  const added = ids.filter(id => !OLD.includes(id) && !['card-voice', 'card-voice-group', 'card-voice-try'].includes(id)).sort();
  ok(JSON.stringify(added) === JSON.stringify(['card-adv-inuse', 'card-h-advanced', 'card-h-standard', 'card-sec-advanced', 'card-sec-standard']),
     'only the two sections, their headings and the On here line were added', added);
  ok(has(STD, 'card-voice-group') && STD.indexOf('id="card-preferred-model-group"') < STD.indexOf('id="card-voice-group"'),
     "1.8.5: the character's voice sits in Standard, under its model");
  ok((HTML.match(/id="card-editor"/g) || []).length === 1, 'still one editor');
}

console.log('\n=== C. "On here" under Advanced ===');
{
  const els = {};
  const doc = { getElementById: (id) => els[id] || null, querySelectorAll: () => [] };
  const ctx = vm.createContext({ document: doc, console });
  vm.runInContext(slice(CARDS, 'const CARD_SECTION_KEY', 'function editCard(', 'the card sections block'), ctx);
  const set = (id, o) => { els[id] = Object.assign({ value: '', checked: false }, o); };
  for (const id of ['card-lore-model', 'card-lore-prompt-custom', 'card-code-enabled', 'card-tools-enabled', 'card-context-limit',
    'card-smart-limit-enabled', 'card-banned-phrases', 'card-auto-reroll-enabled', 'card-adv-inuse']) set(id, {});
  set('card-thinking-enabled', { checked: true });
  set('card-truncate-from', { value: 'oldest' });
  ctx.updateCardAdvancedInUse();
  ok(els['card-adv-inuse'].textContent === '', 'a card left alone shows nothing', els['card-adv-inuse'].textContent);
  els['card-code-enabled'].checked = true;
  els['card-auto-reroll-enabled'].checked = true;
  ctx.updateCardAdvancedInUse();
  ok(els['card-adv-inuse'].textContent === 'On here: custom code, auto reroll', 'custom code and auto reroll are named', els['card-adv-inuse'].textContent);
  Object.assign(els['card-lore-model'], { value: 'qwen.gguf' });
  els['card-lore-prompt-custom'].checked = true;
  els['card-tools-enabled'].checked = true;
  els['card-context-limit'].value = '8192';
  els['card-smart-limit-enabled'].checked = true;
  els['card-thinking-enabled'].checked = false;
  els['card-truncate-from'].value = 'middle';
  els['card-banned-phrases'].value = 'shivers down';
  ctx.updateCardAdvancedInUse();
  ok(els['card-adv-inuse'].textContent === 'On here: compression model, own lore prompt, custom code, card tools, context limit, reply cap, thinking off, drops from the middle, banned phrases, auto reroll',
     'everything that changes how the card behaves is named', els['card-adv-inuse'].textContent);
  els['card-context-limit'].value = '0';
  els['card-banned-phrases'].value = '   ';
  ctx.updateCardAdvancedInUse();
  ok(!/context limit|banned phrases/.test(els['card-adv-inuse'].textContent), 'a zero limit and blank phrases are not "on"');
  delete els['card-adv-inuse'];
  let t = null; try { ctx.updateCardAdvancedInUse(); } catch (x) { t = x; }
  ok(!t, 'no line to write to: no error', t);
}

console.log('\n=== D. wiring ===');
{
  ok(/loadCardMemoryEditor\(card\);\s*try \{ cardSectionsOnOpen\(\); \}/.test(CARDS), 'editCard sets the sections once every field is filled');
  ok(/sectionRestore\(det, CARD_SECTION_KEY \+ name, name !== 'advanced'\)/.test(CARDS), 'Standard opens by default, Advanced stays folded');
  ok(/adv\.addEventListener\('input', updateCardAdvancedInUse\)/.test(CARDS) && /adv\.addEventListener\('change', updateCardAdvancedInUse\)/.test(CARDS),
     'the On here line follows edits under Advanced');
  ok(/sel\.value = want;\s*[^\n]*\n?\s*(?:try \{ )?updateCardAdvancedInUse\(\)/.test(CARDS) || /sel\.value = want;[\s\S]{0,200}updateCardAdvancedInUse\(\)/.test(CARDS),
     'and the Compression Model menu, which is filled after the fact');
  ok(/revealCollapsed\(el\)/.test(TOUR) && TOUR.indexOf('revealCollapsed(el)') < TOUR.indexOf('el.scrollIntoView', TOUR.indexOf('revealCollapsed(el)') - 400),
     'the tour opens a folded section before pointing into it');
  const go = slice(GEN, 'function goToAutoReroll', '\n}\n', 'goToAutoReroll');
  ok(go.indexOf('revealCollapsed(g)') > 0 && go.indexOf('revealCollapsed(g)') < go.indexOf('scrollIntoView'), 'GO TO AUTO REROLL opens Advanced first');
  ok(/\.cfg-section > summary,\s*\.card-section > summary/.test(CSS), 'CONFIG and the editor share one heading style');
  ok(/\.card-section-inuse:empty\s*\{[^}]*display:\s*none/.test(CSS), 'an empty On here line takes no room');
  const CONFIG = slice(HTML, 'id="settings-modal"', '<div class="modal-actions">', 'CONFIG');
  ok((CONFIG.match(/<details class="cfg-section cfg-standard" id="cfg-[a-z]+" data-cfg-section="[a-z]+" open>/g) || []).length === 4,
     'CONFIG: the four standard sections fold and start open');
  ok(/<details class="cfg-section cfg-advanced" id="cfg-advanced" data-cfg-section="advanced">/.test(CONFIG), 'CONFIG: Advanced starts folded, as before');
}

console.log('\n=== E. MODS folds like CONFIG (Eli, 22 Dec 2026) ===');
{
  const EXT = read('js/19-extensions.js');
  const mods = slice(HTML, 'id="ext-modal"', '<div class="modal-actions">', 'MODS');
  const want = ['mods', 'themes', 'endorsed', 'styles', 'scripts', 'macros', 'loaded'];
  const got = [...mods.matchAll(/<details class="(ext-section|ext-status-panel)"[^>]*data-mods-section="([a-z]+)"[^>]*>\n\s*<summary class="(ext-section-header|ext-status-header)">/g)].map(m => m[2]);
  ok(got.join(',') === want.join(','), 'every MODS section is a <details> whose heading folds it', got.join(','));
  ok(!/<div class="ext-section"/.test(mods) && !/<div class="ext-status-panel"/.test(mods), 'no MODS section is left that cannot fold');
  ok(/data-mods-section="loaded">/.test(mods) && (mods.match(/data-mods-section="[a-z]+"[^>]*\sopen>/g) || []).length === 6,
     'LOADED EXTENSIONS starts folded, the other six open');
  ok(['mods-section', 'themes-section', 'endorsed-section', 'ext-status-panel'].every(id => new RegExp(`<details [^>]*id="${id}"`).test(mods)),
     'the sections keep their ids, which themes style');
  ok(/\.ext-section > summary,\s*\.ext-status-panel > summary \{ cursor: pointer; list-style: none; \}/.test(CSS)
     && /\.ext-section\[open\] > summary::before,\s*\.ext-status-panel\[open\] > summary::before \{ content: "\\25BE"; \}/.test(CSS),
     'MODS uses CONFIG\'s own ▸ ▾ heading rules');

  // initModsSections, run for real with the helpers above.
  const store = { 'gobbonet.mods.open.themes': '0' };
  const h = harness(store);
  const dets = want.map(n => { const d = new FakeDetails(true); d.getAttribute = (k) => (k === 'data-mods-section' ? n : null); return d; });
  const modal = { querySelectorAll: () => dets };
  h.document = { getElementById: (id) => (id === 'ext-modal' ? modal : null) };
  vm.runInContext(slice(EXT, "const MODS_SECTION_KEY", 'function openExtensions', 'the MODS sections'), h);
  h.initModsSections(); await tick();
  const open = Object.fromEntries(want.map((n, i) => [n, dets[i].open]));
  ok(open.themes === false && open.loaded === false && open.mods && open.endorsed && open.styles && open.scripts && open.macros,
     'opening MODS folds each section as it was left, LOADED EXTENSIONS folded the first time', JSON.stringify(open));
  ok(Object.keys(store).length === 1, 'and restoring them is not remembered as a choice', JSON.stringify(store));
  dets[0].open = false; await tick();
  ok(store['gobbonet.mods.open.mods'] === '0', 'folding YOUR MODS by hand is remembered on this device');
  ok(/initModsSections\(\);\s*const modal = document\.getElementById\('ext-modal'\);/.test(EXT), 'openExtensions folds them before the panel shows');
  ok(/btn\('OPEN MODS', \(\) => \{ box\.hidden = true; openExtensions\(\); _modsReveal\('mods-list'\); \}\)/.test(EXT),
     'OPEN MODS after a mod broke unfolds YOUR MODS, where the broken mod is');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
