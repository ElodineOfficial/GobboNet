/**
 * ABOUT > CREDITS (Eli, Dec 22): "in the abouts, add an expanding section at
 * the bottom. It should be the credits, to thank everyone who's contributed."
 *
 *   A. It is the last thing in ABOUT, a <details> that folds like a CONFIG
 *      section, and it starts closed.
 *   B. Nobody is missed: every person CONTRIBUTORS.md credits is named in it,
 *      under a heading for each of that file's groups.
 *   C. openAbout wires it with CONFIG's helpers, so it stays the way the
 *      person leaves it.
 *   D. It loads nothing: no links, pictures, scripts or handlers.
 */
import { fileURLToPath } from 'node:url';
import fs from 'fs';
import vm from 'vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const HTML = fs.readFileSync(ROOT + '/chat.html', 'utf8');
const MD = fs.readFileSync(ROOT + '/CONTRIBUTORS.md', 'utf8');
const SCHED = fs.readFileSync(ROOT + '/js/22-scheduler.js', 'utf8');
const UTILS = fs.readFileSync(ROOT + '/js/18-utils.js', 'utf8');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra ? '\n      ' + extra : '')); }
};

const aboutStart = HTML.indexOf('id="about-modal"');
const ABOUT = HTML.slice(aboutStart, HTML.indexOf('<script', aboutStart));
const cStart = ABOUT.indexOf('<details class="cfg-section about-credits"');
const cEnd = ABOUT.indexOf('</details>', cStart);
const CREDITS = cStart < 0 ? '' : ABOUT.slice(cStart, cEnd + 10);

console.log('\n=== A. a folding section at the bottom of ABOUT ===');
{
  ok(CREDITS.length > 0, 'ABOUT has a CREDITS <details>');
  ok(/id="about-credits"/.test(CREDITS), 'it has the id openAbout looks for');
  ok(!/<details[^>]*\bopen\b/.test(CREDITS.slice(0, CREDITS.indexOf('>') + 1)), 'it starts closed');
  ok(/<summary class="cfg-section-title">[^<]*Credits/.test(CREDITS), "its heading is CONFIG's section heading, and says Credits");
  const after = ABOUT.slice(cEnd + 10, ABOUT.indexOf('class="modal-actions"'));
  ok(!/class="|<div style/.test(after.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/div>/g, '')), 'nothing comes after it but the CLOSE button', after.trim().slice(0, 120));
}

console.log('\n=== B. every name in CONTRIBUTORS.md ===');
{
  const norm = (t) => t.toLowerCase().replace(/&[a-z]+;/g, ' ').replace(/[^a-z0-9]/g, '');
  const text = norm(CREDITS.replace(/<[^>]+>/g, ' '));
  const groups = [];
  let cur = null;
  for (const line of MD.split('\n')) {
    const h = /^## (.+)/.exec(line);
    if (h) { cur = h[1].trim(); continue; }
    if (!cur || cur === 'How credit works here') continue;
    const m = /^- (.+?) - /.exec(line);
    if (!m) continue;
    let who = m[1].replace(/\(@[^)]*\)/g, '');
    for (const one of who.split(/ and /)) {
      const n = one.replace(/@/g, '').trim();
      if (n) groups.push({ group: cur, name: n });
    }
  }
  ok(groups.length >= 40, `CONTRIBUTORS.md parsed: ${groups.length} names`);
  const missing = groups.filter(g => !text.includes(norm(g.name)));
  ok(missing.length === 0, 'every one is in CREDITS', missing.map(g => g.group + ': ' + g.name).join(', '));
  for (const [g, head] of [['Code contributions', 'CODE'], ['Themes', 'THEMES'], ['Security', 'SECURITY'], ['Reports, findings, and testing', 'REPORTS']]) {
    ok(MD.includes('## ' + g), `CONTRIBUTORS.md has ${g}`);
    ok(new RegExp('about-credits-head">' + head).test(CREDITS), `CREDITS has a ${head} group`);
  }
  // Each theme maker sits beside the theme they made.
  for (const [who, theme] of [['Dae', 'Gobbo Glamour'], ['Larck Drakengold', 'Game Boy'], ['Roguetinkerer', 'Light Mode'], ['Cringelord', 'Sidebar Overhaul'], ['Cyrus649', 'Gobbo Nosferatu']]) {
    ok(new RegExp('<li><b>' + who + '</b>[^<]*' + theme).test(CREDITS), `${who} is credited for ${theme}`);
  }
  ok(/Discord/.test(CREDITS), 'the Discord community is thanked too');
}

console.log('\n=== C. openAbout folds it with the CONFIG helpers ===');
{
  const store = {};
  const listeners = {};
  const det = { open: false, addEventListener: (t, f) => { listeners[t] = f; }, closest: () => null };
  const els = { 'about-modal': { classList: { add() {}, remove() {} } }, 'about-credits': det };
  const ctx = {
    document: { getElementById: (id) => els[id] || null },
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    renderAboutBuild() {}, _fetchAboutHealth: () => ({ then() {} }),
    console,
  };
  vm.createContext(ctx);
  vm.runInContext(UTILS.slice(UTILS.indexOf('function sectionSetOpen'), UTILS.indexOf('function revealCollapsed')), ctx);
  const s = SCHED.indexOf('function openAbout()');
  vm.runInContext(SCHED.slice(s, SCHED.indexOf('function closeAbout', s)), ctx);
  ctx.openAbout();
  ok(det.open === false, 'first time: closed');
  ok(typeof listeners.toggle === 'function', 'it remembers how it is left');
  det.open = true; listeners.toggle();
  ok(store['gobbonet.about.open.credits'] === '1', 'opening it is remembered');
  ctx.openAbout();
  ok(det.open === true, 'and it is open the next time ABOUT opens');
  det.open = false; listeners.toggle();
  ctx.openAbout();
  ok(det.open === false, 'closing it is remembered too');
  delete els['about-credits'];
  let threw = false; try { ctx.openAbout(); } catch (_) { threw = true; }
  ok(!threw, 'a page without it still opens ABOUT');
}

console.log('\n=== D. it loads nothing ===');
{
  ok(!/<a\b|<img\b|<script\b|<iframe\b|\bsrc=|\bhref=|\bon[a-z]+=/i.test(CREDITS), 'no links, pictures, scripts or handlers');
  ok(!/https?:\/\//.test(CREDITS.replace(/<!--[\s\S]*?-->/g, '')), 'no addresses');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
