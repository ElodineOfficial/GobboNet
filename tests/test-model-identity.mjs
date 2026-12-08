/**
 * The page's side of the 1.8.2 catalogue (item 4).
 *
 * The server identifies a model from its file (internal/models) and the page
 * looks the result up in MODEL_REGISTRY (js/01-config.js) for a name and a
 * hint. Held here:
 *
 *   A. Every id the server gives a catalogue model has a registry entry, so
 *      none of them shows a generic name and hint -- Gemma 4's whole line,
 *      Ministral 3 (Tekken), Qwen3.8, Muse Glimmer, GLM-4.7-Flash and both
 *      finetunes.
 *   B. The registry gives the name and hint; the numbers are the server's.
 *      active-model.json carries the context the engine was started with and
 *      the model's own maximum, and those win over the registry's family-wide
 *      guess -- which used to let a card's Auto budget ask an engine started
 *      at 8K (Gemma 4 31B, Qwen3.6) for 16K. The registry entry itself is
 *      never written to.
 *   C. The filename fallback (identifyModelFromFilename, used when there is
 *      no server to ask) agrees with the server on the new models.
 *   D. Muse has no stop strings: its message markers come mid-turn, and the
 *      server parses them, as it does Harmony's.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra ? '\n      ' + extra : '')); }
};
const eq = (a, b, l) => ok(JSON.stringify(a) === JSON.stringify(b), l,
  `got:  ${JSON.stringify(a)}\n      want: ${JSON.stringify(b)}`);

const fnBody = (src, sig, file) => {
  const a = src.indexOf(sig);
  if (a < 0) { console.error(`could not locate ${sig} in ${file}`); process.exit(1); }
  return src.slice(a, src.indexOf('\n}\n', a) + 2);
};

const CONFIG = read('js/01-config.js');
const MODEL = read('js/02-model.js');
const GEN = read('js/03-generation.js');
const SYNC = read('js/06-state-sync.js');

const registrySrc = CONFIG.slice(CONFIG.indexOf('const MODEL_REGISTRY = {'), CONFIG.indexOf('\n};\n', CONFIG.indexOf('const MODEL_REGISTRY = {')) + 3);
const aliasesSrc = GEN.slice(GEN.indexOf('const THINKING_FORMAT_ALIASES = {'), GEN.indexOf('\n};\n', GEN.indexOf('const THINKING_FORMAT_ALIASES = {')) + 3);
const stopsSrc = SYNC.slice(SYNC.indexOf('const STOP_STRINGS_BY_FAMILY = {'), SYNC.indexOf('\n};\n', SYNC.indexOf('const STOP_STRINGS_BY_FAMILY = {')) + 3);

function page(activeJSON) {
  const elements = {};
  const ctx = {
    console, JSON, Object,
    IS_SERVED: true,
    state: { settings: {} },
    saveState() {},
    document: { getElementById: (id) => (elements[id] = elements[id] || { textContent: '', max: 0 }) },
    fetch: async () => ({ ok: true, json: async () => activeJSON }),
  };
  vm.createContext(ctx);
  vm.runInContext(
    registrySrc.replace('const MODEL_REGISTRY', 'var MODEL_REGISTRY') + '\n' +
    aliasesSrc + '\n' +
    fnBody(GEN, 'function normalizeThinkingFormat(fmt)', 'js/03-generation.js') + '\n' +
    'var activeModel = MODEL_REGISTRY["custom"]; var _currentModelFile = null;\n' +
    fnBody(MODEL, 'async function loadActiveModel()', 'js/02-model.js') + '\n' +
    fnBody(MODEL, 'function updateModelHint(modelDef)', 'js/02-model.js') + '\n' +
    fnBody(MODEL, 'function identifyModelFromFilename(filename)', 'js/02-model.js') + '\n' +
    stopsSrc.replace('const STOP_STRINGS_BY_FAMILY', 'var STOP_STRINGS_BY_FAMILY') + '\n' +
    fnBody(SYNC, 'function getStopStrings()', 'js/06-state-sync.js') + '\n' +
    'this.__active = () => activeModel;', ctx);
  return { ctx, elements };
}

/* What internal/models gives each catalogue model (catalog_models_test.go
   holds the server side of this table). */
const SERVER_IDS = {
  'google_gemma-4-E2B-it-Q4_K_M.gguf': 'gemma4',
  'gemma-4-12B-it-Q4_K_M.gguf': 'gemma4',
  'google_gemma-4-E4B-it-Q4_K_M.gguf': 'gemma4',
  'Ministral-3-14B-Instruct-2512-Q4_K_M.gguf': 'mistral-tekken',
  'Qwen3.8-27B-Q4_K_M.gguf': 'qwen',
  'Muse-Glimmer-30B-KQuant-17GB-Q4_K_M.gguf': 'muse-glimmer',
  'zai-org_GLM-4.7-Flash-Q4_K_M.gguf': 'glm-47-flash',
  'Rocinante-X-12B-v1b-Q4_K_M.gguf': 'mistral-nemo',
  'Cydonia-24B-v4zg-Q4_K_M.gguf': 'mistral-small',
};

console.log('\n=== A. every catalogue model has a registry entry ===');
{
  const { ctx } = page({});
  for (const [file, id] of Object.entries(SERVER_IDS)) {
    const reg = ctx.MODEL_REGISTRY[id];
    ok(reg && reg.hint && reg.name !== 'Custom GGUF', `${file} -> ${id} has its own name and hint`);
  }
  ok(/E2B, E4B, 12B/.test(ctx.MODEL_REGISTRY.gemma4.hint), 'the Gemma 4 hint names the whole line');
  ok(/30B-A3B MoE/.test(ctx.MODEL_REGISTRY['glm-47-flash'].name) && !/9B/.test(ctx.MODEL_REGISTRY['glm-47-flash'].hint),
     'GLM-4.7-Flash is described as the MoE it is, not as the 9B vision Flash');
  eq(ctx.MODEL_REGISTRY['muse-glimmer'].family, 'muse', 'Muse is its own family');
  ok(/reasoning strength low/.test(ctx.MODEL_REGISTRY['muse-glimmer'].hint), 'and its hint says how it is started');
}

console.log('\n=== B. the registry names it; the server\'s numbers win ===');
{
  // Gemma 4 31B as the catalogue starts it: 8K on a model that takes 256K.
  const { ctx, elements } = page({ id: 'gemma4', name: 'google_gemma-4-31B-it-Q4_K_M', family: 'gemma',
                                   ggufFile: 'google_gemma-4-31B-it-Q4_K_M.gguf', maxCtx: 262144, defaultCtx: 8192,
                                   thinkingFormat: 'gemma' });
  await ctx.loadActiveModel();
  const a = ctx.__active();
  eq(a.name, 'Gemma 4', 'the registry name');
  eq(a.defaultCtx, 8192, 'the context the engine was started with, not the registry\'s 16384');
  eq(a.maxCtx, 262144, 'the model\'s own maximum');
  eq(elements['model-hint'].textContent, ctx.MODEL_REGISTRY.gemma4.hint, 'and the registry\'s hint');
  eq(ctx.MODEL_REGISTRY.gemma4.defaultCtx, 16384, 'the registry entry itself is left as it was');
  ok(a !== ctx.MODEL_REGISTRY.gemma4, 'activeModel is a copy, never the shared entry');
  eq(ctx.state.settings.tokenLimit, 8192, 'so a card left on Auto budgets for what the engine has');
}
{
  // Gemma 4 E2B: 128K model, 32K engine -- the registry's 16K would waste half.
  const { ctx } = page({ id: 'gemma4', family: 'gemma', maxCtx: 131072, defaultCtx: 32768, thinkingFormat: 'gemma' });
  await ctx.loadActiveModel();
  eq([ctx.__active().maxCtx, ctx.__active().defaultCtx], [131072, 32768], 'E2B: 128K model, 32K engine');
}
{
  // An older server that sends no numbers still gets the registry's.
  const { ctx } = page({ id: 'qwen' });
  await ctx.loadActiveModel();
  const a = ctx.__active();
  eq([a.family, a.maxCtx, a.defaultCtx, a.thinkingFormat], ['qwen', 131072, 16384, 'deepseek'],
     'no figures in active-model.json: the registry fills them, as before');
}
{
  // An id the registry does not know is built from the JSON, as before.
  const { ctx } = page({ id: 'someneworg', name: 'New', family: 'someneworg', maxCtx: 65536, defaultCtx: 4096, thinkingFormat: 'think' });
  await ctx.loadActiveModel();
  const a = ctx.__active();
  eq([a.name, a.maxCtx, a.defaultCtx, a.thinkingFormat], ['New', 65536, 4096, 'deepseek'], 'an unknown id is built from the JSON');
}

console.log('\n=== C. the filename fallback agrees with the server ===');
{
  const { ctx } = page({});
  const want = {
    'google_gemma-4-E2B-it-Q4_K_M.gguf': ['gemma4', 'gemma'],
    'gemma-4-12B-it-Q4_K_M.gguf': ['gemma4', 'gemma'],
    'Ministral-3-14B-Instruct-2512-Q4_K_M.gguf': ['mistral-tekken', 'mistral'],
    'Qwen3.8-27B-Q4_K_M.gguf': ['qwen3', 'qwen'],
    'Muse-Glimmer-30B-KQuant-17GB-Q4_K_M.gguf': ['muse-glimmer', 'muse'],
    'zai-org_GLM-4.7-Flash-Q4_K_M.gguf': ['glm-47-flash', 'glm'],
    'GLM-4.6V-Flash-Q4_K_M.gguf': ['glm-flash', 'glm'],
    'Rocinante-X-12B-v1b-Q4_K_M.gguf': ['mistral-nemo', 'mistral'],
    'Cydonia-24B-v4zg-Q4_K_M.gguf': ['mistral-small', 'mistral'],
    'Mistral-Nemo-Instruct-2407-Q4_K_M.gguf': ['mistral-nemo', 'mistral'],
  };
  for (const [file, [id, family]] of Object.entries(want)) {
    const got = ctx.identifyModelFromFilename(file);
    eq([got.id, got.family], [id, family], file);
  }
}

console.log('\n=== D. stop strings ===');
{
  const { ctx } = page({});
  vm.runInContext('activeModel = { family: "muse" };', ctx);
  eq(JSON.stringify(ctx.getStopStrings()), '{}', 'Muse: none -- its markers come mid-turn and the server parses them');
  vm.runInContext('activeModel = { family: "mistral" };', ctx);
  ok(Array.isArray(ctx.getStopStrings().stop), 'Mistral, Ministral and the finetunes keep theirs');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
