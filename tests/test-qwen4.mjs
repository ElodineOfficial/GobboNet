/**
 * Qwen 4 on the page (needs llama.cpp b12969 or later; pinned b12977).
 *
 * The Go classifier (internal/models/qwen4_test.go) and identify-model.ps1
 * name a Qwen 4 GGUF id 'qwen4'. Here: the page knows that id, finds it from a
 * filename when it has nothing else, and reads its reasoning as <think> tags.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + String(extra).slice(0, 400) : '')); }
};
const fnSrc = (src, name) => {
  const a = src.indexOf('function ' + name + '(');
  if (a < 0) { console.error('no ' + name); process.exit(1); }
  let i = src.indexOf('{', src.indexOf(')', a)), d = 0;
  for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}' && --d === 0) return src.slice(a, i + 1); }
};
const constSrc = (src, name) => {
  const a = src.indexOf('const ' + name + ' = {');
  let i = src.indexOf('{', a), d = 0;
  for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}' && --d === 0) return src.slice(a, i + 2); }
};

const CONFIG = read('js/01-config.js');
const MODEL = read('js/02-model.js');
const GEN = read('js/03-generation.js');
const PS1 = read('identify-model.ps1');
const GO = read('internal/models/classify.go');

const ctx = { console };
vm.createContext(ctx);
vm.runInContext(constSrc(CONFIG, 'MODEL_REGISTRY') + '\nglobalThis.MODEL_REGISTRY = MODEL_REGISTRY;\n'
  + fnSrc(MODEL, 'identifyModelFromFilename') + '\n'
  + constSrc(GEN, 'THINKING_FORMAT_ALIASES') + '\nglobalThis.THINKING_FORMAT_ALIASES = THINKING_FORMAT_ALIASES;', ctx);

console.log('\n=== the registry ===');
const reg = ctx.MODEL_REGISTRY.qwen4;
ok(reg && reg.name === 'Qwen 4' && reg.family === 'qwen' && reg.thinkingFormat === 'deepseek', 'MODEL_REGISTRY has qwen4, in the Qwen family, thinking in <think> tags');
ok(reg && reg.maxCtx === 262144, 'its context is offered up to the 256K cap');
ok(reg && /b12969/.test(reg.hint), 'its hint says which engine it needs');

console.log('\n=== from a filename ===');
const id = f => (ctx.identifyModelFromFilename(f) || {}).id;
for (const [f, want] of [
  ['Qwen4-35B-A3B-Q4_K_M.gguf', 'qwen4'], ['qwen_4-35b-a3b-iq4_xs.gguf', 'qwen4'],
  ['Qwen3-4B-Instruct-Q4_K_M.gguf', 'qwen3'], ['qwen14b-chat.gguf', 'qwen'], ['Qwen2.5-14B-Instruct.gguf', 'qwen'],
]) ok(id(f) === want, `${f} -> ${want}`, id(f));

console.log('\n=== thinking ===');
ok(ctx.THINKING_FORMAT_ALIASES.qwen4 === 'deepseek', "'qwen4' as a thinking format reads <think> tags");

console.log('\n=== the classifiers agree ===');
ok(/\$arch -eq 'qwen4exp'[^\n]*\$rec\.id = 'qwen4'/.test(PS1), 'identify-model.ps1 names qwen4exp qwen4');
ok(/arch == "qwen4exp"[\s\S]{0,400}rec\.Family, rec\.ID = "qwen", "qwen4"/.test(GO), 'and so does the Go classifier');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
