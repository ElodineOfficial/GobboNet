/**
 * The RAG Storybook's "?" note carries Eli's worked example, word for word
 * (asked for on 11 December 2026), and the example does what it says.
 *
 *   A. The note holds the example exactly as written, line breaks included,
 *      after the explanation that was already there.
 *   B. Its style: kept as written (pre-wrap), set apart from the text.
 *   C. The example, pasted into a storybook, parses as it describes:
 *      "Elodine" is the entry's name, goblin .7, ranting .4, jeezypeeps 1.0.
 *   D. And fires as it describes: the name alone; a ranting goblin
 *      (.7 + .4 = 1.1); "jeezypeeps" alone (1.0); not a goblin alone (.7)
 *      or ranting alone (.4).
 */
import fs from 'fs';
import vm from 'vm';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = f => fs.readFileSync(`${ROOT}/${f}`, 'utf8');
const HTML = read('chat.html');
const CSS = read('css/13-components.css');
const P = read('js/07-prompt.js');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + JSON.stringify(extra).slice(0, 600) : '')); }
};

const EXAMPLE = `# CharacterName, [.number word, .number add another word]
Your RAG entry

Not So Practical example:
# Elodine, [.7 goblin, .4 ranting, 1.0 jeezypeeps]
If you wanted to this is where you could put a giant block of text. Small entries do work best to keep from flooding your context, but at this point you can pin anything here. The text above this with a hashtag is the name tied to the entry, the numbers and words next to it contained by the [] are weighted tags. An entry is called when the weights combined reach 1.0 or greater. Everytime you type Elodine the entry will show up, but you don't have to reference the name to call the data. Not every goblin you know is me, but 9/10 times if you're talking about a ranting goblin here it'll be Elodine. Weights on tags go from 0.0-1.0, 1.0 guarantees an entry is called on a specific word: like something you know an individual leans on for slang or favored speech`;

const unescape = s => s.replace(/&#10;/g, '\n').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

console.log('\n=== A. the note holds the example word for word ===');
const body = (HTML.match(/<div class="tip-body" id="tip-storybook" hidden>([\s\S]*?)<\/div>\n/) || [])[1] || '';
const pre = (body.match(/<pre class="tip-example"[^>]*>([\s\S]*?)<\/pre>/) || [])[1];
ok(pre !== undefined, 'the RAG Storybook note has an example block');
ok(pre !== undefined && unescape(pre) === EXAMPLE, 'the example is exactly as written, line breaks included', pre && unescape(pre).slice(0, 200));
ok(pre !== undefined && !/\n/.test(pre), 'its line breaks are written as &#10;, so the page source stays one line per note');
ok(/^Unlike Starting Lore/.test(body) && body.indexOf('The line under this box shows how your text was read.') < body.indexOf('<pre'),
   'the explanation that was there stays, and the example comes after it');
ok((HTML.match(/class="tip-example"/g) || []).length === 1, 'only this note has an example block');

console.log('\n=== B. its style ===');
const rule = (CSS.match(/\.tip-example\s*\{([^}]*)\}/) || [])[1] || '';
ok(/white-space:\s*pre-wrap/.test(rule), 'kept as written: line breaks show, long lines wrap');
ok(/overflow-wrap:\s*anywhere/.test(rule), 'a long word cannot widen the note');
ok(/border-left/.test(rule) && /background/.test(rule), 'set apart from the explanation');

function load() {
  const ctx = {
    console: { log() {}, warn() {}, error() {} }, window: { dispatchEvent() {} }, performance,
    CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } },
    STORAGE_BACKEND: 'ls', _idb: null, activeModel: { id: 'm' }, EMBED_URL: 'http://embed',
    state: { settings: { retrievalEnabled: true, retrieverA: true, retrieverB: true, fireThreshold: 1.0, warmthTurns: 3,
      expansionDepth: 1, semanticBackstop: true, topKA: 5, retrievalBudgetTokens: 6000, retrievalWindowMsgs: 4 } },
    fetch: async () => ({ ok: false }),
    document: { getElementById: () => null },
  };
  vm.createContext(ctx);
  vm.runInContext(P.slice(P.indexOf('function estimateTokens('), P.indexOf('function estimateMessagesTokens(')), ctx);
  vm.runInContext(read('js/08-rag.js'), ctx);
  return ctx;
}
const ctx = load();

console.log('\n=== C. the example parses as it describes ===');
const book = ctx.parseStorybook(EXAMPLE);
const el = book.entities['Elodine'];
ok(!!el, '"# Elodine, [...]" is read as an entry named Elodine', book.order);
const w = Object.fromEntries((el ? el.tags : []).map(t => [t.term, t.weight]));
ok(w.goblin === 0.7 && w.ranting === 0.4 && w.jeezypeeps === 1.0 && Object.keys(w).length === 3,
   'its tags: goblin .7, ranting .4, jeezypeeps 1.0', w);
ok(el && /^If you wanted to this is where/.test(el.prose) && !/\[/.test(el.prose.split('\n')[0].slice(0, 20)),
   'the text under the header is the entry; the header line is not part of it');
ok(!!book.entities['CharacterName'], 'the template line above it is read as a header too (no crash, no stray prose)');

console.log('\n=== D. and fires as it describes ===');
let n = 0;
async function fires(msg) {
  const card = { id: 'c' + (n++), ragStorybook: EXAMPLE };
  const thread = { id: 't' + (n++), messages: [{ role: 'user', content: msg }] };
  const r = await ctx.runRetrieval(thread, card, 5000, {});
  return r.injections.some(i => /favored speech/.test(i.text));
}
ok(await fires('Have you seen Elodine today?'), 'typing the name calls it');
ok(await fires('There was a ranting goblin at the gate.'), 'a ranting goblin calls it (.7 + .4 = 1.1)');
ok(await fires('Well, jeezypeeps.'), '"jeezypeeps" alone calls it (1.0)');
ok(!(await fires('A goblin walked past the gate.')), 'a goblin alone does not (.7)');
ok(!(await fires('She kept ranting about the weather.')), 'ranting alone does not (.4)');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
