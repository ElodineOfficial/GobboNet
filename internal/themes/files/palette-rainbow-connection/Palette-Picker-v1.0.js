/* ============================================================================
   PALETTE PICKER - companion mod for Palette // Rainbow Connection   v1.0
   by Dae (DaeNight), 2026-10-17

   WHAT IT DOES
     Sliders for the Palette // Rainbow Connection theme. A PALETTE tab on the right edge (next to
     the other mods' tabs) opens a rail where you:
       - pick a colour from the swatches, or slide the HUE anywhere around
         the colour wheel. Each swatch has its own lightness too (blush is
         pale, wine is deep), and the theme wears it: buttons, bubble edges,
         and in VIVID mode the whole backdrop
       - + ADD COLOUR puts your own colour in as a swatch: the colour picker,
         a hex code (#f4a7c0), or the eyedropper to take one off the screen.
         Click it like any swatch; the sliders work on it too. Right-click
         one of yours (or REMOVE under it) to take it out
       - set STRENGTH, from grey through dusty and candy to as strong as it
         gets (in light mode it tints the background and bubbles too)
       - choose DARK, LIGHT, PASTEL (the whole room a pale tint of your
         colour), VIVID (your colour, exactly, is the chat's backdrop), or
         AUTO (light or dark, following your computer)
       - give one PART its own colour: YOU (your messages, buttons,
         links), AI (its messages) and ROOM (background and borders) each
         take their own colour and strength. ALL changes everything: a
         colour picked on ALL goes to every part. FOLLOW ALL puts one part
         back on the main colour.
       - RAINBOW: switch it ON and your colours drift slowly all the way
         around the colour wheel, in any mode. ALL turns everything
         together, or pick YOU, AI and/or ROOM to turn just those. SPEED
         goes from 20 seconds to 15 minutes a loop. STOP HERE keeps the
         colour on screen as yours and stops the rainbow
       - OPAL: surfaces shimmer through the colours next to yours (bubbles,
         buttons, panels, cards, pop-ups). The slider sets how much; ALL,
         or YOU / AI / ROOM to choose what shimmers
       - SPARKLE (off / few / some / lots): little glints light up at
         random spots on every page, and now and then a shine crosses a
         button
       - FAVOURITES: SAVE THIS LOOK keeps the whole look (mode, colours,
         every part) as a button; click it to come back, right-click to
         remove it. COPY CODE gives a short code (PALETTE:[...]) to share
         a look; paste someone's code in the box and LOAD it
     The whole app changes as you slide, and text stays readable whatever
     you pick. Warnings, errors and success messages move to colours that
     stand out from all the parts you set. Your pick is remembered in this
     browser. RESET goes back to the numbers written in the theme itself.

     CARD COLOURS: a character card can colour its own text.
       PALETTE   every card's text and dialogue in your palette's colours
       READABLE  (the default) each card keeps the colours it chose, nudged
                 lighter or darker only where they would be hard to read
                 (mostly on light and pastel backgrounds: pale yellow on
                 pink, say). A card still on the app's default colours gets
                 the palette's, so on such a card it looks like PALETTE
       EXACT     exactly what the card says, the app's neon defaults too

   HOW TO INSTALL  (no tools needed)
     1. Put the Palette // Rainbow Connection theme on first (it is a
        stylesheet; it is posted with this mod).
     2. Select this whole file (Ctrl+A) and copy it (Ctrl+C).
     3. In GobboNet: MODS panel -> "+ Add script" -> paste -> tick Extension
        Status ENABLED -> SAVE & APPLY.
     4. A PALETTE tab appears on the right edge.

   SETTINGS  (the few lines right below this box: the preset list)

   GOOD TO KNOW
     - Without the theme the rail just says so and changes nothing.
     - Your pick lives in this browser. Another browser or device keeps its
       own (and starts from the numbers in the theme).
     - After pasting a new version into the MODS panel, give GobboNet a few
       seconds to save it before you reload the page, or the old version can
       come back. The rail's header shows which version is running.
   ============================================================================ */

(function () {
  'use strict';

  /* ---- SETTINGS -------------------------------------------------------- */
  // The swatches: a name, a hue (0-360) and a tone (lightness, 0 black ..
  // 1 white). Add, remove, reorder.
  const PRESETS = [
    ['pink', 350, .72], ['rose', 10, .72], ['peach', 40, .72], ['gold', 75, .72], ['mint', 140, .72],
    ['teal', 190, .72], ['sky', 230, .72], ['periwinkle', 270, .72], ['lavender', 300, .72], ['orchid', 325, .72],
    ['blush', 355, .86], ['wine', 5, .38], ['navy', 255, .32], ['cream', 85, .92], ['forest', 150, .38],
  ];
  const MAX_OWN = 10;              // how many colours of your own are kept
  const MAX_FAVS = 12;             // how many favourite looks are kept
  const CARDS_DEFAULT = 'readable';   // CARD COLOURS: 'palette', 'readable' or 'exact'
  const RAINBOW_LOOP = 120;        // RAINBOW: seconds for one trip around the colour wheel, to start with
  const RAINBOW_MIN = 20, RAINBOW_MAX = 900;   // the speed slider's ends, in seconds a loop
  // SPARKLE: for each level (few / some / lots), about how often a glint
  // appears (ms), how many can be lit at once, and about how often a sheen
  // of light crosses a filled button (ms). Each wait is randomised.
  const SPARKLE_LEVELS = [null, { every: 2600, at_once: 2, sheen: 40000 },
                                { every: 1200, at_once: 4, sheen: 22000 },
                                { every: 500,  at_once: 7, sheen: 12000 }];
  // where glints may appear: anything on this list that is on screen
  const SPARKLE_ON = '.message, .btn-fill, .btn, .card-item, .landing-section, .landing-preset-card, .landing-char-card, ' +
    '.landing-sched-item, .thread-item, .modal, .chat-header, .input-area, .cot-block, .ext-entry, .data-section, ' +
    '.search-results-card, .sidebar-header h1, .landing-title, .pp-preset, .pp-fav, .pp-btn.on, ' +
    '.form-group, .ext-section, .cast-section-header, .data-section-header, .modal h2, .modal h3, .tag-pill';
  /* ---------------------------------------------------------------------- */

  const VERSION = '1.0';
  const KEY = 'palettePicker';
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);

  if (window.palettePicker && window.palettePicker.uninstall) { try { window.palettePicker.uninstall(); } catch (e) {} }

  const PARTS = ['you', 'ai', 'room'];
  const MODES = ['dark', 'light', 'pastel', 'vibrant', 'auto'];
  const CARD_MODES = ['palette', 'readable', 'exact'];
  const blankPart = () => ({ hue: null, vivid: null, tone: null });
  const blankParts = () => ({ you: blankPart(), ai: blankPart(), room: blankPart() });
  const blankRainbow = () => ({ on: false, parts: { you: true, ai: true, room: true }, loop: RAINBOW_LOOP, since: 0 });
  const blankOpal = () => ({ amount: null, parts: { you: true, ai: true, room: true } });
  let pick = { hue: null, vivid: null, tone: null, mode: null, cards: CARDS_DEFAULT, parts: blankParts(), own: [], favs: [], rainbow: blankRainbow(),
               opal: blankOpal(), sparkle: 0 };
  try { Object.assign(pick, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  pick.parts = Object.assign(blankParts(), pick.parts || {});
  for (const p of PARTS) { pick.parts[p] = Object.assign(blankPart(), pick.parts[p]); delete pick.parts[p].shade; }
  delete pick.shade;
  if (pick.tone === undefined) pick.tone = null;
  if (!Array.isArray(pick.own)) pick.own = [];
  if (!Array.isArray(pick.favs)) pick.favs = [];
  if (pick.cardFix !== undefined) { pick.cards = pick.cardFix ? 'readable' : 'exact'; delete pick.cardFix; }
  if (!CARD_MODES.includes(pick.cards)) pick.cards = CARDS_DEFAULT;
  pick.rainbow = Object.assign(blankRainbow(), pick.rainbow || {});
  pick.rainbow.parts = Object.assign(blankRainbow().parts, pick.rainbow.parts || {});
  pick.opal = Object.assign(blankOpal(), pick.opal || {});
  pick.opal.parts = Object.assign(blankOpal().parts, pick.opal.parts || {});
  if (![0, 1, 2, 3].includes(pick.sparkle)) pick.sparkle = 0;
  const MODE_NUM = { dark: 0, light: 1, vibrant: 2, pastel: 3 };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(pick)); } catch (e) {} };

  const themeOn = () => getComputedStyle(root).getPropertyValue('--pal-m').trim() !== '';
  const num = (name) => parseFloat(getComputedStyle(root).getPropertyValue(name)) || 0;
  const sysLight = window.matchMedia('(prefers-color-scheme: light)');

  const KNOBS = ['--pal-hue', '--pal-vivid', '--pal-tone', '--pal-mode', '--pal-auto'];
  function themeNumbers() {
    const saved = KNOBS.map(p => [p, root.style.getPropertyValue(p)]);
    saved.forEach(([p]) => root.style.removeProperty(p));
    const k = num('--pal-mode');
    const t = { hue: num('--pal-hue'), vivid: num('--pal-vivid'), tone: num('--pal-tone'),
                mode: num('--pal-auto') >= 0.5 ? 'auto' : k >= 2.5 ? 'pastel' : k >= 1.5 ? 'vibrant' : k >= 0.5 ? 'light' : 'dark' };
    saved.forEach(([p, v]) => { if (v) root.style.setProperty(p, v); });
    return t;
  }
  const current = () => {
    const t = themeNumbers();
    return { hue: pick.hue ?? t.hue, vivid: pick.vivid ?? t.vivid, tone: pick.tone ?? t.tone, mode: pick.mode ?? t.mode };
  };
  const isLight = (mode) => mode === 'light' || (mode === 'auto' && sysLight.matches);
  const customParts = () => PARTS.some(p => pick.parts[p].hue != null || pick.parts[p].vivid != null || pick.parts[p].tone != null);

  const roomTone = () => pick.parts.room.tone ?? current().tone;

  const lightScheme = (mode) => isLight(mode) || mode === 'pastel' || (mode === 'vibrant' && roomTone() >= 0.6);

  function apply() {

    const mode = current().mode, look = mode + '|' + (lightScheme(mode) ? 'light' : 'dark');
    const flipped = lastLook !== null && look !== lastLook;
    lastLook = look;
    if (flipped && document.startViewTransition && !calm.matches && !document.hidden) {
      try { document.startViewTransition(applyNow); return; } catch (e) {  }
    }
    applyNow();
  }
  function applyNow() {
    const s = root.style;
    themeCache = themeNumbers(); alertCache.clear();
    if (pick.vivid == null) s.removeProperty('--pal-vivid'); else s.setProperty('--pal-vivid', String(pick.vivid));
    if (pick.tone == null) s.removeProperty('--pal-tone'); else s.setProperty('--pal-tone', String(pick.tone));
    if (pick.mode == null) { s.removeProperty('--pal-mode'); s.removeProperty('--pal-auto'); }
    else {
      s.setProperty('--pal-mode', String(MODE_NUM[pick.mode] ?? 0));
      s.setProperty('--pal-auto', pick.mode === 'auto' ? '1' : '0');
    }
    for (const p of PARTS) {
      const v = pick.parts[p];
      if (v.vivid == null) s.removeProperty(`--pal-${p}-vivid`); else s.setProperty(`--pal-${p}-vivid`, String(v.vivid));
      if (v.tone == null) s.removeProperty(`--pal-${p}-tone`); else s.setProperty(`--pal-${p}-tone`, String(v.tone));
    }
    writeHues(fastCurrent(), drift());

    for (const p of PARTS) {
      if (pick.opal.amount == null) s.removeProperty(`--pal-opal-${p}`);
      else s.setProperty(`--pal-opal-${p}`, String(pick.opal.parts[p] ? pick.opal.amount : 0));
    }
    placeSwatches();

    root.dataset.palScheme = lightScheme(current().mode) ? 'light' : 'dark';
    root.classList.toggle('pal-cards-palette', pick.cards === 'palette');
    placeAlerts();
    fixCardsSoon(true);
  }

  let lastLook = null;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  let themeCache = null;
  const alertCache = new Map();
  const wrap = (h) => ((h % 360) + 360) % 360;
  function drift() {
    const rb = pick.rainbow;
    if (!rb.on) return 0;
    return Math.floor(wrap((Date.now() - rb.since) / (rb.loop * 1000) * 360));
  }
  const drifts = (p) => pick.rainbow.on && !!pick.rainbow.parts[p];
  function shownHue(p, c, d) {
    const base = pick.parts[p].hue ?? c.hue;
    return drifts(p) ? wrap(base + d) : base;
  }
  function fastCurrent() {
    const t = themeCache || (themeCache = themeNumbers());
    return { hue: pick.hue ?? t.hue, vivid: pick.vivid ?? t.vivid, tone: pick.tone ?? t.tone, mode: pick.mode ?? t.mode };
  }
  function writeHues(c, d) {
    const s = root.style, put = (name, v) => v == null ? s.removeProperty(name) : s.setProperty(name, String(v));
    if (d && PARTS.every(drifts)) {
      put('--pal-hue', wrap(c.hue + d));
      for (const p of PARTS) put(`--pal-${p}-hue`, pick.parts[p].hue == null ? null : wrap(pick.parts[p].hue + d));
    } else {
      put('--pal-hue', pick.hue);
      for (const p of PARTS) put(`--pal-${p}-hue`, d && drifts(p) ? shownHue(p, c, d) : pick.parts[p].hue);
    }
  }
  function placeAlertsRemembered(c, d) {
    const key = [lastLook, ...PARTS.map(p => Math.round(shownHue(p, c, d) / 4)), c.vivid, c.tone,
                 ...PARTS.map(p => [pick.parts[p].vivid, pick.parts[p].tone])].join(',');
    const s = root.style, got = alertCache.get(key);
    if (got) { ALERTS.forEach(([k], i) => s.setProperty(`--pal-${k}-h`, got[i])); return; }
    placeAlerts();
    if (alertCache.size > 400) alertCache.clear();
    alertCache.set(key, ALERTS.map(([k]) => s.getPropertyValue(`--pal-${k}-h`)));
  }
  let lastDrift = -1;
  function rainbowTick() {
    if (!pick.rainbow.on || document.hidden || !themeOn()) return;
    const d = drift();
    if (d === lastDrift) return;
    lastDrift = d;
    const c = fastCurrent();
    writeHues(c, d);
    placeSwatches(c);
    placeAlertsRemembered(c, d);
    if (pick.cards === 'readable' && d % 30 === 0) fixCardsSoon();
    const now = $('pp-rb-now'); if (now) now.textContent = PARTS.filter(drifts).map(p => p + ' ' + Math.round(shownHue(p, c, d)) + '\u00b0').join(' \u00b7 ');
  }
  function setRainbow(patch) {
    const rb = pick.rainbow, now = Date.now();
    if (patch.loop != null && rb.on) {
      const turned = wrap((now - rb.since) / (rb.loop * 1000) * 360) / 360;
      rb.since = now - turned * patch.loop * 1000;
    }
    if (patch.on && !rb.on) rb.since = now;
    if (patch.parts) Object.assign(rb.parts, patch.parts);
    if (patch.on != null) rb.on = patch.on;
    if (patch.loop != null) rb.loop = patch.loop;
    lastDrift = -1; save(); apply(); show();
  }

  function stopHere() {
    const c = fastCurrent(), d = drift();
    if (!pick.rainbow.on) return;
    if (d && PARTS.every(drifts)) {
      pick.hue = wrap(c.hue + d);
      for (const p of PARTS) if (pick.parts[p].hue != null) pick.parts[p].hue = wrap(pick.parts[p].hue + d);
    } else if (d) {
      for (const p of PARTS) if (drifts(p)) pick.parts[p].hue = shownHue(p, c, d);
    }
    pick.rainbow.on = false; lastDrift = -1; save(); apply(); show();
  }

  const loopOf = (v) => Math.round(RAINBOW_MIN * Math.pow(RAINBOW_MAX / RAINBOW_MIN, v / 100));
  const sliderOf = (loop) => Math.round(100 * Math.log(loop / RAINBOW_MIN) / Math.log(RAINBOW_MAX / RAINBOW_MIN));
  const loopText = (sec) => sec < 90 ? sec + ' s a loop' : (Math.round(sec / 30) / 2) + ' min a loop';

  let sparkTimer = 0, sheenTimer = 0, lastTarget = null;
  const jitter = (ms) => ms * (0.4 + Math.random() * 1.2);
  function layer() {
    let l = $('pal-sparkles');
    if (!l) { l = document.createElement('div'); l.id = 'pal-sparkles'; l.setAttribute('aria-hidden', 'true'); document.body.appendChild(l); }
    return l;
  }
  function glowOf(el) {
    if (el.closest('.message-user, .btn-fill, .thread-item.active')) return 'var(--user-border)';
    if (el.closest('.message-assistant, .cot-block')) return 'var(--ai-border)';
    return 'var(--cyan-bright)';
  }
  function spotOn(el) {
    const r = el.getBoundingClientRect(), k = Math.random();
    if (k < 0.6) return [Math.random() < 0.5 ? r.left : r.right, Math.random() < 0.5 ? r.top : r.bottom, r];
    const t = Math.random(), side = Math.floor(Math.random() * 4);
    return [[r.left + t * r.width, r.right, r.left + t * r.width, r.left][side], [r.top, r.top + t * r.height, r.bottom, r.top + t * r.height][side], r];
  }
  function sparkleOnce() {
    const lv = SPARKLE_LEVELS[pick.sparkle];
    if (!lv || document.hidden || !themeOn()) return;
    const l = layer();
    if (l.childElementCount >= lv.at_once) return;
    const all = document.querySelectorAll(SPARKLE_ON);
    if (!all.length) return;
    const vw = innerWidth, vh = innerHeight;
    for (let tries = 0; tries < 12; tries++) {
      const el = all[Math.floor(Math.random() * all.length)];
      if (el === lastTarget || !el.getClientRects().length) continue;
      const [x, y, r] = spotOn(el);
      if (r.width < 14 || r.height < 10 || x < 4 || y < 4 || x > vw - 4 || y > vh - 4) continue;

      const hit = document.elementFromPoint(Math.min(Math.max(x, r.left + 3), r.right - 3), Math.min(Math.max(y, r.top + 3), r.bottom - 3));
      if (!hit || (hit !== el && !el.contains(hit))) continue;
      lastTarget = el;
      const g = document.createElement('i'), size = 9 + Math.random() * 13;
      g.className = 'pal-spark';
      g.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;` +
        `--spark-glow:${glowOf(el)};--spark-turn:${Math.round(Math.random() * 90)}deg;animation-duration:${Math.round(900 + Math.random() * 700)}ms`;
      g.addEventListener('animationend', () => g.remove());
      setTimeout(() => g.remove(), 3000);
      l.appendChild(g);
      return;
    }
  }
  function sheenOnce() {
    if (!SPARKLE_LEVELS[pick.sparkle] || document.hidden || !themeOn()) return;
    const btns = [...document.querySelectorAll('.btn-fill')].filter(b => { const r = b.getBoundingClientRect();
      return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; });
    if (!btns.length) return;
    const b = btns[Math.floor(Math.random() * btns.length)];
    b.classList.add('pal-sheen');
    setTimeout(() => b.classList.remove('pal-sheen'), 1300);
  }
  function scheduleSparkle() {
    clearTimeout(sparkTimer); clearTimeout(sheenTimer);
    const lv = SPARKLE_LEVELS[pick.sparkle];
    if (!lv) { const l = $('pal-sparkles'); if (l) l.textContent = ''; return; }
    const spark = () => { sparkleOnce(); sparkTimer = setTimeout(spark, jitter(lv.every)); };
    const sheen = () => { sheenOnce(); sheenTimer = setTimeout(sheen, jitter(lv.sheen)); };
    sparkTimer = setTimeout(spark, jitter(lv.every));
    sheenTimer = setTimeout(sheen, jitter(lv.sheen));
  }

  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const memo = new Map();
  function rgba(c) {
    if (memo.has(c)) return memo.get(c);
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = 'rgba(0,0,0,0)'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data, v = [d[0], d[1], d[2], d[3] / 255];
    if (memo.size > 500) memo.clear();
    memo.set(c, v); return v;
  }
  const over = (t, u) => [0, 1, 2].map(i => t[i] * t[3] + u[i] * (1 - t[3]));
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  function behind(el) {
    const layers = [];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const c = rgba(getComputedStyle(n).backgroundColor);
      if (c[3] > 0) { layers.push(c); if (c[3] >= 0.999) break; }
    }
    let col = [255, 255, 255];
    for (let i = layers.length - 1; i >= 0; i--) col = over(layers[i], col);
    return col;
  }

  function toLab(c) {
    const [r, g, b] = c.map(lin);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
  }
  function fromLab([L, A, B]) {
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const s = (L - 0.0894841775 * A - 1.2914855480 * B) ** 3;
    const g = (v) => { v = Math.max(0, Math.min(1, v)); return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); };
    return [g(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
            g(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
            g(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)];
  }
  function readable(fg, bg) {
    if (ratio(fg, bg) >= 4.5) return null;
    const lab = toLab(fg), up = lum(bg) < 0.18;
    for (let L = lab[0], i = 0; i < 40; i++) {
      L += up ? 0.02 : -0.02;
      if (L < 0 || L > 1) break;
      const c = fromLab([L, lab[1] * (1 - i * 0.015), lab[2] * (1 - i * 0.015)]);
      if (ratio(c, bg) >= 4.5) return c.map(Math.round);
    }
    return up ? [255, 255, 255] : [0, 0, 0];
  }

  function swatchOf(css) {
    const c = rgba(css); if (c[3] < 0.5) return null;
    const [L, A, B] = toLab(c);
    const C = Math.hypot(A, B);
    const hue = C < 0.005 ? 0 : (Math.atan2(B, A) * 180 / Math.PI + 360) % 360;
    const hex = '#' + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
    return { hex, hue: Math.round(hue), vivid: +Math.min(2.5, C / 0.15).toFixed(2), tone: +L.toFixed(3) };
  }
  function addOwn(css) {
    const sw = swatchOf(css); if (!sw) return false;
    pick.own = pick.own.filter(o => o.hex !== sw.hex);
    pick.own.unshift(sw); pick.own = pick.own.slice(0, MAX_OWN);
    setColour({ hue: sw.hue, vivid: sw.vivid, tone: sw.tone });
    render(); return true;
  }
  function removeOwn(hex) { pick.own = pick.own.filter(o => o.hex !== hex); save(); render(); }

  function labToLinear([L2, A, B]) {
    const l = (L2 + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m = (L2 - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const q = (L2 - 0.0894841775 * A - 1.2914855480 * B) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * q,
            -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * q,
            -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * q];
  }
  const inGamut = (v) => v.every(x => x >= -0.0005 && x <= 1.0005);
  function exactRGB(L2, C, h) {
    const lab = (c) => [L2, c * Math.cos(h * Math.PI / 180), c * Math.sin(h * Math.PI / 180)];
    let c = C;
    if (!inGamut(labToLinear(lab(c)))) {
      let lo = 0, hi = C;
      for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (inGamut(labToLinear(lab(mid)))) lo = mid; else hi = mid; }
      c = lo;
    }
    return fromLab(lab(c));
  }
  const rgbCss = (c) => 'rgb(' + c.map(v => Math.round(v)).join(' ') + ')';
  const WHITE = [255, 255, 255], INK = [18, 18, 18], BLACK = [0, 0, 0];
  function letterFor(bg) {
    const w = ratio(WHITE, bg), k = ratio(INK, bg);
    if (Math.max(w, k) >= 4.5) return w >= k ? WHITE : INK;
    return ratio(BLACK, bg) > w ? BLACK : WHITE;
  }
  function placeSwatches(c) {
    c = c || current(); const s = root.style, d = drift();
    const of = (p) => { const v = pick.parts[p] || {};
      return { hue: shownHue(p, c, d), vivid: v.vivid ?? c.vivid, tone: v.tone ?? c.tone }; };

    const y = of('you');
    let fill = exactRGB(y.tone, 0.15 * y.vivid, y.hue), on = letterFor(fill);
    for (let i = 0, L2 = y.tone; i < 40 && ratio(on, fill) < 4.5; i++) {
      L2 += on === WHITE ? -0.01 : 0.01;
      fill = exactRGB(L2, 0.15 * y.vivid, y.hue);
    }
    s.setProperty('--pal-you-swatch', rgbCss(fill));
    s.setProperty('--pal-you-on', rgbCss(on));

    const r = of('room');
    const room = exactRGB(r.tone, 0.15 * r.vivid, r.hue);
    const ron = ratio(WHITE, room) >= ratio(BLACK, room) ? WHITE : BLACK;
    s.setProperty('--pal-room-swatch', rgbCss(room));
    s.setProperty('--pal-room-on', rgbCss(ron));
    s.removeProperty('--pal-rflip');
  }

  const ALERTS = [['err', '--red-neon', 24], ['ok', '--green-neon', 145], ['warn', '--amber', 84]];
  const SEPARATE = 0.12;
  let probe = null;
  function resolved(token) {
    if (!probe || !probe.isConnected) { probe = document.createElement('i'); probe.style.display = 'none'; document.body.appendChild(probe); }
    probe.style.color = `var(${token})`;
    return getComputedStyle(probe).color;
  }
  const labOf = (token) => toLab(rgba(resolved(token)));
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const around = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
  function placeAlerts() {
    const s = root.style;
    for (const [key] of ALERTS) s.removeProperty(`--pal-${key}-h`);
    if (!themeOn()) return;
    const parts = ['--cyan-bright', '--magenta', '--cyan-dim', '--pal-fill'].map(labOf);
    const placed = [];
    for (const [key, token, base] of ALERTS) {
      const m = resolved(token).match(/oklch\(([\d.]+)%? ([\d.]+)/);
      if (!m) continue;
      const L = parseFloat(m[1]) > 1 ? parseFloat(m[1]) / 100 : parseFloat(m[1]), C = parseFloat(m[2]);
      let best = null, bestCost = 1e9, fallback = base, fallbackScore = -1, lab = null;
      for (let h = 0; h < 360; h += 3) {
        const c = toLab(fromLab([L, C * Math.cos(h * Math.PI / 180), C * Math.sin(h * Math.PI / 180)]));
        const apart = Math.min(...parts.map(p => dist(c, p)), ...placed.map(p => dist(c, p)));
        if (apart >= SEPARATE && around(h, base) < bestCost) { bestCost = around(h, base); best = h; }
        if (apart > fallbackScore) { fallbackScore = apart; fallback = h; }
      }
      const h = best ?? fallback;
      s.setProperty(`--pal-${key}-h`, String(h));
      placed.push(toLab(fromLab([L, C * Math.cos(h * Math.PI / 180), C * Math.sin(h * Math.PI / 180)])));
    }
  }

  const fixes = new Map();
  function fixCards() {
    let sheet = $('palette-picker-fixes');
    document.querySelectorAll('[data-pal-fix]').forEach(e => e.removeAttribute('data-pal-fix'));
    if (pick.cards === 'exact' && themeOn()) { exactCards(); return; }
    if (pick.cards !== 'readable' || !themeOn()) { if (sheet) sheet.textContent = ''; return; }
    const box = $('messages') || document.body;
    for (const el of box.querySelectorAll('[style*="color"]')) {
      if (!el.style.color || !el.getClientRects().length) continue;
      const fg = rgba(getComputedStyle(el).color);
      if (fg[3] < 0.05) continue;
      const bg = behind(el), fix = readable(over(fg, bg), bg);
      if (!fix) continue;
      const css = 'rgb(' + fix.join(' ') + ')';
      if (!fixes.has(css)) fixes.set(css, 'f' + fixes.size);
      el.dataset.palFix = fixes.get(css);
    }
    if (!sheet) { sheet = document.createElement('style'); sheet.id = 'palette-picker-fixes'; document.head.appendChild(sheet); }
    sheet.textContent = [...fixes].map(([c, id]) => `#messages [data-pal-fix="${id}"] { color: ${c} !important; }`).join('\n');
  }

  function exactCards() {
    const box = $('messages') || document.body;

    for (const el of box.querySelectorAll('.message-content[style*="color"], .dialog-text[style*="color"]')) {
      if (!el.style.color) continue;
      const css = el.style.color;
      if (!fixes.has(css)) fixes.set(css, 'f' + fixes.size);
      el.dataset.palFix = fixes.get(css);
    }
    let sheet = $('palette-picker-fixes');
    if (!sheet) { sheet = document.createElement('style'); sheet.id = 'palette-picker-fixes'; document.head.appendChild(sheet); }
    sheet.textContent = [...fixes].map(([c, id]) => `#messages [data-pal-fix="${id}"] { color: ${c} !important; }`).join('\n');
  }
  let fixPending = false;
  function fixCardsSoon(now) {
    if (now) { fixCards(); return; }
    if (fixPending) return; fixPending = true;
    requestAnimationFrame(() => { fixPending = false; fixCards(); });
  }

  const clampN = (x, lo, hi, dp) => (typeof x === 'number' && isFinite(x)) ? +Math.min(hi, Math.max(lo, x)).toFixed(dp) : null;
  function cleanLook(o) {
    if (!o || typeof o !== 'object') return null;
    const hue = clampN(o.hue, 0, 360, 0), vivid = clampN(o.vivid, 0, 2.5, 2), tone = clampN(o.tone, 0, 1, 3);
    if (hue == null || vivid == null || tone == null || !MODES.includes(o.mode)) return null;
    const parts = blankParts();
    for (const p of PARTS) {
      const v = (o.parts && o.parts[p]) || {};
      parts[p] = { hue: clampN(v.hue, 0, 360, 0), vivid: clampN(v.vivid, 0, 2.5, 2), tone: clampN(v.tone, 0, 1, 3) };
    }

    const r = o.rainbow, mask = r ? clampN(r.mask, 1, 7, 0) : null, loop = r ? clampN(r.loop, RAINBOW_MIN, RAINBOW_MAX, 0) : null;

    const sh = o.shine || {}, op = clampN(sh.opal, 0, 1, 2) || 0, omask = clampN(sh.mask, 1, 7, 0) || 7, sp = clampN(sh.sparkle, 0, 3, 0) || 0;
    return { hue, vivid, tone, mode: o.mode, parts, rainbow: mask && loop ? { mask, loop } : null,
             shine: op || sp ? { opal: op, mask: omask, sparkle: sp } : null };
  }
  const maskOf = (parts) => (parts.you ? 1 : 0) + (parts.ai ? 2 : 0) + (parts.room ? 4 : 0);
  const lookNow = () => { const c = current(), rb = pick.rainbow;
    return cleanLook({ ...c, parts: pick.parts, rainbow: rb.on ? { mask: maskOf(rb.parts), loop: rb.loop } : null,
                       shine: { opal: pick.opal.amount || 0, mask: maskOf(pick.opal.parts), sparkle: pick.sparkle } }); };
  const sameLook = (a, b) => JSON.stringify(cleanLook(a)) === JSON.stringify(cleanLook(b));
  function useLook(look) {
    look = cleanLook(look); if (!look) return false;
    Object.assign(pick, { hue: look.hue, vivid: look.vivid, tone: look.tone, mode: look.mode, parts: look.parts });
    const r = look.rainbow;
    if (r) Object.assign(pick.rainbow, { on: true, since: Date.now(), loop: r.loop, parts: { you: !!(r.mask & 1), ai: !!(r.mask & 2), room: !!(r.mask & 4) } });
    else pick.rainbow.on = false;
    const sh = look.shine;
    pick.opal = { amount: sh ? sh.opal : 0, parts: sh ? { you: !!(sh.mask & 1), ai: !!(sh.mask & 2), room: !!(sh.mask & 4) } : blankOpal().parts };
    pick.sparkle = sh ? sh.sparkle : 0;
    lastDrift = -1; save(); apply(); show(); scheduleSparkle(); return true;
  }
  function saveFav() {
    const look = lookNow(); if (!look) return;
    pick.favs = [look, ...pick.favs.filter(f => !sameLook(f, look))].slice(0, MAX_FAVS);
    save(); render();
  }
  function removeFav(i) { pick.favs.splice(i, 1); save(); render(); }

  function lookCode(look) {
    const l = cleanLook(look); if (!l) return '';
    const arr = [l.hue, l.vivid, l.tone, MODES.indexOf(l.mode), ...PARTS.map(p => [l.parts[p].hue, l.parts[p].vivid, l.parts[p].tone])];
    if (l.rainbow || l.shine) arr.push(l.rainbow ? [l.rainbow.mask, l.rainbow.loop] : null);
    if (l.shine) arr.push([l.shine.opal, l.shine.mask, l.shine.sparkle]);
    if (!l.rainbow && !l.shine) while (arr.length > 4 && arr[arr.length - 1].every(x => x == null)) arr.pop();
    return 'PALETTE:' + JSON.stringify(arr);
  }
  function codeLook(text) {
    try {
      const t = String(text).replace(/[`\s]/g, '').replace(/^PALETTE:/i, '');
      const a = JSON.parse(t);
      if (!Array.isArray(a) || a.length < 4 || a.length > 9) return null;
      const parts = {};
      PARTS.forEach((p, i) => { const v = Array.isArray(a[4 + i]) ? a[4 + i] : []; parts[p] = { hue: v[0], vivid: v[1], tone: v[2] }; });
      const r = Array.isArray(a[7]) ? { mask: a[7][0], loop: a[7][1] } : null;
      const sh = Array.isArray(a[8]) ? { opal: a[8][0], mask: a[8][1], sparkle: a[8][2] } : null;
      return cleanLook({ hue: a[0], vivid: a[1], tone: a[2], mode: MODES[a[3]], parts, rainbow: r, shine: sh });
    } catch (e) { return null; }
  }

  function lookColours(look) {
    return PARTS.map(p => { const v = look.parts[p];
      return rgbCss(exactRGB(v.tone ?? look.tone, 0.15 * (v.vivid ?? look.vivid), v.hue ?? look.hue)); });
  }

  const CSS = `
:root { --pp-w: 300px; }
#palette-rail {
  width: var(--pp-w); min-width: var(--pp-w);
  background: var(--surface); border-left: 1px solid var(--border);
  display: flex; flex-direction: column; overflow-y: auto;
  transition: margin-right var(--transition), opacity var(--transition);
  z-index: 10; font-family: var(--font); color: var(--white);
}
#palette-rail.collapsed { margin-right: calc(-1 * var(--pp-w)); opacity: 0; pointer-events: none; }
.pp-head { padding: 14px 13px 11px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; gap: 8px; }
.pp-title { font-size: 13px; font-weight: 800; letter-spacing: 3px; text-transform: uppercase; }
.pp-title::before { content: "\\25A0 "; color: var(--cyan-bright); }
.pp-ver { font-size: 10px; color: var(--cyan-dim); letter-spacing: 1px; margin-top: 2px; }
.pp-x { background: none; border: 1px solid var(--border); color: var(--white); border-radius: var(--radius);
  font: inherit; font-size: 15px; line-height: 1; width: 26px; height: 26px; cursor: pointer; }
.pp-x:hover { border-color: var(--cyan-bright); }
.pp-sec { padding: 12px 13px; border-bottom: 1px solid var(--border); }
.pp-label { font-size: 10px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; color: var(--cyan-dim);
  display: flex; justify-content: space-between; margin-bottom: 8px; }
.pp-label b { color: var(--white); font-weight: 700; letter-spacing: 1px; }
.pp-presets { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
.pp-preset { aspect-ratio: 1; border-radius: var(--radius); border: 2px solid transparent; cursor: pointer; padding: 0; }
.pp-preset.on { border-color: var(--white); }
.pp-preset:focus-visible { outline: 2px solid var(--white); outline-offset: 2px; }
#palette-rail input[type="range"] { width: 100%; accent-color: var(--cyan-bright); margin: 0; }
#pp-hue { -webkit-appearance: none; appearance: none; height: 12px; border-radius: 6px;
  background: linear-gradient(to right, ${Array.from({ length: 13 }, (_, i) => `oklch(.72 .14 ${i * 30})`).join(', ')}); }
#pp-vivid { -webkit-appearance: none; appearance: none; height: 12px; border-radius: 6px;
  background: linear-gradient(to right, oklch(.72 0 0), oklch(.72 .2 var(--pp-slider-h, var(--pal-h)))); }
.pp-own-head { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; }
.pp-add { display: none; grid-template-columns: auto 1fr auto auto; gap: 6px; margin-top: 8px; align-items: center; }
.pp-add.show { display: grid; }
.pp-add input[type="color"] { width: 34px; height: 30px; padding: 0; border: 1px solid var(--border); border-radius: var(--radius); background: none; cursor: pointer; }
.pp-add input[type="text"] { min-width: 0; font: inherit; font-size: 12px; padding: 6px 8px; border-radius: var(--radius);
  border: 1px solid var(--border); background: var(--black); color: var(--white); }
.pp-add input[type="text"]:focus { border-color: var(--cyan-bright); outline: none; }
.pp-msg { font-size: 11px; color: var(--red-neon); margin-top: 4px; min-height: 0; }
.pp-preset.own { border-style: dashed; border-color: var(--border); }
.pp-preset.own.on { border-style: solid; border-color: var(--white); }

#palette-rail #pp-hue::-webkit-slider-thumb, #palette-rail #pp-vivid::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%;
  background: var(--white); border: 2px solid var(--black); box-shadow: none; cursor: pointer; }
#palette-rail #pp-hue::-moz-range-thumb, #palette-rail #pp-vivid::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; background: var(--white); border: 2px solid var(--black); box-shadow: none; cursor: pointer; }
.pp-modes { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
.pp-modes .pp-btn, .pp-cards .pp-btn { font-size: 10px; letter-spacing: .5px; padding: 7px 2px; }
.pp-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
.pp-favs { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; }
.pp-fav { aspect-ratio: 1; border-radius: var(--radius); border: 2px solid var(--border); cursor: pointer; padding: 0; }
.pp-fav.on { border-color: var(--white); }
.pp-fav:focus-visible { outline: 2px solid var(--white); outline-offset: 2px; }
.pp-share { display: grid; grid-template-columns: auto 1fr auto; gap: 6px; margin-top: 10px; align-items: center; }
.pp-share input { min-width: 0; font: inherit; font-size: 11px; padding: 6px 8px; border-radius: var(--radius);
  border: 1px solid var(--border); background: var(--black); color: var(--white); }
.pp-share input:focus { border-color: var(--cyan-bright); outline: none; }
.pp-ok { color: var(--cyan-mid); }
.pp-rb-parts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
.pp-rb-parts .pp-btn { font-size: 10px; letter-spacing: .5px; padding: 6px 2px; }
#pp-rb-speed { -webkit-appearance: none; appearance: none; height: 12px; border-radius: 6px;
  background: linear-gradient(to right, ${Array.from({ length: 13 }, (_, i) => `oklch(.72 .14 ${i * 30})`).join(', ')}); }
#palette-rail #pp-rb-speed::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%;
  background: var(--white); border: 2px solid var(--black); box-shadow: none; cursor: pointer; }
#palette-rail #pp-rb-speed::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; background: var(--white); border: 2px solid var(--black); box-shadow: none; cursor: pointer; }
.pp-rb-body { display: none; margin-top: 8px; }
.pp-sparkle { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
.pp-sparkle .pp-btn { font-size: 10px; letter-spacing: .5px; padding: 6px 2px; }
#pp-opal { -webkit-appearance: none; appearance: none; height: 12px; border-radius: 6px;
  background: linear-gradient(to right, oklch(.72 .02 var(--pp-slider-h, 350)), oklch(.78 .12 calc(var(--pp-slider-h, 350) - 70)), oklch(.78 .12 var(--pp-slider-h, 350)), oklch(.78 .12 calc(var(--pp-slider-h, 350) + 70))); }
#palette-rail #pp-opal::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%;
  background: var(--white); border: 2px solid var(--black); box-shadow: none; cursor: pointer; }
#palette-rail #pp-opal::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; background: var(--white); border: 2px solid var(--black); box-shadow: none; cursor: pointer; }

#pal-sparkles { position: fixed; inset: 0; pointer-events: none; z-index: 2147483000; overflow: hidden; }
.pal-spark { position: absolute; display: block; pointer-events: none; opacity: 0; will-change: transform, opacity;
  background:
    radial-gradient(circle, rgb(255 255 255 / .95) 0 12%, transparent 22%),
    linear-gradient(to right, transparent 46%, rgb(255 255 255 / .9) 50%, transparent 54%),
    linear-gradient(to bottom, transparent 46%, rgb(255 255 255 / .9) 50%, transparent 54%);
  filter: drop-shadow(0 0 3px var(--spark-glow, var(--cyan-bright)));
  animation-name: pal-twinkle; animation-timing-function: ease-in-out; animation-fill-mode: forwards; }
@keyframes pal-twinkle {
  0%   { opacity: 0; transform: rotate(var(--spark-turn)) scale(.2); }
  45%  { opacity: 1; transform: rotate(calc(var(--spark-turn) + 45deg)) scale(1); }
  100% { opacity: 0; transform: rotate(calc(var(--spark-turn) + 90deg)) scale(.3); } }

.btn-fill.pal-sheen { position: relative; overflow: hidden; }
.btn-fill.pal-sheen::after { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(110deg, transparent 35%, rgb(255 255 255 / .5) 48%, transparent 60%);
  animation: pal-sheen 1.1s ease-in-out forwards; }
@keyframes pal-sheen { from { transform: translateX(-110%); } to { transform: translateX(110%); } }
.pp-rb-body.show { display: block; }
.pp-parts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin-bottom: 10px; }
.pp-parts .pp-btn { padding: 5px 2px; font-size: 10px; }
.pp-follow { display: none; margin-top: 8px; width: 100%; }
.pp-follow.show { display: block; }
.pp-btn { background: color-mix(in srgb, var(--cyan-bright) 6%, transparent); border: 1px solid var(--border); color: var(--white);
  border-radius: var(--radius); font: inherit; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; padding: 7px 4px; cursor: pointer; text-transform: uppercase; }
.pp-btn:hover { border-color: var(--cyan-bright); }
.pp-btn.on { background: var(--cyan-bright); color: var(--black); border-color: var(--cyan-bright); }
.pp-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 12px; }
.pp-note { font-size: 11px; color: var(--cyan-dim); margin-top: 6px; line-height: 1.45; }
.pp-off { padding: 14px 13px; font-size: 12px; line-height: 1.5; color: var(--red-neon); }
#palette-tab {
  position: fixed; right: 0; top: 50%; transform: translateY(-50%);
  writing-mode: vertical-rl; text-orientation: mixed;
  background: color-mix(in srgb, var(--cyan-bright) 8%, transparent); border: 1px solid var(--cyan-dim); border-right: none;
  border-radius: var(--radius) 0 0 var(--radius); color: var(--cyan-bright);
  font-family: var(--font); font-size: 10px; font-weight: 800; letter-spacing: 3px;
  padding: 14px 5px; cursor: pointer; z-index: 30; transition: all var(--transition);
}
#palette-tab:hover { background: color-mix(in srgb, var(--cyan-bright) 20%, transparent); color: var(--white); }
#palette-tab.hidden { display: none; }
@media (max-width: 700px) {
  :root { --pp-w: 85vw; }
  #palette-rail { position: fixed; top: 0; right: 0; height: 100vh; z-index: 50; margin-right: 0; }
  #palette-rail.collapsed { transform: translateX(105%); margin-right: 0; }
}
@media (prefers-reduced-motion: reduce) { #palette-rail { transition: none; } }

::view-transition-old(root), ::view-transition-new(root) { animation-duration: .35s; }

:root.pal-cards-palette #messages .message-content[style*="color"] { color: var(--white) !important; }
:root.pal-cards-palette #messages .message-assistant .dialog-text { color: var(--magenta) !important; }
:root.pal-cards-palette #messages .message-user .dialog-text { color: var(--cyan-bright) !important; }
`;

  function mount() {
    for (const id of ['palette-rail', 'palette-tab', 'palette-picker-styles']) { const e = $(id); if (e) e.remove(); }
    const st = document.createElement('style'); st.id = 'palette-picker-styles'; st.textContent = CSS; document.head.appendChild(st);

    const rail = document.createElement('aside'); rail.id = 'palette-rail'; rail.className = 'collapsed';
    rail.innerHTML = `
      <div class="pp-head">
        <div><div class="pp-title">palette</div><div class="pp-ver">v${VERSION} &middot; picker</div></div>
        <button class="pp-x" type="button" data-act="close" title="Close">&times;</button>
      </div>
      <div id="pp-body"></div>`;
    ($('app') || document.body).appendChild(rail);
    rail.querySelector('[data-act="close"]').addEventListener('click', () => setOpen(false));

    const tab = document.createElement('button'); tab.id = 'palette-tab'; tab.type = 'button'; tab.textContent = 'PALETTE';
    tab.addEventListener('click', () => setOpen(true));
    document.body.appendChild(tab);
    render();
  }
  function setOpen(v) {
    const rail = $('palette-rail'), tab = $('palette-tab');
    if (v) render();
    if (rail) rail.classList.toggle('collapsed', !v);
    if (tab) tab.classList.toggle('hidden', !!v);
  }

  function render() {
    const body = $('pp-body'); if (!body) return;
    if (!themeOn()) {
      body.innerHTML = `<div class="pp-off">The Palette // Rainbow Connection theme is not on. Add it in the MODS panel (+ Add stylesheet), tick ENABLED, SAVE &amp; APPLY, and this rail will drive it.</div>`;
      return;
    }
    const c = current();
    body.innerHTML = `
      <div class="pp-sec">
        <div class="pp-parts" id="pp-parts">
          <button class="pp-btn" type="button" data-part="all" title="everything: a colour picked here goes to every part">all</button>
          <button class="pp-btn" type="button" data-part="you" title="your messages, buttons, links">you</button>
          <button class="pp-btn" type="button" data-part="ai" title="the AI's messages">ai</button>
          <button class="pp-btn" type="button" data-part="room" title="the background and borders">room</button>
        </div>
        <div class="pp-label">colour <b id="pp-hue-val"></b></div>
        <div class="pp-presets" id="pp-presets"></div>
        <div class="pp-own-head">
          <span class="pp-label" style="margin:0">yours</span>
          <span><button class="pp-btn" type="button" id="pp-own-remove" style="display:none;padding:4px 8px">remove</button>
          <button class="pp-btn" type="button" id="pp-own-toggle" style="padding:4px 8px">+ add colour</button></span>
        </div>
        <div class="pp-presets" id="pp-own" style="margin-top:6px"></div>
        <div class="pp-add" id="pp-add">
          <input type="color" id="pp-add-picker" title="the colour picker (Chrome's has an eyedropper)" aria-label="Colour picker">
          <input type="text" id="pp-add-hex" placeholder="#f4a7c0" maxlength="32" aria-label="Hex code">
          <button class="pp-btn" type="button" id="pp-add-drop" title="take a colour from anywhere on the screen" style="padding:6px 8px">drop</button>
          <button class="pp-btn" type="button" id="pp-add-go" style="padding:6px 8px">add</button>
        </div>
        <div class="pp-msg" id="pp-add-msg"></div>
        <div style="margin-top:12px"><input type="range" id="pp-hue" min="0" max="359" step="1" aria-label="Hue"></div>
        <button class="pp-btn pp-follow" type="button" id="pp-follow">follow all</button>
      </div>
      <div class="pp-sec">
        <div class="pp-label">strength <b id="pp-vivid-val"></b></div>
        <input type="range" id="pp-vivid" min="0" max="2.5" step="0.05" aria-label="Strength">
        <div class="pp-note">0 grey &middot; 0.5 dusty &middot; 1 clear &middot; 1.4 candy &middot; 2.5 max</div>
      </div>

      <div class="pp-sec">
        <div class="pp-label">mode</div>
        <div class="pp-modes" id="pp-modes">
          <button class="pp-btn" type="button" data-mode="dark">dark</button>
          <button class="pp-btn" type="button" data-mode="light">light</button>
          <button class="pp-btn" type="button" data-mode="pastel" title="the whole room a pale tint of your colour, dark text">pastel</button>
          <button class="pp-btn" type="button" data-mode="vibrant" title="your colour, exactly, is the chat's backdrop">vivid</button>
          <button class="pp-btn" type="button" data-mode="auto" title="follow your computer's light/dark setting">auto</button>
        </div>
      </div>
      <div class="pp-sec">
        <div class="pp-label">rainbow <button class="pp-btn" type="button" id="pp-rb-on" style="padding:3px 10px;letter-spacing:1px">off</button></div>
        <div class="pp-note" id="pp-rb-off-note" style="margin-top:0">Your colours drift slowly all the way around the wheel, in any mode.</div>
        <div class="pp-rb-body" id="pp-rb-body">
          <div class="pp-rb-parts" id="pp-rb-parts">
            <button class="pp-btn" type="button" data-rb="all" title="everything turns together">all</button>
            <button class="pp-btn" type="button" data-rb="you" title="your messages, buttons, links">you</button>
            <button class="pp-btn" type="button" data-rb="ai" title="the AI's messages">ai</button>
            <button class="pp-btn" type="button" data-rb="room" title="the background and borders">room</button>
          </div>
          <div class="pp-label" style="margin-top:10px">speed <b id="pp-rb-speed-val"></b></div>
          <input type="range" id="pp-rb-speed" min="0" max="100" step="1" aria-label="Rainbow speed">
          <div class="pp-note" id="pp-rb-now"></div>
          <button class="pp-btn" type="button" id="pp-rb-stop" style="width:100%;margin-top:8px" title="the colours on screen now become yours, and the rainbow stops">stop here, keep this colour</button>
        </div>
      </div>
      <div class="pp-sec">
        <div class="pp-label">opal <b id="pp-opal-val"></b></div>
        <input type="range" id="pp-opal" min="0" max="1" step="0.05" aria-label="Opal strength">
        <div class="pp-rb-parts" id="pp-opal-parts" style="margin-top:8px">
          <button class="pp-btn" type="button" data-op="all" title="everything shimmers">all</button>
          <button class="pp-btn" type="button" data-op="you" title="your bubbles, filled buttons, the selected thread">you</button>
          <button class="pp-btn" type="button" data-op="ai" title="the AI's bubbles and thinking">ai</button>
          <button class="pp-btn" type="button" data-op="room" title="sidebar, header, panels, cards, pop-ups">room</button>
        </div>
        <div class="pp-label" style="margin-top:12px">sparkle</div>
        <div class="pp-sparkle" id="pp-sparkle">
          <button class="pp-btn" type="button" data-sp="0">off</button>
          <button class="pp-btn" type="button" data-sp="1">few</button>
          <button class="pp-btn" type="button" data-sp="2">some</button>
          <button class="pp-btn" type="button" data-sp="3">lots</button>
        </div>
        <div class="pp-note">Opal: surfaces shimmer through the colours next to yours. Sparkle: glints light up here and there, and now and then a shine crosses a button.</div>
      </div>
      <div class="pp-sec">
        <div class="pp-label">favourites <button class="pp-btn" type="button" id="pp-fav-save" style="padding:3px 8px;letter-spacing:1px">save this look</button></div>
        <div class="pp-favs" id="pp-favs"></div>
        <div class="pp-note" id="pp-favs-note"></div>
        <div class="pp-share">
          <button class="pp-btn" type="button" id="pp-code-copy" title="copy a code for the look you have now, to share" style="padding:6px 8px">copy code</button>
          <input type="text" id="pp-code" placeholder="PALETTE:..." aria-label="Look code">
          <button class="pp-btn" type="button" id="pp-code-load" title="use the code in the box, and save it as a favourite" style="padding:6px 8px">load</button>
        </div>
        <div class="pp-msg" id="pp-code-msg"></div>
      </div>
      <div class="pp-sec">
        <div class="pp-label">card colours</div>
        <div class="pp-cards" id="pp-cards">
          <button class="pp-btn" type="button" data-cards="palette">palette</button>
          <button class="pp-btn" type="button" data-cards="readable">readable</button>
          <button class="pp-btn" type="button" data-cards="exact">exact</button>
        </div>
        <div class="pp-note" id="pp-cards-note"></div>
      </div>
      <div class="pp-sec">
        <button class="pp-btn" type="button" id="pp-reset" style="width:100%">reset to the theme's numbers</button>
      </div>`;
    const presets = $('pp-presets');
    for (const [name, h, tone] of PRESETS) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-preset'; b.dataset.hue = h; b.dataset.tone = tone;
      b.title = name; b.setAttribute('aria-label', name); b.style.background = `oklch(${tone} .13 ${h})`;
      b.addEventListener('click', () => setColour({ hue: h, tone })); presets.appendChild(b);
    }
    const own = $('pp-own');
    for (const o of pick.own) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-preset own';
      b.dataset.hue = o.hue; b.dataset.tone = o.tone; b.dataset.hex = o.hex;
      b.title = o.hex + ' (right-click to remove)'; b.setAttribute('aria-label', 'your colour ' + o.hex); b.style.background = o.hex;
      b.addEventListener('click', () => setColour({ hue: o.hue, vivid: o.vivid, tone: o.tone }));
      b.addEventListener('contextmenu', (e) => { e.preventDefault(); removeOwn(o.hex); });
      own.appendChild(b);
    }
    own.style.display = pick.own.length ? '' : 'none';
    const msg = (t) => { $('pp-add-msg').textContent = t || ''; };
    $('pp-own-toggle').addEventListener('click', () => {
      $('pp-add').classList.toggle('show'); msg('');

      const pv = partValues(current()), c = rgba(`oklch(${pv.tone} ${Math.min(0.15 * pv.vivid, 0.22)} ${pv.hue})`);
      $('pp-add-picker').value = '#' + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
    });
    $('pp-add-picker').addEventListener('input', (e) => { $('pp-add-hex').value = e.target.value; });
    $('pp-add-picker').addEventListener('change', (e) => { if (addOwn(e.target.value)) msg(''); });
    const fromText = () => {
      let t = $('pp-add-hex').value.trim();
      if (/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(t)) t = '#' + t;
      if (!t || !window.CSS.supports('color', t)) { msg('not a colour: try #f4a7c0'); return; }
      if (addOwn(t)) msg('');
    };
    $('pp-add-go').addEventListener('click', fromText);
    $('pp-add-hex').addEventListener('keydown', (e) => { if (e.key === 'Enter') fromText(); });
    if (window.EyeDropper) {
      $('pp-add-drop').addEventListener('click', async () => {
        try { const r = await new window.EyeDropper().open(); $('pp-add-hex').value = r.sRGBHex; addOwn(r.sRGBHex); msg(''); } catch (e) {  }
      });
    } else { $('pp-add-drop').style.display = 'none'; }
    $('pp-own-remove').addEventListener('click', () => { const on = own.querySelector('.on'); if (on) removeOwn(on.dataset.hex); });
    $('pp-hue').addEventListener('input', (e) => setColour({ hue: +e.target.value }));
    $('pp-vivid').addEventListener('input', (e) => setColour({ vivid: +e.target.value }));
    for (const b of $('pp-parts').children) b.addEventListener('click', () => { part = b.dataset.part; show(); });
    $('pp-follow').addEventListener('click', () => { if (part !== 'all') { pick.parts[part] = blankPart(); save(); apply(); show(); } });
    for (const b of $('pp-modes').children) b.addEventListener('click', () => set({ mode: b.dataset.mode }));
    for (const b of $('pp-cards').children) b.addEventListener('click', () => set({ cards: b.dataset.cards }));
    $('pp-rb-on').addEventListener('click', () => setRainbow({ on: !pick.rainbow.on }));
    for (const b of $('pp-rb-parts').children) b.addEventListener('click', () => {
      const parts = { ...pick.rainbow.parts }, k = b.dataset.rb;
      if (k === 'all') PARTS.forEach(p => { parts[p] = true; });
      else if (PARTS.every(p => parts[p])) PARTS.forEach(p => { parts[p] = p === k; });
      else { parts[k] = !parts[k]; if (!PARTS.some(p => parts[p])) parts[k] = true; }
      setRainbow({ parts });
    });
    $('pp-rb-speed').addEventListener('input', (e) => { const loop = loopOf(+e.target.value); $('pp-rb-speed-val').textContent = loopText(loop); setRainbow({ loop }); });
    $('pp-rb-stop').addEventListener('click', stopHere);
    $('pp-opal').addEventListener('input', (e) => { pick.opal.amount = +e.target.value; save(); apply(); show(); });
    for (const b of $('pp-opal-parts').children) b.addEventListener('click', () => {
      const parts = { ...pick.opal.parts }, k = b.dataset.op;
      if (k === 'all') PARTS.forEach(p => { parts[p] = true; });
      else if (PARTS.every(p => parts[p])) PARTS.forEach(p => { parts[p] = p === k; });
      else { parts[k] = !parts[k]; if (!PARTS.some(p => parts[p])) parts[k] = true; }
      pick.opal.parts = parts;
      if (!pick.opal.amount) pick.opal.amount = 0.6;
      save(); apply(); show();
    });
    for (const b of $('pp-sparkle').children) b.addEventListener('click', () => { pick.sparkle = +b.dataset.sp; save(); scheduleSparkle(); show(); });
    const favs = $('pp-favs');
    pick.favs.forEach((f, i) => {
      const [you, ai, room] = lookColours(f), b = document.createElement('button');
      b.type = 'button'; b.className = 'pp-fav';
      const strip = f.rainbow ? `linear-gradient(to right, ${Array.from({ length: 7 }, (_, i) => `oklch(.75 .15 ${i * 60})`).join(', ')}) bottom / 100% 22% no-repeat, ` : '';
      b.style.background = strip + `linear-gradient(135deg, ${you} 0 34%, ${ai} 34% 67%, ${room} 67%)`;
      b.title = `${f.mode === 'vibrant' ? 'vivid' : f.mode}${f.rainbow ? ', rainbow' : ''}${f.shine && f.shine.opal ? ', opal' : ''}${f.shine && f.shine.sparkle ? ', sparkle' : ''} (you / ai / room) - right-click to remove`;
      b.setAttribute('aria-label', 'favourite look ' + (i + 1));
      b.addEventListener('click', () => useLook(f));
      b.addEventListener('contextmenu', (e) => { e.preventDefault(); removeFav(i); });
      favs.appendChild(b);
    });
    favs.style.display = pick.favs.length ? '' : 'none';
    $('pp-favs-note').textContent = pick.favs.length ? 'Click one to go back to it. Right-click to remove.'
      : 'Found a look you like? Save it here and come back to it with one click.';
    $('pp-fav-save').addEventListener('click', saveFav);
    const codeMsg = (t, ok) => { const m = $('pp-code-msg'); m.textContent = t || ''; m.classList.toggle('pp-ok', !!ok); };
    $('pp-code-copy').addEventListener('click', async () => {
      const code = lookCode(lookNow()); $('pp-code').value = code; $('pp-code').select();
      try { await navigator.clipboard.writeText(code); codeMsg('copied: paste it anywhere to share this look', true); }
      catch (e) { codeMsg('selected in the box: press Ctrl+C to copy it', true); }
    });
    const loadCode = () => {
      const look = codeLook($('pp-code').value);
      if (!look) { codeMsg('not a look code: they start with PALETTE:'); return; }
      useLook(look); saveFav(); codeMsg('loaded and saved as a favourite', true);
    };
    $('pp-code-load').addEventListener('click', loadCode);
    $('pp-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') loadCode(); });
    $('pp-reset').addEventListener('click', () => { pick = { hue: null, vivid: null, tone: null, mode: null, cards: pick.cards, parts: blankParts(), own: pick.own, favs: pick.favs, rainbow: { ...pick.rainbow, on: false }, opal: blankOpal(), sparkle: 0 }; save(); apply(); show(); scheduleSparkle(); });
    show(c);
  }

  let part = 'all';
  function partValues(c) {
    if (part === 'all') return { hue: c.hue, vivid: c.vivid, tone: c.tone, own: false };
    const v = pick.parts[part];
    return { hue: v.hue ?? c.hue, vivid: v.vivid ?? c.vivid, tone: v.tone ?? c.tone,
             own: v.hue != null || v.vivid != null || v.tone != null };
  }
  function setColour(patch) {
    if (part === 'all') {

      for (const p of PARTS) for (const k of Object.keys(patch)) pick.parts[p][k] = null;
      set(patch);
    }
    else { Object.assign(pick.parts[part], patch); save(); apply(); show(); }
  }
  function show(c) {
    c = c || current(); if (!$('pp-hue')) return;
    const pv = partValues(c);
    $('pp-hue').value = Math.round(pv.hue); $('pp-hue-val').textContent = (part === 'all' ? '' : part + ' ') + Math.round(pv.hue) + '°';
    $('pp-vivid').value = pv.vivid; $('pp-vivid-val').textContent = (+pv.vivid).toFixed(2);
    $('pp-vivid').style.setProperty('--pp-slider-h', String(pv.hue));
    $('pp-hue-val').textContent += ' \u00b7 tone ' + (+pv.tone).toFixed(2);
    for (const b of $('pp-parts').children) b.classList.toggle('on', b.dataset.part === part);
    $('pp-follow').classList.toggle('show', pv.own);
    for (const b of $('pp-modes').children) b.classList.toggle('on', b.dataset.mode === c.mode);
    const match = (b) => Math.round(pv.hue) === +b.dataset.hue && Math.abs(+pv.tone - +b.dataset.tone) < 0.01;
    for (const b of $('pp-presets').children) b.classList.toggle('on', match(b));
    let ownOn = false;
    for (const b of $('pp-own').children) { const m = match(b); b.classList.toggle('on', m); ownOn = ownOn || m; }
    $('pp-own-remove').style.display = ownOn ? '' : 'none';
    const rb = pick.rainbow;
    $('pp-rb-on').textContent = rb.on ? 'on' : 'off'; $('pp-rb-on').classList.toggle('on', rb.on);
    $('pp-rb-body').classList.toggle('show', rb.on); $('pp-rb-off-note').style.display = rb.on ? 'none' : '';
    const allTurn = PARTS.every(p => rb.parts[p]);
    for (const b of $('pp-rb-parts').children) b.classList.toggle('on', b.dataset.rb === 'all' ? allTurn : !allTurn && !!rb.parts[b.dataset.rb]);
    $('pp-rb-speed').value = sliderOf(rb.loop); $('pp-rb-speed-val').textContent = loopText(rb.loop);
    const opNow = pick.opal.amount ?? num('--pal-opal');
    $('pp-opal').value = opNow; $('pp-opal-val').textContent = opNow ? Math.round(opNow * 100) + '%' : 'off';
    $('pp-opal').style.setProperty('--pp-slider-h', String(Math.round(pv.hue)));
    const allOp = PARTS.every(p => pick.opal.parts[p]);
    for (const b of $('pp-opal-parts').children) b.classList.toggle('on', b.dataset.op === 'all' ? allOp : !allOp && !!pick.opal.parts[b.dataset.op]);
    for (const b of $('pp-sparkle').children) b.classList.toggle('on', +b.dataset.sp === pick.sparkle);
    for (const b of $('pp-cards').children) b.classList.toggle('on', b.dataset.cards === pick.cards);
    $('pp-cards-note').textContent = CARD_NOTES[pick.cards];
    const now = lookNow();
    [...$('pp-favs').children].forEach((b, i) => b.classList.toggle('on', !!pick.favs[i] && sameLook(pick.favs[i], now)));
  }
  const CARD_NOTES = {
    palette: "Every card's text and dialogue in your palette's colours.",
    readable: "Each card keeps the colours it chose, nudged lighter or darker only where they would be hard to read (mostly on light and pastel backgrounds). A card still on the app's default colours gets the palette's.",
    exact: "Exactly the colours each card sets, the app's own neon defaults included, even where they are hard to read.",
  };
  function set(patch) {
    const parts = patch.parts; delete patch.parts;
    Object.assign(pick, patch);
    if (parts) for (const p of PARTS) if (parts[p]) Object.assign(pick.parts[p], parts[p]);
    save(); apply(); show();
  }

  let mo = null, rbTimer = 0;
  const onScheme = () => apply();
  function boot() {
    apply(); mount();
    const box = $('messages');
    mo = new MutationObserver(() => fixCardsSoon());
    if (box) mo.observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
    sysLight.addEventListener('change', onScheme);

    if (window.__palRainbowTimer) clearInterval(window.__palRainbowTimer);
    window.__palRainbowTimer = rbTimer = setInterval(rainbowTick, 100);
    if (window.__palSparkleStop) window.__palSparkleStop();
    window.__palSparkleStop = () => { clearTimeout(sparkTimer); clearTimeout(sheenTimer); };
    scheduleSparkle();
    window.palettePicker = {
      version: VERSION,
      get pick() { return { ...pick }; },
      set, open: () => setOpen(true), fixCards, placeAlerts, addOwn, swatchOf, placeSwatches,
      saveFav, useLook, lookNow, lookCode, codeLook, setRainbow, stopHere, drift, rainbowTick,
      sparkleOnce, sheenOnce, scheduleSparkle,
      part(p) { part = p; show(); },
      uninstall() {
        if (mo) mo.disconnect();
        clearInterval(rbTimer); if (window.__palRainbowTimer === rbTimer) window.__palRainbowTimer = 0;
        clearTimeout(sparkTimer); clearTimeout(sheenTimer);
        for (const id of ['pal-sparkles']) { const e = $(id); if (e) e.remove(); }
        document.querySelectorAll('.pal-sheen').forEach(e => e.classList.remove('pal-sheen'));
        for (const p of PARTS) root.style.removeProperty(`--pal-opal-${p}`);
        sysLight.removeEventListener('change', onScheme);
        for (const id of ['palette-rail', 'palette-tab', 'palette-picker-styles', 'palette-picker-fixes']) { const e = $(id); if (e) e.remove(); }
        for (const p of ['--pal-you-swatch', '--pal-you-on', '--pal-room-swatch', '--pal-room-on', '--pal-rflip']) root.style.removeProperty(p);
        root.classList.remove('pal-cards-palette');
        document.querySelectorAll('[data-pal-fix]').forEach(e => e.removeAttribute('data-pal-fix'));
        delete window.palettePicker;
      },
    };
    console.log('[palette picker] v' + VERSION + ' online', themeOn() ? '' : '(the Palette theme is not on)');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
