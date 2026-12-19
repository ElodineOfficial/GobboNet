/**
 * Swipe the UNDO toast away (Discord request, 11 December 2026).
 *
 * Drives the real UNDO block of js/18-utils.js with a fake clock, a minimal
 * DOM and synthetic pointer events.
 *
 *   A. A drag sideways past a third of the toast, a drag down, or a quick
 *      flick hides it. It only hides (Eli, 11 Dec 2026): UNDO is still
 *      pending, sync is still held, and the delete becomes final when the
 *      ten seconds run out, not before.
 *   B. A short drag, a drag up, or a cancelled one springs back: UNDO is
 *      still on offer.
 *   C. A tap still presses UNDO; a drag that starts on UNDO never does.
 *   D. The x button does what a swipe does, for a keyboard or a mouse.
 *   E. Ctrl+Z after a swipe still undoes; the next toast comes back in place.
 *   F. Styles: the page doesn't scroll under the drag; the x is styled.
 */
import fs from 'fs';
import vm from 'vm';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const read = f => fs.readFileSync(`${ROOT}/${f}`, 'utf8');
const UTILS = read('js/18-utils.js');
const CSS = read('css/13-components.css');

let pass = 0, fail = 0;
const ok = (c, l, extra) => {
  if (c) { pass++; console.log('  ✓ ' + l); }
  else { fail++; console.log('  ✗ ' + l + (extra !== undefined ? '\n      ' + JSON.stringify(extra).slice(0, 400) : '')); }
};

function harness() {
  let now = 0;
  const timers = [], docListeners = {}, els = {};
  const mkEl = (tag) => {
    const e = { tag, children: [], attrs: {}, style: {}, textContent: '', offsetWidth: 300, parent: null,
      ls: [],
      classList: { s: new Set(), add(c) { this.s.add(c); }, remove(c) { this.s.delete(c); }, contains(c) { return this.s.has(c); } },
      setAttribute(k, v) { this.attrs[k] = v; },
      appendChild(c) { c.parent = this; this.children.push(c); if (c.id) els[c.id] = c; return c; },
      addEventListener(t, f, cap) { this.ls.push({ t, f, cap: !!cap }); },
      querySelector(sel) { return this.children.find(c => c.className === sel.slice(1)) || null; },
      setPointerCapture(id) { this.captured = id; },
      releasePointerCapture() { this.captured = null; },
    };
    return e;
  };
  const body = mkEl('body');
  const ctx = {
    console: { log() {}, warn() {}, error() {} },
    Date: { now: () => now },
    setTimeout: (f, ms) => { const t = { f, at: now + ms, done: false }; timers.push(t); return t; },
    clearTimeout: (t) => { if (t) t.done = true; },
    document: { body, getElementById: (id) => els[id] || null, createElement: mkEl,
      addEventListener: (t, f) => { (docListeners[t] = docListeners[t] || []).push(f); } },
  };
  ctx.saves = 0; ctx.flushes = 0;
  ctx.saveState = () => { ctx.saves++; };
  ctx.scheduleStateSync = () => {};
  ctx.flushStateSync = () => { ctx.flushes++; };
  vm.createContext(ctx);
  vm.runInContext(UTILS.slice(UTILS.indexOf('/* ================================================================\n   UNDO (1.7.9, F8)')), ctx);
  ctx.advance = (ms) => { now += ms; for (const t of timers) if (!t.done && t.at <= now) { t.done = true; t.f(); } };
  ctx.toast = () => els['undo-toast'];
  ctx.part = (cls) => ctx.toast().querySelector('.' + cls);
  // Dispatch with capture on the toast first, then the target's own listeners.
  ctx.fire = (target, type, props = {}) => {
    let stopped = false;
    const ev = Object.assign({ type, target, pointerId: 1, button: 0, cancelable: true, timeStamp: now,
      stopPropagation() { stopped = true; }, preventDefault() { this.defaultPrevented = true; } }, props);
    const path = []; for (let n = target; n; n = n.parent) path.unshift(n);
    for (const n of path) for (const l of n.ls) if (l.t === type && l.cap && !stopped) l.f(ev);
    for (const n of path.slice().reverse()) for (const l of n.ls) if (l.t === type && !l.cap && !stopped) l.f(ev);
    return ev;
  };
  ctx.key = (e) => { for (const f of docListeners.keydown || []) f(Object.assign({ preventDefault() {} }, e)); };
  // A drag: down at (x0, y0), moves in steps of `stepMs`, up at the end.
  ctx.drag = (target, path, { stepMs = 30, cancel = false, click = false } = {}) => {
    const [x0, y0] = path[0];
    ctx.fire(target, 'pointerdown', { clientX: x0, clientY: y0 });
    for (const [x, y] of path.slice(1)) { now += stepMs; ctx.fire(target, 'pointermove', { clientX: x, clientY: y, timeStamp: now }); }
    const [xe, ye] = path[path.length - 1];
    ctx.fire(target, cancel ? 'pointercancel' : 'pointerup', { clientX: xe, clientY: ye, timeStamp: now });
    if (click) ctx.fire(target, 'click');
  };
  return ctx;
}
function offer(h) {
  const r = { undone: 0, committed: 0 };
  h.undoable({ label: 'Deleted "Tifa"', undo: () => r.undone++, commit: () => r.committed++ });
  return r;
}
const shown = (h) => h.toast().classList.contains('visible');

console.log('\n=== A. a swipe hides it; nothing else changes ===');
{
  const h = offer.h = harness(); const r = offer(h);
  ok(shown(h), 'the toast is up');
  const f0 = h.flushes;
  h.drag(h.toast(), [[400, 700], [420, 701], [480, 702], [520, 703], [560, 704]]);   // 160px of 300
  ok(!shown(h), 'sideways past a third: the toast hides');
  ok(r.committed === 0 && r.undone === 0 && h.undoHoldsSync(), '  and only hides: UNDO is still pending, sync still held', r);
  ok(h.flushes === f0, '  nothing is pushed yet');
  ok(/110%/.test(h.toast().style.transform) && h.toast().style.opacity === '0', '  it carries on to the right while it fades', h.toast().style);
  h.advance(9000);
  ok(r.committed === 0, '  9 seconds in, still not final');
  h.advance(1001);
  ok(r.committed === 1 && r.undone === 0 && !h.undoHoldsSync() && h.flushes > f0, '  at ten seconds the delete becomes final and syncs, as before', r);
}
{
  const h = harness(); const r = offer(h);
  h.drag(h.toast(), [[400, 700], [380, 700], [320, 700], [260, 700]]);
  ok(!shown(h) && r.committed === 0 && /-110%/.test(h.toast().style.transform), 'to the left works too, and goes left');
}
{
  const h = harness(); const r = offer(h);
  h.drag(h.toast(), [[400, 700], [401, 715], [402, 740], [402, 760]]);
  ok(r.committed === 0 && r.undone === 0 && !shown(h), 'down past 50px hides it', r);
  ok(/60px/.test(h.toast().style.transform), '  and it drops down while it fades');
}
{
  const h = harness(); const r = offer(h);
  h.drag(h.toast(), [[400, 700], [412, 700], [430, 700]], { stepMs: 10 });   // 30px, 1.8 px/ms
  ok(!shown(h) && r.committed === 0, 'a quick flick hides it even when short', r);
}
{
  const h = harness(); const r = offer(h);
  h.drag(h.toast(), [[400, 700], [420, 700], [500, 700]]);
  h.advance(10001);
  ok(r.committed === 1, 'after a swipe the ten-second timer commits it exactly once', r);
}

console.log('\n=== B. a short or wrong-way drag springs back ===');
{
  const h = harness(); const r = offer(h);
  h.drag(h.toast(), [[400, 700], [415, 700], [440, 700]], { stepMs: 200 });
  ok(r.committed === 0 && r.undone === 0 && shown(h), 'a slow 40px drag: still on offer', r);
  ok(h.toast().style.transform === '' && h.toast().style.opacity === '', '  and it is back in place', h.toast().style);
  ok(!h.toast().classList.contains('swiping'), '  and no longer marked as being dragged');
  h.advance(10001);
  ok(r.committed === 1, '  and the ten seconds still run out as before');
}
{
  const h = harness(); const r = offer(h);
  h.drag(h.toast(), [[400, 700], [401, 680], [402, 600]]);
  ok(r.committed === 0 && shown(h), 'dragging it up does nothing', r);
}
{
  const h = harness(); const r = offer(h);
  h.drag(h.toast(), [[400, 700], [420, 700], [600, 700]], { cancel: true });
  ok(r.committed === 0 && shown(h) && h.toast().style.transform === '', 'a cancelled drag (the browser took it) springs back', r);
}
{
  const h = harness(); const r = offer(h);
  h.drag(h.toast(), [[400, 700], [404, 702]]);
  ok(r.committed === 0 && shown(h) && !h.toast().style.transform, 'a wobble under 8px is not a drag', r);
}
{
  // The browser may send no click after a drag (the toast hid under the
  // pointer). A later press of UNDO from the keyboard must still count.
  const h = harness(); const r = offer(h);
  h.drag(h.toast(), [[400, 700], [420, 700], [440, 700]], { stepMs: 200 });   // springs back, no click
  h.advance(1000);
  h.fire(h.part('undo-toast-btn'), 'click');
  ok(r.undone === 1, 'when no click follows a drag, the next press of UNDO still works', r);
}

console.log('\n=== C. tapping UNDO still works; dragging from it does not press it ===');
{
  const h = harness(); const r = offer(h);
  const b = h.part('undo-toast-btn');
  h.drag(b, [[500, 700], [502, 701]], { click: true });
  ok(r.undone === 1 && r.committed === 0 && !shown(h), 'a tap on UNDO undoes', r);
}
{
  const h = harness(); const r = offer(h);
  const b = h.part('undo-toast-btn');
  h.drag(b, [[500, 700], [530, 700], [660, 700]], { click: true });
  ok(r.undone === 0 && r.committed === 0 && !shown(h), 'a swipe that starts on UNDO hides it, and the click after it is not a press', r);
}
{
  const h = harness(); const r = offer(h);
  const b = h.part('undo-toast-btn');
  h.drag(b, [[500, 700], [520, 700], [530, 700]], { click: true, stepMs: 200 });
  ok(r.undone === 0 && r.committed === 0 && shown(h), 'a short drag from UNDO springs back and presses nothing', r);
  h.fire(b, 'click');
  ok(r.undone === 1, '  and the next real tap on UNDO works', r);
}

console.log('\n=== D. the x button ===');
{
  const h = harness(); const r = offer(h);
  const x = h.part('undo-toast-close');
  ok(!!x && x.attrs['aria-label'] === 'Hide this (Ctrl+Z still undoes)', 'there is an x, named for screen readers');
  ok(h.toast().children.map(c => c.className).join(' ') === 'undo-toast-text undo-toast-btn undo-toast-close undo-toast-bar', '  after UNDO');
  h.fire(x, 'click');
  ok(r.committed === 0 && r.undone === 0 && !shown(h) && h.undoHoldsSync(), 'pressing it only hides the toast', r);
  h.key({ key: 'z', ctrlKey: true, target: { tagName: 'BODY' } });
  ok(r.undone === 1, '  and Ctrl+Z still undoes', r);
}
{
  const h = harness();
  ok(h.undoDismiss() === false, 'dismissing with nothing pending does nothing');
}

console.log('\n=== E. afterwards ===');
{
  const h = harness(); const r1 = offer(h);
  h.drag(h.toast(), [[400, 700], [420, 700], [600, 700]]);
  h.key({ key: 'z', ctrlKey: true, target: { tagName: 'BODY' } });
  ok(r1.undone === 1 && r1.committed === 0, 'Ctrl+Z after a swipe still undoes', r1);
  const r0 = offer(h);
  h.drag(h.toast(), [[400, 700], [420, 700], [600, 700]]);
  h.key({ key: 'z', ctrlKey: true, target: { tagName: 'TEXTAREA' } });
  ok(r0.undone === 0, '  but not from inside a text field, as before', r0);
  const r2 = offer(h);
  ok(r0.committed === 1, 'a new delete while the old popup is hidden makes the old one final, as before', r0);
  ok(shown(h) && h.toast().style.transform === '' && h.toast().style.opacity === '', 'the next toast comes back in place, not off to the side', h.toast().style);
  ok(h.part('undo-toast-text').textContent === 'Deleted "Tifa"', '  with its own label');
  h.drag(h.toast(), [[400, 700], [420, 700], [600, 700]]);
  h.advance(10001);
  h.key({ key: 'z', ctrlKey: true, target: { tagName: 'BODY' } });
  ok(r2.undone === 0 && r2.committed === 1, 'once the ten seconds are up, Ctrl+Z does nothing', r2);
}

console.log('\n=== F. styles ===');
ok(/#undo-toast \{ touch-action: none;/.test(CSS), 'the page does not scroll under the drag (touch-action: none)');
ok(/#undo-toast\.swiping \{ cursor: grabbing; \}/.test(CSS), 'a grab cursor while dragging');
ok(/\.undo-toast-close \{[^}]*cursor: pointer;/.test(CSS) && /\.undo-toast-close:focus-visible/.test(CSS), 'the x is styled and shows keyboard focus');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
