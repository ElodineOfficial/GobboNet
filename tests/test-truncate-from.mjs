/**
 * Which messages leave first: a character card can keep the opening of the
 * chat and take from the middle instead of the oldest first.
 *
 * Runs the real buildContextMessages (js/08-rag.js) with compression stubbed
 * to return a fixed summary, so what is checked is which messages the
 * budgeter picks, in both of the places messages leave the context:
 *
 *   A. The helpers: mode, opening, the orders messages are taken in.
 *   B. 'oldest' (and a card without the field): compression folds the
 *      oldest messages, exactly as before.
 *   C. 'middle': the first two messages stay live and are sent; compression
 *      folds the ones after them; the summary header says where it fits.
 *   D. 'middle' with lore off: the send-time trim takes from after the
 *      opening, and the newest messages are kept either way.
 *   E. An opening too big to keep falls back to oldest first.
 *   F. Wiring: the default card, a new card, the editor, the divider.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const RAG = read('js/08-rag.js');
const PROMPT = read('js/07-prompt.js');
const STATE = read('js/04-state.js');
const CARDS = read('js/15-cards.js');
const DASH = read('js/13-dashboard.js');
const HTML = read('chat.html');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + String(extra).slice(0, 700) : '')); }
};
const between = (src, from, to, file) => {
  const a = src.indexOf(from), b = src.indexOf(to, a + 1);
  if (a < 0 || b < 0) { console.error(`could not locate ${JSON.stringify(from)} in ${file}`); process.exit(1); }
  return src.slice(a, b);
};
const ESTIMATE = between(PROMPT, 'function estimateTokens(text)', 'function getThreadLore', 'js/07-prompt.js');
const MSGTOKENS = between(PROMPT, 'function estimateMessagesTokens', '\n}\n', 'js/07-prompt.js') + '\n}\n';
const NORMALIZE = between(PROMPT, 'function normalizeMessagesForStrictTemplates', '\n}\n', 'js/07-prompt.js') + '\n}\n';

function page({ ctx = 2048 } = {}) {
  const c = {
    console: { log() {}, warn() {}, debug() {}, error() {} },
    Map, Set, Math, JSON, Object, Array, String, Number, Date, RegExp, Promise, Error,
    window: { dispatchEvent() {} }, CustomEvent: function () {}, performance: { now: () => 0 },
    state: { settings: { retrievalEnabled: false } },
    activeModel: { name: 'test', family: 'llama' },
    STORAGE_BACKEND: 'memory', _idb: null, EMBED_URL: '/embed',
    fetch: async () => ({ ok: false, status: 502, json: async () => ({}) }),
    resolveContextLimit: () => ctx,
    resolveContextBudget: () => ({ input: 0.9, reply: 0.2, land: 0.65, keep: 0.22 }),
    getActivePersona: () => ({ name: 'Ren', description: '', injectionFrequency: 0 }),
    getThreadLore: (t) => t.lore || '',
    translateTemplates: (t) => String(t ?? ''),
    runCardHook: () => {}, pickCarouselLine: () => '', saveState: () => {}, renderMessages: () => {},
    runRetrieval: async () => ({ retrievalTokens: 0, injections: [] }),
    batches: [],
  };
  c.compressWithCardModel = async (summary, batch) => { c.batches.push(batch.map(m => m.content.slice(0, 12))); return 'SUMMARY'; };
  c.mergeLoreAfterPass = (thread, before, produced) => { thread.lore = produced; return { lore: produced }; };
  c.globalThis = c;
  vm.createContext(c);
  vm.runInContext(ESTIMATE + MSGTOKENS + RAG + NORMALIZE, c);
  return c;
}

const card = (extra = {}) => ({
  id: 'c1', name: 'Aria', personality: 'Aria is a cartographer.', writingStyle: 'Write in third person.',
  startingLore: '', loreEnabled: true, ragStorybook: '', memoryFiles: [], ...extra,
});
const tag = (i) => 'MSG' + String(i).padStart(3, '0') + ' ';
const body = (i) => tag(i) + 'the expedition crossed another stretch of the delta and mapped the channels. '.repeat(3);
function thread(n = 40, first = null) {
  const messages = [];
  for (let i = 0; i < n; i++) messages.push({ role: i % 2 ? 'assistant' : 'user', content: i === 0 && first ? tag(0) + first : body(i) });
  messages.push({ role: 'user', content: tag(n) + 'Where do we go next?' });
  return { id: 't1', messages };
}
const sentTags = (out) => out.apiMessages.filter(m => m.role !== 'system').map(m => (m.content.match(/MSG\d{3}/) || [''])[0]).filter(Boolean);
const archivedTags = (t) => t.messages.filter(m => m.archived).map(m => m.content.slice(0, 6));

/* ================================================================ A */
console.log('\n=== A. the helpers ===');
{
  const c = page();
  ok(c.cardTruncateFrom({}) === 'oldest' && c.cardTruncateFrom(null) === 'oldest'
     && c.cardTruncateFrom({ truncateFrom: 'MIDDLE' }) === 'oldest' && c.cardTruncateFrom({ truncateFrom: 'middle' }) === 'middle',
     'only "middle" is middle; absent, null and anything else is oldest');
  const t = thread(6);
  const live = t.messages, costs = live.map(() => 10);
  ok(c.truncateOpeningCount(t, live, costs, 'oldest', 1000) === 0, 'oldest keeps no opening');
  ok(c.truncateOpeningCount(t, live, costs, 'middle', 1000) === 2, 'middle keeps the first two messages');
  ok(c.truncateOpeningCount(t, live, costs, 'middle', 19) === 0, 'not when together they are over the opening budget');
  ok(c.truncateOpeningCount(t, live.slice(1), costs.slice(1), 'middle', 1000) === 1, 'one, when the first has already left');
  ok(c.truncateOpeningCount(t, live.slice(2), costs.slice(2), 'middle', 1000) === 0, 'none, when both have');
  ok(JSON.stringify(c.truncateArchiveOrder(5, 0)) === '[0,1,2,3,4]', 'compression order, oldest: from the front');
  ok(JSON.stringify(c.truncateArchiveOrder(5, 2)) === '[2,3,4]', 'compression order, middle: from after the opening');
  ok(JSON.stringify(c.truncateLastResortOrder(6, 2)) === '[2,3,0,1]', 'last resort: the middle, then the opening, never the last two');
  ok(c.truncateTrimIndex(10, 0) === 0 && c.truncateTrimIndex(10, 2) === 2 && c.truncateTrimIndex(4, 2) === 0,
     'send-time trim: from after the opening while a middle is left, else the front');
}

/* ================================================================ B */
console.log('\n=== B. oldest first: what it has always done ===');
for (const [label, extra] of [['a card without the field', {}], ['truncateFrom "oldest"', { truncateFrom: 'oldest' }]]) {
  const c = page();
  const t = thread();
  const out = await c.buildContextMessages(t, card(extra), {});
  const arch = archivedTags(t);
  ok(c.batches.length === 1 && arch.length > 0, `${label}: one compression pass ran`, JSON.stringify(c.batches));
  ok(arch[0] === 'MSG000' && arch.every((x, i) => x === tag(i).trim()), `${label}: it folded the oldest messages, from the first`, arch.join(','));
  ok(!sentTags(out).includes('MSG000'), `${label}: the first message is no longer sent`);
  ok(out.apiMessages.some(m => /\[Story so far — summary of earlier messages\]/.test(m.content)), `${label}: the summary header is unchanged`);
}

/* ================================================================ C */
console.log('\n=== C. middle, with lore on ===');
{
  const c = page();
  const t = thread();
  const out = await c.buildContextMessages(t, card({ truncateFrom: 'middle' }), {});
  const arch = archivedTags(t);
  const sent = sentTags(out);
  ok(c.batches.length === 1 && arch.length > 0, 'one compression pass ran', JSON.stringify(c.batches));
  ok(!t.messages[0].archived && !t.messages[1].archived, 'the first two messages are not folded');
  ok(arch[0] === 'MSG002', 'folding starts right after them', arch.join(','));
  ok(arch.every((x, i) => x === tag(i + 2).trim()), 'and takes one stretch, in order', arch.join(','));
  ok(sent[0] === 'MSG000' && sent[1] === 'MSG001', 'the opening is sent, first, before everything after it', sent.join(','));
  ok(sent.at(-1) === 'MSG040', 'the newest message is still last');
  ok(out.apiMessages.some(m => /\[Story so far — summary of the messages between the opening below and the most recent ones\]/.test(m.content)),
     'the summary header says it covers what came between the opening and the recent turns');

  // The next pass keeps the same opening and takes the next stretch.
  for (let i = 41; i < 70; i++) t.messages.push({ role: i % 2 ? 'assistant' : 'user', content: body(i) });
  const before = archivedTags(t).length;
  await c.buildContextMessages(t, card({ truncateFrom: 'middle' }), {});
  ok(c.batches.length === 2, 'a second pass ran when the chat grew');
  ok(!t.messages[0].archived && !t.messages[1].archived, 'the opening is still kept after it');
  const arch2 = archivedTags(t);
  ok(arch2.length > before && arch2.every((x, i) => x === tag(i + 2).trim()), 'and the folded stretch still runs on from it, without gaps', arch2.join(','));
}

/* ================================================================ D */
console.log('\n=== D. middle, with lore off (the send-time trim) ===');
{
  const c = page();
  const t = thread(60);
  const outOld = await page().buildContextMessages(thread(60), card({ loreEnabled: false }), {});
  const out = await c.buildContextMessages(t, card({ truncateFrom: 'middle', loreEnabled: false }), {});
  const sent = sentTags(out), sentOld = sentTags(outOld);
  ok(c.batches.length === 0 && archivedTags(t).length === 0, 'nothing is compressed or folded (lore is off)');
  ok(sentOld[0] !== 'MSG000', 'oldest first: the start of the chat is what got trimmed', sentOld.slice(0, 3).join(','));
  ok(sent[0] === 'MSG000' && sent[1] === 'MSG001', 'middle: the opening is sent', sent.slice(0, 4).join(','));
  ok(sent[2] !== 'MSG002', 'and the trim took from just after it', sent.slice(0, 4).join(','));
  ok(sent.length === sentOld.length || Math.abs(sent.length - sentOld.length) <= 1, 'about as many messages fit either way', sent.join() + ' vs ' + sentOld.join());
  ok(sent.at(-1) === 'MSG060' && sent.at(-2) === 'MSG059', 'the newest messages are kept');
  const tail = sent.slice(2).map(x => Number(x.slice(3)));
  ok(tail.every((n, i) => i === 0 || n === tail[i - 1] + 1), 'what follows the opening is one unbroken recent stretch', tail.join(','));
}

/* ================================================================ E */
console.log('\n=== E. an opening too big to keep ===');
{
  const c = page();
  const huge = 'a very long pasted opening scene. '.repeat(120);
  const t = thread(40, huge);
  await c.buildContextMessages(t, card({ truncateFrom: 'middle' }), {});
  ok(t.messages[0].archived, 'it is folded like any other message: middle falls back to oldest first', archivedTags(t).join(','));
}

/* ================================================================ F */
console.log('\n=== F. wiring ===');
{
  ok(/truncateFrom: 'oldest',\s*logitBiasStrength/.test(STATE), 'DEFAULT_CARD carries truncateFrom: "oldest"');
  ok(/toolsEnabled: false,\s*truncateFrom: 'oldest',/.test(CARDS), 'a new card starts as oldest first');
  ok(/<select id="card-truncate-from">[\s\S]*value="oldest"[\s\S]*value="middle"[\s\S]*<\/select>/.test(HTML), 'the editor has the choice, oldest first');
  ok(/<label for="card-truncate-from">/.test(HTML), 'and it has a label');
  ok(/getElementById\('card-truncate-from'\)\.value = cardTruncateFrom\(card\)/.test(CARDS), 'opening a card shows its choice (missing reads as oldest)');
  ok(/card\.truncateFrom = document\.getElementById\('card-truncate-from'\)\.value === 'middle' \? 'middle' : 'oldest'/.test(CARDS),
     'saving stores only "middle" or "oldest"');
  ok(/lastFoldedIdx/.test(DASH), 'the "folded into lore" divider goes after the folded messages, not above a kept opening');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
