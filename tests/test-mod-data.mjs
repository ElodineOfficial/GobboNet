/**
 * #87: window.GobboNet.modData, where a mod keeps what should outlive this
 * browser's site data.
 *
 * Run for real: js/04-state.js and js/19-extensions.js whole, with
 * applyLoadedState / buildStateMeta out of js/05-persistence.js,
 * redactedStateMeta / metaFingerprint out of js/06-state-sync.js, and
 * exportData / importData / purgeData from js/21-data.js.
 */
import fs from 'fs';
import vm from 'vm';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = f => fs.readFileSync(`${ROOT}/${f}`, 'utf8');
const PERSIST = read('js/05-persistence.js'), SYNC = read('js/06-state-sync.js'), CODE = read('js/23-card-code.js');
let pass = 0, fail = 0;
const ok = (c, l, extra) => { if (c) { pass++; console.log('  ✓ ' + l); } else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + JSON.stringify(extra) : '')); } };
const eq = (a, b, l) => ok(JSON.stringify(a) === JSON.stringify(b), l, { got: a, want: b });
const slice = (src, from, to) => {
  const a = src.indexOf(from), b = src.indexOf(to, a + from.length);
  if (a < 0 || b < 0) throw new Error('not found: ' + from);
  return src.slice(a, b);
};
const threw = (fn, name) => { try { fn(); return false; } catch (e) { return e.name === name; } };

function page({ confirm = true } = {}) {
  const seen = { saves: 0, asked: [], file: null, undo: null };
  const el = () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, textContent: '', value: '' });
  const ctx = {
    console: { log() {}, warn() {}, error() {} },
    window: { location: { origin: 'http://local' }, addEventListener() {} },
    document: { getElementById: el, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    location: { search: '' }, IS_SERVED: false, setTimeout: () => 0, clearTimeout() {},
    confirm: q => { seen.asked.push(q); return confirm; }, alert() {},
    FileReader: class { readAsText(f) { this.onload({ target: { result: f.text } }); } },
  };
  vm.createContext(ctx);
  vm.runInContext(read('js/04-state.js'), ctx);
  vm.runInContext('var stateLoading = false, storageLoadFailed = false, legacyBrowserRecovery = null, storageRecoveryMessage = "";', ctx);
  vm.runInContext(slice(PERSIST, 'function applyLoadedState(saved)', '// Async loader.'), ctx);
  vm.runInContext(slice(PERSIST, 'function buildStateMeta()', '// The blob without `threads`'), ctx);
  vm.runInContext(slice(SYNC, 'function syncFingerprint()', '/**\n * Fingerprint one conversation'), ctx);
  vm.runInContext(slice(SYNC, 'function metaFingerprint(', '/** Strip the runtime-only'), ctx);
  vm.runInContext(slice(SYNC, 'function redactedStateMeta()', '/* -- Addressability'), ctx);
  vm.runInContext(slice(CODE, 'function neutralizeUntrustedCode(', '/**\n * Strip code off'), ctx);
  vm.runInContext(read('js/19-extensions.js'), ctx);
  vm.runInContext(read('js/21-data.js'), ctx);
  Object.assign(ctx, {
    saveState: () => { seen.saves++; }, render() {}, applyExtensions() {}, closeDataManager() {},
    wipeLocalStorageAll: async () => [], undoable: o => { seen.undo = o; },
    downloadJSON: o => { seen.file = JSON.parse(JSON.stringify(o)); },
  });
  return {
    ctx, seen, api: ctx.window.GobboNet.modData,
    run: s => vm.runInContext(s, ctx),
    import: o => { ctx.importData({ files: [{ text: JSON.stringify(o) }], value: 'x' }, 'all'); },
  };
}

console.log('\n=== A. get, set, remove ===');
{
  const p = page();
  ok(p.api.get('lewddite') === null, 'nothing kept: null');
  const mine = { tags: ['slow'] };
  p.api.set('lewddite', mine);
  eq(p.api.get('lewddite'), { tags: ['slow'] }, 'what was set comes back');
  ok(p.seen.saves === 1, 'and was saved');
  mine.tags.push('x'); p.api.get('lewddite').tags.push('y');
  eq(p.api.get('lewddite'), { tags: ['slow'] }, 'changing either copy changes nothing kept');
  p.api.set('lewddite', { tags: ['slow'] });
  ok(p.seen.saves === 1, 'setting the same again neither saves nor syncs');
  p.api.set('other', 5);
  ok(p.api.remove('lewddite') === true && p.api.get('lewddite') === null && p.api.get('other') === 5, 'remove forgets one mod only');
  ok(p.api.remove('lewddite') === false && p.seen.saves === 3, 'removing nothing saves nothing');
}

console.log('\n=== B. what is refused, and leaves what was kept alone ===');
{
  const p = page();
  p.api.set('m', 'kept');
  for (const id of ['', '__proto__', 'My Mod', '../x', 'a..b', 'a'.repeat(65), undefined, 5]) {
    ok(threw(() => p.api.set(id, 1), 'TypeError') && threw(() => p.api.get(id), 'TypeError') &&
       threw(() => p.api.remove(id), 'TypeError'), 'bad id: ' + String(id).slice(0, 20));
  }
  ok(p.api.get('constructor') === null && p.api.get('m') === 'kept', 'a name every object has is not taken for data');
  for (const v of [undefined, null, () => 1, NaN]) ok(threw(() => p.api.set('m', v), 'TypeError'), 'nothing to keep: ' + String(v));
  const loop = {}; loop.loop = loop;
  ok(threw(() => p.api.set('m', loop), 'TypeError'), 'a cycle');
  for (const v of [{ score: NaN }, { cb: () => 1 }, { a: undefined }, { deep: [{ ok: 1 }, Infinity] }]) {
    ok(threw(() => p.api.set('m', v), 'TypeError'), 'nested, which JSON would quietly change: ' + Object.keys(v)[0]);
  }
  ok(p.api.get('m') === 'kept', 'and a refused set leaves what was kept alone');
  ok(threw(() => p.api.set('m', 'x'.repeat(256 * 1024)), 'RangeError'), 'one mod over its limit');
  for (let i = 0; i < 8; i++) p.api.set('big' + i, 'x'.repeat(256 * 1024 - 10));
  ok(threw(() => p.api.set('big8', 'x'.repeat(200 * 1024)), 'RangeError'), 'all mods over theirs');
  p.api.set('big0', 'small');
  ok(p.api.get('big0') === 'small' && p.api.get('m') === 'kept', 'making one smaller still works at the limit');
  const saves = p.seen.saves;
  p.run('stateLoading = true');
  ok(threw(() => p.api.set('m', 1), 'Error') && threw(() => p.api.remove('m'), 'Error'), 'still loading: says so');
  p.run('stateLoading = false; storageLoadFailed = true');
  ok(threw(() => p.api.set('m', 1), 'Error'), 'history could not be read: says so');
  // The order matters: an absent id used to answer false before anyone checked
  // whether the store could be written, and false cannot be told from "not kept".
  ok(threw(() => p.api.remove('nosuch'), 'Error'),
     'removing an absent id from an unwritable store says so too, rather than answering false');
  ok(p.seen.saves === saves && p.api.get('m') === 'kept', 'nothing was changed');
  p.run('storageLoadFailed = false');
  {
    const fat = 'x'.repeat(256 * 1024 + 10);
    p.run('state.modData = { fat0: ' + JSON.stringify(fat) + ', fat1: ' + JSON.stringify(fat) +
          ', fat2: ' + JSON.stringify(fat) + ', fat3: ' + JSON.stringify(fat) +
          ', fat4: ' + JSON.stringify(fat) + ', fat5: ' + JSON.stringify(fat) +
          ', fat6: ' + JSON.stringify(fat) + ', fat7: ' + JSON.stringify(fat) + ' }');
    let msg = '';
    try { p.api.set('tiny', 1); } catch (e) { msg = e.message; }
    ok(/fat0, fat1, fat2, fat3, fat4, fat5, fat6, fat7 are each over/.test(msg) && !/alone/.test(msg),
       'several mods over the per-mod limit are named as each over it', msg);
    const mid = 'x'.repeat(256 * 1024 - 10);
    p.run('state.modData = { fat0: ' + JSON.stringify(fat) +
          ', pad1: ' + JSON.stringify(mid) + ', pad2: ' + JSON.stringify(mid) +
          ', pad3: ' + JSON.stringify(mid) + ', pad4: ' + JSON.stringify(mid) +
          ', pad5: ' + JSON.stringify(mid) + ', pad6: ' + JSON.stringify(mid) +
          ', pad7: ' + JSON.stringify(mid) + ', pad8: ' + JSON.stringify(mid) + ' }');
    msg = '';
    try { p.api.set('tiny', 1); } catch (e) { msg = e.message; }
    ok(/fat0 is over \d+ on its own/.test(msg) && !/are each over/.test(msg),
       'one mod over the per-mod limit is named as over it on its own', msg);
  }
  const re = s => /regexp\.MustCompile\(`(\^\[a-z0-9\]\[.*?)`\)|MOD_DATA_ID = \/(.*?)\/;/.exec(s).slice(1).find(Boolean);
  eq(re(read('js/04-state.js')), re(read('internal/mods/mods.go')), 'the shape is what the server takes for a mod folder');
  // The shape is only half of ValidID; the other half is "no ..", which no
  // regex above can say. Hold both sides to it, so neither can drift alone.
  ok(read('internal/mods/mods.go').indexOf(`strings.Contains(id, "..")`) > 0, 'the server still refuses a ".." in an id');
  ok(p.run('_modDataIdOk("a..b")') === false && p.run('_modDataIdOk("a.b")') === true &&
     p.run('_modDataIdOk("good")') === true, 'and so does the page');
}

console.log('\n=== C. storage and sync ===');
{
  const a = page();
  const before = a.run('metaFingerprint(redactedStateMeta())');
  a.api.set('lewddite', { tags: ['slow'] });
  ok(a.run('metaFingerprint(redactedStateMeta())') !== before, 'a change is one the sync sees');
  const wire = JSON.parse(a.run('JSON.stringify(redactedStateMeta())'));
  eq(wire.modData, { lewddite: { tags: ['slow'] } }, 'it goes to the PC');
  ok(!('lewddite' in wire.settings), 'and not among the settings');
  const b = page();
  ok(b.ctx.applyLoadedState({ ...wire, threads: [] }) !== false, 'a cleared browser takes the PC\'s copy');
  eq(b.api.get('lewddite'), { tags: ['slow'] }, 'and the mod finds its settings');
  b.ctx.applyLoadedState({ threads: [], settings: {} });
  ok(b.api.get('lewddite') === null, 'another history without any does not inherit them');
  for (const bad of [[1], 'x', null, 7]) {
    b.ctx.applyLoadedState({ threads: [], modData: bad });
    eq(b.run('state.modData'), {}, 'malformed: ' + JSON.stringify(bad));
  }
  b.ctx.applyLoadedState(JSON.parse('{"threads":[],"modData":{"__proto__":{"x":1},"Bad Id":1,"a..b":1,"good":2}}'));
  eq(b.run('state.modData'), { good: 2 }, 'only mod ids are taken');
  const boot = read('js/24-boot.js');
  ok(boot.indexOf('await checkServerStateOnBoot()') > 0 && boot.indexOf('await checkServerStateOnBoot()') < boot.indexOf('applyExtensions()'),
     'mods load after the PC\'s copy has been taken');
}

console.log('\n=== D. backup and PURGE ALL ===');
{
  const a = page();
  a.api.set('lewddite', { tags: ['slow'] });
  a.ctx.exportData('all');
  eq(a.seen.file.modData, { lewddite: { tags: ['slow'] } }, 'the full backup has it');
  const b = page();
  b.api.set('gone', 1);
  b.import(a.seen.file);
  eq(b.run('state.modData'), { lewddite: { tags: ['slow'] } }, 'importing it replaces what was here');
  ok(/mod data/.test(b.seen.asked[0]), 'and the question says so');
  const old = { ...a.seen.file }; delete old.modData;
  b.import(old);
  eq(b.api.get('lewddite'), { tags: ['slow'] }, 'a backup from before mod data leaves it alone');
  await b.ctx.purgeData('all');
  eq(b.run('state.modData'), {}, 'PURGE ALL clears it');
  ok(/mods have saved/.test(b.seen.asked.at(-1)), 'and says it will');
  b.seen.undo.undo();
  eq(b.api.get('lewddite'), { tags: ['slow'] }, 'UNDO puts it back');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
