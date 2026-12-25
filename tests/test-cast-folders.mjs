/**
 * Folders for characters and personas (CAST FOLDERS in js/15-cards.js).
 *
 * Runs the real grid renderers, the reorder engine and the folder actions in a
 * small fake DOM that parses the generated markup back into sections and rows,
 * so the arrows are driven through the onclick attributes the renderer wrote.
 *
 *   A. No folders: the grid is the flat list it always was.
 *   B. Folders: a section per folder, members in array order, the rest under
 *      NO FOLDER; collapsed, empty and unknown folders.
 *   C. The arrows move an entry within its own folder, and the rows follow.
 *   D. Filing, making, renaming, collapsing and deleting folders (with UNDO).
 *   E. Personas use the same code with their own folders.
 *   F. Export and import carry the folders; storage, sync, backup and purge.
 *   G. A folder named like markup is shown as text.
 *   H. Dragging: onto a folder, onto NO FOLDER, beside another entry; never
 *      across kinds.
 *   I. The home screen's "Your characters" list in the same folders.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = (p) => fs.readFileSync(ROOT + '/' + p, 'utf8');
const CARDS = read('js/15-cards.js');
const PERSONAS = read('js/17-personas.js');
const STATE = read('js/04-state.js');
const PERSIST = read('js/05-persistence.js');
const SYNC = read('js/06-state-sync.js');
const DATA = read('js/21-data.js');
const HTML = read('chat.html');
const CSS = read('css/06-cards.css');
const DASH = read('js/13-dashboard.js');
const DASHCSS = read('css/09-dashboard.css');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + String(extra).slice(0, 600) : '')); }
};
const eq = (a, b, l) => ok(JSON.stringify(a) === JSON.stringify(b), l, `got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`);
const slice = (src, from, to) => {
  const a = src.indexOf(from), b = src.indexOf(to, a + 1);
  if (a < 0 || b < 0) { console.error('cannot find ' + from); process.exit(1); }
  return src.slice(a, b);
};
const fnSrc = (src, name) => {
  const a = src.indexOf('function ' + name + '(');
  if (a < 0) { console.error('no ' + name); process.exit(1); }
  let i = src.indexOf('{', src.indexOf(')', a)), d = 0;
  for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}' && --d === 0) return src.slice(a, i + 1); }
};

const decode = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/* ── Fake DOM ───────────────────────────────────────────────────────
   A grid's innerHTML is parsed into: rows (each .card-item), and holders
   (the grid itself when flat, or each .cast-folder-body by its id). Rows can
   find their arrows; holders can insertBefore; ids are looked up through a
   registry the grids fill. */
const registry = new Map();
function parseButtons(html, row) {
  return [...html.matchAll(/<button\b([^>]*)>/g)].map(m => {
    const attrs = {};
    for (const a of m[1].matchAll(/([a-zA-Z-]+)="([^"]*)"/g)) attrs[a[1]] = a[2];
    const bare = m[1].replace(/[a-zA-Z-]+="[^"]*"/g, '');
    return { attrs, dataset: { move: attrs['data-move'] }, disabled: /\bdisabled\b/.test(bare), isConnected: true,
             parentNode: row, focus() { row._holder._focused = this; } };
  });
}
function makeRow(html, holder) {
  const row = { _html: html, _holder: holder };
  row._buttons = parseButtons(html, row);
  row.querySelector = sel => {
    const w = /\[data-move="(\w+)"\]/.exec(sel);
    return w ? row._buttons.find(b => b.dataset.move === w[1]) || null : null;
  };
  Object.defineProperty(row, 'nextSibling', { get: () => holder.children[holder.children.indexOf(row) + 1] || null });
  return row;
}
function makeHolder(id) {
  const h = { id, children: [], _focused: null,
    insertBefore(node, ref) {
      const cur = h.children.indexOf(node); if (cur !== -1) h.children.splice(cur, 1);
      const at = ref ? h.children.indexOf(ref) : h.children.length;
      h.children.splice(at === -1 ? h.children.length : at, 0, node); return node;
    } };
  return h;
}
const rowsOf = html => html.split(/(?=<div class="card-item)/).filter(c => c.startsWith('<div class="card-item'));
function makeGrid(id) {
  const grid = makeHolder(id);
  grid._html = '';
  Object.defineProperty(grid, 'innerHTML', {
    get: () => grid._html,
    set: (html) => {
      grid._html = html;
      for (const k of [...registry.keys()]) if (k.startsWith(id + '--')) registry.delete(k);
      grid.sections = {};
      if (!html.includes('cast-folder-body')) {
        grid.children = rowsOf(html).map(r => makeRow(r, grid));
        return;
      }
      grid.children = [];   // sectioned: rows live in their bodies
      for (const part of html.split(/(?=<div class="cast-folder-body")/).slice(1)) {
        const bid = /id="([^"]*)"/.exec(part)[1];
        const body = makeHolder(decode(bid));
        const end = part.indexOf('</div>\n    </div>') >= 0 ? part.length : part.length;
        body.children = rowsOf(part.slice(0, end)).map(r => makeRow(r, body));
        registry.set(body.id, body);
        grid.sections[body.id] = body;
      }
    },
  });
  grid.querySelector = () => null;
  registry.set(id, grid);
  return grid;
}

function build(cards, personas, cardFolders, personaFolders) {
  registry.clear();
  const grids = { card: makeGrid('card-grid'), persona: makeGrid('persona-grid') };
  const saves = [], popovers = [], undos = [];
  let n = 0;
  const ctx = {
    console,
    state: {
      characterCards: cards.map(c => ({ ...c })), personaCards: personas.map(p => ({ ...p })),
      activeCardId: cards[0] && cards[0].id, activePersonaId: personas[0] && personas[0].id,
    },
    document: { getElementById: id => registry.get(id) || null, body: {} },
    saveState: () => saves.push(1),
    generateId: () => 'new' + (++n),
    renderAvatar: (a, nm) => `<span>${(nm || '?')[0]}</span>`,
    escapeHtml: s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'),
    openPopover: (anchor, html) => popovers.push(html),
    closePopover: () => {},
    undoable: (u) => undos.push(u),
    DEFAULT_PERSONA: {},
  };
  if (cardFolders) ctx.state.cardFolders = cardFolders.map(f => ({ ...f }));
  if (personaFolders) ctx.state.personaFolders = personaFolders.map(f => ({ ...f }));
  ctx.escapeJsString = s => String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  ctx.escapeJsAttr = s => ctx.escapeHtml(ctx.escapeJsString(s));
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(slice(CARDS, '/* ── Cast ordering', 'function activateCard(') + '\n'
    + slice(PERSONAS, 'function renderPersonaGrid()', 'function createPersona()') + '\n'
    + fnSrc(STATE, 'normalizeCastFolders') + '\n'
    + fnSrc(DATA, '_castFoldersUsed') + '\n' + fnSrc(DATA, '_placeImportedCast'), ctx);
  return { ctx, grids, saves, popovers, undos };
}

function click(env, holder, rowIdx, dir) {
  const btn = holder.children[rowIdx].querySelector(`[data-move="${dir}"]`);
  if (!btn) return null;
  vm.runInContext(`(function(event){ ${decode(btn.attrs.onclick)} })`, env.ctx).call(btn, { stopPropagation() {} });
  return btn;
}
const runAttr = (env, src) => vm.runInContext(`(function(event){ ${decode(src)} })`, env.ctx)({ stopPropagation() {}, currentTarget: {} });
const names = h => h.children.map(r => /card-name">([^<]*)</.exec(r._html)[1]);
const order = env => env.ctx.state.characterCards.map(c => c.name);

const CARDS5 = [
  { id: 'a', name: 'Alpha', writingStyle: '' },
  { id: 'b', name: 'Bravo', writingStyle: '', folderId: 'f1' },
  { id: 'c', name: 'Charlie', writingStyle: '' },
  { id: 'd', name: 'Delta', writingStyle: '', folderId: 'f1' },
  { id: 'e', name: 'Echo', writingStyle: '', folderId: 'f1' },
];
const FOLDERS = [{ id: 'f1', name: 'Fantasy', collapsed: false }, { id: 'f2', name: 'Sci-fi', collapsed: false }];
const PERS = [{ id: 'p1', name: 'Pip', description: '' }, { id: 'p2', name: 'Quill', description: '', folderId: 'pf' }];

console.log('\n=== A. no folders ===');
{
  const env = build(CARDS5, PERS);
  env.ctx.renderCardGrid();
  const g = env.grids.card;
  ok(!g.innerHTML.includes('cast-folder'), 'no folder markup at all');
  eq(names(g), ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'], 'flat rows in array order (a folderId naming no folder counts as none)');
  ok(g.children.every(r => r._html.includes('openCastFolderPicker')), 'every row has a Folder button');
  ok(g.children.every(r => { const h = r._html; const f = h.lastIndexOf('openCastFolderPicker'); return h.includes('deleteCardById(') && f > h.lastIndexOf('deleteCardById(') && f > h.lastIndexOf('editCard('); }), 'the Folder button is last in the row, after Del (Eli, Dec 22)');
  ok(g.children.every(r => /aria-haspopup="menu"[^>]*openCastFolderPicker[^>]*>&#128193;&#9662;</.test(r._html)), 'it is a folder ▾ that drops down a menu, like a message\'s ▾');
  ok(!('cardFolders' in env.ctx.state), 'drawing does not add a folder list to state');
  click(env, g, 2, 'up');
  eq(order(env), ['Alpha', 'Charlie', 'Bravo', 'Delta', 'Echo'], 'arrows: plain neighbour, as before');
  eq(names(g), order(env), 'rows follow');
}

console.log('\n=== B. folders ===');
{
  const env = build(CARDS5, PERS, FOLDERS);
  env.ctx.renderCardGrid();
  const g = env.grids.card, html = g.innerHTML;
  ok(html.indexOf('Fantasy') < html.indexOf('Sci-fi') && html.indexOf('Sci-fi') < html.indexOf('// NO FOLDER'), 'folders in their order, then NO FOLDER');
  const f1 = g.sections['card-grid--f1'], loose = g.sections['card-grid--none'];
  eq(names(f1), ['Bravo', 'Delta', 'Echo'], 'a folder lists its members in array order');
  eq(names(loose), ['Alpha', 'Charlie'], 'the rest are under NO FOLDER');
  ok(/folder-count">3</.test(html), 'the header counts its members');
  ok(/\/\/ empty: use &#128193;&#9662; on a character/.test(html) && !g.sections['card-grid--f2'], 'an empty folder says how to fill it');
  ok(/aria-expanded="true"/.test(html) && /role="button" tabindex="0"/.test(html), 'the folder name is a button, marked open');
  const ca = slice(html, 'data-folder-id="f1"', 'data-folder-id="f2"');
  ok(/aria-label="Rename folder Fantasy"/.test(ca) && /aria-label="Delete folder Fantasy"/.test(ca), 'rename and delete are named for the folder');
  eq(f1.children.map(r => r.querySelector('[data-move="up"]').disabled), [true, false, false], 'the top of a folder cannot go up');
  eq(f1.children.map(r => r.querySelector('[data-move="down"]').disabled), [false, false, true], 'the bottom of a folder cannot go down');
}
{
  const env = build(CARDS5, PERS, [{ id: 'f1', name: 'Fantasy', collapsed: true }]);
  env.ctx.renderCardGrid();
  const html = env.grids.card.innerHTML;
  ok(!env.grids.card.sections['card-grid--f1'] && /aria-expanded="false"/.test(html) && /folder-count">3</.test(html), 'collapsed: header and count, no rows');
  eq(names(env.grids.card.sections['card-grid--none']), ['Alpha', 'Charlie'], 'the rest still show');
}
{
  const env = build([{ id: 'a', name: 'Alpha', folderId: 'f1' }], PERS, FOLDERS);
  env.ctx.renderCardGrid();
  ok(env.grids.card.innerHTML.includes('// NO FOLDER') && env.grids.card.innerHTML.includes('drag one here'),
     'NO FOLDER stays, as somewhere to drag an entry out of its folder, when everything is filed');
  ok(!env.grids.card.sections['card-grid--f1'].children[0].querySelector('[data-move="up"]'), 'a folder of one has no arrows');
}

console.log('\n=== C. arrows inside a folder ===');
{
  const env = build(CARDS5, PERS, FOLDERS);
  env.ctx.renderCardGrid();
  const g = env.grids.card;
  let f1 = g.sections['card-grid--f1'];
  click(env, f1, 1, 'up');                     // Delta past Bravo, over Charlie? no: Charlie is not in the folder
  eq(order(env), ['Alpha', 'Delta', 'Bravo', 'Charlie', 'Echo'], 'up: past the previous member of its folder only');
  eq(names(f1), ['Delta', 'Bravo', 'Echo'], 'the folder\'s rows follow, in place');
  ok(f1._focused && f1._focused.dataset.move === 'down', 'at the top, focus moves to the down arrow');
  click(env, f1, 1, 'down');                   // Bravo past Charlie to after Echo
  eq(order(env), ['Alpha', 'Delta', 'Charlie', 'Echo', 'Bravo'], 'down: past the next member, skipping one in no folder');
  eq(names(f1), ['Delta', 'Echo', 'Bravo'], 'rows follow');
  const loose = g.sections['card-grid--none'];
  click(env, loose, 1, 'up');
  eq(order(env), ['Charlie', 'Alpha', 'Delta', 'Echo', 'Bravo'], 'NO FOLDER moves among its own');
  const before = order(env), saves = env.saves.length;
  click(env, f1, 0, 'up');
  eq(order(env), before, 'the top of a folder going up is refused');
  eq(env.saves.length, saves, 'and writes nothing');
  env.ctx.renderCardGrid();
  eq(names(env.grids.card.sections['card-grid--f1']), ['Delta', 'Echo', 'Bravo'], 'a full redraw agrees with the in-place moves');
  // Drift: a body that no longer matches falls back to a redraw.
  f1 = env.grids.card.sections['card-grid--f1'];
  const btn = f1.children[2].querySelector('[data-move="up"]');
  f1.children.pop();
  env.ctx.moveCard('b', -1, btn);
  eq(names(env.grids.card.sections['card-grid--f1']), ['Delta', 'Bravo', 'Echo'], 'drift: redrawn from state');
}

console.log('\n=== D. filing and folder actions ===');
{
  const env = build(CARDS5, PERS, FOLDERS);
  env.ctx.renderCardGrid();
  const loose = env.grids.card.sections['card-grid--none'];
  const fb = loose.children[0]._buttons.find(b => /openCastFolderPicker/.test(b.attrs.onclick));
  runAttr(env, fb.attrs.onclick);
  const pop = env.popovers.pop();
  ok(/No folder/.test(pop) && /Fantasy/.test(pop) && /Sci-fi/.test(pop) && /cast-new-folder-input/.test(pop), 'the picker lists no folder, each folder, and a box for a new one');
  ok(/pop-item pop-item-active"[^>]*>&#128193; No folder/.test(pop), 'it marks where the entry is now');
  const sci = [...pop.matchAll(/onclick="([^"]*)"[^>]*>&#128193; Sci-fi/g)][0][1];
  runAttr(env, sci);
  eq(env.ctx.state.characterCards[0].folderId, 'f2', 'picking a folder files it there');
  eq(names(env.grids.card.sections['card-grid--f2']), ['Alpha'], 'and the grid shows it there');
  eq(order(env), ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'], 'filing does not move it in the list');
  env.ctx.state.cardFolders[0].collapsed = true;
  env.ctx.moveToCastFolder('card', 'c', 'f1');
  ok(env.ctx.state.cardFolders[0].collapsed === false, 'filing into a closed folder opens it');
  env.ctx.moveToCastFolder('card', 'c', '');
  ok(!('folderId' in env.ctx.state.characterCards[2]), 'No folder takes the field off');
  env.ctx.moveToCastFolder('card', 'c', 'nope');
  ok(!('folderId' in env.ctx.state.characterCards[2]), 'a folder that is not here files nothing');

  const f = env.ctx.createCastFolder('card', '  Horror  ');
  eq([f.name, f.collapsed, env.ctx.state.cardFolders.length], ['Horror', false, 3], 'a new folder: trimmed name, open, at the end');
  env.ctx.toggleCastFolder('card', 'f1');
  ok(env.ctx.state.cardFolders[0].collapsed === true, 'the header toggles the folder closed');
  ok(/onclick="toggleCastFolder\('card','f1'\)"/.test(env.grids.card.innerHTML), 'from the header\'s own onclick');

  const savesBefore = env.saves.length;
  env.ctx.deleteCastFolder('card', 'f1');
  ok(!env.ctx.state.cardFolders.some(x => x.id === 'f1'), 'delete removes the folder');
  eq(env.ctx.state.characterCards.filter(c => c.folderId).map(c => c.name), ['Alpha'], 'its members are kept, in no folder');
  ok(env.saves.length > savesBefore && env.undos.length === 1 && /Fantasy/.test(env.undos[0].label), 'saved, with UNDO by name');
  env.ctx.moveToCastFolder('card', 'e', 'f2');           // filed elsewhere before the undo
  env.undos[0].undo();
  eq(env.ctx.state.cardFolders.map(x => x.id), ['f1', 'f2', 'new1'], 'UNDO puts it back in its place');
  eq(env.ctx.state.characterCards.filter(c => c.folderId === 'f1').map(c => c.name), ['Bravo', 'Delta'], 'with its members, except one filed elsewhere since');
}

console.log('\n=== E. personas ===');
{
  const env = build(CARDS5, PERS, null, [{ id: 'pf', name: 'Work', collapsed: false }]);
  env.ctx.renderPersonaGrid();
  const g = env.grids.persona;
  eq(names(g.sections['persona-grid--pf']), ['Quill'], 'a persona folder lists its members');
  eq(names(g.sections['persona-grid--none']), ['Pip'], 'the rest under NO FOLDER');
  ok(/use FOLDER on a persona|Work/.test(g.innerHTML) && /openCastFolderPicker\('persona'/.test(g.innerHTML), 'persona rows file into persona folders');
  env.ctx.renderCardGrid();
  ok(!env.grids.card.innerHTML.includes('cast-folder'), 'character folders are a separate list');
  env.ctx.moveToCastFolder('persona', 'p1', 'pf');
  eq(names(env.grids.persona.sections['persona-grid--pf']), ['Pip', 'Quill'], 'filing a persona');
  click(env, env.grids.persona.sections['persona-grid--pf'], 1, 'up');
  eq(env.ctx.state.personaCards.map(p => p.name), ['Quill', 'Pip'], 'persona arrows inside a folder');
}

console.log('\n=== F. export, import, storage ===');
{
  const env = build(CARDS5, PERS, FOLDERS);
  eq(env.ctx._castFoldersUsed('card', env.ctx.state.characterCards), [{ id: 'f1', name: 'Fantasy' }], 'an export carries the folders its entries are in, id and name only');
  eq(env.ctx._castFoldersUsed('card', [env.ctx.state.characterCards[0]]), [], 'and none for an entry in no folder');
  const incoming = [
    { id: 'x1', folderId: 'f1' },                // folder already here
    { id: 'x2', folderId: 'z9' },                // same name as a folder here
    { id: 'x3', folderId: 'z8' },                // made from the file
    { id: 'x4', folderId: 'z8' },                // ...once
    { id: 'x5', folderId: 'gone' },              // no record in the file
    { id: 'x6' },
  ];
  const note = env.ctx._placeImportedCast('card', incoming,
    [{ id: 'z9', name: ' Sci-fi ' }, { id: 'z8', name: 'Noir' }, 'junk', { name: 'no id' }]);
  eq(incoming.map(e => e.folderId || ''), ['f1', 'f2', 'z8', 'z8', '', ''], 'import: kept, matched by name, made, or no folder');
  eq(env.ctx.state.cardFolders.map(f => f.name), ['Fantasy', 'Sci-fi', 'Noir'], 'one folder made');
  eq(note, ' Made 1 folder(s).', 'and the status says so');
  eq(env.ctx.normalizeCastFolders([{ id: 'a', name: ' x ', collapsed: 1, evil: 1 }, { id: 'a', name: 'twin' }, { id: '' }, null, 'j', { id: 'b' }]),
     [{ id: 'a', name: 'x', collapsed: true }, { id: 'b', name: 'Folder', collapsed: false }], 'stored folders are cleaned on the way in');
}
{
  ok(/cardFolders: \[\],\s*\n\s*personaFolders: \[\],/.test(STATE), 'state starts with no folders of either kind');
  const meta = slice(PERSIST, 'function buildStateMeta()', 'function metaPartOf');
  ok(/cardFolders: state\.cardFolders \|\| \[\],/.test(meta) && /personaFolders: state\.personaFolders \|\| \[\],/.test(meta), 'saved and synced with the rest of the non-chat state');
  ok(/state\.cardFolders = _castFolders\(saved\.cardFolders\);/.test(PERSIST) && /state\.personaFolders = _castFolders\(saved\.personaFolders\);/.test(PERSIST), 'read back through normalizeCastFolders');
  ok(/'folders', 'cardFolders', 'personaFolders', 'macros'/.test(SYNC), 'a server snapshot with malformed folder lists is refused');
  ok(/cardFolders: _castFoldersUsed\('card', state\.characterCards\)/.test(DATA) && /personaFolders: _castFoldersUsed\('persona', state\.personaCards\)/.test(DATA)
     && /cardFolders: _castFoldersUsed\('card', \[card\]\)/.test(DATA), 'Characters, Personas and one-character exports carry their folders');
  ok(/_placeImportedCast\('card', newCards, data\.cardFolders\)/.test(DATA) && /_placeImportedCast\('persona', newPersonas, data\.personaFolders\)/.test(DATA), 'and the imports place them');
  ok(/cardFolders: state\.cardFolders \|\| \[\],\s*\n\s*personaFolders: state\.personaFolders \|\| \[\],/.test(DATA) && /state\.cardFolders\s+= \(typeof normalizeCastFolders/.test(DATA), 'a full backup carries both out and back');
  ok(/'cardFolders', 'personaFolders',/.test(slice(DATA, 'const _PURGE_FIELDS', ';')), 'PURGE ALL snapshots them for UNDO');
  ok(/'groups', 'cardFolders'\]\);[\s\S]{0,200}state\.cardFolders = \[\];/.test(DATA) && /'activePersonaId', 'personaFolders'\]\);[\s\S]{0,120}state\.personaFolders = \[\];/.test(DATA),
     'resetting characters or personas clears their folders, with UNDO');
  ok(/newCastFolder\('card'\)/.test(HTML) && /newCastFolder\('persona'\)/.test(HTML), 'CAST has + FOLDER for characters and for personas');
  ok(/\.cast-folder-body\s*\{/.test(CSS) && /\.cast-folder-add\s*\{/.test(CSS), 'the styles are there');
  ok(/castFolderKeyFn\('persona'\)/.test(PERSONAS) && /renderCastGrid\('persona'/.test(PERSONAS), 'personas use the shared renderer and mover');
}

console.log('\n=== G. a folder named like markup ===');
{
  const env = build(CARDS5, PERS, [{ id: 'f1" onclick="x', name: '<img src=x onerror=1>', collapsed: false }]);
  env.ctx.state.characterCards[1].folderId = 'f1" onclick="x';
  env.ctx.renderCardGrid();
  const html = env.grids.card.innerHTML;
  ok(!html.includes('<img src=x') && html.includes('&lt;img src=x onerror=1&gt;'), 'the name is text');
  ok(!/data-folder-id="f1" onclick/.test(html) && html.includes('data-folder-id="f1&quot; onclick=&quot;x"'), 'the id stays inside its attribute');
  env.ctx.openCastFolderPicker('card', 'a', { stopPropagation() {}, currentTarget: {} });
  ok(!env.popovers[0].includes('<img src=x'), 'and in the picker');
}

console.log('\n=== H. dragging ===');
{
  const ev = (y = 0) => ({ preventDefault() {}, stopPropagation() {}, dataTransfer: { setData() {} }, clientY: y,
    currentTarget: { classList: { add() {}, remove() {} }, getBoundingClientRect: () => ({ top: 0, height: 20 }), contains: () => false } });
  const env = build(CARDS5, PERS, FOLDERS, [{ id: 'pf', name: 'Mine', collapsed: false }]);
  const c = env.ctx;
  c.renderCardGrid();
  ok(/<div class="card-item[^>]*draggable="true"[^>]*ondragstart="onCastDragStart\('card','a',event\)"/.test(env.grids.card.innerHTML), 'character rows can be dragged');
  c.renderPersonaGrid();
  ok(/draggable="true"[^>]*ondragstart="onCastDragStart\('persona','p1',event\)"/.test(env.grids.persona.innerHTML), 'and persona rows');
  ok(/class="folder-hdr cast-folder-hdr"[^>]*ondrop="onCastFolderDrop\('card','f1',event\)"/.test(env.grids.card.innerHTML), 'a folder header takes a drop');
  ok(/class="unfiled-label cast-unfiled-label"[^>]*ondrop="onCastFolderDrop\('card','',event\)"/.test(env.grids.card.innerHTML), 'and so does NO FOLDER');

  c.onCastDragStart('card', 'a', ev()); c.onCastFolderDrop('card', 'f2', ev());
  eq(c.state.characterCards.find(x => x.id === 'a').folderId, 'f2', 'dropped on a folder: filed there');
  c.onCastDragStart('card', 'b', ev()); c.onCastFolderDrop('card', '', ev());
  ok(!('folderId' in c.state.characterCards.find(x => x.id === 'b')), 'dropped on NO FOLDER: out of its folder');

  c.onCastDragStart('card', 'c', ev()); c.onCastRowDrop('card', 'e', ev(2));
  eq(order(env), ['Alpha', 'Bravo', 'Delta', 'Charlie', 'Echo'], 'dropped on the top half of a row: just above it');
  eq(c.state.characterCards.find(x => x.id === 'c').folderId, 'f1', 'and into that row\'s folder');
  c.onCastDragStart('card', 'a', ev()); c.onCastRowDrop('card', 'b', ev(18));
  eq(order(env), ['Bravo', 'Alpha', 'Delta', 'Charlie', 'Echo'], 'the bottom half: just below it');
  ok(!('folderId' in c.state.characterCards.find(x => x.id === 'a')), 'taking that row\'s lack of a folder too');

  const before = JSON.stringify(c.state);
  c.onCastDragStart('persona', 'p1', ev()); c.onCastFolderDrop('card', 'f1', ev()); c.onCastRowDrop('card', 'a', ev());
  eq(JSON.stringify(c.state), before, 'a persona dropped among characters changes nothing');
  c.onCastDragStart('card', 'a', ev()); c.onCastDragEnd(); c.onCastFolderDrop('card', 'f1', ev());
  ok(!('folderId' in c.state.characterCards.find(x => x.id === 'a')), 'a drag that ended elsewhere leaves nothing behind');
  c.onCastDragStart('card', 'a', ev()); c.onCastRowDrop('card', 'a', ev());
  eq(order(env), ['Bravo', 'Alpha', 'Delta', 'Charlie', 'Echo'], 'dropped on itself: nothing moves');
  ok(/\.card-item\.drag-over-before/.test(CSS) && /\.cast-folder-hdr\.drag-folder-over/.test(CSS), 'the drag marks have styles');
}

console.log('\n=== I. the home screen ===');
{
  const env = build(CARDS5, PERS);
  const c = env.ctx;
  vm.runInContext(fnSrc(DASH, 'landingCharHtml') + '\n' + fnSrc(DASH, 'landingCharsHtml'), c);
  const cardsIn = h => [...h.matchAll(/landing-char-name">([^<]*)</g)].map(m => m[1]);
  let h = c.landingCharsHtml();
  ok(!h.includes('landing-char-folder'), 'no folders: no folder rows');
  eq(cardsIn(h), ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'], 'and the flat list as before');

  c.state.cardFolders = FOLDERS.map(f => ({ ...f }));
  h = c.landingCharsHtml();
  eq(cardsIn(h), ['Bravo', 'Delta', 'Echo', 'Alpha', 'Charlie'], 'folders first with their members, then the rest');
  ok(/class="landing-char-folder" role="button" tabindex="0" aria-expanded="true" data-folder-id="f1"[^>]*onclick="toggleCastFolder\('card','f1'\)"/.test(h), 'a folder row opens and closes like CAST\'s');
  ok(h.includes('// empty') && h.includes('// NO FOLDER'), 'an empty folder says so, and the rest sit under NO FOLDER');
  c.state.cardFolders[0].collapsed = true;
  h = c.landingCharsHtml();
  eq(cardsIn(h), ['Alpha', 'Charlie'], 'a closed folder hides its members');
  ok(/aria-expanded="false" data-folder-id="f1"[\s\S]*?<span class="folder-count">3</, 'and still counts them');

  ok(/const charHtml = landingCharsHtml\(\);/.test(DASH), 'the home screen draws the list this way');
  ok(/render: \(\) => \{ renderCardGrid\(\); castRefreshLanding\(\); \}/.test(CARDS), 'and redraws it when the character folders change');
  ok(/\.landing-char-folder\s*\{/.test(DASHCSS), 'with its own styles');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
