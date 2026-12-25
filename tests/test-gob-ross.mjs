/**
 * 1.8.5 — Gob Ross, the default character for pictures with ComfyUI
 * (default-characters.json). Instructions over personality: he answers
 * from notes on how ComfyUI works in GobboNet, and says "I don't know"
 * rather than guessing.
 *
 * A. The card loads, beside the other default characters.
 * B. Under the same budget as the Informant (2,500 tokens, 10,000
 *    characters), so an 8,192-token context still has room.
 * C. It covers setup, both modes, every workflow, pictures, the pause, the
 *    prompt switch and the errors, by the names on screen.
 * D. The rule comes first and last, and the personality repeats it.
 * E. Every on-screen name, setting and error it quotes exists in the page
 *    or the server; its numbers match the code.
 * F. Nothing describes his looks, so 🎨 Picture draws the scene.
 */
import fs from 'fs';
import vm from 'vm';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = f => fs.readFileSync(`${ROOT}/${f}`, 'utf8');
const HTML = read('chat.html');
const JS = fs.readdirSync(ROOT + '/js').filter(f => f.endsWith('.js')).map(f => read('js/' + f)).join('\n');
// The server's own words: starter names, presets and error messages.
const GO = fs.readdirSync(ROOT + '/internal/comfy').filter(f => f.endsWith('.go') && !f.endsWith('_test.go')).map(f => read('internal/comfy/' + f)).join('\n');
const decode = s => s.replace(/&amp;/g, '&').replace(/&hellip;/g, '…').replace(/&mdash;/g, '—').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
const UI = decode(HTML) + '\n' + JS;
const ALL = UI + '\n' + GO;
const VERSION = read('VERSION').trim();

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + String(extra).slice(0, 500) : '')); }
};

console.log('\n=== A. the card loads ===');
let cards = [];
try { cards = JSON.parse(read('default-characters.json')); } catch (e) { ok(false, 'default-characters.json is valid JSON', e.message); }
ok(['CodeGoblin', 'Gobbonet Informant', 'The DM', 'Gob Ross'].every(n => cards.filter(c => c.name === n).length === 1), 'Gob Ross is there once, beside the other three');
const gob = cards.find(c => c.name === 'Gob Ross') || {};
const style = String(gob.writingStyle || ''), pers = String(gob.personality || ''), greet = String(gob.greeting || '');
ok(style && pers && gob.icon && gob.desc && gob.desc.length <= 72, 'a prompt, a personality, an icon and a description that fits its tile', gob.desc);
ok(typeof gob.temperature === 'number' && gob.temperature <= 0.4, `a low temperature (${gob.temperature}), so a small model sticks to its notes`);
ok(style.includes('GobboNet ' + VERSION + "'s"), `it says which GobboNet it describes (${VERSION})`);
ok(/^#[0-9a-f]{6}$/i.test(gob.textColor) && /^#[0-9a-f]{6}$/i.test(gob.dialogColor), 'its colours are set');
ok(/graphics card/.test(greet) && /set up/.test(greet), 'the greeting asks about their graphics card and whether ComfyUI is set up', greet);
const keys = Object.keys(cards.find(c => c.name === 'Gobbonet Informant')).filter(k => k !== 'greeting');
ok(keys.every(k => k in gob), 'every field the other defaults have', keys.filter(k => !(k in gob)));

console.log('\n=== B. under budget ===');
{
  const ctx = {};
  vm.createContext(ctx);
  const p = read('js/07-prompt.js');
  vm.runInContext(p.slice(p.indexOf('function estimateTokens('), p.indexOf('function estimateMessagesTokens(')), ctx);
  const tokens = ctx.estimateTokens(style) + 4 + ctx.estimateTokens(pers) + 4;
  ok(tokens <= 2500, `prompt and personality are about ${tokens} tokens (budget 2,500)`);
  ok(8192 - tokens >= 5500, `an 8,192-token context keeps ${8192 - tokens} for the conversation and the reply`);
  ok(style.length <= 10000, `${style.length} characters (budget 10,000)`);
}

console.log('\n=== C. what it covers ===');
{
  const want = {
    'where it lives': ['CONFIG > Advanced > ComfyUI', 'SAVE at the bottom of CONFIG', 'Only the PC GobboNet runs on'],
    'setting it up': ['Use ComfyUI for pictures', 'GobboNet sets it up and runs it (recommended)', 'Starter model', 'SET UP COMFYUI', 'CANCEL', 'TEST'],
    'the starter models': ['Stable Diffusion XL 1.0', 'Stable Diffusion 1.5', 'No starter model (I will add my own)', '8 GB'],
    'running it': ['START', 'STOP', 'OPEN COMFYUI', 'ComfyUI-Manager', 'SET UP AGAIN', 'REMOVE', 'comfyui_idle_minutes'],
    'which cards': ['NVIDIA', 'AMD', 'Intel Arc', 'Apple silicon', 'Intel Mac', 'Windows on ARM', 'Windows 11'],
    'your own ComfyUI': ['I already run ComfyUI myself', 'ComfyUI address', 'http://127.0.0.1:8188', '--listen'],
    'the workflows': ['Built-in', 'Model for the built-in workflow', 'Fast SDXL (4 steps)', 'Fast SD 1.5 (LCM)', 'FLUX.2 klein 4B', 'Z-Image Turbo', 'STOP DOWNLOADING', 'MORE WORKFLOWS'],
    'your own workflow': ['Workflow > Export (API)', 'UPLOAD MY WORKFLOW', '(Prompt)', 'GobboNet prompt', 'REMOVE MY WORKFLOW'],
    'making pictures': ['🎨 Make a picture', '▲', 'ImageGen', '🎨 Picture', '▾', 'Prompt', 'SAVE', 'full size', 'never sent to the model'],
    'sharing the card': ['Pause the chat model while a picture is made', 'GobboNet runs the chat model itself'],
    'the prompt switch (1.8.5)': ["Write a picture's prompt from", 'The character, your persona and the message (the default)', 'Only the message', 'Personality', 'the words after ImageGen'],
  };
  for (const [what, words] of Object.entries(want)) {
    const missing = words.filter(w => !style.includes(w));
    ok(missing.length === 0, what, 'missing: ' + missing.join(', '));
  }
  const errs = style.slice(style.indexOf('COMMON ERRORS'));
  ok((errs.match(/^- "/gm) || []).length >= 10, 'at least ten common errors, each with its fix', (errs.match(/^- "/gm) || []).length);
}

console.log('\n=== D. it says "I don\'t know" rather than guessing ===');
{
  const lines = style.split('\n').filter(Boolean);
  const head = lines.slice(0, 6).join('\n');
  ok(/Answer only from the notes below/.test(head) && /I don't know/.test(head) && /TROUBLESHOOTING\.md/.test(head) && /Never guess/.test(head),
    'the rule comes first: only the notes; otherwise "I don\'t know", TROUBLESHOOTING.md; never guess');
  ok(/graphics card/.test(head) && /One fix at a time/.test(head), 'it asks about the graphics card first, and gives one fix at a time');
  ok(/don't know/.test(lines[lines.length - 1]) && /TROUBLESHOOTING\.md/.test(lines[lines.length - 1]), 'and again last, where a small model weighs it most');
  ok(/TROUBLESHOOTING\.md/.test(pers) && /don't know/.test(pers), 'the personality, sent with every reply, repeats it');
}

console.log('\n=== E. every name it quotes exists; its numbers match the code ===');
{
  const ALLOW = new Set(['RULES', 'GPU', 'CPU', 'PC', 'VRAM', 'RDNA', 'RX 6000', 'TROUBLESHOOTING', 'CONFIG', 'ARM', 'API', 'SHA']);
  const body = style.split('\n').filter(l => !/^[A-Z][A-Z ()/.&]+$/.test(l.trim())).join('\n');
  const RUN = /(?:[+⑂⌂] )?[A-Z][A-Z0-9_+-]*(?![a-z])(?: (?:&|\.?[A-Z0-9][A-Z0-9_+-]*(?![a-z])))*(?: \.?[A-Z0-9][A-Z0-9_+-]*(?![a-z]))|\b[A-Z][A-Z_]{3,}\b/g;
  const names = new Set();
  for (const m of body.matchAll(RUN)) { const n = m[0].trim(); if (!ALLOW.has(n)) names.add(n); }
  const absent = [...names].filter(n => !ALL.includes(n));
  ok(names.size >= 15 && names.has('SET UP COMFYUI') && names.has('UPLOAD MY WORKFLOW'), `it found ${names.size} on-screen names to check`, [...names].join(' | '));
  ok(absent.length === 0, `all ${names.size} on-screen names it quotes exist`, absent.join(' | '));
  const settings = ['Use ComfyUI for pictures', 'GobboNet sets it up and runs it (recommended)', 'I already run ComfyUI myself', 'ComfyUI address',
    'Model for the built-in workflow', 'Pause the chat model while a picture is made', "Write a picture's prompt from",
    'The character, your persona and the message', 'Only the message', 'Starter model', 'Workflow'];
  ok(settings.every(s => UI.includes(s)), 'every setting it names is in CONFIG, word for word', settings.filter(s => !UI.includes(s)));
  const presets = ['Fast SDXL (4 steps)', 'Fast SD 1.5 (LCM)', 'FLUX.2 klein 4B', 'Z-Image Turbo', 'Stable Diffusion XL 1.0', 'Stable Diffusion 1.5'];
  ok(presets.every(s => GO.includes('"' + s) || GO.includes(s)), 'every preset and starter it names is the server’s', presets.filter(s => !GO.includes(s)));
  const quoted = [...style.slice(style.indexOf('COMMON ERRORS')).matchAll(/^- "([^"]+)"/gm)].map(m => m[1]);
  const notFound = quoted.filter(q => !ALL.includes(q.replace(/30 minutes/, '%d minutes')));
  ok(quoted.length >= 10 && notFound.length === 0, `each of the ${quoted.length} errors it quotes is one GobboNet gives`, notFound.join(' | '));
  const paths = [...style.matchAll(/CONFIG > [^.:;,()]+?(?= >|[.:;,()]| saves)/g)].map(m => m[0]);
  const parts = new Set(paths.flatMap(p => p.split(' > ').slice(1)));
  ok(paths.length >= 1 && [...parts].every(p => UI.includes(p.trim())), 'every CONFIG path it gives exists', [...parts].join(' | '));
  // The numbers, against the code that has them.
  ok(/"steps": float64\(25\)/.test(GO) && style.includes('25 steps'), 'the built-in workflow is 25 steps');
  ok(/DefaultComfyUIIdleMinutes = 10\b/.test(read('internal/config/config.go')) && style.includes('after 10 minutes'), 'ComfyUI stops after 10 idle minutes by default');
  ok(/pictureTimeout = 30 \* time\.Minute/.test(GO) && style.includes('30 minutes'), 'a picture is given up on after 30 minutes');
  ok(/strings\.Contains\(n, "xl"\), strings\.Contains\(n, "pony"\), strings\.Contains\(n, "illustrious"\),\s*strings\.Contains\(n, "noob"\), strings\.Contains\(n, "sd3"\), strings\.Contains\(n, "1024"\)/.test(GO)
     && style.includes('xl, pony, illustrious, noob, sd3 or 1024'), 'the names that make a 1024 picture are the code’s');
  const vram = Object.fromEntries([...GO.matchAll(/Key: "([a-z0-9-]+)"[\s\S]*?MinVRAMGB: (\d+)/g)].map(m => [m[1], +m[2]]));
  ok(vram['fast-sdxl'] === 8 && vram['fast-sd15'] === 0 && vram['flux2-klein-4b'] === 8 && vram['z-image-turbo'] === 12
     && /Fast SDXL \(4 steps\): 8 GB/.test(style) && /FLUX\.2 klein 4B: about 8 GB/.test(style) && /Z-Image Turbo: about 12 GB/.test(style), 'the graphics memory each preset wants is the code’s', JSON.stringify(vram));
  const pic = read('js/32-pictures.js');
  ok(/prompt_from === 'message'/.test(pic) && /setting is followed|pictureWritesFrom\(\)/.test(pic), 'the prompt switch it explains is the one pictures follow');
}

console.log('\n=== F. nothing about his looks ===');
{
  // A picture's prompt reads the card's Personality (js/32-pictures.js), so
  // looks there would put him in every picture of the scene.
  const pic = read('js/32-pictures.js');
  ok(/card\.personality/.test(pic) && !/card\.writingStyle/.test(pic) && !/card\.greeting/.test(pic), 'pictures read the Personality, not the notes or the greeting');
  const LOOKS = /\b(hair|beard|eyes?|skin|wears?|wearing|tall|short|cloak|apron|ears?|smock|beret|palette|brush|afro|face|nose|teeth|green|grin|robe|hat|goblin)\b/i;
  ok(!LOOKS.test(pers), 'the personality says nothing of how he looks', (pers.match(LOOKS) || [])[0]);
  ok(!LOOKS.test(greet.replace(/graphics card/g, '')), 'nor does the greeting', (greet.match(LOOKS) || [])[0]);
  ok(!/You (are|look) (a|an) [a-z]+ (goblin|man|creature)|\b(he|you) looks?\b/i.test(style), 'nor do the notes');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
