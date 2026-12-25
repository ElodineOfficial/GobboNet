/* Steal Your Heart v1.0.1 -- the script of the theme: file 2 of 3. It goes with Steal-Your-Heart-v1.0.1.css and Steal-Your-Heart-v1.0.1-pictures.js;
   how to install and use it is at the top of Steal-Your-Heart-v1.0.1.css. */

(function () {
  'use strict';

  if (window.gobboPersona && window.gobboPersona.uninstall) window.gobboPersona.uninstall();

  const STORE = 'personaSketch';

  const HERE = (document.currentScript && document.currentScript.src) || '';
  const SELF = document.currentScript;
  const COLOURS = { red: '#e4001b', blue: '#0b5cff', yellow: '#ffd400', purple: '#7b2cff', green: '#1fe05a' };

  const SHIPPED = {"wipes":true,"speed":2,"move":"both","title":"stacked","picker":"letters","cfg":{"v":17,"stage":2,"mode":"menu","dive":"click","hover":"on","react":"on","step":50,"pause":60,"wait":90,"pop":150,"moves":200,"knobsOpen":false,"deck":"on","cut":"round","cedge":8,"corner":14,"backing":"off","tag":"in","cards":200,"twist":250,"sway":0,"slide":0,"shadow":30,"scene":"city","speed":200,"wind":265,"glow":300,"glowRest":79,"glowFade":32,"glowHold":13,"side":"night","beams":"on","texture":"dots","enter":"wipe","beat":3,"rise":30,"edge":30,"out":"pull","outLeap":500,"outBoard":400,"outBlack":0,"outCross":1200,"outEase":50,"outHold":40,"outReveal":180,"flourish":"on","blowFar":100,"blowTurn":200,"blowFall":35,"narrow":"slide","card":"ink","preview":"front","pshadow":100,"take":"","dLean":-18,"dTurn":-24,"dSpin":1,"gapX":26,"gapUp":61,"dRight":0,"dDown":0,"dSize":101,"pLean":7,"pTurn":47,"pSpin":-15,"pGapX":-9,"pGapUp":26,"pLeft":19,"pDown":11,"pSize":48,"slideBack":1},"cast":{"stage":"on","look":"asis","chip":"hues","chipHues":1,"knobsOpen":false,"tower":"on","slabs":"building","winW":9,"winH":36,"winGap":72,"shrink":0,"night":100,"haze":21,"glow":0,"street":"on","traffic":50,"sway":0,"deal":"deck","burst":"off","fan":"off","dealMs":300,"way":"fly","flyIn":1012,"flyOut":1012,"flyFar":100,"flyDive":47,"flyLand":45,"starsLow":100,"stars":300,"edNav":"on","smear":61,"btn":"chips","nav":"row","navX":4.75,"navY":5.25,"act":"row","actAt":"row","actX":-35.75,"actY":-12,"actPX":40,"actPY":82,"newAt":"foot","closeAt":"title","closeX":3,"closeY":92,"pose":{"chars":{"bx":63.5,"bw":31.25,"lean":21.75,"ww":17.75,"wl":25.25,"ws":"right","ex":15.5,"ey":95.25,"es":37.5,"ea":13.5,"em":"no","lx":4.5,"ly":14.5,"lw":29.75,"cx":76.5,"cy":30,"cw":18,"ct":3.75,"bv":"down","bd":0,"bt":0,"bh":45,"bs":45,"dx":-214,"dy":99,"ds":62,"dr":2,"da":18,"dd":45,"df":"right"},"personas":{"bx":55.25,"bw":31.75,"lean":-17,"ww":14.75,"wl":-11.75,"ws":"right","ex":12.6,"ey":84,"es":36,"ea":-6,"em":"no","lx":4.4,"ly":14.5,"lw":29,"cx":72.5,"cy":10,"cw":18,"ct":-0.5,"bv":"up","bd":50,"bt":169,"bh":30,"bs":45,"dx":-202,"dy":157,"ds":62,"dr":1,"da":0,"dd":45,"df":"left"},"groups":{"bx":88,"bw":20.31,"lean":10,"ww":4,"wl":13,"ws":"right","ex":17.1,"ey":96,"es":39,"ea":0.5,"em":"no","lx":4.5,"ly":14.5,"lw":30,"cx":39.5,"cy":11.5,"cw":18,"ct":5.25,"bv":"street","bd":50,"bt":-121,"bh":35,"bs":45,"dx":39,"dy":163,"ds":62,"dr":1,"da":0,"dd":45,"df":"left"},"edit":{"bx":-6,"bw":0,"lean":-5,"ww":0,"wl":-2,"ws":"left","ex":20,"ey":90,"es":26.25,"ea":0,"em":"no","eo":"out","lx":3,"ly":16.5,"lw":28,"cx":7.75,"cy":6,"cw":33,"ct":-2,"ox":47,"oy":5,"ow":50,"oh":89,"bv":"street","bd":24,"bt":88,"bh":60,"bs":48,"dx":91,"dy":196,"ds":62,"dr":13,"da":0,"dd":45,"df":"left"}}},"mods":{"stage":"on","back":"wall","floor":"across","es":86,"ex":10,"ey":-2,"windHair":120,"windCape":185,"windHem":20,"glow":100,"gem":100,"halo":60,"glowLow":0,"glowRest":79,"glowFade":32,"glowHold":70,"glowLate":0,"glowMade":52,"glows":{},"glowPick":"all","way":"shadow","emerge":"spell","pens":12,"motes":100,"grain":100,"wayIn":2860,"wayOut":1220,"wayMade":54,"parts":"tabs","light":"clouds","lightMade":50,"pace":100,"angle":41,"spread":75,"soft":100,"unlit":15,"onEli":0,"room":100,"shade":100,"knobsOpen":false,"dialMade":55},"data":{"stage":"on","way":"shadow","purple":"theme","es":61,"ex":0,"ey":-10,"col":36,"blink":"on","room":"on","bed":"his","pillow":"off","turn":34,"eye":80,"depth":12,"wallL":365,"wallB":250,"bedEdge":60,"lines":45,"roomMade":60,"win":"on","gear":"on","light":"on","moon":20,"lap":30,"shade":0,"spread":0,"place":"off","knobsOpen":false,"glow":45,"reach":350,"things":{"win":[-1.84,0.406,100],"rope":[-3.254,1.036,100],"shelf":[-0.638,0.999,100],"boots":[-3.142,0.291,100],"cape":[-3.006,1.05,100]}},"sched":{"stage":"on","way":"shadow","orange":"theme","es":64,"ex":-42,"ey":0.5,"lx":60.5,"col":39,"blink":"off","scene":"on","wall":"on","tower":"yours","city":"on","secs":"on","kx":24,"ky":33.5,"ks":41,"kb":4,"kw":40,"kt":40,"ke":199,"kd":0,"kh":90,"kp":140,"knobsOpen":false,"wind":100,"glow":150,"ku":20},"about":{"stage":"on","way":"shadow","red":"theme","es":96,"ax":70,"ey":0,"lx":3,"col":32,"blink":"off","knobsOpen":false,"gem":"on","gg":"thick","gc":"prism","gs":14.5,"gx":50,"gy":24.5,"gp":160,"gr":0,"wind":95,"glow":200,"entry":"mote","mw":5,"space":"on","place":"room","thrown":"on","light":"gold","sb":100,"sl":0,"sd":220,"sw":110,"se":38},"exit":"asis","knobsOpen":false,"eyes":"picks","arriveGap":400,"home":"pair","homeTab":"chars","homeSize":85,"homeRoom":250,"dots":{"big":8,"apart":20,"fade":80,"dark":10},"homeAt":{"pair":{"title":{"x":38.77,"y":5.54,"w":null,"h":null,"s":1.36,"z":1},"status":{"x":76.38,"y":1.86,"w":null,"h":null,"s":1,"z":2},"note":{"x":77.81,"y":4.12,"w":null,"h":null,"s":1,"z":3},"sched":{"x":4.85,"y":71.86,"w":28.04,"h":22.14,"s":1,"z":4},"groups":{"x":67.27,"y":72.83,"w":28.04,"h":22.03,"s":1,"z":5},"starters":{"x":36.11,"y":75.1,"w":28.04,"h":19.29,"s":1,"z":6},"hint":{"x":64.04,"y":96.19,"w":null,"h":null,"s":1,"z":7},"youPic":{"x":19.69,"y":23.89,"w":22.51,"h":35.53,"s":1,"z":8},"youLine":{"x":20.18,"y":54.51,"w":22.51,"h":4.71,"s":1,"z":9},"themPic":{"x":57.91,"y":23.74,"w":22.51,"h":35.53,"s":1,"z":10},"themLine":{"x":57.54,"y":54.75,"w":22.51,"h":4.71,"s":1,"z":11},"youRow":{"x":11.65,"y":20.3,"w":4.36,"h":39.65,"s":0.88,"z":12},"themRow":{"x":83.56,"y":20.56,"w":4.62,"h":39.48,"s":1,"z":13},"x":{"x":44.85,"y":36.53,"w":10.08,"h":14.26,"s":1.8,"z":14},"go":{"x":44.89,"y":41.53,"w":null,"h":null,"s":1.16,"z":15,"f":22.34},"youTag":{"x":24.76,"y":17.12,"w":null,"h":null,"s":2.45,"z":16},"themTag":{"x":62.53,"y":17.44,"w":null,"h":null,"s":2.25,"z":17},"youName":{"x":24.75,"y":24.51,"w":null,"h":null,"s":1,"z":18,"f":39.9},"themName":{"x":74.71,"y":24.52,"w":null,"h":null,"s":1,"z":19,"f":39.9}}},"homeBox":{"pair":[1897,1337]}};
  function laidOn(base, over) {
    const out = {};
    Object.keys(base).forEach(function (k) { out[k] = base[k]; });
    Object.keys(over || {}).forEach(function (k) {
      const a = out[k], b = over[k];
      out[k] = a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b) ? laidOn(a, b) : b;
    });
    return out;
  }
  const savedHere = load();
  const prefs = laidOn(Object.assign({ colour: 'red', wipes: true, emblem: 'logo', speed: 2, move: 'mix' }, JSON.parse(JSON.stringify(SHIPPED))), savedHere);

  (function () {
    const mine = savedHere.homeAt;
    if (!mine || typeof mine !== 'object') return;
    prefs.homeAt = prefs.homeAt && typeof prefs.homeAt === 'object' ? prefs.homeAt : {};
    Object.keys(mine).forEach(function (take) { prefs.homeAt[take] = mine[take]; });
  })();

  if (labHere()) document.documentElement.dataset.pBench = ''; else delete document.documentElement.dataset.pBench;

  if (!prefs.seen11) { prefs.emblem = 'logo'; prefs.seen11 = true; }

  delete prefs.held;
  delete document.documentElement.dataset.pHeld;
  const observers = [];
  const timers = [];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  let calmSeen = calm.matches;
  function calmNote() { calmSeen = calm.matches; }
  function calmWatch() { const m = calm.matches; if (m !== calmSeen) { calmSeen = m; try { calm.dispatchEvent(new Event('change')); } catch (_) {} } }
  if (calm.addEventListener) calm.addEventListener('change', calmNote);
  let alive = true;

  function load() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (_) { return {}; } }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(prefs)); } catch (_) {} }
  function later(fn, ms) { const t = setTimeout(fn, ms); timers.push(t); return t; }
  let mainLive = false, mainSaidT = 0;
  later(function () { mainLive = true; }, 1500);

  function seeded(text) {
    let h = 2166136261;
    for (const ch of text) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
    return function () {
      h += 0x6D2B79F5;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function ransom(el, text) {
    if (!el || !text) return;
    if (el.dataset.pRansom === text && el.querySelector('.p-letter')) return;
    const rnd = seeded(text);
    const scraps = document.createDocumentFragment();
    let last = -1;
    for (const ch of text) {
      const s = document.createElement('span');
      s.setAttribute('aria-hidden', 'true');
      if (ch === ' ') { s.className = 'p-space'; scraps.append(s); continue; }
      let look;
      do { look = Math.floor(rnd() * 4); } while (look === last);
      last = look;
      s.className = 'p-letter p-l' + look + ' p-f' + Math.floor(rnd() * 4);
      s.textContent = rnd() < 0.28 ? ch.toLowerCase() : ch.toUpperCase();
      s.style.setProperty('--r', (rnd() * 14 - 7).toFixed(1) + 'deg');
      s.style.setProperty('--s', (0.9 + rnd() * 0.28).toFixed(2));
      s.style.setProperty('--y', (rnd() * 6 - 3).toFixed(1) + 'px');
      scraps.append(s);
    }
    el.dataset.pRansom = text;
    el.setAttribute('aria-label', text);
    el.classList.add('p-ransom');
    el.replaceChildren(scraps);
  }

  function unransom(el) {
    if (!el || el.dataset.pRansom === undefined) return;
    el.textContent = el.dataset.pWas !== undefined ? el.dataset.pWas : el.dataset.pRansom;
    delete el.dataset.pRansom; delete el.dataset.pWas;
    el.removeAttribute('aria-label');
    el.classList.remove('p-ransom');
  }

  const sideTitle = document.querySelector('.sidebar-header h1');
  const threadTitle = document.getElementById('thread-title');
  const TITLE_MAX = 26;

  const THEME_NAME = 'STEAL YOUR HEART', APP_HOME_TITLE = 'GOBBONET';

  const SIGNED = 'THEME // Steal Your Heart, made by DaeNight';
  function doThreadTitle() {
    if (!threadTitle || threadTitle.querySelector('.p-letter')) return;
    const text = threadTitle.textContent.trim();
    delete threadTitle.dataset.pWas;
    if (text === APP_HOME_TITLE) {
      ransom(threadTitle, THEME_NAME); threadTitle.dataset.pWas = text;
      const gaps = threadTitle.querySelectorAll('.p-space');
      if (gaps.length) gaps[gaps.length - 1].classList.add('p-turn');
    }
    else if (text && text.length <= TITLE_MAX) ransom(threadTitle, text);
    else { threadTitle.classList.remove('p-ransom'); delete threadTitle.dataset.pRansom; threadTitle.removeAttribute('aria-label'); }
  }

  const statusLabel = document.getElementById('status-label');
  if (statusLabel) {
    let statusWas = statusLabel.textContent;
    const o = new MutationObserver(function () {
      const now = statusLabel.textContent;
      if (now === statusWas) return;
      statusWas = now;
      if (!alive || !threadTitle || threadTitle.dataset.pWas !== APP_HOME_TITLE) return;
      if (document.querySelector('.new-folder-input, .rename-input')) return;
      if (typeof render === 'function') { try { render(); } catch (_) {} }
    });
    o.observe(statusLabel, { childList: true, characterData: true, subtree: true });
    observers.push(o);
  }

  if (sideTitle) ransom(sideTitle, sideTitle.textContent.trim());
  if (threadTitle) {
    doThreadTitle();

    const o = new MutationObserver(doThreadTitle);
    o.observe(threadTitle, { childList: true });
    observers.push(o);
  }

  const root = document.documentElement;

  function blackOver(fn) {
    if (!alive || !prefs.wipes || calm.matches || !pass.firstChild.animate) { fn(); return; }
    const p = passRun(SHADE_BLACK), a = passAnim;
    let done = false;
    const run = function () { if (!done) { done = true; fn(); } };
    const tick = function () {
      if (done) return;
      if (!alive || passAnim !== a) { run(); return; }
      if ((a.currentTime === null ? 0 : +a.currentTime) >= p.covered + 8) run(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const ORIG = window.__personaOrig || (window.__personaOrig = {});
  function fromClick(selector) {
    const e = window.event;
    return !!(e && e.isTrusted && e.type === 'click' && e.target && e.target.closest && e.target.closest(selector));
  }
  function front(name, selector, how) {
    if (typeof window[name] !== 'function') return;
    if (!ORIG[name]) ORIG[name] = window[name];
    const orig = ORIG[name];
    window[name] = function () {
      const self = this, args = arguments;
      if (!fromClick(selector) || !prefs.wipes || calm.matches) return orig.apply(self, args);
      return how(function () { return orig.apply(self, args); }, args);
    };
  }
  front('goHome', '.home-btn, .sidebar-header', function (go) { blackOver(go); });

  front('switchVariant', '.variant-nav-btn', function (go, args) {
    const r = go(), at = +args[0], dir = +args[1] < 0 ? 'p-step-back' : 'p-step-on';
    stepped(at, dir);
    return r;
  });

  front('deleteThread', '.thread-del-btn', function (go) {
    const e = window.event, row = e.target.closest('.thread-item');
    e.stopPropagation();
    if (!row) return go();
    row.style.height = row.offsetHeight + 'px';
    void row.offsetHeight;
    row.classList.add('p-row-out');
    later(go, 90 * tNow());
  });

  function paint(name) {
    if (!COLOURS[name]) name = 'red';
    if (name === 'red') delete document.documentElement.dataset.pColour;
    else document.documentElement.dataset.pColour = name;
    prefs.colour = name; save();
    mainSaid();
    later(logoTint, 0);
    const row = document.getElementById('p-colours');
    if (row) row.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.c === name)); });
    if (sideTitle) sideTitle.querySelectorAll(':scope > .p-letter[data-pc]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.pc === name)); });
  }

  const headRow = document.querySelector('.sidebar-header-row');
  if (headRow) {
    const row = document.createElement('div');
    row.id = 'p-colours';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Theme colour');
    Object.keys(COLOURS).forEach(function (name) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.c = name;
      b.title = name;
      b.setAttribute('aria-label', name);
      b.style.setProperty('--c', COLOURS[name]);
      b.addEventListener('click', function () {
        if (prefs.colour === name) return;
        blackOver(function () { paint(name); });
      });
      row.appendChild(b);
    });
    headRow.after(row);
  }
  paint(prefs.colour);

  delete document.documentElement.dataset.pEmblem;
  delete prefs.emblem;

  function setMove(name) {
    if (!/^(both|push|arrive|plain)$/.test(name)) name = 'both';
    prefs.move = name; save();
    const k = document.getElementById('p-knobs');
    if (k) k.querySelectorAll('button[data-m]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.m === name)); });
    mainSaid();
  }

  const ARRIVE_GAP = { min: 40, max: 800, start: 220 };
  function arriveGap() { const g = Number(prefs.arriveGap); return g >= ARRIVE_GAP.min && g <= ARRIVE_GAP.max ? g : ARRIVE_GAP.start; }
  function setArrive(v, quiet) {
    const g = Math.round(Math.min(ARRIVE_GAP.max, Math.max(ARRIVE_GAP.min, Number(v) || ARRIVE_GAP.start)));
    if (!quiet) { prefs.arriveGap = g; save(); mainSaid(); }
    const inp = document.getElementById('p-arrive');
    if (inp) { inp.value = g; inp.nextElementSibling.textContent = (g / 1000).toFixed(2) + ' s apart'; }
  }

  const PH_GLOW = { min: 0, max: 100, start: 60 };
  function phGlowNow() { const g = Number(prefs.glow); return prefs.glow !== undefined && prefs.glow !== null && g >= PH_GLOW.min && g <= PH_GLOW.max ? Math.round(g) : PH_GLOW.start; }
  function setPhGlow(v, quiet) {
    if (!quiet) { const n = Number(v); prefs.glow = Math.round(Math.min(PH_GLOW.max, Math.max(PH_GLOW.min, isFinite(n) ? n : PH_GLOW.start))); save(); mainSaid(); }
    const g = phGlowNow();
    if (prefs.glow !== undefined && prefs.glow !== null) root.style.setProperty('--p-ph-ga', g + '%'); else root.style.removeProperty('--p-ph-ga');
    const inp = document.getElementById('p-glow');
    if (inp) { inp.value = g; inp.nextElementSibling.textContent = g + '%'; }
  }

  const HOME_SIZE = { min: 40, max: 100, start: 70 }, HOME_ROOM = { min: 50, max: 250, start: 140 };
  function homeDial(d, v) { const n = Number(v); return n >= d.min && n <= d.max ? Math.round(n) : d.start; }
  function homeSize() { return homeDial(HOME_SIZE, prefs.homeSize); }
  function homeRoom() { return homeDial(HOME_ROOM, prefs.homeRoom); }
  function setHomeSize(v, quiet) {
    const n = Math.round(Math.min(HOME_SIZE.max, Math.max(HOME_SIZE.min, Number(v) || HOME_SIZE.start)));
    if (!quiet) { prefs.homeSize = n; save(); mainSaid(); }
    root.style.setProperty('--p-home-size', String(n / 100));
    const inp = document.getElementById('p-home-size');
    if (inp) { inp.value = n; inp.nextElementSibling.textContent = n + '%'; }
  }
  function setHomeRoom(v, quiet) {
    const n = Math.round(Math.min(HOME_ROOM.max, Math.max(HOME_ROOM.min, Number(v) || HOME_ROOM.start)));
    if (!quiet) { prefs.homeRoom = n; save(); mainSaid(); }
    root.style.setProperty('--p-home-room', String(n / 100));
    const inp = document.getElementById('p-home-room');
    if (inp) { inp.value = n; inp.nextElementSibling.textContent = (n / 100).toFixed(1) + 'x'; }
  }

  const DOTS = { big: { min: 2, max: 30, start: 8 }, apart: { min: 8, max: 60, start: 20 }, fade: { min: 0, max: 100, start: 80 }, dark: { min: 0, max: 80, start: 10 } };
  function dotsNow() {
    const mine = prefs.dots && typeof prefs.dots === 'object' ? prefs.dots : {}, now = {};
    Object.keys(DOTS).forEach(function (k) { const d = DOTS[k], n = Number(mine[k]); now[k] = mine[k] !== undefined && mine[k] !== null && n >= d.min && n <= d.max ? Math.round(n) : d.start; });
    return now;
  }
  function dotsSay() {
    const mine = prefs.dots && typeof prefs.dots === 'object' ? prefs.dots : {}, now = dotsNow();
    const has = function (k) { return mine[k] !== undefined && mine[k] !== null; };
    const say = function (name, on, value) { if (on) root.style.setProperty(name, value); else root.style.removeProperty(name); };
    say('--p-dot-r', has('big'), now.big / 2 + 'px');
    say('--p-dot-t', has('apart'), now.apart + 'px');
    say('--p-dot-fade', has('fade'), now.fade + '%');
    say('--p-dot-dark', has('dark'), now.dark + '%');
    if (has('fade')) root.dataset.pDotFade = '1'; else delete root.dataset.pDotFade;
    if (has('dark')) root.dataset.pDotDark = '1'; else delete root.dataset.pDotDark;
    const show = { big: now.big + ' px', apart: now.apart + ' px apart', fade: now.fade + '%', dark: '+' + now.dark + '%' };
    Object.keys(DOTS).forEach(function (k) {
      const inp = document.getElementById('p-dot-' + k);
      if (inp) { inp.value = k === 'apart' ? DOTS.apart.max + DOTS.apart.min - now.apart : now[k]; inp.nextElementSibling.textContent = show[k]; }
    });
  }
  function setDots(k, v) {
    const d = DOTS[k];
    if (!d) delete prefs.dots;
    else {
      let n = Number(v);
      if (!isFinite(n)) n = d.start;
      if (k === 'apart') n = d.max + d.min - n;
      prefs.dots = prefs.dots && typeof prefs.dots === 'object' ? prefs.dots : {};
      prefs.dots[k] = Math.round(Math.min(d.max, Math.max(d.min, n)));
    }
    save(); dotsSay(); mainSaid();
  }

  function mainSaid() {
    if (!mainLive || !alive || !labHere() || testBrowser) return;
    clearTimeout(mainSaidT);
    mainSaidT = setTimeout(function () {
      try {
        fetch(new URL('/__persona/lab?name=main', location.href), { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ steps: [], what: '',
                                 savedAt: new Date().toISOString(), window: [window.innerWidth, window.innerHeight],
                                 knobs: { look: lookNow(), glowPct: phGlowNow(), thread: prefs.move, arriveGapMs: arriveGap(), home: homeTake(), homeTab: prefs.homeTab || 'chars', homeSizePct: homeSize(), homeRoomPct: homeRoom(), homeArrange: arrOn(), homeByHand: Object.keys(prefs.homeAt || {}), dots: (function () { const n = dotsNow(); return { bigPx: n.big, apartPx: n.apart, fadePct: n.fade, darkPct: n.dark }; })(), dotsTouched: Object.keys(prefs.dots && typeof prefs.dots === 'object' ? prefs.dots : {}), pace: prefs.speed, title: prefs.title, picker: prefs.picker, colour: prefs.colour, eyes: prefs.eyes, wipes: prefs.wipes } }) }).catch(function () {});
      } catch (_) {}
    }, 900);
  }

  const SLOW = 4;
  let slowMo = false;
  function setSlow(on) {
    slowMo = !!on;
    document.documentElement.style.setProperty('--p-t', prefs.speed * (slowMo ? SLOW : 1));
    if (typeof wayOut === 'function') wayOut();
    if (typeof syncCfgKnobs === 'function') syncCfgKnobs();
  }
  function setSpeed(x) {
    x = Math.min(2.5, Math.max(0.4, Number(x) || 1));
    document.documentElement.style.setProperty('--p-t', x * (slowMo ? SLOW : 1));
    prefs.speed = x; save();
    const k = document.getElementById('p-knobs');
    const inp = k && k.querySelector('#p-speed');
    if (inp) { inp.value = x; inp.nextElementSibling.textContent = (x * 0.75).toFixed(1) + ' to ' + (x * 1.25).toFixed(1); }
    mainSaid();
    try { syncCfgKnobs(); } catch (_) {}
  }

  {
    const knobs = document.createElement('div');
    knobs.id = 'p-knobs';
    knobs.className = 'p-cfg-knobs p-main-knobs';
    knobs.innerHTML = '<button type="button" class="p-cfg-knobs-head" data-fold="1">MAIN KNOBS</button><div class="p-cfg-knobs-body">' +
      '<div title="A second look for the same theme, a rough take on the sidebar, a chat and the home page as PAIR (the six screens have not had it yet). PERSONA: as it is. PHOSPHOR: the same shapes drawn as glowing lines in one bright colour on black, for reading by someone who needs high contrast on a dark ground: no colour fields, no dots, no flat bright slabs, nothing tilted that is read, larger and heavier words. Its colour follows the colour picked (green and yellow are the two old terminal colours)"><span>LOOK</span><button type="button" data-lk="persona">PERSONA</button><button type="button" data-lk="phosphor">PHOSPHOR</button></div>' +
      '<div title="PHOSPHOR only: how much light spills round its words and its lines. 0%: none, the lines are bare"><label for="p-glow">GLOW</label><input id="p-glow" type="range" min="' + PH_GLOW.min + '" max="' + PH_GLOW.max + '" step="5"><output></output></div>' +
      '<div title="How a chat opens, however it is opened (a click on its row, a new chat, a branch, a card on HOME), as a conversation does in a phone\'s messaging app. PUSH: it slides in from the right. ARRIVE: its last eight messages land one after another, the chat beginning at the top of the eight and following them down. BOTH: it slides in with the first of the eight, and then the other seven land as in ARRIVE. PLAIN: no move"><span>THREAD</span><button type="button" data-m="both">BOTH</button><button type="button" data-m="push">PUSH</button><button type="button" data-m="arrive">ARRIVE</button><button type="button" data-m="plain">PLAIN</button></div>' +
      '<div title="ARRIVE and BOTH: how long after one message has landed the next one does"><label for="p-arrive">ARRIVE</label><input id="p-arrive" type="range" min="' + ARRIVE_GAP.min + '" max="' + ARRIVE_GAP.max + '" step="10"><output></output></div>' +
      '<div title="The home page, three rough takes to flip between. BOARD: everything in sight at once, the characters as a wall of portraits with the groups, the schedule and the starters beside them. MENU: one list at a time, its four names down the left. PAIR: who you are and who you are about to talk to, large and facing each other, with a row under each to change them and the other three lists small along the foot. AS IS: the one column that scrolls. In no take does the page itself scroll"><span>HOME</span><button type="button" data-hm="board">BOARD</button><button type="button" data-hm="menu">MENU</button><button type="button" data-hm="pair">PAIR</button><button type="button" data-hm="asis">AS IS</button></div>' +
      '<div title="BOARD and MENU: how wide the hub may be, as a share of the room beside the sidebar. Its panels are only as tall as their lists need, and never taller than the window: a list too long for that scrolls inside its panel"><label for="p-home-size">SIZE</label><input id="p-home-size" type="range" min="' + HOME_SIZE.min + '" max="' + HOME_SIZE.max + '" step="5"><output></output></div>' +
      '<div title="BOARD and MENU: how far apart the hub\'s things stand (its panels, its portraits, its rows). 1.0x is as they were"><label for="p-home-room">ROOM</label><input id="p-home-room" type="range" min="' + HOME_ROOM.min + '" max="' + HOME_ROOM.max + '" step="10"><output></output></div>' +
      '<div title="Each piece of the home page by hand. With ARRANGE on, every piece has a tab over its top left corner (drag it to move the piece). BOARD and MENU: a square at its bottom right corner sizes it. PAIR: the pieces are small ones, and the one you touched last is lit, with a round corner (drag: the whole piece larger or smaller), a bar on its right edge and one on its foot (drag: wider, taller), and FIT, FRONT, BACK and HIDE on its tab. Where you leave them is kept, for each take. RESET puts the take you are on back to the layout the dials make, and the same button then brings your layout back. TIDY (PAIR): makes exact what you already have nearly so, and moves nothing else: the two sides the same size, level with each other and the same distance from the middle, the middle pieces on the middle, each line seated on its picture\'s foot, the three panels\' feet level and the gaps between them equal. The same button (UNTIDY) puts it back as you had it, until you next move a piece"><span>PIECES</span><button type="button" data-ha="arrange">ARRANGE</button><button type="button" data-ha="reset">RESET</button><button type="button" data-ha="tidy">TIDY</button></div>' +
      '<div><span>TITLE</span><button type="button" data-tt="line">LINE</button><button type="button" data-tt="stacked">STACKED</button></div>' +
      '<div><span>PICKER</span><button type="button" data-pk="row">ROW</button><button type="button" data-pk="tight">TIGHT</button><button type="button" data-pk="letters">LETTERS</button></div>' +
      '<div><label for="p-speed">PACE</label><input id="p-speed" type="range" min="0.4" max="2.5" step="0.1"><output></output></div>' +
      '<div class="p-knobs-sub" title="The dots behind the home page and every chat"><span>DOTS</span><button type="button" data-dots="start" title="All four dials back where they started">AS THEY WERE</button></div>' +
      '<div title="How wide a dot is"><label for="p-dot-big">BIG</label><input id="p-dot-big" type="range" min="' + DOTS.big.min + '" max="' + DOTS.big.max + '" step="1"><output></output></div>' +
      '<div title="How close the dots are to one another (further right: closer)"><label for="p-dot-apart">DENSE</label><input id="p-dot-apart" type="range" min="' + DOTS.apart.min + '" max="' + DOTS.apart.max + '" step="1"><output></output></div>' +
      '<div title="How much of the dots the band of flat colour across the middle hides. 100%: all of them there. 0%: no band, the dots are everywhere"><label for="p-dot-fade">FADE</label><input id="p-dot-fade" type="range" min="' + DOTS.fade.min + '" max="' + DOTS.fade.max + '" step="5"><output></output></div>' +
      '<div title="How much black is in the dots\' colour, so that they show more"><label for="p-dot-dark">DARK</label><input id="p-dot-dark" type="range" min="' + DOTS.dark.min + '" max="' + DOTS.dark.max + '" step="5"><output></output></div>' +
      (labHere() ? '<div title="On the bench only: opens one of the three small panels that are hard to get to here (CATALOGUE goes through CONFIG to its Add a Model card, as the app does; LORE needs a chat to be open), or the Files panel"><span>OPEN</span><button type="button" data-op="catalog">CATALOGUE</button><button type="button" data-op="unlock">UNLOCK</button><button type="button" data-op="lore">LORE</button><button type="button" data-op="files">FILES</button></div>' : '') +
      '</div>';
    knobs.addEventListener('click', function (e) {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.fold) { prefs.knobsOpen = knobs.classList.contains('p-folded'); knobs.classList.toggle('p-folded', !prefs.knobsOpen); save(); }
      if (b.dataset.m) setMove(b.dataset.m);
      if (b.dataset.lk) setLook(b.dataset.lk);
      if (b.dataset.tt) setTitle(b.dataset.tt);
      if (b.dataset.hm) setHome(b.dataset.hm);
      if (b.dataset.ha === 'arrange') setArr(!arrOn()); else if (b.dataset.ha === 'reset') arrReset(); else if (b.dataset.ha === 'tidy') arrTidy();
      if (b.dataset.dots) setDots();
      if (b.dataset.pk) setPicker(b.dataset.pk);
      if (b.dataset.op) { try { if (b.dataset.op === 'catalog') catFromMain(); else if (b.dataset.op === 'unlock') showUnlockModal(); else if (b.dataset.op === 'files') toggleFilesPanel(); else openLoreInspector(); } catch (_) {} }
    });
    knobs.querySelector('#p-speed').addEventListener('input', function (e) { setSpeed(e.target.value); });
    knobs.querySelector('#p-arrive').addEventListener('input', function (e) { setArrive(e.target.value); });
    knobs.querySelector('#p-glow').addEventListener('input', function (e) { setPhGlow(e.target.value); });
    knobs.querySelector('#p-home-size').addEventListener('input', function (e) { setHomeSize(e.target.value); });
    knobs.querySelector('#p-home-room').addEventListener('input', function (e) { setHomeRoom(e.target.value); });
    Object.keys(DOTS).forEach(function (k) { knobs.querySelector('#p-dot-' + k).addEventListener('input', function (e) { setDots(k, e.target.value); }); });
    document.body.appendChild(knobs);
    knobs.classList.toggle('p-folded', prefs.knobsOpen === false);
    knobsDrag(knobs, function () { return prefs; });
    knobsPlace(knobs, prefs.knobsAt);
    window.addEventListener('resize', mainKnobsPlace);
  }
  function mainKnobsPlace() { knobsPlace(document.getElementById('p-knobs'), prefs.knobsAt); }
  setLook(prefs.look, true);
  setPhGlow(prefs.glow, true);
  setMove(prefs.move);
  setArrive(arriveGap(), true);
  setHomeSize(homeSize(), true);
  setHomeRoom(homeRoom(), true);
  dotsSay();
  setSpeed(prefs.speed);

  let logo = null, logoSay = null;
  function logoLook() {
    if (!logo) return;
    const on = lookNow() === 'phosphor';
    logo.setAttribute('aria-pressed', String(on));
    if (logoSay) logoSay.textContent = 'HIGH CONTRAST \u00b7 ' + (on ? 'ON' : 'OFF');
  }
  function logoPress(e) {
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); e.stopPropagation();
    const to = lookNow() === 'phosphor' ? 'persona' : 'phosphor';
    blackOver(function () { setLook(to); wakeEyes(); });
  }
  function seatLogo() {
    if (!sideTitle || sideTitle.querySelector(':scope > .p-logo')) return;
    logo = document.createElement('span');
    logo.className = 'p-logo';
    logo.setAttribute('role', 'button'); logo.setAttribute('tabindex', '0'); logo.setAttribute('aria-label', 'High-contrast look');
    logo.addEventListener('click', logoPress); logo.addEventListener('keydown', logoPress);
    logo.innerHTML = '<i class="p-logo-rim"></i><i class="p-logo-back"></i><i class="p-logo-eyes"></i><i class="p-logo-light"></i><i class="p-logo-front"></i>';
    sideTitle.appendChild(logo);
    logoSay = document.createElement('b'); logoSay.className = 'p-logo-say'; logoSay.setAttribute('aria-hidden', 'true');
    sideTitle.appendChild(logoSay);
    logoLook();
    wakeEyes();
  }

  const LOGO_RED = [228, 0, 27];
  const logoArt = { src: {}, made: {}, asked: false };
  function hexRgb(hex) { const v = parseInt(String(hex).replace('#', ''), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function logoTint() {
    if (!alive || !logo) return;
    const pieces = { back: logo.querySelector('.p-logo-back'), front: logo.querySelector('.p-logo-front'), eyes: logo.querySelector('.p-logo-eyes'), light: logo.querySelector('.p-logo-light') };
    if (!logoArt.asked) {
      logoArt.asked = true;
      Object.keys(pieces).forEach(function (k) {
        const el = pieces[k], m = el && /url\(\s*"?([^")]+)"?\s*\)/.exec(getComputedStyle(el).backgroundImage);
        if (!m) return;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = function () {
          try {
            const c = document.createElement('canvas');
            c.width = img.naturalWidth; c.height = img.naturalHeight;
            const x = c.getContext('2d', { willReadFrequently: true });
            x.drawImage(img, 0, 0);
            logoArt.src[k] = x.getImageData(0, 0, c.width, c.height);
            logoTint();
          } catch (_) {  }
        };
        img.src = m[1];
      });
    }
    const name = COLOURS[prefs.colour] ? prefs.colour : 'red', rgb = hexRgb(COLOURS[name]);
    const pick = EYE_PICKS[rgb.join(',')];
    const hair = name === 'red' ? null : rekeyer(rgb, LOGO_RED), eye = pick && pick !== 'cyan' ? rekeyer(pick, EYE_CYAN) : null;
    Object.keys(pieces).forEach(function (k) {
      const el = pieces[k], f = k === 'back' || k === 'front' ? hair : eye;
      if (!el) return;
      if (!f) { if (el.style.backgroundImage) el.style.backgroundImage = ''; return; }
      const src = logoArt.src[k], key = k + ' ' + name;
      if (!src) return;
      if (!logoArt.made[key]) {
        const out = new ImageData(new Uint8ClampedArray(src.data), src.width, src.height), d = out.data;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] === 0 || d[i] + d[i + 1] + d[i + 2] < 8) continue;
          const v = f(d[i], d[i + 1], d[i + 2]);
          d[i] = v >> 16; d[i + 1] = (v >> 8) & 255; d[i + 2] = v & 255;
        }
        const c = document.createElement('canvas');
        c.width = src.width; c.height = src.height;
        c.getContext('2d').putImageData(out, 0, 0);
        try { logoArt.made[key] = 'url("' + c.toDataURL('image/png') + '")'; } catch (_) { return; }
      }
      if (el.style.backgroundImage !== logoArt.made[key]) el.style.backgroundImage = logoArt.made[key];
    });

    if (eye) { logo.style.setProperty('--p-logo-glow1', 'rgba(' + pick.join(',') + ',.95)'); logo.style.setProperty('--p-logo-glow2', 'rgba(' + pick.map(function (v) { return Math.round(v * .82); }).join(',') + ',.55)'); }
    else { logo.style.removeProperty('--p-logo-glow1'); logo.style.removeProperty('--p-logo-glow2'); }
  }

  function wakeEyes() {
    if (!logo) return;
    logo.classList.remove('p-logo-awake');
    void logo.offsetWidth;
    if (calm.matches) { logo.classList.add('p-logo-awake'); return; }
    later(function () { if (logo) logo.classList.add('p-logo-awake'); }, 700);
  }

  function setTitle(v) {
    prefs.title = v === 'line' ? 'line' : 'stacked'; save();
    root.dataset.pTitle = prefs.title;
    knobsPressed('tt', prefs.title);
    mainSaid();
  }

  const PICK_AT = [0, 2, 4, 5, 7];
  function pickerLetters() {
    if (!sideTitle) return;
    const letters = sideTitle.querySelectorAll(':scope > .p-letter'), names = Object.keys(COLOURS);
    letters.forEach(function (el) { delete el.dataset.pc; el.style.removeProperty('--pc'); el.removeAttribute('role'); el.removeAttribute('aria-label'); el.removeAttribute('aria-pressed'); el.removeAttribute('tabindex'); });
    if (prefs.picker !== 'letters') return;
    PICK_AT.forEach(function (at, k) {
      const el = letters[at], name = names[k];
      if (!el || !name) return;
      el.dataset.pc = name;
      el.style.setProperty('--pc', COLOURS[name]);
      el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', name); el.setAttribute('aria-pressed', String(prefs.colour === name));
    });
  }

  function lookNow() { return prefs.look === 'phosphor' ? 'phosphor' : 'persona'; }
  function setLook(v, quiet) {
    prefs.look = v === 'phosphor' ? 'phosphor' : 'persona';
    if (prefs.look === 'phosphor') root.dataset.pLook = 'phosphor'; else delete root.dataset.pLook;
    knobsPressed('lk', prefs.look);
    if (!quiet) { save(); mainSaid(); logoLook(); homeSync(); }
  }
  function setPicker(v) {
    prefs.picker = /^(row|letters)$/.test(v) ? v : 'tight'; save();
    root.dataset.pPicker = prefs.picker;
    pickerLetters();
    knobsPressed('pk', prefs.picker);
    mainSaid();
  }
  function pickLetter(e) {
    const el = e.target.closest && e.target.closest('.p-letter[data-pc]');
    if (!el || prefs.picker !== 'letters') return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); e.stopPropagation();
    const name = el.dataset.pc;
    if (prefs.colour === name) return;
    blackOver(function () { paint(name); });
  }
  if (sideTitle) { sideTitle.addEventListener('click', pickLetter, true); sideTitle.addEventListener('keydown', pickLetter, true); }
  function knobsPressed(key, value) {
    const k = document.getElementById('p-knobs');
    if (k) k.querySelectorAll('button[data-' + key + ']').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset[key] === value)); });
  }
  seatLogo();
  ['logo', 'logoHair', 'logoRim', 'logoSize'].forEach(function (k) { delete prefs[k]; });
  setTitle(prefs.title);
  setPicker(prefs.picker);
  delete prefs.wipeMark;

  (function seatField() {
    const card = document.querySelector('#settings-modal > .modal');
    if (!card || card.querySelector(':scope > .p-field')) return;
    const field = document.createElement('div');
    field.className = 'p-field';
    field.setAttribute('aria-hidden', 'true');
    card.prepend(field);
  })();

  const POSE_FILES = ['lean', 'lean-eye', 'lean-gem', 'laptop', 'laptop-eyes', 'laptop-bed', 'perch', 'perch-eyes', 'wide', 'wide-eyes', 'perch-wall', 'blue', 'blue-eyes', 'perch-tower', 'blue-cape', 'perch-cape', 'wide-cape', 'yellow', 'yellow-eyes', 'yellow-cape'];
  const POSE_WHOLE = { 'laptop-bed': true, 'perch-wall': true, 'perch-tower': true };
  const POSE_KEY = { lean: [31, 224, 90], laptop: [123, 44, 255], perch: [255, 122, 0], wide: [228, 0, 27], blue: [47, 101, 252], yellow: [255, 206, 39] };

  const POSE_GLOWS = { lean: ['lean-eye', 'lean-gem'] };

  const EYE_GLOWS = { blue: true, perch: true, wide: true, yellow: true };

  const ROPE_END = {
    yellow: {
      hold: 92, len: 2470, ink: 'hers',
      path: [[872, -2140], [872, -1500], [872, -800], [872, -200], [872, 40], [872, 92], [872, 200], [872.5, 330], [873, 480], [874, 640], [875, 800], [876, 1000], [877, 1200], [878, 1400], [879, 1700], [880, 2100], [880, 2560]],
      w: 14, edge: 2.6, box: [722, -2140, 300, 4700] } };
  const PAGE_BLUE = [11, 92, 255];
  const poseSrc = {};
  const rekeyers = {};

  function toLinear(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function toByte(c) { c = Math.min(1, Math.max(0, c)); return Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)); }
  function oklch(r, g, b) {
    r = toLinear(r); g = toLinear(g); b = toLinear(b);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
  }
  function oklabToLinear(L, a, b) {
    const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
    const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
    const s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
            -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
            -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  }
  function onScreen(x) { return x[0] >= -1e-4 && x[0] <= 1.0001 && x[1] >= -1e-4 && x[1] <= 1.0001 && x[2] >= -1e-4 && x[2] <= 1.0001; }

  function rekeyer(target, ref) {
    ref = ref || PAGE_BLUE;
    const key = target.join(',') + (ref === PAGE_BLUE ? '' : '|' + ref.join(','));
    if (rekeyers[key]) return rekeyers[key];
    const P = oklch(ref[0], ref[1], ref[2]);
    const C = oklch(target[0], target[1], target[2]);
    const memo = new Map();
    const f = function (r, g, b) {
      const k = (r << 16) | (g << 8) | b;
      let v = memo.get(k);
      if (v !== undefined) return v;
      const x = oklch(r, g, b);

      const L = x[0] <= P[0] ? x[0] * C[0] / P[0] : C[0] + (x[0] - P[0]) * (1 - C[0]) / (1 - P[0]);
      const h = x[2] + C[2] - P[2], cos = Math.cos(h), sin = Math.sin(h);
      let lo = 0, hi = x[1] * C[1] / P[1];
      for (let i = 0; i < 14; i++) {
        const mid = (lo + hi) / 2;
        if (onScreen(oklabToLinear(L, mid * cos, mid * sin))) lo = mid; else hi = mid;
      }
      const o = oklabToLinear(L, lo * cos, lo * sin);
      v = (toByte(o[0]) << 16) | (toByte(o[1]) << 8) | toByte(o[2]);
      memo.set(k, v);
      return v;
    };
    rekeyers[key] = f;
    return f;
  }

  const probeCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  function colourOf(panel) {
    const css = getComputedStyle(panel).getPropertyValue('--p-accent').trim();
    if (!css) return PAGE_BLUE;
    probeCtx.clearRect(0, 0, 1, 1);
    probeCtx.fillStyle = '#0b5cff';
    probeCtx.fillStyle = css;
    probeCtx.fillRect(0, 0, 1, 1);
    const d = probeCtx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  }

  function inkOf(panel) {
    const css = getComputedStyle(panel).getPropertyValue('--p-pose-key').trim();
    if (!css) return colourOf(panel);
    probeCtx.clearRect(0, 0, 1, 1);
    probeCtx.fillStyle = '#0b5cff';
    probeCtx.fillStyle = css;
    probeCtx.fillRect(0, 0, 1, 1);
    const d = probeCtx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  }

  const EYE_CYAN = [64, 241, 255];
  const EYE_PICKS = { '11,92,255': 'cyan', '255,212,0': [255, 255, 255], '31,224,90': [0, 255, 98], '228,0,27': [255, 163, 163], '123,44,255': [202, 138, 255], '255,122,0': [255, 180, 51] };

  function eyePick(panel) { const c = panel ? inkOf(panel) : null, pick = c ? EYE_PICKS[c.join(',')] : null; return !pick ? null : pick === 'cyan' ? EYE_CYAN : pick; }
  function eyeInk(name, panel) {
    if (prefs.eyes !== 'picks' || !POSE_KEY[name]) return null;
    const pick = eyePick(panel);
    return pick ? rekeyer(pick, POSE_KEY[name]) : null;
  }
  function eyeTint(d, f) {
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0 || d[i] + d[i + 1] + d[i + 2] < 8) continue;
      const v = f(d[i], d[i + 1], d[i + 2]);
      d[i] = v >> 16; d[i + 1] = (v >> 8) & 255; d[i + 2] = v & 255;
    }
  }

  function eyesLay(canvas, name, panel) {
    const src = poseSrc[name + '-eyes'], her = poseSrc[name];
    if (!src || !her || !src.data || src.w !== her.w || src.h % her.h) return;
    const W = her.w, H = her.h, one = new ImageData(new Uint8ClampedArray(src.data.subarray(0, W * H * 4)), W, H), f = eyeInk(name, panel);
    if (f) eyeTint(one.data, f);
    const tmp = document.createElement('canvas');
    tmp.width = W; tmp.height = H;
    tmp.getContext('2d').putImageData(one, 0, 0);
    canvas.getContext('2d').drawImage(tmp, 0, 0);
  }

  let leanEyeMade = '';
  function leanEyeTint() {
    if (!modsPanel) return;
    const src = poseSrc['lean-eye'], f = eyeInk('lean', modsPanel);
    if (!f || !src || !src.data) { modsPanel.style.removeProperty('--p-pose-lean-eye'); return; }
    if (!leanEyeMade) {
      try {
        const out = new ImageData(new Uint8ClampedArray(src.data), src.w, src.h), c = document.createElement('canvas');
        eyeTint(out.data, f);
        c.width = src.w; c.height = src.h;
        c.getContext('2d').putImageData(out, 0, 0);
        leanEyeMade = 'url("' + c.toDataURL('image/png') + '")';
      } catch (_) { return; }
    }
    modsPanel.style.setProperty('--p-pose-lean-eye', leanEyeMade);
  }
  let eyesKnob = null, eyesSaveT = 0;
  function eyesSet(v, quiet) {
    prefs.eyes = v === 'picks' ? 'picks' : 'painted';
    if (eyesKnob) eyesKnob.textContent = 'EYES: ' + (prefs.eyes === 'picks' ? '11-13' : 'AS PAINTED');
    if (quiet) return;
    save();
    leanEyeTint();
    document.querySelectorAll('.modal-backdrop.open.p-pose-on').forEach(function (p) { if (p !== modsPanel) poseIn(p); });
    if (!labHere() || testBrowser) return;
    clearTimeout(eyesSaveT);
    eyesSaveT = setTimeout(function () {
      try {
        fetch(new URL('/__persona/lab?name=eyes', location.href), { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ steps: [], what: '',
                                 savedAt: new Date().toISOString(), window: [window.innerWidth, window.innerHeight], eyes: prefs.eyes, onScreen: (document.querySelector('.modal-backdrop.open') || { id: null }).id }) }).catch(function () {});
      } catch (_) {}
    }, 700);
  }
  if (labHere()) {
    eyesKnob = document.createElement('button');
    eyesKnob.type = 'button';
    eyesKnob.id = 'p-eyes-knob';
    eyesKnob.title = 'A look (on the bench only): her eyes on the six screens. AS PAINTED: as each of your paintings has them, in the screen\'s own colour. 11-13: the colour you picked for her eyes on that colour on the 13th of November. A click flips it, on whatever screen is open.';
    eyesKnob.addEventListener('click', function () { eyesSet(prefs.eyes === 'picks' ? 'painted' : 'picks'); });
    document.body.appendChild(eyesKnob);
  }
  later(function () { eyesSet(prefs.eyes, true); leanEyeTint(); }, 0);

  const phone = window.matchMedia('(max-width: 700px)');
  function noPose(panel) { return panel === lorePanel || panel === unlockPanel || (panel === catPanel && catStaged()) || (phone.matches && flatHere(panel)); }
  function poseOf(panel) { return panel === cfgPanel || panel === catPanel ? 'blue' : panel === castPanel ? 'yellow' : panel === modsPanel ? 'lean' : panel === dataPanel ? 'laptop' : panel === schedPanel ? 'perch' : panel === aboutPanel ? 'wide' : ''; }

  function poseLights(name) {
    const src = poseSrc[name];
    if (src.lit) return src.lit;
    const d = src.data, n = src.w * src.h, lit = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      if (!d[4 * i + 3]) continue;
      const r = d[4 * i], g = d[4 * i + 1], b = d[4 * i + 2];
      lit[i] = Math.round(255 * Math.min(1, Math.max(0, (g / Math.max(b, 1) - .7) / .08)) * Math.min(1, Math.max(r, g, b) / 255 / .5));
    }
    return src.lit = lit;
  }

  function poseInk(name, panel) { return name === 'laptop' || name === 'perch' || name === 'wide' || name === 'yellow' ? POSE_KEY[name] : inkOf(panel); }
  function paintPose(canvas, name, colour) {
    const src = poseSrc[name];
    if (canvas.width !== src.w || canvas.height !== src.h) { canvas.width = src.w; canvas.height = src.h; }
    const out = new ImageData(src.w, src.h);
    const d = out.data;
    d.set(src.data);
    const keyed = POSE_KEY[name] || PAGE_BLUE;
    if (colour.join(',') !== keyed.join(',')) {
      const f = rekeyer(colour, keyed), pick = POSE_KEY[name] ? null : EYE_PICKS[colour.join(',')], lit = pick ? poseLights(name) : null, fe = pick && pick !== 'cyan' ? rekeyer(pick, EYE_CYAN) : null;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0 || d[i] + d[i + 1] + d[i + 2] < 8) continue;
        const r0 = d[i], g0 = d[i + 1], b0 = d[i + 2], v = f(r0, g0, b0), k = lit ? lit[i >> 2] / 255 : 0;
        let r = v >> 16, g = (v >> 8) & 255, b = v & 255;
        if (k > 0) {
          let er = r0, eg = g0, eb = b0;
          if (fe) { const e = fe(r0, g0, b0); er = e >> 16; eg = (e >> 8) & 255; eb = e & 255; }
          r = Math.round(r + (er - r) * k); g = Math.round(g + (eg - g) * k); b = Math.round(b + (eb - b) * k);
        }
        d[i] = r; d[i + 1] = g; d[i + 2] = b;
      }
    }
    canvas.getContext('2d').putImageData(out, 0, 0);
    canvas.pInk = colour.slice(); canvas.pPaint = (canvas.pPaint || 0) + 1;
  }

  function flatHere(panel) {
    if (panel === cfgPanel) return !menuWanted();
    if (panel === castPanel) return !castWanted();
    if (panel === modsPanel) return !modsWanted();
    if (panel === dataPanel) return !dataWanted();
    if (panel === schedPanel) return !schedWanted();
    if (panel === aboutPanel) return !aboutWanted();
    if (panel === catPanel) return !catStaged();
    return false;
  }
  function flatSet(panel) {
    const on = alive && flatHere(panel);
    panel.classList.toggle('p-flat', on);
    if (!on) return;
    const c = colourOf(panel), key = c.join(','), made = flatSet.made || (flatSet.made = {});
    if (panel.dataset.pFlatOf === key) return;
    panel.dataset.pFlatOf = key;
    const rows = made[key] || (made[key] = [skyline(900, 420, 3, mixTo(c, [4, 5, 12], .3), mixTo(c, [255, 255, 255], .8)), skyline(1100, 560, 7, mixTo(c, [4, 5, 12], .12), '#ffd34d')]);
    panel.style.setProperty('--p-flat-far', rows[0]);
    panel.style.setProperty('--p-flat-near', rows[1]);
  }
  function flatAll() {
    document.querySelectorAll('.modal-backdrop.open, .modal-backdrop.p-flat').forEach(flatSet);
  }

  function poseIn(panel) {
    flatSet(panel);
    const name = poseOf(panel);
    if (!alive || noPose(panel) || !name || !poseSrc[name]) { panel.classList.remove('p-pose-on'); return; }
    let canvas = panel.querySelector(':scope > .p-pose');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'p-pose';
      canvas.setAttribute('aria-hidden', 'true');
      panel.prepend(canvas);
    }
    try { paintPose(canvas, name, poseInk(name, panel)); } catch (_) { panel.classList.remove('p-pose-on'); return; }
    panel.dataset.pPose = name;
    panel.classList.add('p-pose-on');
    if (panel === catPanel) eyesLay(canvas, name, panel);
    if (panel === modsPanel) leanEyeTint();

    if (panel === schedPanel) eyesMake(SCHED_EYES, name === 'perch' ? canvas : null);
    if (panel === aboutPanel) eyesMake(ABOUT_EYES, name === 'wide' ? canvas : null);
    if (panel === cfgPanel) eyesMake(CFG_EYES, name === 'blue' ? canvas : null);
    if (panel === castPanel) { castFig(name); eyesMake(CAST_EYES, name === 'yellow' ? canvas : null); }
    sceneIn(panel, canvas, name);
    if (panel === dataPanel) dataEyesMake(name === 'laptop' ? canvas : null);
  }

  function poseOut(panel) {
    sceneOut(panel);
    later(function () {
      const canvas = panel.querySelector(':scope > .p-pose');
      if (canvas && !panel.classList.contains('open')) { canvas.width = 0; canvas.height = 0; }
    }, 3000);
  }

  document.querySelectorAll('.modal-backdrop').forEach(function (panel) {
    const o = new MutationObserver(function (records) {
      const now = panel.classList.contains('open');
      const was = /(^|\s)open(\s|$)/.test(records[0].oldValue || '');
      if (now && !was) poseIn(panel);
      if (!now && was) poseOut(panel);
    });
    o.observe(panel, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    observers.push(o);
  });
  window.addEventListener('resize', flatAll);
  later(flatAll, 0);
  const phoneTurned = function () { if (alive) document.querySelectorAll('.modal-backdrop.open').forEach(function (p) { if (flatHere(p)) poseIn(p); }); };
  if (phone.addEventListener) phone.addEventListener('change', phoneTurned);

  function dealOpen() {
    if (!alive) return;
    const open = Array.from(document.querySelectorAll('.modal-backdrop.open:not(.p-pose-on)')).filter(function (panel) { return !noPose(panel); });
    if (!open.length) return;
    const again = function () {
      open.forEach(function (panel) {
        if (!panel.classList.contains('open') || panel.classList.contains('p-pose-on')) return;
        panel.classList.remove('open');
        Promise.resolve().then(function () { panel.classList.add('open'); });
      });
    };
    if (!prefs.wipes || calm.matches || !pass.firstChild.animate) { again(); return; }
    const p = passRun(SHADE_BLACK), a = passAnim;
    const tick = function () {
      if (!alive) return;
      if (passAnim !== a) { again(); return; }
      if ((a.currentTime === null ? 0 : +a.currentTime) < p.covered + 8) { requestAnimationFrame(tick); return; }
      passUnder = true;
      again();
      later(function () { passUnder = false; }, 0);
    };
    requestAnimationFrame(tick);
  }

  function poseNotes(name, src) {
    let said = '';
    try { said = getComputedStyle(document.documentElement).getPropertyValue('--p-pose-' + name + '-notes').trim().replace(/^["']|["']$/g, ''); } catch (_) {}
    if (said) { try { return Promise.resolve(JSON.parse(atob(said))); } catch (_) { return Promise.resolve(null); } }
    return fetch(src.url.replace(/\.png.*$/, '.json'), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; });
  }

  function loadPoses(triesLeft) {
    if (!alive) return;
    const probe = document.createElement('i');
    probe.className = 'p-pose-src';
    document.body.appendChild(probe);
    const urls = [];
    getComputedStyle(probe).backgroundImage.replace(/url\(\s*"?([^")]+)"?\s*\)/g, function (m, u) { urls.push(u); return m; });
    probe.remove();
    if (urls.length < POSE_FILES.length) {
      if (triesLeft > 0) later(function () { loadPoses(triesLeft - 1); }, 400);
      return;
    }
    let waiting = POSE_FILES.length;
    function read() { if (--waiting === 0) later(dealOpen, 0); }
    POSE_FILES.forEach(function (name, i) {
      const img = new Image();
      img.onerror = read;
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        try {
          if (POSE_WHOLE[name]) { poseSrc[name] = { w: img.naturalWidth, h: img.naturalHeight, up: 0, data: null, url: urls[i], at: Date.now() }; if (name === 'laptop-bed') dataBedRead(); if (name === 'perch-wall') schedWallRead(); if (name === 'perch-tower') schedTowerRead(); return; }
          const c = document.createElement('canvas');
          c.width = img.naturalWidth; c.height = img.naturalHeight;
          const x = c.getContext('2d', { willReadFrequently: true });
          x.drawImage(img, 0, 0);
          poseSrc[name] = { w: c.width, h: c.height, up: 0, data: x.getImageData(0, 0, c.width, c.height).data, url: urls[i], at: Date.now() };
        } catch (_) {  }
        finally { read(); }
      };
      img.src = urls[i];
    });
  }
  loadPoses(20);

  const CFG_DEFAULTS = { v: 17, stage: 2, mode: 'menu', dive: 'click', hover: 'on', react: 'on', step: 50, pause: 60, wait: 90, pop: 150, moves: 200, knobsOpen: false,

                         deck: 'on', cut: 'round', cedge: 8, corner: 14, backing: 'off', tag: 'in', cards: 200, twist: 250,

                         sway: 0, slide: 0, shadow: 30,

                         scene: 'city', speed: 200, wind: 265, glow: 195, glowRest: 79, glowFade: 32, glowHold: 13,
                         side: 'night', beams: 'on', texture: 'dots',

                         enter: 'wipe', beat: 3, rise: 30, edge: 30,

                         out: 'pull',

                         outLeap: 500, outBoard: 400, outBlack: 0, outCross: 1200, outEase: 50, outHold: 40, outReveal: 180,

                         flourish: 'on', blowFar: 100, blowTurn: 200, blowFall: 35,

                         narrow: 'slide',

                         card: 'ink',

                         preview: 'front', pshadow: 100,

                         take: '', dLean: -18, dTurn: -24, dSpin: 1, gapX: 26, gapUp: 61, dRight: 0, dDown: 0, dSize: 101,
                         pLean: 7, pTurn: 47, pSpin: -15, pGapX: -9, pGapUp: 26, pLeft: 19, pDown: 11, pSize: 48 };
  const poseNew = !prefs.cfg || prefs.cfg.dLean === undefined;

  if (prefs.cfg && prefs.cfg.gapX !== undefined && prefs.cfg.pGapX === undefined) {
    prefs.cfg.pGapX = Math.round(prefs.cfg.gapX * .7);
    prefs.cfg.pGapUp = Math.round(prefs.cfg.gapUp * .7);
  }

  if (prefs.cfg && prefs.cfg.stage !== CFG_DEFAULTS.stage) { prefs.cfg.dive = 'click'; prefs.cfg.stage = CFG_DEFAULTS.stage; }

  if (prefs.cfg && prefs.cfg.ground !== undefined) {
    if (prefs.cfg.texture === undefined && (prefs.cfg.ground === 'dots' || prefs.cfg.ground === 'burst')) prefs.cfg.texture = prefs.cfg.ground;
    delete prefs.cfg.ground;
  }

  if (prefs.cfg && prefs.cfg.cedge === undefined && prefs.cfg.cut === 'straight') prefs.cfg.cut = 'round';
  if (prefs.cfg) { delete prefs.cfg.flBlow; delete prefs.cfg.flTurn; }
  prefs.cfg = Object.assign({}, CFG_DEFAULTS, prefs.cfg || {});

  ['light', 'dim', 'lamps', 'lampGlow', 'lampPace', 'haze', 'lightMade'].forEach(function (k) { delete prefs.cfg[k]; });
  if (poseNew) prefs.cfg.knobsOpen = true;

  if (prefs.cfg && !prefs.cfg.slideBack) { if (prefs.cfg.slide === 175) prefs.cfg.slide = 0; prefs.cfg.slideBack = 1; }
  if (prefs.cfg.v !== CFG_DEFAULTS.v) prefs.cfg = Object.assign({}, CFG_DEFAULTS, { mode: prefs.cfg.mode });
  const cfgPanel = document.getElementById('settings-modal');
  const modsPanel = document.getElementById('ext-modal');
  const dataPanel = document.getElementById('data-modal');
  const schedPanel = document.getElementById('sched-modal');
  const aboutPanel = document.getElementById('about-modal');
  const castPanel = document.getElementById('char-modal');
  const catPanel = document.getElementById('model-catalog-modal');
  const lorePanel = document.getElementById('lore-inspect-modal');
  const unlockPanel = document.getElementById('unlock-modal');
  const cfgCard = cfgPanel && cfgPanel.querySelector(':scope > .modal');
  const wideEnough = window.matchMedia('(min-width: 900px)');
  const SEARCH = 'search';
  const menu = {
    groups: [],
    g: 1, j: -1, depth: 1,
    pose: null,
    col2Group: null, shown: null, shownEl: null, lastSecEl: undefined,
    cols: {},
    acc: 0, lastWheel: 0, lastStep: 0, t2: 0, hover2: false, prevXY: null, curXY: null,
    advWas: null, wheelSize: null,
    pt: 0, deck: [],
    swap: false, swapT: 0, swapFrom: -1,
    root: null, note: null, back: null, knobs: null,
  };

  function menuWanted() { return prefs.cfg.mode === 'menu' && wideEnough.matches; }
  function menuOn() { return alive && menuWanted() && !!cfgPanel && cfgPanel.classList.contains('open') && menu.groups.length > 0; }
  function peek() { return prefs.cfg.dive === 'peek'; }
  function activeCol() { return menu.depth >= 2 ? 2 : 1; }
  function col2Wanted() { return menu.depth >= 2 || peek(); }

  function direct() { const g = menu.groups[menu.g]; return !!g && g.direct; }
  function boxWanted() { return menu.depth >= 3 || (menu.depth === 2 && direct() && !inSearch()); }
  function searchBox() { return document.getElementById('cfg-search'); }
  function inSearch() { const g = menu.groups[menu.g]; return !!g && g.sec === SEARCH; }

  function blockName(el) {
    if (el.querySelector('#tip-personas-moved')) return 'Your name & avatar';
    const label = el.querySelector(':scope > label');
    let t = (label ? label.textContent : el.textContent).replace(/\s+/g, ' ').trim();
    t = t.replace(/^[^\p{L}\p{N}]+/u, '');
    if (!label) t = t.split(/\.|\s(?:and|or|are|is)\s/)[0];
    t = t.split(/\s[—–-]\s/)[0].replace(/\s*\([^)]*\)/g, '').trim();
    if (t.length > 26) t = t.slice(0, 24).replace(/\s+\S*$/, '') + '…';
    return t || 'Setting';
  }
  function sectionTitle(sec) { return sec && sec.querySelector && sec.querySelector(':scope > .cfg-section-title'); }
  function sectionName(sec) {
    const t = sectionTitle(sec);
    if (!t) return 'Privacy';
    const first = t.firstChild && t.firstChild.nodeType === 3 ? t.firstChild.textContent : t.textContent;
    return first.trim() || 'More';
  }
  function sectionBlurb(sec) {
    const b = sectionTitle(sec) && sectionTitle(sec).querySelector('.cfg-section-blurb');
    return b ? b.textContent.trim() : 'What GobboNet keeps private.';
  }

  function makeCol(n) {
    const col = document.createElement('div');
    col.className = 'p-col p-col-' + n;
    col.innerHTML = '<div class="p-col-slab"></div><div class="p-col-list"><div class="p-col-track"><div class="p-col-cursor" aria-hidden="true"></div></div></div>';
    col.dataset.lit = '-1';
    col.addEventListener('click', function (e) {
      const b = e.target.closest('.p-col-item');
      if (b) {
        const i = Number(b.dataset.i);
        if (n === 1) { pickGroup(i, 'click'); setDepth(2); chosen(1); if (inSearch()) focusSearch(); }
        else chooseItem(i);
        return;
      }

      if (!col2Wanted() && n === 2) return;
      if (n < menu.depth) setDepth(n);
      else back();
    });
    col.addEventListener('mousemove', function (e) {
      if (n === 2 && menu.depth === 2 && prefs.cfg.hover === 'on' && deckWanted()) {
        const was2 = menu.prevXY;
        if (was2 && e.clientX === was2.x && e.clientY === was2.y) return;
        const b2 = e.target.closest('.p-col-item');
        if (b2 && Number(b2.dataset.i) !== menu.pt) deckPoint(Number(b2.dataset.i));
        return;
      }
      if (prefs.cfg.hover !== 'on' || n !== 1 || activeCol() !== 1) return;

      const was = menu.prevXY;
      if (was && e.clientX === was.x && e.clientY === was.y) return;
      const b = e.target.closest('.p-col-item');
      if (!b) return;
      const i = Number(b.dataset.i);
      if (i !== menu.g) pickGroup(i, 'hover');
    });

    col.addEventListener('mouseleave', function () {
      if (n === 1 && menu.hover2) {
        clearTimeout(menu.t2); menu.hover2 = false;
        const k = menu.groups.indexOf(menu.col2Group);
        if (k >= 0) pickGroup(k, 'revert');
      }
    });
    menu.root.appendChild(col);
    return { col: col, slab: col.querySelector('.p-col-slab'), list: col.querySelector('.p-col-list'), track: col.querySelector('.p-col-track'), cursor: col.querySelector('.p-col-cursor'), off: 0, lit: -1, popB: false, kickB: false, shootB: false };
  }

  function seatMenu() {
    if (!cfgCard || menu.root) return;
    menu.root = document.createElement('div');
    menu.root.className = 'p-cfg-menu';
    menu.cols[1] = makeCol(1);
    menu.cols[2] = makeCol(2);
    menu.note = document.createElement('div');
    menu.note.className = 'p-col-note';
    menu.note.innerHTML = '<span></span>';
    menu.root.appendChild(menu.note);
    cfgCard.appendChild(menu.root);
    menu.shades = document.createElement('div');
    menu.shades.className = 'p-dk-shades';
    menu.shades.setAttribute('aria-hidden', 'true');
    cfgCard.appendChild(menu.shades);

    [['i', 'p-dk-spot'], ['div', 'p-dk-washes'], ['i', 'p-dk-ring']].forEach(function (t) {
      const el = document.createElement(t[0]);
      el.className = t[1] + ' p-dk-light';
      el.setAttribute('aria-hidden', 'true');
      cfgCard.appendChild(el);
      if (t[1] === 'p-dk-washes') menu.dims = el;
    });
    menu.back = document.createElement('button');
    menu.back.type = 'button';
    menu.back.className = 'p-cfg-back';
    menu.back.textContent = 'Back';
    menu.back.hidden = true;
    menu.back.addEventListener('click', back);
    cfgCard.appendChild(menu.back);
    seatCfgKnobs();
  }

  function buildGroups() {
    const blocks = (typeof configBlocks === 'function') ? configBlocks() : [];
    const old = menu.groups;
    const was = function (sec) { return old.filter(function (o) { return o.sec === sec; })[0]; };
    const box = searchBox();
    const query = box ? box.value.trim() : '';
    const search = { sec: SEARCH, name: 'Search', blurb: 'Find a setting by any word in it. Or just start typing.', items: [], lastEl: was(SEARCH) ? was(SEARCH).lastEl : null, direct: true };
    menu.groups = box ? [search] : [];
    blocks.forEach(function (b) {
      if (b.el.hidden || b.el.style.display === 'none') return;
      const item = { el: b.el, name: blockName(b.el) };
      if (query && !b.el.classList.contains('cfg-hide')) search.items.push(item);
      let g = menu.groups[menu.groups.length - 1];
      if (!g || g.sec !== b.section) {
        const w = was(b.section);
        g = { sec: b.section, name: sectionName(b.section), blurb: sectionBlurb(b.section), items: [], lastEl: w ? w.lastEl : null, direct: !b.section };
        menu.groups.push(g);
      }
      g.items.push(item);
    });
    menu.col2Group = null;
  }
  function clearSearch() {
    const box = searchBox();
    if (!box || !box.value) return;
    box.value = '';
    if (typeof filterConfig === 'function') { try { filterConfig(''); } catch (_) {} }
  }
  function focusSearch() {
    const box = searchBox();
    if (box) setTimeout(function () { if (alive && inSearch() && menu.depth >= 2) box.focus({ preventScroll: true }); }, 0);
  }

  function fillCol(n, names) {
    const c = menu.cols[n];
    c.track.querySelectorAll('.p-col-item').forEach(function (b) { b.remove(); });
    names.forEach(function (name, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'p-col-item';
      btn.dataset.i = String(i);
      btn.innerHTML = '<span></span>';
      btn.firstChild.textContent = name;
      if (name.length > (n === 1 ? 15 : 19)) btn.dataset.long = '1';
      c.track.appendChild(btn);
    });
    c.cursor.hidden = true;
    c.lit = -1;
  }

  function rowCentre(n, b) { return b ? b.offsetTop + b.offsetHeight / 2 - 16 + menu.cols[n].off : 0; }
  function setFromRow() {
    const b = menu.cols[1].track.querySelector('.p-col-item.p-on');
    menu.cols[2].col.style.setProperty('--p-from-y', Math.round(rowCentre(1, b)) + 'px');
  }
  function setOpenRow(el) {
    if (direct()) {
      const b1 = menu.cols[1].track.querySelector('.p-col-item.p-on');
      cfgPanel.style.setProperty('--p-open-oy', 'calc(10.8vh + ' + Math.round(rowCentre(1, b1)) + 'px * var(--p-c1s))');
      return;
    }
    const g = menu.groups[menu.g];
    const k = g && el ? g.items.findIndex(function (it) { return it.el === el; }) : -1;
    const b = k >= 0 ? menu.cols[2].track.querySelectorAll('.p-col-item')[k] : null;
    if (!b) return;
    const y = rowCentre(2, b);
    menu.cols[2].slab.style.setProperty('--p-sel-y', Math.round(y) + 'px');
    cfgPanel.style.setProperty('--p-open-oy', 'calc(10.8vh + ' + Math.round(y) + 'px * var(--p-c2s))');
  }

  function restart(el, a, b, flag) { el.classList.remove(flag ? a : b); el.classList.add(flag ? b : a); }
  function chosen(n) {
    if (calm.matches || !menuOn()) return;
    const c = menu.cols[n];
    c.shootB = !c.shootB;
    c.cursor.classList.remove('p-pop-a', 'p-pop-b');
    restart(c.cursor, 'p-shoot-a', 'p-shoot-b', c.shootB);
    if (prefs.cfg.react !== 'on') return;
    if (n === 2) { c.kickB = !c.kickB; restart(c.slab, 'p-kick-a', 'p-kick-b', c.kickB); }
  }

  function vw(k) { return window.innerWidth / 100 * k; }
  function vh(k) { return window.innerHeight / 100 * k; }
  function nameRows(n) {
    return [].map.call(menu.cols[n].track.querySelectorAll('.p-col-item'), function (b) {
      return { y: rowCentre(n, b), h: b.offsetHeight, w: b.firstChild.offsetWidth };
    });
  }

  function fitSections() {
    const rows = nameRows(1);
    menu.c1n = Math.ceil(Math.max.apply(null, [200].concat(rows.map(function (e) { return e.w; }))) + 18 + 26);
    cfgPanel.style.setProperty('--p-c1n', menu.c1n + 'px');
    cfgPanel.style.setProperty('--p-c1rows', String(Math.max(1, rows.length)));
    fitNames();
  }

  let measurer = null;
  function widestSetting() {
    if (!measurer) measurer = document.createElement('canvas').getContext('2d');
    const fam = getComputedStyle(cfgPanel).getPropertyValue('--font').trim() || 'sans-serif';
    let w = 0;
    menu.groups.forEach(function (g) {
      if (g.direct) return;
      g.items.forEach(function (it) {
        measurer.font = '800 ' + (it.name.length > 19 ? 17 : 21) + 'px ' + fam;
        w = Math.max(w, measurer.measureText(it.name).width + it.name.length * .2);
      });
    });
    return w;
  }
  function fitNames() {
    const F = Math.max(vw(16), Math.min(vw(34.3), window.innerWidth - 1040));
    const room = window.innerWidth - 464 - F - vw(3.6) - 21 - 66 - 20;
    const fit = Math.max(.75, Math.min(1, room / (menu.c1n + widestSetting())));
    menu.fit = fit;
    cfgPanel.style.setProperty('--p-fit', fit.toFixed(3));
  }

  function pivot() {
    const row = Math.min(80, Math.max(46, vh(6.45)));
    return row * Math.max(1, menu.groups.length) / 2;
  }

  const POSE = { k1: [15, 11], k2: [11, 5] };
  function tanDeg(d) { return Math.tan(d * Math.PI / 180); }
  function poseFor(j, n) {
    const f = n > 1 ? j / (n - 1) : 0;
    return { f: f, k1: POSE.k1[0] + (POSE.k1[1] - POSE.k1[0]) * f, k2: POSE.k2[0] + (POSE.k2[1] - POSE.k2[0]) * f };
  }
  function poseBase() {
    if (menu.depth < 2) return { k1: -9, k2: -7 };
    if (menu.depth < 3) return { k1: 6.5, k2: -6.7 };
    if (prefs.cfg.react !== 'on' || !menu.pose) return { k1: 14, k2: 9.5 };
    return menu.pose;
  }

  const SWAY = { d1: 3, d2k2: 4, d1x: 1.6, d2w: .8 };
  function along(i, n) { return n > 1 ? 2 * Math.max(0, Math.min(n - 1, i)) / (n - 1) - 1 : 0; }
  function swayAt(depth, ti, tp) {
    const T = calm.matches ? 0 : prefs.cfg.sway / 100;
    const S = calm.matches ? 0 : prefs.cfg.slide / 100;
    if (depth <= 1) return { k1: SWAY.d1 * ti * T, k2: 0, x: S * (ti + 1) / 2 * vw(SWAY.d1x), w: 0 };
    if (depth === 2 && !direct()) return { k1: 0, k2: SWAY.d2k2 * tp * T, x: 0, w: S * (tp + 1) / 2 * vw(SWAY.d2w) };
    return { k1: 0, k2: 0, x: 0, w: 0 };
  }
  function sway() {
    if (!cfgPanel || !menu.cols[1]) return;
    const g = menu.groups[menu.g];
    const w = swayAt(menu.depth, along(menu.g, menu.groups.length), along(menu.pt, g && !g.direct ? g.items.length : 0));
    menu.sw = w;
    cfgPanel.style.setProperty('--p-sw1', w.k1.toFixed(2) + 'deg');
    cfgPanel.style.setProperty('--p-sw2', w.k2.toFixed(2) + 'deg');
    cfgPanel.style.setProperty('--p-swx', Math.round(w.x) + 'px');
    cfgPanel.style.setProperty('--p-sww', Math.round(w.w) + 'px');
    sizeCursor2();
  }
  function poseNow() {
    const b = poseBase(), w = menu.sw || { k1: 0, k2: 0 };
    return { k1: b.k1 + w.k1, k2: b.k2 + w.k2 };
  }

  function posesOpen() {
    const out = [];
    [-1, 0, 1].forEach(function (t) { const w = swayAt(2, 0, t); out.push({ k1: 6.5 + w.k1, k2: -6.7 + w.k2 }); });
    if (prefs.cfg.react === 'on') { out.push(poseFor(0, 2), poseFor(1, 2)); } else out.push({ k1: 14, k2: 9.5 });
    if (peek()) { const w1 = swayAt(1, along(menu.g, menu.groups.length), 0); out.push({ k1: -9 + w1.k1, k2: -7 }); }
    return out;
  }

  function settingsWidth(s) {
    const P = pivot(), poses = posesOpen();
    let W = 200;
    nameRows(2).forEach(function (e) {
      let more = 0;
      poses.forEach(function (p) { more = Math.max(more, (tanDeg(p.k1) - tanDeg(p.k2)) * (e.y * s - P)); });
      W = Math.max(W, e.w * s + 58 + more + 8);
    });
    return { W: Math.ceil(W), s: s };
  }
  function fitSettings() {
    if (!menu.col2Group) return;
    const f = settingsWidth(menu.fit || 1);
    menu.fit2 = f;
    cfgPanel.style.setProperty('--p-c2n', f.W + 'px');
    if (menu.pose) {
      cfgPanel.style.setProperty('--p-k1sel', menu.pose.k1.toFixed(2) + 'deg');
      cfgPanel.style.setProperty('--p-k2sel', menu.pose.k2.toFixed(2) + 'deg');
    } else ['--p-k1sel', '--p-k2sel'].forEach(function (k) { cfgPanel.style.removeProperty(k); });

    const base = poseBase(), P = pivot();
    let poses = [base];
    if (menu.depth === 2) poses = [-1, 0, 1].map(function (t) { const w = swayAt(2, 0, t); return { k1: base.k1 + w.k1, k2: base.k2 + w.k2, x: w.x + w.w }; });
    else if (menu.depth < 2) { const w1 = menu.sw || { k1: 0, k2: 0, x: 0, w: 0 }; poses = [{ k1: base.k1 + w1.k1, k2: base.k2 + w1.k2, x: w1.x + w1.w }]; }
    let reach = -Infinity;
    poses.forEach(function (q) { const k2 = tanDeg(q.k2); reach = Math.max(reach, (q.x || 0) + k2 * (-vh(10.8) - P), (q.x || 0) + k2 * (vh(14) - P)); });
    cfgPanel.style.setProperty('--p-c2box', Math.round(f.W + tanDeg(base.k1) * P + reach) + 'px');
    menu.cols[2].list.style.removeProperty('width');
    sizeCursor2();
  }

  function sizeCursor2() {
    const f = menu.fit2, c = menu.cols[2];
    const b = c.track.querySelector('.p-col-item.p-on');
    if (!f || !b) return;
    const p = poseNow();
    const meet = 16 + (tanDeg(p.k1) - tanDeg(p.k2)) * rowCentre(2, b) * f.s;
    c.cursor.style.left = Math.max(0, Math.round((meet + 6 - 4) / f.s)) + 'px';
    c.cursor.style.removeProperty('width');
    c.cursor.style.removeProperty('right');
  }

  function mark(n, i, instant) {
    const c = menu.cols[n];
    let lit = null;
    c.track.querySelectorAll('.p-col-item').forEach(function (b, k) {
      const on = k === i;
      b.classList.toggle('p-on', on);
      if (on) { b.setAttribute('aria-current', 'true'); lit = b; } else b.removeAttribute('aria-current');
    });
    c.cursor.hidden = !lit;
    if (!lit) { c.lit = -1; return; }
    const moved = c.lit !== i;
    c.lit = i;
    c.col.dataset.lit = String(i);
    c.cursor.style.transform = 'translateY(' + lit.offsetTop + 'px)';
    c.cursor.style.height = lit.offsetHeight + 'px';
    const popping = moved && !instant && !calm.matches && prefs.cfg.pop > 0;
    if (popping) {
      c.cursor.classList.remove('p-shoot-a', 'p-shoot-b');
      c.popB = !c.popB;
      c.cursor.classList.toggle('p-pop-a', !c.popB);
      c.cursor.classList.toggle('p-pop-b', c.popB);
    } else if (instant) c.cursor.classList.remove('p-pop-a', 'p-pop-b');
    const h = c.list.clientHeight, y = lit.offsetTop, bh = lit.offsetHeight;
    let off = c.off;
    if (y + off < 16) off = 16 - y;
    if (y + bh + off > h - 30) off = h - 30 - y - bh;
    off = Math.min(0, off);
    if (off !== c.off) {
      c.off = off;
      c.track.style.transitionDuration = (instant || calm.matches ? 0 : 110) + 'ms';
      c.track.style.transform = 'translateY(' + Math.round(off) + 'px)';
    }
    if (n === 1) setFromRow(); else sizeCursor2();
  }

  function pickGroup(i, how) {
    const g = menu.groups[i];
    if (!g) return;
    const wasSearch = inSearch();
    menu.g = i;
    menu.lastSecEl = g.sec;
    mark(1, i, how === 'open' || how === 'instant');
    sway();
    menu.note.firstChild.textContent = g.blurb;
    cfgPanel.toggleAttribute('data-p-search', g.sec === SEARCH);
    cfgPanel.toggleAttribute('data-p-direct', !!g.direct);
    if (wasSearch && g.sec !== SEARCH) { clearSearch(); buildGroupsKeep(); }
    syncFound();
    clearTimeout(menu.t2);
    menu.hover2 = false;
    if (how === 'revert') { menu.cols[2].col.classList.remove('p-stale'); setDepth(menu.depth); return; }
    if (menu.col2Group === g) return;
    if (how === 'wheel' || how === 'key') {
      menu.cols[2].col.classList.add('p-stale');
      hideBox();
      menu.t2 = setTimeout(refreshCol2, prefs.cfg.wait);
    } else if (how === 'hover') {
      menu.hover2 = true;
      menu.t2 = setTimeout(function () { menu.hover2 = false; refreshCol2(); }, prefs.cfg.wait);
    } else refreshCol2(how === 'open' || how === 'instant' ? 'open' : undefined);
  }

  function buildGroupsKeep() {
    const sec = menu.groups[menu.g] && menu.groups[menu.g].sec;
    buildGroups();
    const k = menu.groups.findIndex(function (x) { return x.sec === sec; });
    if (k >= 0) menu.g = k;
  }

  function refreshCol2(mode) {
    const g = menu.groups[menu.g];
    if (!g) return;
    const c = menu.cols[2];
    c.col.classList.remove('p-stale');
    if (menu.col2Group === g) return;
    fillCol(2, g.items.map(function (it) { return it.name; }));
    menu.col2Group = g;
    menu.j = g.direct && g.sec !== SEARCH && g.items.length ? 0 : -1;
    menu.pose = null;
    c.off = 0;
    c.track.style.transform = 'translateY(0)';
    fitSettings();
    if (!calm.matches && !mode && !g.direct) { c.list.classList.remove('p-col-swap'); void c.list.offsetWidth; c.list.classList.add('p-col-swap'); }
    if (!boxWanted()) hideBox();
    menu.pt = 0;
    sway();
    deckSync();
  }

  function chooseItem(j) {
    const g = menu.groups[menu.g];
    const it = g && g.items[j];
    if (!it || g.direct) return;
    if (menu.cols[2].col.classList.contains('p-stale')) { clearTimeout(menu.t2); refreshCol2(); }
    const from = menu.depth >= 3 && menu.j !== j && deckWanted() ? menu.j : -1;
    menu.j = j;
    g.lastEl = it.el;
    menu.pose = poseFor(j, g.items.length);
    mark(2, j, true);
    if (menu.depth < 3) setDepth(3);
    else { fitSettings(); showBox(it.el, false, true); }
    chosen(2);
    if (from >= 0) deckSwap(from); else deckSync();
  }

  function setDepth(d) {
    d = Math.max(1, Math.min(3, d));
    if (d > 2 && direct()) d = 2;
    const up = d > menu.depth, down = d < menu.depth;
    if (d < 3) { clearTimeout(menu.swapT); menu.swap = false; }
    menu.depth = d;
    cfgPanel.dataset.pDepth = String(d);
    if (d < 3 && menu.j >= 0 && !direct()) { menu.j = -1; menu.pose = null; mark(2, -1, true); }
    if (up || down) fitSettings();
    menu.cols[1].col.classList.toggle('p-active', activeCol() === 1);
    menu.cols[2].col.classList.toggle('p-active', activeCol() === 2);
    menu.back.hidden = d === 1;

    if (d >= 2 && menu.cols[2].col.classList.contains('p-stale')) { clearTimeout(menu.t2); refreshCol2(); }
    syncFound();
    const g = menu.groups[menu.g];
    const it = g && menu.j >= 0 && g.items[menu.j];
    if (boxWanted() && it) { if (menu.shownEl !== it.el || !menu.shown) showBox(it.el, false, up || direct()); }
    else hideBox(false, down);
    if (d === 2 && deckWanted()) {
      if (up || down) menu.pt = Math.max(0, g.items.findIndex(function (x) { return x.el === g.lastEl; }));
      mark(2, menu.pt, true);
    }
    if (up || down) fitSettings();
    sway();
    deckSync();
  }
  function dive() {
    if (menu.depth === 1) { setDepth(2); chosen(1); if (inSearch()) focusSearch(); return; }
    if (menu.depth !== 2 || direct()) return;
    const g = menu.groups[menu.g], a = document.activeElement;
    let j = a && a.classList && a.classList.contains('p-col-item') && menu.cols[2].track.contains(a) ? Number(a.dataset.i) : -1;
    if (j < 0) j = Math.max(0, g.items.findIndex(function (it) { return it.el === g.lastEl; }));
    chooseItem(j);
  }
  function back() {
    if (menu.depth <= 1) { bump(1, -1); return; }
    const a = document.activeElement;
    const lost = (menu.shown && menu.shown.contains(a)) || (a && a.id === 'cfg-search') || !menu.root.contains(a);
    const was = menu.depth;
    setDepth(menu.depth - 1);
    if (lost) {
      let b = menu.cols[activeCol()].track.querySelector('.p-col-item.p-on');
      if (was === 3) {
        const g = menu.groups[menu.g], k = g ? g.items.findIndex(function (it) { return it.el === g.lastEl; }) : -1;
        if (k >= 0) b = menu.cols[2].track.querySelectorAll('.p-col-item')[k];
      }
      if (b) b.focus({ preventScroll: true }); else if (a && a.blur) a.blur();
    } else if (activeCol() === 1 && a && menu.cols[2].track.contains(a)) {
      const b = menu.cols[1].track.querySelector('.p-col-item.p-on');
      if (b) b.focus({ preventScroll: true });
    }
  }

  function syncFound() {
    if (!cfgPanel) return;
    const box = searchBox();
    const q = menuOn() && inSearch() && menu.depth === 2 && !!box && !!box.value.trim();
    cfgPanel.toggleAttribute('data-p-query', q);
    const blocks = (typeof configBlocks === 'function') ? configBlocks() : [];
    blocks.forEach(function (b) {
      b.el.classList.toggle('p-cfg-found', q && !b.el.classList.contains('cfg-hide') && !b.el.hidden && b.el.style.display !== 'none');
    });
  }
  function firstFound() {
    const el = cfgPanel.querySelector('.form-group.p-cfg-found');
    return el && (el.querySelector('input:not([type=hidden]), select, textarea') || el.querySelector('button'));
  }

  function showBox(el, opening, emerge) {
    if (!alive || !el) return;
    if (menu.shown && menu.shown !== el) hideBox();
    const adv = el.closest('details');
    if (adv && !adv.open) { if (menu.advWas === null) menu.advWas = false; adv.open = true; }
    el.classList.remove('p-cfg-leave', 'p-cfg-enter', 'p-cfg-opening', 'p-cfg-emerge', 'p-cfg-retract');
    el.style.removeProperty('left'); el.style.removeProperty('top'); el.style.removeProperty('width');
    setOpenRow(el);
    if (emerge && prefs.cfg.react === 'on' && menu.depth >= 3) el.classList.add('p-cfg-emerge');
    el.classList.add('p-cfg-on');
    void el.offsetWidth;
    el.classList.add('p-cfg-enter');
    if (opening) el.classList.add('p-cfg-opening');
    el.scrollTop = 0;
    menu.shown = el;
    menu.shownEl = el;
  }

  function hideBox(instant, retract) {
    const el = menu.shown;
    if (!el) return;
    menu.shown = null;
    if (el.classList.contains('p-deck-card')) {
      el.classList.remove('p-cfg-on', 'p-cfg-enter', 'p-cfg-opening', 'p-cfg-emerge', 'p-cfg-retract', 'p-cfg-leave');
      el.style.removeProperty('left'); el.style.removeProperty('top'); el.style.removeProperty('width');
      return;
    }
    el.classList.remove('p-cfg-enter', 'p-cfg-opening', 'p-cfg-emerge', 'p-cfg-retract');
    if (instant || calm.matches) { el.classList.remove('p-cfg-on', 'p-cfg-leave'); el.style.removeProperty('left'); el.style.removeProperty('top'); el.style.removeProperty('width'); return; }
    if (retract) {
      const r = el.getBoundingClientRect();
      el.style.left = r.left + 'px'; el.style.top = r.top + 'px'; el.style.width = r.width + 'px';
      if (prefs.cfg.react === 'on') el.classList.add('p-cfg-retract');
    }
    el.classList.add('p-cfg-leave');
    const gone = retract && prefs.cfg.react === 'on' ? prefs.cfg.moves * .8 + 20 : 140;
    setTimeout(function () {
      if (menu.shown === el) return;
      el.classList.remove('p-cfg-on', 'p-cfg-leave', 'p-cfg-retract');
      el.style.removeProperty('left'); el.style.removeProperty('top'); el.style.removeProperty('width');
    }, gone);
  }

  const deckMem = new WeakMap();
  const rested = new WeakSet();

  function cardRests(el, on) {
    for (let c = el.firstElementChild; c; c = c.nextElementSibling) {
      if (c.classList.contains('p-dk-wash')) continue;
      if (on) { if (!c.inert) { c.inert = true; rested.add(c); } }
      else if (rested.has(c)) { c.inert = false; rested.delete(c); }
    }
  }

  function twinsOf(el) {
    const m = deckMem.get(el);
    return m ? [m.shade, m.dim].filter(function (t) { return t && t.isConnected; }) : [];
  }

  function twinSize(el) {
    const w = el.offsetWidth + 'px', h = el.offsetHeight + 'px';
    twinsOf(el).forEach(function (twin) {
      if (twin.style.width !== w) twin.style.width = w;
      if (twin.style.height !== h) twin.style.height = h;
    });
  }
  const deckRO = typeof ResizeObserver === 'function' ? new ResizeObserver(function (entries) {
    entries.forEach(function (en) { if (deckMem.has(en.target)) twinSize(en.target); });
  }) : null;
  function deckWanted() {
    const g = menu.groups[menu.g];
    return prefs.cfg.deck === 'on' && menuOn() && (menu.depth >= 2 || peek()) && !!g && !g.direct && !inSearch()
      && menu.col2Group === g && !menu.cols[2].col.classList.contains('p-stale');
  }

  function washed(el) {
    if (el.lastElementChild && el.lastElementChild.classList.contains('p-dk-wash')) return;
    el.querySelectorAll(':scope > .p-dk-wash').forEach(function (w) { w.remove(); });
    const w = document.createElement('i');
    w.className = 'p-dk-wash';
    w.setAttribute('aria-hidden', 'true');
    el.appendChild(w);
  }
  function undeck(el) {
    const m = deckMem.get(el);
    if (m) { clearTimeout(m.t); if (m.shade) m.shade.remove(); if (m.dim) m.dim.remove(); deckMem.delete(el); }
    if (deckRO) deckRO.unobserve(el);
    el.querySelectorAll(':scope > .p-dk-wash').forEach(function (w) { w.remove(); });
    el.classList.remove('p-deck-card');
    delete el.dataset.pDeck;
    el.style.removeProperty('--p-dk-d');
    el.style.removeProperty('--p-dk-z');
    el.style.removeProperty('--p-dk-n');
    cardRests(el, false);
  }

  function deckLeave(el) {
    const ms = calm.matches || !menuOn() ? 0 : prefs.cfg.cards;
    if (!ms) { undeck(el); return; }
    const m = deckMem.get(el) || { side: 0, flying: false, t: 0 };
    clearTimeout(m.t);
    el.dataset.pDeck = 'new';
    if (m.shade) m.shade.dataset.pDeck = 'new';
    if (m.dim) m.dim.dataset.pDeck = 'new';
    cardRests(el, true);
    m.t = setTimeout(function () { if (menu.deck.indexOf(el) < 0) undeck(el); }, ms + 40);
    deckMem.set(el, m);
  }
  function deckSync() {
    if (!cfgPanel) return;
    const want = deckWanted();
    const g = menu.groups[menu.g];
    const els = want ? g.items.map(function (it) { return it.el; }) : [];
    const gone = menu.deck.filter(function (el) { return els.indexOf(el) < 0; });
    menu.deck = menu.deck.filter(function (el) { return els.indexOf(el) >= 0; });
    gone.forEach(deckLeave);
    cfgPanel.toggleAttribute('data-p-deck-live', want);
    if (!want) { menu.deck = []; clearTimeout(menu.swapT); menu.swap = false; return; }
    const fresh = els.filter(function (el) { return menu.deck.indexOf(el) < 0; });
    menu.deck = els;
    els.forEach(function (el) {
      const adv = el.closest('details');
      if (adv && !adv.open) { if (menu.advWas === null) menu.advWas = false; adv.open = true; }
    });
    const n = els.length;
    const out = menu.depth >= 3 && menu.j >= 0;
    const pick = out && !menu.swap ? menu.j : -1;
    const at = menu.swap === 'back' ? menu.swapFrom : out ? menu.j : Math.max(0, Math.min(n - 1, menu.pt));
    const ms = calm.matches ? 0 : prefs.cfg.cards;
    function place(el, i, dealt) {
      washed(el);
      el.style.setProperty('--p-dk-d', String(i - at));
      el.style.setProperty('--p-dk-n', String(at));
      const side = i < at ? -1 : 1;
      const rest = side < 0 ? 4 + n + i : 4 + (n - 1 - i);
      const m = deckMem.get(el) || { side: 0, flying: false, t: 0 };
      clearTimeout(m.t);
      if (!m.shade || m.shade.parentNode !== menu.shades) {
        if (m.shade) m.shade.remove();
        m.shade = document.createElement('i');
        m.shade.className = 'p-dk-shade';
        m.shade.dataset.pDeck = el.dataset.pDeck || 'new';
        menu.shades.appendChild(m.shade);
      }
      if (!m.dim || m.dim.parentNode !== menu.dims) {
        if (m.dim) m.dim.remove();
        m.dim = document.createElement('i');
        m.dim.className = 'p-dk-dim';
        m.dim.dataset.pDeck = el.dataset.pDeck || 'new';
        menu.dims.appendChild(m.dim);
      }
      [m.shade, m.dim].forEach(function (twin) {
        twin.style.setProperty('--p-dk-d', String(i - at));
        twin.style.setProperty('--p-dk-n', String(at));
      });
      if (ms && !dealt && (m.flying || (m.side && m.side !== side))) {

        el.style.setProperty('--p-dk-z', String(30 + (side < 0 ? i : n - 1 - i)));
        m.flying = true;
        m.t = setTimeout(function () {
          m.flying = false;
          if (menu.deck.indexOf(el) >= 0) el.style.setProperty('--p-dk-z', String(rest));
        }, ms + 40);
      } else {
        m.flying = false;
        el.style.setProperty('--p-dk-z', String(rest));
      }
      m.side = side;
      deckMem.set(el, m);
    }
    fresh.forEach(function (el) {
      el.classList.add('p-deck-card'); el.dataset.pDeck = 'new'; cardRests(el, true);
      place(el, els.indexOf(el), true);
    });
    if (fresh.length) void cfgPanel.offsetWidth;
    els.forEach(function (el, i) {
      place(el, i, fresh.indexOf(el) >= 0);
      el.dataset.pDeck = pick >= 0 ? (i === pick ? 'picked' : 'low') : menu.depth < 2 ? 'low' : 'hand';
      twinsOf(el).forEach(function (twin) { twin.dataset.pDeck = el.dataset.pDeck; });
      cardRests(el, i !== pick);
    });
    els.forEach(function (el) { if (deckRO) deckRO.observe(el); twinSize(el); });
    pileFloor();
  }

  function pileFloor() {
    const names = menu.cols[2].track.querySelectorAll('.p-col-item');
    const last = names.length ? names[names.length - 1].getBoundingClientRect() : null;
    cfgPanel.style.setProperty('--p-dk-floor', (last && last.height ? Math.round(last.bottom + 14) : 0) + 'px');
  }

  function onDeckClick(e) {
    const w = e.target && e.target.closest ? e.target.closest('.p-dk-wash') : null;
    const card = w && w.parentElement;
    if (!card || !menuOn()) return;
    const i = menu.deck.indexOf(card);
    if (i < 0 || card.dataset.pDeck === 'picked' || card.dataset.pDeck === 'new') return;
    e.preventDefault();
    e.stopPropagation();
    if (menu.depth === 1) { setDepth(2); chosen(1); }
    chooseItem(i);
    const b = menu.cols[2].track.querySelectorAll('.p-col-item')[i];
    if (b) b.focus({ preventScroll: true });
  }

  function deckSwap(from) {
    clearTimeout(menu.swapT);
    const ms = calm.matches ? 0 : prefs.cfg.cards;
    menu.swapFrom = from;
    menu.swap = 'back';
    deckSync();
    menu.swapT = setTimeout(function () {
      menu.swap = 'turn';
      deckSync();
      menu.swapT = setTimeout(function () { menu.swap = false; deckSync(); }, Math.round(ms * .5));
    }, Math.round(ms * .45));
  }
  function deckPoint(i) {
    const g = menu.groups[menu.g];
    if (!g || i < 0 || i >= g.items.length) return;
    menu.pt = i;
    mark(2, i);
    sway();
    deckSync();
  }

  function step(n, dir, how) {
    if (n === 1) {
      const i = menu.g + dir;
      if (i < 0 || i >= menu.groups.length) { bump(1, dir); return; }
      pickGroup(i, how);
    } else {
      if (menu.cols[2].col.classList.contains('p-stale')) { clearTimeout(menu.t2); refreshCol2(); }
      const btns = [].slice.call(menu.cols[2].track.querySelectorAll('.p-col-item'));
      if (!btns.length) return;
      let k = btns.indexOf(document.activeElement);
      if (k < 0) k = menu.j >= 0 ? menu.j : menu.depth === 2 && deckWanted() ? menu.pt : (dir > 0 ? -1 : btns.length);
      const nk = how === 'home' ? 0 : how === 'end' ? btns.length - 1 : k + dir;
      if (nk < 0 || nk >= btns.length) { bump(2, dir); return; }
      btns[nk].focus({ preventScroll: true });
      if (menu.depth === 2 && deckWanted()) deckPoint(nk);
      else if (menu.depth >= 3 && !direct() && nk !== menu.j) chooseItem(nk);
    }
  }

  function boxEls() {
    if (inSearch() && menu.depth === 2) return [].slice.call(cfgPanel.querySelectorAll('.form-group.p-cfg-found'));
    return menu.shown ? [menu.shown] : [];
  }
  function boxHolds(a) { return !!a && a !== document.body && boxEls().some(function (el) { return el.contains(a); }); }
  function boxStops() {
    let all = [];
    boxEls().forEach(function (el) {
      all = all.concat([].filter.call(el.querySelectorAll('input:not([type=hidden]), select, textarea, button, a[href], [tabindex]'), function (c) {
        return !c.disabled && c.tabIndex >= 0 && c.getClientRects().length > 0 && !c.closest('[inert]');
      }));
    });
    const main = all.filter(function (c) { return !c.classList.contains('tip-btn'); });
    return main.length ? main : all;
  }
  function enterBox() {
    const stops = boxStops();
    if (!stops.length) return false;
    stops[0].focus();
    return true;
  }

  function boxKey(e, a) {
    const k = e.key, tag = a.tagName, type = (a.type || '').toLowerCase();
    if (k === 'ArrowUp' || k === 'ArrowDown') {

      if (tag === 'TEXTAREA' && !(k === 'ArrowUp' ? a.selectionEnd === 0 : a.selectionStart === a.value.length)) return false;
      const stops = boxStops(), i = stops.indexOf(a), n = i + (k === 'ArrowDown' ? 1 : -1);
      if (i < 0) return false;
      if (n < 0 && inSearch()) focusSearch();
      else if (n >= 0 && n < stops.length) stops[n].focus();
      return true;
    }
    if ((k === 'ArrowLeft' || k === 'ArrowRight') && tag === 'SELECT' && !a.multiple) {
      const o = a.options, d = k === 'ArrowRight' ? 1 : -1;
      let i = a.selectedIndex + d;
      while (i >= 0 && i < o.length && o[i].disabled) i += d;
      if (i >= 0 && i < o.length && i !== a.selectedIndex) {
        a.selectedIndex = i;
        a.dispatchEvent(new Event('input', { bubbles: true })); a.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return true;
    }
    if (k === 'Enter') {
      if (tag === 'INPUT' && (type === 'checkbox' || type === 'radio')) { a.click(); return true; }
      if (tag === 'SELECT' && a.showPicker) { try { a.showPicker(); return true; } catch (_) {} }
      return false;
    }
    if (k === 'Backspace' && !typingIn(a)) { back(); return true; }
    return false;
  }

  function bump(n, dir) {
    const c = menu.cols[n];
    if (calm.matches || !c) return;
    c.list.classList.remove('p-bump-up', 'p-bump-down');
    void c.list.offsetWidth;
    c.list.classList.add(dir > 0 ? 'p-bump-down' : 'p-bump-up');
  }

  function onCfgWheel(e) {
    if (!menuOn() || e.ctrlKey) return;
    if (e.target.closest('.p-cfg-knobs')) return;
    if (menu.shown && menu.shown.contains(e.target)) return;
    if (inSearch() && menu.depth === 2 && !e.target.closest('.p-cfg-menu')) return;
    e.preventDefault();
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 16; else if (e.deltaMode === 2) dy *= window.innerHeight;
    if (!dy) return;
    menu.wheelSize = Math.round(Math.abs(dy));
    showWheelSize();
    const now = performance.now();
    if (now - menu.lastWheel > 400 || Math.sign(dy) !== Math.sign(menu.acc)) menu.acc = 0;
    menu.lastWheel = now;
    menu.acc += dy;
    if (Math.abs(menu.acc) < prefs.cfg.step) return;
    const dir = Math.sign(menu.acc);
    menu.acc = 0;
    if (now - menu.lastStep < prefs.cfg.pause) return;
    menu.lastStep = now;
    if (menu.depth === 2 && deckWanted()) {
      const i = menu.pt + dir;
      if (i < 0 || i >= menu.groups[menu.g].items.length) bump(2, dir); else deckPoint(i);
      return;
    }
    if (menu.depth >= 2) return;
    step(1, dir, 'wheel');
  }

  function typingIn(el) { return !!el && !!el.closest('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]), textarea, select, [contenteditable=""], [contenteditable="true"]'); }
  function onCfgKey(e) {
    if (!menuOn() || e.altKey || e.ctrlKey || e.metaKey) return;
    if (cat.on) return;
    if (document.body.classList.contains('tour-open')) return;
    const a = document.activeElement;

    if (a && a.id === 'cfg-search') {
      if (e.key === 'ArrowDown' || e.key === 'Enter') { const f = firstFound(); if (f) { e.preventDefault(); f.focus({ preventScroll: true }); } }
      else if (e.key === 'Escape' && !a.value) { e.preventDefault(); e.stopPropagation(); back(); }
      return;
    }
    const inBox = boxHolds(a);
    if (e.key === 'Escape') {
      if (inBox && inSearch() && menu.depth === 2) { e.preventDefault(); e.stopPropagation(); focusSearch(); }
      else if (menu.depth > 1 && (inBox || !typingIn(a))) { e.preventDefault(); e.stopPropagation(); back(); }
      return;
    }
    if (inBox) { if (boxKey(e, a)) { e.preventDefault(); e.stopPropagation(); } return; }
    const ours = !a || a === document.body || a === cfgPanel || a === cfgCard || menu.root.contains(a);
    if (!ours) return;

    if (e.key.length === 1 && /[\p{L}\p{N}]/u.test(e.key) && searchBox() && menu.groups[0] && menu.groups[0].sec === SEARCH) {
      e.preventDefault();
      const box = searchBox();
      if (!inSearch()) pickGroup(0, 'click');
      setDepth(2);
      box.focus({ preventScroll: true });
      box.value += e.key;
      box.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    const n = activeCol();
    let done = true;
    if (e.key === 'ArrowDown') step(n, 1, 'key');
    else if (e.key === 'ArrowUp') step(n, -1, 'key');
    else if (e.key === 'PageDown') step(1, 1, 'key');
    else if (e.key === 'PageUp') step(1, -1, 'key');
    else if (e.key === 'ArrowRight' || e.key === 'Enter') {
      const was = menu.depth, shown = menu.shown;
      if (e.key === 'Enter' && a && a.classList && a.classList.contains('p-col-item')) a.click();
      else if (was >= 3 || (was === 2 && direct())) {  }
      else dive();

      if (boxWanted() && menu.shown && !inSearch() && (menu.depth !== was || menu.shown !== shown || was >= 3 || direct())) enterBox();
    }
    else if (e.key === 'ArrowLeft' || e.key === 'Backspace') back();
    else if (e.key === 'Home' || e.key === 'End') {
      const last = e.key === 'End';
      if (n === 1) pickGroup(last ? menu.groups.length - 1 : 0, 'key');
      else step(2, 0, last ? 'end' : 'home');
    } else done = false;
    if (!done) return;
    e.preventDefault();
    if (activeCol() === 1 && menu.root.contains(document.activeElement)) {
      const b = menu.cols[activeCol()].track.querySelector('.p-col-item.p-on');
      if (b) b.focus({ preventScroll: true });
    }
  }

  function onCfgContext(e) {
    if (!menuOn() || typingIn(e.target) || e.target.closest('.p-cfg-knobs')) return;
    e.preventDefault();
    back();
  }

  function onCfgSideButton(e) {
    if (!menuOn() || (e.button !== 3 && e.button !== 4)) return;
    e.preventDefault();
    if (cat.on) { if (e.type === 'mouseup' && e.button === 3) catClose(); return; }
    if (e.type === 'mouseup') { if (e.button === 3) back(); else dive(); }
  }

  function resetMenu() {
    cfgPanel.classList.add('p-cfg-instant');
    clearTimeout(menu.t2);
    menu.hover2 = false;
    hideBox(true);
    menu.deck.forEach(undeck); menu.deck = []; menu.pt = 0; clearTimeout(menu.swapT); menu.swap = false;
    cfgPanel.removeAttribute('data-p-deck-live');
    menu.depth = 1;
    menu.j = -1; menu.pose = null;
    cfgPanel.dataset.pDepth = '1';
    cfgPanel.removeAttribute('data-p-query');
    cfgPanel.querySelectorAll('.p-cfg-found').forEach(function (el) { el.classList.remove('p-cfg-found'); });
    ['--p-k1sel', '--p-k2sel'].forEach(function (k) { cfgPanel.style.removeProperty(k); });
    cfgCard.scrollTop = 0;
    menu.cols[1].off = 0; menu.cols[2].off = 0;
    menu.cols[1].lit = -1; menu.cols[2].lit = -1;
    [menu.cols[1], menu.cols[2]].forEach(function (c) {
      c.cursor.classList.remove('p-pop-a', 'p-pop-b', 'p-shoot-a', 'p-shoot-b');
      c.slab.classList.remove('p-kick-a', 'p-kick-b');
    });
    menu.cols[1].track.style.transform = 'translateY(0)';
    menu.cols[2].track.style.transform = 'translateY(0)';
    void cfgPanel.offsetWidth;
    requestAnimationFrame(function () { requestAnimationFrame(function () { cfgPanel.classList.remove('p-cfg-instant'); }); });
  }

  function seatGo() {
    const tip = document.getElementById('tip-personas-moved');
    const grp = tip && tip.closest('.form-group');
    if (!grp || grp.querySelector(':scope > .p-cfg-go')) return;

    if (!grp.querySelector(':scope > label')) {
      const title = document.createElement('label');
      title.className = 'p-cfg-made';
      title.textContent = '\uD83C\uDFAD Your name & avatar';
      grp.insertBefore(title, grp.firstChild);
    }
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'p-cfg-go';
    go.textContent = 'Open your persona';
    go.addEventListener('click', function () {
      try { if (typeof saveSettings === 'function') saveSettings(); else if (typeof closeSettings === 'function') closeSettings(); } catch (_) {}
      setTimeout(function () {
        try {
          if (typeof openCharacters === 'function') openCharacters();
          if (typeof editPersona === 'function' && state && state.activePersonaId) editPersona(state.activePersonaId);
        } catch (_) {}
      }, 0);
    });
    grp.appendChild(go);
  }
  function cfgOpened() {
    if (!menuWanted() || !cfgCard) return;
    enterStart();
    screenSaid();
    sceneOpened();
    seatMenu();
    seatGo();
    cfgPanel.style.setProperty('--p-mv', (calm.matches ? 0 : prefs.cfg.moves) + 'ms');
    cfgPanel.style.setProperty('--p-pop-ms', prefs.cfg.pop + 'ms');
    root.dataset.pCfgDive = prefs.cfg.dive;
    root.dataset.pCfgHover = prefs.cfg.hover;
    root.dataset.pCfgReact = prefs.cfg.react;
    deckKnobs();
    resetMenu();
    buildGroups();
    fillCol(1, menu.groups.map(function (g) { return g.name; }));
    fitSections();
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(function () { if (menuOn()) { fitSections(); fitSettings(); } });
    menu.col2Group = null;
    menu.advWas = null;
    menu.acc = 0;
    let i = menu.lastSecEl === undefined ? -1 : menu.groups.findIndex(function (g) { return g.sec === menu.lastSecEl; });
    if (i < 0) i = Math.min(1, menu.groups.length - 1);
    pickGroup(i, 'instant');
    setDepth(1);
    slideCheck();
    tourStop();
  }

  function tourStop() {
    if (!alive || !menuOn() || !document.body.classList.contains('tour-open')) return;
    let el = null;
    try { if (typeof _tour !== 'undefined' && _tour && _tour.target) el = _tour.target; } catch (_) {}
    if (!el || !cfgPanel.contains(el)) el = cfgPanel.querySelector('.form-group[data-tour]');
    if (!el) return;
    let gi = -1, j = -1;
    menu.groups.forEach(function (g, i) {
      const k = g.direct ? -1 : g.items.findIndex(function (it) { return it.el === el || it.el.contains(el); });
      if (k >= 0 && gi < 0) { gi = i; j = k; }
    });
    if (gi < 0) return;
    pickGroup(gi, 'instant');
    setDepth(2);
    chooseItem(j);
    const again = function () { try { if (typeof tourPosition === 'function' && document.body.classList.contains('tour-open')) tourPosition(); } catch (_) {} };
    [prefs.cfg.cards + 80, prefs.cfg.cards + 400, enterWait() + 300].forEach(function (ms) { setTimeout(again, ms); });
  }
  function cfgClosed() {
    clearTimeout(menu.t2);
    const out = menuWanted() ? exitStart() : 0;
    sceneClosed(out);
    const adv = document.getElementById('cfg-advanced');
    if (adv && menu.advWas !== null) adv.open = menu.advWas;
    menu.advWas = null;
    later(function () {
      if (!alive || cfgPanel.classList.contains('open')) return;
      resetMenu();
      cfgPanel.querySelectorAll('.p-cfg-on').forEach(function (el) { el.classList.remove('p-cfg-on', 'p-cfg-enter', 'p-cfg-opening', 'p-cfg-leave'); });
    }, Math.max(1000, out + 200));
  }

  function syncSearch() {
    const sec = menu.groups[menu.g] && menu.groups[menu.g].sec;
    buildGroups();
    const k = menu.groups.findIndex(function (x) { return x.sec === sec; });
    if (k >= 0) menu.g = k;
    syncFound();
    if (inSearch()) cfgCard.scrollTop = 0;
  }

  function setCfgMode(mode) {
    prefs.cfg.mode = mode === 'split' ? 'split' : 'menu';
    root.dataset.pCfg = prefs.cfg.mode;
    save();
    syncCfgKnobs();
    if (cfgPanel && cfgPanel.classList.contains('open')) {
      if (prefs.cfg.mode === 'menu') cfgOpened();
      else { hideBox(true); cfgPanel.removeAttribute('data-p-search'); cfgPanel.querySelectorAll('.p-cfg-on').forEach(function (el) { el.classList.remove('p-cfg-on', 'p-cfg-enter', 'p-cfg-opening', 'p-cfg-leave'); }); }
    }
  }
  function tenths(v) { return (v / 10).toFixed(1) + ' s'; }
  const WIND_MAX = 600;
  const CFG_SLIDERS = [
    { key: 'step',  label: 'STEP',  min: 5, max: 300, unit: ' px' },
    { key: 'pause', label: 'PAUSE', min: 0, max: 400, unit: ' ms' },
    { key: 'wait',  label: 'WAIT',  min: 0, max: 500, unit: ' ms' },
    { key: 'pop',   label: 'POP',   min: 0, max: 400, unit: ' ms' },
    { key: 'moves', label: 'MOVES', min: 0, max: 600, unit: ' ms' },
    { key: 'cards', label: 'CARDS', min: 0, max: 900, unit: ' ms' },
    { key: 'twist', label: 'TWIST', min: 0, max: 250, unit: ' %' },
    { key: 'sway',  label: 'SWAY',  min: -200, max: 200, unit: ' %' },
    { key: 'slide', label: 'SLIDE', min: 0, max: 200, unit: ' %' },
    { key: 'shadow', label: 'SHADOW', min: 0, max: 200, unit: ' %' },
    { key: 'pshadow', label: 'PILE SHADOW', min: 0, max: 100, unit: ' %' },
    { key: 'cedge', label: 'CARD EDGE', min: 2, max: 18, step: 1, unit: ' px' },
    { key: 'corner', label: 'CORNERS', min: 0, max: 40, step: 1, unit: ' px' },

    { key: 'speed', label: 'CITY SPEED', min: 0, max: 1200, unit: ' %' },
    { key: 'wind',  label: 'WIND',  min: 0, max: WIND_MAX, unit: ' %' },
    { key: 'glow',  label: 'EYE GLOW', min: 0, max: 300, unit: ' %' },

    { key: 'glowRest', label: 'GLOW REST', min: 0, max: 300, step: 1, say: tenths },
    { key: 'glowFade', label: 'GLOW FADE', min: 1, max: 100, step: 1, say: tenths },
    { key: 'glowHold', label: 'GLOW HOLD', min: 0, max: 200, step: 1, say: tenths },

    { key: 'beat', label: 'ELI BEAT', min: 0, max: 20, step: 1, say: tenths },
    { key: 'rise', label: 'LEAP ANGLE', min: 0, max: 100, unit: ' %' },
    { key: 'edge', label: 'WIPE EDGE', min: 0, max: 80, unit: ' %' },
  ];

  function onScreen(v) { return (v * prefs.speed / 1000).toFixed(2) + ' s'; }
  function afterOnScreen(v) { return v ? 'after ' + onScreen(v) : 'at once'; }
  const EXIT_PACE = [

    { key: 'outLeap',  label: 'HER LEAP', min: 40,  max: 1000, step: 5, say: onScreen },
    { key: 'outBoard', label: 'BOARD'   , min: 0,   max: 800,  step: 5, say: afterOnScreen },
    { key: 'outBlack', label: 'BLACK'   , min: 0,   max: 800,  step: 5, say: afterOnScreen },
    { key: 'outCross', label: 'CROSSING', min: 150, max: 2400, step: 10, say: onScreen },
    { key: 'outEase',  label: 'EASE IN',  min: 0,   max: 100,  step: 5, say: function (v) { return v + ' %'; } },
    { key: 'outHold',  label: 'HOLD',     min: 20,  max: 400,  step: 5, say: onScreen },
    { key: 'outReveal', label: 'REVEAL',  min: 60,  max: 800,  step: 10, say: onScreen },
  ];
  const FLOURISH_KNOBS = [
    { key: 'blowFar', label: 'BLOW', min: 0, max: 300, step: 5, unit: ' %' },
    { key: 'blowTurn', label: 'TURN', min: 0, max: 300, step: 5, unit: ' %' },
    { key: 'blowFall', label: 'FALL', min: 0, max: 300, step: 5, unit: ' %' },
  ];

  function way(v, minus, plus) { return v === 0 ? 'flat' : Math.abs(v) + '\u00b0 ' + (v < 0 ? minus : plus); }
  function gapAcross(v) { return v === 0 ? 'none' : Math.abs(v / 10) + (v < 0 ? ' left' : ' right'); }
  function gapUp(v) { return v === 0 ? 'none' : Math.abs(v / 10) + (v < 0 ? ' down' : ' up'); }
  const DECK_POSE = [
    { head: 'THE DECK' },
    { key: 'dLean', label: 'LEAN', min: -50, max: 50, say: function (v) { return way(v, 'top near', 'top away'); } },
    { key: 'dTurn', label: 'TURN', min: -70, max: 70, say: function (v) { return way(v, 'right near', 'left near'); } },
    { key: 'dSpin', label: 'SPIN', min: -40, max: 40, say: function (v) { return way(v, '↺', '↻'); } },
    { key: 'gapX',  label: 'GAP L-R', min: -50, max: 50, say: gapAcross },
    { key: 'gapUp', label: 'GAP U-D', min: -80, max: 80, say: gapUp },
    { key: 'dRight', label: 'RIGHT', min: -20, max: 20, say: function (v) { return v + ' vw'; } },
    { key: 'dDown', label: 'DOWN', min: -25, max: 35, say: function (v) { return v + ' vh'; } },
    { key: 'dSize', label: 'SIZE', min: 30, max: 110, say: function (v) { return v + ' %'; } },
    { head: 'THE PASSED PILE' },
    { key: 'pLean', label: 'LEAN', min: -60, max: 60, say: function (v) { return way(v, 'top near', 'top away'); } },
    { key: 'pTurn', label: 'TURN', min: -80, max: 80, say: function (v) { return way(v, 'right near', 'left near'); } },
    { key: 'pSpin', label: 'SPIN', min: -60, max: 60, say: function (v) { return way(v, '↺', '↻'); } },
    { key: 'pGapX', label: 'GAP L-R', min: -50, max: 50, say: gapAcross },
    { key: 'pGapUp', label: 'GAP U-D', min: -80, max: 80, say: gapUp },
    { key: 'pLeft', label: 'LEFT', min: -10, max: 30, say: function (v) { return v + ' vw'; } },
    { key: 'pDown', label: 'DOWN', min: -25, max: 35, say: function (v) { return v + ' vh'; } },
    { key: 'pSize', label: 'SIZE', min: 30, max: 110, say: function (v) { return v + ' %'; } },
  ];

  function takeOf(lean, turn) {
    const s = lean * turn < 0 ? 1 : -1;
    return { dLean: lean, dTurn: turn, dSpin: 3 * s, gapX: turn > 0 ? -6 : 6, gapUp: lean < 0 ? 9 : -9, dRight: 0, dDown: 0, dSize: 84,
             pLean: Math.round(lean * 1.3), pTurn: Math.round(turn * 2.4), pSpin: 12 * s, pGapX: turn > 0 ? -4 : 4, pGapUp: lean < 0 ? 6 : -6,
             pLeft: 15, pDown: 11, pSize: 64 };
  }
  const DECK_TAKES = {
    '1': takeOf(-18, 22), '2': takeOf(18, 22), '3': takeOf(18, -22), '4': takeOf(-18, -22),
    'flat': { dLean: 0, dTurn: 0, dSpin: 0, gapX: 8, gapUp: 14, dRight: 0, dDown: 0, dSize: 84,
              pLean: 0, pTurn: 0, pSpin: -8, pGapX: 6, pGapUp: 10, pLeft: 15, pDown: 11, pSize: 64 },
  };

  DECK_TAKES.yours = {};
  ['dLean', 'dTurn', 'dSpin', 'gapX', 'gapUp', 'dRight', 'dDown', 'dSize', 'pLean', 'pTurn', 'pSpin', 'pGapX', 'pGapUp', 'pLeft', 'pDown', 'pSize']
    .forEach(function (k) { DECK_TAKES.yours[k] = CFG_DEFAULTS[k]; });
  const CFG_CHOICES = [
    { key: 'mode',  label: 'CONFIG', opts: [['menu', 'MENU'], ['split', 'SPLIT']] },
    { key: 'dive',  label: 'DIVE',   opts: [['click', 'CLICK'], ['peek', 'PEEK']] },
    { key: 'hover', label: 'HOVER',  opts: [['on', 'ON'], ['off', 'OFF']] },
    { key: 'react', label: 'REACT',  opts: [['on', 'ON'], ['off', 'OFF']] },
    { key: 'deck',  label: 'DECK',   opts: [['on', 'ON'], ['off', 'OFF']] },
    { key: 'cut',   label: 'CUT',    opts: [['round', 'ROUND'], ['straight', 'STRAIGHT'], ['angular', 'ANGULAR']] },
    { key: 'backing', label: 'BACKING', opts: [['off', 'OFF'], ['on', 'ON']] },
    { key: 'tag',   label: 'TAG',    opts: [['in', 'IN'], ['out', 'OUT']] },
    { key: 'scene', label: 'SCENE',  opts: [['city', 'CITY'], ['off', 'OFF']] },
    { key: 'side',  label: 'CARD SIDE', opts: [['night', 'NIGHT'], ['blue', 'BLUE']] },
    { key: 'beams', label: 'BEAMS',  opts: [['on', 'ON'], ['off', 'OFF']] },
    { key: 'texture', label: 'TEXTURE', opts: [['none', 'NONE'], ['dots', 'DOTS'], ['burst', 'BURST']] },
    { key: 'enter', label: 'ENTER', opts: [['wipe', 'WIPE'], ['pieces', 'PIECES']] },
    { key: 'out', label: 'EXIT', opts: [['pull', 'PULL'], ['cover', 'COVER'], ['loose', 'AS WAS']] },
    { key: 'narrow', label: 'NARROW', opts: [['slide', 'SLIDE'], ['shrink', 'SHRINK']] },
    { key: 'card', label: 'CARD', opts: [['blue', 'BLUE'], ['paper', 'PAPER'], ['ink', 'INK'], ['night', 'NIGHT']] },
    { key: 'preview', label: 'PREVIEW', opts: [['dim', 'DIM'], ['front', 'FRONT'], ['lit', 'LIT'], ['spot', 'SPOT']] },
  ];
  function seatCfgKnobs() {
    if (!cfgPanel || cfgPanel.querySelector(':scope > .p-cfg-knobs')) return;
    const k = document.createElement('div');
    k.className = 'p-cfg-knobs';
    k.innerHTML =
      '<button type="button" class="p-cfg-knobs-head" data-c="fold">SKETCH KNOBS</button>' +
      (labHere() ? '<button type="button" class="p-cfg-lab" data-c="lab">LAB</button>' : '') +
      '<div class="p-cfg-knobs-body">' +
        CFG_CHOICES.map(function (c) {
          return '<div><span>' + c.label + '</span>' + c.opts.map(function (o) {
            return '<button type="button" data-c="' + c.key + '" data-v="' + o[0] + '">' + o[1] + '</button>';
          }).join('') + '</div>';
        }).join('') +
        CFG_SLIDERS.map(function (s) {
          return '<div><label for="p-cfg-' + s.key + '">' + s.label + '</label><input type="range" id="p-cfg-' + s.key + '" data-k="' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="' + (s.step || 5) + '"><output></output></div>';
        }).join('') +
        '<p class="p-cfg-wheel">Turn the wheel over CONFIG to see what your wheel sends.</p>' +
        '<p class="p-cfg-pose-head">EXIT PACE</p>' +
        EXIT_PACE.map(function (s) {
          return '<div class="p-dk-row"><label for="p-cfg-' + s.key + '">' + s.label + '</label><input type="range" id="p-cfg-' + s.key + '" data-k="' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '"><output></output></div>';
        }).join('') +
        '<p class="p-cfg-wheel p-cfg-outsum"></p>' +
        '<div><span>WATCH</span><button type="button" data-watch="real">REAL</button><button type="button" data-watch="slow">SLOW</button><button type="button" data-play="exit">PLAY EXIT</button></div>' +
        '<p class="p-cfg-pose-head">FLOURISH</p>' +
        '<div><span>SWITCH</span><button type="button" data-c="flourish" data-v="off">OFF</button><button type="button" data-c="flourish" data-v="on">ON</button></div>' +
        FLOURISH_KNOBS.map(function (s) {
          return '<div class="p-dk-row"><label for="p-cfg-' + s.key + '">' + s.label + '</label><input type="range" id="p-cfg-' + s.key + '" data-k="' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '"><output></output></div>';
        }).join('') +
        '<p class="p-cfg-pose-head">DECK POSE</p>' +
        '<div class="p-dk-takes"><span>TAKE</span>' + Object.keys(DECK_TAKES).map(function (t) {
          return '<button type="button" data-take="' + t + '">' + t.toUpperCase() + '</button>';
        }).join('') + '</div>' +
        DECK_POSE.map(function (s) {
          if (s.head) return '<p class="p-cfg-pose-sub">' + s.head + '</p>';
          return '<div class="p-dk-row"><label for="p-cfg-' + s.key + '">' + s.label + '</label><input type="range" id="p-cfg-' + s.key + '" data-k="' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="1"><output></output></div>';
        }).join('') +
        '<div><button type="button" data-c="reset">RESET KNOBS</button></div>' +
      '</div>';
    k.addEventListener('click', function (e) {
      const b = e.target.closest('button');
      if (!b) return;
      const c = b.dataset.c, v = b.dataset.v;
      if (c === 'lab') { openLab(); return; }
      if (b.dataset.watch) { setSlow(b.dataset.watch === 'slow'); return; }
      if (b.dataset.play) { playExit(); return; }
      if (b.dataset.take) { Object.assign(prefs.cfg, DECK_TAKES[b.dataset.take], { take: b.dataset.take }); save(); deckKnobs(); syncCfgKnobs(); deckPoseSaved(); return; }
      if (c === 'fold') prefs.cfg.knobsOpen = !prefs.cfg.knobsOpen;
      else if (c === 'mode') { setCfgMode(v); deckPoseSaved(); return; }
      else if (c === 'reset') prefs.cfg = Object.assign({}, CFG_DEFAULTS, { mode: prefs.cfg.mode });
      else if (c) prefs.cfg[c] = v;
      save();
      applyCfgKnobs();
      if (c && c !== 'fold') deckPoseSaved();
    });
    k.addEventListener('input', function (e) {
      const key = e.target.dataset && e.target.dataset.k;
      if (!key) return;
      prefs.cfg[key] = Number(e.target.value);
      save();
      if (DECK_POSE.some(function (s) { return s.key === key; })) {
        prefs.cfg.take = '';
        deckKnobs(); syncCfgKnobs(); deckPoseSaved();
        return;
      }
      applyCfgKnobs();
      deckPoseSaved();
    });
    cfgPanel.appendChild(k);
    menu.knobs = k;
    syncCfgKnobs();
    if (prefs.cfgSent !== JSON.stringify(knobsNow())) deckPoseSaved();
  }

  // GobboNet 1.8.5 (bundled copy): the author's test bench is switched off for good. On a page under
  // /bench/ it posted readings to /__persona/lab and could load lab.js; GobboNet has neither.
  function labHere() { return false; }
  function openLab() {
    if (window.plab) { window.plab.open(); return; }
    const s = document.createElement('script');
    s.src = new URL('lab.js', HERE).href + '?v=' + Date.now();
    document.body.appendChild(s);
  }

  function gotoMenu(where) {
    if (!menuOn() || !where) return false;
    const i = menu.groups.findIndex(function (g) { return g.name === where.section; });
    const d = Number(where.depth) || 1;
    if (i >= 0 && i !== menu.g) pickGroup(i, 'click');
    else if (i >= 0 && menu.col2Group !== menu.groups[i]) refreshCol2();
    if (d <= 1) { setDepth(1); return true; }
    setDepth(2);
    const box = searchBox();
    if (inSearch() && box && typeof where.search === 'string' && box.value !== where.search) {
      box.value = where.search;
      box.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (d >= 3 && where.setting) {
      const g = menu.groups[menu.g];
      const j = g ? g.items.findIndex(function (it) { return it.name === where.setting; }) : -1;
      if (j >= 0) chooseItem(j);
    }
    return true;
  }
  function applyCfgKnobs() {
    syncCfgKnobs();
    root.dataset.pCfgDive = prefs.cfg.dive;
    root.dataset.pCfgHover = prefs.cfg.hover;
    if (cfgPanel) cfgPanel.style.setProperty('--p-mv', (calm.matches ? 0 : prefs.cfg.moves) + 'ms');
    if (cfgPanel) cfgPanel.style.setProperty('--p-pop-ms', prefs.cfg.pop + 'ms');
    if (cfgPanel) cfgPanel.style.setProperty('--p-shd', String(prefs.cfg.shadow / 100));
    root.dataset.pCfgReact = prefs.cfg.react;
    deckKnobs();
    sceneKnobs();
    if (menuOn()) { fitSettings(); setDepth(menu.depth); }
  }
  function deckKnobs() {
    root.dataset.pCfgDeck = prefs.cfg.deck;
    root.dataset.pDkCut = prefs.cfg.cut;
    root.dataset.pDkBack = prefs.cfg.backing;
    root.dataset.pDkTag = prefs.cfg.tag;
    root.dataset.pCard = /^(paper|ink|night)$/.test(prefs.cfg.card) ? prefs.cfg.card : 'blue';
    root.dataset.pPreview = /^(front|lit|spot)$/.test(prefs.cfg.preview) ? prefs.cfg.preview : 'dim';
    if (!cfgPanel) return;
    cfgPanel.style.setProperty('--p-dk-shade', String(Math.max(0, Math.min(100, prefs.cfg.pshadow)) / 100));
    cfgPanel.style.setProperty('--p-dk-e', Math.max(0, prefs.cfg.cedge) + 'px');
    cfgPanel.style.setProperty('--p-dk-r', Math.max(0, prefs.cfg.corner) + 'px');
    cfgPanel.style.setProperty('--p-dk-mv', (calm.matches ? 0 : prefs.cfg.cards) + 'ms');
    cfgPanel.style.setProperty('--p-dk-twist', String(prefs.cfg.twist / 100));
    const c = prefs.cfg, st = cfgPanel.style;
    st.setProperty('--p-dk-rx', c.dLean + 'deg'); st.setProperty('--p-dk-ry', c.dTurn + 'deg'); st.setProperty('--p-dk-rz', c.dSpin + 'deg');
    st.setProperty('--p-dk-gx', (c.gapX / 10) + 'vw'); st.setProperty('--p-dk-gy', (-c.gapUp / 10) + 'vh');
    st.setProperty('--p-dk-dx', c.dRight + 'vw'); st.setProperty('--p-dk-dy', c.dDown + 'vh'); st.setProperty('--p-dk-ds', String(c.dSize / 100));
    st.setProperty('--p-dk-pgx', (c.pGapX / 10) + 'vw'); st.setProperty('--p-dk-pgy', (-c.pGapUp / 10) + 'vh');
    st.setProperty('--p-dk-prx', c.pLean + 'deg'); st.setProperty('--p-dk-pry', c.pTurn + 'deg'); st.setProperty('--p-dk-prz', c.pSpin + 'deg');
    st.setProperty('--p-dk-px', c.pLeft + 'vw'); st.setProperty('--p-dk-py', c.pDown + 'vh'); st.setProperty('--p-dk-ps', String(c.pSize / 100));
  }

  let poseT = 0;
  const testBrowser = navigator.webdriver || /Headless/i.test(navigator.userAgent);
  function knobsNow() {
    const k = Object.assign({}, prefs.cfg);
    delete k.v; delete k.stage; delete k.knobsOpen;
    return k;
  }
  function deckPoseSaved() {
    if (!labHere() || testBrowser) return;
    clearTimeout(poseT);
    poseT = setTimeout(function () {
      const pose = { take: prefs.cfg.take || 'his own', twist: prefs.cfg.twist, cards: prefs.cfg.cards };
      DECK_POSE.forEach(function (s) { if (s.key) pose[s.key] = prefs.cfg[s.key]; });
      const knobs = knobsNow();
      prefs.cfgSent = JSON.stringify(knobs);
      save();
      try {
        fetch(new URL('/__persona/lab?name=deck-pose', location.href), { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ steps: [], what: '',
                                 savedAt: new Date().toISOString(), window: [window.innerWidth, window.innerHeight], pose: pose, knobs: knobs }) }).catch(function () {});
      } catch (_) {}
    }, 700);
  }
  function syncCfgKnobs() {
    const k = menu.knobs;
    if (!k) return;
    k.classList.toggle('p-folded', !prefs.cfg.knobsOpen);
    k.querySelectorAll('button[data-v]').forEach(function (b) { b.setAttribute('aria-pressed', String(prefs.cfg[b.dataset.c] === b.dataset.v)); });
    k.querySelectorAll('button[data-take]').forEach(function (b) { b.setAttribute('aria-pressed', String(prefs.cfg.take === b.dataset.take)); });
    k.querySelectorAll('button[data-watch]').forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.watch === 'slow') === slowMo)); });
    DECK_POSE.forEach(function (s) {
      if (!s.key) return;
      const input = k.querySelector('[data-k="' + s.key + '"]');
      if (document.activeElement !== input) input.value = prefs.cfg[s.key];
      input.nextElementSibling.textContent = s.say(prefs.cfg[s.key]);
    });
    CFG_SLIDERS.concat(EXIT_PACE, FLOURISH_KNOBS).forEach(function (s) {
      const input = k.querySelector('[data-k="' + s.key + '"]');
      if (document.activeElement !== input) input.value = prefs.cfg[s.key];
      input.nextElementSibling.textContent = s.say ? s.say(prefs.cfg[s.key]) : prefs.cfg[s.key] + s.unit;
    });
    const sum = k.querySelector('.p-cfg-outsum');
    if (sum) {
      try {
        const o = outNow(), parts = outParts(o, passGeo(), prefs.speed), secs = function (ms) { return (ms / 1000).toFixed(2) + ' s'; };
        sum.textContent = parts ? 'Window all black after ' + secs(o.lead * prefs.speed + parts.on) + ', the chat back in full after ' + secs(o.lead * prefs.speed + parts.on + parts.hold + parts.off) + '.' : '';
      } catch (_) {}
    }
  }

  let playT = 0;
  function playExit() {
    if (!menuOn() || playT) return;
    const g = menu.groups[menu.g], it = g && g.items[menu.j];
    const where = { section: g ? g.name : null, depth: menu.depth, setting: it ? it.name : null };
    try { if (closeSettings() === false) return; } catch (_) { return; }
    if (cfgPanel.classList.contains('open')) return;
    playT = later(function () {
      playT = 0;
      if (!alive || cfgPanel.classList.contains('open')) return;
      try { openSettings(); } catch (_) { return; }
      later(function () { if (menuOn()) gotoMenu(where); }, 60);
    }, outMs() + 450);
  }
  function showWheelSize() {
    const p = menu.knobs && menu.knobs.querySelector('.p-cfg-wheel');
    if (!p || menu.wheelSize === null) return;
    const steps = menu.wheelSize >= prefs.cfg.step ? 'one step each' : 'about ' + Math.ceil(prefs.cfg.step / menu.wheelSize) + ' of them make a step';
    p.textContent = 'Your wheel just sent ' + menu.wheelSize + ' px: ' + steps + '.';
  }

  function onCfgPointer(e) { menu.prevXY = menu.curXY; menu.curXY = { x: e.clientX, y: e.clientY }; }
  function onCfgSearch() { setTimeout(function () { if (menuOn()) syncSearch(); }, 0); }
  function onCfgResize() {
    if (!menuOn()) return;
    if (sceneWanted(cfgPanel)) citySize();
    slideCheck();
    wayOut();

    cfgPanel.classList.add('p-cfg-instant');
    fitSections();
    fitSettings();
    void cfgPanel.offsetWidth;
    mark(1, menu.g, true);
    if (menu.col2Group) mark(2, menu.j < 0 && menu.depth === 2 && deckWanted() ? menu.pt : menu.j, true);
    deckSync();
    requestAnimationFrame(function () { requestAnimationFrame(function () { cfgPanel.classList.remove('p-cfg-instant'); }); });
  }

  const SOFT = {

    lean: [
      { name: 'cape',  knob: 'windCape', gain: 1,    wind: 0.42, hinge: [470, 528], poly: [[388,416],[450,472],[506,506],[572,510],[652,535],[708,563],[758,608],[792,655],[778,696],[742,742],[692,758],[718,790],[738,822],[736,858],[710,908],[696,938],[698,980],[678,974],[650,930],[620,884],[600,826],[572,800],[548,782],[546,700],[536,640],[506,592],[472,562],[430,514]] },
      { name: 'hem',   knob: 'windHem',  gain: 0.6,  wind: 0.5,  hinge: [80, 290],  poly: [[14,268],[74,258],[80,330],[64,420],[62,480],[52,540],[30,552],[8,520],[-6,450],[-2,350],[2,290]] },
      { name: 'hair',  knob: 'windHair', gain: 0.35, wind: 0.4,  hinge: [205, 128], poly: [[62,96],[92,74],[128,46],[178,28],[210,0],[252,12],[282,30],[276,62],[262,88],[232,96],[196,100],[168,112],[120,104],[70,100]] },
      { name: 'nape',  knob: 'windHair', gain: 0.35, wind: 0.4,  hinge: [128, 172], poly: [[40,205],[36,165],[72,158],[112,166],[128,196],[96,214],[60,216]] },
      { name: 'tufts', knob: 'windHair', gain: 0.35, wind: 0.6,  hinge: [352, 112], poly: [[340,22],[356,52],[390,66],[412,98],[408,152],[388,168],[366,146],[352,120],[338,84],[322,40]] },
    ],

    blue: [
      { name: 'cape',  layer: 'cape', gain: 1, wind: 1, hinge: [585, 270], poly: [[560,245],[480,228],[405,178],[345,98],[300,66],[200,38],[90,42],[-10,100],[-12,300],[-12,450],[50,530],[88,668],[112,668],[150,600],[250,575],[300,590],[420,575],[520,530],[600,500],[612,430],[640,345],[600,300]] },
      { name: 'hair',  gain: 0.35, wind: 0.5, hinge: [800, 160], poly: [[600,215],[590,150],[615,80],[660,25],[700,-5],[800,-5],[900,10],[990,50],[1040,110],[1010,130],[940,100],[860,90],[800,110],[740,150],[700,210],[650,235]] },
    ],

    perch: [
      { name: 'cape',  layer: 'cape', gain: 1, wind: 0.6, hinge: [250, 300], poly: [[236,268],[200,310],[168,400],[190,470],[120,540],[30,625],[-10,700],[-8,735],[40,760],[110,750],[160,690],[215,600],[262,520],[285,440],[298,350],[290,290]] },
      { name: 'hair',  gain: 0.35, wind: 0.4, hinge: [440, 110], poly: [[290,120],[300,60],[340,25],[400,5],[470,10],[520,30],[560,70],[590,130],[605,180],[575,200],[540,150],[500,105],[440,85],[380,90],[330,120]] },
      { name: 'tufts', gain: 0.35, wind: 0.5, hinge: [300, 215], poly: [[215,185],[185,225],[195,275],[240,292],[300,280],[330,245],[325,205],[280,200],[245,190]] },
      { name: 'side',  gain: 0.35, wind: 0.5, hinge: [530, 190], poly: [[540,170],[585,160],[612,200],[600,260],[560,300],[520,300],[505,255],[525,215]] },
    ],

    wide: [
      { name: 'wing',  layer: 'cape', gain: 1, wind: 0.6, hinge: [345, 410], poly: [[350,405],[300,440],[200,500],[100,505],[-10,560],[-12,700],[30,790],[80,832],[150,792],[195,834],[270,800],[320,745],[360,640],[392,540],[398,450]] },
      { name: 'wing2', layer: 'cape', gain: 1, wind: 0.6, hinge: [700, 440], poly: [[705,440],[760,500],[850,560],[960,600],[1030,690],[1035,800],[990,900],[975,1000],[940,1056],[925,1000],[900,930],[830,925],[800,880],[810,790],[760,740],[735,650],[715,560]] },
      { name: 'hair',  gain: 0.35, wind: 0.4, hinge: [500, 110], poly: [[330,150],[310,110],[340,60],[400,25],[470,5],[540,5],[600,25],[640,60],[670,100],[640,115],[600,90],[540,70],[480,60],[420,75],[380,110],[360,150]] },
    ],

    yellow: [
      { name: 'cape',  layer: 'cape', beneath: true, gain: 1, wind: 1, hinge: [345, 385], poly: [[335,335],[285,365],[235,415],[150,425],[60,475],[-25,540],[-50,625],[-40,725],[5,805],[60,838],[120,808],[160,858],[232,878],[330,858],[402,842],[425,765],[472,695],[522,655],[580,645],[565,560],[505,500],[435,440],[385,378]] },
      { name: 'hair',  gain: 0.35, wind: 0.5, hinge: [470, 190], poly: [[285,135],[330,85],[400,52],[480,45],[560,66],[612,118],[645,200],[604,216],[562,172],[502,152],[442,152],[392,176],[352,216],[302,242],[260,216],[258,170]] },
    ],
  };

  const FOLLOW = { amt: 3, freq: 0.6, damp: 0.7, bend: 3, wind: 8, feather: 20, limit: 20 };

  const LIVE_ROOM = { yellow: 170 };

  const LIVE_EDGE = { lean: { l: 50, r: 70, t: 40 }, perch: { l: 60, r: 0, t: 30 }, wide: { l: 60, r: 60, t: 30 } };

  function softOf(name, panel) {
    const all = SOFT[name];
    return all && ROPE_END[name] && castScene(panel) ? all.filter(function (part) { return part.name !== 'rope'; }) : all;
  }

  function liveTopRows(name) {
    const src = poseSrc[name];
    if (!src || !src.up || !castPanel || !towerOn()) return 0;
    const W = window.innerWidth, H = window.innerHeight;
    let most = 0;
    Object.keys(prefs.cast.pose).forEach(function (part) {
      const q = prefs.cast.pose[part];
      if (!q || (part === 'edit' && q.eo !== 'in')) return;
      const w = Math.min(q.es / 100 * W, q.es * 2.2 / 100 * H), a = q.ea * RAD, c = Math.cos(a);

      const y = q.ey / 100 * H - .17 * w * (q.em === 'yes' ? -1 : 1) * Math.sin(a) - 1.476 * w * c;
      if (y > 0 && w > 1) most = Math.max(most, y / Math.max(.3, c) / (w / src.w));
    });
    return Math.min(src.up, Math.ceil(most) + 48);
  }
  const WIND_HZ = 0.55;
  const RAD = Math.PI / 180;
  const live = { on: false, raf: 0, offT: 0, panel: null, still: null, canvas: null, viaWorker: false, scratch: null, ro: null, name: '',
                 W: 0, H: 0, box: null, pixels: 0, moving: 0, calmN: 0, both: 0, size: '', windAt: -1, windSent: -1,
                 th: [], T: 0, wT: 0, last: 0, busyUntil: 0, busy: false, pushAt: 0, glowAt: 0, frozen: false, ms: 0, gap: 1, rate: 0, tick: 0, bench: null };
  const wind = { worker: null, url: '', ready: false, failed: false, engine: null };

  function sceneWanted(panel) { return !!cfgPanel && panel === cfgPanel && prefs.cfg.scene === 'city' && menuWanted(); }

  const cfgEyes = { eyes: null, blinkT: 0, due: false, shut: false, held: '', blinks: 0, step: 0 };
  const CFG_EYES = { st: cfgEyes, pose: 'blue', may: function () { return !!cfgPanel && cfgPanel.classList.contains('open') && sceneWanted(cfgPanel); }, open: function () { return !!cfgPanel && cfgPanel.classList.contains('open'); } };

  const CLIMBS = { yellow: true };
  const castEyes = { eyes: null, blinkT: 0, due: false, shut: false, held: '', blinks: 0, step: 0 };
  const CAST_EYES = { st: castEyes, pose: 'yellow', may: function () { return castOpen() && castWanted(); }, open: function () { return castOpen(); } };
  const CAST_FIG = { yellow: { x: .992, y: 1.3078, h: 1.32203, k: 1.075 } };
  const CAST_FIG_PROPS = ['--p-fx', '--p-fy', '--p-fy0', '--p-fh', '--p-fk', '--p-fo'];
  function castFig(name) {
    if (!castPanel) return;
    const f = CAST_FIG[name], src = poseSrc[name], st = castPanel.style;
    if (!f || !src) { CAST_FIG_PROPS.forEach(function (n) { st.removeProperty(n); }); return; }
    const up = (src.up || 0) / src.w, set = function (n, v) { if (st.getPropertyValue(n) !== v) st.setProperty(n, v); };
    set('--p-fx', String(f.x)); set('--p-fy', (f.y + up).toFixed(5)); set('--p-fy0', String(f.y)); set('--p-fh', String(f.h)); set('--p-fk', String(f.k));
    set('--p-fo', ((f.y + up) / (f.h + up) * 100).toFixed(3) + '%');
  }

  function liveCalm() { [schedPanel, aboutPanel].forEach(function (p) { if (alive && p && p.classList.contains('open') && live.panel === p) poseIn(p); }); }
  if (calm.addEventListener) calm.addEventListener('change', liveCalm);

  const pass = document.createElement('div');
  pass.id = 'p-pass';
  pass.setAttribute('aria-hidden', 'true');
  pass.innerHTML = '<i></i>';
  document.body.appendChild(pass);

  const PASS = { ms: 450, hold: .25, slant: 14 };
  let passAnim = null, passT = [];
  let passUnder = false;
  function tNow() { return parseFloat(getComputedStyle(root).getPropertyValue('--p-t')) || 1; }
  function passWanted() { return alive && !!prefs.wipes && !calm.matches && menuWanted() && !!pass.firstChild.animate; }
  function passLater(fn, ms) { passT.push(later(fn, ms)); }
  function passClear() { passT.forEach(clearTimeout); passT = []; }
  function passGeo() {
    const W = window.innerWidth, H = window.innerHeight;
    const slack = Math.tan(PASS.slant * RAD) * H * .6;
    const soft = W * Math.max(0, prefs.cfg.edge) / 100, hold = W * PASS.hold;
    const B = W + 2 * slack + hold + 2 * soft, x0 = -B - slack, x1 = W + slack;

    return { slack: slack, soft: soft, hold: hold, B: B, x0: x0, x1: x1, far: x1 - x0, xc: -slack - hold - soft, xr: -slack - soft };
  }

  function paceAlong(p, q, s) { return 3 * (1 - s) * (1 - s) * s * p + 3 * (1 - s) * s * s * q + s * s * s; }
  function paceStep(curve, y) {
    let lo = 0, hi = 1;
    for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (paceAlong(curve[1], curve[3], mid) < y) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  function paceTime(curve, y) {
    if (!curve) return y;
    return paceAlong(curve[0], curve[2], paceStep(curve, y));
  }

  function paceUpTo(curve, y) {
    if (!curve) return 'linear';
    const s = paceStep(curve, y), X = paceAlong(curve[0], curve[2], s) || 1, Y = paceAlong(curve[1], curve[3], s) || 1;
    const cut = function (p, q) { return [s * p, 2 * s * (1 - s) * p + s * s * q]; };
    const xs = cut(curve[0], curve[2]), ys = cut(curve[1], curve[3]), in01 = function (v) { return Math.max(0, Math.min(1, v)); };
    return 'cubic-bezier(' + [in01(xs[0] / X), ys[0] / Y, in01(xs[1] / X), ys[1] / Y].map(function (v) { return +v.toFixed(4); }).join(', ') + ')';
  }

  function outParts(o, g, t) {
    if (o.reveal === undefined) return null;
    const share = (g.xc - g.x0) / g.far;

    return { share: share, on: paceTime(o.curve, share) * o.ms * t, hold: Math.max(48, o.hold * t), off: o.reveal * t };
  }

  function passRun(o) {
    o = o || {};
    const g = passGeo(), t = tNow(), D = (o.ms || PASS.ms) * t, wait = o.wait || 0;
    const band = pass.firstChild;
    band.style.width = Math.ceil(g.B) + 'px';
    band.style.setProperty('--p-pass-soft', Math.round(g.soft) + 'px');
    if (passAnim) passAnim.cancel();
    pass.classList.add('p-on');
    const put = function (x) { return 'translateX(' + x.toFixed(1) + 'px) skewX(-' + PASS.slant + 'deg)'; };
    const parts = outParts(o, g, t);
    let frames, total, covered, mid, easing = 'linear';
    if (passUnder) {
      const hold = parts ? Math.max(260, parts.hold) : 260, off = parts ? parts.off : Math.max(1, D * (g.x1 - g.xr) / g.far);
      total = hold + off; covered = 0; mid = hold - (parts ? parts.hold / 2 : hold / 2);
      frames = [{ transform: put(g.xc), offset: 0, easing: 'linear' }, { transform: put(g.xr), offset: hold / total, easing: 'linear' }, { transform: put(g.x1), offset: 1 }];
      const a = band.animate(frames, { duration: total, fill: 'both' });
      passAnim = a;
      a.onfinish = function () { if (passAnim === a) { pass.classList.remove('p-on'); a.cancel(); passAnim = null; } };
      return { covered: 0, mid: mid, end: total };
    }
    if (parts) {
      total = parts.on + parts.hold + parts.off; covered = parts.on; mid = parts.on + parts.hold / 2;
      frames = [{ transform: put(g.x0), offset: 0, easing: paceUpTo(o.curve, parts.share) },
                { transform: put(g.xc), offset: parts.on / total, easing: 'linear' },
                { transform: put(g.xr), offset: (parts.on + parts.hold) / total, easing: 'linear' },
                { transform: put(g.x1), offset: 1 }];
    } else {
      const at = function (x) { return paceTime(o.curve, (x - g.x0) / g.far) * D; };
      total = D; covered = at(g.xc); mid = at((g.xc + g.xr) / 2);
      frames = [{ transform: put(g.x0) }, { transform: put(g.x1) }];
      if (o.curve) easing = 'cubic-bezier(' + o.curve.join(', ') + ')';
    }
    const a = band.animate(frames, { duration: total, delay: wait, easing: easing, fill: 'both' });
    passAnim = a;
    a.onfinish = function () { if (passAnim === a) { pass.classList.remove('p-on'); a.cancel(); passAnim = null; } };
    return { covered: wait + covered, mid: wait + mid, end: wait + total };
  }

  function enterWait() {
    if (!menuWanted() || calm.matches) return 0;
    return (prefs.cfg.enter === 'wipe' && passWanted() ? PASS.ms : 560) * tNow() + prefs.cfg.beat * 100;
  }
  function enterStart() {
    passClear();
    blowClear();
    cfgPanel.classList.remove('p-gone');
    cfgPanel.style.setProperty('--p-eli-wait', Math.round(enterWait()) + 'ms');
    const k = Math.max(0, Math.min(100, prefs.cfg.rise)) / 100;
    cfgPanel.style.setProperty('--p-leap-y', (52 * k).toFixed(1) + 'vh');
    cfgPanel.style.setProperty('--p-leap-r', (-18 * k).toFixed(1) + 'deg');
    cfgPanel.style.setProperty('--p-leap-over', (-1.2 - 2.8 * k).toFixed(1) + 'vh');
    wayOut();
    if (prefs.cfg.enter === 'wipe' && passWanted()) {
      cfgPanel.classList.add('p-veil', 'p-inplace', 'p-settled');
      const p = passRun();
      passLater(function () { cfgPanel.classList.remove('p-veil'); }, p.mid);

    } else cfgPanel.classList.remove('p-veil', 'p-inplace');
  }

  function slideCheck() {
    if (!cfgPanel) return;
    cfgPanel.classList.remove('p-noslide');
    if (prefs.cfg.narrow === 'shrink' || !menuWanted() || !cfgPanel.classList.contains('open')) return;
    const still = cfgPanel.querySelector(':scope > .p-pose');
    if (!still || !cfgPanel.classList.contains('p-pose-on')) return;
    const W = window.innerWidth;
    const far = Math.max(vw(16), Math.min(vw(34.3), W - 720)) - Math.max(vw(16), Math.min(vw(34.3), W - 1040));
    if (far <= 0) return;
    const cs = getComputedStyle(still), w = parseFloat(cs.width) || 0;
    const left = (parseFloat(cs.left) || 0) + (parseFloat(getComputedStyle(cfgPanel).getPropertyValue('--p-pan')) || 0);
    if (w + left - far < w * .5) cfgPanel.classList.add('p-noslide');
  }

  const OUTS = {
    pull:  { lead: 20,  ms: PASS.ms, curve: [.32, 0, .67, .67], board: 70, leap: 170 },
    cover: { lead: 40,  ms: PASS.ms, curve: null },
    loose: { lead: 130, ms: PASS.ms, curve: null },
  };

  function knobNum(key, lo, hi) { const v = Number(prefs.cfg[key]); return Math.max(lo, Math.min(hi, isFinite(v) ? v : CFG_DEFAULTS[key])); }
  function outNow() {
    const o = OUTS[prefs.cfg.out] || OUTS.pull;
    if (o !== OUTS.pull) return o;
    const a = Math.round(knobNum('outEase', 0, 100) * .64) / 100;
    return { lead: knobNum('outBlack', 0, 2000), ms: knobNum('outCross', 60, 5000), curve: [a, 0, .67, .67],
             board: knobNum('outBoard', 0, 2000), leap: knobNum('outLeap', 20, 5000),
             hold: knobNum('outHold', 0, 2000), reveal: knobNum('outReveal', 40, 5000) };
  }
  function outMs() {
    const o = outNow(), t = tNow(), parts = outParts(o, passGeo(), t);
    return o.lead * t + (parts ? parts.on + parts.hold + parts.off : o.ms * t);
  }

  function wayOut() {
    if (!cfgPanel) return;
    const on = passWanted(), st = cfgPanel.style, o = outNow();
    cfgPanel.classList.toggle('p-way', on);
    ['--p-out-ms', '--p-out-dx', '--p-out-d', '--p-out-lead', '--p-out-ease', '--p-out-leap'].forEach(function (v) { st.removeProperty(v); });
    if (!on) return;
    const t = tNow(), D = o.ms * t;
    st.setProperty('--p-out-ms', Math.round(outMs()) + 'ms');
    if (o.board !== undefined) {
      st.setProperty('--p-out-dx', Math.round(passGeo().far) + 'px');
      st.setProperty('--p-out-d', Math.round(D) + 'ms');
      st.setProperty('--p-out-lead', Math.round(o.board * t) + 'ms');
      st.setProperty('--p-out-ease', 'cubic-bezier(' + o.curve.join(', ') + ')');
      st.setProperty('--p-out-leap', Math.round(o.leap * t) + 'ms');
    }
  }

  const LEAP_OFF = [.4, 0, .9, .7];
  const canAdd = (function () { try { return typeof KeyframeEffect === 'function' && 'composite' in KeyframeEffect.prototype && typeof DOMMatrix === 'function'; } catch (_) { return false; } })();
  let blown = [], rears = [];
  function flourishOn() { return prefs.cfg.flourish === 'on' && prefs.cfg.out === 'pull' && canAdd; }
  function blowClear() {
    blown.forEach(function (a) { try { a.cancel(); } catch (_) {} }); blown = [];
    rears.forEach(function (r) { r.remove(); }); rears = [];
  }
  function share(key) { return Math.max(0, Number(prefs.cfg[key]) || 0) / 100; }

  function blowCards(o, until) {
    blowClear();
    if (!flourishOn() || calm.matches || !menu.deck || !menu.deck.length) return;
    const her = cfgPanel.querySelector(':scope > .p-pose-live') && cfgPanel.classList.contains('p-live-on') ? cfgPanel.querySelector(':scope > .p-pose-live') : cfgPanel.querySelector(':scope > .p-pose');
    if (!her) return;
    const W = window.innerWidth, H = window.innerHeight, t = tNow(), pace = t / 2.5, hr = her.getBoundingClientRect();
    const front = hr.left + hr.width * .8, mid = hr.top + hr.height * .5, far = W * 1.3, L = o.leap * t;
    const blow = share('blowFar'), turn = share('blowTurn'), fall = share('blowFall');
    const any = function (i, k) { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    const seen = function (m, x, y) { const q = m.transformPoint(new DOMPoint(x, y, 0, 1)); return [q.x / q.w, q.y / q.w]; };
    menu.deck.forEach(function (card, i) {
      const r = card.getBoundingClientRect();
      if (r.width < 4 || r.right < 0 || r.left > W || r.bottom < 0 || r.top > H) return;
      const w = card.offsetWidth, h = card.offsetHeight, cx = w / 2, cy = h / 2;
      let M;
      try { M = new DOMMatrix(getComputedStyle(card).transform); } catch (_) { return; }

      const c0 = seen(M, cx, cy), c1 = seen(M, cx + 1, cy), c2 = seen(M, cx, cy + 1);
      const ja = c1[0] - c0[0], jb = c1[1] - c0[1], jc = c2[0] - c0[0], jd = c2[1] - c0[1], det = ja * jd - jb * jc;
      if (!isFinite(det) || Math.abs(det) < 1e-4) return;
      const own = function (x, y) { return [(jd * x - jc * y) / det, (ja * y - jb * x) / det]; };
      const at = L * paceTime(LEAP_OFF, Math.max(0, Math.min(1, (r.left + r.width * .2 - front) / far)));
      const side = r.top + r.height / 2 < mid ? -1 : 1;

      const vx = W * blow * (.42 + .4 * any(i, 1)), vy = side * H * blow * (.25 + .45 * any(i, 2)), g = H * 1.2 * fall;
      const near = 110 * blow * (.4 + any(i, 3));
      const spin = side * turn * (70 + 150 * any(i, 4)), tumble = (any(i, 8) < .5 ? -1 : 1) * turn * (260 + 300 * any(i, 5));
      const overX = any(i, 7) > .62, rock = turn * (12 + 18 * any(i, 6)), often = 2 + 1.6 * any(i, 9), from = 6.283 * any(i, 10);
      const state = function (sec) {
        const going = sec - .05 * (1 - Math.exp(-sec / .05));
        const flut = rock * Math.sin(6.283 * often * sec + from) * Math.min(1, sec / .15);
        const x = vx * .45 * (1 - Math.exp(-sec / .45)), y = vy * .45 * (1 - Math.exp(-sec / .45)) + .5 * g * sec * sec;
        const v = own(x, y), over = tumble * going;
        return [v[0], v[1], near * (1 - Math.exp(-sec / .3)), spin * going, overX ? flut : over, overX ? over : flut];
      };
      const D = Math.max(300, until + 150 - at), n = Math.max(8, Math.min(60, Math.round(D / pace / 33)));
      const states = [];
      for (let k = 0; k <= n; k++) states.push(state(D * k / n / 1000 / pace));
      const put = function (f, turned) {
        return 'translate(' + cx + 'px, ' + cy + 'px) translate3d(' + f[0].toFixed(1) + 'px, ' + f[1].toFixed(1) + 'px, ' + f[2].toFixed(1) + 'px) rotateZ(' + (turned ? f[3] : 0).toFixed(2) + 'deg) rotateY(' + (turned ? f[4] : 0).toFixed(2) + 'deg) rotateX(' + (turned ? f[5] : 0).toFixed(2) + 'deg) translate(' + -cx + 'px, ' + -cy + 'px)';
      };
      const frames = states.map(function (f, k) { return { transform: put(f, true), offset: k / n }; });

      const faces = function (f) {
        const m = M.translate(cx, cy).translate(f[0], f[1], f[2]).rotateAxisAngle(0, 0, 1, f[3]).rotateAxisAngle(0, 1, 0, f[4]).rotateAxisAngle(1, 0, 0, f[5]).translate(-cx, -cy);
        const a = seen(m, 0, 0), b = seen(m, w, 0), c = seen(m, 0, h);
        return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) >= 0;
      };
      const frontWay = faces(states[0]), shows = [{ opacity: 0, offset: 0, easing: 'step-end' }];
      let away = false;
      for (let k = 0; k < n; k++) {
        for (let j = 1; j <= 8; j++) {
          const mix = states[k].map(function (v, q) { return v + (states[k + 1][q] - v) * j / 8; });
          const now = faces(mix) !== frontWay, when = (k + j / 8) / n;
          if (now !== away && when < 1) { away = now; shows.push({ opacity: away ? 1 : 0, offset: when, easing: 'step-end' }); }
        }
      }
      shows.push({ opacity: away ? 1 : 0, offset: 1 });
      const how = { duration: D, delay: at, fill: 'both' }, added = { duration: D, delay: at, fill: 'both', composite: 'add' };
      const m = deckMem.get(card) || {};
      try {
        blown.push(card.animate(frames, added));
        if (m.dim && m.dim.isConnected) blown.push(m.dim.animate(frames, added));
        if (m.shade && m.shade.isConnected) {
          blown.push(m.shade.animate(states.map(function (f, k) { return { transform: put(f, false), offset: k / n }; }), added));
          blown.push(m.shade.animate([{ opacity: getComputedStyle(m.shade).opacity }, { opacity: 0, offset: Math.min(1, 220 * pace / D) }, { opacity: 0 }], how));
        }
        const rear = document.createElement('i');
        rear.className = 'p-dk-rear';
        rear.setAttribute('aria-hidden', 'true');
        card.insertBefore(rear, card.querySelector(':scope > .p-dk-wash'));
        rears.push(rear);
        blown.push(rear.animate(shows, how));
      } catch (_) {}
    });
  }

  function exitStart() {
    passClear();
    cfgPanel.classList.remove('p-veil');
    if (!cfgPanel.classList.contains('p-way')) { cfgPanel.classList.remove('p-gone', 'p-inplace'); return 0; }
    const o = outNow();

    const p = passRun({ wait: o.lead * tNow(), curve: o.curve, ms: o.ms, hold: o.hold, reveal: o.reveal });
    blowCards(o, p.mid);
    passLater(function () { cfgPanel.classList.add('p-gone'); }, p.mid);

    passLater(function () { blowClear(); if (!cfgPanel.classList.contains('open')) cfgPanel.classList.remove('p-settled', 'p-inplace'); }, p.end + 80);
    return p.end;
  }

  function rng(seed) {
    return function () {
      seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function mixTo(c, other, k) { return 'rgb(' + c.map(function (v, i) { return Math.round(v * k + other[i] * (1 - k)); }).join(',') + ')'; }

  function skyline(w, h, seed, fill, win) {
    const r = rng(seed), parts = [];
    let x = 0;
    while (x < w) {
      const bw = Math.min(40 + Math.floor(r() * 71), w - x), bh = Math.floor(h * (.25 + r() * .65));
      parts.push("<rect x='" + x + "' y='" + (h - bh) + "' width='" + bw + "' height='" + bh + "' fill='" + fill + "'/>");
      for (let wy = h - bh + 12; wy < h - 10; wy += 22) {
        for (let wx = x + 8; wx < x + bw - 10; wx += 16) {
          if (r() < .45) parts.push("<rect x='" + wx + "' y='" + wy + "' width='7' height='10' fill='" + win + "'/>");
        }
      }
      x += bw;
    }
    const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='" + w + "' height='" + h + "' viewBox='0 0 " + w + ' ' + h +
                "' preserveAspectRatio='none' shape-rendering='crispEdges'>" + parts.join('') + '</svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }
  let cityKey = '', cityT = 0, settleT = 0;
  function cityPaint() {
    const c = colourOf(cfgPanel), key = c.join(',');
    if (key === cityKey) return;
    cityKey = key;
    const dark = [4, 5, 12];
    cfgPanel.style.setProperty('--p-city-far', skyline(900, 420, 3, mixTo(c, dark, .3), mixTo(c, [255, 255, 255], .8)));
    cfgPanel.style.setProperty('--p-city-near', skyline(1100, 560, 7, mixTo(c, dark, .12), '#ffd34d'));
  }
  function citySize() {
    const fh = Math.round(vh(36)), nh = Math.round(vh(48)), st = cfgPanel.style;
    st.setProperty('--p-city-fh', fh + 'px'); st.setProperty('--p-city-fw', Math.round(fh * 900 / 420) + 'px');
    st.setProperty('--p-city-nh', nh + 'px'); st.setProperty('--p-city-nw', Math.round(nh * 1100 / 560) + 'px');
  }

  function stars(n) {
    const r = rng(11);
    let out = '';
    for (let i = 0; i < n; i++) {
      const big = r() < .2, size = big ? 7 + Math.round(r() * 6) : 2 + Math.round(r() * 1.4);
      out += '<b' + (big ? ' class="p-star-4"' : '') + ' style="--x:' + (r() * 100).toFixed(1) + '%;--y:' + (1.5 + 56 * Math.pow(r(), 1.6)).toFixed(1) + '%;--s:' + size + 'px"></b>';
    }
    return out;
  }
  function sceneOpened() {
    if (!menuWanted()) return;
    if (!cfgPanel.querySelector(':scope > .p-ground')) {
      const g = document.createElement('div');
      g.className = 'p-ground';
      g.setAttribute('aria-hidden', 'true');
      cfgPanel.prepend(g);
    }
    clearTimeout(cityT);
    cfgPanel.classList.add('p-city-run');

    clearTimeout(settleT);
    if (!cfgPanel.classList.contains('p-settled')) settleT = later(function () { if (cfgPanel.classList.contains('open') && menuWanted()) cfgPanel.classList.add('p-settled'); }, 700 * (parseFloat(getComputedStyle(cfgPanel).getPropertyValue('--p-t')) || 1) + 150);
    if (!sceneClock && !calm.matches) { sceneClock = setInterval(sceneTick, 33); timers.push(sceneClock); }
    if (!sceneWanted(cfgPanel)) { seatBeams(); return; }
    if (!cfgPanel.querySelector(':scope > .p-city')) {
      const c = document.createElement('div');
      c.className = 'p-city';
      c.setAttribute('aria-hidden', 'true');
      c.innerHTML = '<div class="p-stars">' + stars(46) + '</div><i class="p-city-far"></i><i class="p-city-near"></i>';
      cfgPanel.prepend(c);
    }
    cityPaint();
    citySize();
    seatBeams();
  }
  function sceneClosed(out) {
    clearTimeout(settleT);
    if (!out) cfgPanel.classList.remove('p-settled');
    cityT = later(function () {
      if (cfgPanel.classList.contains('open')) return;
      cfgPanel.classList.remove('p-city-run');
      clearInterval(sceneClock); sceneClock = 0;
    }, Math.max(900, out + 100));
  }

  function seatBeams() {
    let b = cfgPanel.querySelector('.p-beams');
    if (!b) {
      b = document.createElement('div');
      b.className = 'p-beams';
      b.setAttribute('aria-hidden', 'true');
      b.innerHTML = '<em></em><em></em><em></em><em></em>';
    }
    const city = cfgPanel.querySelector(':scope > .p-city'), ground = cfgPanel.querySelector(':scope > .p-ground');
    const inCity = !!city && sceneWanted(cfgPanel) && prefs.cfg.side === 'night';
    if (inCity) { if (b.parentNode !== city) city.querySelector('.p-stars').after(b); }
    else if (ground && b.parentNode !== ground) ground.appendChild(b);
  }

  let sceneClock = 0, sceneTicks = 0, starEls = null;
  function sceneTick() {
    if (!alive || document.hidden || !cfgPanel.classList.contains('p-city-run')) return;
    sceneTicks++;
    if (prefs.cfg.beams === 'on') {
      const t = performance.now() / 1000, em = cfgPanel.querySelectorAll('.p-beams > em');
      if (em.length === 4) {
        const a = -3 + 19 * Math.sin(2 * Math.PI * t / 26), b = 4 + 16 * Math.sin(2 * Math.PI * t / 34 + 1.3);
        em[0].style.transform = 'rotate(' + (a - 2.3).toFixed(2) + 'deg)'; em[1].style.transform = 'rotate(' + (a + 2.3).toFixed(2) + 'deg)';
        em[2].style.transform = 'rotate(' + (b - 2.3).toFixed(2) + 'deg)'; em[3].style.transform = 'rotate(' + (b + 2.3).toFixed(2) + 'deg)';
      }
    }
    if (sceneTicks % 3 || !sceneWanted(cfgPanel)) return;
    if (!starEls || !starEls.length || !starEls[0].isConnected) starEls = cfgPanel.querySelectorAll(':scope > .p-city > .p-stars > b');
    for (let n = Math.random() < .35 ? 2 : 1; n > 0 && starEls.length; n--) {
      starEls[Math.random() * starEls.length | 0].dataset.l = String(1 + (Math.random() * 3 | 0));
    }
  }
  function sceneKnobs() {
    root.dataset.pScene = prefs.cfg.scene === 'city' ? 'city' : 'off';
    root.dataset.pSide = prefs.cfg.side === 'blue' ? 'blue' : 'night';
    root.dataset.pBeams = prefs.cfg.beams === 'on' ? 'on' : 'off';
    root.dataset.pTexture = prefs.cfg.texture || 'none';
    root.dataset.pNarrow = prefs.cfg.narrow === 'shrink' ? 'shrink' : 'slide';
    root.dataset.pOut = OUTS[prefs.cfg.out] ? prefs.cfg.out : 'pull';
    root.dataset.pFlourish = flourishOn() ? 'on' : 'off';
    root.style.setProperty('--p-wipe-edge', String(Math.max(0, Math.min(80, Number(prefs.cfg.edge) || 0)) / 100));
    if (!cfgPanel) return;
    const k = calm.matches ? 0 : prefs.cfg.speed / 100;
    cfgPanel.style.setProperty('--p-city-k', String(Math.max(.02, k)));
    cfgPanel.classList.toggle('p-city-still', k <= 0);
    if (prefs.cfg.scene === 'city' && !calm.matches && menuWanted()) windStart();
    if (cfgPanel.classList.contains('open')) { wayOut(); slideCheck(); }
    if (!cfgPanel.classList.contains('open')) return;
    const still = cfgPanel.querySelector(':scope > .p-pose');
    if (menuWanted()) sceneOpened();
    if (sceneWanted(cfgPanel)) {
      const nm = 'blue';
      if (still && cfgPanel.classList.contains('p-pose-on') && poseSrc[nm] && (!live.on || cfgPanel.dataset.pPose !== nm)) {
        try { paintPose(still, nm, inkOf(cfgPanel)); cfgPanel.dataset.pPose = nm; eyesMake(CFG_EYES, nm === 'blue' ? still : null); sceneIn(cfgPanel, still, nm); } catch (_) {}
      }
    } else {
      liveOff();
      glowOff();
    }
  }

  function castScene(panel) { return !!castPanel && panel === castPanel && towerOn(); }

  function modsScene(panel) { return !!modsPanel && panel === modsPanel && modsWanted(); }

  function windOn(knob) { return Math.max(0, Math.min(WIND_MAX, +prefs.mods[knob] || 0)); }
  function windKnob() { return live.panel && live.panel === modsPanel ? Math.max(windOn('windHair'), windOn('windCape'), windOn('windHem')) : live.panel && live.panel === schedPanel ? Math.max(0, +prefs.sched.wind || 0) : live.panel && live.panel === aboutPanel ? Math.max(0, +prefs.about.wind || 0) : prefs.cfg.wind; }
  function windEach(soft) {
    if (!(live.panel && live.panel === modsPanel) || !soft) return null;
    const top = windKnob();
    return soft.map(function (part) { return top > 0 ? (part.knob ? windOn(part.knob) : top) / top : 0; });
  }
  function windSig() {
    if (!(live.panel && live.panel === modsPanel)) return String(windKnob());
    const each = windEach(SOFT[live.name]);
    return windKnob() + (each ? '|' + each.map(function (v) { return v.toFixed(3); }).join(',') : '');
  }
  function glowKnob() { return glow.panel && glow.panel === schedPanel ? Math.max(0, +prefs.sched.glow || 0) : glow.panel && glow.panel === aboutPanel ? Math.max(0, +prefs.about.glow || 0) : prefs.cfg.glow; }
  function sceneIn(panel, still, name) {
    if (panel !== cfgPanel && panel !== castPanel && panel !== modsPanel && panel !== schedPanel && panel !== aboutPanel) return;

    if (!(panel === cfgPanel ? sceneWanted(panel) : panel === castPanel ? castScene(panel) && !!CLIMBS[name] : panel === modsPanel ? modsScene(panel) && name === 'lean' : panel === schedPanel ? schedWanted() && name === 'perch' : aboutWanted() && name === 'wide') || !poseSrc[name]) { if (panel === cfgPanel || live.panel === panel) { liveOff(); glowOff(); } return; }
    clearTimeout(live.offT);
    live.panel = panel; live.still = still; live.name = name;
    live.T = 0; live.last = 0;
    if (!live.ro && window.ResizeObserver) {
      const resized = function () {
        if (!live.still || sizeOf(live.still) === live.size) return;
        if (live.on) livePrepare(); else live.size = sizeOf(live.still);
        if (rope.via && live.panel === castPanel) ropeIn(live.panel, live.still, live.name, rope.via);
        if (glow.on) { glowPrepare(live.panel, live.still, live.name); glowDraw(live.T); }
      };
      live.ro = new ResizeObserver(function () {
        if (live.panel === cfgPanel) { resized(); return; }
        clearTimeout(live.sizeT);
        live.sizeT = setTimeout(function () { if (alive) resized(); }, 260);
      });
      observers.push(live.ro);
    }
    if (live.ro) { live.ro.disconnect(); live.ro.observe(still); }
    if (glowPrepare(panel, still, name)) glowDraw(0); else glowOff();
    if (calm.matches || !SOFT[name]) { liveOff(); live.panel = panel; live.still = still; live.name = name; if (live.ro) live.ro.observe(still); ropeIn(panel, still, name, 'still'); return; }
    windStart();
    const viaWorker = wind.ready && !wind.failed;
    if (!live.canvas || live.viaWorker !== viaWorker) {
      if (live.canvas) live.canvas.remove();
      live.canvas = document.createElement('canvas');
      live.canvas.className = 'p-pose p-pose-live';
      live.ease = undefined;
      live.canvas.setAttribute('aria-hidden', 'true');
      live.viaWorker = viaWorker;
      if (viaWorker) {
        try { const off = live.canvas.transferControlToOffscreen(); wind.worker.postMessage({ t: 'canvas', canvas: off }, [off]); }
        catch (_) { wind.failed = true; live.canvas = null; sceneIn(panel, still, name); return; }
      } else {
        if (!wind.engine) wind.engine = windEngine(windSaid);
        wind.engine.handle({ t: 'canvas', canvas: live.canvas });
      }
    }
    if (live.canvas.previousElementSibling !== still) still.after(live.canvas);
    panel.classList.add('p-live-on');
    if (!livePrepare()) { liveOff(); return; }
    ropeIn(panel, still, name, viaWorker ? 'worker' : 'page');
    if (glow.on && glow.canvas.previousElementSibling !== live.canvas) live.canvas.after(glow.canvas);
    live.th = softOf(name, panel).map(function () { return 0; });
    live.frozen = false; live.busy = false; live.pushAt = 0; live.glowAt = 0;
    live.busyUntil = performance.now() + 3500 + (panel === cfgPanel ? enterWait() : 0);
    windEase(1);
    windSend({ t: 'start' });
    if (!live.on) { live.on = true; live.raf = requestAnimationFrame(liveFrame); }
    if (panel === castPanel) castRocks();
  }
  function sceneOut(panel) {
    if (panel !== live.panel) return;
    if (live.on) windSend({ t: 'rest' });
    const ms = panel === castPanel && panel.classList.contains('p-cast-way') ? castOutMs() + 150 : panel === modsPanel && panel.classList.contains('p-mods-way') ? modsOutMs() + 150 : panel.classList.contains('p-way') ? outMs() + 150 : panel.classList.contains('p-shade') ? shadeOutMs() + 400 : 900;
    live.busyUntil = performance.now() + ms;
    live.offT = later(function () { if (!panel.classList.contains('open') && live.panel === panel) { liveOff(); glowOff(); } }, ms);
  }

  function sceneNudge(ms) { if (live.on && live.panel === castPanel) live.busyUntil = Math.max(live.busyUntil, performance.now() + ms); }

  const GLOW = { amt: 0.4, size: 11, lit: 0.2, pulse: 1, period: 6, flash: 3 };
  const glow = { on: false, canvas: null, ctx: null, img: null, d32: null, I: null, col: 0, F: -1, hit: 0 };
  const glowSrc = {};
  function lightOf(name) {
    if (name in glowSrc) return glowSrc[name];
    if (POSE_GLOWS[name]) return (glowSrc[name] = null);
    const src = poseSrc[name], d = src.data, W = src.w, H = src.h;
    const eyes = EYE_GLOWS[name] ? poseSrc[name + '-eyes'] : null;
    if (EYE_GLOWS[name] && !(eyes && eyes.data && eyes.w === W && eyes.h >= H && eyes.h % H === 0)) return null;
    const lit = eyes ? function (i) { return eyes.data[4 * i + 3] / 255; }
      : function (i) {
      const r = d[4 * i], g = d[4 * i + 1], b = d[4 * i + 2];
      return Math.min(1, Math.max(0, (g / Math.max(b, 1) - .7) / .08)) * Math.min(1, Math.max(r, g, b) / 255 / .5) * d[4 * i + 3] / 255;
    };

    const CELL = 32, cw = Math.ceil(W / CELL), ch = Math.ceil(H / CELL), count = new Uint16Array(cw * ch), found = [];
    for (let i = 0; i < W * H; i++) {
      if (lit(i) <= .3) continue;
      const x = i % W, y = (i - x) / W;
      found.push(x, y);
      count[(y / CELL | 0) * cw + (x / CELL | 0)]++;
    }
    let most = 0;
    for (let k = 0; k < count.length; k++) if (count[k] > most) most = count[k];
    const need = Math.max(8, most * .15), near = function (cx, cy) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const qx = cx + dx, qy = cy + dy; if (qx >= 0 && qy >= 0 && qx < cw && qy < ch && count[qy * cw + qx] >= need) return true; }
      return false;
    };
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let k = 0; k < found.length; k += 2) {
      const x = found[k], y = found[k + 1];
      if (!near(x / CELL | 0, y / CELL | 0)) continue;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < 0) return (glowSrc[name] = null);
    const pad = Math.ceil(GLOW.size * 3) + 4;
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, L = new Float32Array(w * h), halo = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) L[y * w + x] = halo[y * w + x] = lit((y0 + y) * W + x0 + x);
    soften(halo, w, h, GLOW.size);
    for (let i = 0; i < w * h; i++) halo[i] = 1 - (1 - halo[i]) * (1 - halo[i]);
    return (glowSrc[name] = { x0: x0, y0: y0, w: w, h: h, halo: halo, lit: L });
  }

  function glowPrepare(panel, still, name) {
    const src = poseSrc[name], G = src && lightOf(name);
    const cs = getComputedStyle(still), bw = parseFloat(cs.width), bh = parseFloat(cs.height);
    if (!G || !(bw > 1) || !(bh > 1) || !still.width) return false;
    if (!glow.canvas) {
      glow.canvas = document.createElement('canvas');
      glow.canvas.className = 'p-pose p-pose-glow';
      glow.canvas.setAttribute('aria-hidden', 'true');
      glow.ctx = glow.canvas.getContext('2d', { willReadFrequently: true });
    }
    const c = glow.canvas, kx = bw / src.w, ky = bh / src.h, dpr = Math.min(2, window.devicePixelRatio || 1);
    const gx = G.x0 * kx, gy = G.y0 * ky, gw = G.w * kx, gh = G.h * ky;
    const W = Math.max(2, Math.round(gw * dpr)), H = Math.max(2, Math.round(gh * dpr));

    const shift = (cs.translate && cs.translate !== 'none' ? cs.translate : '0px 0px').split(' ').map(function (v, i) { return /%$/.test(v) ? parseFloat(v) / 100 * (i ? bh : bw) : parseFloat(v) || 0; });
    const org = cs.transformOrigin.split(' ').map(parseFloat);
    const st = c.style;
    if (panel === castPanel) {

      ['left', 'top', 'right', 'bottom', 'width', 'height', 'max-width', 'max-height', 'translate', 'transform-origin'].forEach(function (n) { st.removeProperty(n); });
      st.setProperty('--p-gx', (G.x0 / src.w).toFixed(5)); st.setProperty('--p-gy', (G.y0 / src.w).toFixed(5));
      st.setProperty('--p-gw', (G.w / src.w).toFixed(5)); st.setProperty('--p-gh', (G.h / src.w).toFixed(5));
    } else {
      ['--p-gx', '--p-gy', '--p-gw', '--p-gh'].forEach(function (n) { st.removeProperty(n); });
      const pan = parseFloat(getComputedStyle(panel).getPropertyValue('--p-pan')) || 0;
      st.left = 'calc(' + (parseFloat(cs.left) + pan + gx).toFixed(2) + 'px - var(--p-pan, 0px))'; st.top = (parseFloat(cs.top) + gy) + 'px'; st.right = 'auto'; st.bottom = 'auto';
      st.width = gw + 'px'; st.height = gh + 'px'; st.maxWidth = 'none'; st.maxHeight = 'none';
      st.translate = shift[0] + 'px ' + (shift[1] || 0) + 'px';
      st.transformOrigin = ((org[0] || 0) - gx) + 'px ' + ((org[1] || 0) - gy) + 'px';
    }
    c.width = W; c.height = H;

    const px = still.getContext('2d').getImageData(G.x0, G.y0, G.w, G.h).data;
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < G.w * G.h; i++) { const k = G.lit[i]; r += px[4 * i] * k; g += px[4 * i + 1] * k; b += px[4 * i + 2] * k; n += k; }
    const top = Math.max(r, g, b, 1) / 255;
    glow.col = Math.round(b / top) << 16 | Math.round(g / top) << 8 | Math.round(r / top);

    const I = new Float32Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const u = Math.min(G.w - 1.001, Math.max(0, (x + .5) / W * G.w - .5)), v = Math.min(G.h - 1.001, Math.max(0, (y + .5) / H * G.h - .5));
        const u0 = u | 0, v0 = v | 0, fu = u - u0, fv = v - v0, i = v0 * G.w + u0;
        const mix = function (A) { return (A[i] * (1 - fu) + A[i + 1] * fu) * (1 - fv) + (A[i + G.w] * (1 - fu) + A[i + G.w + 1] * fu) * fv; };
        I[y * W + x] = mix(G.halo) * GLOW.amt + mix(G.lit) * GLOW.lit;
      }
    }
    glow.I = I;
    glow.img = glow.ctx.createImageData(W, H);
    glow.d32 = new Uint32Array(glow.img.data.buffer);
    glow.F = -1;
    glow.hit = panel === castPanel ? (.08 + .66 * .5) * tNow()
             : panel === schedPanel || panel === aboutPanel ? .5 * tNow()
             : (enterWait() || 100 * tNow()) / 1000 + 0.56 * 0.62 * tNow();
    const after = live.canvas && live.canvas.parentNode === panel && panel.classList.contains('p-live-on') ? live.canvas : still;
    if (c.previousElementSibling !== after) after.after(c);
    if (glow.panel && glow.panel !== panel) glow.panel.classList.remove('p-glow-on');
    glow.panel = panel;
    panel.classList.add('p-glow-on');
    glow.on = true;
    return true;
  }

  function glowDraw(T) {
    if (!glow.on || !glow.I) return;
    let f = .75;
    if (!calm.matches) {
      const flare = T >= glow.hit ? GLOW.flash * Math.exp(-(T - glow.hit) / .28) : 0;

      const fade = Math.max(.05, prefs.cfg.glowFade / 10), hold = prefs.cfg.glowHold / 10, p = T % (prefs.cfg.glowRest / 10 + hold + 2 * fade);
      let lvl = p < fade ? p / fade : p < fade + hold ? 1 : p < 2 * fade + hold ? 1 - (p - fade - hold) / fade : 0;
      lvl = lvl * lvl * (3 - 2 * lvl);
      f = (1 - GLOW.pulse + GLOW.pulse * lvl) * (1 + flare);
    }
    const F = f * glowKnob() / 100;
    if (Math.abs(F - glow.F) < .004) return;
    glow.F = F;
    const I = glow.I, D = glow.d32, col = glow.col, k = F * 255;
    for (let i = 0; i < I.length; i++) { const a = I[i] * k; D[i] = (a > 255 ? 255 : a) << 24 | col; }
    glow.ctx.putImageData(glow.img, 0, 0);
  }
  function glowOff() {
    glow.on = false;
    if (cfgPanel) cfgPanel.classList.remove('p-glow-on');
    if (castPanel) castPanel.classList.remove('p-glow-on');
    if (modsPanel) modsPanel.classList.remove('p-glow-on');
    if (schedPanel) schedPanel.classList.remove('p-glow-on');
    if (aboutPanel) aboutPanel.classList.remove('p-glow-on');
    if (glow.canvas) { glow.canvas.width = 0; glow.canvas.height = 0; glow.canvas.style.removeProperty('opacity'); }
    glow.I = glow.img = glow.d32 = null;
  }

  const rope = { canvas: null, via: '', key: '', engine: null, his: null };
  function ropeOff() {
    if (castPanel) castPanel.classList.remove('p-rope-on');
    if (rope.canvas && rope.key && rope.via !== 'still') windSend({ t: 'rope' });
    rope.key = '';
  }
  function ropeIn(panel, still, name, via) {
    const end = ROPE_END[name], src = poseSrc[name];
    if (panel !== castPanel || !end || !src || !castScene(panel)) { ropeOff(); return; }
    const bw = parseFloat(getComputedStyle(still).width);
    if (!(bw > 1)) return;
    let fresh = false;
    if (!rope.canvas || rope.via !== via) {
      if (rope.canvas) rope.canvas.remove();
      rope.canvas = document.createElement('canvas');
      rope.canvas.className = 'p-pose p-pose-rope';
      rope.canvas.setAttribute('aria-hidden', 'true');
      rope.via = via; rope.key = ''; fresh = true;
    }
    if (rope.canvas.parentNode !== panel) panel.appendChild(rope.canvas);
    const st = panel.style, set = function (n, v) { if (st.getPropertyValue(n) !== v) st.setProperty(n, v); };
    set('--p-rx', (end.box[0] / src.w).toFixed(5)); set('--p-ry', ((end.box[1] + (src.up || 0)) / src.w).toFixed(5));
    set('--p-rw', (end.box[2] / src.w).toFixed(5)); set('--p-rh', (end.box[3] / src.w).toFixed(5));
    panel.classList.add('p-rope-on');
    const dpr = Math.min(2, window.devicePixelRatio || 1), k = bw / src.w * dpr;
    const W = Math.max(2, Math.round(end.box[2] * k)), H = Math.max(2, Math.round(end.box[3] * k)), colour = colourOf(panel);
    const key = [name, W, H, colour.join(','), via].join('|');
    if (key === rope.key && !fresh) return;
    rope.key = key;

    const q = end.path, pts = [], his = [], held = end.fade ? end.fade[1] : end.hold !== undefined ? end.hold : 176;
    let far = 0, last = null;
    for (let i = 0; i < q.length - 1; i++) {
      const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)];
      const steps = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 14));
      for (let n = i ? 1 : 0; n <= steps; n++) {
        const t = n / steps, t2 = t * t, t3 = t2 * t;
        const x = .5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3);
        const y = .5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3);
        if (last && y > held) far += Math.hypot(x - last[0], y - last[1]);
        last = [x, y];
        his.push(+x.toFixed(2), +y.toFixed(2));
        pts.push((x - end.box[0]) * k, (y - end.box[1]) * k, far);
      }
    }
    for (let i = 2; i < pts.length; i += 3) pts[i] /= far || 1;
    rope.his = his;
    const line = end.ink === 'hers' ? (still.pInk || POSE_KEY[name] || colour).slice(0, 3) : colour.join(',') === PAGE_BLUE.join(',') ? [86, 142, 216] : (function (v) { return [v >> 16, (v >> 8) & 255, v & 255]; })(rekeyer(colour)(86, 142, 216));

    const msg = { t: 'rope', W: W, H: H, pts: Float32Array.from(pts), line: 'rgba(' + line.join(',') + (end.ink === 'hers' ? ',1)' : ',.82)'), line0: 'rgba(' + line.join(',') + ',0)', fade: end.fade ? [(end.fade[0] - end.box[1]) * k, (end.fade[1] - end.box[1]) * k] : null, fill: '#000', w: end.w * k, edge: end.edge * k * .8,
                  len: end.len ? end.len * k : H, gain: .16, wave: 5, swing: .5, hz: WIND_HZ, windRad: FOLLOW.wind * RAD };
    try {
      if (via === 'still') {
        if (!rope.engine) rope.engine = windEngine(function () {});
        if (fresh) msg.canvas = rope.canvas;
        rope.engine.handle(msg);
      } else if (via === 'worker') {
        const hand = [];
        if (fresh) { msg.canvas = rope.canvas.transferControlToOffscreen(); hand.push(msg.canvas); }
        if (wind.worker) wind.worker.postMessage(msg, hand);
      } else {
        if (fresh) msg.canvas = rope.canvas;
        if (wind.engine) wind.engine.handle(msg);
      }
    } catch (_) { ropeOff(); }
  }
  function liveOff() {
    ropeOff();
    if (live.canvas && (live.on || live.W)) windSend({ t: 'off' });
    live.on = false;
    cancelAnimationFrame(live.raf);
    if (live.ro) live.ro.disconnect();
    if (live.panel) live.panel.classList.remove('p-live-on');
    live.W = live.H = 0; live.box = null; live.pixels = live.moving = live.calmN = live.both = 0; live.restAt = null;
  }
  function sizeOf(el) { const cs = getComputedStyle(el); return cs.width + ' ' + cs.height; }

  function softMask(part, W, H, sx, sy, sigma, left) {
    const pad = Math.ceil(sigma * 3) + 2;
    left = left || 0;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    part.poly.forEach(function (p) { x0 = Math.min(x0, p[0] * sx + left); x1 = Math.max(x1, p[0] * sx + left); y0 = Math.min(y0, p[1] * sy); y1 = Math.max(y1, p[1] * sy); });
    x0 = Math.max(0, Math.floor(x0) - pad); y0 = Math.max(0, Math.floor(y0) - pad);
    x1 = Math.min(W, Math.ceil(x1) + pad); y1 = Math.min(H, Math.ceil(y1) + pad);
    const w = x1 - x0, h = y1 - y0;
    if (w < 1 || h < 1) return { x0: 0, y0: 0, w: 0, h: 0, m: new Float32Array(0) };
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.fillStyle = '#fff';
    cx.beginPath();
    part.poly.forEach(function (p, i) { if (i) cx.lineTo(p[0] * sx + left - x0, p[1] * sy - y0); else cx.moveTo(p[0] * sx + left - x0, p[1] * sy - y0); });
    cx.closePath();
    cx.fill();
    const d = cx.getImageData(0, 0, w, h).data, m = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) m[i] = d[4 * i + 3] / 255;
    soften(m, w, h, sigma);
    return { x0: x0, y0: y0, w: w, h: h, m: m };
  }

  function soften(m, w, h, sigma) {
    const r = Math.max(1, Math.round((Math.sqrt(4 * sigma * sigma + 1) - 1) / 2)), k = 1 / (2 * r + 1);
    const t = new Float32Array(Math.max(w, h));
    for (let pass = 0; pass < 3; pass++) {
      for (let y = 0; y < h; y++) {
        const o = y * w;
        let sum = 0;
        for (let x = 0; x < w; x++) t[x] = m[o + x];
        for (let x = 0; x <= r && x < w; x++) sum += t[x];
        for (let x = 0; x < w; x++) {
          m[o + x] = sum * k;
          if (x + r + 1 < w) sum += t[x + r + 1];
          if (x - r >= 0) sum -= t[x - r];
        }
      }
      for (let x = 0; x < w; x++) {
        let sum = 0;
        for (let y = 0; y < h; y++) t[y] = m[y * w + x];
        for (let y = 0; y <= r && y < h; y++) sum += t[y];
        for (let y = 0; y < h; y++) {
          m[y * w + x] = sum * k;
          if (y + r + 1 < h) sum += t[y + r + 1];
          if (y - r >= 0) sum -= t[y - r];
        }
      }
    }
  }

  function flatness(B, W, H) {
    const d = new Uint8Array(W * H).fill(255);
    const differ = function (p, q) { return Math.abs(B[p] - B[q]) > 1 || Math.abs(B[p + 1] - B[q + 1]) > 1 || Math.abs(B[p + 2] - B[q + 2]) > 1 || Math.abs(B[p + 3] - B[q + 3]) > 1; };
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (x === 0 || y === 0 || x === W - 1 || y === H - 1) { d[i] = 0; continue; }
        if (differ(i * 4, i * 4 + 4)) { d[i] = 0; d[i + 1] = 0; }
        if (differ(i * 4, (i + W) * 4)) { d[i] = 0; d[i + W] = 0; }
      }
    }
    for (let y = 1; y < H; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = Math.min(d[i - 1], d[i - W - 1], d[i - W], d[i - W + 1]) + 1;
        if (v < d[i]) d[i] = v;
      }
    }
    for (let y = H - 2; y >= 0; y--) {
      for (let x = W - 2; x > 0; x--) {
        const i = y * W + x, v = Math.min(d[i + 1], d[i + W + 1], d[i + W], d[i + W - 1]) + 1;
        if (v < d[i]) d[i] = v;
      }
    }
    return d;
  }

  function bandsOf(idx, n, W) {
    const lo = {}, hi = {};
    for (let k = 0; k < n; k++) {
      const x = idx[k] % W, b = (idx[k] - x) / W >> 4;
      if (lo[b] === undefined || x < lo[b]) lo[b] = x;
      if (hi[b] === undefined || x > hi[b]) hi[b] = x;
    }
    return Object.keys(lo).map(function (b) { return [lo[b], b * 16, hi[b] - lo[b] + 1, 16]; });
  }

  function liveCape(still, capeSrc, name) {
    const stamp = name + ' ' + (still.pPaint || 0) + ' ' + capeSrc.at;
    if (live.capeOf && live.capeOf.stamp === stamp) return live.capeOf;
    try {
      const w = still.width, h = still.height, n = w * h * 4, d = capeSrc.data;
      if (capeSrc.w !== w || capeSrc.h !== 2 * h || !d) return null;
      const cape = new ImageData(new Uint8ClampedArray(d.subarray(0, n)), w, h), c = cape.data, under = d.subarray(n, 2 * n);
      const rest = still.getContext('2d').getImageData(0, 0, w, h), r = rest.data;
      const ink = still.pInk, keyed = POSE_KEY[name], f = ink && keyed && ink.join(',') !== keyed.join(',') ? rekeyer(ink, keyed) : null;
      const tint = function (px, i) { if (px[i + 3] === 0 || px[i] + px[i + 1] + px[i + 2] < 8) return; const v = f(px[i], px[i + 1], px[i + 2]); px[i] = v >> 16; px[i + 1] = (v >> 8) & 255; px[i + 2] = v & 255; };
      for (let i = 0; i < n; i += 4) {
        if (!c[i + 3]) continue;
        r[i] = under[i]; r[i + 1] = under[i + 1]; r[i + 2] = under[i + 2]; r[i + 3] = under[i + 3];
        if (f) { tint(c, i); tint(r, i); }
      }
      const make = function (img) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').putImageData(img, 0, 0); return cv; };
      return live.capeOf = { stamp: stamp, cape: make(cape), rest: make(rest) };
    } catch (_) { return null; }
  }

  function livePrepare() {
    const still = live.still, src = poseSrc[live.name], c = live.canvas;
    let soft = softOf(live.name, live.panel);
    const cs = getComputedStyle(still), bw = parseFloat(cs.width), bh = parseFloat(cs.height);
    if (!src || !soft || !c || !(bw > 1) || !(bh > 1)) return false;
    live.size = cs.width + ' ' + cs.height;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const top = live.panel === castPanel ? liveTopRows(live.name) : 0;
    const pad = live.panel === modsPanel || live.panel === schedPanel || live.panel === aboutPanel ? LIVE_EDGE[live.name] || null : null;
    const air = pad ? pad.t : 0, roomR = pad ? pad.r : 0;
    const cut = live.panel === castPanel ? (src.up || 0) - top : 0, rows = src.h - cut, rowsAll = rows + air, lh = bh * rowsAll / src.h;
    const room = live.panel === castPanel ? LIVE_ROOM[live.name] || 0 : pad ? pad.l : 0, roomCss = bw * room / src.w;
    const Wb = Math.max(2, Math.round(bw * dpr)), Wp = Math.round(roomCss * dpr), W = Wb + Wp + Math.round(bw * roomR / src.w * dpr), H = Math.max(2, Math.round(lh * dpr)), Hp = Math.round(H * air / rowsAll);
    if (live.panel === castPanel) {
      c.style.removeProperty('width'); c.style.removeProperty('height');
      live.panel.style.setProperty('--p-live-room', (room / src.w).toFixed(5));
      live.panel.style.setProperty('--p-live-top', (top / src.w).toFixed(5));
      live.panel.style.setProperty('--p-live-cut', (rows / src.h * 100).toFixed(4) + '%');
    }
    live.top = top;
    const down = top + air;
    if (down && soft) soft = soft.map(function (part) { return Object.assign({}, part, { hinge: [part.hinge[0], part.hinge[1] + down], poly: part.poly.map(function (q) { return [q[0], q[1] + down]; }) }); });
    if (pad) { c.style.width = (bw + bw * (room + roomR) / src.w) + 'px'; c.style.height = lh + 'px'; c.style.marginLeft = (live.panel === aboutPanel ? bw * (roomR - room) / src.w / 2 : -roomCss) + 'px'; c.style.maxWidth = 'none'; c.style.maxHeight = 'none'; }
    else {
      ['margin-left', 'max-width', 'max-height'].forEach(function (p) { c.style.removeProperty(p); });
      if (!(top && soft) && live.panel !== castPanel) { c.style.width = bw + 'px'; c.style.height = bh + 'px'; }
    }
    if (!live.scratch) live.scratch = document.createElement('canvas');
    const sc = live.scratch;
    sc.width = W; sc.height = H;
    const x = sc.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    const capeSrc = poseSrc[live.name + '-cape'];
    const two = capeSrc && !cut && soft.some(function (part) { return part.layer; }) ? liveCape(still, capeSrc, live.name) : null;
    x.drawImage(two ? two.rest : still, 0, cut, src.w, rows, Wp, Hp, Wb, H - Hp);
    live.restAt = [cut, src.w, rows, Wp, Hp, Wb, H - Hp, W, H];
    const o = x.getImageData(0, 0, W, H).data;
    const times = function (px) {
      const b = new Uint8Array(px.length);
      for (let i = 0; i < px.length; i += 4) { const a = px[i + 3]; b[i] = px[i] * a / 255 + .5; b[i + 1] = px[i + 1] * a / 255 + .5; b[i + 2] = px[i + 2] * a / 255 + .5; b[i + 3] = a; }
      return b;
    };
    let co = null, cbase = null, cflat = null;
    if (two) { x.clearRect(0, 0, W, H); x.drawImage(two.cape, 0, cut, src.w, rows, Wp, Hp, Wb, H - Hp); co = x.getImageData(0, 0, W, H).data; cbase = times(co); cflat = flatness(cbase, W, H); }
    live.layered = !!two;
    sc.width = 1; sc.height = 1;
    const base = times(o);
    const flat = flatness(base, W, H);
    const sx = Wb / src.w, sy = H / rowsAll, sigma = FOLLOW.feather * sx;
    const masks = soft.map(function (part) { return softMask(part, W, H, sx, sy, part.feather ? part.feather * sx : sigma, Wp); });
    const lone = soft.map(function (part) { return !!two && !!part.layer; });
    const count = new Uint8Array(W * H);
    masks.forEach(function (M, j) {
      if (lone[j]) return;
      for (let k = 0; k < M.m.length; k++) if (M.m[k] > .002) count[(M.y0 + (k / M.w | 0)) * W + M.x0 + k % M.w]++;
    });
    let bx0 = W, by0 = H, bx1 = 0, by1 = 0, pixels = 0;
    const most = (FOLLOW.limit + FOLLOW.wind * WIND_MAX / 100) * RAD;
    const breeze = windKnob() / 100 * FOLLOW.wind * RAD;
    const each = windEach(soft);
    live.windAt = windSig();
    const tf = cs.transformOrigin.split(' ');
    live.parts = soft.map(function (part, j) {
      const M = masks[j], ax = part.hinge[0] * sx + Wp, ay = part.hinge[1] * sy;
      let reach = 20, cxs = 0, cys = 0;
      part.poly.forEach(function (p) { reach = Math.max(reach, Math.hypot(p[0] - part.hinge[0], p[1] - part.hinge[1])); cxs += p[0]; cys += p[1]; });
      reach *= sx;

      const calmL = [], pushL = [];
      for (let k = 0; k < M.m.length; k++) {
        const m = M.m[k];
        if (m <= .002) continue;
        const px = M.x0 + k % M.w, py = M.y0 + (k / M.w | 0), i = py * W + px;
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py;
        pixels++;
        if (!lone[j] && count[i] > 1) continue;
        const dx = px + .5 - ax, dy = py + .5 - ay, far = Math.hypot(dx, dy), r = far / reach, fl = lone[j] ? cflat[i] : flat[i];
        const turn = m * Math.pow(Math.min(r, 1.6), FOLLOW.bend), reachPx = turn * far;
        if (reachPx * most < .08 || fl > reachPx * most + 1.5) continue;
        (fl > reachPx * breeze * part.wind * (each ? each[j] : 1) + 1.5 ? pushL : calmL).push(i, turn, r * 5, dx, dy);
      }
      const all = calmL.concat(pushL), n = all.length / 5;
      const idx = new Int32Array(n), wt = new Float32Array(n), r5 = new Float32Array(n), dxs = new Float32Array(n), dys = new Float32Array(n);
      for (let k = 0; k < n; k++) { idx[k] = all[5 * k]; wt[k] = all[5 * k + 1]; r5[k] = all[5 * k + 2]; dxs[k] = all[5 * k + 3]; dys[k] = all[5 * k + 4]; }
      return { ax: ax, ay: ay, reach: reach, gain: part.gain, wind: part.wind, layer: lone[j],
               hx: part.hinge[0] * bw / src.w + roomCss, hy: part.hinge[1] * lh / rowsAll,
               lx: cxs / part.poly.length - part.hinge[0], ly: cys / part.poly.length - part.hinge[1],
               n: n, nCalm: calmL.length / 5, idx: idx, wt: wt, r5: r5, dx: dxs, dy: dys,
               rectsCalm: bandsOf(idx, calmL.length / 5, W), rectsAll: bandsOf(idx, n, W) };
    });
    const mi = [], mm = [];
    for (let i = 0; i < W * H; i++) {
      if (count[i] < 2) continue;
      mi.push(i);
      const px = i % W, py = (i - px) / W;
      masks.forEach(function (M, q) {
        const u = px - M.x0, v = py - M.y0;
        mm.push(!lone[q] && u >= 0 && v >= 0 && u < M.w && v < M.h ? M.m[v * M.w + u] : 0);
      });
    }
    const multi = { idx: Int32Array.from(mi), m: Float32Array.from(mm), rects: bandsOf(mi, mi.length, W) };
    live.W = W; live.H = H; live.pixels = pixels; live.both = mi.length;
    live.moving = live.parts.reduce(function (n, q) { return n + q.n; }, 0);
    live.calmN = live.parts.reduce(function (n, q) { return n + q.nCalm; }, 0);
    live.box = pixels ? [bx0, by0, bx1 - bx0 + 1, by1 - by0 + 1] : null;

    const msg = { t: 'prepare', W: W, H: H, still: o.buffer, base: base.buffer, cstill: co ? co.buffer : null, cbase: cbase ? cbase.buffer : null, beneath: !!two && soft.some(function (part) { return part.layer && part.beneath; }), parts: live.parts, multi: multi,
                  follow: FOLLOW, hz: WIND_HZ, wind: windKnob(), each: each, main: !live.viaWorker,
                  pace: pad ? 32 : 16,
                  ox: (parseFloat(tf[0]) || 0) + roomCss, oy: (parseFloat(tf[1]) || 0) - cut * bh / src.h + air * bh / src.h,
                  kpx: src.w / bw };
    const hand = [o.buffer, base.buffer, multi.idx.buffer, multi.m.buffer];
    if (co) hand.push(co.buffer, cbase.buffer);
    live.parts.forEach(function (q) { hand.push(q.idx.buffer, q.wt.buffer, q.r5.buffer, q.dx.buffer, q.dy.buffer); });
    windSend(msg, hand);
    live.parts = [];
    live.windSent = windSig();
    return true;
  }

  function livePatch(still, x, y, w, h) {
    const Q = live.restAt, sc = live.scratch;
    if (!live.on || live.still !== still || !Q || !sc || !live.W) return;
    const W = Q[7], H = Q[8], kx = Q[5] / Q[1], ky = Q[6] / Q[2];
    const x0 = Math.max(0, Math.floor(Q[3] + x * kx) - 2), y0 = Math.max(0, Math.floor(Q[4] + (y - Q[0]) * ky) - 2);
    const x1 = Math.min(W, Math.ceil(Q[3] + (x + w) * kx) + 2), y1 = Math.min(H, Math.ceil(Q[4] + (y + h - Q[0]) * ky) + 2);
    if (x1 <= x0 || y1 <= y0) return;
    try {
      sc.width = W; sc.height = H;
      const c = sc.getContext('2d', { willReadFrequently: true });
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(still, 0, Q[0], Q[1], Q[2], Q[3], Q[4], Q[5], Q[6]);
      const o = c.getImageData(x0, y0, x1 - x0, y1 - y0).data, base = new Uint8Array(o.length);
      sc.width = 1; sc.height = 1;
      for (let i = 0; i < o.length; i += 4) { const a = o[i + 3]; base[i] = o[i] * a / 255 + .5; base[i + 1] = o[i + 1] * a / 255 + .5; base[i + 2] = o[i + 2] * a / 255 + .5; base[i + 3] = a; }
      windSend({ t: 'patch', x: x0, y: y0, w: x1 - x0, h: y1 - y0, still: o.buffer, base: base.buffer }, [o.buffer, base.buffer]);
    } catch (_) {}
  }

  function glowAgain(panel) {
    if (!glow.on || glow.panel !== panel || live.panel !== panel || !live.still || !live.still.width) return;
    try { if (glowPrepare(panel, live.still, live.name)) { glowDraw(live.T); if (panel === schedPanel ? sched.shut : about.shut) glow.canvas.style.opacity = '0'; } } catch (_) {}
  }

  function windEngine(report) {
    const TAU = 2 * Math.PI, RAD = Math.PI / 180;
    const SINES = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) SINES[i] = Math.sin(i / 1024 * TAU);
    let cv = null, cx = null, P = null, out = null, B32 = null, S32 = null, D32 = null, rcv = null, rcx = null;
    let CS32 = null, CB32 = null, U32 = null;
    const E = { on: false, frozen: false, T: 0, last: 0, th: [], om: [], tq: [], hist: [], busy: false, wind: 0, ease: 1, each: null, eachKey: '', rope: null,
                drawn: null, wasPushed: true, ms: 0, tick: 0, gap: 1, n: 0, odd: 0, said: 0, draws: 0, rate: 0 };

    function handle(m) {
      if (m.t === 'canvas') { cv = m.canvas; cx = cv.getContext('2d', { willReadFrequently: true }); }
      else if (m.t === 'prepare') prepare(m);
      else if (m.t === 'patch') patch(m);
      else if (m.t === 'start') {
        E.on = true; E.frozen = false; E.T = 0; E.last = 0; E.n = 0; E.busy = false; E.drawn = null; E.wasPushed = true;
        for (let j = 0; j < E.th.length; j++) { E.th[j] = 0; E.om[j] = 0; E.tq[j] = 0; E.hist[j].length = 0; }
      }
      else if (m.t === 'push') push(m.now, m.m);
      else if (m.t === 'ease') { E.ease = m.v; E.drawn = null; }
      else if (m.t === 'hold') E.frozen = true;
      else if (m.t === 'rest') { E.busy = false; for (let j = 0; j < E.th.length; j++) { E.tq[j] = 0; E.hist[j].length = 0; } }
      else if (m.t === 'wind') { E.wind = m.v; E.each = m.each || null; E.eachKey = E.each ? E.each.join() : ''; }
      else if (m.t === 'at') { if (P) { E.frozen = true; E.T = m.T; if (m.turns) for (let j = 0; j < E.th.length; j++) E.th[j] = m.turns[j] || 0; E.drawn = null; E.wasPushed = true; draw(); say(); } }
      else if (m.t === 'bench') {
        let ms = -1;
        if (P) { const t0 = performance.now(); for (let i = 0; i < m.n; i++) { E.T += 1 / 60; E.drawn = null; draw(); } ms = (performance.now() - t0) / m.n; }
        report({ t: 'bench', ms: ms });
      }
      else if (m.t === 'off') { E.on = false; P = out = B32 = S32 = D32 = CS32 = CB32 = U32 = null; if (cv) { try { cv.width = 2; cv.height = 2; } catch (_) {} } }
      else if (m.t === 'rope') {
        if (m.canvas) { rcv = m.canvas; rcx = rcv.getContext('2d'); }
        E.rope = m.pts ? m : null;
        if (!rcv) return;
        if (!E.rope) { try { rcv.width = 2; rcv.height = 2; } catch (_) {} return; }
        if (rcv.width !== m.W || rcv.height !== m.H) { rcv.width = m.W; rcv.height = m.H; }
        m.edgeStyle = m.line;
        if (m.fade) { try { const g = rcx.createLinearGradient(0, m.fade[0], 0, m.fade[1]); g.addColorStop(0, m.line0); g.addColorStop(1, m.line); m.edgeStyle = g; } catch (_) {} }
        drawRope(E.T * TAU * m.hz, E.wind / 100 * m.windRad);
      }
    }

    function drawRope(ph, breeze) {
      const R = E.rope;
      if (!R || !rcx) return;
      const pts = R.pts, n = pts.length / 3;
      let swing = 0;
      for (let j = 0; j < E.th.length; j++) swing += E.th[j];
      swing = E.th.length ? swing / E.th.length : 0;
      rcx.clearRect(0, 0, rcv.width, rcv.height);
      rcx.lineJoin = 'round'; rcx.lineCap = 'round';
      rcx.beginPath();
      for (let i = 0; i < n; i++) {
        const s = pts[3 * i + 2], off = R.len * (breeze * R.gain * Math.pow(s, 1.4) * Math.sin(ph - s * R.wave) + swing * R.swing * s * s);
        if (i) rcx.lineTo(pts[3 * i] + off, pts[3 * i + 1]); else rcx.moveTo(pts[3 * i] + off, pts[3 * i + 1]);
      }
      rcx.strokeStyle = R.edgeStyle || R.line; rcx.lineWidth = R.w + 2 * R.edge; rcx.stroke();
      rcx.strokeStyle = R.fill; rcx.lineWidth = R.w; rcx.stroke();
    }
    function say() { report({ t: 'stat', ms: E.ms, T: E.T, th: E.th.slice(), gap: E.gap, tick: E.tick, rate: E.rate }); }

    function prepare(m) {
      P = m;
      if (cv.width !== m.W || cv.height !== m.H) { cv.width = m.W; cv.height = m.H; }
      out = new ImageData(new Uint8ClampedArray(m.still), m.W, m.H);
      D32 = new Uint32Array(m.still);
      S32 = new Uint32Array(m.still.slice(0));
      B32 = new Uint32Array(m.base);
      CS32 = CB32 = U32 = null;
      if (m.cstill && m.cbase) {
        CS32 = new Uint32Array(m.cstill); CB32 = new Uint32Array(m.cbase); U32 = new Uint32Array(m.still.slice(0));
        for (let i = 0; i < CS32.length; i++) { const c = CS32[i], a = c >>> 24; if (!a) continue; if (m.beneath) { const u = D32[i], ua = u >>> 24; D32[i] = ua === 255 ? u : ua === 0 ? c : overPx(u, c); } else D32[i] = a === 255 ? c : overPx(c, D32[i]); }
      }
      while (E.th.length < m.parts.length) { E.th.push(0); E.om.push(0); E.tq.push(0); E.hist.push([]); }
      E.th.length = E.om.length = E.tq.length = E.hist.length = m.parts.length;
      E.wind = m.wind; E.each = m.each || null; E.eachKey = m.eachKey = E.each ? E.each.join() : ''; E.drawn = null; E.wasPushed = true;
      cx.putImageData(out, 0, 0);
    }

    function patch(m) {
      if (!P || !out || !cx) return;
      const s = new Uint32Array(m.still), b = new Uint32Array(m.base), W = P.W;
      for (let y = 0; y < m.h; y++) {
        const o = (m.y + y) * W + m.x, row = s.subarray(y * m.w, y * m.w + m.w);
        D32.set(row, o); S32.set(row, o); B32.set(b.subarray(y * m.w, y * m.w + m.w), o);
        if (U32) U32.set(row, o);
      }
      cx.putImageData(out, 0, 0, m.x, m.y, m.w, m.h);
    }

    function push(now, q) {
      if (!P) return;
      E.busy = true;
      const a = q[0], b = q[1], c = q[2], d = q[3], e = q[4], f = q[5], det = a * d - b * c || 1;
      for (let j = 0; j < P.parts.length; j++) {
        const p = P.parts[j], hist = E.hist[j];
        const X = P.ox + a * (p.hx - P.ox) + c * (p.hy - P.oy) + e, Y = P.oy + b * (p.hx - P.ox) + d * (p.hy - P.oy) + f;
        hist.push([now / 1000, X, Y]);
        if (hist.length > 3) hist.shift();
        E.tq[j] = 0;
        if (hist.length < 3) continue;
        const h1 = hist[1][0] - hist[0][0], h2 = hist[2][0] - hist[1][0];
        if (!(h1 > 0 && h2 > 0)) continue;
        const acx = 2 * ((hist[2][1] - hist[1][1]) / h2 - (hist[1][1] - hist[0][1]) / h1) / (h1 + h2);
        const acy = 2 * ((hist[2][2] - hist[1][2]) / h2 - (hist[1][2] - hist[0][2]) / h1) / (h1 + h2);
        const lx = (d * acx - c * acy) / det * P.kpx, ly = (-b * acx + a * acy) / det * P.kpx;
        E.tq[j] = (p.lx * -ly - p.ly * -lx) / (p.lx * p.lx + p.ly * p.ly || 1);
      }
    }
    function spring(dt) {
      const F = P.follow, w = TAU * F.freq, z = F.damp, G = 0.11 * F.amt, cap = F.limit * RAD;
      const steps = Math.max(1, Math.min(24, Math.round(dt * 240))), h = dt / steps;
      for (let j = 0; j < P.parts.length; j++) {
        const torque = E.busy ? E.tq[j] : 0, gain = P.parts[j].gain;
        let th = E.th[j], om = E.om[j];
        for (let k = 0; k < steps; k++) {
          om += (-w * w * th - 2 * z * w * om + G * gain * torque) * h;
          th += om * h;
          if (Math.abs(th) > cap) { th = Math.sign(th) * cap; om *= -0.3; }
        }
        if (!E.busy && Math.abs(th) < 2e-4 && Math.abs(om) < 1e-3) { th = 0; om = 0; }
        E.th[j] = th; E.om[j] = om;
      }
    }

    function draw() {
      const parts = P.parts, breeze = E.wind / 100 * P.follow.wind * RAD * E.ease;
      if (!breeze) {
        const key = E.th.join(',');
        if (key === E.drawn) return;
        E.drawn = key;
      } else E.drawn = null;
      const ph = E.T * TAU * P.hz;

      const pushed = E.th.some(function (v) { return v !== 0; }) || E.wind !== P.wind || E.eachKey !== P.eachKey;
      const whole = pushed || E.wasPushed;
      E.wasPushed = pushed;
      for (let j = 0; j < parts.length; j++) { const p = parts[j]; if (!(p.layer && U32)) drawPart(p, whole ? p.n : p.nCalm, E.th[j], breeze * p.wind * (E.each ? E.each[j] : 1), ph); }
      drawMulti(ph, breeze);
      if (U32) for (let j = 0; j < parts.length; j++) { const p = parts[j]; if (p.layer) drawCape(p, whole ? p.n : p.nCalm, E.th[j], breeze * p.wind * (E.each ? E.each[j] : 1), ph); }

      for (let j = 0; j < parts.length; j++) { const rs = whole ? parts[j].rectsAll : parts[j].rectsCalm; for (let k = 0; k < rs.length; k++) cx.putImageData(out, 0, 0, rs[k][0], rs[k][1], rs[k][2], rs[k][3]); }
      const mr = P.multi.rects;
      for (let k = 0; k < mr.length; k++) cx.putImageData(out, 0, 0, mr[k][0], mr[k][1], mr[k][2], mr[k][3]);
      if (E.rope) drawRope(ph, breeze);
    }
    function drawPart(p, n, A, Wd, ph) {
      const W = P.W, S = S32, D = D32, B = B32, xMax = W - 1, yMax = P.H - 1;
      const idx = p.idx, wt = p.wt, r5 = p.r5, dxs = p.dx, dys = p.dy;
      const ax = p.ax - .5, ay = p.ay - .5, K = 1024 / TAU, sines = SINES, lay = !!U32;
      for (let k = 0; k < n; k++) {
        const t = (A + Wd * sines[((ph - r5[k]) * K | 0) & 1023]) * wt[k], t2 = t * t;
        const cs = 1 - t2 * (.5 - t2 * (1 / 24 - t2 / 720)), sn = t * (1 - t2 * (1 / 6 - t2 * (1 / 120 - t2 / 5040)));
        const dx = dxs[k], dy = dys[k];
        const qx = ax + cs * dx + sn * dy, qy = ay - sn * dx + cs * dy;
        let v = 0;
        if (qx >= 0 && qy >= 0 && qx < xMax && qy < yMax) {
          const x0 = qx | 0, y0 = qy | 0, i0 = y0 * W + x0;
          const p00 = B[i0], p10 = B[i0 + 1], p01 = B[i0 + W], p11 = B[i0 + W + 1];
          if (p00 === p10 && p00 === p01 && p00 === p11) v = S[i0];
          else {
            const fx = (qx - x0) * 256 | 0, fy = (qy - y0) * 256 | 0;
            const w11 = fx * fy >> 8, w10 = fx - w11, w01 = fy - w11, w00 = 256 - fx - w01;
            const rb = ((p00 & 0xff00ff) * w00 + (p10 & 0xff00ff) * w10 + (p01 & 0xff00ff) * w01 + (p11 & 0xff00ff) * w11) >>> 8 & 0xff00ff;
            const ga = ((p00 >>> 8 & 0xff00ff) * w00 + (p10 >>> 8 & 0xff00ff) * w10 + (p01 >>> 8 & 0xff00ff) * w01 + (p11 >>> 8 & 0xff00ff) * w11) & 0xff00ff00;
            const al = ga >>> 24;
            v = al === 255 ? rb | ga : al === 0 ? 0 : solid(rb, ga, al);
          }
        }
        if (lay) under(idx[k], v); else D[idx[k]] = v;
      }
    }

    function under(i, v) {
      U32[i] = v;
      const c = CS32[i], a = c >>> 24;
      if (P.beneath) { const va = v >>> 24; D32[i] = va === 255 || a === 0 ? v : va === 0 ? c : overPx(v, c); }
      else D32[i] = a === 0 ? v : a === 255 ? c : overPx(c, v);
    }

    function overPx(t, u) {
      const ta = t >>> 24, k = (u >>> 24) * (255 - ta) / 255, a = ta + k;
      if (a < .5) return 0;
      const r = ((t & 255) * ta + (u & 255) * k) / a + .5 | 0, g = ((t >>> 8 & 255) * ta + (u >>> 8 & 255) * k) / a + .5 | 0, b = ((t >>> 16 & 255) * ta + (u >>> 16 & 255) * k) / a + .5 | 0;
      return (Math.min(255, a + .5 | 0) << 24 | Math.min(255, b) << 16 | Math.min(255, g) << 8 | Math.min(255, r)) >>> 0;
    }

    function drawCape(p, n, A, Wd, ph) {
      const W = P.W, S = CS32, D = D32, B = CB32, U = U32, xMax = W - 1, yMax = P.H - 1;
      const idx = p.idx, wt = p.wt, r5 = p.r5, dxs = p.dx, dys = p.dy;
      const ax = p.ax - .5, ay = p.ay - .5, K = 1024 / TAU, sines = SINES, bn = !!P.beneath;
      for (let k = 0; k < n; k++) {
        const t = (A + Wd * sines[((ph - r5[k]) * K | 0) & 1023]) * wt[k], t2 = t * t;
        const cs = 1 - t2 * (.5 - t2 * (1 / 24 - t2 / 720)), sn = t * (1 - t2 * (1 / 6 - t2 * (1 / 120 - t2 / 5040)));
        const dx = dxs[k], dy = dys[k];
        const qx = ax + cs * dx + sn * dy, qy = ay - sn * dx + cs * dy;
        let v = 0;
        if (qx >= 0 && qy >= 0 && qx < xMax && qy < yMax) {
          const x0 = qx | 0, y0 = qy | 0, i0 = y0 * W + x0;
          const p00 = B[i0], p10 = B[i0 + 1], p01 = B[i0 + W], p11 = B[i0 + W + 1];
          if (p00 === p10 && p00 === p01 && p00 === p11) v = S[i0];
          else {
            const fx = (qx - x0) * 256 | 0, fy = (qy - y0) * 256 | 0;
            const w11 = fx * fy >> 8, w10 = fx - w11, w01 = fy - w11, w00 = 256 - fx - w01;
            const rb = ((p00 & 0xff00ff) * w00 + (p10 & 0xff00ff) * w10 + (p01 & 0xff00ff) * w01 + (p11 & 0xff00ff) * w11) >>> 8 & 0xff00ff;
            const ga = ((p00 >>> 8 & 0xff00ff) * w00 + (p10 >>> 8 & 0xff00ff) * w10 + (p01 >>> 8 & 0xff00ff) * w01 + (p11 >>> 8 & 0xff00ff) * w11) & 0xff00ff00;
            const al = ga >>> 24;
            v = al === 255 ? rb | ga : al === 0 ? 0 : solid(rb, ga, al);
          }
        }
        const i = idx[k], va = v >>> 24;
        if (bn) { const u = U[i], ua = u >>> 24; D[i] = ua === 255 || va === 0 ? u : ua === 0 ? v : overPx(u, v); }
        else D[i] = va === 255 ? v : va === 0 ? U[i] : overPx(v, U[i]);
      }
    }

    function solid(rb, ga, al) {
      const g = 255 / al;
      const r = Math.min(255, (rb & 255) * g + .5 | 0), b = Math.min(255, (rb >>> 16) * g + .5 | 0), gr = Math.min(255, (ga >>> 8 & 255) * g + .5 | 0);
      return al << 24 | b << 16 | gr << 8 | r;
    }

    function drawMulti(ph, breeze) {
      const W = P.W, B = B32, D = D32, xMax = W - 1, yMax = P.H - 1, bend = P.follow.bend;
      const parts = P.parts, np = parts.length, idx = P.multi.idx, mm = P.multi.m;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        let qx = i % W + .5, qy = (i - i % W) / W + .5;
        for (let q = 0; q < np; q++) {
          const m = mm[k * np + q];
          if (m <= .002) continue;
          const pp = parts[q], dx = qx - pp.ax, dy = qy - pp.ay, r = Math.hypot(dx, dy) / pp.reach;
          const t = (E.th[q] + breeze * pp.wind * (E.each ? E.each[q] : 1) * Math.sin(ph - r * 5)) * m * Math.pow(Math.min(r, 1.6), bend);
          const cs = Math.cos(t), sn = Math.sin(t);
          qx = pp.ax + cs * dx + sn * dy; qy = pp.ay - sn * dx + cs * dy;
        }
        qx -= .5; qy -= .5;
        let v = 0;
        if (qx >= 0 && qy >= 0 && qx < xMax && qy < yMax) {
          const x0 = qx | 0, y0 = qy | 0, i0 = y0 * W + x0;
          const p00 = B[i0], p10 = B[i0 + 1], p01 = B[i0 + W], p11 = B[i0 + W + 1];
          const fx = (qx - x0) * 256 | 0, fy = (qy - y0) * 256 | 0;
          const w11 = fx * fy >> 8, w10 = fx - w11, w01 = fy - w11, w00 = 256 - fx - w01;
          const rb = ((p00 & 0xff00ff) * w00 + (p10 & 0xff00ff) * w10 + (p01 & 0xff00ff) * w01 + (p11 & 0xff00ff) * w11) >>> 8 & 0xff00ff;
          const ga = ((p00 >>> 8 & 0xff00ff) * w00 + (p10 >>> 8 & 0xff00ff) * w10 + (p01 >>> 8 & 0xff00ff) * w01 + (p11 >>> 8 & 0xff00ff) * w11) & 0xff00ff00;
          const al = ga >>> 24;
          v = al === 255 ? rb | ga : al === 0 ? 0 : solid(rb, ga, al);
        }
        if (U32) under(i, v); else D[i] = v;
      }
    }

    function frame(now) {
      if (!E.on || !P) return;
      const gone = E.last ? now - E.last : 0;
      E.last = now;
      if (E.frozen) return;
      const dt = Math.min(.1, gone / 1000);
      E.T += dt;
      spring(dt);
      if (gone > 0 && gone < 80) E.tick = E.tick ? E.tick + (gone - E.tick) * (E.n < 30 ? .25 : .05) : gone;
      const want = Math.max(1, Math.round(Math.max(P.pace || 16, E.ms * (P.main ? 4 : 2.5)) / (E.tick || 16.7)));
      if (want === E.gap) E.odd = 0; else if (++E.odd > (E.n < 40 ? 6 : 40)) { E.gap = want; E.odd = 0; }
      if (++E.n % E.gap) return;
      const t0 = performance.now();
      draw();
      E.ms += (performance.now() - t0 - E.ms) * .1;
      E.draws++;
      if (now - E.said > 250) { E.rate = E.said ? E.draws * 1000 / (now - E.said) : 0; E.draws = 0; E.said = now; say(); }
    }
    return { handle: handle, frame: frame };
  }

  function windWorkerMain() {
    const eng = windEngine(function (m) { postMessage(m); });
    onmessage = function (e) { eng.handle(e.data); };
    if (typeof requestAnimationFrame === 'function') (function tick(now) { requestAnimationFrame(tick); eng.frame(now); })(0);
    else setInterval(function () { eng.frame(performance.now()); }, 16);
    postMessage({ t: 'ready' });
  }

  function windStart() {
    if (wind.worker || wind.failed) return;
    try {
      if (!window.Worker || !window.OffscreenCanvas || !HTMLCanvasElement.prototype.transferControlToOffscreen) throw new Error('no worker canvas');
      wind.url = URL.createObjectURL(new Blob(['const windEngine = ' + windEngine.toString() + ';\n(' + windWorkerMain.toString() + ')();'], { type: 'text/javascript' }));
      const w = new Worker(wind.url);
      w.onmessage = function (e) { windSaid(e.data); };
      w.onerror = function (e) {
        if (e && e.preventDefault) e.preventDefault();
        windStop();
        wind.failed = true;
        if (live.on && live.panel && live.still) { const pn = live.panel, st = live.still, nm = live.name; liveOff(); sceneIn(pn, st, nm); }
      };
      wind.worker = w;
    } catch (_) { wind.failed = true; }
  }
  function windStop() {
    if (wind.worker) { try { wind.worker.terminate(); } catch (_) {} }
    if (wind.url) { try { URL.revokeObjectURL(wind.url); } catch (_) {} }
    wind.worker = null; wind.url = ''; wind.ready = false;
  }
  function windSend(m, hand) {
    if (live.viaWorker) { if (wind.worker) wind.worker.postMessage(m, hand || []); }
    else if (wind.engine) wind.engine.handle(m);
  }

  function windEase(v) { if (live.ease === v) return; live.ease = v; windSend({ t: 'ease', v: v }); }
  function windSaid(m) {
    if (m.t === 'ready') wind.ready = true;
    else if (m.t === 'stat') { live.ms = m.ms; live.wT = m.T; live.th = m.th; live.gap = m.gap; live.tick = m.tick; live.rate = m.rate; }
    else if (m.t === 'bench' && live.bench) { const f = live.bench; live.bench = null; f(m.ms); }
  }

  let screenT = 0;

  let chipIs = null;
  function chip() {
    if (chipIs !== null) return chipIs;
    chipIs = 'unknown';
    try {
      const gl = document.createElement('canvas').getContext('webgl');
      const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) chipIs = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
    } catch (_) {}
    return chipIs;
  }
  function screenSaid() {
    if (!labHere() || testBrowser) return;
    clearTimeout(screenT);
    screenT = setTimeout(function () {
      if (!alive || !cfgPanel || !cfgPanel.classList.contains('open')) return;
      const r2 = function (v) { return Math.round((v || 0) * 100) / 100; };
      const by = chip(), file = /nvidia/i.test(by) ? 'screen-nvidia' : /intel/i.test(by) ? 'screen-intel' : 'screen-other';
      try {
        fetch(new URL('/__persona/lab?name=' + file, location.href), { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ steps: [], what: '',
                                 savedAt: new Date().toISOString(), window: [window.innerWidth, window.innerHeight], drawnBy: by,
                                 pixelsToThePoint: window.devicePixelRatio, redrawsASecond: live.pageTick ? Math.round(1000 / live.pageTick) : null,
                                 wind: { on: live.on, ownThread: live.viaWorker, herCanvas: [live.W, live.H], aDrawingMs: r2(live.ms), drawingsASecond: r2(live.rate), drawnEveryNthRedraw: live.gap, itsRedrawMs: r2(live.tick) },
                                 depth: menu.depth, speedKnob: prefs.speed, knobs: { side: prefs.cfg.side, beams: prefs.cfg.beams, texture: prefs.cfg.texture, speed: prefs.cfg.speed, wind: prefs.cfg.wind, enter: prefs.cfg.enter, out: prefs.cfg.out, narrow: prefs.cfg.narrow, card: prefs.cfg.card, preview: prefs.cfg.preview, pshadow: prefs.cfg.pshadow } }) }).catch(function () {});
      } catch (_) {}
    }, 6000);
  }

  function liveFrame(now) {
    calmWatch();
    if (!live.on) return;
    live.raf = requestAnimationFrame(liveFrame);
    const dt = live.last ? Math.min(.1, (now - live.last) / 1000) : 0;
    live.last = now;
    if (!live.frozen) live.T += dt;
    if (dt > 0 && dt < .08) live.pageTick = live.pageTick ? live.pageTick + (dt * 1000 - live.pageTick) * .05 : dt * 1000;
    const blow = windSig();
    if (blow !== live.windSent) { live.windSent = blow; windSend({ t: 'wind', v: windKnob(), each: windEach(SOFT[live.name]) }); }
    if (blow !== live.windAt) { if (live.windSeen !== blow) { live.windSeen = blow; live.windT = now; } else if (now - live.windT > 400) livePrepare(); }
    if (now < live.busyUntil) {
      if (now - live.pushAt >= 12) {
        live.pushAt = now; live.busy = true;
        const cs = getComputedStyle(live.canvas), tf = cs.transform;
        let q = [1, 0, 0, 1, 0, 0];
        if (tf && tf !== 'none') { const m = new DOMMatrixReadOnly(tf); q = [m.a, m.b, m.c, m.d, m.e, m.f]; }
        if (live.panel === castPanel) {
          const turn = (parseFloat(cs.rotate) || 0) * RAD, co = Math.cos(turn), si = Math.sin(turn);
          q = [co * q[0] - si * q[1], si * q[0] + co * q[1], co * q[2] - si * q[3], si * q[2] + co * q[3], co * q[4] - si * q[5] + (parseFloat(cs.left) || 0), si * q[4] + co * q[5] + (parseFloat(cs.top) || 0)];
        }
        windSend({ t: 'push', now: now, m: q });
      }
    } else if (live.busy) { live.busy = false; windSend({ t: 'rest' }); }
    if (now - live.glowAt >= 30) { live.glowAt = now; glowDraw(live.T); }
    if (!live.viaWorker && wind.engine) wind.engine.frame(now);
  }

  if (cfgPanel && cfgCard) {
    root.dataset.pCfg = prefs.cfg.mode;
    root.dataset.pCfgDive = prefs.cfg.dive;
    root.dataset.pCfgHover = prefs.cfg.hover;
    root.dataset.pCfgReact = prefs.cfg.react;
    deckKnobs();
    sceneKnobs();
    seatMenu();
    cfgPanel.addEventListener('wheel', onCfgWheel, { passive: false });
    cfgPanel.addEventListener('contextmenu', onCfgContext);
    cfgPanel.addEventListener('click', onDeckClick, true);
    document.addEventListener('keydown', onCfgKey, true);
    window.addEventListener('mousedown', onCfgSideButton, true);
    window.addEventListener('mouseup', onCfgSideButton, true);
    window.addEventListener('auxclick', onCfgSideButton, true);
    window.addEventListener('resize', onCfgResize);
    document.addEventListener('mousemove', onCfgPointer, true);
    const search = searchBox();
    if (search) search.addEventListener('input', onCfgSearch);
    const o = new MutationObserver(function (records) {
      const now = cfgPanel.classList.contains('open');
      const was = /(^|\s)open(\s|$)/.test(records[0].oldValue || '');
      if (now && !was) cfgOpened();
      if (!now && was) cfgClosed();
    });
    o.observe(cfgPanel, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    observers.push(o);
    if (cfgPanel.classList.contains('open')) cfgOpened();
  }

  const CAST_DEFAULTS = { stage: 'on', look: 'wash', chip: 'hues', chipHues: 1, knobsOpen: true, tower: 'on',
                          slabs: 'building', winW: 16, winH: 36, winGap: 60, shrink: 30, night: 80, haze: 30, glow: 35, street: 'on', traffic: 50, sway: 40,
                          deal: 'off', burst: 'off', fan: 'off', dealMs: 190, way: 'fly', flyIn: 520, flyOut: 420, flyFar: 60, flyDive: 25, flyLand: 55, starsLow: 50, stars: 300, edNav: 'on', smear: 70,
                          btn: 'chips', nav: 'row', navX: 3, navY: 4, act: 'row', actAt: 'row', actX: -1, actY: 0, actPX: 40, actPY: 82, newAt: 'foot', closeAt: 'title', closeX: 3, closeY: 92 };

  if (prefs.cast && prefs.cast.deal === 'on') prefs.cast.deal = 'deck';
  if (prefs.cast && prefs.cast.shrink === undefined && +prefs.cast.win === 100) { prefs.cast.win = 330; prefs.cast.shrink = 65; }

  if (prefs.cast) delete prefs.cast.win;

  if (prefs.cast && !prefs.cast.chipHues) { if (prefs.cast.chip === 'wash' || prefs.cast.chip === undefined) prefs.cast.chip = 'hues'; prefs.cast.chipHues = 1; }
  prefs.cast = Object.assign({}, CAST_DEFAULTS, prefs.cast || {});
  ['light', 'dim', 'lamps', 'lampGlow', 'lampPace'].forEach(function (k) { delete prefs.cast[k]; });

  const CAST_DECK = { dx: -62, dy: 60, ds: 62, dr: -13, da: 225, dd: 45, df: 'left' };
  const CAST_POSE = {
    chars:    Object.assign({ bx: -14, bw: 28, lean: 12, ww: 5, wl: 8,  ws: 'right', ex: 28, ey: 80, es: 20, ea: 12, em: 'yes', lx: 38, ly: 16.5, lw: 28, cx: 71, cy: 12, cw: 23, ct: 3, bv: 'down',   bd: 50, bt: 0, bh: 45, bs: 45 }, CAST_DECK),
    personas: Object.assign({ bx: 52,  bw: 16, lean: -6, ww: 4, wl: -2, ws: 'right', ex: 0,  ey: 84, es: 20, ea: -6, em: 'no',  lx: 3,  ly: 16.5, lw: 25, cx: 77, cy: 12, cw: 20, ct: 3, bv: 'up',     bd: 50, bt: 0, bh: 30, bs: 45 }, CAST_DECK),
    groups:   Object.assign({ bx: 84,  bw: 30, lean: 10, ww: 4, wl: 13, ws: 'left',  ex: 0,  ey: 96, es: 21, ea: 10, em: 'no',  lx: 3,  ly: 16.5, lw: 28, cx: 36, cy: 12, cw: 22, ct: 3, bv: 'street', bd: 50, bt: 0, bh: 35, bs: 45 }, CAST_DECK),

    edit:     Object.assign({ bx: -6,  bw: 43, lean: -5, ww: 0, wl: 0,  ws: 'right', ex: 20, ey: 90, es: 26, ea: 0,  em: 'no',  eo: 'out', lx: 3, ly: 16.5, lw: 28, cx: 4, cy: 6, cw: 38, ct: -2, ox: 47, oy: 5, ow: 50, oh: 89, bv: 'street', bd: 40, bt: 60, bh: 60, bs: 45 }, CAST_DECK),
  };

  function castAt() { return cast.dive && prefs.cast.tower === 'on' ? 'edit' : cast.part; }
  const CAST_POSE_GROUPS = [
    { head: 'BACKDROP', pickFirst: true, knobs: [
      { key: 'bd',   label: 'DEPTH',  min: 0,    max: 100, step: 1,   title: 'How far the camera is tipped down (or up): more is a deeper, steeper view' },
      { key: 'bt',   label: 'TURN',   min: -180, max: 180, step: 1,   title: 'Which way the camera faces' },
      { key: 'bh',   label: 'HEIGHT', min: 0,    max: 100, step: 1,   title: 'How high the camera is' },
      { key: 'bs',   label: 'STRONG', min: 0,    max: 100, step: 1,   title: 'How strong the city is against the yellow' }],
      pick: { key: 'bv', label: 'VIEW', takes: [['off', 'OFF'], ['down', 'DOWN'], ['up', 'UP'], ['street', 'STREET']] } },
    { head: 'BLACK SLAB', knobs: [
      { key: 'bx',   label: 'ACROSS', min: -60,  max: 100, step: .25, title: 'Where its left edge stands, halfway down the window' },
      { key: 'bw',   label: 'WIDE',   min: 0,    max: 100, step: .25, title: 'How wide it is' },
      { key: 'lean', label: 'LEAN',   min: -40,  max: 40,  step: .25, title: 'How far it leans (more than 0: its top to the right)' }] },
    { head: 'WHITE SLAB', knobs: [
      { key: 'ww',   label: 'WIDE',   min: 0,    max: 60,  step: .25, title: 'How wide it is halfway down the window (0: no white slab)' },
      { key: 'wl',   label: 'LEAN',   min: -40,  max: 40,  step: .25, title: 'How far its far edge leans (its near edge is the black slab\'s)' }],
      pick: { key: 'ws', label: 'AGAINST', takes: [['left', 'BLACK\'S LEFT'], ['right', 'BLACK\'S RIGHT']] } },
    { head: 'ELI', knobs: [
      { key: 'ex',   label: 'ACROSS', min: -100, max: 100, step: .1,  title: 'How far her lower boot is from the black slab\'s left edge (0: on that edge). She comes along when the slab moves.' },
      { key: 'ey',   label: 'DOWN',   min: 0,    max: 140, step: .25, title: 'How far down the window that boot is' },
      { key: 'es',   label: 'SIZE',   min: 6,    max: 60,  step: .25, title: 'How large she is' },
      { key: 'ea',   label: 'ANGLE',  min: -90,  max: 90,  step: .25, title: 'Her angle, turned about that boot' }],
      pick: { key: 'em', label: 'FACING', takes: [['no', 'AS PAINTED'], ['yes', 'MIRRORED']] } },
    { head: 'LIST', at: 'list', knobs: [
      { key: 'lx',   label: 'ACROSS', min: -10,  max: 90,  step: .25, title: 'Where the list starts' },
      { key: 'ly',   label: 'DOWN',   min: 0,    max: 85,  step: .25, title: 'Where the list\'s top is' },
      { key: 'lw',   label: 'WIDE',   min: 12,   max: 70,  step: .25, title: 'How wide the list is' }] },
    { head: 'CARD', knobs: [
      { key: 'cx',   label: 'ACROSS', min: -10,  max: 95,  step: .25, title: 'Where the card stands' },
      { key: 'cy',   label: 'DOWN',   min: -20,  max: 80,  step: .25, title: 'Where the card\'s top is' },
      { key: 'cw',   label: 'WIDE',   min: 8,    max: 50,  step: .25, title: 'How wide the card is' },
      { key: 'ct',   label: 'TILT',   min: -30,  max: 30,  step: .25, title: 'How far the card is tilted' }] },
    { head: 'EDITOR', at: 'edit', knobs: [
      { key: 'ox',   label: 'ACROSS', min: 0,    max: 95,  step: .25, title: 'Where the editor\'s box starts' },
      { key: 'oy',   label: 'DOWN',   min: 0,    max: 90,  step: .25, title: 'Where its top is' },
      { key: 'ow',   label: 'WIDE',   min: 20,   max: 100, step: .25, title: 'How wide it is' },
      { key: 'oh',   label: 'TALL',   min: 20,   max: 100, step: .25, title: 'How tall it is (it scrolls inside)' }],
      pick: { key: 'eo', label: 'ELI', takes: [['out', 'LEAVES'], ['in', 'STAYS']] } },
    { head: 'DECK (with DEAL: FROM A DECK)', at: 'list', knobs: [
      { key: 'dx',   label: 'ACROSS', min: -250, max: 250, step: 1,   title: 'Where the deck lies, from the card\'s middle, in hundredths of the card\'s width (less than 0: to its left)' },
      { key: 'dy',   label: 'DOWN',   min: -200, max: 250, step: 1,   title: 'How far under the card\'s middle the deck lies (less than 0: above it)' },
      { key: 'ds',   label: 'SIZE',   min: 30,   max: 100, step: 1,   title: 'How large the deck is beside the card (100: as large)' },
      { key: 'dr',   label: 'TURN',   min: -180, max: 180, step: 1,   title: 'How far the deck is turned from the card\'s own tilt, in degrees (more than 0: clockwise)' },
      { key: 'da',   label: 'DRAW TO', min: 0,   max: 360, step: 1,   title: 'Which way a card is pulled off the deck before it turns over: 0 straight up, 90 to the right, 180 down, 270 to the left' },
      { key: 'dd',   label: 'DRAW FAR', min: 0,  max: 250, step: 1,   title: 'How far it is pulled that way before it turns over and comes to its place, in hundredths of the card\'s width (0: it turns over straight off the deck)' }],
      pick: { key: 'df', label: 'FLIP', takes: [['left', 'LEFT'], ['right', 'RIGHT'], ['up', 'UP'], ['down', 'DOWN']] } },
  ];
  const CAST_POSE_KNOBS = CAST_POSE_GROUPS.reduce(function (all, g) { return all.concat(g.knobs); }, []);
  const CAST_CITY_KNOBS = [
    { key: 'winW',    label: 'WIN WIDE', min: 2,  max: 60,  title: 'How wide a window on the slabs is (SLABS: BUILDING), in hundredths of the screen\'s smaller side. On a slab narrower than that a window takes most of the slab.' },
    { key: 'winH',    label: 'WIN TALL', min: 2,  max: 120, title: 'How tall a window is, halfway along the wall. At 55 or so a window is about as tall as Eli.' },
    { key: 'winGap',  label: 'WIN GAP',  min: 10, max: 300, title: 'How much wall there is between two windows, across and up, in hundredths of the window itself (more: fewer windows, further apart)' },
    { key: 'shrink',  label: 'SHRINK',  min: 0,  max: 100, title: 'How much smaller the windows get toward the wall\'s far end (0: all one size): near Eli\'s size where she hangs and still many floors far off.' },
    { key: 'night',   label: 'NIGHT',   min: 0,  max: 100, title: 'How dark the night sky is (0: no sky, the panel\'s colour as before)' },
    { key: 'glow',    label: 'GLOW',    min: 0,  max: 100, title: 'How much of the yellow the far distance keeps: the city fades toward it and the sky starts from it (100: the flat yellow band over the roofs, as it was; 0: the night comes down to the ground)' },
    { key: 'haze',    label: 'HAZE',    min: 0,  max: 100, title: 'How high that glow reaches up the sky (less: more dark sky and stars, down to the roofs)' },
    { key: 'stars',   label: 'STARS',   min: 0,  max: 1200, title: 'How many stars there are, high and low, in hundredths of what there were (100: as many as there were; 1200: twelve times as many), for views that show only a strip of sky between towers' },
    { key: 'starsLow', label: 'STARS LOW', min: 0, max: 100, title: 'How many stars there are low in the sky: down to just over the roofs, and on down into the dark past the edge of the city, which is under the horizon but looks like sky (0: none, the stars begin five degrees up as they did)' },
    { key: 'traffic', label: 'TRAFFIC', min: 0,  max: 100, title: 'How fast the cars go (0: they stand still)' },
    { key: 'sway',    label: 'ELI SWAY', min: 0, max: 100, title: 'How far Eli rocks on her rope (0: she hangs still). Her wind and the light in her eye are CONFIG\'s WIND and GLOW knobs.' },
  ];

  const CAST_BUTTON_KNOBS = [
    { key: 'navX', label: 'TABS ACROSS', min: 0,   max: 90, title: 'Where the title and the tabs stand' },
    { key: 'navY', label: 'TABS DOWN',   min: 0,   max: 85, title: 'How far down the title is (the tabs are under it)' },
    { key: 'actX', label: 'CARD\'S ACROSS', min: -40, max: 60, title: 'BY THE CARD: how far right of the card\'s left edge the lit entry\'s buttons start' },
    { key: 'actY', label: 'CARD\'S DOWN',   min: -90, max: 30, title: 'BY THE CARD: how far under the card\'s foot they are (less than 0: up beside it)' },
    { key: 'actPX', label: 'OWN ACROSS', min: 0, max: 95, title: 'OWN PLACE: where the lit entry\'s buttons stand on the window, the same on all three lists' },
    { key: 'actPY', label: 'OWN DOWN',   min: 0, max: 95, title: 'OWN PLACE: how far down the window they are' },
    { key: 'closeX', label: 'CLOSE ACROSS', min: 0, max: 95, title: 'CLOSE: OWN PLACE, where it stands on the window' },
    { key: 'closeY', label: 'CLOSE DOWN',   min: 0, max: 95, title: 'CLOSE: OWN PLACE, how far down the window it is' },
  ];
  const CAST_BUTTON_PICKS = [
    ['btn',     'BUTTONS', [['chips', 'CHIPS'], ['paper', 'PAPER'], ['bare', 'BARE']]],
    ['nav',     'TABS',    [['row', 'ROW'], ['stack', 'STACK']]],
    ['actAt',   'CARD\'S', [['row', 'IN THE LIT ROW'], ['line', 'LIT ROW, NO TEXT'], ['card', 'BY THE CARD'], ['place', 'OWN PLACE']]],
    ['act',     '',        [['row', 'ROW'], ['col', 'COLUMN']]],
    ['newAt',   'NEW',     [['foot', 'UNDER THE LIST'], ['head', 'OVER IT']]],
    ['closeAt', 'CLOSE',   [['list', 'BY THE LIST'], ['title', 'BY THE TITLE'], ['tr', 'TOP RIGHT'], ['bl', 'BOTTOM LEFT'], ['place', 'OWN PLACE']]],
  ];

  const CAST_CARD_PICKS = [['deal', 'DEAL', [['off', 'OFF'], ['deck', 'FROM A DECK'], ['toss', 'TOSSED']]], ['burst', 'BURST', [['on', 'ON'], ['off', 'OFF']]], ['fan', 'FAN', [['on', 'ON'], ['off', 'OFF']]]];
  const CAST_CARD_KNOBS = [
    { key: 'dealMs', label: 'DEAL PACE',   min: 40,   max: 500, title: 'How long a card takes from the deck to its place, in thousandths of a second at speed 1 (the speed knob stretches it like everything else)' },
  ];

  const CAST_WAY_PICKS = [['way', 'WAY', [['fly', 'FLY THROUGH'], ['off', 'AS WAS']]]];
  const CAST_EDIT_PICKS = [['edNav', 'EDIT NAV', [['on', 'SECTIONS'], ['off', 'AS WAS']]]];
  const CAST_WAY_KNOBS = [
    { key: 'flyIn',  label: 'FLY IN',  min: 150, max: 2500, title: 'THE WAY IN: how long the flight over the city takes, from the black opening to the screen standing there, in thousandths of a second at speed 1 (the speed knob stretches it like everything else)' },
    { key: 'flyOut', label: 'FLY OUT', min: 150, max: 2500, title: 'THE WAY OUT: how long the flight on takes, from the close to the black having shut' },
    { key: 'flyFar', label: 'FLY FAR', min: 0,   max: 100,  title: 'How far off the flight in starts, and how far on the flight out goes (0: it only turns into the view)' },
    { key: 'flyLand', label: 'ARRIVE',  min: 10,  max: 100,  title: 'THE WAY IN: how much of the flight the UI takes to arrive, in hundredths of it (the building first, then the list, its rows, the card, her). Less: later and quicker.' },
    { key: 'flyDive', label: 'FLY DIVE', min: 0,  max: 100,  title: 'How steeply the flight goes down toward the ground as it travels (0: level, parallel to the ground; 100: twenty degrees down). It flies along the streets either way.' },
    { key: 'smear',  label: 'SMEARS',  min: 0,   max: 100,  title: 'How strong the wind\'s smears at the window\'s edges are while it flies (0: none)' },
  ];

  prefs.cast.pose = prefs.cast.pose || {};

  (function () {
    const was = { dx: 'deckX', dy: 'deckY', ds: 'deckS', dr: 'deckR', da: 'drawA', dd: 'drawD', df: 'flip' };
    Object.keys(CAST_POSE).forEach(function (part) {
      const o = prefs.cast.pose[part] = prefs.cast.pose[part] || {};
      Object.keys(was).forEach(function (k) { if (o[k] === undefined && prefs.cast[was[k]] !== undefined) o[k] = prefs.cast[was[k]]; });
    });
    Object.keys(was).forEach(function (k) { delete prefs.cast[was[k]]; });
  })();
  Object.keys(CAST_POSE).forEach(function (part) {
    const old = prefs.cast.pose[part] || {}, start = CAST_POSE[part];
    if (old.her === undefined) { prefs.cast.pose[part] = Object.assign({}, start, old); return; }
    const bw = +(old.bw / Math.cos(old.lean * Math.PI / 180)).toFixed(2);
    prefs.cast.pose[part] = Object.assign({}, start, {
      bx: old.bx, bw: bw, lean: old.lean, wl: +(old.lean + start.wl - start.lean).toFixed(2),
      ex: old.side === 'right' ? bw : 0, ey: old.her, es: prefs.cast.herW || 21, ea: old.lean, em: old.side === 'right' ? 'yes' : 'no',
      lx: old.lx, lw: old.lw, cx: old.cx, cw: old.cw });
  });
  delete prefs.cast.herW;
  function towerOn() { return castWanted() && prefs.cast.tower === 'on'; }
  const CAST_PARTS = {
    chars:    { tab: 'CHARACTERS', grid: 'card-grid',    editor: 'card-editor',    field: 'card-avatar',    all: function () { return state.characterCards || []; }, editing: function () { return editingCardId; } },
    personas: { tab: 'PERSONAS',   grid: 'persona-grid', editor: 'persona-editor', field: 'persona-avatar', all: function () { return state.personaCards || []; },  editing: function () { return editingPersonaId; } },
    groups:   { tab: 'GROUPS',     grid: 'group-grid',   editor: 'group-editor',   field: 'group-avatar',   all: function () { return state.groups || []; },        editing: function () { return editingGroupId; } },
  };
  const CAST_ORDER = ['chars', 'personas', 'groups'];
  const CAST_LOOKS = [['wash', 'WASH'], ['asis', 'AS IT COMES'], ['steps', '3 STEPS'], ['hues', 'COLOURS']];

  const CHIP_HUES = [[228, 0, 27], [11, 92, 255], [31, 224, 90], [255, 122, 0], [123, 44, 255], [0, 200, 255], [255, 61, 154]];
  function castHue(i) {
    const c = CHIP_HUES[((i % CHIP_HUES.length) + CHIP_HUES.length) % CHIP_HUES.length], lum = (.299 * c[0] + .587 * c[1] + .114 * c[2]) / 255, lift = .34 * (1 - lum);
    return c.map(function (v) { return Math.round(v + (255 - v) * lift); });
  }
  const cast = { part: 'chars', lit: { chars: -1, personas: -1, groups: -1 }, dive: false, tabs: null, card: null, burst: null, peeks: [], dealt: '', knobs: null, tower: null, posed: '', placed: false, shown: '', queued: false, saveT: 0, setT: 0, droppedAt: -1e9, syncs: 0 };
  const castPics = new Map();

  function castWanted() { return alive && !!castPanel && prefs.cast.stage === 'on' && window.innerWidth >= 900; }
  function castOpen() { return !!castPanel && castPanel.classList.contains('open'); }
  function castRows(part) {
    const grid = document.getElementById(CAST_PARTS[part].grid);
    return grid ? Array.from(grid.querySelectorAll(':scope > .card-item')) : [];
  }
  function castList(part) { try { return CAST_PARTS[part].all(); } catch (_) { return []; } }

  function castPic(address) {
    let src = '';
    try { src = typeof safeImageUrl === 'function' ? safeImageUrl(address) : ''; } catch (_) {}
    if (!src) return null;
    let pic = castPics.get(src);
    if (!pic) {
      pic = { img: new Image(), ok: false, bad: false };
      if (!/^(data|blob):/i.test(src)) pic.img.crossOrigin = 'anonymous';
      pic.img.onload = function () { pic.ok = true; castQueue(); };
      pic.img.onerror = function () { pic.bad = true; castQueue(); };
      pic.img.src = src;
      castPics.set(src, pic);
    }
    return pic;
  }

  function castFaces(part, entry, address) {
    const one = function (pictured, name) { const pic = castPic(pictured); return pic && !pic.bad ? { pic: pic } : { letter: String(name || '?').charAt(0).toUpperCase() }; };
    if (!entry) return [];
    const own = address !== undefined ? address : entry.avatar;
    if (part !== 'groups' || castPic(own)) return [one(own, entry.name)];
    const cards = castList('chars'), faces = [];
    (entry.members || []).forEach(function (m) {
      const c = m && cards.find(function (x) { return x.id === m.cardId; });
      if (c && faces.length < 4) faces.push(one(c.avatar, c.name));
    });
    return faces.length ? faces : [{ letter: String(entry.name || '?').charAt(0).toUpperCase() }];
  }

  function castCut(iw, ih, w, h, close) {
    let sw = close ? iw * .68 : iw, sh = sw * h / w;
    if (sh > ih * (close ? .96 : 1)) { sh = ih * (close ? .96 : 1); sw = sh * w / h; }
    return [(iw - sw) / 2, close ? ih * .04 : (ih - sh) * .15, sw, sh];
  }
  function cssRGB(el, name, or) {
    const css = getComputedStyle(el).getPropertyValue(name).trim();
    if (!css) return or;
    probeCtx.clearRect(0, 0, 1, 1); probeCtx.fillStyle = '#000'; probeCtx.fillStyle = css; probeCtx.fillRect(0, 0, 1, 1);
    const d = probeCtx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  }

  function castPaint(canvas, faces, look, w, h, close, tint) {
    if (faces.some(function (f) { return f.pic && !f.pic.ok; })) return false;
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
    canvas.width = w; canvas.height = h;
    const x = canvas.getContext('2d', { willReadFrequently: true });
    const ink = [10, 10, 10], colour = tint || colourOf(castPanel), deep = cssRGB(castPanel, '--p-accent-deep', colour);
    const n = faces.length || 1;
    faces.forEach(function (f, i) {
      const x0 = Math.round(i * w / n), x1 = Math.round((i + 1) * w / n);
      if (f.pic) {
        const c = castCut(f.pic.img.naturalWidth, f.pic.img.naturalHeight, x1 - x0, h, close || n > 1);
        x.drawImage(f.pic.img, c[0], c[1], c[2], c[3], x0, 0, x1 - x0, h);
      } else {
        x.fillStyle = 'rgb(' + (look === 'asis' ? ink : [40, 40, 40]).join(',') + ')'; x.fillRect(x0, 0, x1 - x0, h);
        x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.font = '400 ' + Math.round(Math.min(h * .5, (x1 - x0) * .9)) + 'px Anton, Impact, sans-serif';
        x.fillText(f.letter, (x0 + x1) / 2, h / 2);
      }
    });
    if (look === 'asis') return true;
    let image;
    try { image = x.getImageData(0, 0, w, h); } catch (_) { return true; }
    const d = image.data, count = w * h, L = new Float32Array(count), hist = new Uint32Array(256);
    for (let i = 0; i < count; i++) { const v = (.299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]) | 0; L[i] = v; hist[v]++; }

    const at = function (share, of) { let sum = 0; for (let v = 0; v < 256; v++) { sum += of[v]; if (sum >= share * count) return v; } return 255; };
    const lo = at(.02, hist), hi = Math.max(lo + 1, at(.98, hist));
    for (let i = 0; i < count; i++) L[i] = Math.max(0, Math.min(1, (L[i] - lo) / (hi - lo)));
    if (look === 'steps') {
      if (count > 40000) {
        const soft = new Float32Array(count);
        for (let pass = 0; pass < 2; pass++) {
          for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) { const i = y * w + xx; soft[i] = (L[i - (xx > 0 ? 1 : 0)] + L[i] + L[i + (xx < w - 1 ? 1 : 0)]) / 3; }
          for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) { const i = y * w + xx; L[i] = (soft[i - (y > 0 ? w : 0)] + soft[i] + soft[i + (y < h - 1 ? w : 0)]) / 3; }
        }
      }
      const tones = new Uint32Array(256);
      for (let i = 0; i < count; i++) tones[(L[i] * 255) | 0]++;
      const dark = at(.38, tones) / 255, mid = at(.68, tones) / 255;
      for (let i = 0; i < count; i++) { const c = L[i] <= dark ? ink : L[i] <= mid ? deep : colour; d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; }
    } else {
      for (let i = 0; i < count; i++) { const k = Math.pow(L[i], 1.15); d[i * 4] = ink[0] + (colour[0] - ink[0]) * k; d[i * 4 + 1] = ink[1] + (colour[1] - ink[1]) * k; d[i * 4 + 2] = ink[2] + (colour[2] - ink[2]) * k; }
    }
    x.putImageData(image, 0, 0);
    return true;
  }

  function castBuild() {
    if (cast.card || !castPanel) return;
    const modal = castPanel.querySelector('.modal'), list = document.getElementById('char-modal-list');
    if (!modal || !list) return;
    cast.tabs = document.createElement('div');
    cast.tabs.className = 'p-cast-tabs';
    cast.tabs.setAttribute('role', 'group');
    cast.tabs.setAttribute('aria-label', 'Which list');
    cast.tabs.innerHTML = CAST_ORDER.map(function (part) { return '<button type="button" data-part="' + part + '">' + CAST_PARTS[part].tab + '</button>'; }).join('');
    modal.insertBefore(cast.tabs, list);
    cast.tabs.addEventListener('click', function (e) { const b = e.target.closest('button[data-part]'); if (b) castPart(b.dataset.part); });
    cast.card = document.createElement('div');
    cast.card.className = 'p-cast-card';
    cast.card.setAttribute('aria-hidden', 'true');
    cast.card.innerHTML = '<canvas class="p-cast-look"></canvas><canvas class="p-cast-real"></canvas><div class="p-cast-letter"></div><div class="p-cast-name"></div><div class="p-cast-sub"></div><i class="p-cast-rear"></i>';
    modal.appendChild(cast.card);
    cast.deck = document.createElement('div');
    cast.deck.className = 'p-cast-deck';
    cast.deck.setAttribute('aria-hidden', 'true');
    modal.insertBefore(cast.deck, cast.card);
    cast.burst = document.createElement('div');
    cast.burst.className = 'p-cast-burst';
    cast.burst.setAttribute('aria-hidden', 'true');
    const spikes = rng(5), pts = [];
    for (let k = 0; k < 44; k++) {
      const turn = (k + (spikes() - .5) * .5) / 44 * 2 * Math.PI, r = k % 2 ? .56 + spikes() * .1 : .84 + spikes() * .16;
      pts.push((50 + 50 * r * Math.cos(turn)).toFixed(1) + '% ' + (50 + 50 * r * Math.sin(turn)).toFixed(1) + '%');
    }
    cast.burst.innerHTML = '<i style="clip-path: polygon(' + pts.join(', ') + ')"></i>';
    modal.insertBefore(cast.burst, cast.card);
    [cast.card, cast.burst].forEach(function (el) { el.addEventListener('animationend', function (e) { if (e.target === el && /^p-cast-(deal|pop|draw|draw-straight)$/.test(e.animationName)) el.classList.remove('p-cast-deal', 'p-cast-draw'); else if (e.target === el && /^p-cast-gather(-straight)?$/.test(e.animationName)) el.classList.remove('p-cast-gather'); }); });
    cast.peeks = [0, 1].map(function (k) {
      const el = document.createElement('div');
      el.className = 'p-cast-peek p-cast-peek-' + (k ? 'b' : 'a');
      el.setAttribute('aria-hidden', 'true');
      el.hidden = true;
      el.innerHTML = '<canvas></canvas>';
      modal.insertBefore(el, cast.card);
      return el;
    });
    cast.iris = document.createElement('div');
    cast.iris.className = 'p-cast-iris';
    cast.iris.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cast.iris);
    cast.smear = document.createElement('div');
    cast.smear.className = 'p-cast-smear';
    cast.smear.setAttribute('aria-hidden', 'true');
    cast.smear.innerHTML = '<i></i><i></i>';
    castPanel.appendChild(cast.smear);
    cast.tower = document.createElement('div');
    cast.tower.className = 'p-cast-tower';
    cast.tower.setAttribute('aria-hidden', 'true');
    cast.tower.innerHTML = '<canvas class="p-cast-back"></canvas><canvas class="p-cast-life"></canvas><canvas class="p-cast-city"></canvas><canvas class="p-cast-slab"></canvas><i class="p-cast-white-shade"></i><i class="p-cast-white-edge"></i><i class="p-cast-white"></i><i class="p-cast-black-shade"></i><i class="p-cast-black-side"></i><i class="p-cast-black"></i>';
    castPanel.insertBefore(cast.tower, castPanel.firstChild);
    cast.knobs = document.createElement('div');
    cast.knobs.className = 'p-cfg-knobs p-cast-knobs';
    const takes = function (key, order) { return order.map(function (v) { const l = CAST_LOOKS.find(function (x) { return x[0] === v; }); return '<button type="button" data-cc="' + key + '" data-v="' + v + '">' + l[1] + '</button>'; }).join(''); };
    cast.knobs.innerHTML = '<button type="button" class="p-cfg-knobs-head" data-cc="fold">CAST KNOBS (a rough)</button><div class="p-cfg-knobs-body">' +
      '<div><span>CAST</span><button type="button" data-cc="stage" data-v="on">LIST + CARD</button><button type="button" data-cc="stage" data-v="off">AS WAS</button></div>' +
      '<div><span>CARD</span>' + takes('look', ['wash', 'asis', 'steps']) + '</div>' +
      '<div><span>CHIP</span>' + takes('chip', ['hues', 'wash', 'steps', 'asis']) + '</div>' +
      '<div><span>BUILDING</span><button type="button" data-cc="tower" data-v="on">ON</button><button type="button" data-cc="tower" data-v="off">OFF</button></div>' +
      '<div class="p-cast-places"><p class="p-cfg-pose-head">THE CITY AND ELI (all three lists)</p>' +
      '<div title="The two slabs drawn as the nearest building of the city, or plain black and white as they were"><span>SLABS</span><button type="button" data-cc="slabs" data-v="building">BUILDING</button><button type="button" data-cc="slabs" data-v="plain">BLACK + WHITE</button></div>' +
      CAST_CITY_KNOBS.map(function (s) {
        const lim = ' data-g="' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="1"';
        return '<div class="p-dk-row" title="' + s.title + '"><label for="p-cast-' + s.key + '">' + s.label + '</label><input type="range" id="p-cast-' + s.key + '"' + lim + '><input type="number" class="p-cast-num" aria-label="' + s.label + ', as a number"' + lim + '></div>';
      }).join('') +
      '<div title="The street level: the roads, their lines and lamps, the cars"><span>STREETS</span><button type="button" data-cc="street" data-v="on">ON</button><button type="button" data-cc="street" data-v="off">OFF</button></div>' +
      '<p class="p-cfg-pose-head">THE CARD, TO TRY (all three lists)</p>' +
      CAST_CARD_PICKS.map(function (c) { return '<div><span>' + c[1] + '</span>' + c[2].map(function (v) { return '<button type="button" data-cc="' + c[0] + '" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</div>'; }).join('') +
      CAST_CARD_KNOBS.map(function (s) {
        const lim = ' data-g="' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="1"';
        return '<div class="p-dk-row" title="' + s.title + '"><label for="p-cast-' + s.key + '">' + s.label + '</label><input type="range" id="p-cast-' + s.key + '"' + lim + '><input type="number" class="p-cast-num" aria-label="' + s.label + ', as a number"' + lim + '></div>';
      }).join('') +
      '<p class="p-cfg-pose-head">THE WAY IN AND OUT</p>' +
      CAST_WAY_PICKS.map(function (c) { return '<div><span>' + c[1] + '</span>' + c[2].map(function (v) { return '<button type="button" data-cc="' + c[0] + '" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</div>'; }).join('') +
      CAST_WAY_KNOBS.map(function (s) {
        const lim = ' data-g="' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="1"';
        return '<div class="p-dk-row" title="' + s.title + '"><label for="p-cast-' + s.key + '">' + s.label + '</label><input type="range" id="p-cast-' + s.key + '"' + lim + '><input type="number" class="p-cast-num" aria-label="' + s.label + ', as a number"' + lim + '></div>';
      }).join('') +
      '<p class="p-cfg-pose-head">THE EDIT PAGE</p>' +
      CAST_EDIT_PICKS.map(function (c) { return '<div title="A character\'s edit page in four sections with tabs along its top, or one long page as it was"><span>' + c[1] + '</span>' + c[2].map(function (v) { return '<button type="button" data-cc="' + c[0] + '" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</div>'; }).join('') +
      '<p class="p-cfg-pose-head">THE BUTTONS (all three lists)</p>' +
      CAST_BUTTON_PICKS.map(function (c) { return '<div><span>' + c[1] + '</span>' + c[2].map(function (v) { return '<button type="button" data-cc="' + c[0] + '" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</div>'; }).join('') +
      CAST_BUTTON_KNOBS.map(function (s) {
        const lim = ' data-g="' + s.key + '" min="' + s.min + '" max="' + s.max + '" step=".25"';
        return '<div class="p-dk-row" title="' + s.title + '"><label for="p-cast-' + s.key + '">' + s.label + '</label><input type="range" id="p-cast-' + s.key + '"' + lim + '><input type="number" class="p-cast-num" aria-label="' + s.label + ', as a number"' + lim + '></div>';
      }).join('') +
      '<p class="p-cfg-pose-head">PLACES FOR <b></b> (each list keeps its own, and so does the edit page: open an editor to set its)</p>' +
      CAST_POSE_GROUPS.map(function (g) {
        const sliders = g.knobs.map(function (s) {
          const lim = ' data-k="' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '"';
          return '<div class="p-dk-row" title="' + s.title + '"><label for="p-cast-' + s.key + '">' + s.label + '</label><input type="range" id="p-cast-' + s.key + '"' + lim + '><input type="number" class="p-cast-num" aria-label="' + g.head + ' ' + s.label + ', as a number"' + lim + '></div>';
        }).join('');
        const pick = g.pick ? '<div><span>' + g.pick.label + '</span>' + g.pick.takes.map(function (v) { return '<button type="button" data-cp="' + g.pick.key + '" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</div>' : '';
        return '<div class="p-cast-group"' + (g.at ? ' data-at="' + g.at + '"' : '') + '><p class="p-cfg-pose-sub">' + g.head + '</p>' + (g.pickFirst ? pick + sliders : sliders + pick) + '</div>';
      }).join('') +
      '<div><button type="button" data-cp="start">THESE PLACES BACK TO THE START</button></div></div></div>';
    castPanel.appendChild(cast.knobs);
    cast.knobs.addEventListener('click', function (e) {
      const p = e.target.closest('button[data-cp]');
      if (p) {
        if (p.dataset.cp === 'start') prefs.cast.pose[castAt()] = Object.assign({}, CAST_POSE[castAt()]); else prefs.cast.pose[castAt()][p.dataset.cp] = p.dataset.v;
        save(); castKnobs(); castSaved();
        return;
      }
      const b = e.target.closest('button[data-cc]');
      if (!b) return;
      if (b.dataset.cc === 'fold' && performance.now() - cast.droppedAt < 400) return;
      if (b.dataset.cc === 'fold') prefs.cast.knobsOpen = !prefs.cast.knobsOpen; else prefs.cast[b.dataset.cc] = b.dataset.v;
      save();
      castKnobs();
      if (b.dataset.cc !== 'fold') castSaved();
    });

    const head = cast.knobs.querySelector('.p-cfg-knobs-head');
    let drag = null;
    head.title = 'Drag to move this box, click to fold it';
    head.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      const r = cast.knobs.getBoundingClientRect();
      drag = { x: e.clientX, y: e.clientY, left: r.left, top: r.top, moved: false };
      try { head.setPointerCapture(e.pointerId); } catch (_) {}
    });
    head.addEventListener('pointermove', function (e) {
      if (!drag || (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5)) return;
      drag.moved = true;
      prefs.cast.knobsAt = [Math.round(drag.left + e.clientX - drag.x), Math.round(drag.top + e.clientY - drag.y)];
      castKnobsAt();
    });
    const drop = function () { if (drag && drag.moved) { cast.droppedAt = performance.now(); save(); } drag = null; };
    head.addEventListener('pointerup', drop);
    head.addEventListener('pointercancel', drop);
    cast.knobs.addEventListener('input', function (e) {
      const k = e.target.dataset && e.target.dataset.k, city = e.target.dataset && e.target.dataset.g;
      let v = k || city ? parseFloat(e.target.value) : NaN;
      if (!isFinite(v)) return;
      v = Math.max(+e.target.min, Math.min(+e.target.max, v));
      if (city) prefs.cast[city] = v; else prefs.cast.pose[castAt()][k] = v;
      if (!castPanel.classList.contains('p-cast-setting')) castPanel.classList.add('p-cast-setting');
      clearTimeout(cast.setT);
      cast.setT = setTimeout(function () { castPanel.classList.remove('p-cast-setting'); }, 350);
      save(); castPose(); castPlaces(e.target); castSaved();
      if (city === 'sway') castRocks();
      if (city) castLooks();
      if (k === 'cw') { cast.shown = ''; try { castShow(); } catch (_) {} }
    });
    cast.knobs.addEventListener('change', function (e) { if (e.target.dataset && (e.target.dataset.k || e.target.dataset.g)) castPlaces(); });

    const light = function (e) {
      const row = e.target.closest && e.target.closest('.card-item');
      if (!row || !castWanted() || cast.dive) return;
      const part = CAST_ORDER.find(function (name) { return row.parentNode && row.parentNode.id === CAST_PARTS[name].grid; });
      if (part) castLight(part, castRows(part).indexOf(row));
    };
    list.addEventListener('mouseover', light);
    list.addEventListener('focusin', light);

    CAST_ORDER.forEach(function (part) {
      const grid = document.getElementById(CAST_PARTS[part].grid), editor = document.getElementById(CAST_PARTS[part].editor);
      if (grid) { const o = new MutationObserver(castQueue); o.observe(grid, { childList: true }); observers.push(o); }
      if (editor) { const o = new MutationObserver(castQueue); o.observe(editor, { attributes: true, attributeFilter: ['style'] }); observers.push(o); }
    });
    castPanel.addEventListener('input', castTyped);
    document.addEventListener('keydown', castKey, true);
  }
  function castTyped(e) { if (cast.dive && e.target && /-avatar$/.test(e.target.id || '')) castQueue(); }

  function castKey(e) {
    if (!castOpen() || !castWanted() || cast.dive || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable], .p-cast-knobs')) return;
    if (document.querySelector('.modal-backdrop.open:not(#char-modal)')) return;
    const inside = !!(e.target.closest && e.target.closest('#char-modal'));
    const rows = castRows(cast.part), i = cast.lit[cast.part];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!rows.length) return;
      const to = (i + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
      castLight(cast.part, to);
      if (rows[to].scrollIntoView) rows[to].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      castPart(CAST_ORDER[(CAST_ORDER.indexOf(cast.part) + (e.key === 'ArrowRight' ? 1 : -1) + CAST_ORDER.length) % CAST_ORDER.length]);
    } else if (e.key === 'Enter' && rows[i] && !(inside && e.target.closest('button, a, label'))) {
      rows[i].click();
    } else return;
    e.preventDefault();
  }
  function castPart(part) {
    if (!CAST_PARTS[part]) return;
    cast.part = part;
    castSync();
    const list = document.getElementById('char-modal-list');
    if (list) list.scrollTop = 0;
  }
  function castLight(part, i) {
    if (i < 0 || cast.lit[part] === i) return;
    cast.lit[part] = i;
    castRows(part).forEach(function (row, j) { row.classList.toggle('p-cast-lit', j === i); });
    if (part === cast.part) castShow();
  }

  function castShow() {
    if (!cast.card) return;
    const part = cast.part, i = cast.lit[part], entry = castList(part)[i], row = castRows(part)[i];
    const field = cast.dive ? document.getElementById(CAST_PARTS[part].field) : null;
    const faces = castFaces(part, entry, field ? field.value.trim() : undefined);
    const text = function (q) { const el = row && row.querySelector(q); return el ? el.textContent.trim() : ''; };
    const who = entry ? part + '|' + entry.id : '', dealt = who !== cast.dealt && !!who && !cast.dive;
    if (cast.dive || !castOpen()) castHopOff();
    if (cast.hop || (dealt && cast.dealt && cast.dealt.split('|')[0] !== part && castHop(part))) {
      if (cast.hopPart !== part) castHop(part);
      castPeeks(part, -1);
      castDecks(part, i, 1);
      return;
    }
    if (cast.deckPart !== part) castDeckVars(part);
    if (dealt && cast.dealt && cast.dealt.split('|')[0] !== part) castPileOff();
    else if (dealt) castToss();
    cast.dealt = cast.dive ? '' : who;
    castPeeks(part, i);
    castDecks(part, i);
    if (dealt) castDeal();
    const nameBox = cast.dive ? castPanel.querySelector('#' + CAST_PARTS[part].editor + ' input[type="text"]') : null;
    const name = (nameBox && nameBox.value.trim()) || text('.card-name') || (entry && entry.name) || '';
    cast.card.querySelector('.p-cast-name').textContent = name;
    cast.card.querySelector('.p-cast-sub').textContent = text('.card-desc');
    cast.card.hidden = !entry;
    if (!entry) { cast.shown = ''; return; }
    const lone = faces.length === 1 && faces[0].letter;
    if (lone) { cast.card.dataset.nopic = ''; cast.card.querySelector('.p-cast-letter').textContent = faces[0].letter; cast.shown = ''; return; }
    delete cast.card.dataset.nopic;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = window.innerWidth, H = window.innerHeight;
    const cw = towerOn() ? prefs.cast.pose[part].cw : 25;
    const ecw = towerOn() ? prefs.cast.pose.edit.cw : 0;
    const small = Math.min(cw / 100 * W, cw * .0168 * H) - 16, big = (ecw ? Math.min(ecw / 100 * W, ecw * .0168 * H) : Math.min(.38 * W, .58 * H)) - 16;
    const key = [part, entry.id, prefs.cast.look, Math.round(small), Math.round(big), dpr, faces.map(function (f) { return f.pic ? f.pic.img.src.length + (f.pic.ok ? 'y' : 'n') : f.letter; }).join('.')].join('|');
    if (key === cast.shown) return;
    const a = castPaint(cast.card.querySelector('.p-cast-look'), faces, prefs.cast.look, small * dpr, small * 1.5 * dpr, false);
    const b = castPaint(cast.card.querySelector('.p-cast-real'), faces, 'asis', big * dpr, big * 1.5 * dpr, false);
    cast.shown = a && b ? key : '';
  }

  function castPileOff() { if (castPanel) castPanel.querySelectorAll('.p-cast-ghost').forEach(function (g) { g.remove(); }); }

  function castHop(part) {
    if (prefs.cast.deal !== 'deck' || calm.matches || !cast.card || cast.dive || !castOpen()) return false;
    const card = cast.card, was = cast.hop, t = tNow(), move = 300 * t;
    const back = card.hidden ? 0 : Math.min(.62 * move, Math.max(40, +prefs.cast.dealMs || 190) * .8 * t);
    clearTimeout(cast.hopT);
    cast.hop = true; cast.hopPart = part;
    castPileOff();
    if (!was) {
      card.classList.remove('p-cast-deal', 'p-cast-draw');
      castPanel.style.setProperty('--p-gather', Math.round(back) + 'ms');
      void card.offsetWidth;
      card.classList.add('p-cast-held');
      if (back) card.classList.add('p-cast-gather');
    }
    if (cast.deckPart !== part) castDeckVars(part);
    cast.hopT = later(function () {
      cast.hop = false; cast.hopPart = '';
      card.classList.remove('p-cast-gather', 'p-cast-held');
      if (cast.deckPart !== cast.part) castDeckVars(cast.part);
      cast.dealt = '';
      try { castShow(); } catch (_) {}
    }, move + 70);
    return true;
  }
  function castHopOff() {
    if (!cast.hop) return;
    clearTimeout(cast.hopT);
    cast.hop = false; cast.hopPart = '';
    if (cast.card) cast.card.classList.remove('p-cast-gather', 'p-cast-held');
  }
  function castToss() {
    const how = prefs.cast.deal;
    if ((how !== 'toss' && how !== 'deck') || calm.matches || !cast.card || cast.card.hidden || !cast.dealt) return;
    let old = Array.from(castPanel.querySelectorAll('.p-cast-ghost'));
    (how === 'toss' ? old : old.slice(0, Math.max(0, old.length - 1))).forEach(function (g) { g.remove(); });
    old = how === 'toss' ? [] : old.slice(-1);
    const ghost = cast.card.cloneNode(true), from = cast.card.querySelectorAll('canvas'), to = ghost.querySelectorAll('canvas');
    ghost.classList.remove('p-cast-deal', 'p-cast-draw', 'p-cast-gather', 'p-cast-held');
    ghost.classList.add('p-cast-ghost');
    from.forEach(function (c, k) { if (c.width > 1 && c.height > 1) { to[k].width = c.width; to[k].height = c.height; try { to[k].getContext('2d').drawImage(c, 0, 0); } catch (_) {} } });
    if (how === 'deck') {
      const n = cityBackLit(cast.dealt.length * 31 + cast.dealt.charCodeAt(cast.dealt.length - 1), 2, cast.lit[cast.part] | 0, 9);
      ghost.classList.add('p-cast-pile');
      ghost.style.setProperty('--p-pile-r', ((n % 9) - 4) * 1.1 + 'deg');
      ghost.style.setProperty('--p-pile-x', ((n * 7 % 11) - 5) * .9 + 'px');
      ghost.style.setProperty('--p-pile-y', ((n * 3 % 7) - 3) * .9 + 'px');
    }
    (old[0] || cast.card).after(ghost);
    if (how === 'toss') later(function () { ghost.remove(); }, 260 * tNow() + 80);
  }
  function castDeal() {
    const how = prefs.cast.deal;
    if ((how !== 'toss' && how !== 'deck') || calm.matches || !cast.card) return;
    [cast.card, cast.burst].forEach(function (el, k) {
      if (!el) return;
      el.classList.remove('p-cast-deal', 'p-cast-draw'); void el.offsetWidth; el.classList.add(how === 'deck' && !k ? 'p-cast-draw' : 'p-cast-deal');
    });
  }

  function castDecks(part, i, more) {
    if (!cast.deck) return;
    const on = prefs.cast.deal === 'deck' && !cast.dive && i >= 0, left = on ? Math.max(0, castList(part).length - 1 - i) + (more || 0) : 0;
    if (cast.deck.hidden !== !on) cast.deck.hidden = !on;
    if (cast.deck.dataset.n !== String(Math.min(5, left))) cast.deck.dataset.n = String(Math.min(5, left));
    if (!on || prefs.cast.deal !== 'deck') { if (prefs.cast.deal !== 'toss') castPileOff(); }
  }

  function castPeeks(part, i) {
    if (!cast.peeks.length) return;
    const on = prefs.cast.fan === 'on' && !cast.dive && i >= 0, all = castList(part), dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = towerOn() ? prefs.cast.pose[part].cw : 25, w = Math.min(cw / 100 * window.innerWidth, cw * .0168 * window.innerHeight) * .6 * dpr;
    cast.peeks.forEach(function (el, k) {
      const entry = on ? all[i + (k ? 1 : -1)] : null;
      if (el.hidden !== !entry) el.hidden = !entry;
      if (!entry) { el.dataset.k = ''; return; }
      const faces = castFaces(part, entry), key = [part, entry.id, prefs.cast.look, Math.round(w), faces.map(function (f) { return f.pic ? f.pic.img.src.length + (f.pic.ok ? 'y' : 'n') : f.letter; }).join('.')].join('|');
      if (el.dataset.k === key) return;
      el.dataset.k = castPaint(el.firstChild, faces, prefs.cast.look, w, w * 1.5, false) ? key : '';
    });
  }

  const CAST_LOOK_DATA = { btn: 'pCastBtn', nav: 'pCastNav', act: 'pCastAct', actAt: 'pCastActAt', newAt: 'pCastNew', closeAt: 'pCastClose', burst: 'pCastBurst', deal: 'pCastDeal' };
  function castLooks() {
    if (!castPanel) return;
    Object.keys(CAST_LOOK_DATA).forEach(function (k) { const v = String(prefs.cast[k]); if (root.dataset[CAST_LOOK_DATA[k]] !== v) root.dataset[CAST_LOOK_DATA[k]] = v; });
    const st = castPanel.style, set = function (n, v) { if (st.getPropertyValue(n) !== v) st.setProperty(n, v); };
    set('--p-nav-x', (+prefs.cast.navX || 0) + 'vw'); set('--p-nav-y', (+prefs.cast.navY || 0) + 'vh');
    set('--p-act-x', (+prefs.cast.actX || 0) + 'vw'); set('--p-act-y', (+prefs.cast.actY || 0) + 'vh');
    set('--p-actp-x', (+prefs.cast.actPX || 0) + 'vw'); set('--p-actp-y', (+prefs.cast.actPY || 0) + 'vh');
    set('--p-close-x', (+prefs.cast.closeX || 0) + 'vw'); set('--p-close-y', (+prefs.cast.closeY || 0) + 'vh');
    set('--p-deal', Math.max(40, +prefs.cast.dealMs || 190) / 1000 + 's');
    const title = castPanel.querySelector('.modal > h2');
    if (title && title.offsetWidth) set('--p-title-w', title.offsetWidth + 'px');
  }

  function castDeckVars(part) {
    const p = castPanel && prefs.cast.pose[part];
    if (!p) return;
    const st = castPanel.style, set = function (n, v) { if (st.getPropertyValue(n) !== v) st.setProperty(n, v); }, num = function (v, or) { return isFinite(+v) ? +v : or; };
    const far = Math.max(0, num(p.dd, 45)) / 100, way = num(p.da, 225) * RAD, flip = p.df, level = flip === 'up' || flip === 'down';
    set('--p-deck-x', String(num(p.dx, -62) / 100)); set('--p-deck-y', String(num(p.dy, 60) / 100)); set('--p-deck-s', String(Math.max(.3, num(p.ds, 62) / 100)));
    set('--p-deck-r', num(p.dr, -13) + 'deg');
    set('--p-draw-x', (far * Math.sin(way)).toFixed(4)); set('--p-draw-y', (-far * Math.cos(way)).toFixed(4));
    set('--p-flip-x', level ? '1' : '0'); set('--p-flip-y', level ? '0' : '1');
    set('--p-flip-a', flip === 'right' || flip === 'up' ? '-180deg' : '180deg');
    set('--p-rear-sx', level ? '1' : '-1'); set('--p-rear-sy', level ? '-1' : '1');
    if (root.dataset.pCastPull !== (far > .005 ? 'on' : 'off')) root.dataset.pCastPull = far > .005 ? 'on' : 'off';
    cast.deckPart = part;
  }

  function castChips(part) {
    const all = castList(part), dpr = Math.min(2, window.devicePixelRatio || 1);
    castRows(part).forEach(function (row, i) {
      const av = row.querySelector('.card-avatar'), entry = all[i];
      if (!av || !entry) return;
      const faces = castFaces(part, entry), hues = prefs.cast.chip === 'hues', tint = hues ? castHue(i) : null, tone = tint ? 'rgb(' + tint.join(',') + ')' : '';
      if (av.style.getPropertyValue('--p-chip-c') !== tone) { if (tone) av.style.setProperty('--p-chip-c', tone); else av.style.removeProperty('--p-chip-c'); }
      if (!faces.some(function (f) { return f.pic; })) return;
      const key = prefs.cast.chip + '|' + tone + '|' + dpr + '|' + faces.map(function (f) { return f.pic ? f.pic.img.src.length + (f.pic.ok ? 'y' : 'n') : f.letter; }).join('.');
      let chip = av.querySelector(':scope > canvas.p-cast-chip');
      if (chip && chip.dataset.k === key) return;
      if (!chip) { chip = document.createElement('canvas'); chip.className = 'p-cast-chip'; chip.setAttribute('aria-hidden', 'true'); av.appendChild(chip); }
      if (castPaint(chip, faces, hues ? 'wash' : prefs.cast.chip, 76 * dpr, 58 * dpr, true, tint)) { chip.dataset.k = key; av.classList.add('p-cast-chipped'); }
    });
  }

  function castKnobsAt() {
    const at = prefs.cast.knobsAt;
    if (!cast.knobs) return;
    if (!at) { ['left', 'top', 'right', 'bottom', 'max-height'].forEach(function (n) { cast.knobs.style.removeProperty(n); }); return; }
    const x = Math.max(0, Math.min(window.innerWidth - (cast.knobs.offsetWidth || 300), at[0])), y = Math.max(0, Math.min(window.innerHeight - 34, at[1]));
    const st = cast.knobs.style;
    st.left = x + 'px'; st.top = y + 'px'; st.right = 'auto'; st.bottom = 'auto'; st.maxHeight = Math.max(34, window.innerHeight - y - 8) + 'px';
  }

  const BACK_N = 20, BACK_PITCH = 100, BACK_ROAD = 26;
  const BACK_FOG = 6;
  const BACK_NIGHT = [4, 5, 12];
  const BACK_SKY = [[0, 1], [2, .8], [5, .56], [10, .38], [20, .26], [40, .18]];
  const BACK_SPEED = 12.5;
  const cityBack = { canvas: null, ctx: null, lifeCtx: null, topCtx: null, slabCtx: null, els: [], w: 0, h: 0, s: 1, city: null, stars: null, cam: null, view: null, from: null, to: null, t0: 0, dur: 0, raf: 0, key: '', colour: null,
                 tones: null, toneKey: '', shown: -1, lod: false, slow: false, bare: false, over: 0, lastWhole: 0, fadeRaf: 0, forced: null, exact: false, winPlain: 0, winTrue: 0, restT: 0, pend: 0, lastDraw: 0, ms: 0, drawn: 0, draws: 0, glide: null, run: null, buf: new Float64Array(24),
                 lifeRaf: 0, lifeAt: 0, lifeT: 0, lifeLast: 0, lifeMs: 0, lifeDraws: 0, paceAt: 0, restGap: 0, cars: 0, starsSeen: 0, held: -1, slabWins: 0, slabFloors: null };

  function cityBackCity() {
    if (cityBack.city) return cityBack.city;
    const r = rng(41), rows = [];
    let id = 0;
    for (let iz = -BACK_N; iz < BACK_N; iz++) {
      const row = [];
      for (let ix = -BACK_N; ix < BACK_N; ix++) {
        const x0 = ix * BACK_PITCH + BACK_ROAD / 2, z0 = iz * BACK_PITCH + BACK_ROAD / 2, side = BACK_PITCH - BACK_ROAD;
        const out = Math.hypot(x0 + side / 2, z0 + side / 2), core = Math.exp(-out * out / (430 * 430));
        const lots = [], pick = r();
        if (pick < .05 && core < .5) {  }
        else if (pick < .5) lots.push([x0, z0, x0 + side, z0 + side]);
        else if (pick < .75) { const c = x0 + side * (.4 + r() * .2); lots.push([x0, z0, c - 3, z0 + side], [c + 3, z0, x0 + side, z0 + side]); }
        else { const c = z0 + side * (.4 + r() * .2); lots.push([x0, z0, x0 + side, c - 3], [x0, c + 3, x0 + side, z0 + side]); }
        const builds = lots.map(function (lot) {
          const inx = 2 + r() * 7, inz = 2 + r() * 7;
          let h = 14 + 60 * r() * r();
          if (r() < .1 + .75 * core) h = 70 + r() * (80 + 300 * core);
          const lit = .1 + r() * .3, wide = r() < .35;
          let top = { x0: lot[0] + inx, z0: lot[1] + inz, x1: lot[2] - inx, z1: lot[3] - inz, y0: 0, y1: h, id: id++, lit: lit, wide: wide, win: true };
          const pile = [top];
          if (h > 95) {
            const steps = r() < .55 ? 1 : (r() < .5 ? 2 : 0);
            for (let k = 0; k < steps; k++) {
              const cut = .12 + r() * .12, w = top.x1 - top.x0, d = top.z1 - top.z0;
              top = { x0: top.x0 + w * cut, z0: top.z0 + d * cut, x1: top.x1 - w * cut, z1: top.z1 - d * cut, y0: top.y1, y1: top.y1 + h * (.18 + r() * .2), id: id++, lit: lit, wide: wide, win: true };
              pile.push(top);
            }
            if (r() < .4) { const mx = (top.x0 + top.x1) / 2, mz = (top.z0 + top.z1) / 2; pile.push({ x0: mx - 1.6, z0: mz - 1.6, x1: mx + 1.6, z1: mz + 1.6, y0: top.y1, y1: top.y1 + 22 + r() * 40, id: id++, win: false }); }
          } else if (r() < .6) {
            const w = 5 + r() * 9, d = 5 + r() * 9, hx = top.x0 + 2 + r() * Math.max(1, top.x1 - top.x0 - w - 4), hz = top.z0 + 2 + r() * Math.max(1, top.z1 - top.z0 - d - 4);
            pile.push({ x0: hx, z0: hz, x1: hx + w, z1: hz + d, y0: h, y1: h + 3 + r() * 5, id: id++, win: false });
          }
          return pile;
        });
        row.push({ x0: ix * BACK_PITCH, z0: iz * BACK_PITCH, builds: builds, id: (iz + BACK_N) * 2 * BACK_N + ix + BACK_N });
      }
      rows.push(row);
    }
    return cityBack.city = rows;
  }

  function cityBackStars() {
    if (cityBack.stars) return cityBack.stars;
    const r = rng(77), out = [];
    for (let i = 0; i < 900; i++) {
      const turn = r() * 2 * Math.PI, up = .09 + .91 * r(), level = Math.sqrt(1 - up * up);
      out.push({ x: Math.sin(turn) * level, y: up, z: Math.cos(turn) * level, big: r() < .15, size: r(), tw: r() < .4 ? 1.1 + r() * 3 : 0 });
    }

    for (let i = 0; i < 700; i++) {
      const turn = r() * 2 * Math.PI, up = Math.sin((.5 + 8.5 * r()) * RAD), level = Math.sqrt(1 - up * up);
      out.push({ x: Math.sin(turn) * level, y: up, z: Math.cos(turn) * level, big: r() < .06, size: r() * .8, tw: r() < .4 ? 1.1 + r() * 3 : 0, low: i / 700 });
    }

    const ALL = 12;
    for (let i = 0; i < 900; i++) out[i].rank = i / (900 * ALL);
    for (let i = 900; i < 1600; i++) out[i].rank = (i - 900) / (700 * ALL);
    const lots = [0, 900, 1600], r2 = rng(78), r4 = rng(80), r3 = rng(79);
    for (let i = 900; i < 900 * ALL; i++) {
      const turn = r2() * 2 * Math.PI, up = .09 + .91 * r2(), level = Math.sqrt(1 - up * up);
      out.push({ x: Math.sin(turn) * level, y: up, z: Math.cos(turn) * level, big: r2() < .1, size: r2() * .9, tw: r2() < .4 ? 1.1 + r2() * 3 : 0, rank: i / (900 * ALL) });
    }
    lots.push(out.length);
    for (let i = 700; i < 700 * ALL; i++) {
      const turn = r4() * 2 * Math.PI, up = Math.sin((.5 + 8.5 * r4()) * RAD), level = Math.sqrt(1 - up * up);
      out.push({ x: Math.sin(turn) * level, y: up, z: Math.cos(turn) * level, big: r4() < .06, size: r4() * .8, tw: r4() < .4 ? 1.1 + r4() * 3 : 0, low: r4(), rank: i / (700 * ALL) });
    }
    lots.push(out.length);
    for (let i = 0; i < 2500 * ALL; i++) {
      const turn = r3() * 2 * Math.PI, up = -Math.sin(32 * r3() * RAD), level = Math.sqrt(1 - up * up);
      out.push({ x: Math.sin(turn) * level, y: up, z: Math.cos(turn) * level, big: r3() < .06, size: r3() * .8, tw: r3() < .4 ? 1.1 + r3() * 3 : 0, low: r3(), rank: i / (2500 * ALL), under: true });
    }
    lots.push(out.length);
    cityBack.starLots = lots;
    return cityBack.stars = out;
  }

  function cityBackTones(strength) {
    cityBack.strong = strength;
    const c = cityBack.colour, far = cityBackFar(), key = c.join(',') + '|' + strength + '|' + far.join(',');
    if (cityBack.toneKey === key) return cityBack.tones;
    const dark = [c[0] * .3, c[1] * .14, c[2] * .1 + 8], pale = c.map(function (v) { return v + (255 - v) * .66; });

    const ramp = function (depth, to, lightIs) {
      const out = [], D = Math.min(.97, depth * strength / .55);
      for (let g = 0; g <= BACK_FOG; g++) {
        const fa = g / BACK_FOG * .94, lost = lightIs ? fa * .5 : fa;
        out.push('rgb(' + c.map(function (v, i) { return Math.round(v + (far[i] - v) * lost + (to[i] - v) * D * (1 - fa)); }).join(',') + ')');
      }
      return out;
    };
    cityBack.toneKey = key;
    return cityBack.tones = { roof: ramp(.15, dark), wallA: ramp(.38, dark), wallB: ramp(.58, dark), ground: ramp(.06, dark), lit: ramp(.9, pale, true), edge: ramp(.5, dark),
                              road: ramp(.46, dark), mark: ramp(.42, pale, true), lamp: ramp(.8, pale, true), car: ramp(.9, dark), carTop: ramp(.62, dark) };
  }

  function cityBackLit(id, face, i, j) {
    let h = Math.imul(id + 1, 73856093) ^ Math.imul(face + 1, 19349663) ^ Math.imul(i + 1, 83492791) ^ Math.imul(j + 1, 0x9E3779B1);
    h ^= h >>> 13; h = Math.imul(h, 1274126177);
    return ((h ^ h >>> 16) >>> 0) % 100;
  }

  function cityBackHaze() { const h = +prefs.cast.haze; return Math.max(.04, Math.min(1, (isFinite(h) ? h : 100) / 100)); }

  function cityBackGlow() {
    const g = +prefs.cast.glow, n = Math.min(1, Math.max(0, +prefs.cast.night || 0) / 80), st = Math.min(1, Math.max(0, cityBack.strong === undefined ? 1 : cityBack.strong) * 4);
    return 1 - (1 - Math.max(0, Math.min(1, (isFinite(g) ? g : 100) / 100))) * n * st;
  }
  function cityBackFar() { const k = cityBackGlow(), c = cityBack.colour; return c.map(function (v, i) { return Math.round(v * k + BACK_NIGHT[i] * (1 - k)); }); }
  function cityBackSkyShare(deg) {
    const n = Math.max(0, Math.min(100, +prefs.cast.night || 0)), last = BACK_SKY.length - 1;
    deg /= cityBackHaze();
    let s = BACK_SKY[last][1];
    for (let i = 1; i <= last; i++) {
      if (deg <= BACK_SKY[i][0]) { const a = BACK_SKY[i - 1], b = BACK_SKY[i]; s = a[1] + (b[1] - a[1]) * Math.max(0, deg - a[0]) / (b[0] - a[0]); break; }
    }
    return Math.max(.03, 1 - (1 - s) * n / 80) * cityBackGlow();
  }

  function cityBackCam(part) {
    const p = prefs.cast.pose[part], W = window.innerWidth, H = window.innerHeight, deg = Math.PI / 180;
    const run = H / 2 * Math.tan(p.lean * deg), wrun = H / 2 * Math.tan(p.wl * deg), d = p.bd / 100, h = p.bh / 100, turn = p.bt * deg;
    const l = p.bx / 100 * W, r = l + p.bw / 100 * W, near = p.ws === 'left' ? l : r, far = near + p.ww / 100 * W * (p.ws === 'left' ? -1 : 1);

    const cam = { on: p.bv === 'off' ? 0 : 1, e0: l + run, e1: l - run, s: p.bs / 100,
                  k0: l + run, k1: l - run, k2: r + run, k3: r - run, k4: near + run, k5: near - run, k6: p.ww > 0 ? far + wrun : near + run, k7: p.ww > 0 ? far - wrun : near - run };
    if (p.bv === 'up') {
      Object.assign(cam, { pitch: -(24 + 40 * d) * deg, yaw: .5 + turn, x: 0, y: 3 + 70 * h, z: 0, f: .8, fog0: 80, fog1: 1000 });
    } else if (p.bv === 'street') {

      const edge = p.bx / 100 * W, aim = edge > W / 2 ? edge / 2 : (edge + W) / 2;
      Object.assign(cam, { pitch: (6 + 26 * d) * deg, yaw: Math.atan((edge - aim) / (1.05 * H)) + turn, x: 0, y: 40 + 240 * h, z: -700, f: 1.05, fog0: 150, fog1: 1700 });
    } else {
      const pitch = (24 + 40 * d) * deg, y = 130 + 400 * h, yaw = .55 + turn, away = Math.max(80, Math.min(900, y / Math.tan(pitch)));
      Object.assign(cam, { pitch: pitch, yaw: yaw, x: -Math.sin(yaw) * away, y: y, z: -Math.cos(yaw) * away, f: .95, fog0: 200, fog1: 1500 });
    }
    return cam;
  }
  function cityBackEdges(cam) { return { e0: cam.e0, e1: cam.e1, k0: cam.k0, k1: cam.k1, k2: cam.k2, k3: cam.k3, k4: cam.k4, k5: cam.k5, k6: cam.k6, k7: cam.k7 }; }

  function cityBackAim(cam) {
    const W = window.innerWidth, H = window.innerHeight, lean = Math.atan2(cam.e0 - cam.e1, H) + (cam.roll || 0), ux = -Math.sin(lean), uy = Math.cos(lean);
    const ex = (cam.e0 + cam.e1) / 2, reach = cam.f * H / Math.tan(cam.pitch);
    let along = (W / 2 - ex) * ux;
    if (cam.pitch >= 0) along = Math.max(along, (.56 * H - reach * uy) / uy); else along = Math.min(along, (-.56 * H - reach * uy) / uy);
    return { lean: lean, x: ex + along * ux, y: H / 2 + along * uy, point: [ex + (along + reach) * ux, H / 2 + (along + reach) * uy] };
  }

  function cityBackView(cam) {
    const S = cityBack.s, aim = cityBackAim(cam), lean = aim.lean, f = cam.f * window.innerHeight * S;
    const sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch), sw = Math.sin(cam.yaw), cw = Math.cos(cam.yaw), sr = Math.sin(lean), cr = Math.cos(lean);
    const Fx = sw * cp, Fy = -sp, Fz = cw * cp;
    const Ax = cw, Az = -sw;
    const Bx = Fy * Az, By = Fz * Ax - Fx * Az, Bz = -Fy * Ax;
    return { px: aim.x * S, py: aim.y * S, f: f, lean: lean, vx: aim.point[0] * S, vy: aim.point[1] * S, Fx: Fx, Fy: Fy, Fz: Fz,
             Rx: (cr * Ax + sr * Bx) * f, Ry: sr * By * f, Rz: (cr * Az + sr * Bz) * f,
             Ux: (-sr * Ax + cr * Bx) * f, Uy: cr * By * f, Uz: (-sr * Az + cr * Bz) * f };
  }
  const BACK_TOP = [2, 3, 7, 6], BACK_X0 = [0, 4, 6, 2], BACK_X1 = [1, 5, 7, 3], BACK_Z0 = [0, 1, 3, 2], BACK_Z1 = [4, 5, 7, 6];

  function cityBackSky(ctx, cam, V) {
    if (!(+prefs.cast.night > 0)) return;
    const CW = cityBack.w, CH = cityBack.h, ux = -Math.sin(V.lean), uy = Math.cos(V.lean), c = cityBack.colour;
    const t0 = V.f * Math.tan(cam.pitch);
    const hx = V.px - ux * t0, hy = V.py - uy * t0, far = 4 * (CW + CH), nx = uy, ny = -ux;
    if (cityBackGlow() < .995 && Math.abs(cam.pitch) < 80 * RAD) {
      ctx.beginPath();
      const lap = 2 * cityBack.s;
      ctx.moveTo(hx - nx * far - ux * lap, hy - ny * far - uy * lap); ctx.lineTo(hx + nx * far - ux * lap, hy + ny * far - uy * lap);
      ctx.lineTo(hx + nx * far + ux * far, hy + ny * far + uy * far); ctx.lineTo(hx - nx * far + ux * far, hy - ny * far + uy * far);
      ctx.closePath();
      ctx.fillStyle = 'rgb(' + cityBackFar().join(',') + ')'; ctx.fill();
    }
    let top = -1e9;
    [[0, 0], [CW, 0], [0, CH], [CW, CH]].forEach(function (q) { top = Math.max(top, -((q[0] - V.px) * ux + (q[1] - V.py) * uy)); });
    if (top <= t0) return;
    const stops = [], hz = cityBackHaze();
    BACK_SKY.forEach(function (s) { const a = s[0] * hz * RAD + cam.pitch; if (a < 80 * RAD) stops.push([V.f * Math.tan(a), s[0] * hz]); });
    if (stops.length < 2) return;
    const tEnd = stops[stops.length - 1][0];
    const fade = ctx.createLinearGradient(hx, hy, V.px - ux * tEnd, V.py - uy * tEnd);
    stops.forEach(function (s) { fade.addColorStop(Math.max(0, Math.min(1, (s[0] - t0) / (tEnd - t0))), mixTo(c, BACK_NIGHT, cityBackSkyShare(s[1]))); });
    ctx.beginPath();
    ctx.moveTo(hx - nx * far, hy - ny * far); ctx.lineTo(hx + nx * far, hy + ny * far);
    ctx.lineTo(hx + nx * far - ux * far, hy + ny * far - uy * far); ctx.lineTo(hx - nx * far - ux * far, hy - ny * far - uy * far);
    ctx.closePath();
    ctx.fillStyle = fade; ctx.fill();
  }

  function cityBackDraw(cam, level, soft) {
    const ctx = cityBack.ctx, top = cityBack.topCtx, S = cityBack.s, CW = cityBack.w, CH = cityBack.h, began = performance.now(), NEAR = 1.5;
    if (!(soft >= 0 && soft < 1)) soft = 1;
    ctx.clearRect(0, 0, CW, CH);
    top.clearRect(0, 0, CW, CH);
    cityBack.draws++;
    cityBack.bare = level > 1;
    const show = Math.max(0, Math.min(1, cam.on));
    if (cityBack.shown !== show) { cityBack.els.forEach(function (el) { el.style.opacity = String(show); }); cityBack.shown = show; }
    cityBack.drawn = cityBack.winPlain = cityBack.winTrue = 0;
    cityBack.strong = cam.s;
    const V = cityBack.view = cityBackView(cam);
    cityBackSlabs(cam, V);
    if (show <= 0) { cityBack.lifeCtx.clearRect(0, 0, CW, CH); cityBack.cars = cityBack.starsSeen = 0; cityBack.ms = performance.now() - began; return; }
    const tones = cityBackTones(cam.s), streets = prefs.cast.street !== 'off';
    const px = V.px, py = V.py, Fx = V.Fx, Fy = V.Fy, Fz = V.Fz, Rx = V.Rx, Ry = V.Ry, Rz = V.Rz, Ux = V.Ux, Uy = V.Uy, Uz = V.Uz;
    const C = cityBack.buf, clear = 2 + (cam.clear || 0);
    cityBackSky(ctx, cam, V);

    const trace = function (to, order) {
      let n = 0;
      for (let i = 0; i < 4; i++) {
        const a = order[i] * 3, b = order[(i + 1) % 4] * 3, za = C[a + 2], zb = C[b + 2];
        if (za >= NEAR) { const sx = px + C[a] / za, sy = py - C[a + 1] / za; if (n++) to.lineTo(sx, sy); else to.moveTo(sx, sy); }
        if ((za >= NEAR) !== (zb >= NEAR)) {
          const k = (NEAR - za) / (zb - za), sx = px + (C[a] + (C[b] - C[a]) * k) / NEAR, sy = py - (C[a + 1] + (C[b + 1] - C[a + 1]) * k) / NEAR;
          if (n++) to.lineTo(sx, sy); else to.moveTo(sx, sy);
        }
      }
      if (n) to.closePath();
      return n;
    };

    let big = false;
    const corners = function (b) {
      let front = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const dx = (i & 1 ? b.x1 : b.x0) - cam.x, dy = (i & 2 ? b.y1 : b.y0) - cam.y, dz = (i & 4 ? b.z1 : b.z0) - cam.z;
        const Z = dx * Fx + dy * Fy + dz * Fz, X = dx * Rx + dy * Ry + dz * Rz, Y = dx * Ux + dy * Uy + dz * Uz;
        C[i * 3] = X; C[i * 3 + 1] = Y; C[i * 3 + 2] = Z;
        if (Z >= NEAR) { front++; const sx = px + X / Z, sy = py - Y / Z; if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy; }
      }
      if (!front) return false;
      if (front === 8 && (x1 < 0 || x0 > CW || y1 < 0 || y0 > CH || (x1 - x0 < 1.2 && y1 - y0 < 1.2))) return false;
      big = front < 8 || (x1 - x0) * (y1 - y0) > 420 * S * S;
      return true;
    };
    const haze = function (dx, dy, dz) { return Math.max(0, Math.round((Math.sqrt(dx * dx + dy * dy + dz * dz) - cam.fog0) / (cam.fog1 - cam.fog0) * BACK_FOG)); };

    const wall = function (box, order, a, b, c, len, face, tone, g) {
      top.beginPath();
      if (!trace(top, order)) return;
      top.fillStyle = tone; top.fill();
      if (level > 1 || !big || !box.win) return;
      let nc = Math.floor(len / 5.5), nf = Math.floor((box.y1 - box.y0) / 4.2);
      if (nc < 1 || nf < 1) return;
      a *= 3; b *= 3; c *= 3;
      const za = C[a + 2], zb = C[b + 2], zc = C[c + 2];
      if (za >= NEAR && zb >= NEAR && zc >= NEAR) {
        const ax = C[a] / za, ay = C[a + 1] / za, wide = Math.hypot(C[b] / zb - ax, C[b + 1] / zb - ay), tall = Math.hypot(C[c] / zc - ax, C[c + 1] / zc - ay);
        while (nc > 1 && wide / nc < 4 * S) nc = Math.ceil(nc / 2);
        while (nf > 1 && tall / nf < 4 * S) nf = Math.ceil(nf / 2);
        if (wide / nc < 2.5 * S || tall / nf < 2.5 * S) return;
      }
      while (nc * nf > 900) { if (nf >= nc) nf = Math.ceil(nf / 2); else nc = Math.ceil(nc / 2); }
      const bX = C[b] - C[a], bY = C[b + 1] - C[a + 1], bZ = zb - za, cX = C[c] - C[a], cY = C[c + 1] - C[a + 1], cZ = zc - za;
      const share = box.wide ? .94 : .56, lit = box.lit * 100;

      const zd = zb + zc - za;
      if (za >= NEAR && zb >= NEAR && zc >= NEAR && zd >= NEAR && !cityBack.exact) {
        const Ax = C[a] / za, Ay = C[a + 1] / za, Bx = C[b] / zb, By = C[b + 1] / zb, Cx = C[c] / zc, Cy = C[c + 1] / zc, Dx = (C[b] + cX) / zd, Dy = (C[b + 1] + cY) / zd;
        const off = Math.hypot(Dx - (Bx + Cx - Ax), Dy - (By + Cy - Ay));

        const zs = za + .5 * bZ, zs2 = zc + .5 * bZ, zt = za + .5 * cZ, zt2 = zb + .5 * cZ;
        const es = Math.max(Math.hypot((C[a] + .5 * bX) / zs - (Ax + Bx) / 2, (C[a + 1] + .5 * bY) / zs - (Ay + By) / 2), Math.hypot((C[c] + .5 * bX) / zs2 - (Cx + Dx) / 2, (C[c + 1] + .5 * bY) / zs2 - (Cy + Dy) / 2));
        const et = Math.max(Math.hypot((C[a] + .5 * cX) / zt - (Ax + Cx) / 2, (C[a + 1] + .5 * cY) / zt - (Ay + Cy) / 2), Math.hypot((C[b] + .5 * cX) / zt2 - (Bx + Dx) / 2, (C[b + 1] + .5 * cY) / zt2 - (By + Dy) / 2));
        let ns = Math.min(nc, Math.max(1, Math.ceil(Math.sqrt(es / (.7 * S))))), nt = Math.min(nf, Math.max(1, Math.ceil(Math.sqrt(et / (.7 * S)))));
        while (off / (ns * nt) > 2.6 * S && (ns < nc || nt < nf)) { if ((nc / ns >= nf / nt && ns < nc) || nt >= nf) ns = Math.min(nc, ns * 2); else nt = Math.min(nf, nt * 2); }
        top.fillStyle = tones.lit[g];
        if (soft < 1) top.globalAlpha = soft;
        for (let v = 0; v < nt; v++) {
          const j0 = Math.round(v * nf / nt), j1 = Math.round((v + 1) * nf / nt);
          if (j1 <= j0) continue;
          const t0 = j0 / nf, t1 = j1 / nf, h = .52 / (j1 - j0);
          for (let u = 0; u < ns; u++) {
            const i0 = Math.round(u * nc / ns), i1 = Math.round((u + 1) * nc / ns);
            if (i1 <= i0) continue;
            const s0 = i0 / nc, s1 = i1 / nc;
            const z0 = za + s0 * bZ + t0 * cZ, z1 = za + s1 * bZ + t0 * cZ, z2 = za + s0 * bZ + t1 * cZ, z3 = za + s1 * bZ + t1 * cZ;
            const ax = (C[a] + s0 * bX + t0 * cX) / z0, ay = (C[a + 1] + s0 * bY + t0 * cY) / z0, bx = (C[a] + s1 * bX + t0 * cX) / z1, by = (C[a + 1] + s1 * bY + t0 * cY) / z1;
            const cx = (C[a] + s0 * bX + t1 * cX) / z2, cy = (C[a + 1] + s0 * bY + t1 * cY) / z2, dx = (C[a] + s1 * bX + t1 * cX) / z3, dy = (C[a + 1] + s1 * bY + t1 * cY) / z3;
            if (Math.max(ax, bx, cx, dx) < -px || Math.min(ax, bx, cx, dx) > CW - px || Math.max(ay, by, cy, dy) < py - CH || Math.min(ay, by, cy, dy) > py) continue;
            const ex = (dx - (bx + cx - ax)) / 4, ey = (dy - (by + cy - ay)) / 4, w = share / (i1 - i0), p0 = (1 - share) / 2 - i0;
            let set = false;
            for (let j = j0; j < j1; j++) {
              for (let i = i0; i < i1; i++) {
                if (cityBackLit(box.id, face, i, j) >= lit) continue;
                if (!set) { set = true; top.setTransform(bx - ax + 2 * ex, ay - by - 2 * ey, cx - ax + 2 * ex, ay - cy - 2 * ey, px + ax - ex, py - ay + ey); }
                top.fillRect((i + p0) * w / share, (j + .28 - j0) * h / .52, w, h);
                cityBack.winPlain++;
              }
            }
          }
        }
        top.setTransform(1, 0, 0, 1, 0, 0);
        if (soft < 1) top.globalAlpha = 1;
        return;
      }
      let any = false;
      top.beginPath();
      for (let j = 0; j < nf; j++) {
        const t0 = (j + .28) / nf, t1 = (j + .8) / nf;
        for (let i = 0; i < nc; i++) {
          if (cityBackLit(box.id, face, i, j) >= lit) continue;
          const s0 = (i + (1 - share) / 2) / nc, s1 = (i + (1 + share) / 2) / nc;
          const z00 = za + s0 * bZ + t0 * cZ, z10 = za + s1 * bZ + t0 * cZ, z11 = za + s1 * bZ + t1 * cZ, z01 = za + s0 * bZ + t1 * cZ;
          if (z00 < NEAR || z10 < NEAR || z11 < NEAR || z01 < NEAR) continue;
          top.moveTo(px + (C[a] + s0 * bX + t0 * cX) / z00, py - (C[a + 1] + s0 * bY + t0 * cY) / z00);
          top.lineTo(px + (C[a] + s1 * bX + t0 * cX) / z10, py - (C[a + 1] + s1 * bY + t0 * cY) / z10);
          top.lineTo(px + (C[a] + s1 * bX + t1 * cX) / z11, py - (C[a + 1] + s1 * bY + t1 * cY) / z11);
          top.lineTo(px + (C[a] + s0 * bX + t1 * cX) / z01, py - (C[a + 1] + s0 * bY + t1 * cY) / z01);
          top.closePath();
          any = true; cityBack.winTrue++;
        }
      }
      if (any) { top.fillStyle = tones.lit[g]; if (soft < 1) top.globalAlpha = soft; top.fill(); if (soft < 1) top.globalAlpha = 1; }
    };
    const draw = function (b) {
      if (cam.x > b.x0 - clear && cam.x < b.x1 + clear && cam.z > b.z0 - clear && cam.z < b.z1 + clear && cam.y > b.y0 - clear && cam.y < b.y1 + clear) return;
      const g = haze((b.x0 + b.x1) / 2 - cam.x, (b.y0 + b.y1) / 2 - cam.y, (b.z0 + b.z1) / 2 - cam.z);
      if (g >= BACK_FOG || !corners(b)) return;
      if (cam.x < b.x0) wall(b, BACK_X0, 0, 4, 2, b.z1 - b.z0, 1, tones.wallA[g], g); else if (cam.x > b.x1) wall(b, BACK_X1, 1, 5, 3, b.z1 - b.z0, 2, tones.wallA[g], g);
      if (cam.z < b.z0) wall(b, BACK_Z0, 0, 1, 2, b.x1 - b.x0, 3, tones.wallB[g], g); else if (cam.z > b.z1) wall(b, BACK_Z1, 4, 5, 6, b.x1 - b.x0, 4, tones.wallB[g], g);
      if (cam.y > b.y1) {
        top.beginPath();
        if (trace(top, BACK_TOP)) { top.fillStyle = tones.roof[g]; top.fill(); if (big && level < 2) { top.strokeStyle = tones.edge[g]; if (soft < 1) top.globalAlpha = soft; top.stroke(); if (soft < 1) top.globalAlpha = 1; } }
      }
      cityBack.drawn++;
    };

    const flat = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: 0 };
    const lay = function (x0, z0, x1, z1) {
      flat.x0 = x0; flat.x1 = x1; flat.z0 = z0; flat.z1 = z1;
      return corners(flat) && trace(ctx, BACK_TOP) > 0;
    };

    const gy = -cam.y;
    const dab = function (x0, z0, x1, z1) {
      const ax = x0 - cam.x, bx = x1 - cam.x, az = z0 - cam.z, bz = z1 - cam.z;
      const Z0 = ax * Fx + gy * Fy + az * Fz, Z1 = bx * Fx + gy * Fy + az * Fz, Z2 = bx * Fx + gy * Fy + bz * Fz, Z3 = ax * Fx + gy * Fy + bz * Fz;
      if (Z0 < NEAR || Z1 < NEAR || Z2 < NEAR || Z3 < NEAR) return false;
      const X0 = px + (ax * Rx + gy * Ry + az * Rz) / Z0, Y0 = py - (ax * Ux + gy * Uy + az * Uz) / Z0, X1 = px + (bx * Rx + gy * Ry + az * Rz) / Z1, Y1 = py - (bx * Ux + gy * Uy + az * Uz) / Z1;
      const X2 = px + (bx * Rx + gy * Ry + bz * Rz) / Z2, Y2 = py - (bx * Ux + gy * Uy + bz * Uz) / Z2, X3 = px + (ax * Rx + gy * Ry + bz * Rz) / Z3, Y3 = py - (ax * Ux + gy * Uy + bz * Uz) / Z3;
      const lo = Math.min(X0, X1, X2, X3), hi = Math.max(X0, X1, X2, X3), up = Math.min(Y0, Y1, Y2, Y3), dn = Math.max(Y0, Y1, Y2, Y3);
      if (hi < 0 || lo > CW || dn < 0 || up > CH || (hi - lo < 1.1 && dn - up < 1.1)) return false;
      ctx.moveTo(X0, Y0); ctx.lineTo(X1, Y1); ctx.lineTo(X2, Y2); ctx.lineTo(X3, Y3); ctx.closePath();
      return true;
    };

    const street = function (cell, g) {
      const x0 = cell.x0, z0 = cell.z0, P = BACK_PITCH, half = BACK_ROAD / 2;
      ctx.beginPath();
      let any = false;
      if (g <= 1) {
        for (let s = half + 4; s < P - half - 3; s += 8.8) { if (dab(x0 + s, z0 - .3, x0 + s + 3.6, z0 + .3)) any = true; if (dab(x0 - .3, z0 + s, x0 + .3, z0 + s + 3.6)) any = true; }
      } else {
        if (dab(x0 + half + 3, z0 - .35, x0 + P - half - 3, z0 + .35)) any = true;
        if (dab(x0 - .35, z0 + half + 3, x0 + .35, z0 + P - half - 3)) any = true;
      }
      if (g <= 2) {
        if (g === 0) {
          for (let s = -half + 2.2; s < half - 2; s += 3.2) {
            if (dab(x0 + half + 1.2, z0 + s, x0 + half + 4.4, z0 + s + 1.6)) any = true; if (dab(x0 - half - 4.4, z0 + s, x0 - half - 1.2, z0 + s + 1.6)) any = true;
            if (dab(x0 + s, z0 + half + 1.2, x0 + s + 1.6, z0 + half + 4.4)) any = true; if (dab(x0 + s, z0 - half - 4.4, x0 + s + 1.6, z0 - half - 1.2)) any = true;
          }
        } else {
          if (dab(x0 + half + 1.4, z0 - half + 2, x0 + half + 3.4, z0 + half - 2)) any = true; if (dab(x0 - half - 3.4, z0 - half + 2, x0 - half - 1.4, z0 + half - 2)) any = true;
          if (dab(x0 - half + 2, z0 + half + 1.4, x0 + half - 2, z0 + half + 3.4)) any = true; if (dab(x0 - half + 2, z0 - half - 3.4, x0 + half - 2, z0 - half - 1.4)) any = true;
        }
      }
      if (any) { ctx.fillStyle = tones.mark[g]; ctx.fill(); }

      const mx = x0 + P / 2 - cam.x, mz = z0 + P / 2 - cam.z, Z = mx * Fx - cam.y * Fy + mz * Fz;
      if (Z > 20) {
        const r = Math.max(.75 * S, 1.1 * V.f / Z), in0 = half - 1.2, in1 = P - half + 1.2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const lx = x0 + (i < 3 ? in0 + (in1 - in0) * i / 2 : i < 5 ? (i === 3 ? in0 : in1) : in0 + (in1 - in0) * (i - 5) / 2), lz = z0 + (i < 3 ? in0 : i < 5 ? P / 2 : in1);
          const dx = lx - cam.x, dz = lz - cam.z, z = dx * Fx - cam.y * Fy + dz * Fz;
          if (z < NEAR) continue;
          ctx.rect(px + (dx * Rx - cam.y * Ry + dz * Rz) / z - r, py - (dx * Ux - cam.y * Uy + dz * Uz) / z - r, 2 * r, 2 * r);
        }
        ctx.fillStyle = tones.lamp[g]; ctx.fill();
      }
      if (g > 1) return;

      ctx.beginPath();
      any = false;
      for (let side = 0; side < 2; side++) {
        const off = (side ? 1 : -1) * (half - 1.9);
        for (let n = 0; n < 11; n++) {
          const s = half + 3.5 + n * 6.1;
          if (cityBackLit(cell.id, side, n, 21) < 52 && dab(x0 + s, z0 + off - .95, x0 + s + 4.5, z0 + off + .95)) any = true;
          if (cityBackLit(cell.id, side, n, 22) < 52 && dab(x0 + off - .95, z0 + s, x0 + off + .95, z0 + s + 4.5)) any = true;
        }
      }
      if (any) { ctx.fillStyle = tones.car[g]; ctx.fill(); }
    };
    top.lineWidth = Math.max(1, S); top.lineJoin = 'round';

    const rows = cityBackCity(), n = rows.length, mine = Math.floor(cam.x / BACK_PITCH) + BACK_N, myRow = Math.floor(cam.z / BACK_PITCH) + BACK_N, order = [], across = [];
    for (let k = 0; k < n; k++) { order.push(k); across.push(k); }
    order.sort(function (a, b) { return Math.abs(b - myRow) - Math.abs(a - myRow); });
    across.sort(function (a, b) { return Math.abs(b - mine) - Math.abs(a - mine); });
    const reach = cam.fog1 + BACK_PITCH;
    for (let j = 0; j < n; j++) {
      const row = rows[order[j]];
      for (let i = 0; i < n; i++) {
        const cell = row[across[i]], mx = cell.x0 + BACK_PITCH / 2 - cam.x, mz = cell.z0 + BACK_PITCH / 2 - cam.z;
        if (mx * mx + mz * mz > reach * reach) continue;
        const zLow = mx * Fx - cam.y * Fy + mz * Fz;
        if (zLow < -90 && zLow + 700 * Fy < -90) continue;
        const g = haze(mx, -cam.y, mz);
        if (g < BACK_FOG && cam.y > 0) {
          if (streets) {
            ctx.beginPath();
            if (lay(cell.x0 - BACK_ROAD / 2, cell.z0 - BACK_ROAD / 2, cell.x0 + BACK_PITCH - BACK_ROAD / 2, cell.z0 + BACK_PITCH - BACK_ROAD / 2)) { ctx.fillStyle = tones.road[g]; ctx.fill(); }
          }
          ctx.beginPath();
          if (lay(cell.x0 + BACK_ROAD / 2, cell.z0 + BACK_ROAD / 2, cell.x0 + BACK_PITCH - BACK_ROAD / 2, cell.z0 + BACK_PITCH - BACK_ROAD / 2)) { ctx.fillStyle = tones.ground[g]; ctx.fill(); }
          if (streets && !level && g <= 3) { if (soft < 1) ctx.globalAlpha = soft; street(cell, g); if (soft < 1) ctx.globalAlpha = 1; }
        }
        const builds = cell.builds;
        for (let k = 0; k < builds.length; k++) {

          let pile = builds[k];
          if (builds.length === 2) {
            const a = builds[0][0], b = builds[1][0];
            const da = Math.hypot((a.x0 + a.x1) / 2 - cam.x, (a.z0 + a.z1) / 2 - cam.z), db = Math.hypot((b.x0 + b.x1) / 2 - cam.x, (b.z0 + b.z1) / 2 - cam.z);
            pile = builds[(da >= db) === (k === 0) ? 0 : 1];
          }
          if (cam.y > pile[0].y1) for (let t = 0; t < pile.length; t++) draw(pile[t]); else for (let t = pile.length - 1; t >= 0; t--) draw(pile[t]);
        }
      }
    }
    cityBackLife(cam, V);
    cityBack.ms = performance.now() - began;
  }

  function cityBackLife(cam, V) {
    const ctx = cityBack.lifeCtx, S = cityBack.s, CW = cityBack.w, CH = cityBack.h, began = performance.now();
    const rate = calm.matches || prefs.cast.street === 'off' ? 0 : Math.max(0, +prefs.cast.traffic || 0) / 50;
    if (cityBack.lifeLast && cityBack.held < 0) cityBack.lifeT += Math.min(.1, (began - cityBack.lifeLast) / 1000) * rate;
    cityBack.lifeLast = began;
    const T = cityBack.held >= 0 ? cityBack.held : cityBack.lifeT;
    ctx.clearRect(0, 0, CW, CH);
    cityBack.lifeDraws++;
    cityBack.cars = cityBack.starsSeen = cityBack.starsUnder = 0;
    if (!(cam.on > 0)) return;
    const px = V.px, py = V.py, Fx = V.Fx, Fy = V.Fy, Fz = V.Fz, Rx = V.Rx, Ry = V.Ry, Rz = V.Rz, Ux = V.Ux, Uy = V.Uy, Uz = V.Uz, c = cityBack.colour;

    if (+prefs.cast.night > 0) {
      const stars = cityBackStars(), clock = calm.matches || cityBack.held >= 0 ? 0 : began / 1000;
      ctx.fillStyle = mixTo(c, [255, 255, 255], .22);
      const lowOut = Math.max(0, Math.min(100, isFinite(+prefs.cast.starsLow) ? +prefs.cast.starsLow : 50)) / 100;
      const many = Math.max(0, Math.min(1200, isFinite(+prefs.cast.stars) ? +prefs.cast.stars : 300)) / 1200;
      const edge = BACK_N * BACK_PITCH, past = cam.fog1 + 40;
      const lots = cityBack.starLots;
      let lot = 0;
      for (let i = 0; i < stars.length; i++) {
        while (i >= lots[lot + 1]) lot++;
        const s = stars[i];
        if (s.rank >= many) { i = lots[lot + 1] - 1; continue; }
        if (s.low >= lowOut) continue;
        const Z = s.x * Fx + s.y * Fy + s.z * Fz;
        if (Z < .08) continue;
        const sx = px + (s.x * Rx + s.y * Ry + s.z * Rz) / Z, sy = py - (s.x * Ux + s.y * Uy + s.z * Uz) / Z;
        if (sx < -8 || sx > CW + 8 || sy < -8 || sy > CH + 8) continue;
        let a = Math.min(1, Math.max(0, (.86 - cityBackSkyShare(Math.asin(s.y) / RAD)) / .4));
        if (s.under) {
          if (!(cam.y > 0)) continue;
          const t = cam.y / -s.y, gx = cam.x + s.x * t, gz = cam.z + s.z * t;
          if (Math.abs(gx) < edge && Math.abs(gz) < edge) a *= Math.min(1, (t - past) / 160);
        }
        if (a <= .02) continue;
        if (s.tw && clock) a *= [1, .62, .34][cityBackLit(i, 3, Math.floor(clock / s.tw), 11) % 3];
        ctx.globalAlpha = a;
        if (s.big) {
          const r = (3.4 + 3.2 * s.size) * S, q = r * .2;
          ctx.beginPath();
          ctx.moveTo(sx, sy - r); ctx.lineTo(sx + q, sy - q); ctx.lineTo(sx + r, sy); ctx.lineTo(sx + q, sy + q); ctx.lineTo(sx, sy + r); ctx.lineTo(sx - q, sy + q); ctx.lineTo(sx - r, sy); ctx.lineTo(sx - q, sy - q);
          ctx.closePath(); ctx.fill();
        } else { const r = (1.6 + 1.5 * s.size) * S; ctx.fillRect(sx - r / 2, sy - r / 2, r, r); }
        cityBack.starsSeen++;
        if (s.under) cityBack.starsUnder++;
      }
      ctx.globalAlpha = 1;
    }

    if (prefs.cast.street !== 'off' && cam.y > 0) {
      const tones = cityBackTones(cam.s), P = BACK_PITCH, SLOTS = 2 * BACK_N, edge = BACK_N * P;
      const range = Math.min(cam.fog0 + (cam.fog1 - cam.fog0) * .7, 1100), base = BACK_SPEED * T;

      const heap = function () { return { n: 0, q: new Float32Array(1536) }; };
      const keep = function (h, a, b, c2, d, e, f) {
        if (h.n + 6 > h.q.length) { const q = new Float32Array(h.q.length * 2); q.set(h.q); h.q = q; }
        const q = h.q, n = h.n; q[n] = a; q[n + 1] = b; q[n + 2] = c2; q[n + 3] = d; q[n + 4] = e; q[n + 5] = f; h.n = n + 6;
      };
      const bodies = [], tops = [], heads = [], dots = [], tails = heap(), beams = [];
      for (let g = 0; g < BACK_FOG; g++) { bodies.push(null); tops.push(null); heads.push(null); dots.push(null); }
      const Q = new Float64Array(8);

      const part = function (h, cx, cz, ax, az, a0, a1, w, y) {
        const dy = y - cam.y;
        for (let i = 0; i < 3; i++) {
          const al = i === 1 ? a1 : a0, ac = i === 2 ? w : -w;
          const dx = cx + ax * al - az * ac - cam.x, dz = cz + az * al + ax * ac - cam.z, Z = dx * Fx + dy * Fy + dz * Fz;
          if (Z < 2) return;
          Q[i * 2] = px + (dx * Rx + dy * Ry + dz * Rz) / Z; Q[i * 2 + 1] = py - (dx * Ux + dy * Uy + dz * Uz) / Z;
        }
        keep(h, Q[2] - Q[0], Q[3] - Q[1], Q[4] - Q[0], Q[5] - Q[1], Q[0], Q[1]);
      };
      const cone = function (cx, cz, ax, az) {
        for (let i = 0; i < 4; i++) {
          const al = i === 0 || i === 3 ? 3 : 11, ac = (i < 2 ? -1 : 1) * (i === 0 || i === 3 ? .9 : 2.6);
          const dx = cx + ax * al - az * ac - cam.x, dz = cz + az * al + ax * ac - cam.z, Z = dx * Fx - cam.y * Fy + dz * Fz;
          if (Z < 2) return;
          Q[i * 2] = px + (dx * Rx - cam.y * Ry + dz * Rz) / Z; Q[i * 2 + 1] = py - (dx * Ux - cam.y * Uy + dz * Uz) / Z;
        }
        beams.push(Q[0], Q[1], Q[2], Q[3], Q[4], Q[5], Q[6], Q[7]);
      };
      let cars = 0;
      for (let axis = 0; axis < 2; axis++) {
        const camAlong = axis ? cam.z : cam.x, camAcross = axis ? cam.x : cam.z, phase = axis ? P / 2 : 0;
        const k0 = Math.max(-BACK_N, Math.ceil((camAcross - range) / P)), k1 = Math.min(BACK_N, Math.floor((camAcross + range) / P));
        for (let k = k0; k <= k1; k++) {
          const lat = k * P - camAcross, half = Math.sqrt(Math.max(0, range * range - lat * lat));
          for (let lane = 0; lane < 4; lane++) {
            const dir = lane < 2 ? 1 : -1, off = (lane & 1 ? 7.6 : 3.3) * (axis ? dir : -dir);
            const run = (base + phase) * dir, shift = ((run % P) + P) % P, turns = Math.floor(run / P);
            const m0 = Math.ceil((camAlong - half - shift) / P), m1 = Math.floor((camAlong + half - shift) / P);
            for (let m = m0; m <= m1; m++) {
              const mid = m * P + shift;
              if (mid < -edge || mid > edge) continue;
              const pick = cityBackLit(axis * 64 + k + 32, lane, (((m - turns) % SLOTS) + SLOTS) % SLOTS, 7), count = pick < 26 ? 0 : pick < 56 ? 1 : pick < 82 ? 2 : 3;
              for (let q = 0; q < count; q++) {
                const along = mid + (q - (count - 1) / 2) * 7.2 * dir, cx = axis ? k * P + off : along, cz = axis ? along : k * P + off;
                const dx = cx - cam.x, dz = cz - cam.z, Z = dx * Fx - cam.y * Fy + dz * Fz;
                if (Z < 4) continue;
                const sx = px + (dx * Rx - cam.y * Ry + dz * Rz) / Z, sy = py - (dx * Ux - cam.y * Uy + dz * Uz) / Z;
                if (sx < -40 || sx > CW + 40 || sy < -40 || sy > CH + 40) continue;
                const g = Math.max(0, Math.round((Math.sqrt(dx * dx + cam.y * cam.y + dz * dz) - cam.fog0) / (cam.fog1 - cam.fog0) * BACK_FOG));
                const len = 4.6 * V.f / Z;
                if (g >= BACK_FOG - 1 || len < 1.2 * S) continue;
                cars++;
                const ax = axis ? 0 : dir, az = axis ? dir : 0;
                if (!bodies[g]) { bodies[g] = heap(); tops[g] = heap(); heads[g] = heap(); dots[g] = heap(); }
                if (len < 6 * S) {
                  const r = Math.max(1.3 * S, len * .5), fx = cx + ax * 2.6 - cam.x, fz = cz + az * 2.6 - cam.z, fZ = fx * Fx - cam.y * Fy + fz * Fz;
                  keep(dots[g], sx - r / 2, sy - r / 2, r, fZ > 2 ? px + (fx * Rx - cam.y * Ry + fz * Rz) / fZ - .6 * S : -99, fZ > 2 ? py - (fx * Ux - cam.y * Uy + fz * Uz) / fZ - .6 * S : -99, 0);
                  continue;
                }
                part(bodies[g], cx, cz, ax, az, -2.3, 2.3, .95, 0);
                if (len > 15 * S) part(tops[g], cx, cz, ax, az, -1.5, .7, .8, 1.35);
                part(heads[g], cx, cz, ax, az, 2.3, 2.85, .9, .5);
                part(tails, cx, cz, ax, az, -2.7, -2.3, .9, .5);
                if (len > 8 * S && g < 3) cone(cx, cz, ax, az);
              }
            }
          }
        }
      }
      const put = function (h) { const q = h.q; for (let i = 0; i < h.n; i += 6) { ctx.setTransform(q[i], q[i + 1], q[i + 2], q[i + 3], q[i + 4], q[i + 5]); ctx.fillRect(0, 0, 1, 1); } };
      ctx.globalAlpha = .2; ctx.fillStyle = tones.lit[0];
      for (let i = 0; i < beams.length; i += 8) { ctx.beginPath(); ctx.moveTo(beams[i], beams[i + 1]); ctx.lineTo(beams[i + 2], beams[i + 3]); ctx.lineTo(beams[i + 4], beams[i + 5]); ctx.lineTo(beams[i + 6], beams[i + 7]); ctx.closePath(); ctx.fill(); }
      ctx.globalAlpha = 1;
      for (let g = 0; g < BACK_FOG; g++) { if (bodies[g]) { ctx.fillStyle = tones.car[g]; put(bodies[g]); } }
      for (let g = 0; g < BACK_FOG; g++) { if (tops[g]) { ctx.fillStyle = tones.carTop[g]; put(tops[g]); } }
      for (let g = 0; g < BACK_FOG; g++) { if (heads[g]) { ctx.fillStyle = tones.lit[g]; put(heads[g]); } }
      ctx.fillStyle = 'rgb(' + c.join(',') + ')'; put(tails);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let g = 0; g < BACK_FOG; g++) {
        const h = dots[g];
        if (!h) continue;
        ctx.fillStyle = tones.car[g];
        for (let i = 0; i < h.n; i += 6) ctx.fillRect(h.q[i], h.q[i + 1], h.q[i + 2], h.q[i + 2]);
        ctx.fillStyle = tones.lit[g];
        for (let i = 0; i < h.n; i += 6) if (h.q[i + 3] > -90) ctx.fillRect(h.q[i + 3], h.q[i + 4], 1.2 * S, 1.2 * S);
      }
      cityBack.cars = cars;
    }
    cityBack.lifeMs += (performance.now() - began - cityBack.lifeMs) * .15;
  }

  function cityBackLives() {
    const cam = cityBack.cam;
    return alive && !calm.matches && !!cam && cam.on > 0 && !!cityBack.lifeCtx && castOpen() && towerOn() && !cast.dive && cityBack.held < 0 &&
           ((prefs.cast.street !== 'off' && +prefs.cast.traffic > 0) || +prefs.cast.night > 0);
  }
  function cityBackLifeStep(now) {
    cityBack.lifeRaf = 0;
    if (!cityBackLives()) return;
    cityBack.lifeRaf = requestAnimationFrame(cityBackLifeStep);

    if (cityBack.paceAt && !cityBack.raf && !document.hidden) { const gap = now - cityBack.paceAt; if (gap > 0 && gap < 250) cityBack.restGap = cityBack.restGap ? cityBack.restGap + (gap - cityBack.restGap) * .04 : gap; }
    cityBack.paceAt = now;
    if (cityBack.raf || cityBack.pend || document.hidden || now - cityBack.lifeAt < 32 || !cityBack.view) return;
    cityBack.lifeAt = now;
    cityBackLife(cityBack.cam, cityBack.view);
  }
  function cityBackLifeOn() { if (!cityBack.lifeRaf && cityBackLives()) cityBack.lifeRaf = requestAnimationFrame(cityBackLifeStep); }

  function cityBackSlabs(cam, V) {
    const ctx = cityBack.slabCtx, S = cityBack.s, CW = cityBack.w, CH = cityBack.h;
    ctx.clearRect(0, 0, CW, CH);
    cityBack.slabWins = cityBack.slabFrames = 0; cityBack.slabFloors = null; cityBack.slabWinTall = cityBack.slabWinWide = 0;
    if (prefs.cast.slabs !== 'building') return;
    const c = cityBack.colour, dark = [c[0] * .3, c[1] * .14, c[2] * .1 + 8], pale = c.map(function (v) { return v + (255 - v) * .66; }), vw = window.innerWidth / 100 * S;
    const k = [cam.k0 * S, cam.k1 * S, cam.k2 * S, cam.k3 * S, cam.k4 * S, cam.k5 * S, cam.k6 * S, cam.k7 * S];
    const strip = function (a0, a1, b0, b1, fill) {
      ctx.beginPath(); ctx.moveTo(a0, 0); ctx.lineTo(b0, 0); ctx.lineTo(b1, CH); ctx.lineTo(a1, CH); ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    };
    const white = Math.abs(k[6] - k[4]) + Math.abs(k[7] - k[5]) > 1.5, side = !white || k[6] + k[7] >= k[4] + k[5] ? 1 : -1;

    const e0 = white ? k[4] : k[2], e1 = white ? k[5] : k[3];
    const len = Math.hypot(e1 - e0, CH), ux = (e1 - e0) / len, uy = CH / len, nx = uy, ny = -ux, mx = (e0 + e1) / 2, my = CH / 2;

    const reach = len / 2, unit = Math.min(window.innerWidth, 1.5 * window.innerHeight) / 100 * S;
    const num = function (v, or, lo, hi) { v = +v; return Math.max(lo, Math.min(hi, isFinite(v) && v > 0 ? v : or)); };
    const winW = Math.max(9 * S, num(prefs.cast.winW, 16, 1, 80) * unit), winH = Math.max(9 * S, num(prefs.cast.winH, 36, 1, 160) * unit), gap = num(prefs.cast.winGap, 60, 5, 400) / 100;

    const sh = Math.max(0, Math.min(100, isFinite(+prefs.cast.shrink) ? +prefs.cast.shrink : 20)), ratio = Math.sqrt(1 + Math.pow(sh / 100, 1.6) * 23);
    const sign = (V.vx - mx) * ux + (V.vy - my) * uy < 0 ? -1 : 1, far0 = ratio < 1.01 ? reach * 200 : reach * (ratio + 1) / (ratio - 1), tall0 = winH * (1 + gap);
    const K = far0 * far0 / tall0;
    const at = function (j) { const q = 1 / far0 + j / K; return sign * (far0 - (q > 1e-7 ? 1 / q : 1e7)); };
    const jOf = function (s) { return K * (1 / Math.max(far0 * .2, far0 - sign * s) - 1 / far0); };

    const down = cam.pitch >= 0, v0 = (1 - 1 / (1 + gap)) / 2, v1 = 1 - v0;

    const hx = mx - ux * V.f * Math.tan(cam.pitch), hy = my - uy * V.f * Math.tan(cam.pitch), spread = V.f / Math.cos(cam.pitch);
    const face = function (a0, a1, b0, b1, dirn, turn, id, wallTone, dimTone, litTone, litShare, sillTone, frameTone) {
      ctx.save();
      strip(a0, a1, b0, b1, null);
      ctx.clip();
      ctx.fillStyle = wallTone; ctx.fillRect(Math.min(a0, a1, b0, b1) - 2, 0, Math.abs(Math.max(a0, a1, b0, b1) - Math.min(a0, a1, b0, b1)) + 4, CH);
      const wide = Math.abs(((b0 + b1) - (a0 + a1)) / 2 * uy), cols = Math.max(1, Math.round(wide / (winW * (1 + gap))));
      const h0 = (1 - Math.min(.86, winW * cols / wide)) / 2, h1 = 1 - h0;
      const zx = hx + nx * dirn * spread / Math.tan(turn * RAD), zy = hy + ny * dirn * spread / Math.tan(turn * RAD);
      const rise = Math.abs((zy - my) / (zx - mx || 1)) * wide + reach * .05;
      const j0 = Math.floor(Math.min(jOf(-reach - rise), jOf(reach + rise))) - 1, j1 = Math.ceil(Math.max(jOf(-reach - rise), jOf(reach + rise))) + 1;
      const dim = new Path2D(), lit = new Path2D(), bars = new Path2D(), sills = new Path2D();
      let wins = 0;

      const cross = function (a, b, out, o) {
        const tx = a0 + (b0 - a0) * a / cols, bx = a1 + (b1 - a1) * a / cols, cxv = bx - tx, cyv = CH;
        const s = at(b), qx = mx + ux * s, qy = my + uy * s, dx = zx - qx, dy = zy - qy;
        const t = ((qx - tx) * dy - qy * dx) / (cxv * dy - cyv * dx);
        out[o] = tx + cxv * t; out[o + 1] = cyv * t;
      };
      const B = new Float64Array(8);
      const quad = function (to, x0, y0, x1, y1) {
        cross(x0, y0, B, 0); cross(x1, y0, B, 2); cross(x1, y1, B, 4); cross(x0, y1, B, 6);
        to.moveTo(B[0], B[1]); to.lineTo(B[2], B[3]); to.lineTo(B[4], B[5]); to.lineTo(B[6], B[7]); to.closePath();
      };
      for (let j = j0; j <= j1; j++) {
        if (Math.abs(at(j + 1) - at(j)) < 5 * S) continue;
        for (let i = 0; i < cols; i++) {
          cross(i + h0, j + v0, B, 0); cross(i + h1, j + v0, B, 2); cross(i + h1, j + v1, B, 4); cross(i + h0, j + v1, B, 6);
          if (Math.max(B[1], B[3], B[5], B[7]) < 0 || Math.min(B[1], B[3], B[5], B[7]) > CH) continue;
          const path = cityBackLit(id, 5, i, j + 4000) < litShare ? lit : dim;
          path.moveTo(B[0], B[1]); path.lineTo(B[2], B[3]); path.lineTo(B[4], B[5]); path.lineTo(B[6], B[7]); path.closePath();
          wins++;
          const tallPx = Math.hypot(B[6] - B[0], B[7] - B[1]), widePx = Math.hypot(B[2] - B[0], B[3] - B[1]);
          if (tallPx > 30 * S) {

            cityBack.slabFrames++;
            const fy = Math.min(.02, 3.4 * S / tallPx) * (v1 - v0) / .56, fx = fy * tallPx / (widePx || 1) * (h1 - h0) / ((v1 - v0) || 1);
            quad(bars, i + h0, j + v0, i + h0 + fx, j + v1); quad(bars, i + h1 - fx, j + v0, i + h1, j + v1);
            quad(bars, i + h0, j + v0, i + h1, j + v0 + fy); quad(bars, i + h0, j + v1 - fy, i + h1, j + v1);
            if (widePx > 26 * S) quad(bars, i + .5 - fx / 2, j + v0, i + .5 + fx / 2, j + v1);
            const skyEnd = down ? v0 : v1, to = down ? 1 : -1, span = v1 - v0;
            const across = tallPx > widePx * 2.3 ? [.24, .62] : tallPx > widePx * .8 ? [.34] : [];
            across.forEach(function (q) { const y = skyEnd + to * span * q; quad(bars, i + h0, j + y - fy / 2, i + h1, j + y + fy / 2); });
            const sx = (h1 - h0) * .07, sy = Math.min(span * .09, (1 - span) * .4), g0 = down ? v1 : v0 - sy;
            quad(sills, i + h0 - sx, j + g0, i + h1 + sx, j + g0 + sy);
          }
          if (id === 9002 && i === 0) { const tall = Math.abs(at(j + 1) - at(j)) / S, f = cityBack.slabFloors || (cityBack.slabFloors = [tall, tall]); if (tall < f[0]) f[0] = tall; if (tall > f[1]) f[1] = tall; }
          if (id === 9002 && i === 0 && tallPx / S > (cityBack.slabWinTall || 0)) { cityBack.slabWinTall = tallPx / S; cityBack.slabWinWide = widePx / S; }
        }
      }
      ctx.fillStyle = dimTone; ctx.fill(dim);
      ctx.fillStyle = litTone; ctx.fill(lit);
      ctx.fillStyle = frameTone; ctx.fill(bars);
      ctx.fillStyle = sillTone; ctx.fill(sills);
      ctx.restore();
      cityBack.slabWins += wins;
    };

    if (white) {
      if (side > 0) strip(k[6] + 9 * S, k[7] + 9 * S, k[6] + 9 * S + 1.25 * vw, k[7] + 9 * S + 1.25 * vw, 'rgba(0,0,0,.32)');
      strip(k[6] - side * S, k[7] - side * S, k[6] + 9 * side * S, k[7] + 9 * side * S, '#0a0a0a');
      face(k[4], k[5], k[6], k[7], side, 30, 9001, mixTo(c, pale, .3), mixTo(c, dark, .42), mixTo(c, dark, .93), 22, mixTo(c, dark, .7), mixTo(c, dark, .18));
    }
    strip(k[2] + 6 * S, k[3] + 6 * S, k[2] + 6 * S + 1.7 * vw, k[3] + 6 * S + 1.7 * vw, 'rgba(0,0,0,.32)');
    strip(k[2] - S, k[3] - S, k[2] + 6 * S, k[3] + 6 * S, mixTo(c, [5, 6, 10], .38));
    const deep = [dark[0] * .5 + 4, dark[1] * .5 + 4, dark[2] * .5 + 5];
    if (white && side < 0) face(k[0], k[1], k[2], k[3], 1, 12, 9002, mixTo(c, deep, .05), mixTo(c, deep, .2), mixTo(c, pale, .12), 17, mixTo(c, deep, .34), mixTo(c, deep, .5));
    else face(k[2], k[3], k[0], k[1], -1, 12, 9002, mixTo(c, deep, .05), mixTo(c, deep, .2), mixTo(c, pale, .12), 17, mixTo(c, deep, .34), mixTo(c, deep, .5));
  }
  function cityBackEase(t) {
    let u = t;
    for (let i = 0; i < 6; i++) {
      const x = .9 * u * (1 - u) * (1 - u) + .9 * u * u * (1 - u) + u * u * u - t, slope = .9 * (1 - u) * (1 - u) + 2.1 * u * u;
      u = Math.max(0, Math.min(1, u - x / (slope || 1e-6)));
    }
    return 2.4 * u * (1 - u) * (1 - u) + 3 * u * u * (1 - u) + u * u * u;
  }

  function cityBackCost() {
    const ms = cityBack.ms;
    cityBack.slow = cityBack.forced !== null ? cityBack.forced : !!cityBack.lastWhole && Math.min(ms, cityBack.lastWhole) > 13;
    cityBack.lastWhole = ms;
  }
  function cityBackSettle(cam) {
    cancelAnimationFrame(cityBack.fadeRaf); cityBack.fadeRaf = 0;
    if (!cityBack.bare || calm.matches || !(cam.on > 0)) { cityBackDraw(cam, 0); if (cam.on > 0) cityBackCost(); return; }
    const t0 = performance.now();
    const step = function (now) {
      cityBack.fadeRaf = 0;
      if (!alive || cityBack.cam !== cam || cityBack.raf || !cityBack.canvas || !cityBack.canvas.isConnected) return;
      const k = Math.min(1, (now - t0) / 220 + .12);
      cityBackDraw(cam, 0, k);
      if (k < 1) cityBack.fadeRaf = requestAnimationFrame(step); else cityBackCost();
    };
    step(t0);
  }
  function cityBackStep(now) {
    cityBack.raf = 0;
    if (!cityBack.to || !cityBack.canvas || !cityBack.canvas.isConnected) return;
    const k = (now - cityBack.t0) / cityBack.dur, run = cityBack.run;
    if (k >= 1 || document.hidden) {
      cityBack.cam = cityBack.to; cityBack.from = cityBack.to = null; cityBack.path = null;
      cityBackSettle(cityBack.cam);
      if (run) { run.ended = Math.round(now - cityBack.t0); cityBack.glide = run; cityBack.run = null; }
      cityBackLifeOn();
      return;
    }
    cityBack.raf = requestAnimationFrame(cityBackStep);
    if (run) run.redraws++;
    if (now - cityBack.lastDraw < 12) return;
    cityBack.lastDraw = now;
    const kk = Math.max(0, k), e = cityBackPace(cityBack.pace, kk), a = cityBack.from, b = cityBack.to, cam = {};
    const way = cityBack.path;
    if (way) Object.assign(cam, way.back ? b : a, way.at(way.back ? (1 - e) * way.total : e * way.total, way.back ? 1 - kk : kk), { clear: 0 });
    else {
      Object.keys(b).forEach(function (n) { cam[n] = a[n] + (b[n] - a[n]) * e; });
      cam.yaw = a.yaw + (((b.yaw - a.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * e;
      cam.clear = Math.min(150, Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) * .6) * Math.sin(Math.PI * e);
    }
    cityBack.cam = cam;
    cityBackDraw(cam, cityBack.lod ? 2 : 0);
    if (run) { run.frames++; run.worst = Math.max(run.worst, +cityBack.ms.toFixed(1)); run.sum += cityBack.ms; if (cityBack.lod) run.quick++; }
    if (cityBack.ms > 13 && cityBack.forced === null) { if (++cityBack.over > 1) cityBack.lod = true; } else cityBack.over = 0;
  }

  function cityBackNow(hurry) {
    const cam = cityBack.cam;
    if (!cam || !cityBack.ctx || cityBack.raf) return;
    const light = hurry > 0 && cityBack.slow && cam.on > 0;
    clearTimeout(cityBack.restT);
    if (light) {
      cancelAnimationFrame(cityBack.fadeRaf); cityBack.fadeRaf = 0;
      cityBackDraw(cam, 2);
      cityBack.restT = setTimeout(function () { if (alive && cityBack.cam === cam) cityBackNow(0); }, hurry);
    } else cityBackSettle(cam);
    cityBackLifeOn();
  }

  function cityBackSync() {
    if (!castPanel || !cast.tower) return;
    if (!cityBack.canvas) {
      const all = ['back', 'life', 'city', 'slab'].map(function (n) { return cast.tower.querySelector('canvas.p-cast-' + n); });
      if (all.some(function (el) { return !el || !el.getContext('2d'); })) return;
      cityBack.canvas = all[0]; cityBack.ctx = all[0].getContext('2d'); cityBack.lifeCtx = all[1].getContext('2d'); cityBack.topCtx = all[2].getContext('2d'); cityBack.slabCtx = all[3].getContext('2d');
      cityBack.els = all.slice(0, 3);
    }
    if (cast.leaving) return;
    if (!towerOn() || !castOpen()) {
      if (cityBack.key) {
        cancelAnimationFrame(cityBack.raf); cancelAnimationFrame(cityBack.fadeRaf); cityBack.raf = cityBack.fadeRaf = 0; cityBack.key = ''; cityBack.cam = cityBack.from = cityBack.to = cityBack.view = null;
        [cityBack.ctx, cityBack.lifeCtx, cityBack.topCtx, cityBack.slabCtx].forEach(function (x) { x.clearRect(0, 0, cityBack.w, cityBack.h); });
      }
      return;
    }
    const at = castAt(), W = window.innerWidth, H = window.innerHeight, p = prefs.cast.pose[at], scale = Math.min(window.devicePixelRatio || 1, 1.5);
    const colour = colourOf(castPanel);
    const key = [at, W, H, scale, p.bx, p.bw, p.lean, p.ww, p.wl, p.ws, p.bv, p.bd, p.bt, p.bh, p.bs, prefs.cast.slabs, prefs.cast.winW, prefs.cast.winH, prefs.cast.winGap, prefs.cast.shrink, prefs.cast.night, prefs.cast.haze, prefs.cast.glow, prefs.cast.starsLow, prefs.cast.stars, prefs.cast.street, colour.join(',')].join('|');
    if (key === cityBack.key) { cityBackLifeOn(); return; }
    cityBack.key = key; cityBack.colour = colour;
    const w = Math.round(W * scale), h = Math.round(H * scale), sized = cityBack.w !== w || cityBack.h !== h;
    if (sized) { [cityBack.ctx, cityBack.lifeCtx, cityBack.topCtx, cityBack.slabCtx].forEach(function (x) { x.canvas.width = w; x.canvas.height = h; }); cityBack.w = w; cityBack.h = h; cityBack.s = scale; }
    let to = cityBackCam(at), from = cityBack.cam;

    const setting = castPanel.classList.contains('p-cast-setting');
    if (!from || sized || calm.matches || setting) {
      cancelAnimationFrame(cityBack.raf); cityBack.raf = 0; cityBack.from = cityBack.to = null;
      if (!to.on && from) to = Object.assign({}, from, cityBackEdges(to), { on: 0 });
      cityBack.cam = to;
      clearTimeout(cityBack.restT);

      if (setting) { if (!cityBack.pend) cityBack.pend = requestAnimationFrame(function () { cityBack.pend = 0; cityBackNow(420); }); }
      else cityBackNow(from ? 0 : 300 * tNow() + 200);
      return;
    }
    if (!to.on && !from.on && prefs.cast.slabs !== 'building') { cityBack.cam = Object.assign({}, from, cityBackEdges(to)); return; }
    if (!to.on) to = Object.assign({}, from, cityBackEdges(to), { on: 0 });
    else if (!from.on) from = Object.assign({}, to, cityBackEdges(from), { on: 0 });
    if (cast.arriving) {
      cityBack.to = to;
      if (cityBack.path && cityBack.path.back) { const again = cityBackWay(to, cityBack.path.far, true); if (again) { cityBack.path.at = again.at; cityBack.path.total = again.total; } }
      return;
    }
    cityBack.from = from; cityBack.to = to; cityBack.t0 = performance.now(); cityBack.dur = 300 * tNow(); cityBack.pace = ''; cityBack.lod = cityBack.slow; cityBack.over = 0; cityBack.lastDraw = 0;
    cityBack.path = null;
    cityBack.run = { frames: 0, worst: 0, sum: 0, quick: 0, ended: 0, redraws: 0 };
    if (!cityBack.raf) cityBack.raf = requestAnimationFrame(cityBackStep);
  }

  function cityBackFly(from, to, ms, pace) {
    if (!cityBack.ctx || !from || !to) return false;
    cancelAnimationFrame(cityBack.raf); cancelAnimationFrame(cityBack.fadeRaf); cityBack.fadeRaf = 0; clearTimeout(cityBack.restT);
    cityBack.from = from; cityBack.to = to; cityBack.t0 = performance.now(); cityBack.dur = Math.max(60, ms); cityBack.pace = pace || ''; cityBack.lod = cityBack.slow; cityBack.over = 0; cityBack.lastDraw = 0;
    cityBack.path = null;
    cityBack.run = { frames: 0, worst: 0, sum: 0, quick: 0, ended: 0, redraws: 0 };
    cityBack.raf = requestAnimationFrame(cityBackStep);
    return true;
  }

  function cityBackHits(x, y, z, pad) {
    const city = cityBackCity(), ix = Math.floor(x / BACK_PITCH), iz = Math.floor(z / BACK_PITCH);
    for (let dz = -1; dz <= 1; dz++) {
      const row = city[iz + dz + BACK_N];
      if (!row) continue;
      for (let dx = -1; dx <= 1; dx++) {
        const block = row[ix + dx + BACK_N];
        if (!block) continue;
        for (let n = 0; n < block.builds.length; n++) {
          const pile = block.builds[n];
          for (let m = 0; m < pile.length; m++) {
            const b = pile[m];
            if (x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad && y > b.y0 - pad && y < b.y1 + pad) return true;
          }
        }
      }
    }
    return false;
  }

  function cityBackWay(c0, far, back) {
    if (!(far >= 20) || !c0) return null;
    const P = BACK_PITCH, head = c0.yaw + (back ? Math.PI : 0), hx = Math.sin(head), hz = Math.cos(head);
    const dive = Math.max(0, Math.min(100, isFinite(+prefs.cast.flyDive) ? +prefs.cast.flyDive : 25)) / 100 * 20 * RAD, slope = Math.tan(dive);
    const floor = Math.min(c0.y, 20);
    const axes = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(function (v) { return { dx: v[0], dz: v[1], dot: v[0] * hx + v[1] * hz }; })
      .sort(function (u, v) { return v.dot - u.dot; }).filter(function (v, i) { return !i || (i === 1 && v.dot > .3); });

    const room = c0.y - floor, round = Math.min(30, room);
    const high = function (l, from) {
      if (back) return c0.y + l * slope;
      const v = l - from, run = v <= 0 ? 0 : v < 60 ? v * v / 120 : v - 30, left = room - run * slope;
      return floor + (left >= round ? left : left <= -round || !(round > 0) ? 0 : (left + round) * (left + round) / (4 * round));
    };
    let best = null;
    axes.forEach(function (ax, ai) {
      [240, 330, 160, 100].forEach(function (A, ji) {
        [0, 1, -1].forEach(function (shift, si) {
          (back ? [0] : [0, 1]).forEach(function (hold) {
            const qx = c0.x + hx * A * .6, qz = c0.z + hz * A * .6;
            const jx = ax.dx ? c0.x + ax.dx * A : P * (Math.round(qx / P) + shift), jz = ax.dz ? c0.z + ax.dz * A : P * (Math.round(qz / P) + shift);
            const m = Math.max(30, Math.hypot(jx - c0.x, jz - c0.z) * .9), pts = [];
            for (let i = 0; i <= 24; i++) {
              const t = i / 24, t2 = t * t, t3 = t2 * t, a0 = 2 * t3 - 3 * t2 + 1, a1 = t3 - 2 * t2 + t, b0 = -2 * t3 + 3 * t2, b1 = t3 - t2;
              pts.push([a0 * c0.x + a1 * hx * m + b0 * jx + b1 * ax.dx * m, a0 * c0.z + a1 * hz * m + b0 * jz + b1 * ax.dz * m]);
            }
            const len = [0];
            for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
            const joined = len[len.length - 1];
            while (len[len.length - 1] < far) {
              const q = pts[pts.length - 1];
              pts.push([q[0] + ax.dx * 15, q[1] + ax.dz * 15]); len.push(len[len.length - 1] + 15);
            }
            const ys = len.map(function (l) { return high(l, hold ? joined : 0); });
            let hits = 0;
            for (let i = 2; i < pts.length && len[i] <= far + 15; i++) if (cityBackHits(pts[i][0], ys[i], pts[i][1], 5)) hits++;
            const cost = hits * 1000 + ai * 30 + ji * 4 + si * 6 + hold * 2;
            if (!best || cost < best.cost) best = { cost: cost, hits: hits, pts: pts, len: len, ys: ys, joined: joined, ax: ax };
          });
        });
      });
    });
    const pts = best.pts, len = best.len, ys = best.ys, n = pts.length, total = Math.min(far, len[n - 1]);

    const short = function (d) { return ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; };
    const turn = short(Math.atan2(best.ax.dx, best.ax.dz) + (back ? Math.PI : 0) - c0.yaw);
    const TIP = 24 * RAD, look = Math.max(c0.pitch - TIP, Math.min(c0.pitch + TIP, dive + 5 * RAD));
    const bank = Math.min(.035, Math.abs(turn) * .12) * (turn < 0 ? -1 : 1) * (back ? 1 : -1);
    return { total: total, hits: best.hits, joined: best.joined, turn: turn, at: function (l, share) {
      l = Math.max(0, Math.min(total, l));
      let i = 1;
      while (i < n - 1 && len[i] < l) i++;
      const k = (l - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1]);
      const u = Math.max(0, Math.min(1, share === undefined ? l / total : share)), w = u * u * u * (u * (6 * u - 15) + 10);
      let pitch = c0.pitch + (look - c0.pitch) * w;
      if (Math.abs(pitch) < .004) pitch = pitch < 0 ? -.004 : .004;
      return { x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, z: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k, y: ys[i - 1] + (ys[i] - ys[i - 1]) * k,
               yaw: c0.yaw + turn * w, pitch: pitch, roll: bank * 16 * u * u * (1 - u) * (1 - u), f: c0.f * (1 - .2 * w) };
    } };
  }

  function cityBackPace(pace, k) { return pace === 'out' ? 1 - Math.pow(1 - k, 3) : pace === 'in' ? k * k * (.35 + .65 * k) : cityBackEase(k); }

  function cityBackFlyWay(c0, far, way, ms) {
    const path = cityBackWay(c0, far, way === 'in');
    if (!path) return way === 'in' ? cityBackFly(cityBackOff(c0, -far), c0, ms, 'out') : cityBackFly(c0, cityBackOff(c0, far), ms, 'in');
    const end = Object.assign({}, c0, path.at(path.total, 1));
    if (!(way === 'in' ? cityBackFly(end, c0, ms, 'out') : cityBackFly(c0, end, ms, 'in'))) return false;
    cityBack.path = { at: path.at, total: path.total, back: way === 'in', far: far, hits: path.hits };
    return true;
  }

  function cityBackOff(cam, far) {
    const d = Math.abs(far), c = Object.assign({}, cam);
    c.x = cam.x + Math.sin(cam.yaw) * far; c.z = cam.z + Math.cos(cam.yaw) * far;
    c.y = Math.max(cam.y + d * .22, 170 + d * .1);
    c.pitch = (far < 0 ? 15 : 9) * RAD;
    c.fog0 = Math.max(cam.fog0, 150); c.fog1 = Math.max(cam.fog1, 1500);
    return c;
  }
  function cityBackTimed(n) {
    if (!cityBack.cam || !cityBack.ctx) return null;
    let whole = 1e9, quick = 1e9, life = 1e9;
    for (let i = 0; i < (n || 5); i++) {
      cityBackDraw(cityBack.cam, 2); quick = Math.min(quick, cityBack.ms); cityBackDraw(cityBack.cam, 0); whole = Math.min(whole, cityBack.ms);
      const t0 = performance.now(); cityBackLife(cityBack.cam, cityBack.view); life = Math.min(life, performance.now() - t0);
    }
    cityBackDraw(cityBack.cam, 0);
    return { whole: +whole.toFixed(1), quick: +quick.toFixed(1), life: +life.toFixed(2), boxes: cityBack.drawn, windows: [cityBack.winPlain, cityBack.winTrue], cars: cityBack.cars, canvas: [cityBack.w, cityBack.h] };
  }
  function cityBackSays() {
    const cam = cityBack.to || cityBack.cam, p = prefs.cast.pose[castAt()], g = cityBack.glide;
    return { view: p.bv, on: !!(cam && cam.on), flying: !!cityBack.raf, bare: cityBack.bare, coming: !!cityBack.fadeRaf, slow: cityBack.slow, windows: [cityBack.winPlain, cityBack.winTrue], point: cam && cam.on ? cityBackAim(cam).point.map(Math.round) : null, boxes: cityBack.drawn, draws: cityBack.draws, ms: +cityBack.ms.toFixed(1),
             life: { going: !!cityBack.lifeRaf, draws: cityBack.lifeDraws, ms: +cityBack.lifeMs.toFixed(2), cars: cityBack.cars, stars: cityBack.starsSeen, starsUnder: cityBack.starsUnder || 0 }, slabWindows: cityBack.slabWins, slabFrames: cityBack.slabFrames, slabFloors: cityBack.slabFloors ? cityBack.slabFloors.map(Math.round) : null, slabWindow: [Math.round(cityBack.slabWinWide || 0), Math.round(cityBack.slabWinTall || 0)],
             glide: g ? { frames: g.frames, worst: g.worst, mean: g.frames ? +(g.sum / g.frames).toFixed(1) : 0, quick: g.quick, ended: g.ended, redrawsASecond: g.ended ? Math.round(g.redraws * 1000 / g.ended) : null } : null,
             redrawsASecondAtRest: cityBack.restGap ? Math.round(1000 / cityBack.restGap) : null };
  }

  const CAST_PLACE_PROPS = ['--p-tw-x', '--p-tw-w', '--p-tw-lean', '--p-tw-ww', '--p-tw-wlean', '--p-tw-ws', '--p-tw-w01', '--p-her-x', '--p-her-y', '--p-her-w', '--p-her-a', '--p-her-dir',
                            '--p-cs-x', '--p-cs-y', '--p-cs-w', '--p-cs-cx', '--p-cs-cy', '--p-cs-cw', '--p-cs-ct', '--p-ed-x', '--p-ed-y', '--p-ed-w', '--p-ed-h'];
  function castPose() {
    if (!castPanel) return;
    const on = towerOn();
    if (root.dataset.pTower !== (on ? 'on' : 'off')) root.dataset.pTower = on ? 'on' : 'off';
    const st = castPanel.style;
    if (!on) {
      if (cast.placed) { CAST_PLACE_PROPS.forEach(function (n) { st.removeProperty(n); }); cast.placed = false; }
      cast.posed = '';
      cityBackSync();
      if (live.panel === castPanel) { liveOff(); glowOff(); live.panel = null; }
      return;
    }
    if (!calm.matches) windStart();
    if (castOpen() && live.panel !== castPanel && CLIMBS[castPanel.dataset.pPose] && poseSrc[castPanel.dataset.pPose]) {
      const still = castPanel.querySelector(':scope > .p-pose:not(.p-pose-live):not(.p-pose-glow):not(.p-pose-rope)');
      if (still && still.width) sceneIn(castPanel, still, castPanel.dataset.pPose);
    }
    const at = castAt(), p = prefs.cast.pose[at], key = at + '|' + JSON.stringify(p);
    if (cast.tower && cast.tower.classList.contains('p-slabs-built') !== (prefs.cast.slabs === 'building')) cast.tower.classList.toggle('p-slabs-built', prefs.cast.slabs === 'building');
    cityBackSync();
    if (key === cast.posed) return;
    cast.posed = key;
    cast.placed = true;
    sceneNudge(300 * tNow() + 500);
    clearTimeout(live.topT);
    live.topT = setTimeout(function () { if (alive && live.on && live.panel === castPanel && Math.abs(liveTopRows(live.name) - (live.top || 0)) > 8) livePrepare(); }, 700);
    const set = function (name, value) { st.setProperty(name, value); };
    set('--p-tw-x', p.bx + 'vw'); set('--p-tw-w', p.bw + 'vw'); set('--p-tw-lean', p.lean + 'deg');
    set('--p-tw-ww', p.ww + 'vw'); set('--p-tw-wlean', p.wl + 'deg');
    set('--p-tw-ws', p.ws === 'left' ? '-1' : '1');
    set('--p-tw-w01', p.ws === 'left' ? '0' : '1');
    set('--p-her-x', p.ex + 'vw'); set('--p-her-y', p.ey + 'vh'); set('--p-her-a', p.ea + 'deg');
    set('--p-her-w', 'min(' + p.es + 'vw, ' + (p.es * 2.2).toFixed(1) + 'vh)');
    set('--p-her-dir', p.em === 'yes' ? '-1' : '1');
    set('--p-cs-x', p.lx + 'vw'); set('--p-cs-y', p.ly + 'vh'); set('--p-cs-w', p.lw + 'vw');
    set('--p-cs-cx', p.cx + 'vw'); set('--p-cs-cy', p.cy + 'vh'); set('--p-cs-ct', p.ct + 'deg');
    set('--p-cs-cw', 'min(' + p.cw + 'vw, ' + (p.cw * 1.68).toFixed(1) + 'vh)');
    if (at === 'edit') { set('--p-ed-x', p.ox + 'vw'); set('--p-ed-y', p.oy + 'vh'); set('--p-ed-w', p.ow + 'vw'); set('--p-ed-h', p.oh + 'vh'); }
    if (castPanel.classList.contains('p-eli-in') !== (at === 'edit' && p.eo === 'in')) castPanel.classList.toggle('p-eli-in', at === 'edit' && p.eo === 'in');
    if (!cast.hop && !cast.dive && cast.deckPart === cast.part) castDeckVars(cast.part);
    if (cast.tower) {
      if (cast.tower.classList.contains('p-no-white') !== !(p.ww > 0)) cast.tower.classList.toggle('p-no-white', !(p.ww > 0));
      if (cast.tower.classList.contains('p-white-left') !== (p.ws === 'left')) cast.tower.classList.toggle('p-white-left', p.ws === 'left');
    }
    castPlaces();
  }

  function castPlaces(busy) {
    if (!cast.knobs || !towerOn()) return;
    const at = castAt(), p = prefs.cast.pose[at];
    cast.knobs.querySelectorAll('.p-cfg-pose-head b').forEach(function (el) { el.textContent = at === 'edit' ? 'THE EDIT PAGE' : CAST_PARTS[cast.part].tab; });
    cast.knobs.querySelectorAll('.p-cast-group[data-at]').forEach(function (el) { const off = (el.dataset.at === 'edit') !== (at === 'edit'); if (el.hidden !== off) el.hidden = off; });
    cast.knobs.querySelectorAll('input[data-k]').forEach(function (el) { if (el !== busy && (el.value === '' || +el.value !== p[el.dataset.k])) el.value = p[el.dataset.k]; });
    cast.knobs.querySelectorAll('input[data-g]').forEach(function (el) { if (el !== busy && (el.value === '' || +el.value !== +prefs.cast[el.dataset.g])) el.value = prefs.cast[el.dataset.g]; });
    cast.knobs.querySelectorAll('button[data-cp][data-v]').forEach(function (btn) { btn.setAttribute('aria-pressed', String(p[btn.dataset.cp] === btn.dataset.v)); });
  }
  function castQueue() {
    if (cast.queued) return;
    cast.queued = true;
    requestAnimationFrame(function () { cast.queued = false; if (alive) castSync(); });
  }

  const ED_SECTIONS = {
    'card-editor': [
      ['who',    'WHO',    /^(character name|avatar|chat background|character text colou?rs)/i],
      ['voice',  'VOICE',  /^(writing style|personality|opening greeting)/i],
      ['memory', 'MEMORY', /^(lore system|compression model|starting lore|edit the lore summary prompt|rag storybook|memory files)/i],
      ['engine', 'ENGINE', /^(model for this character|custom code|\W*sampler parameters|\W*auto reroll)/i],
    ],
  };
  const edOn = {};
  function castEdShow(id, sec, byHand) {
    const ed = document.getElementById(id), nav = ed && ed.querySelector(':scope > .p-ed-nav');
    if (!ed || !nav) return;
    edOn[id] = sec;
    if (ed.dataset.pSecOn !== sec) ed.dataset.pSecOn = sec;
    nav.querySelectorAll('button[data-sec]').forEach(function (b) {
      const on = b.dataset.sec === sec;
      if (b.getAttribute('aria-selected') !== String(on)) b.setAttribute('aria-selected', String(on));
      if (b.tabIndex !== (on ? 0 : -1)) b.tabIndex = on ? 0 : -1;
    });
    if (byHand) ed.scrollTop = 0;
  }
  function castEdSections(id, fresh) {
    const ed = document.getElementById(id), secs = ED_SECTIONS[id];
    if (!ed) return;
    let nav = ed.querySelector(':scope > .p-ed-nav');
    if (!secs || !castWanted() || prefs.cast.edNav === 'off') {
      if (nav) nav.remove();
      if (ed.hasAttribute('data-p-sec-on')) ed.removeAttribute('data-p-sec-on');
      ed.querySelectorAll(':scope > [data-p-sec]').forEach(function (g) { g.removeAttribute('data-p-sec'); });
      return;
    }
    let last = secs[0][0];
    ed.querySelectorAll(':scope > .form-group, :scope > .form-row').forEach(function (g) {
      const label = g.querySelector('label'), words = label ? label.textContent.trim() : '';
      const hit = secs.find(function (q) { return q[2].test(words); });
      if (hit) last = hit[0];
      if (g.dataset.pSec !== last) g.dataset.pSec = last;
    });
    if (!nav) {
      nav = document.createElement('div');
      nav.className = 'p-ed-nav';
      nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-label', 'Sections of this page');
      nav.innerHTML = secs.map(function (q) { return '<button type="button" role="tab" data-sec="' + q[0] + '">' + q[1] + '</button>'; }).join('') + '<button type="button" role="tab" data-sec="all" title="The whole page in one, as it was">ALL</button>';
      nav.addEventListener('click', function (e) { const b = e.target.closest('button[data-sec]'); if (b) castEdShow(id, b.dataset.sec, true); });
      nav.addEventListener('keydown', function (e) {
        const all = Array.from(nav.querySelectorAll('button[data-sec]')), i = all.indexOf(document.activeElement);
        const to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : -2;
        if (i < 0 || to === -2) return;
        e.preventDefault(); e.stopPropagation();
        const b = all[(to + all.length) % all.length];
        castEdShow(id, b.dataset.sec, true); b.focus();
      });
      ed.prepend(nav);
    }
    castEdShow(id, fresh || !edOn[id] ? secs[0][0] : edOn[id]);
  }

  function castSync() {
    if (!castPanel) return;
    cast.syncs++;
    root.dataset.pCast = castWanted() ? 'stage' : 'off';
    if (!castWanted() || !castOpen()) { castHopOff(); castUndive(); castPose(); castRocks(); return; }
    castBuild();
    if (!cast.card) return;

    const open = CAST_ORDER.find(function (part) { const el = document.getElementById(CAST_PARTS[part].editor); return el && el.style.display !== 'none'; });
    cast.dive = !!open;
    let editing = -1;
    if (open) {
      cast.part = open;
      let id = null;
      try { id = CAST_PARTS[open].editing(); } catch (_) {}
      editing = castList(open).findIndex(function (e) { return e.id === id; });
      if (editing >= 0) cast.lit[open] = editing;
    }
    if (castPanel.classList.contains('p-cast-dive') !== cast.dive) castPanel.classList.toggle('p-cast-dive', cast.dive);
    if (castPanel.dataset.pCastPart !== cast.part) castPanel.dataset.pCastPart = cast.part;
    if (open) castEdSections(CAST_PARTS[open].editor, cast.edOpen !== open);
    cast.edOpen = open || '';
    castPose();
    cast.tabs.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.part === cast.part)); });
    CAST_ORDER.forEach(function (part) {
      const rows = castRows(part);

      if (cast.lit[part] >= rows.length && !(part === open && editing >= 0)) cast.lit[part] = rows.length - 1;
      if (cast.lit[part] < 0 && rows.length) cast.lit[part] = Math.max(0, rows.findIndex(function (r) { return r.classList.contains('active'); }));
      rows.forEach(function (row, j) { row.classList.toggle('p-cast-lit', j === cast.lit[part]); });
      try { castChips(part); } catch (_) {}
    });
    try { castShow(); } catch (_) {}
    castRocks();
  }

  const castRock = { anims: [], key: '' };
  function castRocks() {
    const want = !!castPanel && towerOn() && castOpen() && !calm.matches && +prefs.cast.sway > 0 && !!CLIMBS[castPanel.dataset.pPose];
    const els = want ? Array.from(castPanel.querySelectorAll(':scope > .p-pose')) : [];
    const key = want ? els.length + '|' + prefs.cast.sway + '|' + tNow() : '';
    if (key === castRock.key && castRock.anims.length === els.length && castRock.anims.every(function (a, i) { return a.playState === 'running' && a.effect && a.effect.target === els[i]; })) return;
    castRock.anims.forEach(function (a) { try { a.cancel(); } catch (_) {} });
    castRock.anims = []; castRock.key = key;
    if (!want || !els.length || !els[0].animate) return;
    const deg = (+prefs.cast.sway / 100 * 1.6).toFixed(3), at = document.timeline.currentTime;
    const frames = [{ transform: 'rotate(0deg)', easing: 'ease-out' }, { transform: 'rotate(' + deg + 'deg)', easing: 'ease-in' }, { transform: 'rotate(0deg)', easing: 'ease-out' }, { transform: 'rotate(-' + deg + 'deg)', easing: 'ease-in' }, { transform: 'rotate(0deg)' }];
    els.forEach(function (el) {
      try { const a = el.animate(frames, { duration: 3000 * tNow(), iterations: Infinity, composite: 'add' }); a.startTime = at; castRock.anims.push(a); } catch (_) {}
    });
  }

  const castWay = { timers: [], iris: null };
  const CAST_BLACK = { ms: 300, hold: 80, reveal: 240 };
  function castWayWanted() { return alive && !!prefs.wipes && !calm.matches && towerOn() && prefs.cast.way === 'fly' && !!cast.iris && !!cast.iris.animate; }
  function castWayLater(fn, ms) { castWay.timers.push(later(fn, ms)); }
  function castOutMs() { return Math.max(150, +prefs.cast.flyOut || 420) * tNow(); }
  function castWayClear() {
    castWay.timers.forEach(clearTimeout); castWay.timers = [];
    if (castWay.iris) { try { castWay.iris.cancel(); } catch (_) {} castWay.iris = null; }
    if (cast.iris) cast.iris.classList.remove('p-on');
    cast.arriving = cast.leaving = false;
    if (castPanel) ['p-cast-veil', 'p-cast-fly', 'p-cast-land', 'p-cast-wind', 'p-cast-leave', 'p-cast-gone'].forEach(function (c) { if (castPanel.classList.contains(c)) castPanel.classList.remove(c); });
  }

  function castWayReady() {
    if (!castPanel) return;
    const on = castWayWanted() && castOpen();
    if (castPanel.classList.contains('p-cast-way') !== on) castPanel.classList.toggle('p-cast-way', on);
    if (on) { const v = Math.round(castOutMs() + 90) + 'ms'; if (castPanel.style.getPropertyValue('--p-cast-out') !== v) castPanel.style.setProperty('--p-cast-out', v); }
  }

  function castWayLooks(fly, cam) {
    const st = castPanel.style;
    const share = Math.max(10, Math.min(100, isFinite(+prefs.cast.flyLand) ? +prefs.cast.flyLand : 55)) / 100, land = share * fly;
    st.setProperty('--p-fly', Math.round(fly) + 'ms');
    st.setProperty('--p-land', Math.round(land) + 'ms');
    st.setProperty('--p-smear', (Math.max(0, Math.min(100, isFinite(+prefs.cast.smear) ? +prefs.cast.smear : 70)) / 100).toFixed(2));
    let aim = null;
    try { if (cam && cam.on > 0) aim = cityBackAim(cam); } catch (_) {}
    st.setProperty('--p-way-x', aim ? Math.round(Math.max(0, Math.min(window.innerWidth, aim.x))) + 'px' : '50%');
    st.setProperty('--p-way-y', aim ? Math.round(Math.max(0, Math.min(window.innerHeight, aim.y))) + 'px' : '50%');

    const W = window.innerWidth, e = cityBackEdges(cam || cityBackCam(castAt())), xs = Object.keys(e).map(function (n) { return e[n]; }).filter(isFinite);
    const lo = Math.min.apply(null, xs), hi = Math.max.apply(null, xs), mid = (e.k0 + e.k1 + e.k2 + e.k3) / 4, more = .04 * W + 40;
    st.setProperty('--p-slab-dx', Math.round(mid >= W / 2 ? Math.max(more, W - lo + more) : Math.min(-more, -(hi + more))) + 'px');
    return land;
  }

  function castWayIn() {
    castWayClear();
    if (!castWayWanted()) { castPanel.style.removeProperty('--p-cast-eli'); return 0; }
    const t = tNow(), fly = Math.max(150, +prefs.cast.flyIn || 520) * t, land = castWayLooks(fly, cityBack.to || cityBack.cam || cityBackCam(castAt())), far = 9 * Math.max(0, Math.min(100, isFinite(+prefs.cast.flyFar) ? +prefs.cast.flyFar : 60));
    const p = passRun({ ms: CAST_BLACK.ms, hold: CAST_BLACK.hold, reveal: CAST_BLACK.reveal });
    castPanel.style.setProperty('--p-cast-eli', Math.round(p.mid + fly - .22 * land) + 'ms');
    castPanel.classList.add('p-cast-veil', 'p-cast-fly');
    cast.arriving = true;
    castWayLater(function () {
      castPanel.classList.remove('p-cast-veil');
      castPanel.classList.add('p-cast-wind');
      cast.iris.classList.add('p-on');
      try {
        const a = cast.iris.animate([{ '--p-iris': '0vmax' }, { '--p-iris': '170vmax' }], { duration: Math.min(.7 * fly, 460 * t), delay: 40, easing: 'cubic-bezier(.35, 0, .6, 1)', fill: 'both' });
        castWay.iris = a;
        a.onfinish = function () { if (castWay.iris === a) { cast.iris.classList.remove('p-on'); a.cancel(); castWay.iris = null; } };
      } catch (_) { cast.iris.classList.remove('p-on'); }
      const to = cityBack.to || cityBack.cam;
      if (to && to.on > 0) cityBackFlyWay(to, far, 'in', fly);
    }, p.mid);
    castWayLater(function () { castPanel.classList.remove('p-cast-fly'); castPanel.classList.add('p-cast-land'); }, p.mid + fly - land);
    castWayLater(function () { cast.arriving = false; castPanel.classList.remove('p-cast-land', 'p-cast-wind'); }, p.mid + fly + 30);
    return p.mid + fly;
  }

  function castHoldUntil(ms) {
    if (prefs.cast.deal !== 'deck' || calm.matches || !cast.card) return;
    clearTimeout(cast.hopT);
    cast.hop = true; cast.hopPart = cast.part;
    cast.card.classList.remove('p-cast-deal', 'p-cast-draw', 'p-cast-gather');
    cast.card.classList.add('p-cast-held');
    castDeckVars(cast.part);
    cast.hopT = later(function () {
      cast.hop = false; cast.hopPart = '';
      cast.card.classList.remove('p-cast-held');
      if (cast.deckPart !== cast.part) castDeckVars(cast.part);
      cast.dealt = '';
      try { castShow(); } catch (_) {}
    }, ms);
  }

  function castWayOut() {
    const ready = castPanel.classList.contains('p-cast-way');
    castWayClear();
    if (!ready || !castWayWanted()) return 0;
    const t = tNow(), out = castOutMs(), far = 9 * Math.max(0, Math.min(100, isFinite(+prefs.cast.flyFar) ? +prefs.cast.flyFar : 60));
    castWayLooks(out, cityBack.to || cityBack.cam);
    castPanel.style.setProperty('--p-push', Math.round(Math.min(.8 * out, 360 * t)) + 'ms');
    cast.leaving = true; cast.outMs = out;
    castPanel.classList.add('p-cast-leave', 'p-cast-wind');
    const cam = cityBack.to || cityBack.cam;
    if (cam && cam.on > 0) cityBackFlyWay(cam, far, 'out', out * 1.25);
    cast.iris.classList.add('p-on');
    try { castWay.iris = cast.iris.animate([{ '--p-iris': '170vmax' }, { '--p-iris': '0vmax' }], { duration: .62 * out, delay: .38 * out, easing: 'cubic-bezier(.4, 0, .75, .6)', fill: 'both' }); } catch (_) {}
    castWayLater(function () {
      const g = passGeo(), band = pass.firstChild, hold = Math.max(48, CAST_BLACK.hold * t), off = CAST_BLACK.reveal * t;
      const put = function (x) { return 'translateX(' + x.toFixed(1) + 'px) skewX(-' + PASS.slant + 'deg)'; };
      band.style.width = Math.ceil(g.B) + 'px';
      band.style.setProperty('--p-pass-soft', Math.round(g.soft) + 'px');
      if (passAnim) passAnim.cancel();
      pass.classList.add('p-on');
      const a = band.animate([{ transform: put(g.xc), offset: 0 }, { transform: put(g.xr), offset: hold / (hold + off) }, { transform: put(g.x1), offset: 1 }], { duration: hold + off, fill: 'both' });
      passAnim = a;
      a.onfinish = function () { if (passAnim === a) { pass.classList.remove('p-on'); a.cancel(); passAnim = null; } };
      castPanel.classList.add('p-cast-gone');
      if (castWay.iris) { try { castWay.iris.cancel(); } catch (_) {} castWay.iris = null; }
      cast.iris.classList.remove('p-on');
      cast.leaving = false;
      cancelAnimationFrame(cityBack.raf); cityBack.raf = 0;
      cityBackSync();
      castWayLater(function () { ['p-cast-leave', 'p-cast-wind'].forEach(function (c) { castPanel.classList.remove(c); }); }, hold + off + 120);
    }, out + 20);
    return out;
  }

  function castUndive() { cast.dive = false; if (castPanel.classList.contains('p-cast-dive')) castPanel.classList.remove('p-cast-dive'); }
  function castKnobs() {
    if (cast.knobs) {
      cast.knobs.classList.toggle('p-folded', !prefs.cast.knobsOpen);
      cast.knobs.querySelectorAll('button[data-cc][data-v]').forEach(function (b) { b.setAttribute('aria-pressed', String(prefs.cast[b.dataset.cc] === b.dataset.v)); });
      const places = cast.knobs.querySelector('.p-cast-places');
      if (places) places.hidden = prefs.cast.tower !== 'on';
      castKnobsAt();
    }
    cast.shown = ''; cast.posed = '';
    castWayReady();
    castLooks();
    cast.peeks.forEach(function (el) { el.dataset.k = ''; });
    document.querySelectorAll('#char-modal canvas.p-cast-chip').forEach(function (c) { delete c.dataset.k; });
    castSync();
  }

  function castSaved() {
    if (!labHere() || testBrowser) return;
    clearTimeout(cast.saveT);
    cast.saveT = setTimeout(function () {
      try {
        fetch(new URL('/__persona/lab?name=cast', location.href), { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ steps: [], what: '',
                                 part: cast.part,
                                 savedAt: new Date().toISOString(), window: [window.innerWidth, window.innerHeight], scale: window.devicePixelRatio, drawnBy: chip(), backdrop: cityBackSays(), knobs: prefs.cast }) }).catch(function () {});
      } catch (_) {}
    }, 700);
  }
  if (castPanel) {
    let wasOpen = castOpen();
    const o = new MutationObserver(function () {
      const now = castOpen();
      if (now === wasOpen) return;
      wasOpen = now;
      if (now) {
        castBuild(); cast.part = 'chars'; cast.lit = { chars: -1, personas: -1, groups: -1 }; cast.shown = ''; cast.dealt = '';
        const wait = cast.card ? castWayIn() : 0;
        if (wait) castHoldUntil(wait + 80);
        castKnobs();
      } else { const out = cast.card ? castWayOut() : 0; if (!out) castUndive(); else later(function () { if (!castOpen()) castUndive(); }, out + 60); }
    });
    o.observe(castPanel, { attributes: true, attributeFilter: ['class'] });
    observers.push(o);
    window.addEventListener('resize', castQueue);
    window.addEventListener('resize', castKnobsAt);
    root.dataset.pCast = castWanted() ? 'stage' : 'off';
    castBuild();
    castKnobs();
  }

  const MODS_DEFAULTS = { stage: 'on', back: 'wall', floor: 'across', es: 86, ex: 10, ey: -2, windHair: 120, windCape: 185, windHem: 20,
                          glow: 100, gem: 100, halo: 60, glowLow: 0, glowRest: 79, glowFade: 32, glowHold: 70, glowLate: 0, glowMade: 52, glows: {}, glowPick: 'all',
                          way: 'shadow', emerge: 'spell', pens: 12, motes: 100, grain: 100, wayIn: 2860, wayOut: 1220, wayMade: 54,
                          parts: 'tabs', light: 'clouds', lightMade: 50, pace: 100, angle: 41, spread: 75, soft: 100, unlit: 15, onEli: 0, room: 100, shade: 100, knobsOpen: true, dialMade: 55 };
  if (prefs.mods && prefs.mods.dialMade !== MODS_DEFAULTS.dialMade) prefs.mods = { knobsOpen: prefs.mods.knobsOpen !== false };
  if (prefs.mods && prefs.mods.lightMade !== MODS_DEFAULTS.lightMade) { prefs.mods.light = MODS_DEFAULTS.light; prefs.mods.lightMade = MODS_DEFAULTS.lightMade; }
  if (prefs.mods && prefs.mods.wind !== undefined) {
    ['windHair', 'windCape', 'windHem'].forEach(function (k) { if (prefs.mods[k] === undefined) prefs.mods[k] = prefs.mods.wind; });
    delete prefs.mods.wind;
  }
  if (prefs.mods && prefs.mods.glowMade !== MODS_DEFAULTS.glowMade) { prefs.mods.glow = MODS_DEFAULTS.glow; prefs.mods.glowMade = MODS_DEFAULTS.glowMade; }
  if (prefs.mods && !(prefs.mods.wayMade >= 53)) {
    if (prefs.mods.wayIn === 420) prefs.mods.wayIn = MODS_DEFAULTS.wayIn;
    if (prefs.mods.wayOut === 260) prefs.mods.wayOut = MODS_DEFAULTS.wayOut;
    prefs.mods.wayMade = 53;
  }
  if (prefs.mods && prefs.mods.wayMade !== MODS_DEFAULTS.wayMade) {
    if (prefs.mods.emerge === 'edge') prefs.mods.emerge = 'draw';
    if (prefs.mods.emerge === 'smoke') prefs.mods.emerge = 'spell';
    prefs.mods.wayMade = MODS_DEFAULTS.wayMade;
  }
  prefs.mods = Object.assign({}, MODS_DEFAULTS, prefs.mods || {});
  try { prefs.mods.glows = JSON.parse(JSON.stringify(prefs.mods.glows || {})); } catch (_) { prefs.mods.glows = {}; }
  delete prefs.mods.rows;
  delete prefs.mods.tab3;
  const MODS_TABS = [['mine', 'YOUR MODS'], ['make', 'ADD MODS / MACROS'], ['more', 'GET MORE']];

  const MODS_PARTS = [['styles', 'STYLESHEETS', '#ext-styles-list', '.ext-entry'], ['scripts', 'SCRIPTS', '#ext-scripts-list', '.ext-entry'], ['macros', 'MACROS', '#macro-list', '.macro-row']];

  const MODS_SLIDERS = [['', 'ELI'],
                        ['es', 'ELI SIZE', 60, 140, 1, 'How tall Eli is, in hundredths of the window\'s height (she is never wider than a third of the window)', ' %'],
                        ['ex', 'ACROSS', -10, 30, .5, 'Where her left side is, in hundredths of the window\'s width', ' vw'],
                        ['ey', 'DOWN', -20, 40, .5, 'How far her feet are under the window\'s bottom edge, in hundredths of its height', ' vh'],
                        ['', 'WIND'],
                        ['windHair', 'HAIR', 0, WIND_MAX, 5, 'How strongly the wind moves her hair (0: it holds still)', ' %', 'WIND: HAIR'],
                        ['windHem', 'CAPE LEFT', 0, WIND_MAX, 5, 'How strongly the wind moves the part of her cape at the left of the picture, hanging from her shoulder (0: it holds still)', ' %', 'WIND: CAPE LEFT'],
                        ['windCape', 'CAPE RIGHT', 0, WIND_MAX, 5, 'How strongly the wind moves the blown part of her cape, at the right of the picture (0: it holds still)', ' %', 'WIND: CAPE RIGHT'],
                        ['', 'GLOW'],
                        ['g:on', 'SHOWS', 0, 100, 5, 'How much of this glow\'s paint shows when it is at its fullest: 100 is as painted, 0 none (with ALL: every glow)', ' %', 'GLOW SHOWS'],
                        ['g:rest', 'REST', 0, 300, 1, 'How long this glow stays low between two swells (with ALL: every glow)', tenths, 'GLOW REST'],
                        ['g:fade', 'FADE', 1, 100, 1, 'How long this glow takes to come up, and the same to go down (with ALL: every glow)', tenths, 'GLOW FADE'],
                        ['g:hold', 'HOLD', 0, 200, 1, 'How long this glow stays full (with ALL: every glow)', tenths, 'GLOW HOLD'],
                        ['g:late', 'LATER', 0, 300, 1, 'How much later this glow is at its fullest than one with LATER at 0 (which is full just as she is out of the dark). Glows with the same REST, FADE and HOLD stay this far apart for good; glows whose three differ drift in and out of step by themselves', tenths, 'GLOW LATER'],
                        ['halo', 'HALO', 0, 100, 5, 'How much soft light spreads round the glow paint (0: the paint alone). Every glow', ' %', 'GLOW HALO'],
                        ['glowLow', 'LOW', 0, 100, 5, 'How much of a glow stays between two swells: 0 goes dark, 100 is a steady glow. Every glow', ' %', 'GLOW LOW'],
                        ['', 'LIGHT'],
                        ['pace', 'LIGHT PACE', 0, 300, 5, 'How fast the light moves (100 is as built, 0 holds it still)', ' %'],
                        ['angle', 'ANGLE', -70, 70, 1, 'Which way the light falls where she stands: 0 is straight down, more is from further to the right (under 0, from the left)', '°'],
                        ['spread', 'SPREAD', 0, 100, 5, 'How near the moon is: at 0 the shafts lie all but side by side, at 100 they fan wide from just above the window', ' %'],
                        ['soft', 'SOFT EDGES', 0, 100, 5, 'How soft the sides of the shafts of light are: 0 is a hard edge, 100 fades all the way from the middle of a shaft to nothing', ' %'],
                        ['unlit', 'IN SHADOW', 0, 100, 5, 'How much of Eli shows between the shafts of light: 100 as painted, less is dimmed, 0 as dark as the unlit wall (seen only where light falls on her)', ' %'],
                        ['onEli', 'ON ELI', 0, 100, 5, 'How strongly the light shows on Eli herself (0: none of it falls on her)', ' %'],
                        ['room', 'ROOM', 0, 100, 5, 'How strongly the light carries on across the page, behind the lists (0: it stops at her)', ' %'],
                        ['shade', 'SHADOW', 0, 100, 5, 'How dark her own shadow is, on the wall and on the ground (0: she throws none)', ' %'],
                        ['', 'WAY IN AND OUT'],
                        ['wayIn', 'TIME IN', 60, 4000, 20, 'WAY: SHADOW. How long she takes to come out of the dark once this screen is there, in thousandths of a second at speed 1 (the speed knob stretches it like everything else: at 2.5 it takes two fifths of this)', ' ms', 'EMERGE TIME IN'],
                        ['wayOut', 'TIME OUT', 60, 4000, 20, 'WAY: SHADOW. How long she takes to go back into the dark when this screen is closed, in thousandths of a second at speed 1', ' ms', 'EMERGE TIME OUT'],
                        ['pens', 'PENS', 1, 60, 1, 'EMERGE: DRAW. How many pens draw her lines at once. 1: one line that sets out from her eye and runs through all of her. More: the others set out from places spread over her, and the lines are drawn toward each other', '', 'EMERGE DRAW PENS', 'draw'],
                        ['motes', 'MOTES', 0, 100, 5, 'EMERGE: SPELL. How many motes come off her lines as she shows, and drift away (0: none)', ' %', 'EMERGE SPELL MOTES', 'spell'],
                        ['grain', 'GRAIN', 0, 100, 5, 'EMERGE: SPELL. How fine the patches are that she shows in: at 0 a few broad soft ones, like smoke, with puffs of it coming off her; at 100 fine dust', ' %', 'EMERGE SPELL GRAIN', 'spell']];

  const MODS_LIGHT = { stillAt: 30000, slant: .9, beam: .34, beamPace: 2.6, sweepMs: 12000, fanMs: 26000 };
  const LEAN = { w: 788, h: 1532, wide: 33 };
  const mods = { tab: 'mine', part: 'styles', picked: '', tabs: null, parts: null, card: null, note: null, slab: null, wall: null, wallKey: '', lit: null, dark: null, darkKey: '', glow: null, glowSays: '', lamps: [], glowAll: [], glowKeys: {}, glowT0: undefined, glowHeld: null, painting: null, paintingAsked: 0, smokeUrl: undefined, staged: undefined, maskUrl: '', inkRgb: [120, 219, 91], inkRead: false, masking: false, movers: [], anims: [], runKey: '', geo: null, fan: null, take: '', held: -1, knobs: null, queued: false, syncs: 0, shown: '', inList: false, saveT: 0, paceT: 0, redraws: null };
  function modsWanted() { return alive && !!modsPanel && prefs.mods.stage === 'on' && window.innerWidth >= 900; }
  function modsOpen() { return !!modsPanel && modsPanel.classList.contains('open'); }
  function modsRows() { const l = document.getElementById('mods-list'); return l ? Array.from(l.querySelectorAll(':scope > .mod-row')) : []; }

  function modsList() { try { return typeof _mods !== 'undefined' && _mods && Array.isArray(_mods.list) ? _mods.list.filter(Boolean) : []; } catch (_) { return []; } }

  function modsAlong(rowEl, attr, go) {
    rowEl.addEventListener('click', function (e) { const b = e.target.closest('button[data-' + attr + ']'); if (b) go(b.dataset[attr]); });
    rowEl.addEventListener('keydown', function (e) {
      const b = e.target.closest('button[data-' + attr + ']');
      if (!b || !/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) return;
      const all = Array.from(rowEl.querySelectorAll('button')), i = all.indexOf(b);
      const to = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length;
      e.preventDefault();
      go(all[to].dataset[attr]);
      all[to].focus();
    });
  }
  function modsBuild() {
    if (mods.tabs || !modsPanel) return;
    const modal = modsPanel.querySelector('.modal'), h2 = modal && modal.querySelector(':scope > h2');
    if (!modal || !h2) return;
    mods.tabs = document.createElement('div');
    mods.tabs.className = 'p-mods-tabs';
    mods.tabs.setAttribute('role', 'group');
    mods.tabs.setAttribute('aria-label', 'What to do with mods');
    mods.tabs.innerHTML = MODS_TABS.map(function (t) { return '<button type="button" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('');
    h2.after(mods.tabs);
    modsAlong(mods.tabs, 'tab', modsTab);

    mods.parts = document.createElement('div');
    mods.parts.className = 'p-mods-parts';
    mods.parts.dataset.pMt = 'make';
    mods.parts.setAttribute('role', 'group');
    mods.parts.setAttribute('aria-label', 'Which of your own things');
    mods.parts.innerHTML = MODS_PARTS.map(function (q) { return '<button type="button" data-part="' + q[0] + '"><b>' + q[1] + '</b><i></i></button>'; }).join('');
    const mine = modal.querySelector('#ext-enabled'), own = mine && mine.closest('.modal > *');
    if (own) own.before(mods.parts); else modal.appendChild(mods.parts);
    modsAlong(mods.parts, 'part', modsPart);
    mods.card = document.createElement('div');
    mods.card.className = 'p-mods-card';
    mods.card.setAttribute('aria-hidden', 'true');
    modal.appendChild(mods.card);
    mods.note = document.createElement('div');
    mods.note.className = 'p-mods-note';
    mods.note.setAttribute('role', 'status');
    mods.note.hidden = true;
    modal.appendChild(mods.note);
    mods.slab = document.createElement('div');
    mods.slab.className = 'p-mods-slab';
    mods.slab.setAttribute('aria-hidden', 'true');
    mods.slab.innerHTML = '<i></i><i></i>';
    modsPanel.appendChild(mods.slab);
    mods.knobs = document.createElement('div');
    mods.knobs.className = 'p-cfg-knobs p-mods-knobs';
    mods.knobs.innerHTML = '<button type="button" class="p-cfg-knobs-head" data-mk="fold">MODS KNOBS (a rough)</button><div class="p-cfg-knobs-body">' +
      '<div title="Three tabs and the mods as a list, or the app\'s own screen as it was"><span>MODS</span><button type="button" data-mk="stage" data-v="on">TABS + LIST</button><button type="button" data-mk="stage" data-v="off">AS WAS</button></div>' +
      '<div title="What is behind Eli. WALL + LIGHT: a wall of blocks seen from below with shards of green light across it (a stand-in, after your painting\'s reference layer). DARK: black, your painting as you painted it. SLAB: the green third, as the rough had it"><span>BACK</span><button type="button" data-mk="back" data-v="wall">WALL + LIGHT</button><button type="button" data-mk="back" data-v="dark">DARK</button><button type="button" data-mk="back" data-v="slab">SLAB</button></div>' +
      '<div title="How far the ground under her boots runs (WALL + LIGHT only). TO HER: it stops just past her, as it did. ACROSS: it runs on under the whole window, and the light falls on it all the way"><span>FLOOR</span><button type="button" data-mk="floor" data-v="her">TO HER</button><button type="button" data-mk="floor" data-v="across">ACROSS</button></div>' +
      '<div title="What the light does (WALL + LIGHT only). STILL: the shafts hold still. CLOUDS: each shaft comes and goes on its own, sliding slowly across, swelling, thinning and dimming, as moonlight through drifting cloud. SWEEP: the shafts hold still and low, and now and then one broad beam passes over the wall, over her and on across the page, as a searchlight would. FAN: the light comes through a slow fan, whose blades turn across her and the wall"><span>LIGHT</span><button type="button" data-mk="light" data-v="still">STILL</button><button type="button" data-mk="light" data-v="clouds">CLOUDS</button><button type="button" data-mk="light" data-v="sweep">SWEEP</button><button type="button" data-mk="light" data-v="fan">FAN</button></div>' +
      '<div title="How this screen comes and goes. SHADOW: a soft black crosses the window; this screen is under it with no light on it and Eli not to be seen; then her glows show, she comes out of the dark and the light comes up. Closing turns that round. AS WAS: the screen is simply there, and gone"><span>WAY</span><button type="button" data-mk="way" data-v="shadow">SHADOW</button><button type="button" data-mk="way" data-v="off">AS WAS</button></div>' +
      '<div class="p-mk-wrap" title="How Eli comes out of the dark once this screen is there, and how she goes back into it (WAY: SHADOW). Her glows are part of her in every one. DRAW: her lines draw themselves, so many pens at once (PENS), each with a light at its tip. FADE: she comes up in place, nothing moving. SPELL: she shows in patches with a light along their edges, and motes come off her and drift away (MOTES, GRAIN). LIGHT: she does not move or fade: the place is dark with her in it, and the light comes up and finds her. EYE: she shows from her eye outward. SLIDE: as it first was, she fades up while she drifts a hair off the wall"><span>EMERGE</span>' + MODS_EMERGE.map(function (t) { return '<button type="button" data-mk="emerge" data-v="' + t + '">' + t.toUpperCase() + '</button>'; }).join('') + '</div>' +
      MODS_SLIDERS.map(function (k) {
        if (!k[0]) return '<p class="p-mk-head">' + k[1] + '</p>' + (k[1] !== 'GLOW' ? '' :
          '<div class="p-mk-wrap p-mk-glows" title="Which glow the five sliders under this set. ALL: every glow at once, which also puts that slider back in step for all of them. The others are your glow layers, by name"><span>SETS</span></div>' +
          '<div class="p-mk-wrap" title="Every glow back on the same REST, FADE, HOLD and LATER (the ones ALL shows), so they swell together again"><span></span><button type="button" data-mk-step="1">ALL IN STEP</button></div>');
        const own = k[0].slice(0, 2) === 'g:';
        return '<div class="p-dk-row" title="' + k[5] + '"><label>' + k[1] + '</label><input type="range" ' + (k[8] ? 'data-mfor="' + k[8] + '" ' : '') + (own ? 'data-mg="' + k[0].slice(2) : 'data-ms="' + k[0]) + '" min="' + k[2] + '" max="' + k[3] + '" step="' + k[4] + '" aria-label="' + (k[7] || k[1]) + '"><output></output></div>';
      }).join('') +
      '<div title="The third tab holds stylesheets, scripts and macros: one of them at a time behind a second row of tabs, or all three in one scroll, each under a broad head"><span>PARTS</span><button type="button" data-mk="parts" data-v="tabs">ONE AT A TIME</button><button type="button" data-mk="parts" data-v="heads">ALL IN A SCROLL</button></div><p class="p-mods-said"></p></div>';
    modsPanel.appendChild(mods.knobs);
    mods.knobs.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-mk]'), pick = e.target.closest('button[data-mg-pick]'), step = e.target.closest('button[data-mk-step]');
      if (pick) prefs.mods.glowPick = pick.dataset.mgPick;
      else if (step) modsGlowStep();
      else if (!b) return;
      else if (b.dataset.mk === 'fold') prefs.mods.knobsOpen = !prefs.mods.knobsOpen; else prefs.mods[b.dataset.mk] = b.dataset.v;
      save(); modsSync(); modsSaved();
    });
    mods.knobs.addEventListener('input', function (e) {
      const t = e.target;
      if (t.dataset.ms) prefs.mods[t.dataset.ms] = +t.value; else if (t.dataset.mg) modsGlowSet(t.dataset.mg, +t.value); else return;
      save(); modsSync(); modsSaved();
    });
    const list = document.getElementById('mods-list');
    if (list) {
      const pick = function (e) { const r = e.target.closest && e.target.closest('.mod-row'); if (r && r.dataset.modId) modsPick(r.dataset.modId); };
      list.addEventListener('pointerover', pick);
      list.addEventListener('focusin', function (e) { mods.inList = true; pick(e); });
      list.addEventListener('focusout', function (e) { if (e.relatedTarget && !list.contains(e.relatedTarget)) mods.inList = false; });
      const o = new MutationObserver(modsQueue);
      o.observe(list, { childList: true });
      observers.push(o);
    }
    const said = document.getElementById('mods-note');
    if (said) {
      const o = new MutationObserver(modsQueue);
      o.observe(said, { attributes: true, childList: true, characterData: true, subtree: true });
      observers.push(o);
    }
    MODS_PARTS.forEach(function (q) {
      const l = modal.querySelector(q[2]);
      if (!l) return;
      const o = new MutationObserver(modsQueue);
      o.observe(l, { childList: true });
      observers.push(o);
    });
  }

  const SVGNS = 'http://www.w3.org/2000/svg';
  const MODS_TAKES = ['still', 'clouds', 'sweep', 'fan'];
  function modsTake() { return calm.matches || MODS_TAKES.indexOf(prefs.mods.light) < 0 ? 'still' : prefs.mods.light; }

  function modsGeo() {
    const W = window.innerWidth, H = window.innerHeight;

    const h = Math.min(prefs.mods.es / 100 * H, LEAN.wide / 100 * W * LEAN.h / LEAN.w), w = h * LEAN.w / LEAN.h;
    const x0 = prefs.mods.ex / 100 * W, y0 = H + prefs.mods.ey / 100 * H - h;
    const g = { W: W, H: H, w: w, h: h, x0: x0, y0: y0 };
    g.edge = function (y) { return x0 + (.05 + .27 * (y - y0) / h) * w; };
    g.at = function (u, t) { const y = y0 + t * h; return [g.edge(y) - u * w, y]; };
    g.step = [.27 * w, h];
    g.far = [x0 + 4.4 * w, y0 + .9 * h];
    g.ground = y0 + .972 * h;
    g.ge = g.edge(g.ground);
    g.gm = (g.far[1] - g.ground) / (g.far[0] - g.ge);
    g.gy = function (x) { return g.ground + g.gm * (x - g.ge); };
    return g;
  }
  function modsN(v) { return Math.round(v * 10) / 10; }
  function modsPts(pts) { return pts.map(function (p) { return modsN(p[0]) + ',' + modsN(p[1]); }).join(' '); }
  function modsMix(c, k, base) { return 'rgb(' + c.map(function (v) { return Math.round(base + (v - base) * k); }).join(',') + ')'; }
  function modsSvg(cls, W, H, inner) {
    const s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('class', cls);
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('preserveAspectRatio', 'none');
    s.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    s.innerHTML = inner;
    return s;
  }

  const MODS_RAYS = (function () {
    let seed = 20261127;
    const rnd = function () { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const wide = [.022, .085, .012, .055, .11, .03, .07, .009, .04], K = 8, out = [];
    for (let i = 0; i < wide.length; i++) {
      const born = -.12 + (i + .15 + .7 * rnd()) / wide.length, goes = .16 + .22 * rnd();
      const ray = { wide: wide[i] * (.85 + .3 * rnd()), open: -.45 + rnd(), tilt: (rnd() - .5) * .2, tone: rnd() < .62 ? 1 : 0, life: 64 + 76 * rnd(), from: rnd(), at: [], w: [], o: [] };
      for (let k = 0; k <= K; k++) {
        ray.at.push(born + goes * k / K + (k && k < K ? (rnd() - .5) * .05 : 0));
        ray.w.push(.62 + .85 * rnd());
        ray.o.push(k === 0 || k === K ? 0 : k === 1 || k === K - 1 ? .5 + .3 * rnd() : rnd() < .22 ? .2 + .3 * rnd() : .82 + .18 * rnd());
      }
      out.push(ray);
    }
    return out;
  })();

  function modsRayAt(ray, ms) {
    const K = ray.at.length - 1;
    let u = (ms / (ray.life * 1000) + ray.from) % 1;
    if (u < 0) u += 1;
    const x = u * K, k = Math.min(K - 1, Math.floor(x)), t = x - k, mix = function (v) { return v[k] + (v[k + 1] - v[k]) * t; };
    return { at: mix(ray.at), w: mix(ray.w), o: mix(ray.o) };
  }

  function modsFan(g) {
    const a = Math.max(-70, Math.min(70, +prefs.mods.angle || 0)) * Math.PI / 180, p = Math.max(0, Math.min(100, +prefs.mods.spread || 0)) / 100;
    const C = g.at(-.3, .4), pad = .12 * g.H, sn = Math.sin(a), cs = Math.cos(a);

    const out = Math.min((C[1] + pad) / cs, sn > 1e-6 ? (g.W + pad - C[0]) / sn : sn < -1e-6 ? (-pad - C[0]) / sn : 1e9);
    const D = Math.max(g.H * Math.pow(14, 1 - p) * Math.pow(1.1, p), out), M = [C[0] + D * sn, C[1] - D * cs];
    const f = { a: a, D: D, M: M, lo: 1e9, hi: -1e9, r0: 0, r1: 0 };
    [[0, 0], [g.W, 0], [g.W, g.H], [0, g.H]].forEach(function (P) {
      let t = Math.atan2(M[0] - P[0], P[1] - M[1]) - a;
      while (t > Math.PI) t -= 2 * Math.PI;
      while (t < -Math.PI) t += 2 * Math.PI;
      f.lo = Math.min(f.lo, t); f.hi = Math.max(f.hi, t);
      f.r1 = Math.max(f.r1, Math.hypot(P[0] - M[0], P[1] - M[1]));
    });
    const over = .05 * (f.hi - f.lo);
    f.lo -= over; f.hi += over;
    f.r0 = .8 * Math.hypot(Math.max(-M[0], 0, M[0] - g.W), Math.max(-M[1], 0, M[1] - g.H));
    f.r1 *= 1.15;

    const span = (f.r1 - f.r0) / 2, S = 100;
    const widen = 1 / (1 - Math.max(0, Math.min(100, +prefs.mods.soft || 0)) / 200);
    f.shapes = MODS_RAYS.map(function (ray) {
      const half = D * ray.wide * (f.hi - f.lo) / 2 * widen, T = span / D + ray.open;
      const hw = function (r) { return Math.max(.8, half * (1 + T * (r - D) / span)); };
      let near = f.r0, far = f.r1;
      if (T > 0) near = Math.max(near, D - span / T + 1); else if (T < 0) far = Math.min(far, D - span / T - 1);
      const ha = hw(near), hb = hw(far), q = ha / hb - 1, gam = far * ha / hb - near;
      const c = Math.cos(ray.tilt), s = Math.sin(ray.tilt), tx = s * D, ty = D - c * D;
      const B = [[2 * ha / S, 0, -ha], [0, gam / S, near], [0, q / S, 1]];
      const H = [[c * B[0][0] - s * B[1][0] + tx * B[2][0], c * B[0][1] - s * B[1][1] + tx * B[2][1], c * B[0][2] - s * B[1][2] + tx * B[2][2]],
                 [s * B[0][0] + c * B[1][0] + ty * B[2][0], s * B[0][1] + c * B[1][1] + ty * B[2][1], s * B[0][2] + c * B[1][2] + ty * B[2][2]], B[2]];
      return 'matrix3d(' + [H[0][0], H[1][0], 0, H[2][0], H[0][1], H[1][1], 0, H[2][1], 0, 0, 1, 0, H[0][2], H[1][2], 0, H[2][2]].map(function (v) { return Number(v.toPrecision(9)); }).join(', ') + ')';
    });
    return f;
  }

  function modsRayPut(f, p, shape) { return 'rotate(' + Math.round((f.a + f.lo + p.at * (f.hi - f.lo)) * 180 / Math.PI * 1e4) / 1e4 + 'deg) scaleX(' + Math.round(p.w * 1e4) / 1e4 + ') ' + shape; }

  function modsPaint(c, soft, dir) {
    const t = Math.max(0, Math.min(100, +soft || 0)) / 2;
    if (!t) return 'rgb(' + c + ')';
    const ramp = [[0, 0], [.25, .156], [.5, .5], [.75, .844], [1, 1]];
    const up = ramp.map(function (q) { return 'rgba(' + c + ',' + q[1] + ') ' + modsN(q[0] * t) + '%'; });
    const down = ramp.slice().reverse().map(function (q) { return 'rgba(' + c + ',' + q[1] + ') ' + modsN(100 - q[0] * t) + '%'; });
    return 'linear-gradient(' + (dir || '90deg') + ', ' + up.concat(down).join(', ') + ')';
  }

  function modsTones(base, a, b, c) {
    const acc = colourOf(modsPanel), mix = function (k) { return acc.map(function (v) { return Math.round(base + (v - base) * k); }).join(','); };
    return [mix(a), mix(b)].concat(c ? [mix(c)] : []);
  }

  function modsLightCopy(into, g, take, o, tones, scale, solid) {
    const soft = Math.max(0, Math.min(100, +prefs.mods.soft || 0));
    if (take === 'fan') {
      const c = g.at(-.3, .4), R = .78 * g.h, S = Math.max(64, Math.round(Math.min(2048, 2 * R * scale)));
      const wrap = document.createElement('i'), cv = document.createElement('canvas'), x = cv.getContext('2d');
      wrap.className = 'p-ml-fan';
      wrap.style.cssText = 'left:' + modsN(c[0] - R - o[0]) + 'px;top:' + modsN(c[1] - R - o[1]) + 'px;width:' + modsN(2 * R) + 'px;height:' + modsN(2 * R) + 'px;';
      cv.width = cv.height = S;
      if (soft) { try { x.filter = 'blur(' + modsN(soft / 100 * S * .02) + 'px)'; } catch (_) {} }
      x.fillStyle = 'rgb(' + (solid || tones[1]) + ')';
      for (let i = 0; i < 5; i++) {
        const a0 = i * 2 * Math.PI / 5, a1 = a0 + 2 * Math.PI / 5 * .56;
        x.beginPath(); x.arc(S / 2, S / 2, S / 2 - 1 - (soft ? soft / 100 * S * .04 : 0), a0, a1); x.arc(S / 2, S / 2, S * .07, a1, a0, true); x.closePath(); x.fill();
      }
      wrap.appendChild(cv);
      into.appendChild(wrap);
      mods.movers.push({ el: cv, how: 'fan' });
      return;
    }

    const f = mods.fan;
    MODS_RAYS.forEach(function (ray, i) {
      const el = document.createElement('i'), p = modsRayAt(ray, MODS_LIGHT.stillAt);
      el.className = 'p-ml-ray';
      el.style.cssText = 'left:' + modsN(f.M[0] - o[0]) + 'px;top:' + modsN(f.M[1] - o[1]) + 'px;background:' + modsPaint(tones[ray.tone], soft) + ';opacity:' + Math.round(p.o * 1000) / 1000 + ';transform:' + modsRayPut(f, p, f.shapes[i]) + ';';
      into.appendChild(el);
      if (take === 'clouds') mods.movers.push({ el: el, how: 'ray', ray: ray, shape: f.shapes[i] });
    });
    if (take !== 'sweep') return;

    const m = MODS_LIGHT.slant, b = -((g.W - g.x0) / (g.w * (1 - .27 * m)) + 1.2);
    const p0 = g.at(3, 3 * m), p1 = g.at(b, b * m), p2 = g.at(3, 3 * m + MODS_LIGHT.beam);
    const beam = document.createElement('i');
    beam.className = 'p-ml-beam';
    const at = 'matrix(' + [(p1[0] - p0[0]) / 100, (p1[1] - p0[1]) / 100, (p2[0] - p0[0]) / 100, (p2[1] - p0[1]) / 100, p0[0] - o[0], p0[1] - o[1]].map(function (v) { return Math.round(v * 1000) / 1000; }).join(', ') + ')';
    beam.style.background = modsPaint(tones[2] || tones[1], soft, '180deg');
    beam.style.transform = 'translate(0px, ' + (-3 * g.H - 9 * g.h) + 'px) ' + at;
    into.appendChild(beam);
    mods.movers.push({ el: beam, how: 'sweep', at: at });
  }

  function modsInk() {
    const src = poseSrc.lean;
    if (mods.inkRead || !src) return mods.inkRgb;
    const s = src.data, sum = [0, 0, 0];
    let count = 0;
    for (let i = 0; i < s.length; i += 4) if (s[i + 3] === 255 && s[i + 1] >= 200) { sum[0] += s[i]; sum[1] += s[i + 1]; sum[2] += s[i + 2]; count++; }
    if (count) mods.inkRgb = sum.map(function (v) { return Math.round(v / count); });
    mods.inkRead = true;
    return mods.inkRgb;
  }

  function modsCaps(take) {
    const acc = colourOf(modsPanel), ink = modsInk(), u = Math.max(0, Math.min(100, +prefs.mods.unlit || 0)) / 100;
    const up = function (a, b) { return a.map(function (v, i) { return Math.max(v, b[i]); }); };
    const mix = function (k) { return acc.map(function (v) { return Math.round(5 + (v - 5) * k) + 1; }); };
    const dim = up(ink.map(function (v) { return Math.round(v * u); }), [15, 20, 16]);
    const wall = take === 'sweep' ? [mix(.16), mix(.46), mix(1)] : take === 'fan' ? [mix(.3), mix(.62)] : [mix(.3), mix(1)];
    const part = take === 'sweep' ? [.3, .55, 1] : [.6, 1];
    return { dim: dim, floor: up(dim, mix(.3)), dim0: [15, 20, 16], floor0: up([15, 20, 16], mix(.3)),
             tones: wall.map(function (w, k) { return up(up(ink.map(function (v) { return Math.round(v * part[k]) + (part[k] === 1 ? 1 : 0); }), w), dim); }) };
  }

  function modsDarkTint() {
    const el = mods.dark;
    if (!el) return;
    const c = modsCaps(mods.take), key = JSON.stringify(c);
    if (key !== mods.darkKey) {
      mods.darkKey = key;
      el.style.background = 'rgb(' + c.dim.join(',') + ')';
      el.style.setProperty('--cf', c.floor.join(','));
      el.style.setProperty('--cd0', c.dim0.join(','));
      el.style.setProperty('--cf0', c.floor0.join(','));
      c.tones.forEach(function (t, k) { el.style.setProperty('--c' + k, t.join(',')); });
    }
  }

  const MODS_GLOWS = [['eye', 'lean-eye', 'glow'], ['gem', 'lean-gem', 'gem']];
  const MODS_GLOW_OWN = { rest: 'glowRest', fade: 'glowFade', hold: 'glowHold', late: 'glowLate' };

  function modsGlowBoxes(name) {
    const src = poseSrc[name];
    if (!src) return [];
    if (src.glowBoxes) return src.glowBoxes;
    const d = src.data, W = src.w, H = poseSrc.lean ? poseSrc.lean.h : LEAN.h, n = Math.max(1, Math.round(src.h / H)), out = [];
    for (let f = 0; f < n; f++) {
      let x0 = W, y0 = H, x1 = -1, y1 = -1, r = 0, g = 0, b = 0, sum = 0;
      for (let y = 0; y < H && f * H + y < src.h; y++) {
        for (let x = 0, i = 4 * (f * H + y) * W; x < W; x++, i += 4) {
          const a = d[i + 3];
          if (a <= 8) continue;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          r += d[i] * a; g += d[i + 1] * a; b += d[i + 2] * a; sum += a;
        }
      }
      out.push(x1 < 0 ? null : { x0: x0, y0: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, W: W, H: H, frame: f, frames: n, rgb: [Math.round(r / sum), Math.round(g / sum), Math.round(b / sum)] });
    }
    src.data = null;
    return (src.glowBoxes = out);
  }

  function modsGlowList() {
    const said = mods.painting && Array.isArray(mods.painting.glows) ? mods.painting.glows.filter(Boolean) : [], out = [], used = {};
    MODS_GLOWS.forEach(function (q) {
      const all = modsGlowBoxes(q[1]), named = said.filter(function (n) { return n.kind === q[0]; }), known = named.length === all.length;
      all.forEach(function (box, f) {
        if (!box) return;
        const name = known && named[f].name ? String(named[f].name) : q[0] + (all.length > 1 ? ' ' + (f + 1) : '');
        let key = name.toLowerCase().replace(/\s+/g, ' ').trim() || q[0];
        while (used[key]) key += ' again';
        used[key] = true;
        out.push({ kind: q[0], file: q[1], knob: q[2], frame: f, box: box, name: name, key: key, label: (name.replace(/glow/ig, ' ').replace(/\s+/g, ' ').trim() || q[0]).toUpperCase() });
      });
    });
    return out;
  }

  function modsGlowShared(field, kind) { return +prefs.mods[field === 'on' ? (kind === 'gem' ? 'gem' : 'glow') : MODS_GLOW_OWN[field]] || 0; }
  function modsGlowRaw(lamp, field) { const own = (prefs.mods.glows || {})[lamp.key]; return own && typeof own[field] === 'number' && isFinite(own[field]) ? own[field] : modsGlowShared(field, lamp.kind); }

  function modsGlowOf(lamp) {
    return { on: Math.max(0, Math.min(100, modsGlowRaw(lamp, 'on'))) / 100, rest: Math.max(0, modsGlowRaw(lamp, 'rest')) / 10, fade: Math.max(.05, modsGlowRaw(lamp, 'fade') / 10),
             hold: Math.max(0, modsGlowRaw(lamp, 'hold')) / 10, late: Math.max(0, modsGlowRaw(lamp, 'late')) / 10 };
  }

  function modsGlowPicked() { const k = prefs.mods.glowPick; return (mods.glowAll || []).some(function (l) { return l.key === k; }) ? k : 'all'; }

  function modsGlowSet(field, v) {
    const pick = modsGlowPicked(), own = prefs.mods.glows;
    if (pick === 'all') {
      if (field === 'on') prefs.mods.glow = prefs.mods.gem = v; else prefs.mods[MODS_GLOW_OWN[field]] = v;
      Object.keys(own).forEach(function (k) { if (own[k]) delete own[k][field]; });
    } else (own[pick] = own[pick] || {})[field] = v;
  }

  function modsGlowStep() {
    const own = prefs.mods.glows;
    Object.keys(own).forEach(function (k) { Object.keys(MODS_GLOW_OWN).forEach(function (f) { if (own[k]) delete own[k][f]; }); if (!own[k] || !Object.keys(own[k]).length) delete own[k]; });
  }

  function modsGlowApart() { return (mods.glowAll || []).some(function (l) { return Object.keys(MODS_GLOW_OWN).some(function (f) { return modsGlowRaw(l, f) !== modsGlowShared(f, l.kind); }); }); }

  function modsGlowKnobs() {
    const row = mods.knobs.querySelector('.p-mk-glows'), all = mods.glowAll || [], pick = modsGlowPicked(), lamp = all.find(function (l) { return l.key === pick; });
    const sig = all.map(function (l) { return l.key + '=' + l.label; }).join('|');
    if (row && row.dataset.sig !== sig) {
      row.dataset.sig = sig;
      Array.from(row.querySelectorAll('button')).forEach(function (b) { b.remove(); });
      [['all', 'ALL']].concat(all.map(function (l) { return [l.key, l.label]; })).forEach(function (q) {
        const b = document.createElement('button');
        b.type = 'button'; b.dataset.mgPick = q[0]; b.textContent = q[1];
        row.appendChild(b);
      });
    }
    if (row) row.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mgPick === pick)); });
    mods.knobs.querySelectorAll('input[data-mg]').forEach(function (r) {
      const f = r.dataset.mg, k = MODS_SLIDERS.find(function (x) { return x[0] === 'g:' + f; }), v = lamp ? modsGlowRaw(lamp, f) : modsGlowShared(f, 'eye'), out = r.nextElementSibling;
      const says = !lamp && all.some(function (l) { return modsGlowRaw(l, f) !== v; }) ? 'mixed' : typeof k[6] === 'function' ? k[6](v) : v + k[6];
      if (document.activeElement !== r && +r.value !== v) r.value = v;
      if (out && out.textContent !== says) out.textContent = says;
    });
    const step = mods.knobs.querySelector('button[data-mk-step]'), apart = modsGlowApart();
    if (step && step.disabled === apart) step.disabled = !apart;
  }
  function modsShare(key) { return Math.max(0, Math.min(100, +prefs.mods[key] || 0)) / 100; }
  function modsGlow() {
    const lean = modsWanted() && modsPanel.dataset.pPose === 'lean' && !!poseSrc.lean;
    mods.glowAll = lean ? modsGlowList() : [];
    const lamps = mods.glowAll.map(function (l) { return Object.assign({ set: modsGlowOf(l) }, l); }).filter(function (l) { return l.set.on > 0; });
    if (!lamps.length) {
      if (mods.glow) { mods.glow.remove(); mods.glow = null; mods.glowSays = ''; }
      mods.lamps = [];
      modsGlowRun();
      return;
    }
    if (!mods.glow) {
      mods.glow = document.createElement('div');
      mods.glow.className = 'p-mods-glow';
      mods.glow.setAttribute('aria-hidden', 'true');
    }
    const el = mods.glow, g = modsGeo(), k = g.w / LEAN.w, halo = modsShare('halo');

    const under = Array.from(modsPanel.children).filter(function (c) { return c !== el && (c.classList.contains('p-mods-dark') || c.classList.contains('p-mods-lit') || (c.classList.contains('p-pose') && !c.classList.contains('p-pose-glow'))); }).pop();
    if (!under) modsPanel.prepend(el); else if (el.previousElementSibling !== under) under.after(el);
    const says = [g.x0, g.y0, g.w, g.h].map(function (v) { return Math.round(v * 1000) / 1000; }).join(',') + '|' + lamps.map(function (l) { return [l.key, l.frame, l.box.frames, l.box.x0, l.box.y0, l.box.w, l.box.h].join(':'); }).join(',') + '|' + halo;
    if (says !== mods.glowSays) {
      mods.glowSays = says;
      [['left', g.x0], ['top', g.y0], ['width', g.w], ['height', g.h]].forEach(function (v) { el.style[v[0]] = Math.round(v[1] * 1000) / 1000 + 'px'; });
      el.textContent = '';
      lamps.forEach(function (l) {

        const b = l.box, x = Math.max(0, b.x0 - 2), y = Math.max(0, b.y0 - 2), w = Math.min(b.W, b.x0 + b.w + 2) - x, h = Math.min(b.H, b.y0 + b.h + 2) - y, c = b.rgb.join(','), i = document.createElement('i'), pc = function (v) { return (v * 100).toFixed(4) + '%'; };
        const all = b.H * b.frames, down = b.frame * b.H + y;
        i.dataset.g = l.kind; i.dataset.k = l.key;
        i.style.cssText = 'left:' + pc(x / b.W) + ';top:' + pc(y / b.H) + ';width:' + pc(w / b.W) + ';height:' + pc(h / b.H) + ';background-size:' + pc(b.W / w) + ' ' + pc(all / h) + ';background-position:' + pc(b.W > w ? x / (b.W - w) : 0) + ' ' + pc(all > h ? down / (all - h) : 0) + ';' +
          (halo > 0 ? 'filter:drop-shadow(0 0 ' + modsN(5 * k) + 'px rgba(' + c + ',' + (.85 * halo).toFixed(3) + ')) drop-shadow(0 0 ' + modsN(16 * k) + 'px rgba(' + c + ',' + (.7 * halo).toFixed(3) + '));' : '');
        el.appendChild(i);
      });
    }
    mods.lamps = lamps.map(function (l, n) { return Object.assign(l, { el: el.children[n] }); });
    modsGlowRun();
  }

  function modsGlowRun(lead) {
    const low = modsShare('glowLow'), open = modsOpen() || modsPanel.classList.contains('p-mods-leave'), seen = {};
    const tl = document.timeline, now = tl && typeof tl.currentTime === 'number' ? tl.currentTime : performance.now();
    let moved = false;
    mods.lamps.forEach(function (l) {
      const el = l.el, q = l.set, D = (q.rest + q.hold + 2 * q.fade) * 1000, swells = !!el.animate && !calm.matches && low < 1;
      const key = swells ? [q.fade, q.hold, q.rest, low, q.on].join('|') : '';
      if (el._pKey !== key) {
        if (el._pulse) { try { el._pulse.cancel(); } catch (_) {} }
        el._pulse = null; el._pKey = key; el._pAt = '';
        if (swells) {
          try {
            el._pulse = el.animate([{ opacity: low * q.on, offset: 0, easing: 'ease-in-out' }, { opacity: q.on, offset: q.fade * 1000 / D }, { opacity: q.on, offset: (q.fade + q.hold) * 1000 / D, easing: 'ease-in-out' }, { opacity: low * q.on, offset: (2 * q.fade + q.hold) * 1000 / D }, { opacity: low * q.on, offset: 1 }], { duration: D, iterations: Infinity });
            el._pulse.pause();
          } catch (_) { el._pulse = null; }
        }
      }
      const steady = el._pulse ? '' : String(Math.round(q.on * (calm.matches ? .75 : 1) * 1000) / 1000);
      if (el.style.opacity !== steady) el.style.opacity = steady;
      seen[l.key] = key + '|' + q.late;
      if (mods.glowKeys[l.key] !== undefined && mods.glowKeys[l.key] !== seen[l.key]) moved = true;
    });
    mods.glowKeys = seen;
    if (typeof lead === 'number') mods.glowT0 = now + lead; else if (moved || mods.glowT0 === undefined) mods.glowT0 = now;
    const held = mods.glowHeld, T0 = mods.glowT0;
    mods.lamps.forEach(function (l) {
      const a = l.el._pulse, q = l.set, D = (q.rest + q.hold + 2 * q.fade) * 1000, top = q.fade * 1000;
      if (!a) return;
      try {
        if (held) { a.pause(); a.currentTime = held.clock ? (((top + held.at - q.late * 1000) % D) + D) % D : held.at; l.el._pAt = ''; }
        else if (open) {
          const at = T0 + '|' + q.late;
          if (l.el._pAt !== at || a.playState !== 'running') {
            let from = T0 + q.late * 1000 - top;
            if (from > now) from -= Math.ceil((from - now) / D) * D;
            a.startTime = from; l.el._pAt = at;
          }
        } else if (a.playState === 'running') { a.pause(); l.el._pAt = ''; }
      } catch (_) {}
    });
  }

  function modsBodyMask() {
    const src = poseSrc.lean;
    if (mods.maskUrl || mods.masking || !src) return;
    mods.masking = true;
    try {
      const s = src.data, c = document.createElement('canvas'), out = new ImageData(src.w, src.h), d = out.data;
      c.width = src.w; c.height = src.h;
      for (let i = 0; i < s.length; i += 4) { d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = s[i + 3] * Math.max(0, 1 - s[i + 1] / 96); }
      c.getContext('2d').putImageData(out, 0, 0);
      c.toBlob(function (blob) {
        mods.masking = false;
        if (!blob || !alive) return;
        mods.maskUrl = URL.createObjectURL(blob);
        modsQueue();
      });
    } catch (_) { mods.masking = false; }
  }
  function modsWall() {
    if (!mods.slab) return;
    const on = prefs.mods.back === 'wall', g = on ? modsGeo() : null, take = on ? modsTake() : '';
    const lean = on && modsPanel.dataset.pPose === 'lean' && !!poseSrc.lean;
    const body = lean && +prefs.mods.onEli > 0;
    if (body) modsBodyMask();
    const key = on ? [g.W, g.H, prefs.mods.es, prefs.mods.ex, prefs.mods.ey, take, lean ? 1 : 0, prefs.mods.angle, prefs.mods.spread, prefs.mods.soft, prefs.mods.floor, +prefs.mods.unlit < 100 ? 1 : 0, body ? (mods.maskUrl ? 2 : 1) : 0].join(',') : '';
    if (key !== mods.wallKey) {
      mods.wallKey = key;
      mods.anims.forEach(function (a) { try { a.cancel(); } catch (_) {} });
      mods.anims = []; mods.movers = []; mods.runKey = '';
      if (mods.wall) { mods.wall.remove(); mods.wall = null; }
      mods.geo = g; mods.take = take; mods.fan = on ? modsFan(g) : null;
      if (on) modsWallDraw(g, take, lean);
      modsOnHer(g, take, lean);
    }
    modsDarkTint();
    modsLightRun();
  }
  function modsWallDraw(g, take, lean) {
    const n = modsN, W = g.W, H = g.H, w = g.w, h = g.h, x0 = g.x0, y0 = g.y0, edge = g.edge, f = mods.fan;
    const far = g.far, up = [edge(y0 - 2.2 * h), y0 - 2.2 * h];
    const ground = g.ground, ge = g.ge, gm = g.gm, gy = g.gy;

    const courses = [];
    for (let y = ground, d = .112 * h; y > -40 && courses.length < 40; y -= d, d *= .94) {
      const e = edge(y), m = (far[1] - y) / (far[0] - e);
      courses.push({ y: y, e: e, m: m, at: function (x) { return this.y + this.m * (x - this.e); } });
    }
    let lines = '';
    courses.forEach(function (c, k) {
      lines += 'M' + n(c.e) + ',' + n(c.y) + 'L0,' + n(c.at(0));
      const above = courses[k + 1];
      if (!above) return;
      for (let j = 0; j < 12; j++) {
        const x = c.e - (j + (k % 2 ? .5 : 1)) * .34 * w * Math.pow(.94, k);
        if (x < -20) break;
        const py = c.at(x), dx = up[0] - x, dy = up[1] - py, t = (above.y + above.m * (x - above.e) - py) / (dy - above.m * dx);
        lines += 'M' + n(x) + ',' + n(py) + 'L' + n(x + t * dx) + ',' + n(py + t * dy);
      }
    });
    const face = [[0, 0], [edge(0), 0], [edge(H), H], [0, H]];

    const across = prefs.mods.floor !== 'her', end = across ? W + .4 * w : x0 + 1.02 * w;
    const floor = [[-.1 * w, gy(-.1 * w)], [end, gy(end)], [end - .05 * w, H + 2], [-.15 * w, H + 2]];
    const fine = Math.min(2, window.devicePixelRatio || 1);

    const low = take === 'sweep', fan = take === 'fan';
    const wall = mods.wall = document.createElement('div');
    wall.className = 'p-mods-wall';
    wall.setAttribute('aria-hidden', 'true');
    wall.appendChild(modsSvg('p-mw-base', W, H, '<polygon class="p-mw-face" points="' + modsPts(face) + '"/><polygon class="p-mw-dim" points="' + modsPts(floor) + '"/>'));

    const light = document.createElement('div');
    light.className = 'p-mw-light';
    modsLightCopy(light, g, take, [0, 0], low ? modsTones(5, .16, .46, 1) : fan ? modsTones(5, .3, .62) : modsTones(5, .3, 1), fine);
    wall.appendChild(light);
    if (lean) {

      const px = function (p) { return n(p[0]) + 'px ' + n(p[1]) + 'px'; }, r4 = function (v) { return Math.round(v * 1e4) / 1e4; };
      const reach = .5 * w, soles = .992 * h, strip = Math.max(4, y0 + soles - gy(x0 + .51 * w));
      const flat = Math.max(.02, Math.min(.35, strip / Math.max(1, reach * Math.cos(f.a)))), lay = Math.tan(f.a);
      const shade = function (cls, clip, put) {
        const box = document.createElement('i'), sh = document.createElement('i');
        box.className = 'p-mw-shadebox';
        box.style.clipPath = 'polygon(' + clip.map(px).join(', ') + ')';
        sh.className = 'p-mw-shade' + cls;
        sh.style.cssText = 'left:' + n(x0) + 'px;top:' + n(y0) + 'px;width:' + n(w) + 'px;height:' + n(h) + 'px;' + put;
        box.appendChild(sh);
        wall.appendChild(box);
      };
      shade(' p-mw-onfloor', floor, 'transform-origin:0 0;transform:matrix(1, 0, ' + r4(lay) + ', ' + r4(flat) + ', ' + n(-lay * soles) + ', ' + n(soles * (1 - flat)) + ');');
      shade('', [[0, 0], [edge(0), 0], [ge, ground], [0, gy(0)]], 'transform-origin:' + n(f.M[0] - x0) + 'px ' + n(f.M[1] - y0) + 'px;transform:translate(0px, ' + n(-strip) + 'px) scale(' + r4(1 + reach / f.D) + ');');
    }
    wall.appendChild(modsSvg('p-mw-top', W, H, '<defs><clipPath id="p-mods-face"><polygon points="' + modsPts(face) + '"/></clipPath></defs>' +
      '<g clip-path="url(#p-mods-face)"><path class="p-mw-joints" d="' + lines + '"/></g>'));

    const sheet = function (from, along, down) {
      const c = document.createElement('i');
      c.className = 'p-mw-cover';
      c.style.transform = 'matrix(' + [along[0] / 100, along[1] / 100, down[0] / 100, down[1] / 100, from[0], from[1]].map(function (v) { return Math.round(v * 1000) / 1000; }).join(', ') + ')';
      wall.appendChild(c);
    };
    const over = W - ge + 400;
    sheet([ge, ground], [over, gm * over], [edge(-300) - ge, -300 - ground]);
    if (!across) sheet([end, gy(end) - 1], [over, gm * over], [-.07 * w, (H + 2 - gy(end)) * 1.4 + 1]);
    mods.slab.appendChild(wall);
  }

  function modsOnHer(g, take, lean) {
    const wantDark = !!lean && +prefs.mods.unlit < 100, wantLit = !!lean && +prefs.mods.onEli > 0 && !!mods.maskUrl;
    if (!wantDark && mods.dark) { mods.dark.remove(); mods.dark = null; }
    if (!wantLit && mods.lit) { mods.lit.remove(); mods.lit = null; }
    mods.darkKey = '';
    if (!wantDark && !wantLit) return;
    const n = modsN, w = g.w, h = g.h, x0 = g.x0, y0 = g.y0, low = take === 'sweep', fine = Math.min(1.25, window.devicePixelRatio || 1);
    const box = function (name, at, url) {
      let el = mods[name];
      if (!el) {
        el = mods[name] = document.createElement('div');
        el.className = 'p-mods-' + name;
        el.setAttribute('aria-hidden', 'true');
        if (url) { el.style.setProperty('-webkit-mask-image', 'url("' + url + '")'); el.style.setProperty('mask-image', 'url("' + url + '")'); }
      }
      el.textContent = '';
      [['left', at[0]], ['top', at[1]], ['width', at[2]], ['height', at[3]]].forEach(function (v) { el.style[v[0]] = Math.round(v[1] * 1000) / 1000 + 'px'; });
      return el;
    };
    if (wantDark) {

      const k = w / LEAN.w, e = LIVE_EDGE.lean, dpr = window.devicePixelRatio || 1;
      let grid = 1;
      for (let i = 1; i <= 16; i++) if (Math.abs(i * dpr - Math.round(i * dpr)) < 1e-4) { grid = i; break; }
      const left = Math.floor((x0 - e.l * k) / grid) * grid, top = Math.floor((y0 - e.t * k) / grid) * grid;
      const at = [left, top, Math.ceil((x0 + w + e.r * k) / grid) * grid - left, Math.ceil((g.H + 2) / grid) * grid - top];
      const dark = box('dark', at), foot = document.createElement('i');
      foot.className = 'p-md-floor';
      foot.style.clipPath = 'polygon(' + [[-8, g.gy(at[0] - 8) - at[1] - 1.5], [at[2] + 8, g.gy(at[0] + at[2] + 8) - at[1] - 1.5], [at[2] + 8, at[3] + 8], [-8, at[3] + 8]].map(function (p) { return n(p[0]) + 'px ' + n(p[1]) + 'px'; }).join(', ') + ')';
      dark.appendChild(foot);
      const caps = modsCaps(take), shafts = document.createElement('div');
      shafts.className = 'p-md-light';
      dark.appendChild(shafts);
      modsLightCopy(shafts, g, take, [at[0], at[1]], ['var(--c0)', 'var(--c1)', 'var(--c2)'], fine, caps.tones[1].join(','));
    }
    if (wantLit) modsLightCopy(box('lit', [x0, y0, w, h], mods.maskUrl), g, take, [x0, y0], low ? modsTones(3, .1, .24, .62) : modsTones(3, .2, .46), fine);

    let after = modsPanel.querySelector(':scope > .p-pose-live') || modsPanel.querySelector(':scope > .p-pose');
    [mods.dark, mods.lit].forEach(function (el) {
      if (!el) return;
      if (!after) modsPanel.prepend(el); else if (el.previousElementSibling !== after) after.after(el);
      after = el;
    });
  }

  function modsLightRun() {
    const g = mods.geo, f = mods.fan, pace = Math.max(0, +prefs.mods.pace || 0) / 100;
    const live = !!g && mods.movers.length > 0 && modsWanted() && pace > 0 && !calm.matches;
    const key = live ? mods.wallKey + '|' + pace : '';
    if (key !== mods.runKey) {
      mods.anims.forEach(function (a) { try { a.cancel(); } catch (_) {} });
      mods.anims = []; mods.runKey = key;
      if (live) {
        const V = g.step, m = MODS_LIGHT.slant;
        const sA = -g.y0 / g.h - 3 * m - MODS_LIGHT.beam - .15;
        const sB = (g.H - g.y0) / g.h + ((g.W - g.x0) / (g.w * (1 - .27 * m)) + 1.2) * m + .15;
        const across = Math.min(.9, (sB - sA) / MODS_LIGHT.beamPace * 1000 / MODS_LIGHT.sweepMs);
        mods.movers.forEach(function (mv) {
          const put = function (s) { return 'translate(' + modsN(s * V[0]) + 'px, ' + modsN(s * V[1]) + 'px) ' + mv.at; };
          const K = mv.how === 'ray' ? mv.ray.at.length - 1 : 0;
          const frames = mv.how === 'ray' ? mv.ray.at.map(function (_, k) { return { offset: k / K, opacity: mv.ray.o[k], transform: modsRayPut(f, { at: mv.ray.at[k], w: mv.ray.w[k] }, mv.shape) }; })
                       : mv.how === 'sweep' ? [{ transform: put(sA), offset: 0 }, { transform: put(sB), offset: across }, { transform: put(sB), offset: 1 }]
                       : [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }];
          const ms = (mv.how === 'ray' ? mv.ray.life * 1000 : mv.how === 'sweep' ? MODS_LIGHT.sweepMs : MODS_LIGHT.fanMs) / pace;
          try { const a = mv.el.animate(frames, { duration: ms, iterations: Infinity, iterationStart: mv.how === 'ray' ? mv.ray.from : 0 }); a.pause(); mods.anims.push(a); } catch (_) {}
        });
      }
    }
    const play = live && modsOpen();
    mods.anims.forEach(function (a) {
      try {
        if (mods.held >= 0) { a.pause(); a.currentTime = mods.held; }
        else if (play) { if (a.playState !== 'running') a.startTime = 0; }
        else if (a.playState === 'running') a.pause();
      } catch (_) {}
    });
  }

  function modsMark() {
    const modal = modsPanel.querySelector('.modal');
    if (!modal) return;
    Array.from(modal.children).forEach(function (el) {
      let t = '';
      if (el.id === 'mods-section' || el.id === 'ext-status-panel') t = 'mine';
      else if (el.id === 'endorsed-section') t = 'more';
      else if (el.id === 'themes-section') t = 'more';   // GobboNet 1.8.5 (bundled copy): its THEMES list goes with the endorsed list
      else if (el.querySelector && el.querySelector('#ext-enabled, #ext-styles-list, #ext-scripts-list, #macro-list')) t = 'make';
      if (t && el.dataset.pMt !== t) el.dataset.pMt = t;
      if (t !== 'make') return;

      let part = el.querySelector('#ext-enabled') ? 'styles scripts' : '';
      MODS_PARTS.forEach(function (q) { if (!part && el.querySelector(q[2])) part = q[0]; });
      if (part && el.dataset.pMp !== part) el.dataset.pMp = part;
    });
    // GobboNet 1.8.5 (bundled copy): MODS's sections fold like CONFIG's. Where this
    // stage hides a section's heading, nothing could unfold it, so it is kept open
    // (marked as GobboNet's own unfold, so it is not remembered as the user's choice).
    Array.from(modal.children).forEach(function (el) {
      if (el.tagName !== 'DETAILS' || el.open) return;
      const head = el.querySelector(':scope > summary');
      if (head && getComputedStyle(head).display === 'none') { el._byCode = true; el.open = true; }
    });
  }

  function modsQueue() { if (mods.queued) return; mods.queued = true; requestAnimationFrame(function () { mods.queued = false; if (alive) modsSync(); }); }
  function modsOrdinal(n) { const t = n % 100; return n + (t > 10 && t < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }

  function modsCard() {
    const card = mods.card, list = modsList(), row = modsRows().find(function (r) { return r.dataset.modId === mods.picked; });
    let i = list.findIndex(function (m) { return m.id === mods.picked; }), m = list[i], of = list.length;
    if (!m && row) {
      const name = row.querySelector('.mod-name'), meta = row.querySelector('.mod-meta'), err = row.querySelector('.mod-error');
      m = { id: mods.picked, name: name ? name.textContent : mods.picked, description: meta ? meta.textContent : '', enabled: row.classList.contains('mod-on'), error: err ? err.textContent.replace(/^Cannot load:\s*/, '') : '', files: null };
      i = modsRows().indexOf(row); of = modsRows().length;
    }
    const key = m ? JSON.stringify([m.id, m.name, m.version, m.description, !!m.enabled, m.error, m.origin, m.author, (m.files || []).map(function (f) { return f.name || f.path || f.url; }), i, of]) : '';
    if (key === mods.shown) return;
    mods.shown = key;
    card.textContent = '';
    card.hidden = !m;
    if (!m) return;
    const add = function (tag, cls, text, into) { const el = document.createElement(tag); el.className = cls; el.textContent = text; (into || card).appendChild(el); return el; };
    card.dataset.state = m.error ? 'broken' : m.enabled ? 'on' : 'off';
    add('div', 'p-mods-card-state', m.error ? 'CANNOT LOAD' : m.enabled ? 'ON' : 'OFF');
    add('div', 'p-mods-card-name', m.name || m.id);
    const by = [m.version ? 'v' + m.version : '', m.author ? 'by ' + m.author : ''].filter(Boolean).join('  ·  ');
    if (by) add('div', 'p-mods-card-by', by);
    if (m.description) add('p', 'p-mods-card-what', m.description);
    const facts = document.createElement('dl');
    const fact = function (k, v) { add('dt', '', k, facts); add('dd', '', v, facts); };
    if (i >= 0) fact('LOADS', modsOrdinal(i + 1) + ' of ' + of);
    if (m.files) {
      const files = m.files.filter(function (f) { return f.type === 'css' || f.type === 'js'; }).map(function (f) { return f.name || String(f.path || '').split('/').pop() || f.type; });
      fact('FILES', files.length ? files.join(', ') : 'none yet');
      fact('FROM', { editor: 'made in this panel', legacy: 'your extensions from before 1.7.9', endorsed: 'the endorsed list', bundled: 'a theme that comes with GobboNet' /* GobboNet 1.8.5 */ }[m.origin] || 'added by hand');
    }
    card.appendChild(facts);
    if (m.error) add('p', 'p-mods-card-err', 'Cannot load: ' + m.error);
  }
  function modsSync() {
    if (!modsPanel) return;
    mods.syncs++;
    const want = modsWanted(), st = want ? 'stage' : 'off';
    if (root.dataset.pMods !== st) root.dataset.pMods = st;
    const staged = want + '|' + calm.matches;
    if (mods.staged !== staged) {
      const first = mods.staged === undefined;
      mods.staged = staged;
      if (!first && modsOpen()) {
        const still = modsPanel.querySelector(':scope > .p-pose');
        if (!want) { if (live.panel === modsPanel) { liveOff(); glowOff(); } }
        else if (still && still.width && modsPanel.dataset.pPose === 'lean') sceneIn(modsPanel, still, 'lean');
      }
    }
    if (root.dataset.pModsBack !== prefs.mods.back) root.dataset.pModsBack = prefs.mods.back;
    if (root.dataset.pModsParts !== prefs.mods.parts) root.dataset.pModsParts = prefs.mods.parts;
    if (want || mods.tabs) modsBuild();
    if (mods.knobs) {
      mods.knobs.classList.toggle('p-folded', !prefs.mods.knobsOpen);
      mods.knobs.querySelectorAll('button[data-mk][data-v]').forEach(function (b) { b.setAttribute('aria-pressed', String(prefs.mods[b.dataset.mk] === b.dataset.v)); });
      mods.knobs.querySelectorAll('input[data-ms]').forEach(function (r) {
        const idle = !!r.dataset.mfor && r.dataset.mfor !== prefs.mods.emerge;
        if (r.disabled !== idle) r.disabled = idle;
        const v = +prefs.mods[r.dataset.ms] || 0, out = r.nextElementSibling, unit = MODS_SLIDERS.find(function (k) { return k[0] === r.dataset.ms; })[6], says = typeof unit === 'function' ? unit(v) : v + unit;
        if (document.activeElement !== r && +r.value !== v) r.value = v;
        if (out && out.textContent !== says) out.textContent = says;
      });
    }
    if (!want || !mods.tabs) { modsLightRun(); modsGlow(); if (mods.knobs) modsGlowKnobs(); return; }
    modsMark();
    if (modsPanel.dataset.pModsTab !== mods.tab) modsPanel.dataset.pModsTab = mods.tab;
    if (modsPanel.dataset.pModsPart !== mods.part) modsPanel.dataset.pModsPart = mods.part;
    mods.tabs.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.tab === mods.tab)); });
    mods.parts.querySelectorAll('button').forEach(function (b) {
      const q = MODS_PARTS.find(function (x) { return x[0] === b.dataset.part; }), l = modsPanel.querySelector(q[2]), count = String(l ? l.querySelectorAll(q[3]).length : 0), i = b.querySelector('i');
      b.setAttribute('aria-pressed', String(b.dataset.part === mods.part));
      if (i.textContent !== count) i.textContent = count;
    });

    [['--p-md-es', prefs.mods.es], ['--p-md-ex', prefs.mods.ex], ['--p-md-ey', prefs.mods.ey], ['--p-md-on', prefs.mods.onEli], ['--p-md-room', prefs.mods.room], ['--p-md-shade', prefs.mods.shade]].forEach(function (v) { const says = String(+v[1] || 0); if (modsPanel.style.getPropertyValue(v[0]) !== says) modsPanel.style.setProperty(v[0], says); });
    modsWall();
    modsGlow();
    if (mods.knobs) modsGlowKnobs();
    if (modsOpen()) modsWayReady();

    const warn = modsPanel.querySelector('.modal > .ext-warning-box'), top = warn && modsOpen() ? Math.round(warn.getBoundingClientRect().bottom + 16) + 'px' : '';
    if (top && modsPanel.style.getPropertyValue('--p-md-top') !== top) modsPanel.style.setProperty('--p-md-top', top);

    const rows = modsRows(), ids = rows.map(function (r) { return r.dataset.modId; });
    if (ids.indexOf(mods.picked) < 0) mods.picked = ids[0] || '';
    rows.forEach(function (r) { const on = r.dataset.modId === mods.picked; if (r.classList.contains('p-mods-picked') !== on) r.classList.toggle('p-mods-picked', on); });
    const list = document.getElementById('mods-list');
    if (mods.inList && list && !list.contains(document.activeElement) && modsOpen() && mods.tab === 'mine') {
      const r = rows[ids.indexOf(mods.picked)], to = r && (r.querySelector('.mod-switch:not(:disabled)') || r.querySelector('button:not(:disabled)'));
      if (to) to.focus({ preventScroll: true }); else mods.inList = false;
    }
    modsCard();

    const said = document.getElementById('mods-note');
    if (said && mods.note) {
      const text = said.style.display === 'none' ? '' : (said.textContent || '').trim();
      if (mods.note.textContent !== text) mods.note.textContent = text;
      if (mods.note.hidden !== !text) mods.note.hidden = !text;
      mods.note.classList.toggle('p-bad', said.classList.contains('mods-note-error'));
    }
  }
  function modsPick(id, keys) {
    if (!id || (id === mods.picked && !keys)) return;
    mods.picked = id;
    modsSync();
    if (!keys) return;
    const r = modsRows().find(function (x) { return x.dataset.modId === id; }), to = r && (r.querySelector('.mod-switch:not(:disabled)') || r.querySelector('button:not(:disabled)'));
    if (to) to.focus({ preventScroll: true });
    if (r && r.scrollIntoView) r.scrollIntoView({ block: 'nearest' });
  }
  function modsTab(tab) {
    if (!MODS_TABS.some(function (t) { return t[0] === tab; })) return;
    mods.tab = tab;
    modsSync();
    const modal = modsPanel.querySelector('.modal');
    if (modal && modsWanted()) modal.scrollTop = 0;
  }

  function modsPart(part) {
    if (!MODS_PARTS.some(function (q) { return q[0] === part; })) return;
    mods.part = part;
    modsSync();
    const modal = modsPanel.querySelector('.modal');
    if (modal && modsWanted()) modal.scrollTop = 0;
  }

  function modsSeen(el) { return !!el && !el.disabled && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'; }

  function modsStops() {
    const modal = modsPanel.querySelector('.modal');
    if (!modal) return [];
    if (mods.tab === 'mine') return modsRows().map(function (r) { return r.querySelector('.mod-switch:not(:disabled)') || r.querySelector('button:not(:disabled)'); }).filter(Boolean);
    const out = [];
    Array.from(modal.children).forEach(function (sec) {
      if (sec.dataset.pMt !== mods.tab || !modsSeen(sec)) return;
      if (sec === mods.parts) { const b = sec.querySelector('button[aria-pressed="true"]') || sec.querySelector('button'); if (b) out.push(b); return; }
      sec.querySelectorAll('button, input:not([type="hidden"]), textarea, select, a[href]').forEach(function (el) { if (modsSeen(el) && !el.closest('.tip-body')) out.push(el); });
    });
    if (mods.tab === 'make') ['ext-save-btn', 'ext-clear-btn'].forEach(function (id) { const b = document.getElementById(id); if (modsSeen(b)) out.push(b); });
    return out;
  }
  function modsKey(e) {
    if (!modsOpen() || !modsWanted() || e.altKey || e.ctrlKey || e.metaKey) return;
    const key = e.key;
    if (!/^(ArrowDown|ArrowUp|ArrowLeft|ArrowRight|Home|End|Enter)$/.test(key)) return;
    if (document.querySelector('.modal-backdrop.open:not(#ext-modal)') || document.body.classList.contains('tour-open')) return;
    const t = e.target && e.target.closest ? e.target : document.body, inside = modsPanel.contains(t);
    if (t.closest('.p-mods-knobs, select, [contenteditable], .tip-body, input[type="range"]')) return;
    const line = t.matches('input') && !/^(checkbox|radio|button|submit|reset|file|range|color)$/.test(t.type), tall = t.matches('textarea');
    const take = function () { e.preventDefault(); e.stopPropagation(); };
    if (key === 'Enter') {
      if (inside && t.matches('input[type="checkbox"]') && !t.disabled) { take(); t.click(); }
      return;
    }
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      if (line || tall || t.closest('.p-mods-tabs, .p-mods-parts')) return;
      const i = MODS_TABS.findIndex(function (q) { return q[0] === mods.tab; });
      take();
      modsTab(MODS_TABS[(i + (key === 'ArrowRight' ? 1 : MODS_TABS.length - 1)) % MODS_TABS.length][0]);
      const b = mods.tabs.querySelector('button[aria-pressed="true"]');
      if (b) b.focus({ preventScroll: true });
      return;
    }
    if ((key === 'Home' || key === 'End') && (line || tall || t.closest('.p-mods-tabs, .p-mods-parts'))) return;
    if (tall && !(key === 'ArrowUp' ? t.selectionStart === 0 && t.selectionEnd === 0 : key === 'ArrowDown' && t.selectionStart === t.value.length)) return;
    const onTabs = !!t.closest('.p-mods-tabs');
    if (onTabs && key === 'ArrowUp') return;
    const stops = modsStops();
    if (!stops.length) return;
    let i = stops.indexOf(t);
    if (i < 0 && inside && mods.tab === 'mine') { const row = t.closest('.mod-row'); i = row ? modsRows().indexOf(row) : -1; }
    let to;
    if (key === 'Home') to = 0;
    else if (key === 'End') to = stops.length - 1;
    else if (i < 0) to = key === 'ArrowUp' ? stops.length - 1 : mods.tab === 'mine' ? Math.max(0, modsRows().findIndex(function (r) { return r.dataset.modId === mods.picked; })) : 0;
    else if (key === 'ArrowUp' && i === 0) {
      const b = mods.tabs.querySelector('button[aria-pressed="true"]');
      take();
      if (b) b.focus({ preventScroll: true });
      return;
    }
    else to = Math.max(0, Math.min(stops.length - 1, i + (key === 'ArrowDown' ? 1 : -1)));
    take();
    if (mods.tab === 'mine') { mods.inList = true; modsPick(modsRows()[to].dataset.modId, true); return; }
    const el = stops[to];
    el.focus({ preventScroll: true });
    if (el.scrollIntoView && !el.closest('.p-mods-parts') && modsPanel.querySelector('.modal').contains(el)) el.scrollIntoView({ block: 'nearest' });
  }

  function modsBare(e) { if (e.target === modsPanel && modsWanted()) e.stopImmediatePropagation(); }

  function modsPainting() {
    const said = mods.knobs && mods.knobs.querySelector('.p-mods-said'), src = poseSrc.lean;
    if (!said || !labHere() || !src || !src.url || !/pose-lean\.png/.test(src.url)) return;
    mods.paintingAsked++;
    try {
      fetch(src.url.replace(/pose-lean\.png.*$/, 'pose-lean.json'), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j || !alive) return;
        const at = new Date(j.cutAt), two = function (v) { return (v < 10 ? '0' : '') + v; }, fresh = +at > src.at;
        if (!fresh) { const had = JSON.stringify(mods.painting && mods.painting.glows); mods.painting = j; if (JSON.stringify(j.glows) !== had) modsQueue(); }
        said.textContent = 'YOUR PAINTING: brought in at ' + (isNaN(at) ? '?' : two(at.getHours()) + ':' + two(at.getMinutes()) + ':' + two(at.getSeconds())) + (fresh ? ' (reload this page to see it)' : '') +
          '. Eye glow: ' + (j.eyeLayers && j.eyeLayers.length ? 'your layer "' + j.eyeLayers.join('", "') + '"' : 'none (no layer shown with "eye" and "glow" in its name)') +
          '. Gem glow: ' + (j.gemLayers && j.gemLayers.length ? 'your layers "' + j.gemLayers.join('", "') + '"' : 'none (no other layer shown with "glow" in its name)') + '. Each glow layer has a clock of its own (GLOW, SETS).';
      }).catch(function () {});
    } catch (_) {}
  }

  const modsWay = { timers: [] };
  const MODS_BLACK = { ms: 300, hold: 80, reveal: 240 };
  const MODS_EMERGE = ['draw', 'fade', 'spell', 'light', 'eye', 'slide'];
  const MODS_SMOKE = { n: 20, w: 56, h: 112, padX: .15, padY: .05 };
  function modsWayWanted() { return alive && !!prefs.wipes && !calm.matches && modsWanted() && prefs.mods.way === 'shadow' && !!pass.firstChild.animate; }
  function modsWayLater(fn, ms) { modsWay.timers.push(later(fn, ms)); }
  function modsWayClear() {
    modsWay.timers.forEach(clearTimeout); modsWay.timers = [];
    ['p-mods-veil', 'p-mods-night', 'p-mods-rise', 'p-mods-leave', 'p-mods-sink'].forEach(function (c) { if (modsPanel.classList.contains(c)) modsPanel.classList.remove(c); });
    modsFxEnd();
  }
  function modsRiseMs() { return Math.max(60, +prefs.mods.wayIn || 0) * tNow(); }
  function modsSinkMs() { return Math.max(60, +prefs.mods.wayOut || 0) * tNow(); }
  function modsBlackParts() { return outParts({ ms: MODS_BLACK.ms, hold: MODS_BLACK.hold, reveal: MODS_BLACK.reveal }, passGeo(), tNow()); }

  function modsOutMs() { const q = modsBlackParts(); return .8 * modsSinkMs() + q.on + q.hold / 2; }

  function modsSmoke() {
    if (mods.smokeUrl !== undefined) return mods.smokeUrl;
    mods.smokeUrl = '';
    try {
      const n = MODS_SMOKE.n, w = MODS_SMOKE.w, h = MODS_SMOKE.h, F = new Float32Array(w * h);
      let seed = 20261127;
      const rnd = function () { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
      [[4, 8, 1], [9, 18, .65], [19, 38, .3]].forEach(function (L) {
        const gw = L[0], gh = L[1], G = new Float32Array((gw + 1) * (gh + 1));
        for (let i = 0; i < G.length; i++) G[i] = rnd();
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const fx = x / (w - 1) * gw * .9999, fy = y / (h - 1) * gh * .9999, x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
          const a = G[y0 * (gw + 1) + x0], b = G[y0 * (gw + 1) + x0 + 1], c = G[(y0 + 1) * (gw + 1) + x0], d = G[(y0 + 1) * (gw + 1) + x0 + 1];
          F[y * w + x] += L[2] * (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy);
        }
      });
      const order = Array.from(F.keys()).sort(function (i, j) { return F[i] - F[j]; }), turn = new Float32Array(w * h), soft = .16;
      order.forEach(function (i, k) { turn[i] = k / (order.length - 1); });
      const c = document.createElement('canvas');
      c.width = n * w; c.height = h;
      const cx = c.getContext('2d'), im = cx.createImageData(n * w, h);
      for (let k = 0; k < n; k++) {
        const p = -soft + k / (n - 1) * (1 + 2 * soft);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const t = Math.max(0, Math.min(1, (p - turn[y * w + x]) / soft * .5 + .5)), o = 4 * (y * n * w + k * w + x);
          im.data[o] = im.data[o + 1] = im.data[o + 2] = 255; im.data[o + 3] = Math.round(255 * t * t * (3 - 2 * t));
        }
      }
      cx.putImageData(im, 0, 0);
      const url = c.toDataURL('image/png');
      if (/^data:image\/png/.test(url)) mods.smokeUrl = url;
    } catch (_) { mods.smokeUrl = ''; }
    return mods.smokeUrl;
  }

  const MODS_FX = { cell: 2, gap: 6, hers: .86, hold: .12, tick: 16, gust: 1600,
                    draw: { soft: .014, body: .3, tail: .07 },
                    spell: { soft: [.12, .03], tail: .13, motes: 900, puffs: 70 } };
  const modsFx = { ok: undefined, canvas: null, gl: null, u: null, sent: '', turns: null, sparks: null, sx: null, dots: null, run: null, raf: 0, gustRaf: 0, warmT: 0, last: null };

  function modsFxChip() {
    if (modsFx.ok !== undefined) return modsFx.ok;
    modsFx.ok = false;
    try {
      const c = document.createElement('canvas');
      c.className = 'p-mods-fx';
      c.setAttribute('aria-hidden', 'true');
      const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
      if (!gl) return false;
      const sh = function (type, text) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader'); return s; };
      const prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 v; void main() { v = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }'));

      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, ['#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
        'uniform sampler2D uPic, uMap; uniform vec4 uHer; uniform float uT, uSoft, uBody; varying vec2 v;',
        'void main() {',
        '  vec4 c = texture2D(uPic, v);',
        '  float turn = texture2D(uMap, clamp((v - uHer.xy) / uHer.zw, 0., 1.)).r;',
        '  float a = clamp((uT - turn) / uSoft + .5, 0., 1.); a = a * a * (3. - 2. * a);',
        '  if (uBody >= 0.) a = mix(uBody, a, smoothstep(.1, .3, max(c.r, max(c.g, c.b)) / max(c.a, .004)));',
        '  gl_FragColor = c * a;',
        '}'].join('\n')));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('program');
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const at = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      [0, 1].forEach(function (unit) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
      });
      modsFx.u = {};
      ['uPic', 'uMap', 'uHer', 'uT', 'uSoft', 'uBody'].forEach(function (name) { modsFx.u[name] = gl.getUniformLocation(prog, name); });
      gl.uniform1i(modsFx.u.uPic, 0);
      gl.uniform1i(modsFx.u.uMap, 1);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.disable(gl.BLEND);
      gl.clearColor(0, 0, 0, 0);
      c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); modsFx.ok = false; modsFxEnd(); });
      modsFx.canvas = c; modsFx.gl = gl; modsFx.sent = '';
      modsFx.ok = true;
    } catch (_) { modsFx.ok = false; }
    return modsFx.ok;
  }

  function modsFxEye() {
    const eye = (mods.glowAll || []).find(function (l) { return l.kind === 'eye'; });
    return eye ? [Math.round(eye.box.x0 + eye.box.w / 2), Math.round(eye.box.y0 + eye.box.h / 2)] : [Math.round(.3 * LEAN.w), Math.round(.077 * LEAN.h)];
  }

  function modsFxKey(take) {
    const src = poseSrc.lean;
    return !src ? '' : take + '|' + (take === 'draw' ? Math.max(1, Math.min(60, Math.round(+prefs.mods.pens) || 1)) + '|' + modsFxEye().join(',') : Math.max(0, Math.min(100, +prefs.mods.grain || 0)) / 100) + '|' + src.at;
  }

  function modsFxTurns(take) {
    const src = poseSrc.lean;
    if (!MODS_FX[take] || !src || !src.data) return null;
    const pens = Math.max(1, Math.min(60, Math.round(+prefs.mods.pens) || 1)), grain = Math.max(0, Math.min(100, +prefs.mods.grain || 0)) / 100, key = modsFxKey(take);
    if (modsFx.turns && modsFx.turns.key === key) return modsFx.turns;
    const began = performance.now(), F = MODS_FX.cell, W = src.w, H = src.h, gw = Math.ceil(W / F), gh = Math.ceil(H / F), n = gw * gh, d = src.data;
    const line = new Uint8Array(n), hers = new Uint8Array(n);
    for (let y = 0; y < H; y++) {
      const row = ((y / F) | 0) * gw;
      for (let x = 0; x < W; x++) {
        const o = 4 * (y * W + x), a = d[o + 3];
        if (a < 40) continue;
        hers[row + ((x / F) | 0)] = 1;
        if (a >= 128 && d[o + 1] >= 90) line[row + ((x / F) | 0)] = 1;
      }
    }
    const raw = take === 'draw' ? new Int32Array(n) : new Float32Array(n), ranked = [];
    let set = 0;
    if (take === 'draw') {
      for (let i = 0; i < n; i++) if (line[i]) ranked.push(i);
      const m = ranked.length;
      if (!m) return null;

      const cx = new Int16Array(m), cy = new Int16Array(m), near = new Float32Array(m).fill(Infinity), eye = modsFxEye(), ex = eye[0] / F, ey = eye[1] / F, seeds = [];
      let next = 0, best = Infinity;
      for (let j = 0; j < m; j++) { cx[j] = ranked[j] % gw; cy[j] = (ranked[j] / gw) | 0; const q = (cx[j] - ex) * (cx[j] - ex) + (cy[j] - ey) * (cy[j] - ey); if (q < best) { best = q; next = j; } }
      for (let k = 0; k < pens; k++) {
        const sx = cx[next], sy = cy[next];
        seeds.push(ranked[next]);
        let far = 0, at = next;
        for (let j = 0; j < m; j++) { const dx = cx[j] - sx, dy = cy[j] - sy, q = dx * dx + dy * dy; if (q < near[j]) near[j] = q; if (near[j] > far) { far = near[j]; at = j; } }
        if (!(far > 0)) break;
        next = at;
      }
      set = seeds.length;

      const G = MODS_FX.gap, ring = 3 * G + 1, lists = [], NONE = 0x3fffffff;
      for (let i = 0; i < ring; i++) lists.push([]);
      raw.fill(NONE);
      seeds.forEach(function (s) { raw[s] = 0; lists[0].push(s); });
      let left = seeds.length;
      for (let cur = 0; left > 0; cur++) {
        const list = lists[cur % ring];
        while (list.length) {
          const i = list.pop();
          left--;
          if (raw[i] !== cur) continue;
          const x = i % gw, y = (i / gw) | 0;
          for (let dy = -1; dy <= 1; dy++) {
            const yy = y + dy;
            if (yy < 0 || yy >= gh) continue;
            for (let dx = -1; dx <= 1; dx++) {
              const xx = x + dx;
              if ((!dx && !dy) || xx < 0 || xx >= gw) continue;
              const j = yy * gw + xx, to = cur + (dx && dy ? 3 : 2) * (line[j] ? 1 : G);
              if (to < raw[j]) { raw[j] = to; lists[to % ring].push(j); left++; }
            }
          }
        }
      }
    } else {

      let seed = 20261128;
      const rnd = function () { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
      [[3, 6, 1 - .7 * grain], [8, 16, .5], [22, 44, .15 + .45 * grain]].forEach(function (L) {
        const pw = L[0], ph = L[1], P = new Float32Array((pw + 1) * (ph + 1));
        for (let i = 0; i < P.length; i++) P[i] = rnd();
        for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
          const fx = x / (gw - 1) * pw * .9999, fy = y / (gh - 1) * ph * .9999, x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
          const a = P[y0 * (pw + 1) + x0], b = P[y0 * (pw + 1) + x0 + 1], c = P[(y0 + 1) * (pw + 1) + x0], e = P[(y0 + 1) * (pw + 1) + x0 + 1];
          raw[y * gw + x] += L[2] * (a + (b - a) * sx + (c - a) * sy + (a - b - c + e) * sx * sy);
        }
      });
      const dust = .9 * grain * grain;
      for (let i = 0; i < n; i++) { if (dust > 0) raw[i] += dust * rnd(); if (hers[i]) ranked.push(i); }
      if (!ranked.length) return null;
    }

    const got = take === 'draw' ? new Int32Array(ranked.length) : new Float32Array(ranked.length), top = Math.max(1, ranked.length - 1);
    for (let j = 0; j < ranked.length; j++) got[j] = raw[ranked[j]];
    got.sort();
    const turn = new Float32Array(n), bytes = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const v = raw[i];
      let lo = 0, hi = got.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (got[mid] < v) lo = mid + 1; else hi = mid; }
      turn[i] = Math.min(1, lo / top);
      bytes[i] = Math.round(turn[i] * 255);
    }
    const bins = 2048, lit = [], starts = new Int32Array(bins + 1);
    for (let i = 0; i < n; i++) if (line[i] || (take === 'spell' && hers[i] && (Math.imul(i, 40503) >>> 7) % 5 === 0)) lit.push(i);
    const bin = function (i) { return Math.min(bins - 1, (turn[i] * bins) | 0); };
    lit.forEach(function (i) { starts[bin(i) + 1]++; });
    for (let b = 0; b < bins; b++) starts[b + 1] += starts[b];
    const put = starts.slice(0, bins), order = new Int32Array(lit.length);
    lit.forEach(function (i) { order[put[bin(i)]++] = i; });
    return (modsFx.turns = { key: key, take: take, w: gw, h: gh, turn: turn, bytes: bytes, line: line, order: order, starts: starts, bins: bins, lines: take === 'draw' ? ranked.length : lit.filter(function (i) { return line[i]; }).length, pens: set, ms: Math.round((performance.now() - began) * 10) / 10 });
  }

  function modsFxDot(rgb, core) {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d'), fall = x.createRadialGradient(16, 16, 0, 16, 16, 16), col = rgb.map(Math.round).join(',');
    fall.addColorStop(0, 'rgba(' + col + ',1)');
    fall.addColorStop(core, 'rgba(' + col + ',.5)');
    fall.addColorStop(1, 'rgba(' + col + ',0)');
    x.fillStyle = fall;
    x.fillRect(0, 0, 32, 32);
    return c;
  }

  function modsFxSparksOn(run) {
    const g = modsGeo(), w = g.w, h = g.h, t = run.turns;
    if (!modsFx.sparks) {
      modsFx.sparks = document.createElement('canvas');
      modsFx.sparks.className = 'p-mods-sparks';
      modsFx.sparks.setAttribute('aria-hidden', 'true');
      modsFx.sx = modsFx.sparks.getContext('2d');
    }
    const c = modsFx.sparks, s = Math.min(1.5, window.devicePixelRatio || 1), room = { l: .15 * w, r: .6 * w, t: .5 * w };
    const under = Array.from(modsPanel.children).filter(function (el) { return el.classList.contains('p-mods-glow') || el.classList.contains('p-mods-dark') || el.classList.contains('p-mods-lit') || (el.classList.contains('p-pose') && !el.classList.contains('p-pose-glow')); }).pop();
    if (under && c.previousElementSibling !== under) under.after(c);
    else if (!under && c.parentNode !== modsPanel) modsPanel.prepend(c);
    [['left', g.x0 - room.l], ['top', g.y0 - room.t], ['width', w + room.l + room.r], ['height', h + room.t]].forEach(function (v) { c.style[v[0]] = Math.round(v[1] * 100) / 100 + 'px'; });
    c.width = Math.max(2, Math.round((w + room.l + room.r) * s));
    c.height = Math.max(2, Math.round((h + room.t) * s));
    c.style.display = 'block';
    const ink = modsInk(), key = ink.join(',');
    if (!modsFx.dots || modsFx.dots.key !== key) modsFx.dots = { key: key, tip: modsFxDot(ink.map(function (v) { return v + (255 - v) * .45; }), .35), soft: modsFxDot(ink, .4), smoke: modsFxDot(ink.map(function (v) { return v * .55 + 40; }), .5) };
    run.sp = { s: s, ox: room.l, oy: room.t, cw: w / t.w, at: 0, bin: run.dir === 'in' ? 0 : t.bins };
    run.motes = [];
    run.tail = Math.max(40, Math.min(170, run.q.tail * run.ms));
    run.sparksEnd = run.from + run.ms + 4 * run.tail;
    if (run.take !== 'spell') return;
    const share = Math.max(0, Math.min(100, +prefs.mods.motes || 0)) / 100, grain = Math.max(0, Math.min(100, +prefs.mods.grain || 0)) / 100, k = w / 400, long = Math.max(.7, Math.min(1.7, Math.sqrt(run.ms / 700)));
    const lines = Array.from(t.order).filter(function (i) { return t.line[i]; });
    if (!lines.length) return;
    let seed = 7 + t.order.length;
    const rnd = function () { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const born = function (i) { const u = t.turn[i]; return run.from + run.ms * (run.dir === 'in' ? u * MODS_FX.hers : MODS_FX.hold + (1 - u) * (1 - MODS_FX.hold)); };
    const add = function (puff) {
      const i = lines[(rnd() * lines.length) | 0], m = { at: born(i), x: room.l + (i % t.w + .5) * w / t.w, y: room.t + (((i / t.w) | 0) + .5) * w / t.w, ph: 6.283 * rnd(), puff: puff };
      if (puff) Object.assign(m, { life: (700 + 900 * rnd()) * long, vx: (10 + 30 * rnd()) * k, vy: -(8 + 26 * rnd()) * k, lift: 0, wob: 8 * k * rnd(), wf: 2 + 2 * rnd(), r: (12 + 22 * rnd()) * k, a: .05 + .07 * rnd() });
      else Object.assign(m, { life: (380 + 620 * rnd()) * long, vx: (18 + 70 * rnd()) * k + (rnd() - .5) * 46 * k, vy: -(24 + 80 * rnd()) * k, lift: 30 * k * rnd(), wob: 5 * k * rnd(), wf: 5 + 6 * rnd(), r: (1 + 2.2 * rnd() * rnd()) * k, a: .55 + .45 * rnd() });
      run.motes.push(m);
      run.sparksEnd = Math.max(run.sparksEnd, m.at + m.life);
    };
    for (let j = Math.round(share * run.q.motes); j > 0; j--) add(false);
    for (let j = Math.round(share * run.q.puffs * (1 - grain)); j > 0; j--) add(true);
  }

  function modsFxSparks(run, k, at) {
    const c = modsFx.sparks, x = modsFx.sx, sp = run.sp, t = run.turns, held = run.held >= 0;
    if (!c || !x || !sp || modsFx.dark) return;
    if (!held && at - sp.at < MODS_FX.tick) return;
    const gone = held ? 1 : 1 - Math.exp(-Math.min(120, at - sp.at) / run.tail), D = modsFx.dots, s = sp.s, spell = run.take === 'spell';
    sp.at = at;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 1;
    if (held) { x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); }
    else { x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,' + gone.toFixed(4) + ')'; x.fillRect(0, 0, c.width, c.height); }
    x.globalCompositeOperation = 'source-over';
    const now = Math.max(0, Math.min(t.bins, Math.floor(k * t.bins)));
    let from = Math.min(sp.bin, now), to = Math.max(sp.bin, now);
    if (held) {
      const back = Math.ceil(t.bins * 2 * run.tail / (run.ms * (run.dir === 'in' ? MODS_FX.hers : 1 - MODS_FX.hold)));
      if (run.dir === 'in') { to = now; from = Math.max(0, now - back); } else { from = now; to = Math.min(t.bins, now + back); }
      if (k <= 0 || k >= 1) to = from;
    }
    sp.bin = now;
    const rTip = Math.max(1.2, 1.5 * sp.cw) * s, rSoft = Math.max(4, 5.5 * sp.cw) * s;
    for (let b = from; b < to; b++) {
      const fresh = held ? (run.dir === 'in' ? (b - from + 1) / (to - from) : (to - b) / (to - from)) : 1;
      for (let j = t.starts[b]; j < t.starts[b + 1]; j++) {
        const i = t.order[j], px = (sp.ox + (i % t.w + .5) * sp.cw) * s, py = (sp.oy + (((i / t.w) | 0) + .5) * sp.cw) * s, isLine = t.line[i];
        x.globalAlpha = (isLine ? (spell ? .5 : .7) : .14) * fresh;
        x.drawImage(D.tip, px - rTip, py - rTip, 2 * rTip, 2 * rTip);
        if (isLine && i % 4 === 0) { x.globalAlpha = (spell ? .1 : .14) * fresh; x.drawImage(D.soft, px - rSoft, py - rSoft, 2 * rSoft, 2 * rSoft); }
      }
    }
    for (let j = 0; j < run.motes.length; j++) {
      const m = run.motes[j], age = at - m.at;
      if (age < 0 || age >= m.life) continue;
      const e = age / m.life, sec = age / 1000, px = (m.x + m.vx * sec + m.wob * Math.sin(m.ph + sec * m.wf)) * s, py = (m.y + m.vy * sec - m.lift * sec * sec) * s, r = m.r * (m.puff ? 1 + 1.3 * e : 1 - .4 * e) * s;
      x.globalAlpha = Math.min(1, m.a * Math.min(1, e * (m.puff ? 3 : 6)) * Math.pow(1 - e, 1.4) * (held ? 1 : Math.min(1, gone * (m.puff ? 2.5 : 4))));
      x.drawImage(m.puff ? D.smoke : D.tip, px - r, py - r, 2 * r, 2 * r);
    }
  }

  function modsFxRest(still, R) {
    const c = document.createElement('canvas');
    c.width = R[7]; c.height = R[8];
    const x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.drawImage(still, 0, R[0], R[1], R[2], R[3], R[4], R[5], R[6]);
    return c;
  }

  function modsFxFrame(now) {
    const run = modsFx.run;
    modsFx.raf = 0;
    if (!run || !alive) return;
    const gl = modsFx.gl, c = modsFx.canvas, u = modsFx.u, at = run.held >= 0 ? run.from + run.held * run.ms : now;
    const p = Math.max(0, Math.min(1, (at - run.from) / run.ms));
    const k = run.dir === 'in' ? Math.min(1, p / MODS_FX.hers) : 1 - Math.max(0, Math.min(1, (p - MODS_FX.hold) / (1 - MODS_FX.hold)));
    try {
      if (!run.done) {

        const blown = !run.noWind && !modsFx.still && modsPanel.classList.contains('p-live-on') && live.panel === modsPanel && live.canvas && live.canvas.parentNode === modsPanel && live.canvas.width > 1 ? live.canvas : null, from = blown || run.still;
        const P = modsPanel.getBoundingClientRect(), r = from.getBoundingClientRect(), b = run.still.getBoundingClientRect();
        const says = [from.width, from.height, r.left - P.left, r.top - P.top, r.width, r.height, b.left - r.left, b.top - r.top, b.width, b.height].map(function (v) { return Math.round(v * 100) / 100; }).join(',');
        if (says !== run.says) {
          run.says = says;
          if (c.width !== from.width) c.width = from.width;
          if (c.height !== from.height) c.height = from.height;
          [['left', r.left - P.left], ['top', r.top - P.top], ['width', r.width], ['height', r.height]].forEach(function (v) { c.style[v[0]] = Math.round(v[1] * 1000) / 1000 + 'px'; });
          gl.viewport(0, 0, c.width, c.height);
          gl.uniform4f(u.uHer, (b.left - r.left) / r.width, (b.top - r.top) / r.height, b.width / r.width, b.height / r.height);
          run.box = [(b.left - r.left) / r.width, (b.top - r.top) / r.height, b.width / r.width, b.height / r.height];
        }

        if (blown && run.dir === 'in') windEase(0);
        const R = live.restAt, calmed = !!blown && run.dir === 'in' && !!R && R[7] === blown.width && R[8] === blown.height, wants = (!blown ? 'still' : calmed ? 'rest' : 'wind') + '|' + from.width + 'x' + from.height;
        if (wants !== run.wants) {
          const pic = calmed ? modsFxRest(run.still, R) : from;
          gl.activeTexture(gl.TEXTURE0);
          try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); }
          catch (e) { if (!blown) throw e; run.noWind = true; modsFx.raf = requestAnimationFrame(modsFxFrame); return; }
          run.wants = wants; run.shown = pic; run.src = wants.split('|')[0];
        }
        gl.uniform1f(u.uT, k * (1 + run.soft) - run.soft / 2);
        gl.uniform1f(u.uSoft, run.soft);
        gl.uniform1f(u.uBody, run.take === 'draw' ? Math.min(1, k / run.q.body) : -1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      run.k = k; run.p = p;
      modsFxSparks(run, k, at);
    } catch (_) { modsFxEnd(); return; }
    if (run.held >= 0) return;
    if (run.dir === 'in' && k >= 1 && !run.done) { run.done = true; modsPanel.classList.remove('p-mods-fxon'); modsFxGust(); }
    if (run.dir === 'out' && p >= 1) run.done = true;
    if (!run.done || now < run.sparksEnd) modsFx.raf = requestAnimationFrame(modsFxFrame);
    else if (run.dir === 'in') modsFxEnd();
    else if (modsFx.sparks) modsFx.sparks.style.display = 'none';
  }

  function modsFxStart(dir, ms, held) {
    modsFxEnd(true);
    const take = modsEmerge(), q = MODS_FX[take];
    if (!q || !modsFxChip() || modsPanel.dataset.pPose !== 'lean') return false;
    const still = modsPanel.querySelector(':scope > .p-pose:not(.p-pose-live):not(.p-pose-glow)'), turns = modsFxTurns(take);
    if (!still || !(still.width > 1) || !turns) return false;
    const gl = modsFx.gl, c = modsFx.canvas, grain = Math.max(0, Math.min(100, +prefs.mods.grain || 0)) / 100;
    try {
      if (modsFx.sent !== turns.key) {
        gl.activeTexture(gl.TEXTURE1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, turns.w, turns.h, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, turns.bytes);
        modsFx.sent = turns.key;
      }
    } catch (_) { return false; }
    if (c.nextElementSibling !== still) still.before(c);
    const run = { dir: dir, take: take, q: q, ms: Math.max(60, ms), from: performance.now(), held: typeof held === 'number' ? Math.max(0, Math.min(1, held)) : -1, still: still, turns: turns,
                  soft: take === 'draw' ? q.soft : q.soft[0] + (q.soft[1] - q.soft[0]) * grain, k: dir === 'in' ? 0 : 1, p: 0, src: '', says: '', shown: null, shownAt: 0, done: false, noWind: false, motes: [], sparksEnd: 0, sp: null, box: null };
    modsFx.run = run;
    if (dir === 'out' && typeof held !== 'number' && live.on && live.panel === modsPanel) windSend({ t: 'hold' });
    try { modsFxSparksOn(run); } catch (_) { run.sp = null; }
    const late = performance.now() - run.from;
    run.from += late; run.sparksEnd += late;
    run.motes.forEach(function (m) { m.at += late; });
    modsPanel.classList.add('p-mods-fxon');
    modsFxFrame(run.from);
    return !!modsFx.run;
  }

  function modsFxGust() {
    cancelAnimationFrame(modsFx.gustRaf);
    modsFx.gustRaf = 0;
    const from = performance.now(), low = typeof live.ease === 'number' ? live.ease : 1;
    if (low >= 1) return;
    const step = function (now) {
      const u = Math.max(0, Math.min(1, (now - from) / MODS_FX.gust));
      windEase(u >= 1 ? 1 : Math.round((low + (1 - low) * u * u * (3 - 2 * u)) * 50) / 50);
      modsFx.gustRaf = u < 1 && alive ? requestAnimationFrame(step) : 0;
    };
    modsFx.gustRaf = requestAnimationFrame(step);
  }

  function modsFxEnd(keep) {
    if (modsFx.raf) cancelAnimationFrame(modsFx.raf);
    modsFx.raf = 0;
    if (modsFx.gustRaf && (keep || !modsOpen())) { cancelAnimationFrame(modsFx.gustRaf); modsFx.gustRaf = 0; }
    if (!keep && !modsFx.gustRaf && typeof live.ease === 'number' && live.ease < 1) { if (modsOpen() && live.on && live.panel === modsPanel) modsFxGust(); else windEase(1); }
    const run = modsFx.run;
    modsFx.run = null;
    if (run) modsFx.last = { take: run.take, dir: run.dir, from: run.src, pens: run.turns.pens, turnsMs: run.turns.ms, motes: run.motes.length };
    if (modsPanel.classList.contains('p-mods-fxon')) modsPanel.classList.remove('p-mods-fxon');
    if (modsFx.sparks && modsFx.sparks.style.display !== 'none') modsFx.sparks.style.display = 'none';
  }

  function modsFxWarm() {
    clearTimeout(modsFx.warmT);
    modsFx.warmT = later(function () { if (alive && MODS_FX[prefs.mods.emerge] && modsWanted() && !modsFx.run) { try { modsFxTurns(prefs.mods.emerge); } catch (_) {} } }, 400);
  }

  function modsEmerge() {
    const t = MODS_EMERGE.indexOf(prefs.mods.emerge) < 0 ? MODS_DEFAULTS.emerge : prefs.mods.emerge;
    if (t === 'light' && !mods.dark) return 'fade';
    if (MODS_FX[t] && !(modsFxChip() && poseSrc.lean && (!modsOpen() || modsPanel.dataset.pPose === 'lean'))) return t === 'spell' && modsSmoke() ? 'smoke' : 'fade';
    return t;
  }

  function modsReach(ex, ey) {
    const src = poseSrc.lean, key = ex + '|' + ey;
    if (!src || !src.data) return null;
    if (mods.reach && mods.reach.key === key) return mods.reach;
    const d = src.data, W = src.w, H = src.h;
    let far = 0;
    for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) {
      if (d[4 * (y * W + x) + 3] < 40) continue;
      const q = Math.hypot(x - ex, y - ey);
      if (q > far) far = q;
    }
    return (mods.reach = far > 0 ? { key: key, far: far / W } : null);
  }

  function modsWayGeo() {
    const g = modsGeo(), w = g.w, h = g.h, px = function (v) { return Math.round(v * 100) / 100 + 'px'; };
    const hw = w * .64, hh = h * .56, blown = .08 * w;
    const eye = modsFxEye(), reach = modsReach(eye[0], eye[1]);

    const ex = eye[0] / LEAN.w * w, ey = eye[1] / LEAN.h * h;
    const far = reach ? reach.far * w + blown : Math.max.apply(null, [[w / 2 - hw, h / 2 - hh], [w / 2 + hw, h / 2 - hh], [w / 2 - hw, h / 2 + hh], [w / 2 + hw, h / 2 + hh]].map(function (q) { return Math.hypot(q[0] - ex, q[1] - ey); }));
    const er = 2 * far / .7 + 8;

    const bw = w * (1 + 2 * MODS_SMOKE.padX), bh = h * (1 + 2 * MODS_SMOKE.padY);
    return [['--p-md-ix', px(ex)], ['--p-md-iy', px(ey)], ['--p-md-ir', px(er)], ['--p-md-ix1', px(ex - er / 2)], ['--p-md-iy1', px(ey - er / 2)],
            ['--p-md-sw', px(MODS_SMOKE.n * bw)], ['--p-md-sh', px(bh)], ['--p-md-s0', px(-MODS_SMOKE.padX * w)], ['--p-md-s1', px(-MODS_SMOKE.padX * w - (MODS_SMOKE.n - 1) * bw)], ['--p-md-sv', px(-MODS_SMOKE.padY * h)]];
  }

  function modsHer() { return Array.from(modsPanel.children).filter(function (c) { return (c.classList.contains('p-pose') && !c.classList.contains('p-pose-glow')) || c.classList.contains('p-mods-lit') || c.classList.contains('p-mods-glow'); }); }

  function modsHerVars() {
    const still = modsPanel.querySelector(':scope > .p-pose:not(.p-pose-live):not(.p-pose-glow)');
    if (!still) return;
    const base = still.getBoundingClientRect(), smoke = modsEmerge() === 'smoke' ? 'url("' + modsSmoke() + '")' : '';
    modsHer().forEach(function (el) {
      const r = el.getBoundingClientRect();
      [['--hx', Math.round((base.left - r.left) * 100) / 100 + 'px'], ['--hy', Math.round((base.top - r.top) * 100) / 100 + 'px'], ['--p-md-smoke', smoke]].forEach(function (v) {
        if (el.style.getPropertyValue(v[0]) === v[1]) return;
        if (v[1]) el.style.setProperty(v[0], v[1]); else el.style.removeProperty(v[0]);
      });
    });
  }

  function modsWayPace(dir, ms) {
    if (!(ms > 0)) return;
    const take = modsEmerge(), from = performance.now(), run = (modsWay.paceRun = (modsWay.paceRun || 0) + 1);
    let last = from, n = 0, worst = 0;
    const tick = function (now) {
      if (!alive || run !== modsWay.paceRun) return;
      if (n) worst = Math.max(worst, now - last);
      n++; last = now;
      if (now - from < ms) { requestAnimationFrame(tick); return; }
      mods.wayPace = mods.wayPace || {};
      (mods.wayPace[take] = mods.wayPace[take] || {})[dir] = { redraws: n, overMs: Math.round(now - from), aSecond: Math.round(n / (now - from) * 10000) / 10, longestGapMs: Math.round(worst * 10) / 10, speedKnob: prefs.speed };
      modsSaved();
    };
    requestAnimationFrame(tick);
  }

  function modsWayReady() {
    const on = modsWayWanted();
    if (modsPanel.classList.contains('p-mods-way') !== on) modsPanel.classList.toggle('p-mods-way', on);
    if (!on) return;
    const take = modsEmerge();
    if (modsPanel.dataset.pModsEmerge !== take && !modsFx.run) modsPanel.dataset.pModsEmerge = take;
    if (MODS_FX[take] && poseSrc.lean && (!modsFx.turns || modsFx.turns.key !== modsFxKey(take))) modsFxWarm();
    [['--p-md-out', Math.round(modsOutMs() + 90) + 'ms'], ['--p-md-rise', Math.round(modsRiseMs()) + 'ms'], ['--p-md-sink', Math.round(modsSinkMs()) + 'ms']].concat(modsWayGeo()).forEach(function (v) { if (modsPanel.style.getPropertyValue(v[0]) !== v[1]) modsPanel.style.setProperty(v[0], v[1]); });
  }

  function modsWayIn() {
    modsWayClear();
    if (modsPanel.classList.contains('p-mods-gone')) modsPanel.classList.remove('p-mods-gone');
    modsWayReady();
    if (!modsWayWanted()) return 0;
    const rise = modsRiseMs(), take = modsEmerge();
    if (MODS_FX[take]) { try { modsFxTurns(take); } catch (_) {} cancelAnimationFrame(modsFx.gustRaf); modsFx.gustRaf = 0; windEase(0); }
    modsPanel.classList.add('p-mods-veil', 'p-mods-night');
    const p = passRun({ ms: MODS_BLACK.ms, hold: MODS_BLACK.hold, reveal: MODS_BLACK.reveal });
    const up = p.mid + .3 * MODS_BLACK.reveal * tNow();
    modsWayLater(function () { modsPanel.classList.remove('p-mods-veil'); }, p.mid);
    modsWayLater(function () {
      modsHerVars();
      if (MODS_FX[take] && !modsFxStart('in', rise)) { modsPanel.dataset.pModsEmerge = 'fade'; modsFxEnd(); }
      modsPanel.classList.add('p-mods-rise'); modsPanel.classList.remove('p-mods-night');
    }, up);
    modsWayLater(modsHerVars, up + 50);
    modsWayLater(function () { modsPanel.classList.remove('p-mods-rise'); }, up + 1.5 * rise + 80);
    modsWayPace('in', up + 1.35 * rise);
    return up + rise;
  }

  function modsWayOut() {
    const ready = modsPanel.classList.contains('p-mods-way');
    modsWayClear();
    if (!ready || !modsWayWanted()) { if (ready) modsPanel.classList.remove('p-mods-way'); return 0; }
    const lead = .8 * modsSinkMs();
    modsHerVars();
    if (MODS_FX[modsEmerge()] && !modsFxStart('out', modsSinkMs())) modsPanel.dataset.pModsEmerge = 'fade';
    modsPanel.classList.add('p-mods-leave', 'p-mods-sink');
    modsWayLater(function () {
      const p = passRun({ ms: MODS_BLACK.ms, hold: MODS_BLACK.hold, reveal: MODS_BLACK.reveal });
      modsWayLater(function () { modsPanel.classList.add('p-mods-gone'); }, p.mid);
      modsWayLater(function () { ['p-mods-leave', 'p-mods-sink', 'p-mods-way'].forEach(function (c) { modsPanel.classList.remove(c); }); modsFxEnd(); }, p.end + 120);
    }, lead);
    modsWayPace('out', modsOutMs());
    return modsOutMs();
  }

  function modsPace(open) {
    clearTimeout(mods.paceT);
    if (!open || !labHere() || testBrowser || !modsWanted()) return;
    mods.paceT = later(function () {
      let n = 0; const from = performance.now();
      const tick = function (now) {
        if (!alive || !modsOpen() || document.hidden) return;
        if (now - from < 2000) { n++; requestAnimationFrame(tick); return; }
        mods.redraws = { n: Math.round(n / (now - from) * 10000) / 10, w: { back: prefs.mods.back, light: mods.take, moving: mods.anims.filter(function (a) { return a.playState === 'running'; }).length,
                                                                               wind: live.on && live.panel === modsPanel ? { knobs: [windOn('windHair'), windOn('windHem'), windOn('windCape')], herCanvas: [live.W, live.H], aDrawingMs: Math.round((live.ms || 0) * 100) / 100, drawingsASecond: Math.round((live.rate || 0) * 10) / 10, ownThread: !!live.viaWorker } : null } };
        modsSaved();
      };
      requestAnimationFrame(tick);
    }, 3000);
  }

  function modsSaved() {
    if (!labHere() || testBrowser) return;
    clearTimeout(mods.saveT);
    mods.saveT = setTimeout(function () {
      try {
        fetch(new URL('/__persona/lab?name=mods', location.href), { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ steps: [], what: '',
                                 tab: mods.tab, part: mods.part, savedAt: new Date().toISOString(), window: [window.innerWidth, window.innerHeight], scale: window.devicePixelRatio, drawnBy: chip(), speedKnob: prefs.speed, redrawsASecond: mods.redraws ? mods.redraws.n : null, redrawsWith: mods.redraws ? mods.redraws.w : null, wayRedraws: mods.wayPace || null, emergeChip: modsFx.ok === undefined ? null : modsFx.ok, emergeLast: modsFx.last, glowLayers: (mods.glowAll || []).map(function (l) { return l.key; }), knobs: prefs.mods }) }).catch(function () {});
      } catch (_) {}
    }, 700);
  }
  if (modsPanel) {
    let wasOpen = modsOpen();
    const o = new MutationObserver(function () {
      const now = modsOpen();
      if (now === wasOpen) return;
      wasOpen = now;
      if (now) { mods.tab = 'mine'; mods.inList = false; mods.shown = ''; }
      if (now) {
        modsSync();
        const out = modsWayIn();
        const modal = modsPanel.querySelector('.modal');
        if (modal && modsWanted()) modal.scrollTop = 0;
        modsPainting();
        modsGlowRun(out);
      } else { modsWayOut(); modsSync(); }
      modsPace(now);
    });
    o.observe(modsPanel, { attributes: true, attributeFilter: ['class'] });
    observers.push(o);
    window.addEventListener('resize', modsQueue);
    if (calm.addEventListener) calm.addEventListener('change', modsQueue);
    document.addEventListener('keydown', modsKey, true);
    modsPanel.addEventListener('click', modsBare, true);
    modsSync();
  }

  const SHADE_BLACK = { ms: 300, hold: 80, reveal: 240 };
  const shadeT = {}, shadeRun = {};
  const SHADE_PLAIN = ['model-catalog-modal', 'unlock-modal'];

  function shadeKnobs(panel) { return SHADE_PLAIN.indexOf(panel.id) >= 0 || flatHere(panel) ? { way: 'shadow' } : panel === dataPanel ? prefs.data : panel === schedPanel ? prefs.sched : prefs.about; }
  function shadeStaged(panel) { return SHADE_PLAIN.indexOf(panel.id) >= 0 ? alive && !(panel === catPanel && (cat.on || catStaged())) : alive && flatHere(panel) ? true : panel === dataPanel ? dataWanted() : panel === schedPanel ? schedWanted() : panel === aboutPanel ? aboutWanted() : false; }
  function shadeWanted(panel) { return alive && !!prefs.wipes && !calm.matches && shadeStaged(panel) && shadeKnobs(panel).way !== 'slab' && !!pass.firstChild.animate; }
  function shadeLater(panel, fn, ms) { (shadeT[panel.id] = shadeT[panel.id] || []).push(later(fn, ms)); }
  function shadeClear(panel) {
    (shadeT[panel.id] || []).forEach(clearTimeout); shadeT[panel.id] = [];
    shadeRun[panel.id] = (shadeRun[panel.id] || 0) + 1;
    if (panel.classList.contains('p-shade-veil')) panel.classList.remove('p-shade-veil');
  }

  function shadeAt(panel, ms, fn) {
    const run = shadeRun[panel.id];
    const tick = function () {
      if (!alive || run !== shadeRun[panel.id]) return;
      const a = passAnim, at = !a ? Infinity : a.currentTime === null ? 0 : +a.currentTime;
      if (at >= ms) fn(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function shadeOutMs() { const q = outParts(SHADE_BLACK, passGeo(), tNow()); return q.on + q.hold / 2; }

  function shadeRunMs() { const q = outParts(SHADE_BLACK, passGeo(), tNow()); return q.on + q.hold + q.off; }

  function shadeReady(panel) {
    if (!panel.classList.contains('open')) return;
    const on = shadeWanted(panel);
    if (panel.classList.contains('p-shade') !== on) panel.classList.toggle('p-shade', on);
    if (on) { const v = Math.round(shadeRunMs() + 200) + 'ms'; if (panel.style.getPropertyValue('--p-shade-out') !== v) panel.style.setProperty('--p-shade-out', v); }
  }

  function shadeIn(panel) {
    shadeClear(panel);
    if (panel.classList.contains('p-shade-gone')) panel.classList.remove('p-shade-gone');
    shadeReady(panel);
    if (!panel.classList.contains('p-shade')) return 0;
    panel.classList.add('p-shade-veil');
    const p = passRun(SHADE_BLACK);
    shadeAt(panel, p.covered + 8, function () { panel.classList.remove('p-shade-veil'); });
    return p.end;
  }

  function shadeOut(panel) {
    const ready = panel.classList.contains('p-shade');
    shadeClear(panel);
    if (!ready || !shadeWanted(panel)) { if (ready) panel.classList.remove('p-shade'); return 0; }
    const p = passRun(SHADE_BLACK);
    shadeAt(panel, p.covered + 8, function () {
      if (panel.classList.contains('open')) return;
      panel.classList.add('p-shade-gone');
      shadeLater(panel, function () { if (!panel.classList.contains('open')) panel.classList.remove('p-shade'); }, p.end - p.covered + 320);
    });
    return p.covered;
  }

  SHADE_PLAIN.forEach(function (id) {
    const p = document.getElementById(id);
    if (!p) return;
    let was = p.classList.contains('open');
    const o = new MutationObserver(function () {
      const now = p.classList.contains('open');
      if (now === was) return;
      was = now;
      if (now) shadeIn(p); else shadeOut(p);
      if (now && p === unlockPanel) doorWake();
    });
    o.observe(p, { attributes: true, attributeFilter: ['class'] });
    observers.push(o);
  });

  [cfgPanel, castPanel, modsPanel].forEach(function (p) {
    if (!p) return;
    let was = p.classList.contains('open');
    const o = new MutationObserver(function () {
      const now = p.classList.contains('open');
      if (now === was) return;
      was = now;
      if (now) shadeIn(p); else shadeOut(p);
    });
    o.observe(p, { attributes: true, attributeFilter: ['class'] });
    observers.push(o);
    shadeReady(p);
  });
  function shadeSized() { if (alive) [cfgPanel, castPanel, modsPanel].forEach(function (p) { if (p) shadeReady(p); }); }
  window.addEventListener('resize', shadeSized);

  const EXIT_BY_TITLE = ['data-modal', 'sched-modal', 'about-modal', 'model-catalog-modal', 'lore-inspect-modal'];
  function exitByTitle(panel) {
    const h = panel && panel.querySelector('.modal > h2');
    if (!h || !h.offsetWidth) return;
    const st = panel.style, x = Math.round(h.offsetLeft + h.offsetWidth + 22) + 'px', y = Math.round(h.offsetTop + h.offsetHeight / 2) + 'px';
    if (st.getPropertyValue('--p-exit-x') !== x) st.setProperty('--p-exit-x', x);
    if (st.getPropertyValue('--p-exit-y') !== y) st.setProperty('--p-exit-y', y);
  }
  function exitByTitleAll() { if (alive) EXIT_BY_TITLE.forEach(function (id) { exitByTitle(document.getElementById(id)); }); }
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(exitByTitleAll);
    EXIT_BY_TITLE.forEach(function (id) { const h = document.querySelector('#' + id + ' .modal > h2'); if (h) ro.observe(h); });
    observers.push(ro);
  }
  window.addEventListener('resize', exitByTitleAll);
  later(exitByTitleAll, 0);

  const cat = { on: false, opener: null, wrap: null, deal: { list: false, local: false } };
  function catStaged() { return !!catPanel && !!cfgCard && menuOn(); }
  function catClose() { try { if (typeof closeModelCatalog === 'function') closeModelCatalog(); } catch (_) {} }
  function catSeat() {
    const list = document.getElementById('model-catalog-list');
    if (!catPanel || cat.wrap || !list) return;
    cat.wrap = document.createElement('div');
    cat.wrap.className = 'p-cat-cards';
    list.before(cat.wrap);
    ['model-catalog-progress', 'model-catalog-local', 'model-catalog-list'].forEach(function (id) { const el = document.getElementById(id); if (el) cat.wrap.appendChild(el); });
  }
  function catUnseat() {
    if (!cat.wrap) return;
    const card = cat.wrap.parentNode, filters = document.getElementById('model-catalog-filters'), actions = card.querySelector(':scope > .modal-actions');
    const put = function (id, ahead) { const el = document.getElementById(id); if (el) card.insertBefore(el, ahead); };
    put('model-catalog-local', filters); put('model-catalog-list', actions); put('model-catalog-progress', actions);
    cat.wrap.remove(); cat.wrap = null;
  }
  function catSync() {
    if (!alive || !catPanel) return;
    const open = catPanel.classList.contains('open');
    if (cat.on && open && !catStaged()) { catClose(); return; }
    const on = open && (cat.on || catStaged());
    if (on === cat.on) return;
    cat.on = on;
    if (on) {
      root.dataset.pCat = 'stage';
      cat.opener = cfgCard.contains(document.activeElement) ? document.activeElement : null;
      cat.deal.list = cat.deal.local = true;
      cfgPanel.classList.add('p-cat-on');
      cfgCard.inert = true;
      if (cat.wrap) cat.wrap.scrollTop = 0;
      later(function () { exitByTitle(catPanel); }, 0);
      catDealt('local'); catDealt('list');
    } else {
      cfgPanel.classList.remove('p-cat-on');
      cfgCard.inert = false;
      const a = document.activeElement;
      if (cat.opener && cat.opener.isConnected && (!a || a === document.body || catPanel.contains(a))) { try { cat.opener.focus({ preventScroll: true }); } catch (_) {} }
      cat.opener = null;
      later(function () { if (!cat.on) delete root.dataset.pCat; }, 200 * tNow() + 150);
    }
  }

  function catDealt(key) {
    const boxEl = document.getElementById(key === 'list' ? 'model-catalog-list' : 'model-catalog-local');
    if (!cat.on || !cat.deal[key] || !boxEl) return;
    const cards = boxEl.querySelectorAll(':scope > .catalog-entry');
    if (!cards.length) return;
    cat.deal[key] = false;
    const ahead = key === 'list' ? document.querySelectorAll('#model-catalog-local > .catalog-entry').length : 0;
    cards.forEach(function (c, i) { c.style.setProperty('--p-i', String(Math.min(16, ahead + i))); c.classList.add('p-cat-deal'); });
  }
  function catKey(e) {
    if (!cat.on || e.key !== 'Escape' || e.defaultPrevented) return;
    if (catPanel.querySelector('.tip-body:not([hidden])')) return;
    e.preventDefault(); e.stopPropagation();
    catClose();
  }
  function catContext(e) {
    if (!cat.on || typingIn(e.target)) return;
    e.preventDefault();
    catClose();
  }
  function catFilter(e) { if (e.target.closest && e.target.closest('button[data-kind]')) cat.deal.list = true; }

  function catFromMain() {
    if (!cfgPanel || cfgPanel.classList.contains('open') || !menuWanted() || typeof openSettings !== 'function') { openModelCatalog(); return; }
    openSettings();
    later(function () { gotoMenu({ section: 'Model & Performance', depth: 3, setting: 'Add a Model' }); }, 120);
    later(function () { if (alive && cfgPanel.classList.contains('open') && !catPanel.classList.contains('open')) openModelCatalog(); }, enterWait() + prefs.cfg.cards + 700);
  }
  if (catPanel && cfgPanel && cfgCard) {
    catSeat();
    [catPanel, cfgPanel].forEach(function (p) {
      const o = new MutationObserver(catSync);
      o.observe(p, { attributes: true, attributeFilter: ['class'] });
      observers.push(o);
    });
    ['list', 'local'].forEach(function (key) {
      const el = document.getElementById('model-catalog-' + key);
      if (!el) return;
      const o = new MutationObserver(function () { catDealt(key); });
      o.observe(el, { childList: true });
      observers.push(o);
    });
    document.addEventListener('keydown', catKey, true);
    catPanel.addEventListener('contextmenu', catContext);
    catPanel.addEventListener('click', catFilter, true);
    window.addEventListener('resize', catSync);
    catSync();
  }

  const DOOR = { px: 720, every: 50, may: 14, shape: 1.3 };
  const door = { wrap: null, canvas: null, glass: null, lost: '', raf: 0, last: 0, t0: 0, scale: 1, every: DOOR.every, probes: [], still: false, dirty: true, drawn: 0, ink: null };
  function doorOpen() { return !!unlockPanel && unlockPanel.classList.contains('open'); }
  function doorSeat() {
    if (!unlockPanel || door.wrap) return;
    door.wrap = document.createElement('span');
    door.wrap.className = 'p-door-heart';
    door.wrap.setAttribute('aria-hidden', 'true');
    door.wrap.innerHTML = '<svg viewBox="0 0 200 200"><path class="p-dh-out" d="M100 174 L24 92 Q6 54 40 36 Q76 22 100 62 Q124 22 160 36 Q194 54 176 92 Z"/><path class="p-dh-in" d="M100 138 L56 90 Q46 68 64 58 Q84 52 100 80 Q116 52 136 58 Q154 68 144 90 Z"/><path class="p-dh-cut" d="M100 174 L100 138 M24 92 L56 90 M176 92 L144 90 M40 36 L64 58 M160 36 L136 58 M100 62 L100 80 M62 133 L78 114 M138 133 L122 114"/></svg>';
    unlockPanel.prepend(door.wrap);
  }
  function doorWake() {
    if (!door.wrap || door.lost) return;
    if (!door.canvas) {
      const c = document.createElement('canvas');
      c.width = c.height = 16;
      let g = null;
      try { g = gemGlass(c); } catch (_) { g = null; }
      if (!g) { door.lost = 'this browser cannot start WebGL2'; return; }
      const L = GEM_LOOKS.thick;
      g.build(14, GEM_CUT, L[0], L[1], L[2], DOOR.shape);
      c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); door.lost = 'the browser took its drawing away'; if (door.wrap) door.wrap.classList.remove('p-door-live'); });
      door.canvas = c; door.glass = g;
      door.wrap.appendChild(c);
    }
    const ink = colourOf(unlockPanel);
    door.ink = [ink[0] / 255, ink[1] / 255, ink[2] / 255];
    door.t0 = 0; door.dirty = true; door.probes = []; door.warm = 3;
    if (!door.glass.timer) door.still = true;
    if (!door.raf) door.raf = requestAnimationFrame(doorTick);
  }
  function doorTick(now) {
    door.raf = 0;
    calmWatch();
    if (!alive || !door.glass || door.lost || !doorOpen()) return;
    const still = calm.matches || door.still, size = door.wrap.clientWidth;
    if (size < 8) { door.raf = requestAnimationFrame(doorTick); return; }
    const done = door.glass.timed();
    if (done !== null && !still) { if (door.warm > 0) door.warm--; else door.probes.push(done); }
    if (door.probes.length >= 3) {
      const c = door.probes.slice().sort(function (a, b) { return a - b; })[1];
      door.probes = []; door.cost = c;
      if (c > DOOR.may) {
        if (door.scale > .5) door.scale = Math.max(.5, door.scale * .72);
        else if (door.every < 100) door.every = 100;
        else if (c > 30) { door.still = true; door.dirty = true; }
      }
    }
    if (door.dirty || (!still && now - door.last >= door.every)) {
      const px = Math.max(16, Math.round(Math.min(DOOR.px, size * Math.min(2, window.devicePixelRatio || 1)) * (still ? 1 : door.scale)));
      if (door.canvas.width !== px) door.canvas.width = door.canvas.height = px;
      if (!door.t0) door.t0 = now;
      const t = still ? 1.4 : (now - door.t0) / 1000, L = GEM_LOOKS.thick;
      const ok = door.glass.draw({ t: t, yaw: still ? .22 : .36 * Math.sin(t * .5), pitch: .06 * Math.sin(t * .37 + 1), cam: GEM_CAM, zb: 2, take: [1.05 * L[3], .2 * L[3], .5 * L[3]], bk: null,
                                   ev: still ? 14 : 10, duo: true, prism: false, ink: door.ink || [1, 0, 0], probe: !still });
      if (!ok) return;
      door.last = now; door.dirty = false; door.drawn++;
      if (!door.wrap.classList.contains('p-door-live')) door.wrap.classList.add('p-door-live');
    }
    if (!still) door.raf = requestAnimationFrame(doorTick);
  }
  function doorResized() { if (door.glass && doorOpen()) { door.dirty = true; if (!door.raf) door.raf = requestAnimationFrame(doorTick); } }
  doorSeat();
  window.addEventListener('resize', doorResized);
  if (calm.addEventListener) calm.addEventListener('change', doorResized);
  later(function () { if (alive && doorOpen()) doorWake(); }, 0);

  const DATA_DEFAULTS = { stage: 'on', way: 'shadow', purple: 'theme', es: 61, ex: 0, ey: -10, col: 36, blink: 'on', room: 'on', bed: 'his', pillow: 'off', turn: 34, eye: 60, depth: 12, wallL: 300, wallB: 230, bedEdge: 60, lines: 95, roomMade: 60, win: 'on', gear: 'on', light: 'on', moon: 60, lap: 30, shade: 75, spread: 45, place: 'off', knobsOpen: true };

  (function () {
    const own = savedHere.data, his = SHIPPED.data || {};
    if (own && typeof own === 'object' && own.roomMade !== DATA_DEFAULTS.roomMade) ['es', 'bed', 'pillow', 'turn', 'eye', 'depth', 'wallL', 'wallB', 'bedEdge', 'lines', 'roomMade'].forEach(function (k) { prefs.data[k] = k in his ? his[k] : DATA_DEFAULTS[k]; });
  })();
  prefs.data = Object.assign({}, DATA_DEFAULTS, prefs.data || {});

  const DATA_TABS = [['export', 'EXPORT'], ['import', 'IMPORT'], ['presets', 'SERVER PRESETS'], ['sync', 'DEVICE SYNC'], ['recover', 'RECOVER'], ['purge', 'PURGE']];
  const DATA_SLIDERS = [['es', 'ELI SIZE', 30, 110, 1, 'How wide Eli and her laptop are, in hundredths of the window\'s width (she is never taller than 84 hundredths of its height)', ' vw'],
                        ['ex', 'ACROSS', -30, 40, .5, 'How far the right edge of her picture, where the laptop is cut off, is pushed out past the window\'s right edge, in hundredths of its width (under 0 she is drawn in from the edge, and the cut shows)', ' vw'],
                        ['ey', 'DOWN', -40, 30, .5, 'How far the foot of her picture is under the window\'s bottom edge, in hundredths of its height (under 0 she is lifted off it)', ' vh'],
                        ['col', 'COLUMN', 24, 70, 1, 'How wide the column of tabs and rows is, in hundredths of the window\'s width', ' vw']];

  const DATA_ROOM_SLIDERS = [['turn', 'TURN', 0, 50, 1, 'How far the room is turned from square on, in degrees. At 0 the back wall faces you; more, and the corner where it meets the left wall comes round behind her', '\u00b0'],
                             ['eye', 'EYE LEVEL', 5, 100, 1, 'How high the room\'s eye level is above where she lies, in hundredths of her picture\'s height. Low looks along the bed, higher looks down onto it', ''],
                             ['depth', 'DEPTH', 0, 100, 1, 'How strongly things shrink with distance: 0 is a long lens from far off (flat), 100 a wide one from close by (steep)', ''],
                             ['wallL', 'LEFT WALL', 100, 500, 5, 'How far to her left the left wall is, in about centimetres. Up to 115 the drawn bed stands against it; further, and the bed\'s end and the floor show', ''],
                             ['wallB', 'BACK WALL', 60, 500, 5, 'How far behind her the back wall is, in about centimetres (the drawn bed reaches it)', ''],
                             ['bedEdge', 'BED EDGE', 15, 120, 5, 'The drawn bed only: how far in front of her its near edge is, in about centimetres (more, and the edge is lower on the page)', ''],
                             ['lines', 'ROOM LINES', 0, 100, 5, 'How strongly the room shows, in hundredths of as drawn', '']];

  const DATA_IN_SLIDERS = [['moon', 'MOON', 0, 100, 5, 'How strong the light is that comes in at the window, the moon\'s and the night sky\'s: on the left wall, the ceiling and close round the window (it needs WINDOW: ON)', ''],
                           ['lap', 'LAPTOP', 0, 100, 5, 'How strong the light of her laptop is, where it is strongest (on the wall beside her head)', ''],
                           ['spread', 'SPREAD', 0, 100, 5, 'How far the laptop\'s light carries: low, a pool of it on the wall beside her and dark beyond; high, the whole room in it', ''],
                           ['shade', 'SHADOW', 0, 100, 5, 'How dark the shadows are that her things throw in the laptop\'s light (0: nothing throws one)', '']];
  const data = { glow: null, lap: null, moon: null, signT: 0, signs: 0, viewBloom: null, glowTmp: null, glowKey: '', glowAt: null, props: null, view: null, viewKey: '', viewAt: null, viewT: 0, viewTicks: 0, cape: null, capeKey: '', capeAt: null, curtains: null, curtainKey: '', curtainAt: null, staging: false, rope: null, ropeKey: '', ropeAt: null, gusts: 0, glowMap: null, probe: null, grips: null, city: null,
                 tab: 'export', tabs: null, knobs: null, room: null, roomKey: '', roomAt: null, roomDraws: 0, bed: null, bedAt: undefined, bedBox: null, bedAsked: 0, eyes: null, blinkT: 0, due: false, shut: false, held: '', blinks: 0, staged: undefined, queued: false, syncs: 0, saveT: 0, painting: null };
  function dataWanted() { return alive && !!dataPanel && prefs.data.stage === 'on' && window.innerWidth >= 900; }
  function dataOpen() { return !!dataPanel && dataPanel.classList.contains('open'); }
  function dataBuild() {
    if (data.tabs || !dataPanel) return;
    const modal = dataPanel.querySelector('.modal'), h2 = modal && modal.querySelector(':scope > h2');
    if (!modal || !h2) return;
    data.tabs = document.createElement('div');
    data.tabs.className = 'p-data-tabs';
    data.tabs.setAttribute('role', 'group');
    data.tabs.setAttribute('aria-label', 'What to do with your data');
    data.tabs.innerHTML = DATA_TABS.map(function (t) { return '<button type="button" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('');
    h2.after(data.tabs);
    modsAlong(data.tabs, 'tab', dataTab);
    data.knobs = document.createElement('div');
    data.knobs.className = 'p-cfg-knobs p-data-knobs';
    data.knobs.innerHTML = '<button type="button" class="p-cfg-knobs-head" data-dk="fold">DATA KNOBS (a first pass)</button><div class="p-cfg-knobs-body">' +
      '<div title="Tabs and rows with Eli at her laptop, or the app\'s own screen as it was"><span>DATA</span><button type="button" data-dk="stage" data-v="on">TABS + ROWS</button><button type="button" data-dk="stage" data-v="off">AS WAS</button></div>' +
      '<div title="Which purple the screen\'s own things have (the lit tab, the lit row, the title\'s shadow, the slab\'s two ends). HERS: the purple of your lines. THEME\'S: the purple this theme gives the DATA panel, which is bluer. Eli is as you painted her either way"><span>PURPLE</span><button type="button" data-dk="purple" data-v="hers">HERS</button><button type="button" data-dk="purple" data-v="theme">THEME\'S</button></div>' +
      '<div title="Whether Eli blinks now and then. Your painting has her eyes on two layers of their own, and with those off she has them shut: that is the blink"><span>BLINK</span><button type="button" data-dk="blink" data-v="on">ON</button><button type="button" data-dk="blink" data-v="off">OFF</button></div>' +
      '<div title="How this screen comes and goes. SHADOW: the soft black crosses the window, as on CONFIG, the cast screen and the mods screen: this screen is put under it and uncovered, and on the way out covered and put away. SLAB: as it was, in from the left on its slab and off to the right on it. (Never with reduce motion, or with WIPES off on the sketch knobs.)"><span>WAY</span><button type="button" data-dk="way" data-v="shadow">SHADOW</button><button type="button" data-dk="way" data-v="slab">SLAB</button></div>' +
      DATA_SLIDERS.map(function (k) { return '<div class="p-dk-row" title="' + k[5] + '"><label>' + k[1] + '</label><input type="range" data-ds="' + k[0] + '" min="' + k[2] + '" max="' + k[3] + '" step="' + k[4] + '" aria-label="' + k[1] + '"><output></output></div>'; }).join('') +
      '<div title="What is round her. BEDROOM: a bed under her and a bare room behind, the room a stand-in drawn by this theme in the purple of your lines. BARE: nothing, as it was"><span>ROOM</span><button type="button" data-dk="room" data-v="on">BEDROOM</button><button type="button" data-dk="room" data-v="off">BARE</button></div>' +
      '<div title="The bed. PAINTED: yours (eli-purple-bed.kra), laid in behind her where you painted it. It is one picture, made for one view of the room: it goes where she goes, and does not follow TURN, EYE LEVEL or DEPTH. DRAWN: the stand-in this theme draws, which does"><span>BED</span><button type="button" data-dk="bed" data-v="his">PAINTED</button><button type="button" data-dk="bed" data-v="drawn">DRAWN</button></div>' +
      '<div title="The drawn bed only: the pillow at its left end"><span>PILLOW</span><button type="button" data-dk="pillow" data-v="on">ON</button><button type="button" data-dk="pillow" data-v="off">OFF</button></div>' +
      DATA_ROOM_SLIDERS.map(function (k) { return '<div class="p-dk-row" title="' + k[5] + '"><label>' + k[1] + '</label><input type="range" data-ds="' + k[0] + '" data-room="1" min="' + k[2] + '" max="' + k[3] + '" step="' + k[4] + '" aria-label="' + k[1] + '"><output></output></div>'; }).join('') +
      '<p class="p-cfg-pose-sub">IN THE ROOM (stand-ins: yours to move and to paint again)</p>' +
      '<div title="A window in the back wall, its lower half pushed up and a curtain at each side, with the city of the CONFIG and cast screens outside it at night, its lights lit and a sign on the roof next door"><span>WINDOW</span><button type="button" data-dk="win" data-v="on">ON</button><button type="button" data-dk="win" data-v="off">OFF</button></div>' +
      '<div title="Her things from the other screens, off duty: her cape on a hook, the cast screen\'s rope on a peg, the mods screen\'s gems on a shelf"><span>GEAR</span><button type="button" data-dk="gear" data-v="on">ON</button><button type="button" data-dk="gear" data-v="off">OFF</button></div>' +
      '<div title="The room\'s two lights. The moon\'s comes in at the window and lies on the left wall, the ceiling and close round the window. Her laptop\'s is a pool on the wall beside her, with her things\' shadows in it: purple, and red on PURGE"><span>LIGHT</span><button type="button" data-dk="light" data-v="on">ON</button><button type="button" data-dk="light" data-v="off">OFF</button></div>' +
      DATA_IN_SLIDERS.map(function (k) { return '<div class="p-dk-row" title="' + k[5] + '"><label>' + k[1] + '</label><input type="range" data-ds="' + k[0] + '" data-room="1" data-light="1" min="' + k[2] + '" max="' + k[3] + '" step="' + k[4] + '" aria-label="' + k[1] + '"><output></output></div>'; }).join('') +
      '<div title="A handle on each thing in the room. Drag one and its thing goes along the wall under the pointer; the wheel over a handle makes its thing larger or smaller"><span>MOVE</span><button type="button" data-dk="place" data-v="on">HANDLES</button><button type="button" data-dk="place" data-v="off">OFF</button></div>' +
      '<p class="p-data-said"></p></div>';
    dataPanel.appendChild(data.knobs);
    data.room = document.createElement('canvas');
    data.room.className = 'p-data-room';
    data.room.setAttribute('aria-hidden', 'true');
    data.room.width = 0; data.room.height = 0;
    dataPanel.prepend(data.room);
    data.bed = document.createElement('div');
    data.bed.className = 'p-data-bed';
    data.bed.setAttribute('aria-hidden', 'true');
    data.room.after(data.bed);
    data.glow = document.createElement('canvas');
    data.glow.className = 'p-data-glow';
    data.glow.setAttribute('aria-hidden', 'true');
    data.glow.width = 0; data.glow.height = 0;
    data.room.before(data.glow);
    data.props = document.createElement('div');
    data.props.className = 'p-data-props';
    data.props.setAttribute('aria-hidden', 'true');
    data.view = document.createElement('canvas');
    data.view.className = 'p-data-view';
    data.cape = document.createElement('canvas');
    data.cape.className = 'p-data-cape';
    data.curtains = [document.createElement('canvas'), document.createElement('canvas')];
    data.curtains.forEach(function (cv) { cv.className = 'p-data-curtain'; });
    data.rope = document.createElement('canvas');
    data.rope.className = 'p-data-rope';
    [data.curtains[0], data.curtains[1], data.rope, data.cape].forEach(function (cv) { cv.width = 0; cv.height = 0; data.props.appendChild(cv); });
    data.room.after(data.props);
    data.view.setAttribute('aria-hidden', 'true');
    data.view.width = 0; data.view.height = 0;
    data.room.after(data.view);
    data.grips = document.createElement('div');
    data.grips.className = 'p-data-grips';
    dataPanel.appendChild(data.grips);
    dataGripsBuild();
    data.knobs.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-dk]');
      if (!b) return;
      if (b.dataset.dk === 'fold') prefs.data.knobsOpen = !prefs.data.knobsOpen; else prefs.data[b.dataset.dk] = b.dataset.v;
      save(); dataSync(); dataSaved();
    });
    data.knobs.addEventListener('input', function (e) {
      const t = e.target;
      if (!t.dataset.ds) return;
      prefs.data[t.dataset.ds] = +t.value;
      save(); dataSync(); dataSaved();
    });
    knobsDrag(data.knobs, function () { return prefs.data; }, dataSaved);
    const o = new MutationObserver(dataQueue);
    o.observe(modal, { childList: true });
    observers.push(o);
  }

  function dataMark() {
    const modal = dataPanel.querySelector('.modal');
    if (!modal) return;
    Array.from(modal.children).forEach(function (el) {
      if (!el.classList || !el.classList.contains('data-section') || el.id === 'upgrade-recovery') return;
      let t = '';
      if (el.id === 'server-presets-section') t = 'presets';
      else if (el.id === 'recover-section') t = 'recover';
      else if (el.querySelector('[onclick^="exportData"]')) t = 'export';
      else if (el.querySelector('[onchange^="importData"]')) t = 'import';
      else if (el.querySelector('#sync-target-rows, [name="sync-target-mode"]')) t = 'sync';
      else if (el.querySelector('[onclick^="purgeData"]')) t = 'purge';
      if (t && el.dataset.pDt !== t) el.dataset.pDt = t;
    });

    modal.querySelectorAll('[data-p-dt] label.avatar-file-btn').forEach(function (l) {
      if (l.dataset.pDtKey || l.hasAttribute('tabindex') || !l.querySelector('input[type="file"]')) return;
      l.dataset.pDtKey = '1';
      l.tabIndex = 0;
      if (!l.hasAttribute('role')) { l.setAttribute('role', 'button'); l.dataset.pDtRole = '1'; }
    });
  }
  function dataUnmark() {
    if (!dataPanel) return;
    dataPanel.querySelectorAll('[data-p-dt-key]').forEach(function (l) { l.removeAttribute('tabindex'); if (l.dataset.pDtRole) l.removeAttribute('role'); delete l.dataset.pDtKey; delete l.dataset.pDtRole; });
  }
  function dataQueue() { if (data.queued) return; data.queued = true; requestAnimationFrame(function () { data.queued = false; if (alive) dataSync(); }); }
  function dataSync() {
    if (!dataPanel) return;
    data.syncs++;
    dataBuild();
    const want = dataWanted(), st = want ? 'stage' : 'off';
    if (root.dataset.pData !== st) root.dataset.pData = st;
    shadeReady(dataPanel);
    if (root.dataset.pDataPurple !== prefs.data.purple) root.dataset.pDataPurple = prefs.data.purple;
    if (root.dataset.pDataRoom !== prefs.data.room) root.dataset.pDataRoom = prefs.data.room;
    const his = dataBedHis(), bedSays = his ? 'his' : 'drawn';
    if (root.dataset.pDataBed !== bedSays) root.dataset.pDataBed = bedSays;
    if (data.staged !== want) {
      const first = data.staged === undefined;
      data.staged = want;
      if (!first && dataOpen()) poseIn(dataPanel);
      if (!want) dataUnmark();
    }
    if (data.knobs) {
      knobsPlace(data.knobs, prefs.data.knobsAt);
      data.knobs.classList.toggle('p-folded', !prefs.data.knobsOpen);
      data.knobs.querySelectorAll('button[data-v]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(String(prefs.data[b.dataset.dk]) === b.dataset.v));

        const off = b.dataset.dk === 'bed' ? prefs.data.room !== 'on' || (b.dataset.v === 'his' && !data.bedAt) : b.dataset.dk === 'pillow' ? prefs.data.room !== 'on' || his : /^(win|gear|light|place)$/.test(b.dataset.dk) ? prefs.data.room !== 'on' : false;
        if (b.disabled !== off) b.disabled = off;
      });
      data.knobs.querySelectorAll('input[data-ds]').forEach(function (r) {
        const v = +prefs.data[r.dataset.ds] || 0, out = r.nextElementSibling, says = v + DATA_SLIDERS.concat(DATA_ROOM_SLIDERS, DATA_IN_SLIDERS).find(function (k) { return k[0] === r.dataset.ds; })[6];
        const off = !!r.dataset.room && (prefs.data.room !== 'on' || (r.dataset.ds === 'bedEdge' && his) || (!!r.dataset.light && prefs.data.light !== 'on') || (r.dataset.ds === 'moon' && prefs.data.win !== 'on'));
        if (r.disabled !== off) r.disabled = off;
        if (document.activeElement !== r && +r.value !== v) r.value = v;
        if (out && out.textContent !== says) out.textContent = says;
      });
    }
    [['--p-dt-es', prefs.data.es], ['--p-dt-ex', prefs.data.ex], ['--p-dt-ey', prefs.data.ey], ['--p-dt-col', prefs.data.col], ['--p-dt-lines', prefs.data.lines]].forEach(function (q) {
      const v = String(+q[1] || 0);
      if (dataPanel.style.getPropertyValue(q[0]) !== v) dataPanel.style.setProperty(q[0], v);
    });
    dataRoomSync();
    if (!want || !data.tabs) { dataBlinkSoon(); return; }
    dataMark();
    const modal = dataPanel.querySelector('.modal'), there = {};
    data.tabs.querySelectorAll('button').forEach(function (b) {
      there[b.dataset.tab] = !!modal.querySelector(':scope > [data-p-dt="' + b.dataset.tab + '"]');
      if (b.hidden === there[b.dataset.tab]) b.hidden = !there[b.dataset.tab];
    });
    if (!there[data.tab]) { const first = DATA_TABS.find(function (t) { return there[t[0]]; }); if (first) data.tab = first[0]; }
    if (dataPanel.dataset.pDataTab !== data.tab) dataPanel.dataset.pDataTab = data.tab;
    data.tabs.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.tab === data.tab)); });
    dataBlinkSoon();
  }
  function dataTab(tab) {
    if (!DATA_TABS.some(function (t) { return t[0] === tab; })) return;
    data.tab = tab;
    dataSync();
    dataTop();
  }

  function dataTop() {
    const modal = dataPanel.querySelector('.modal');
    if (!modal || !dataWanted()) return;
    modal.scrollTop = 0;
    modal.querySelectorAll(':scope > [data-p-dt]').forEach(function (sec) { sec.scrollTop = 0; });
  }

  function dataSeen(el) { return !!el && !el.disabled && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'; }

  function dataStops() {
    const modal = dataPanel.querySelector('.modal'), out = [];
    if (!modal) return out;
    Array.from(modal.children).forEach(function (sec) {
      if (sec === data.tabs || sec.tagName === 'H2' || !dataSeen(sec)) return;
      sec.querySelectorAll('button, input:not([type="hidden"]):not([type="file"]), textarea, select, a[href], summary, label[data-p-dt-key]').forEach(function (el) { if (dataSeen(el) && !el.closest('.tip-body')) out.push(el); });
    });
    return out;
  }
  function dataKey(e) {
    if (!dataOpen() || !dataWanted() || e.altKey || e.ctrlKey || e.metaKey) return;
    const key = e.key;
    if (!/^(ArrowDown|ArrowUp|ArrowLeft|ArrowRight|Home|End|Enter| )$/.test(key)) return;
    if (document.querySelector('.modal-backdrop.open:not(#data-modal)') || document.body.classList.contains('tour-open')) return;
    const t = e.target && e.target.closest ? e.target : document.body, inside = dataPanel.contains(t);
    if (t.closest('.p-data-knobs, select, [contenteditable], .tip-body, input[type="range"]')) return;
    const line = t.matches('input') && !/^(checkbox|radio|button|submit|reset|file|range|color)$/.test(t.type), tall = t.matches('textarea');
    const take = function () { e.preventDefault(); e.stopPropagation(); };
    if (key === 'Enter' || key === ' ') {
      if (inside && t.matches('label[data-p-dt-key]')) { const box = t.querySelector('input[type="file"]'); take(); if (box) box.click(); }
      else if (key === 'Enter' && inside && t.matches('input[type="checkbox"], input[type="radio"]') && !t.disabled) { take(); t.click(); }
      return;
    }
    const tabs = Array.from(data.tabs.querySelectorAll('button:not([hidden])')), onTabs = !!t.closest('.p-data-tabs');
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      if (line || tall || onTabs || !tabs.length) return;
      const i = Math.max(0, tabs.findIndex(function (b) { return b.dataset.tab === data.tab; }));
      take();
      const to = tabs[(i + (key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      dataTab(to.dataset.tab);
      to.focus({ preventScroll: true });
      return;
    }
    if ((key === 'Home' || key === 'End') && (line || tall || onTabs)) return;
    if (tall && !(key === 'ArrowUp' ? t.selectionStart === 0 && t.selectionEnd === 0 : key === 'ArrowDown' && t.selectionStart === t.value.length)) return;
    if (onTabs && key === 'ArrowUp') return;
    const stops = dataStops();
    if (!stops.length) return;
    const i = stops.indexOf(t);
    let to;
    if (key === 'Home') to = 0;
    else if (key === 'End') to = stops.length - 1;
    else if (i < 0) to = key === 'ArrowUp' && !onTabs ? stops.length - 1 : 0;
    else if (key === 'ArrowUp' && i === 0) {
      const b = data.tabs.querySelector('button[aria-pressed="true"]');
      take();
      if (b) b.focus({ preventScroll: true });
      return;
    }
    else to = Math.max(0, Math.min(stops.length - 1, i + (key === 'ArrowDown' ? 1 : -1)));
    take();
    stops[to].focus({ preventScroll: true });
    if (stops[to].scrollIntoView) stops[to].scrollIntoView({ block: 'nearest' });
  }
  function dataBare(e) { if (e.target === dataPanel && dataWanted()) e.stopImmediatePropagation(); }

  function eyesMake(who, canvas) {
    const st = who.st;
    clearTimeout(st.blinkT);
    st.eyes = null; st.shut = false; st.step = 0;
    const src = poseSrc[who.pose + '-eyes'], her = poseSrc[who.pose];
    if (!canvas || !src || !her || src.w !== her.w || src.h % her.h) return;
    const W = her.w, H = her.h, n = src.h / H, d = src.data;
    if (n < 2) return;
    if (!src.box) {
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let f = 0; f < n; f++) for (let y = 0; y < H; y++) {
        const row = (f * H + y) * W * 4 + 3;
        for (let x = 0; x < W; x++) if (d[row + 4 * x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      src.box = x1 < 0 ? [] : [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
    }
    if (!src.box.length) return;
    try {
      const x0 = src.box[0], y0 = src.box[1], w = src.box[2], h = src.box[3];
      const bare = canvas.getContext('2d').getImageData(x0, y0, w, h);
      const made = document.createElement('canvas'), layer = document.createElement('canvas');
      made.width = layer.width = w; made.height = layer.height = h;
      const mx = made.getContext('2d', { willReadFrequently: true }), lx = layer.getContext('2d');
      const steps = [], ink = eyeInk(who.pose, canvas.parentNode);
      for (let f = 0; f < n; f++) {
        const one = new ImageData(w, h);
        for (let y = 0; y < h; y++) { const from = ((f * H + y0 + y) * W + x0) * 4; one.data.set(d.subarray(from, from + w * 4), y * w * 4); }
        if (ink) eyeTint(one.data, ink);
        mx.putImageData(bare, 0, 0);
        lx.putImageData(one, 0, 0);
        mx.drawImage(layer, 0, 0);
        steps.push(mx.getImageData(0, 0, w, h));
      }
      st.eyes = { canvas: canvas, x: x0, y: y0, steps: steps, open: steps[0], shut: steps[n - 1] };
    } catch (_) { st.eyes = null; return; }
    eyesShow(who, st.held === 'shut' ? n - 1 : 0);
    blinkSoon(who);
  }

  function eyesShow(who, step) {
    const e = who.st.eyes;
    if (!e || !e.canvas.width) return;
    const last = e.steps.length - 1, i = step === true ? 0 : step === false ? last : Math.max(0, Math.min(last, Math.round(+step) || 0));
    e.canvas.getContext('2d').putImageData(e.steps[i], e.x, e.y);
    e.canvas.pPaint = (e.canvas.pPaint || 0) + 1;
    who.st.step = i;
    who.st.shut = i === last;
    livePatch(e.canvas, e.x, e.y, e.steps[i].width, e.steps[i].height);
    if (glow.on && glow.canvas && live.still === e.canvas) glow.canvas.style.opacity = who.st.shut ? '0' : '';
  }

  function blinkSoon(who, ms) {
    const st = who.st;
    clearTimeout(st.blinkT);
    st.due = false;
    if (!alive || !st.eyes || st.held) return;
    if (st.step) eyesShow(who, 0);

    if (calm.matches || !who.may() || st.eyes.steps.length < 3) return;
    st.due = true;
    const last = st.eyes.steps.length - 1;
    const go = function (i, dir) {
      if (!alive || !st.eyes) return;
      eyesShow(who, i);
      if (i === 0) { blinkSoon(who, Math.random() < .18 ? 150 + Math.random() * 90 : undefined); return; }
      if (i === last) { st.blinks++; st.blinkT = setTimeout(go, (last > 1 ? 60 : 110) + Math.random() * 50, last - 1, -1); return; }
      st.blinkT = setTimeout(go, dir > 0 ? 34 + Math.random() * 12 : 50 + Math.random() * 20, i + dir, dir);
    };
    st.blinkT = setTimeout(function () {
      if (!alive || !who.open() || !st.eyes) return;
      go(1, 1);
    }, ms === undefined ? 2400 + Math.random() * 4200 : ms);
  }

  function eyesHold(who, how) {
    const st = who.st, n = st.eyes ? st.eyes.steps.length : 0;
    clearTimeout(st.blinkT);
    st.held = how === 'shut' || how === 'open' ? how : typeof how === 'number' ? 'step' : '';
    if (st.held) { st.due = false; eyesShow(who, how === 'open' ? 0 : how === 'shut' ? n - 1 : how); }
    else blinkSoon(who, how === 'now' ? 0 : undefined);
    return st.eyes ? { shut: st.shut, step: st.step, steps: n, held: st.held, due: st.due } : null;
  }

  function knobsDrag(box, kept, after) {
    const head = box.querySelector('.p-cfg-knobs-head');
    let drag = null, dropped = -1e9;
    if (!head) return;
    head.title = 'Drag to move this box, click to fold it';
    head.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      const r = box.getBoundingClientRect();
      drag = { x: e.clientX, y: e.clientY, left: r.left, top: r.top, moved: false };
      try { head.setPointerCapture(e.pointerId); } catch (_) {}
    });
    head.addEventListener('pointermove', function (e) {
      if (!drag || (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5)) return;
      drag.moved = true;
      kept().knobsAt = [Math.round(drag.left + e.clientX - drag.x), Math.round(drag.top + e.clientY - drag.y)];
      knobsPlace(box, kept().knobsAt);
    });
    const drop = function () { if (drag && drag.moved) { dropped = performance.now(); save(); if (after) after(); } drag = null; };
    head.addEventListener('pointerup', drop);
    head.addEventListener('pointercancel', drop);
    head.addEventListener('click', function (e) { if (performance.now() - dropped < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
  }

  function knobsPlace(box, at) {
    if (!box) return;
    const st = box.style;
    if (!at || at.length !== 2 || !isFinite(at[0]) || !isFinite(at[1])) { if (st.left || st.top) ['left', 'top', 'right', 'bottom', 'max-height'].forEach(function (n) { st.removeProperty(n); }); return; }
    const x = Math.max(0, Math.min(window.innerWidth - (box.offsetWidth || 300), at[0])), y = Math.max(0, Math.min(window.innerHeight - 34, at[1]));
    const want = { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto', 'max-height': Math.max(34, window.innerHeight - y - 8) + 'px' };
    Object.keys(want).forEach(function (n) { if (st.getPropertyValue(n) !== want[n]) st.setProperty(n, want[n]); });
  }
  function eyesSaid(j) {
    const steps = (j.eyes || []).filter(function (q) { return q && q.step; });
    if (!steps.length) return 'No layer with "eye" in its name is painted on: she does not blink.';
    return 'Her eyes are your layers with "eye" in their name, shown or switched off, a step each by its name: ' + steps.map(function (q) {
      return q.step + ' ' + (q.layers && q.layers.length ? '"' + q.layers.join('" + "') + '"' : '(no layer: as "main" has her)');
    }).join(', ') + '.' + (steps.length < 3 ? ' With only open and shut there is no blink (it would be a flash): her eyes stay open. A step between the two, on a layer with "eye" and "half" in its name, is a blink.' : ' That is her blink.');
  }

  const DATA_EYES = { st: data, pose: 'laptop', may: function () { return prefs.data.blink === 'on' && dataOpen() && dataWanted(); }, open: dataOpen };
  function dataEyesMake(canvas) { eyesMake(DATA_EYES, canvas); }
  function dataEyesShow(open) { eyesShow(DATA_EYES, open); }
  function dataBlinkSoon(ms) { blinkSoon(DATA_EYES, ms); }

  const DATA_ROOM = { ink: '139, 20, 199', body: '#0a0a0a', ppm: 1050, floor: -.55, ceil: 1.95, near: .1, bed: 1.15, runs: 2.4, across: .48 };

  function dataRoomRnd(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function dataRoomUnder() {
    const src = poseSrc.laptop;
    if (src.under) return src.under;
    const W = src.w, H = src.h, d = src.data, low = new Int16Array(W);
    for (let x = 0; x < W; x++) { let y = H - 1; while (y >= 0 && d[(y * W + x) * 4 + 3] < 128) y--; low[x] = y; }
    let g = 0;
    for (let x = Math.round(W * .4); x < W * .6; x++) g = Math.max(g, low[x]);
    return src.under = { low: low, ground: g > H * .5 ? g : Math.round(H * .96) };
  }

  function dataRoomHull(pts) {
    const cr = function (o, p, q) { return (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]); }, lo = [], up = [];
    pts.sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; });
    pts.forEach(function (p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    pts.slice().reverse().forEach(function (p) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
    let hull = lo.slice(0, -1).concat(up.slice(0, -1));
    for (let it = 0; it < 2; it++) {
      const next = [];
      hull.forEach(function (p, i) { const q = hull[(i + 1) % hull.length]; next.push([p[0] * .75 + q[0] * .25, p[1] * .75 + q[1] * .25], [p[0] * .25 + q[0] * .75, p[1] * .25 + q[1] * .75]); });
      hull = next;
    }
    return hull;
  }

  function dataRoomDraw(cv, hx, hy, s, W, H, dpr, his) {
    const R = DATA_ROOM, p = prefs.data, src = poseSrc.laptop, pw = src.w, ph = src.h, U = dataRoomUnder(), ZN = R.near;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const x = cv.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, H);

    const Hy = U.ground - p.eye / 100 * ph, hcam = (U.ground - Hy) / R.ppm, f = 3600 * Math.pow(.25, p.depth / 100), z0 = f / R.ppm, cx = R.across * pw;
    const th = p.turn * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th);
    const UL = p.wallL / 100, VB = p.wallB / 100, BE = p.bedEdge / 100;

    function cam(q) { return [q[0] * cs + q[1] * sn, q[2] - hcam, z0 - q[0] * sn + q[1] * cs]; }
    function scr(c) { return [hx + (cx + f * c[0] / c[2]) * s, hy + (Hy - f * c[1] / c[2]) * s]; }
    function ink(a) { return 'rgba(' + R.ink + ', ' + a + ')'; }
    function path(pts) { x.beginPath(); pts.forEach(function (q, i) { if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath(); }

    function face(pts, solid, wash) {
      const c = pts.map(cam), cut = [];
      for (let i = 0; i < c.length; i++) {
        const a = c[i], b = c[(i + 1) % c.length], ia = a[2] >= ZN, ib = b[2] >= ZN;
        if (ia) cut.push(a);
        if (ia !== ib) { const t = (ZN - a[2]) / (b[2] - a[2]); cut.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, ZN]); }
      }
      if (cut.length < 3) return;
      path(cut.map(scr));
      if (solid) { x.fillStyle = R.body; x.fill(); }
      if (wash) { x.fillStyle = ink(wash); x.fill(); }
    }

    function ribbon(pts, w, a, t0, t1, closed) { dataStroke(x, pts, Math.max(.55, w * s), ink(a), t0, t1, closed); }

    function rule(a3, b3, w, a) {
      let A = cam(a3), B = cam(b3);
      if (A[2] < ZN && B[2] < ZN) return;
      if (A[2] < ZN) { const t = (ZN - A[2]) / (B[2] - A[2]); A = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, ZN]; }
      if (B[2] < ZN) { const t = (ZN - B[2]) / (A[2] - B[2]); B = [B[0] + (A[0] - B[0]) * t, B[1] + (A[1] - B[1]) * t, ZN]; }
      ribbon([scr(A), scr(B)], w, a, 0, 0);
    }

    function draw(fn, n, w, a, t0, t1) {
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const q = fn(i / n), c = cam(q);
        if (c[2] < ZN) { if (pts.length > 1) break; continue; }
        const at = scr(c);
        at[2] = q[3] === undefined ? 1 : q[3];
        pts.push(at);
      }
      ribbon(pts, w, a, t0, t1);
      return pts;
    }
    const r = dataRoomRnd(5901), FAR = 9, ub0 = -Math.min(R.bed, UL), ub1 = R.runs;

    face([[-UL, VB, R.floor], [-UL, VB, R.ceil], [-UL, -FAR, R.ceil], [-UL, -FAR, R.floor]], false, .05);
    rule([-UL, VB, R.floor], [-UL, VB, R.ceil], 2.4, .62);
    rule([-UL, VB, R.ceil], [FAR, VB, R.ceil], 2.4, .62);
    rule([-UL, VB, R.ceil], [-UL, -FAR, R.ceil], 2.4, .62);
    rule([-UL, VB, R.floor], [FAR, VB, R.floor], 2, .5);
    rule([-UL, VB, R.floor], [-UL, -FAR, R.floor], 2, .5);
    rule([-UL, VB, R.floor + .09], [FAR, VB, R.floor + .09], 1.4, .3);
    rule([-UL, VB, R.floor + .09], [-UL, -FAR, R.floor + .09], 1.4, .3);

    const V = { hx: hx, hy: hy, s: s, cx: cx, Hy: Hy, f: f, z0: z0, hcam: hcam, cs: cs, sn: sn, UL: UL, VB: VB };
    let things = {};
    try { things = dataRoomThings(dataPen(x, function (q) { return dataRoomScr(V, q); }, s, false), V); } catch (_) {}

    let pillow = false, edge = [];
    const spots = [];
    if (!his) {

      const ph1 = [r() * 6, r() * 6, r() * 6, r() * 6, r() * 6, r() * 6];
      const n1 = function (u, i) { return .6 * Math.sin(u * 4.3 + ph1[i]) + .4 * Math.sin(u * 11.9 + ph1[i + 1]); };
      const crest = function (u) { return [u, -BE + .012 * n1(u * .8, 2), .014 + .012 * n1(u, 0)]; };
      const hem = function (u) { return [u, -BE - .004, -.085 - .03 * n1(u * 1.3, 3) - .022 * Math.abs(Math.sin(u * 6.1 + ph1[5]))]; };
      if (ub0 > -UL + .02) {
        face([[ub0, -BE, R.floor], [ub0, -BE, 0], [ub0, VB, 0], [ub0, VB, R.floor]], true, .03);
        rule([ub0, VB, 0], [ub0, VB, R.floor], 2, .5);
      }
      face([[ub0, -BE, 0], [ub1, -BE, 0], [ub1, VB, 0], [ub0, VB, 0]], true, 0);
      rule([ub0, VB, 0], [ub1, VB, 0], 1.8, .5);
      rule([ub0, VB, 0], [ub0, -BE, 0], 2.2, .7);
      for (let i = 0; i < 5; i++) {
        const v = -BE * (.2 + .6 * r()), u0 = ub0 + .5 + r() * 1.3, len = .3 + r() * .6, amp = .012 + r() * .02, ph0 = r() * 6, w = 1.7 + r();
        draw(function (t) { return [u0 + len * t, v + amp * Math.sin(t * 3.4 + ph0), .004, 1]; }, 22, w, .55, .35, .45);
      }

      if (p.pillow === 'on') {
        const P = { u: ub0 + .27, v: -BE + .34, a: .2, b: .28, T: .17, yaw: .12 }, cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), pts = [], rim = [];
        const high = function (q) { return P.T * (.34 + .66 * Math.sqrt(Math.max(0, 1 - q * q * .96))); };
        const on = function (lx, ly, up) { return [P.u + lx * cy - ly * sy, P.v + lx * sy + ly * cy, up]; };
        let before = true;
        for (let i = 0; i < 40; i++) {
          const a = i / 40 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), ex = Math.sign(ca) * Math.sqrt(Math.abs(ca)) * P.a, ey = Math.sign(sa) * Math.sqrt(Math.abs(sa)) * P.b;
          [.3, .55, .78, .92, 1].forEach(function (q) {
            const c = cam(on(ex * q, ey * q, high(q)));
            if (c[2] < ZN + .05) before = false;
            pts.push(c);
            if (q === 1) { pts.push(cam(on(ex, ey, .01))); rim.push(cam(on(ex, ey, P.T * .3))); }
          });
        }
        if (before) {
          const hull = dataRoomHull(pts.map(scr));
          path(hull);
          x.fillStyle = R.body; x.fill(); x.fillStyle = ink(.05); x.fill();
          hull.forEach(function (q, i) { q[2] = .8 + .5 * Math.sin(i / hull.length * Math.PI * 2 + 1.3); });
          ribbon(hull, 2.8, .9, 0, 0, true);

          const mid = rim.reduce(function (m, c) { return m + c[2]; }, 0) / rim.length;
          let run = [];
          rim.concat(rim.slice(0, 12)).forEach(function (c) { if (c[2] < mid - .02) run.push(scr(c)); else { if (run.length > 4) ribbon(run, 1.6, .6, .2, .2); run = []; } });
          if (run.length > 4) ribbon(run, 1.6, .6, .2, .2);
          [[-.55, -.62, .2, -.2], [.5, .1, -.1, .55]].forEach(function (c) {
            draw(function (t) { const lx = (c[0] + (c[2] - c[0]) * t) * P.a, ly = (c[1] + (c[3] - c[1]) * t) * P.b + .02 * Math.sin(t * 3) * P.b; return on(lx, ly, high(Math.pow(Math.pow(Math.abs(lx / P.a), 4) + Math.pow(Math.abs(ly / P.b), 4), .25)) + .002).concat([1]); }, 12, 1.6, .6, .3, .5);
          });
          pillow = true;
        }
      }

      face([[ub0, -BE, R.floor], [ub0, -BE, 0], [ub1, -BE, 0], [ub1, -BE, R.floor]], true, .03);
      face([[ub0, -BE, -.27], [ub0, -BE, 0], [ub1, -BE, 0], [ub1, -BE, -.27]], false, .035);
      rule([ub0, -BE, -.27], [ub1, -BE, -.27], 1.6, .55);
      rule([ub0, -BE, -.292], [ub1, -BE, -.292], 1.2, .35);
      const N = 150, top = [], bot = [];
      for (let i = 0; i <= N; i++) {
        const u = ub0 + (ub1 - ub0) * i / N, a = cam(crest(u)), b = cam(hem(u));
        if (a[2] < ZN || b[2] < ZN) break;
        top.push(scr(a)); bot.push(scr(b));
      }
      if (top.length > 2) { path(top.concat(bot.slice().reverse())); x.fillStyle = R.body; x.fill(); x.fillStyle = ink(.12); x.fill(); }
      draw(function (t) { const u = ub0 + (ub1 - ub0) * t, q = hem(u); q[3] = .7 + .6 * Math.abs(Math.sin(u * 2.9 + ph1[4])); return q; }, N, 2.4, .85, 0, 0);
      edge = draw(function (t) { const u = ub0 + (ub1 - ub0) * t, q = crest(u); q[3] = .75 + .7 * Math.pow(Math.sin(u * 2.1 + ph1[2]), 2); return q; }, N, 3.8, 1, 0, 0);
      rule([ub0, -BE, .014], [ub0, -BE, R.floor], 2.6, .85);
      for (let u = ub0 + .1 + r() * .15; u < ub1; u += .16 + r() * .3) {
        const u0 = u, c0 = crest(u0), h0 = hem(u0 + .03), d = (r() - .35) * .08, reach = .55 + r() * .4, w = 1.8 + r() * 1.2;
        draw(function (t) { return [u0 + d * t, c0[1], c0[2] - .008 + (h0[2] - c0[2]) * reach * t, 1.1 - .5 * t]; }, 10, w, .8, .15, .7);
      }

      for (let px = 12; px < pw - 12; px += 6) {
        const y = U.low[px];
        if (y < ph * .8) continue;
        let lowest = true;
        for (let d = -60; d <= 60; d += 6) if (U.low[Math.max(0, Math.min(pw - 1, px + d))] > y) lowest = false;
        if (lowest && (!spots.length || px - spots[spots.length - 1][0] > 70)) spots.push([px, y]);
      }
      spots.forEach(function (sp) {
        for (let j = 0; j < 3; j++) {
          const dir = j === 1 ? (r() < .5 ? -1 : 1) : j ? 1 : -1, len = 50 + r() * 90, drop = 7 + r() * 16, x0 = sp[0] + dir * (6 + r() * 22), y0 = sp[1] + 3 + r() * 5, w = 1.8 + r() * 1.6, pts = [];
          for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([hx + (x0 + dir * len * t) * s, hy + (y0 + drop * Math.pow(t, .6)) * s]); }
          ribbon(pts, w, .8, .1, .75);
        }
      });
    }
    const at = function (q) { const c = scr(cam(q)); return [Math.round(c[0] * 10) / 10, Math.round(c[1] * 10) / 10]; };
    return { eyeLevel: Math.round((hy + Hy * s) * 10) / 10, lies: [Math.round((hx + cx * s) * 10) / 10, Math.round((hy + U.ground * s) * 10) / 10],
             corner: [at([-UL, VB, R.ceil]), at([-UL, VB, R.floor])], ceiling: [at([-UL, VB - 1, R.ceil]), at([-UL + 1, VB, R.ceil])],
             edge: edge.filter(function (q, i) { return i % 3 === 0 && q[0] > -40 && q[0] < W + 40; }).map(function (q) { return [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]; }),
             pillow: pillow, presses: spots.length, bed: his ? 'his' : 'drawn', canvas: [cv.width, cv.height], view: V, things: things };
  }

  const DATA_THINGS = { win: [-1.85, .42, 100], cape: [-.72, 1.34, 100], rope: [-2.8, 1.3, 100], shelf: [-.42, 1.52, 100] };
  const DATA_THING_NAMES = [['win', 'WINDOW', 'win'], ['cape', 'CAPE', 'gear'], ['rope', 'ROPE', 'gear'], ['shelf', 'GEMS', 'gear']];
  const DATA_WIN = { w: 1.3, h: 1.02, open: .3 };
  const DATA_LIGHT = { red: '213, 20, 44', u: .7, v: -.25, z: .2, moon: '150, 136, 242', lamp: '236, 220, 255', halo: '172, 112, 255', lit: '200, 170, 255' };

  const DATA_THING_ROOM = { win: .95, cape: .3, rope: .2, shelf: .4 };
  function dataThingAt(k, UL) { const t = dataThing(k), m = DATA_THING_ROOM[k] * t[2] / 100; return t[0] < -UL + m ? [-UL + m, t[1], t[2]] : t; }
  function dataThing(k) { const t = prefs.data.things && prefs.data.things[k]; return Array.isArray(t) && t.length === 3 && t.every(function (v) { return typeof v === 'number' && isFinite(v); }) ? t : DATA_THINGS[k]; }

  function dataRoomCam(V, q) { return [q[0] * V.cs + q[1] * V.sn, q[2] - V.hcam, V.z0 - q[0] * V.sn + q[1] * V.cs]; }
  function dataRoomScr(V, q) { const c = dataRoomCam(V, q); return c[2] < DATA_ROOM.near ? null : [V.hx + (V.cx + V.f * c[0] / c[2]) * V.s, V.hy + (V.Hy - V.f * c[1] / c[2]) * V.s]; }
  function dataRoomPoly(V, pts) {
    const ZN = DATA_ROOM.near, c = pts.map(function (q) { return dataRoomCam(V, q); }), cut = [];
    for (let i = 0; i < c.length; i++) {
      const a = c[i], b = c[(i + 1) % c.length], ia = a[2] >= ZN, ib = b[2] >= ZN;
      if (ia) cut.push(a);
      if (ia !== ib) { const t = (ZN - a[2]) / (b[2] - a[2]); cut.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, ZN]); }
    }
    return cut.map(function (q) { return [V.hx + (V.cx + V.f * q[0] / q[2]) * V.s, V.hy + (V.Hy - V.f * q[1] / q[2]) * V.s]; });
  }
  function dataRoomOnWall(V, X, Y) {
    const a = (X - V.hx) / V.s - V.cx, b = V.Hy - (Y - V.hy) / V.s, d = V.f * V.cs + a * V.sn;
    if (Math.abs(d) < 1e-6) return null;
    const u = (a * (V.z0 + V.VB * V.cs) - V.f * V.VB * V.sn) / d, c2 = V.z0 - u * V.sn + V.VB * V.cs;
    return c2 < DATA_ROOM.near ? null : [u, V.hcam + b * c2 / V.f];
  }

  function dataStroke(x, pts, wd, colour, t0, t1, closed) {
    const n = pts.length, L = [], Rt = [];
    if (n < 2) return;
    for (let i = 0; i < n; i++) {
      const q = pts[i], q0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], q1 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], t = i / (n - 1);
      let dx = q1[0] - q0[0], dy = q1[1] - q0[1], m = 1;
      const l = Math.hypot(dx, dy) || 1;
      dx /= l; dy /= l;
      if (!closed) { if (t0 && t < t0) m = Math.min(m, t / t0); if (t1 && t > 1 - t1) m = Math.min(m, (1 - t) / t1); m = Math.pow(Math.max(0, m), .7); }
      const h = wd * (q[2] === undefined ? 1 : q[2]) * m / 2;
      L.push([q[0] - dy * h, q[1] + dx * h]); Rt.push([q[0] + dy * h, q[1] - dx * h]);
    }
    x.fillStyle = colour;
    if (closed) { x.beginPath(); [L, Rt.reverse()].forEach(function (side) { side.forEach(function (q, i) { if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath(); }); x.fill('evenodd'); return; }
    x.beginPath();
    L.concat(Rt.reverse()).forEach(function (q, i) { if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); });
    x.closePath();
    x.fill();
  }

  function dataSmooth(pts, closed, times) {
    let out = pts;
    for (let k = 0; k < (times || 2); k++) {
      const next = [], n = out.length;
      for (let i = 0; i < (closed ? n : n - 1); i++) { const a = out[i], b = out[(i + 1) % n]; next.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
      if (!closed) { next.unshift(out[0]); next.push(out[n - 1]); }
      out = next;
    }
    return out;
  }
  function dataBox(pts, pad) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    pts.forEach(function (q) { if (!q) return; a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); });
    return [Math.floor(a - (pad || 0)), Math.floor(b - (pad || 0)), Math.ceil(c + (pad || 0)), Math.ceil(d + (pad || 0))];
  }

  const DATA_TONE = [.21, .3];
  function dataPen(x, on, s, shadow, dim) {
    const R = DATA_ROOM, much = dim === undefined ? 1 : dim, pen = { x: x, on: on, s: s, shadow: !!shadow, body: shadow ? '#000' : R.body };
    pen.ink = function (a) { return shadow ? '#000' : 'rgba(' + R.ink + ', ' + a * much + ')'; };
    pen.lamp = function (a) { return shadow ? '#000' : 'rgba(' + DATA_LIGHT.lit + ', ' + a * much + ')'; };
    pen.wd = function (v) { return Math.max(.55, v * s); };
    pen.pts = function (pts) {
      const o = [];
      for (let i = 0; i < pts.length; i++) { const g = on(pts[i]); if (!g) return null; o.push(pts[i][3] === undefined ? [g[0], g[1]] : [g[0], g[1], pts[i][3]]); }
      return o;
    };
    pen.trace = function (pg) { x.beginPath(); pg.forEach(function (q, i) { if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath(); };

    pen.fill = function (pts, tone) { const pg = pen.pts(pts); if (!pg) return null; pen.trace(pg); x.fillStyle = pen.body; x.fill(); if (tone && !shadow) { x.fillStyle = pen.ink(tone); x.fill(); } return pg; };

    pen.tone = function (pts, tone) { if (shadow) return null; const pg = pen.pts(pts); if (!pg) return null; pen.trace(pg); x.fillStyle = pen.ink(tone); x.fill(); return pg; };

    pen.lit = function (pts, a) { if (shadow) return null; const pg = pen.pts(pts); if (!pg) return null; pen.trace(pg); x.fillStyle = pen.lamp(a); x.fill(); return pg; };

    pen.line = function (pts, w, a, t0, t1, closed, lit) { const pg = pen.pts(pts); if (!pg) return null; dataStroke(x, pg, pen.wd(w), lit ? pen.lamp(a) : pen.ink(a), t0 || 0, t1 || 0, closed); return pg; };

    pen.per = function (q) { const a = on(q), b = on([q[0] + .1, q[1], q[2]]); return a && b ? Math.hypot(b[0] - a[0], b[1] - a[1]) * 10 : 300; };
    return pen;
  }
  function dataRound(u, v, z, r, n, squash) { const o = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.push([u + r * Math.cos(a), v, z + r * (squash || 1) * Math.sin(a)]); } return o; }

  function dataProbe(V) { const cv = data.probe || (data.probe = document.createElement('canvas')); if (cv.width !== 2) { cv.width = 2; cv.height = 2; } return dataPen(cv.getContext('2d'), function (q) { return dataRoomScr(V, q); }, V.s, false); }

  function dataWinGeo(UL) {
    const w = dataThingAt('win', UL), k = w[2] / 100, ww = DATA_WIN.w * k, wh = DATA_WIN.h * k;
    const G = { k: k, uc: w[0], u0: w[0] - ww / 2, u1: w[0] + ww / 2, z0: w[1], z1: w[1] + wh, ww: ww, wh: wh, c: .06 * k, th: .11 * k, sd: .1 * k, st: .035 * k, fw: .036 * k };
    G.s0 = G.u0 - G.c - .045 * k; G.s1 = G.u1 + G.c + .045 * k;
    G.rz = G.z1 + G.c + .11 * k; G.rd = .085 * k; G.r0 = G.u0 - G.c - .13 * k; G.r1 = G.u1 + G.c + .13 * k;
    G.hem = G.z0 - G.st - .075 * k;
    G.lift = DATA_WIN.open * wh;
    return G;
  }

  function dataRope(pen, pg, wd, closed, tone) {
    const x = pen.x, lw = Math.max(.7, wd * .17);
    dataStroke(x, pg, wd + lw * 2.4, pen.body, 0, 0, closed);
    dataStroke(x, pg, wd, pen.ink(.92), 0, 0, closed);
    if (pen.shadow) return;
    dataStroke(x, pg, wd - lw * 2, pen.body, 0, 0, closed);
    dataStroke(x, pg, wd - lw * 2, pen.ink(tone), 0, 0, closed);
    const n = pg.length, step = wd * .85, h = wd / 2 - lw;
    let acc = step * .5;
    x.strokeStyle = pen.ink(.8); x.lineWidth = Math.max(.6, lw * .75); x.beginPath();
    for (let i = 1; i < (closed ? n + 1 : n); i++) {
      const a = pg[i - 1], b = pg[i % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (!l) continue;
      const tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l;
      while (acc < l) { const cx = a[0] + tx * acc, cy = a[1] + ty * acc; x.moveTo(cx - ty * h - tx * h * .8, cy + tx * h - ty * h * .8); x.lineTo(cx + ty * h + tx * h * .8, cy - tx * h + ty * h * .8); acc += step; }
      acc -= l;
    }
    x.stroke();
  }

  function dataDrawWindow(pen, V) {
    const G = dataWinGeo(V.UL), VB = V.VB, k = G.k, T = DATA_TONE, cd = .02 * k, camU = V.z0 * V.sn;
    const W = function (a, b, d, w) { return [a, VB - (d || 0), b, w]; };
    const e0 = G.u0 - G.c, e1 = G.u1 + G.c, et = G.z1 + G.c;
    let quad = null;
    if (!pen.shadow) {
      pen.fill([W(e0, G.z0, cd), W(e0, et, cd), W(e1, et, cd), W(e1, G.z0, cd)], .1);
      quad = pen.fill([W(G.u0, G.z0), W(G.u0, G.z1), W(G.u1, G.z1), W(G.u1, G.z0)], 0);
      pen.line([W(e0, et, cd), W(G.u0, G.z1, cd)], 1.2, .55); pen.line([W(e1, et, cd), W(G.u1, G.z1, cd)], 1.2, .55);
      pen.line([W(e0, G.z0, cd), W(e0, et, cd), W(e1, et, cd)], 1.7, .8);
      pen.line([W(e1, et, cd, .5), W(e1, G.z0 + G.wh * .5, cd, 1.15), W(e1, G.z0, cd, .8)], 4.6, .95, .02, .03);
      pen.line([W(G.u0, G.z0, cd), W(G.u0, G.z1, cd), W(G.u1, G.z1, cd), W(G.u1, G.z0, cd)], 2, .9);
    }

    const c0 = e0 - .03 * k, c1 = e1 + .03 * k, ch = .04 * k, cp = .05 * k;
    if (et > V.hcam) pen.fill([W(c0, et), W(c1, et), W(c1, et, cp), W(c0, et, cp)], T[1]);
    pen.fill([W(c0, et, cp), W(c0, et + ch, cp), W(c1, et + ch, cp), W(c1, et, cp)], T[0]);
    if (camU > c1) pen.fill([W(c1, et), W(c1, et + ch), W(c1, et + ch, cp), W(c1, et, cp)], T[1]);
    pen.line([W(c0, et, cp), W(c0, et + ch, cp), W(c1, et + ch, cp), W(c1, et, cp)], 1.5, .8);
    pen.line([W(c0, et, cp, .7), W((c0 + c1) / 2, et, cp, 1.1), W(c1, et, cp, .8)], 4.2, .95, .04, .03);

    const st = G.st, sd = G.sd, zt = G.z0, zb = G.z0 - st, ad = cd * .6, az = zb - .095 * k;
    pen.fill([W(e0, az, ad), W(e0, zb, ad), W(e1, zb, ad), W(e1, az, ad)], 0);
    pen.line([W(e0, zb, ad), W(e0, az, ad, .8), W(e1, az, ad, 1.2), W(e1, zb, ad)], 2, .85);
    if (zt < V.hcam) { pen.fill([W(G.s0, zt), W(G.s1, zt), W(G.s1, zt, sd), W(G.s0, zt, sd)], T[0]); pen.lit([W(G.u0, zt), W(G.u1, zt), W(G.u1 + sd * .5, zt, sd), W(G.u0 + sd * .5, zt, sd)], .5); }
    else pen.fill([W(G.s0, zb), W(G.s1, zb), W(G.s1, zb, sd), W(G.s0, zb, sd)], T[1]);
    const end = camU > G.s1 ? G.s1 : camU < G.s0 ? G.s0 : null;
    if (end !== null) { pen.fill([W(end, zb), W(end, zt), W(end, zt, sd), W(end, zb, sd)], end === G.s1 ? T[1] : 0); pen.line([W(end, zt, sd), W(end, zt), W(end, zb), W(end, zb, sd)], 1.5, .75); }
    pen.fill([W(G.s0, zb, sd), W(G.s0, zt, sd), W(G.s1, zt, sd), W(G.s1, zb, sd)], T[1]);
    pen.line([W(G.s0, zb, sd), W(G.s0, zt, sd)], 1.8, .85); pen.line([W(G.s1, zb, sd), W(G.s1, zt, sd)], 1.8, .85);
    pen.line([W(G.s0, zb, sd), W(G.s1, zb, sd)], 2, .85);
    pen.line([W(G.s0, zt, sd, .7), W((G.s0 + G.s1) / 2, zt, sd, 1.15), W(G.s1, zt, sd, .9)], 5, .95, .02, .02, false, true);

    [e0 + .035 * k, e1 - .035 * k].forEach(function (ub) { pen.line([[ub, VB, G.rz - .04 * k, 1.2], [ub, VB - G.rd, G.rz, .8]], 2.8, .9); });
    pen.line([W(G.r0, G.rz, G.rd), W(G.r1, G.rz, G.rd)], 3.6, .95);
    [G.r0, G.r1].forEach(function (ub) { const c = dataRound(ub, VB - G.rd, G.rz, .026 * k, 12); pen.fill(c, T[1]); pen.line(c, 1.5, .95, 0, 0, true); });
    return quad;
  }

  function dataDrawCurtain(pen, V, side) {
    const G = dataWinGeo(V.UL), VB = V.VB, k = G.k, T = DATA_TONE, nf = 6, nb = 14, zt = G.rz - .014 * k, len = zt - G.hem, r = dataRoomRnd(side < 0 ? 911 : 357);
    const uo = side < 0 ? G.r0 + .055 * k : G.r1 - .055 * k, ui = side < 0 ? G.u0 + .07 * G.ww : G.u1 - .07 * G.ww, sway = [r() * 6, r() * 6, r() * 6];
    const edgeIn = function (b) { return ui - side * G.ww * (.012 * Math.sin(b * 3.3 + sway[0]) + .045 * Math.pow(b, 2.4)); };
    const edgeOut = function (b) { return uo + side * G.ww * .01 * Math.sin(b * 4.1 + sway[1]) * b; };
    const hang = function (a, b) { return zt - b * len * (1 - .045 * a * a) + (b > .98 ? .014 * k * Math.cos(a * nf * Math.PI * 2 + sway[2]) : 0); };
    const at = function (a0, b, w) { const a = a0 + .05 * Math.sin(a0 * 7.3 + sway[1]) * b * a0 * (1 - a0) * 4, o = edgeOut(b), i = edgeIn(b); return [o + (i - o) * a + .007 * k * Math.sin(b * 6.5 + a * 9 + sway[0]) * b, VB - G.rd - .1 * k * b * b * (.35 + .65 * a), hang(a, b), w]; };
    const fold = function (a, w0, w1) { const o = []; for (let j = 0; j <= nb; j++) { const b = j / nb; o.push(at(a, b, w0 === undefined ? undefined : w0 + (w1 - w0) * b)); } return o; };
    const foot = function () { const o = []; for (let j = 0; j <= nf * 12; j++) o.push(at(j / (nf * 12), 1)); return o; };
    const top = function () { const o = []; for (let j = nf * 4; j >= 0; j--) { const a = j / (nf * 4), q = at(a, 0); q[2] += .012 * k * Math.abs(Math.sin(a * nf * Math.PI)); o.push(q); } return o; };
    const all = pen.fill(fold(0).concat(foot(), fold(1).reverse(), top()), 0);
    if (!all) return null;
    if (!pen.shadow) {
      for (let i = 0; i < nf; i++) {
        const tone = i === nf - 1 ? T[1] : i % 2 ? T[0] : 0;
        if (tone) pen.tone(fold(i / nf).concat(fold((i + 1) / nf).reverse()), tone);
      }
      pen.lit(fold((nf - 1) / nf).concat(fold(1).reverse()), .1);
      for (let i = 1; i < nf; i++) {
        if (i % 2) pen.line(fold(i / nf, 1.25, .2), 4.4, .92, .03, .55);
        else pen.line(fold(i / nf), 1.4, .7, .04, .3);
      }
      pen.line(fold(0), 2, .85, 0, 0);
      pen.line(foot().map(function (q, j) { q[3] = .6 + .7 * Math.abs(Math.sin(j / 12 * Math.PI)); return q; }), 3.2, .92, .03, .03);
      pen.line(fold(1).map(function (q, j) { q[3] = .45 + .95 * Math.sin(Math.min(1, j / nb + .12) * Math.PI * .92); return q; }), 6, .72, .03, .02, false, true);
      pen.line(top(), 1.8, .85, 0, 0);
      for (let i = 0; i <= nf; i++) {
        const q = at(i / nf, 0), c = dataRound(q[0], VB - G.rd, G.rz, .017 * k, 10);
        pen.fill(c, 0); pen.line(c, 1.3, .9, 0, 0, true);
      }
    }
    return all;
  }

  function dataDrawCape(pen, V) {
    const t = dataThingAt('cape', V.UL), k = t[2] / 100, uc = t[0], zh = t[1], L = .84 * k, HW = .3 * k, T = DATA_TONE;
    const at = function (q) { return [uc + q[0] * HW, V.VB - (.04 + .035 * q[1]) * k, zh - q[1] * L, q[2]]; };
    const run = function (pts, times) { return dataSmooth(pts, false, times || 2).map(at); };
    const swell = function (pts, lo) { return dataSmooth(pts).map(function (q, j, a) { return at([q[0], q[1], (lo || .25) + 1.1 * Math.sin(Math.pow(j / (a.length - 1), .85) * Math.PI)]); }); };
    const left = dataSmooth([[0, -.014], [-.07, -.004], [-.13, .035], [-.17, .1], [-.29, .24], [-.44, .44], [-.57, .64], [-.69, .84], [-.78, 1]]);
    const hem = dataSmooth([[-.78, 1], [-.62, .9], [-.42, .865], [-.22, .85], [-.07, .8]], false, 1).concat(dataSmooth([[-.07, .8], [.1, .84], [.3, .845], [.46, .88], [.57, .945]], false, 1));
    const right = dataSmooth([[.57, .945], [.54, .76], [.46, .56], [.36, .4], [.24, .2], [.16, .1], [.1, .035], [.05, -.004], [0, -.014]]);
    const all = pen.fill(left.concat(hem, right).map(at), 0);
    if (!all) return null;
    const hood = dataSmooth([[.02, .03], [.2, .05], [.42, .13], [.54, .27], [.56, .4], [.52, .5], [.52, .5], [.38, .46], [.22, .41], [.1, .3], [.03, .15]], true, 2);
    const hd = pen.fill(hood.map(at), 0);
    if (hd) hd.forEach(function (q) { all.push(q); });
    if (!pen.shadow) {

      pen.tone(run([[-.05, .07], [-.2, .3], [-.38, .6], [-.52, .88], [-.42, .865], [-.34, .86], [-.22, .6], [-.1, .34], [-.03, .09]], 1), T[0]);
      pen.tone(run([[-.1, .07], [-.3, .34], [-.5, .62], [-.66, .9], [-.78, 1], [-.69, .84], [-.57, .64], [-.44, .44], [-.29, .24], [-.17, .1]], 1), T[0]);
      pen.tone(run([[.1, .44], [.2, .6], [.3, .8], [.3, .845], [.46, .88], [.57, .945], [.54, .76], [.46, .56], [.38, .46]], 1), T[1]);
      pen.tone(run([[-.07, .8], [-.02, .5], [.04, .44], [.07, .62], [.1, .84]], 1), T[0]);
      pen.line(left.concat(hem, right).map(function (q, i, a) { return at([q[0], q[1], .7 + .55 * Math.abs(Math.sin(i / a.length * Math.PI * 4.3))]); }), 2.5, .93, 0, 0, true);
      [[[-.06, .06], [-.2, .3], [-.38, .6], [-.52, .88], 7], [[0, .1], [-.02, .36], [-.1, .6], [-.17, .83], 5.2], [[.1, .46], [.2, .62], [.3, .82], 5.6]].forEach(function (f) {
        pen.line(swell(f.slice(0, f.length - 1)), f[f.length - 1], .95, .04, .1);
      });
      [[[-.1, .06], [-.3, .34], [-.5, .62], [-.66, .9]], [[-.03, .08], [-.1, .34], [-.22, .6], [-.34, .85]], [[.04, .46], [.06, .62], [.08, .82]], [[.22, .46], [.33, .62], [.43, .85]], [[-.14, .1], [-.36, .36], [-.5, .56]]].forEach(function (f) {
        pen.line(run(f), 1.4, .72, .05, .35);
      });

      pen.tone(hood.map(at), T[0]);
      pen.fill(run([[.12, .3], [.22, .4], [.38, .45], [.5, .47], [.47, .38], [.36, .35], [.24, .29], [.16, .22]], 1), 0);
      pen.line(hood.map(function (q, i, a) { return at([q[0], q[1], .7 + .5 * Math.abs(Math.sin(i / a.length * Math.PI * 2 + .6))]); }), 2.4, .93, 0, 0, true);
      pen.line(swell([[.13, .26], [.2, .3], [.3, .355], [.4, .375], [.49, .4]], .3), 5.5, .95, .05, .06);
      [[[.06, .05], [.2, .1], [.34, .19], [.44, .3]], [[.04, .09], [.12, .15], [.2, .24]]].forEach(function (f) { pen.line(run(f), 1.4, .72, .05, .3); });

      pen.line(swell([[-.12, .04], [-.02, .075], [.1, .04]], .5), 4, .95, .06, .06);
      const cl = dataRound(uc - .05 * HW, V.VB - .08 * k, zh - .115 * L, .02 * k, 10);
      pen.fill(cl, T[1]); pen.line(cl, 1.6, .95, 0, 0, true);
    }
    return all;
  }

  function dataDrawHook(pen, V) {
    const t = dataThingAt('cape', V.UL), k = t[2] / 100, VB = V.VB, T = DATA_TONE;
    pen.fill([[t[0] - .022 * k, VB, t[1] - .05 * k], [t[0] - .022 * k, VB, t[1] + .04 * k], [t[0] + .022 * k, VB, t[1] + .04 * k], [t[0] + .022 * k, VB, t[1] - .05 * k]], T[0]);
    pen.line([[t[0] - .022 * k, VB, t[1] - .05 * k], [t[0] - .022 * k, VB, t[1] + .04 * k], [t[0] + .022 * k, VB, t[1] + .04 * k], [t[0] + .022 * k, VB, t[1] - .05 * k]], 1.4, .8, 0, 0, true);
    pen.line([[t[0], VB, t[1] - .015 * k, 1.2], [t[0], VB - .08 * k, t[1] - .02 * k, 1], [t[0], VB - .095 * k, t[1] + .03 * k, .7]], 3.6, .95);
    return pen.on([t[0], VB - .08 * k, t[1]]);
  }

  function dataDrawRope(pen, V) {
    const t = dataThingAt('rope', V.UL), k = t[2] / 100, uc = t[0], zp = t[1], VB = V.VB, T = DATA_TONE, d = .04 * k, rr = dataRoomRnd(733), all = [];
    const wd = Math.max(2.2, .021 * k * pen.per([uc, VB, zp]));
    pen.fill([[uc - .012 * k, VB, zp - .012 * k], [uc - .012 * k, VB, zp + .016 * k], [uc + .012 * k, VB - .1 * k, zp + .03 * k], [uc + .012 * k, VB - .1 * k, zp + .004 * k]], T[1]);
    pen.line([[uc, VB, zp - .012 * k, 1.1], [uc, VB - .1 * k, zp + .004 * k, .8]], 3, .95);
    pen.line([[uc, VB, zp + .016 * k], [uc, VB - .1 * k, zp + .03 * k]], 1.5, .85);
    const turns = [];
    for (let i = 0; i < 5; i++) {
      const a = (.07 + .014 * i) * k, b = (.2 + .012 * i) * k, du = (rr() - .5) * .03 * k, tilt = (rr() - .5) * .16, pts = [];
      for (let j = 0; j < 40; j++) {
        const an = j / 40 * Math.PI * 2, ex = a * Math.sin(an) * (1 - .5 * Math.max(0, Math.cos(an))), ey = -b + b * Math.cos(an);
        pts.push([uc + du + ex * Math.cos(tilt) - ey * Math.sin(tilt), VB - d, zp - .03 * k + ex * Math.sin(tilt) + ey * Math.cos(tilt)]);
      }
      turns.push(pts);
    }
    turns.forEach(function (pts, i) { const pg = pen.pts(pts); if (!pg) return; dataRope(pen, pg, wd, true, i % 2 ? T[0] : T[1]); pg.forEach(function (q) { all.push(q); }); });

    const end = pen.pts(dataSmooth([[uc + .02 * k, zp - .12 * k], [uc + .075 * k, zp - .25 * k], [uc + .045 * k, zp - .4 * k], [uc + .09 * k, zp - .52 * k], [uc + .07 * k, zp - .6 * k]]).map(function (q) { return [q[0], VB - d - .01 * k, q[1]]; }));
    if (end) { dataRope(pen, end, wd, false, T[1]); all.push(end[end.length - 1]); }
    for (let i = 0; i < 4; i++) {
      const pg = pen.pts([[uc - .034 * k, VB - d - .012 * k, zp - (.058 + .024 * i) * k], [uc + .034 * k, VB - d - .012 * k, zp - (.046 + .024 * i) * k]]);
      if (pg) dataRope(pen, pg, wd, false, T[1]);
    }
    return all.length ? all : null;
  }

  function dataDrawShelf(pen, V) {
    const t = dataThingAt('shelf', V.UL), k = t[2] / 100, uc = t[0], zs = t[1], VB = V.VB, T = DATA_TONE, hw = .34 * k, dp = .17 * k, th = .03 * k, under = zs - th > V.hcam, camU = V.z0 * V.sn, all = [];
    const W = function (a, b, d, w) { return [a, VB - (d || 0), b, w]; };
    const gem = function (off, w, h, tilt, faces, edges, spark) {
      const ct = Math.cos(tilt), sn = Math.sin(tilt), at = function (q) { return [uc + off + (q[0] * ct * w - q[1] * sn * h), VB - dp * .55, zs + (q[0] * sn * w + q[1] * ct * h), q[2]]; };
      const mid = pen.on(at([0, .5])), tip = pen.on(at([0, 1]));
      if (mid && tip && !pen.shadow) {
        const rad = Math.max(4, Math.hypot(mid[0] - tip[0], mid[1] - tip[1]) * 2.4), g = pen.x.createRadialGradient(mid[0], mid[1], 0, mid[0], mid[1], rad);
        g.addColorStop(0, pen.ink(.22)); g.addColorStop(1, pen.ink(0));
        pen.x.fillStyle = g; pen.x.beginPath(); pen.x.arc(mid[0], mid[1], rad, 0, Math.PI * 2); pen.x.fill();
      }
      faces.forEach(function (f) { const pg = pen.fill(f[1].map(at), f[0]); if (pg) pg.forEach(function (q) { all.push(q); }); });
      if (pen.shadow) return;
      faces.forEach(function (f) { pen.line(f[1].map(at), 1.1, .6, 0, 0, true); });
      edges.forEach(function (e) { pen.line(e.map(at), 3.4, .95, .08, .08); });
      if (spark) {
        const c = at(spark), r1 = .028 * k, r0 = .006 * k, st = [];
        for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2, rr = i % 2 ? r0 : r1 * (i % 4 ? .62 : 1); st.push([c[0] + rr * Math.sin(an), c[1], c[2] + rr * Math.cos(an)]); }
        pen.tone(st, .95);
      }
    };
    const B = .95, gems = function () {

      gem(-.19 * k, .2 * k, .27 * k, .03, [[0, [[-.52, 0], [-.74, .44], [-.6, .6], [-.4, .5], [-.3, 0]]], [T[0], [[-.4, .5], [-.6, .6], [-.34, .38], [-.3, 0]]],
        [0, [[-.3, 0], [-.36, .6], [-.1, 1], [-.08, 0]]], [T[1], [[-.08, 0], [-.1, 1], [.16, .66], [.12, 0]]], [B, [[.04, 0], [.02, .82], [.16, .66], [.12, 0]]],
        [T[0], [[.12, 0], [.3, .42], [.5, .5], [.42, 0]]], [B, [[.34, .2], [.3, .42], [.5, .5], [.52, .3], [.42, 0]]]],
        [[[-.1, 1], [.16, .66], [.12, 0]], [[.5, .5], [.52, .3], [.42, 0]], [[-.74, .44], [-.6, .6]]], [-.1, 1]);

      gem(.07 * k, .2 * k, .15 * k, -.42, [[T[0], [[-.5, .6], [-.3, .92], [.3, .92], [.5, .6]]], [B, [[-.3, .92], [-.1, .6], [.12, .92]]], [T[1], [[.12, .92], [.3, .92], [.5, .6], [.22, .6]]],
        [0, [[-.5, .6], [-.1, .6], [0, 0]]], [T[1], [[-.1, .6], [.22, .6], [0, 0]]], [B, [[.22, .6], [.5, .6], [0, 0]]]],
        [[[.3, .92], [.5, .6], [0, 0]], [[-.3, .92], [.3, .92]]], [.3, .92]);

      gem(.25 * k, .1 * k, .15 * k, .06, [[T[0], [[-.5, .16], [-.28, 0], [.28, 0], [.5, .16], [.5, .84], [.28, 1], [-.28, 1], [-.5, .84]]], [T[1], [[-.24, .22], [.24, .22], [.24, .78], [-.24, .78]]],
        [B, [[.24, .22], [.5, .16], [.5, .84], [.24, .78]]], [0, [[-.5, .16], [-.24, .22], [-.24, .78], [-.5, .84]]]],
        [[[.5, .16], [.5, .84], [.28, 1]], [[-.28, 0], [.28, 0], [.5, .16]]], null);
      [[-.02, .022, T[1]], [.165, .017, B]].forEach(function (b) {
        const c = dataRound(uc + b[0] * k, VB - dp * .8, zs + b[1] * k, b[1] * k, 10), pg = pen.fill(c, b[2]);
        if (pg && !pen.shadow) pen.line(c, 1.4, .95, 0, 0, true);
      });
    };

    [-.62, .62].forEach(function (m) {
      const ub = uc + hw * m, z1 = zs - th, z0 = z1 - .16 * k, stay = [];
      for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; stay.push([ub, VB - dp * .86 * (1 - Math.cos(a)), z0 + (z1 - z0) * Math.sin(a) * .98, .6 + .7 * Math.sin(a * 2)]); }
      pen.fill([[ub, VB, z0], [ub, VB, z1], [ub, VB - dp * .86, z1]].concat(stay.slice().reverse()), T[0]);
      pen.line([[ub, VB, z0 - .02 * k], [ub, VB, z1]], 2.2, .85); pen.line(stay, 3.4, .95, .03, .03);
    });
    if (under) { pen.fill([W(uc - hw, zs - th), W(uc + hw, zs - th), W(uc + hw, zs - th, dp), W(uc - hw, zs - th, dp)], T[1]); gems(); }
    else pen.fill([W(uc - hw, zs), W(uc + hw, zs), W(uc + hw, zs, dp), W(uc - hw, zs, dp)], T[0]);
    const end = camU > uc + hw ? uc + hw : camU < uc - hw ? uc - hw : null;
    if (end !== null) { pen.fill([W(end, zs - th), W(end, zs), W(end, zs, dp), W(end, zs - th, dp)], end > uc ? T[1] : 0); pen.line([W(end, zs, dp), W(end, zs), W(end, zs - th), W(end, zs - th, dp)], 1.4, .75); }
    const front = pen.fill([W(uc - hw, zs - th, dp), W(uc - hw, zs, dp), W(uc + hw, zs, dp), W(uc + hw, zs - th, dp)], T[0]);
    pen.line([W(uc - hw, zs - th, dp), W(uc - hw, zs, dp), W(uc + hw, zs, dp), W(uc + hw, zs - th, dp)], 1.6, .85);
    pen.line([W(uc - hw, zs - th, dp, .7), W(uc, zs - th, dp, 1.15), W(uc + hw, zs - th, dp, .9)], 4.6, .95, .03, .02);
    if (!under) gems();
    if (front) front.forEach(function (q) { all.push(q); });
    return all.length ? all : null;
  }

  function dataRoomThings(pen, V) {
    const p = prefs.data, out = {}, rnd = function (q) { return [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]; };
    if (p.win === 'on') { const quad = dataDrawWindow(pen, V); if (quad) out.win = { box: dataBox(quad), quad: quad.map(rnd) }; }
    if (p.gear === 'on') {
      const rope = pen.shadow ? dataDrawRope(pen, V) : null, shelf = dataDrawShelf(pen, V), hook = dataDrawHook(pen, V);
      if (rope) out.rope = { box: dataBox(rope) };
      if (shelf) out.shelf = { box: dataBox(shelf) };
      if (hook) out.hook = rnd(hook);
    }
    return out;
  }

  function dataCity() {
    if (data.city) return data.city;
    const r = dataRoomRnd(2611), C = { stars: [], far: [], mid: [], near: [], clouds: [], moon: [1.35, 4.7, .82] };
    for (let i = 0; i < 260; i++) C.stars.push([-26 + r() * 52, .9 + r() * 12, .5 + r() * 1.1, .45 + r() * .55, r() < .07]);
    for (let b = -44; b < 44; ) {
      const w = .45 + r() * .9, top = .7 + r() * 1.7 + (r() < .16 ? .9 + r() * 1.6 : 0), lit = [], n = 2 + Math.floor(r() * 6);
      for (let j = 0; j < n; j++) lit.push([.15 + r() * .7, r() * .92, r() < .8]);
      C.far.push([b, w, top, lit, r() < .2 ? .25 + r() * .5 : -1]); b += w;
    }
    const grid = function (w, top, cw, chh, low, lit) { const wins = [], cols = Math.max(1, Math.floor((w - cw * .5) / cw)), rows = Math.max(1, Math.floor((top - low) / chh)); for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) wins.push([i, j, r() < lit ? (r() < .75 ? 1 : 2) : 0]); return { cols: cols, rows: rows, wins: wins }; };
    const towers = [[-5.3, 1.3, 4.5, 'step'], [-1.35, 1.05, 2.7, 'mast'], [1.75, 1.2, 3.3, ''], [6.2, 1.5, 5.2, 'mast'], [-9.6, 1.4, 3.6, 'step']];
    for (let b = -44; b < 44; ) {
      const tw = towers.filter(function (t) { return b >= t[0] - .9 && b < t[0] + t[1]; })[0];
      if (tw && b < tw[0]) { const w = tw[0] - b, top = -.2 + r() * 1.2; C.mid.push([b, w, top, grid(w, top, .27, .34, -3.6, .34), '', r()]); b = tw[0]; continue; }
      if (tw) { C.mid.push([tw[0], tw[1], tw[2], grid(tw[1], tw[2], .27, .34, -3.6, .42), tw[3], r()]); b = tw[0] + tw[1]; continue; }
      const tall = r() < .16, w = 1.1 + r() * 1.7, top = tall ? 2 + r() * 1.7 : -.25 + r() * 1.5;
      C.mid.push([b, w, top, grid(w, top, .27, .34, -3.6, .34), r() < .3 ? 'mast' : r() < .3 ? 'tank' : r() < .3 ? 'step' : '', r()]); b += w + (r() < .3 ? .12 : 0);
    }
    const near = function (b, w, top, roof) { C.near.push([b, w, top, grid(w, top, .5, .62, -4.6, .3), roof, r()]); };
    let b = -44;
    const row = function (to) { while (b < to) { const w = Math.min(2.2 + r() * 2.4, Math.max(1.4, to - b)), kinds = ['tank', 'bulk', 'mast', 'pipes', '', 'tank']; near(b, w, -1.85 + r() * .95, kinds[Math.floor(r() * kinds.length)]); b += w + (r() < .5 ? .1 + r() * .5 : 0); } };
    row(-10.6);
    near(-10.4, 3.5, 6.6, 'mast'); b = -6.7;
    near(-6.6, 2.5, -1.5, 'tank'); near(-3.95, 3.5, -1.2, 'sign'); near(-.3, 2.3, -1.75, 'bulk'); near(2.15, 3.1, -1.05, 'mast'); b = 5.4;
    row(44);
    [[-3.6, 2.5, 7.5, .34, 0], [2.2, 4.0, 6.6, .36, 1], [-1.2, 6.2, 8.5, .26, 0], [5.2, 7.6, 7, .32, 0], [-8.5, 5.4, 6.4, .3, 1], [-14, 3.4, 8, .34, 0], [11, 3, 7, .3, 0], [16, 6, 9, .34, 1], [-20, 6.5, 7, .3, 0]].forEach(function (c) { C.clouds.push(c); });
    return data.city = C;
  }
  function dataViewDraw(V) {
    const cv = data.view, R = DATA_ROOM, G = dataWinGeo(V.UL), VB = V.VB, k = G.k, T = DATA_TONE, C = dataCity(), Lt = DATA_LIGHT;
    const on = function (q) { return dataRoomScr(V, q); };
    const quad = [on([G.u0, VB, G.z0]), on([G.u0, VB, G.z1]), on([G.u1, VB, G.z1]), on([G.u1, VB, G.z0])];
    if (quad.some(function (q) { return !q; })) { if (cv.width) { cv.width = 0; cv.height = 0; } return null; }
    const B = dataBox(quad, 3), dpr = Math.min(2, window.devicePixelRatio || 1), bw = B[2] - B[0], bh = B[3] - B[1];
    if (bw < 4 || bh < 4 || bw > 4000 || bh > 4000) { if (cv.width) { cv.width = 0; cv.height = 0; } return null; }
    if (cv.width !== Math.round(bw * dpr) || cv.height !== Math.round(bh * dpr)) { cv.width = Math.round(bw * dpr); cv.height = Math.round(bh * dpr); }
    ['left', 'top', 'width', 'height'].forEach(function (n, i) { const v = [B[0], B[1], bw, bh][i] + 'px'; if (cv.style[n] !== v) cv.style[n] = v; });

    const lines = Math.max(0, Math.min(100, +prefs.data.lines || 0)) / 100, rel = Math.max(.4, lines);
    const x = cv.getContext('2d'), pen = dataPen(x, on, V.s, false, rel);
    const ink = function (a) { return 'rgba(' + R.ink + ', ' + a + ')'; }, line = function (a) { return 'rgba(' + R.ink + ', ' + a * rel + ')'; };
    const lamp = function (a) { return 'rgba(' + Lt.lamp + ', ' + a + ')'; }, halo = function (a) { return 'rgba(' + Lt.halo + ', ' + a + ')'; };
    x.setTransform(dpr, 0, 0, dpr, -B[0] * dpr, -B[1] * dpr);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    x.clearRect(B[0], B[1], bw, bh);
    x.save();
    pen.trace(quad); x.clip();
    x.fillStyle = R.body; x.fillRect(B[0], B[1], bw, bh);

    const F = V.f * V.s, X0 = V.hx + V.cx * V.s, Y0 = V.hy + V.Hy * V.s, rad = Math.PI / 180, D = F * Math.tan(rad);
    const sx = function (b) { return X0 + F * Math.tan(b * rad); }, sy = function (e) { return Y0 - F * Math.tan(e * rad); };
    const lo = Math.atan((B[0] - X0) / F) / rad - .3, hi = Math.atan((B[2] - X0) / F) / rad + .3, deep = Math.atan((Y0 - B[3]) / F) / rad - .3;
    const rect = function (c, b0, e0, b1, e1) { c.rect(sx(b0), sy(e1), sx(b1) - sx(b0), sy(e0) - sy(e1)); };
    const box = function (b0, e0, b1, e1) { rect(x, b0, e0, b1, e1); };
    const shape = function (pts) { x.beginPath(); pts.forEach(function (q, i) { if (i) x.lineTo(sx(q[0]), sy(q[1])); else x.moveTo(sx(q[0]), sy(q[1])); }); x.closePath(); };
    const stroke = function (pts, w, a, t0, t1, colour) { dataStroke(x, pts.map(function (q) { return q[2] === undefined ? [sx(q[0]), sy(q[1])] : [sx(q[0]), sy(q[1]), q[2]]; }), Math.max(.55, w * D / 40), colour || line(a), t0 || 0, t1 || 0); };

    const bl = data.viewBloom || (data.viewBloom = [document.createElement('canvas'), document.createElement('canvas'), document.createElement('canvas')]);
    const gw = Math.max(1, Math.ceil(cv.width / 8)) * 4, gh = Math.max(1, Math.ceil(cv.height / 8)) * 4;
    bl.forEach(function (c, i) { const w = gw >> i, h = gh >> i; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } });
    const glowOf = function (draw, tight, wide) {
      const c0 = bl[0].getContext('2d'), q = dpr / 2;
      c0.setTransform(1, 0, 0, 1, 0, 0); c0.clearRect(0, 0, gw, gh);
      c0.setTransform(q, 0, 0, q, -B[0] * q, -B[1] * q);
      draw(c0, halo);
      [1, 2].forEach(function (i) { const c = bl[i].getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, bl[i].width, bl[i].height); c.imageSmoothingEnabled = true; c.drawImage(bl[i - 1], 0, 0, bl[i].width, bl[i].height); });
      x.save();
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'lighter'; x.imageSmoothingEnabled = true;
      try { x.imageSmoothingQuality = 'high'; } catch (_) {}
      x.globalAlpha = tight; x.drawImage(bl[1], 0, 0, gw * 2, gh * 2);
      x.globalAlpha = wide; x.drawImage(bl[2], 0, 0, gw * 2, gh * 2);
      x.restore();
      draw(x, lamp);
    };
    const sky = x.createLinearGradient(0, sy(-.5), 0, sy(11));
    sky.addColorStop(0, ink(.36)); sky.addColorStop(.13, ink(.23)); sky.addColorStop(.3, ink(.11)); sky.addColorStop(.55, ink(.045)); sky.addColorStop(1, ink(.015));
    x.fillStyle = sky; x.fillRect(B[0], B[1], bw, bh);

    const M = C.moon, mx = sx(M[0]), my = sy(M[1]), mr = M[2] * D;
    x.save();
    x.globalCompositeOperation = 'lighter';
    const air = x.createRadialGradient(mx, my, mr * .7, mx, my, mr * 9);
    air.addColorStop(0, halo(.42)); air.addColorStop(.1, halo(.24)); air.addColorStop(.3, halo(.1)); air.addColorStop(.6, halo(.03)); air.addColorStop(1, halo(0));
    x.fillStyle = air; x.fillRect(B[0], B[1], bw, bh);
    x.restore();

    C.stars.forEach(function (st) {
      if (st[0] < lo || st[0] > hi) return;
      const px = sx(st[0]), py = sy(st[1]), rr = Math.max(.5, st[2] * D * .028), off = Math.hypot(px - mx, py - my) / mr;
      if (off < 2.1) return;
      const a = st[3] * Math.min(1, .3 + (off - 2.1) / 3.5);
      if (st[4]) {
        const hg = x.createRadialGradient(px, py, 0, px, py, rr * 8);
        hg.addColorStop(0, halo(.55 * a)); hg.addColorStop(.35, halo(.16 * a)); hg.addColorStop(1, halo(0));
        x.fillStyle = hg; x.beginPath(); x.arc(px, py, rr * 8, 0, Math.PI * 2); x.fill();
        x.fillStyle = lamp(Math.min(1, a + .3));
        x.beginPath(); x.moveTo(px, py - rr * 3.6); x.lineTo(px + rr * .55, py - rr * .55); x.lineTo(px + rr * 3.6, py); x.lineTo(px + rr * .55, py + rr * .55); x.lineTo(px, py + rr * 3.6); x.lineTo(px - rr * .55, py + rr * .55); x.lineTo(px - rr * 3.6, py); x.lineTo(px - rr * .55, py - rr * .55); x.closePath(); x.fill();
      } else { x.fillStyle = lamp(a); x.beginPath(); x.arc(px, py, rr, 0, Math.PI * 2); x.fill(); }
    });

    glowOf(function (c, colour) { c.fillStyle = colour(1); c.beginPath(); c.arc(mx, my, mr * 1.04, 0, Math.PI * 2); c.fill(); }, 1, 1);
    const face = x.createRadialGradient(mx - mr * .32, my - mr * .34, mr * .05, mx, my, mr);
    face.addColorStop(0, 'rgb(252, 248, 255)'); face.addColorStop(.62, 'rgb(' + Lt.lamp + ')'); face.addColorStop(1, 'rgb(203, 172, 250)');
    x.fillStyle = face; x.beginPath(); x.arc(mx, my, mr, 0, Math.PI * 2); x.fill();
    [[-.28, -.3, .3], [.02, -.52, .17], [.36, .02, .15], [-.5, .12, .1], [.12, -.16, .08]].forEach(function (c) { x.fillStyle = 'rgba(122, 70, 196, .26)'; x.beginPath(); x.arc(mx + c[0] * mr, my + c[1] * mr, c[2] * mr, 0, Math.PI * 2); x.fill(); });

    C.clouds.forEach(function (c) {
      if (c[0] + c[2] / 2 < lo || c[0] - c[2] / 2 > hi) return;
      const n = 18, up = [], dn = [], by = Math.max(0, 1 - Math.hypot(sx(c[0]) - mx, sy(c[1]) - my) / (mr * 7));
      for (let i = 0; i <= n; i++) { const t = i / n, bb = c[0] - c[2] / 2 + c[2] * t, m = Math.pow(Math.sin(t * Math.PI), .7); up.push([bb, c[1] + c[3] * m * (.55 + .2 * Math.sin(t * 9 + c[0]))]); dn.push([bb, c[1] - c[3] * m * (.45 + .25 * Math.sin(t * 13 + c[1]))]); }
      shape(up.concat(dn.reverse())); x.fillStyle = R.body; x.fill(); x.fillStyle = ink(c[4] ? T[1] : T[0]); x.fill();
      stroke(up.slice(3, n - 2).map(function (q, i, a) { return [q[0], q[1], Math.sin(i / (a.length - 1) * Math.PI)]; }), 2.2, .6, .1, .1, by > .3 ? lamp(.75 * by) : null);
    });
    let lit = 0;

    x.beginPath();
    C.far.forEach(function (f) { if (f[0] + f[1] < lo || f[0] > hi) return; box(f[0], deep, f[0] + f[1] + .02, f[2]); if (f[4] >= 0) box(f[0] + f[1] * f[4] - .03, f[2], f[0] + f[1] * f[4] + .03, f[2] + .55); });
    x.fillStyle = R.body; x.fill(); x.fillStyle = ink(.15); x.fill();
    glowOf(function (c, colour) {
      c.fillStyle = colour(.95); c.beginPath();
      C.far.forEach(function (f) { if (f[0] + f[1] < lo || f[0] > hi) return; f[3].forEach(function (l) { if (l[2]) rect(c, f[0] + f[1] * l[0], f[2] * l[1] - .05, f[0] + f[1] * l[0] + .055, f[2] * l[1] + .035); }); });
      c.fill();
    }, 1, 1);
    const haze = x.createLinearGradient(0, sy(1.4), 0, sy(-2.6));
    haze.addColorStop(0, ink(0)); haze.addColorStop(1, ink(.1));
    x.fillStyle = haze; x.fillRect(B[0], B[1], bw, bh);

    const wins = function (c, colour, f, cw, chh, ww, wh) {
      const g = f[3], m = (f[1] - g.cols * cw) / 2 + (cw - ww) / 2;
      [2, 1].forEach(function (kind) {
        c.fillStyle = kind === 1 ? colour(.96) : c === x ? ink(.42) : colour(.1);
        c.beginPath();
        g.wins.forEach(function (l) { if (l[2] !== kind) return; const e1 = f[2] - .2 - l[1] * chh; if (e1 - wh < deep) return; rect(c, f[0] + m + l[0] * cw, e1 - wh, f[0] + m + l[0] * cw + ww, e1); if (kind === 1 && c === x) lit++; });
        c.fill();
      });
    };

    const mids = C.mid.filter(function (f) { return !(f[0] + f[1] < lo || f[0] > hi); });
    mids.forEach(function (f) {
      x.beginPath(); box(f[0], deep, f[0] + f[1], f[2]);
      if (f[4] === 'step') box(f[0] + f[1] * .2, f[2], f[0] + f[1] * .8, f[2] + .32);
      if (f[4] === 'tank') { box(f[0] + f[1] * .55, f[2] + .12, f[0] + f[1] * .55 + .34, f[2] + .46); box(f[0] + f[1] * .55 + .05, f[2], f[0] + f[1] * .55 + .09, f[2] + .12); box(f[0] + f[1] * .55 + .25, f[2], f[0] + f[1] * .55 + .29, f[2] + .12); }
      x.fillStyle = R.body; x.fill(); x.fillStyle = ink(.08); x.fill();
      if (f[4] === 'mast') stroke([[f[0] + f[1] * (.3 + .4 * f[5]), f[2]], [f[0] + f[1] * (.3 + .4 * f[5]), f[2] + .9 + f[5] * .5]], 1.3, .55, 0, .5);
    });
    glowOf(function (c, colour) { mids.forEach(function (f) { wins(c, colour, f, .27, .34, .12, .18); }); }, .85, .8);

    const edges = [], nears = C.near.filter(function (f) { return !(f[0] + f[1] < lo || f[0] > hi); });
    const mastOf = function (f) { return [f[0] + f[1] * (.35 + .3 * f[5]), 1.5 + f[5]]; }, signOf = function (f) { return [f[0] + .75, f[0] + f[1] - .8, f[2] + .46, f[2] + 1.12]; };
    const word = C.word === 'OBEY' ? 'OBEY' : 'BUY';
    nears.forEach(function (f) {
      const a0 = f[0], a1 = f[0] + f[1], top = f[2], u = f[5];
      x.beginPath(); box(a0, deep, a1, top); box(a0 - .06, top - .14, a1 + .06, top);
      x.fillStyle = R.body; x.fill(); x.fillStyle = ink(.03); x.fill();
      if (f[4] === 'tank') {
        const c = a0 + f[1] * (.3 + .4 * u);
        shape([[c - .42, top + .32], [c - .42, top + .95], [c, top + 1.22], [c + .42, top + .95], [c + .42, top + .32]]); x.fillStyle = R.body; x.fill(); x.fillStyle = ink(T[0]); x.fill();
        shape([[c + .08, top + .32], [c + .08, top + .95], [c, top + 1.22], [c + .42, top + .95], [c + .42, top + .32]]); x.fillStyle = ink(.1); x.fill();
        [-.34, -.1, .14, .36].forEach(function (o) { stroke([[c + o, top + .32], [c + o * 1.12, top]], 1.5, .8); });
        stroke([[c - .34, top + .1], [c + .36, top + .22]], 1, .6); stroke([[c + .36, top + .1], [c - .34, top + .22]], 1, .6);
        stroke([[c - .42, top + .5], [c + .42, top + .5]], 1.1, .6); stroke([[c - .42, top + .74], [c + .42, top + .74]], 1.1, .6);
        edges.push([[c - .42, top + .32, .6], [c - .42, top + .95, 1.1], [c, top + 1.22, .9]], [[c, top + 1.22, .5], [c + .42, top + .95, .8]]);
      }
      if (f[4] === 'bulk') {
        const c = a0 + f[1] * (.2 + .4 * u);
        x.beginPath(); box(c, top, c + .95, top + .62); x.fillStyle = R.body; x.fill(); x.fillStyle = ink(.045); x.fill();
        edges.push([[c, top, .5], [c, top + .62, 1.1], [c + .95, top + .62, .7]]);
        stroke([[c + .95, top + .62], [c + .95, top]], 1.1, .6);
      }
      if (f[4] === 'pipes') [[.25, .5], [.4, .34], [.62, .6]].forEach(function (pp) { const c = a0 + f[1] * pp[0]; x.beginPath(); box(c, top, c + .13, top + pp[1]); box(c - .04, top + pp[1], c + .17, top + pp[1] + .07); x.fillStyle = R.body; x.fill(); x.fillStyle = ink(T[0]); x.fill(); edges.push([[c, top, .6], [c, top + pp[1], 1]]); });
      if (f[4] === 'mast') {
        const m = mastOf(f), c = m[0], h = m[1];
        stroke([[c, top, 1.2], [c, top + h, .5]], 2.4, .9);
        [.45, .68, .86].forEach(function (mm, i) { stroke([[c - .3 + i * .08, top + h * mm], [c + .3 - i * .08, top + h * mm]], 1.3, .8); });
        stroke([[c, top + h * .45], [c - .38, top]], 1, .55); stroke([[c, top + h * .45], [c + .38, top]], 1, .55);
      }
      if (f[4] === 'sign') {
        const sg = signOf(f), c0 = sg[0], c1 = sg[1], z0 = sg[2], z1 = sg[3];
        [c0 + .25, (c0 + c1) / 2, c1 - .25].forEach(function (c) { stroke([[c, top], [c, z0]], 1.5, .8); });
        stroke([[c0 + .25, top], [(c0 + c1) / 2, z0]], 1, .55); stroke([[c1 - .25, top], [(c0 + c1) / 2, z0]], 1, .55);
        x.beginPath(); box(c0 - .07, z0 - .07, c1 + .07, z1 + .07); x.fillStyle = R.body; x.fill(); x.fillStyle = ink(.5); x.fill();
        x.beginPath(); box(c0, z0, c1, z1); x.fillStyle = R.body; x.fill(); x.fillStyle = ink(.2); x.fill();
      }
      edges.push([[a0 - .06, top - .14, .5], [a0 - .06, top, 1], [a0 + f[1] * .5, top, 1.15], [a1 + .06, top, .45]]);
    });

    const letters = function (c, f, colour) {
      const sg = signOf(f), tall = sy(sg[2]) - sy(sg[3]);
      c.save();
      c.fillStyle = colour; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = Math.max(5, tall * .8).toFixed(1) + 'px Anton, Impact, "Arial Narrow Bold", sans-serif';
      c.fillText(word, (sx(sg[0]) + sx(sg[1])) / 2, (sy(sg[2]) + sy(sg[3])) / 2 + tall * .05, (sx(sg[1]) - sx(sg[0])) * .86);
      c.restore();
    };
    glowOf(function (c, colour) {
      nears.forEach(function (f) {
        wins(c, colour, f, .5, .62, .26, .36);
        if (f[4] === 'bulk') { const cc = f[0] + f[1] * (.2 + .4 * f[5]); c.fillStyle = colour(.96); c.beginPath(); rect(c, cc + .58, f[2], cc + .8, f[2] + .42); c.fill(); }
        if (f[4] === 'mast' && C.blink !== false) { const m = mastOf(f); c.fillStyle = colour(1); c.beginPath(); c.arc(sx(m[0]), sy(f[2] + m[1]), D * (c === x ? .07 : .13), 0, Math.PI * 2); c.fill(); }
        if (f[4] === 'sign') {
          const sg = signOf(f);
          if (word === 'OBEY') { c.fillStyle = c === x ? 'rgb(250, 246, 255)' : colour(1); c.beginPath(); rect(c, sg[0] - .07, sg[2] - .07, sg[1] + .07, sg[3] + .07); c.fill(); }
          else letters(c, f, colour(1));
        }
      });
    }, word === 'OBEY' ? 1 : .8, word === 'OBEY' ? 1 : .85);
    nears.forEach(function (f) {
      const g = f[3], m = (f[1] - g.cols * .5) / 2 + .12, top = f[2];
      x.fillStyle = R.body; x.beginPath();
      g.wins.forEach(function (l) { if (l[2] !== 1) return; const e1 = top - .2 - l[1] * .62; if (e1 - .36 < deep) return; box(f[0] + m + l[0] * .5 + .12, e1 - .36, f[0] + m + l[0] * .5 + .14, e1); box(f[0] + m + l[0] * .5, e1 - .2, f[0] + m + l[0] * .5 + .26, e1 - .18); });
      x.fill();
      if (f[4] === 'sign' && word === 'OBEY') letters(x, f, R.body);
    });
    edges.forEach(function (l) { stroke(l, 3.2, .95, .04, .1); });
    [[-6.9, -.9, -3.2, -.75, .5], [-.6, -.7, 2.5, .45, .7], [-22, -.8, -12, -.5, .6]].forEach(function (c) {
      if (Math.max(c[0], c[2]) < lo || Math.min(c[0], c[2]) > hi) return;
      const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([c[0] + (c[2] - c[0]) * t, c[1] + (c[3] - c[1]) * t - c[4] * Math.sin(t * Math.PI) * .5]); }
      stroke(pts, .9, .5);
    });

    const th = G.th, fw = G.fw, P = function (a, b, d, w) { return [a, VB + d, b, w]; };
    pen.fill([P(G.u0, G.z0, 0), P(G.u0, G.z1, 0), P(G.u0, G.z1, th), P(G.u0, G.z0, th)], T[1]);
    pen.fill([P(G.u1, G.z0, 0), P(G.u1, G.z1, 0), P(G.u1, G.z1, th), P(G.u1, G.z0, th)], T[0]);
    pen.fill([P(G.u0, G.z1, 0), P(G.u1, G.z1, 0), P(G.u1, G.z1, th), P(G.u0, G.z1, th)], T[1]);
    pen.fill([P(G.u0, G.z0, 0), P(G.u1, G.z0, 0), P(G.u1, G.z0, th), P(G.u0, G.z0, th)], T[0]);
    pen.line([P(G.u0, G.z0, th), P(G.u0, G.z1, th), P(G.u1, G.z1, th), P(G.u1, G.z0, th)], 1.5, .8, 0, 0, true);
    pen.line([P(G.u0, G.z0, th, .6), P((G.u0 + G.u1) / 2, G.z0, th, 1.1), P(G.u1, G.z0, th, .8)], 3.4, .95, .03, .03);
    const sash = function (d, za, zb, glints) {
      const o = pen.pts([P(G.u0, za, d), P(G.u0, zb, d), P(G.u1, zb, d), P(G.u1, za, d)]), i = pen.pts([P(G.u0 + fw, za + fw, d), P(G.u1 - fw, za + fw, d), P(G.u1 - fw, zb - fw, d), P(G.u0 + fw, zb - fw, d)]);
      if (!o || !i) return;
      pen.tone([P(G.u0 + fw, za + fw, d), P(G.u0 + fw, zb - fw, d), P(G.u1 - fw, zb - fw, d), P(G.u1 - fw, za + fw, d)], .035);
      glints.forEach(function (g) {
        const a = function (s, t) { return P(G.u0 + fw + (G.ww - 2 * fw) * s, za + fw + (zb - za - 2 * fw) * t, d); };
        pen.tone([a(g[0], g[1]), a(g[0] + g[2], g[1]), a(g[0] + g[2] + g[3], g[1] + g[4]), a(g[0] + g[3], g[1] + g[4])], g[5]);
      });
      x.beginPath();
      o.forEach(function (q, j) { if (j) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath();
      i.forEach(function (q, j) { if (j) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath();
      x.fillStyle = R.body; x.fill('evenodd'); x.fillStyle = pen.ink(T[0]); x.fill('evenodd');
      const bar = [P(G.uc - fw * .28, za + fw, d), P(G.uc - fw * .28, zb - fw, d), P(G.uc + fw * .28, zb - fw, d), P(G.uc + fw * .28, za + fw, d)];
      pen.fill(bar, T[0]); pen.line(bar, 1.2, .8, 0, 0, true);
      dataStroke(x, o, pen.wd(1.5), pen.ink(.8), 0, 0, true); dataStroke(x, i, pen.wd(1.7), pen.ink(.9), 0, 0, true);
      pen.line([P(G.u0, za, d, .6), P(G.uc, za, d, 1.15), P(G.u1, za, d, .8)], 4, .95, .03, .03);
    };
    sash(th * .66, G.z0 + G.wh / 2 - .02 * k, G.z1, [[.08, .2, .04, .14, .7, .08], [.15, .2, .015, .14, .7, .08], [.66, .1, .04, .12, .6, .06]]);
    sash(th * .4, G.z0 + G.lift, G.z0 + G.lift + G.wh / 2 + .02 * k, [[.1, .12, .045, .18, .76, .1], [.19, .12, .018, .18, .76, .1], [.72, .2, .03, .14, .62, .07]]);
    [.3, .7].forEach(function (m) { const a = G.u0 + G.ww * m; pen.fill([P(a - .022 * k, G.z0 + G.lift + fw * .3, th * .37), P(a - .022 * k, G.z0 + G.lift + fw * .62, th * .37), P(a + .022 * k, G.z0 + G.lift + fw * .62, th * .37), P(a + .022 * k, G.z0 + G.lift + fw * .3, th * .37)], .9); });
    x.restore();
    const rnd = function (q) { return [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]; }, sign = nears.filter(function (f) { return f[4] === 'sign'; }).map(function (f) { const sg = signOf(f); return rnd([(sx(sg[0]) + sx(sg[1])) / 2, (sy(sg[2]) + sy(sg[3])) / 2]); })[0] || null;
    const board = nears.filter(function (f) { return f[4] === 'sign'; }).map(function (f) { const sg = signOf(f); return [sx(sg[0] - .07), sy(sg[3] + .07), sx(sg[1] + .07), sy(sg[2] - .07)].map(function (v) { return Math.round(v * 10) / 10; }); })[0] || null;
    return { box: B, lit: lit, canvas: [cv.width, cv.height], horizon: Math.round(Y0 * 10) / 10, moon: rnd([mx, my]), moonR: Math.round(mr * 10) / 10, open: [rnd(on([G.uc, VB, G.z0])), rnd(on([G.uc, VB, G.z0 + G.lift]))], word: word, sign: sign, board: board, lines: Math.round(rel * 100) / 100 };
  }

  function dataViewTick() {
    data.viewT = 0;
    const V = data.roomAt && data.roomAt.view;
    if (!alive || !V || calm.matches || !dataOpen() || !(data.viewAt || data.glowAt || data.capeAt || data.curtainAt)) return;
    if (data.viewAt && prefs.data.win === 'on') {
      const C = dataCity(), wins = [];
      C.near.concat(C.mid).forEach(function (f) { if (Math.abs(f[0]) < 16) f[3].wins.forEach(function (l) { if (l[1] < 5) wins.push(l); }); });
      if (wins.length) { const l = wins[Math.floor(Math.random() * wins.length)]; l[2] = l[2] ? 0 : 1; }
      for (let i = 0; i < 3; i++) { const st = C.stars[Math.floor(Math.random() * C.stars.length)]; st[3] = .25 + Math.random() * .7; }
      C.blink = Math.random() < .7;
      if (!data.signT && Math.random() < DATA_SIGN_ODDS) dataSignSwap(); else { try { data.viewAt = dataViewDraw(V); } catch (_) {} }
    }
    if (data.glowAt && !data.glowAt.moon && data.glow.width && Math.random() < .7) {
      data.glow.style.opacity = (.8 + Math.random() * .13).toFixed(2);
      setTimeout(function () { if (data.glow) data.glow.style.opacity = ''; }, 240 + Math.random() * 760);
    }
    if ((data.capeAt || data.curtainAt) && Math.random() < .55) {
      const gust = .5 + Math.random() * .5, way = Math.random() < .8 ? -1 : 1;
      data.gusts++;
      (data.curtains || []).forEach(function (cv, i) {
        if (!cv.width) return;
        setTimeout(function () { if (!data.curtainAt) return; cv.style.transform = 'skewX(' + (way * gust * (i ? 3.6 : 5)).toFixed(2) + 'deg) scaleY(' + (1 - gust * .012).toFixed(4) + ')'; }, i ? 140 : 0);
        setTimeout(function () { cv.style.transform = ''; }, 1500 + (i ? 260 : 0));
      });
      if (data.capeAt) {
        setTimeout(function () { if (data.capeAt) data.cape.style.transform = 'rotate(' + (-way * gust * 1.5).toFixed(2) + 'deg) skewX(' + (way * gust * 3).toFixed(2) + 'deg)'; }, 420);
        setTimeout(function () { if (data.cape) data.cape.style.transform = ''; }, 2400);
      }
    }
    data.viewTicks++;
    data.viewT = setTimeout(dataViewTick, 2200 + Math.random() * 3200);
  }

  const DATA_SIGN_ODDS = .07;
  function dataSignSwap(hold) {
    if (data.signT) return false;
    const C = dataCity();
    const show = function (word) { C.word = word; const V = data.roomAt && data.roomAt.view; if (V && data.viewAt && prefs.data.win === 'on' && data.view.width) { try { data.viewAt = dataViewDraw(V); } catch (_) {} } };
    const steps = [[90, 'BUY'], [70, 'OBEY'], [hold > 0 ? hold : 1700 + Math.random() * 1400, 'BUY']];
    data.signs++;
    show('OBEY');
    (function next() { const st = steps.shift(); data.signT = setTimeout(function () { data.signT = 0; show(st[1]); if (steps.length) next(); }, st[0]); })();
    return true;
  }

  function dataOwnDraw(cv, V, draw, hang) {
    const probe = draw(dataProbe(V)), pin = dataRoomScr(V, hang);
    if (!probe || !pin) { if (cv.width) { cv.width = 0; cv.height = 0; } return null; }
    const B = dataBox(probe, 12), dpr = Math.min(2, window.devicePixelRatio || 1), bw = B[2] - B[0], bh = B[3] - B[1];
    if (bw < 4 || bh < 4 || bw > 4000 || bh > 4000) { if (cv.width) { cv.width = 0; cv.height = 0; } return null; }
    if (cv.width !== Math.round(bw * dpr) || cv.height !== Math.round(bh * dpr)) { cv.width = Math.round(bw * dpr); cv.height = Math.round(bh * dpr); }
    ['left', 'top', 'width', 'height'].forEach(function (n, i) { const v = [B[0], B[1], bw, bh][i] + 'px'; if (cv.style[n] !== v) cv.style[n] = v; });
    const origin = (pin[0] - B[0]).toFixed(1) + 'px ' + (pin[1] - B[1]).toFixed(1) + 'px';
    if (cv.style.transformOrigin !== origin) cv.style.transformOrigin = origin;
    const x = cv.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, -B[0] * dpr, -B[1] * dpr);
    x.clearRect(B[0], B[1], bw, bh);
    draw(dataPen(x, function (q) { return dataRoomScr(V, q); }, V.s, false));
    return { box: B, hook: [Math.round(pin[0] * 10) / 10, Math.round(pin[1] * 10) / 10], canvas: [cv.width, cv.height] };
  }
  function dataRopeDraw(V) { const t = dataThingAt('rope', V.UL); return dataOwnDraw(data.rope, V, function (pen) { return dataDrawRope(pen, V); }, [t[0], V.VB - .1 * t[2] / 100, t[1]]); }
  function dataCapeDraw(V) { const t = dataThingAt('cape', V.UL); return dataOwnDraw(data.cape, V, function (pen) { return dataDrawCape(pen, V); }, [t[0], V.VB - .08 * t[2] / 100, t[1]]); }
  function dataCurtainDraw(V, i) { const G = dataWinGeo(V.UL), side = i ? 1 : -1; return dataOwnDraw(data.curtains[i], V, function (pen) { return dataDrawCurtain(pen, V, side); }, [side < 0 ? (G.r0 + G.u0) / 2 + .05 * G.ww : (G.r1 + G.u1) / 2 - .05 * G.ww, V.VB - G.rd, G.rz]); }

  function dataCastTo(V, L, side, q) {
    let t;
    if (side === 'back') { const d = q[1] - L[1]; if (d < 1e-4) return null; t = (V.VB - L[1]) / d; }
    else if (side === 'left') { const d = q[0] - L[0]; if (d > -1e-4) return null; t = (-V.UL - L[0]) / d; }
    else { const d = q[2] - L[2]; if (d < 1e-4) return null; t = (DATA_ROOM.ceil - L[2]) / d; }
    if (t < 1 || t > 300) return null;
    return [L[0] + (q[0] - L[0]) * t, L[1] + (q[1] - L[1]) * t, L[2] + (q[2] - L[2]) * t];
  }
  function dataCastHits(V, L, side, q) {
    const w = dataCastTo(V, L, side, q), R = DATA_ROOM, m = .04;
    if (!w) return false;
    return side === 'back' ? w[0] >= -V.UL - m && w[2] <= R.ceil + m && w[2] >= R.floor - m : side === 'left' ? w[1] <= V.VB + m && w[1] > -9 && w[2] <= R.ceil + m && w[2] >= R.floor - m : w[0] >= -V.UL - m && w[1] <= V.VB + m;
  }
  function dataCastOn(V, L, side) { return function (q) { const w = dataCastTo(V, L, side, q); return w ? dataRoomScr(V, w) : null; }; }
  const DATA_MOON = { most: .56, soft: .78, round: .5, near: .42, up: .3, cols: 4, rows: 3 };
  function dataGlowDraw(V, tint) {
    const cv = data.glow, lv = data.lap || (data.lap = document.createElement('canvas')), mv = data.moon || (data.moon = document.createElement('canvas')), p = prefs.data, R = DATA_ROOM, Lt = DATA_LIGHT, MN = DATA_MOON, W = window.innerWidth, H = window.innerHeight, q = 1 / 2, FAR = 9;
    const w = Math.max(1, Math.round(W * q)), h = Math.max(1, Math.round(H * q));
    [cv, lv, mv].forEach(function (c) { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } });
    const x = lv.getContext('2d'), mx = mv.getContext('2d'), both = cv.getContext('2d');
    [x, mx, both].forEach(function (c) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      try { c.filter = 'none'; } catch (_) {}
      c.clearRect(0, 0, w, h);
      c.imageSmoothingEnabled = true;
      try { c.imageSmoothingQuality = 'high'; } catch (_) {}
    });
    const sides = [['back', dataRoomPoly(V, [[-V.UL, V.VB, R.floor], [-V.UL, V.VB, R.ceil], [FAR, V.VB, R.ceil], [FAR, V.VB, R.floor]])],
                   ['left', dataRoomPoly(V, [[-V.UL, V.VB, R.floor], [-V.UL, V.VB, R.ceil], [-V.UL, -FAR, R.ceil], [-V.UL, -FAR, R.floor]])],
                   ['ceil', dataRoomPoly(V, [[-V.UL, V.VB, R.ceil], [FAR, V.VB, R.ceil], [FAR, -FAR, R.ceil], [-V.UL, -FAR, R.ceil]])],
                   ['floor', dataRoomPoly(V, [[-V.UL, V.VB, R.floor], [FAR, V.VB, R.floor], [FAR, -FAR, R.floor], [-V.UL, -FAR, R.floor]])]];
    const trace = function (c, pts) { c.beginPath(); pts.forEach(function (g, i) { if (i) c.lineTo(g[0], g[1]); else c.moveTo(g[0], g[1]); }); c.closePath(); };

    const g = 6, lw = Math.ceil(W / g) + 1, lh = Math.ceil(H / g) + 1, N = lw * lh;
    const E = [new Float32Array(N), new Float32Array(N), new Float32Array(N)], EM = [new Float32Array(N), new Float32Array(N), new Float32Array(N), new Float32Array(N)];
    const L = [Lt.u, Lt.v, Lt.z], bedEnd = -Math.min(R.bed, V.UL), kA = V.cs / V.f, kB = V.sn / V.f;
    const lapOn = (+p.lap || 0) > 0, moonOn = p.win === 'on' && (+p.moon || 0) > 0, G = dataWinGeo(V.UL), S = [];
    if (moonOn) { const a0 = G.u0 + .08 * G.ww, a1 = G.u1 - .08 * G.ww; for (let i = 0; i < MN.cols; i++) for (let j = 0; j < MN.rows; j++) S.push(a0 + (a1 - a0) * (i + .5) / MN.cols, G.z0 + G.wh * (j + .5) / MN.rows); }
    let top = 0, topAt = 0, topM = 0, topMAt = 0, topMSide = 0;
    for (let j = 0; j < lh; j++) {
      const b = V.Hy - ((j + .5) * g - V.hy) / V.s, dz = b / V.f;
      for (let i = 0; i < lw; i++) {
        const a = ((i + .5) * g - V.hx) / V.s - V.cx, du = a * kA - V.sn, dv = a * kB + V.cs;
        const cs4 = [dv > 1e-6 ? (V.VB + V.z0 * V.cs) / dv : 1e9, du < -1e-6 ? (-V.UL - V.z0 * V.sn) / du : 1e9, dz > 1e-6 ? (R.ceil - V.hcam) / dz : 1e9, dz < -1e-6 ? (R.floor - V.hcam) / dz : 1e9];
        const first = Math.min(cs4[0], cs4[1], cs4[2], cs4[3]), at = j * lw + i, seen = (i + .5) * g < W && (j + .5) * g < H;
        for (let s = 0; s < 4; s++) {
          const c = cs4[s];
          if (c > 1e8 || c < R.near) continue;
          const pu = du * c + V.z0 * V.sn, pv = dv * c - V.z0 * V.cs, pz = V.hcam + dz * c;
          if (lapOn && s < 3) {
            const ex = L[0] - pu, ey = L[1] - pv, ez = L[2] - pz, d2 = ex * ex + ey * ey + ez * ez, facing = (s === 0 ? -ey : s === 1 ? ex : -ez) / Math.sqrt(d2);
            if (facing > 0) {
              const e = facing / d2;
              E[s][at] = e;
              if (c === first && e > top && seen) { top = e; topAt = at; }
            }
          }
          if (!moonOn) continue;
          if (s === 0) {
            const ou = pu < G.u0 ? G.u0 - pu : pu > G.u1 ? pu - G.u1 : 0, oz = pz < G.z0 ? G.z0 - pz : pz > G.z1 ? pz - G.z1 : 0;
            EM[0][at] = Math.exp(-Math.sqrt(ou * ou + oz * oz) / (MN.near * G.k));
            continue;
          }
          const back = V.VB - pv;
          if (back <= 0) continue;
          let e = 0;
          for (let n = 0; n < S.length; n += 2) {
            const wu = S[n] - pu, wz = S[n + 1] - pz, r2 = wu * wu + back * back + wz * wz, face = s === 1 ? wu : s === 2 ? -wz : wz;
            if (face > 0) e += back * face / (r2 * r2);
          }
          if (s === 2) e *= MN.up;
          EM[s][at] = e;
          if (s < 3 && c === first && e > topM && seen) { topM = e; topMAt = at; topMSide = s; }
        }
      }
    }
    const map = data.glowMap || (data.glowMap = document.createElement('canvas'));
    if (map.width !== lw || map.height !== lh) { map.width = lw; map.height = lh; }
    const cm = map.getContext('2d'), img = cm.createImageData(lw, lh), px = img.data;
    for (let i = 0; i < N; i++) px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = 255;
    const lay = function (c, e, most, soft, over) {
      for (let i = 0; i < N; i++) px[i * 4 + 3] = Math.round(255 * most * Math.pow(Math.min(1, e[i] / over), soft));
      cm.putImageData(img, 0, 0);
      c.drawImage(map, 0, 0, lw, lh, 0, 0, lw * g, lh * g);
    };
    const rnd = function (v) { return Math.round(v * 10) / 10; }, cell = function (X, Y) { return Math.max(0, Math.min(lh - 1, Math.floor(Y / g))) * lw + Math.max(0, Math.min(lw - 1, Math.floor(X / g))); };
    const where = function (at) { return [rnd((at % lw + .5) * g), rnd((Math.floor(at / lw) + .5) * g)]; };

    let moon = null;
    if (moonOn && topM > 0) {
      const most = Math.max(0, Math.min(100, +p.moon || 0)) / 100 * MN.most;
      sides.forEach(function (sd, s) {
        if (sd[1].length < 3) return;
        mx.save();
        mx.setTransform(q, 0, 0, q, 0, 0); trace(mx, sd[1]); mx.clip();
        if (s) lay(mx, EM[s], most, MN.soft, topM); else lay(mx, EM[0], most * MN.round, 1, 1);
        mx.restore();
      });
      const open = dataRoomPoly(V, [[G.u0, V.VB, G.z0], [G.u0, V.VB, G.z1], [G.u1, V.VB, G.z1], [G.u1, V.VB, G.z0]]);
      if (open.length > 2) { mx.setTransform(q, 0, 0, q, 0, 0); mx.globalCompositeOperation = 'destination-out'; trace(mx, open); mx.fill(); }
      mx.setTransform(1, 0, 0, 1, 0, 0);
      mx.globalCompositeOperation = 'source-in';
      mx.fillStyle = 'rgb(' + Lt.moon + ')'; mx.fillRect(0, 0, w, h);
      mx.globalCompositeOperation = 'source-over';
      const corner = dataRoomScr(V, [-V.UL, V.VB, G.z0 + G.wh / 2]), beside = dataRoomScr(V, [G.u0 - G.c - .16 * G.k, V.VB, G.z0 + G.wh * .3]), away = dataRoomScr(V, [G.u1 + 1.3 * G.k, V.VB, G.z0 + G.wh * .5]);
      moon = { tint: Lt.moon, brightest: where(topMAt), side: sides[topMSide][0],
               corner: corner ? { at: [rnd(corner[0]), rnd(corner[1])], left: rnd(EM[1][cell(corner[0] - 10, corner[1])] / topM * 100) } : null,
               beside: beside ? [rnd(beside[0]), rnd(beside[1])] : null, away: away ? [rnd(away[0]), rnd(away[1])] : null };
    }

    let lap = null;
    if (lapOn && top > 0) {
      const soft = 1.65 - Math.max(0, Math.min(100, p.spread === undefined ? 45 : +p.spread)) / 100 * 1.15, most = Math.max(0, Math.min(100, +p.lap || 0)) / 100 * .62;
      sides.forEach(function (sd, s) {
        if (s > 2 || sd[1].length < 3) return;
        x.save();
        x.setTransform(q, 0, 0, q, 0, 0); trace(x, sd[1]); x.clip();
        lay(x, E[s], most, soft, top);
        x.restore();
      });

      const dark = Math.max(0, Math.min(100, +p.shade || 0)) / 100, tmp = data.glowTmp || (data.glowTmp = document.createElement('canvas'));
      if (tmp.width !== w || tmp.height !== h) { tmp.width = w; tmp.height = h; }
      const y = tmp.getContext('2d');
      const cut = function (blur, much, draw) {
        y.setTransform(1, 0, 0, 1, 0, 0); y.clearRect(0, 0, w, h);
        sides.forEach(function (sd, s) {
          if (s > 2 || sd[1].length < 3) return;
          y.save();
          y.setTransform(q, 0, 0, q, 0, 0); trace(y, sd[1]); y.clip();
          y.fillStyle = '#000';
          try { draw(sd[0]); } catch (_) {}
          y.restore();
        });
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.globalCompositeOperation = 'destination-out'; x.globalAlpha = much;
        try { x.filter = 'blur(' + (blur * q).toFixed(2) + 'px)'; } catch (_) {}
        x.drawImage(tmp, 0, 0);
        try { x.filter = 'none'; } catch (_) {}
        x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      };

      const low = Math.max(R.floor, L[2] * (bedEnd + V.UL) / (bedEnd - L[0]));
      if (bedEnd < L[0]) cut(2.2 * V.s, 1, function (side) {
        const pg = side === 'back' ? dataRoomPoly(V, [[bedEnd, V.VB, 0], [FAR, V.VB, 0], [FAR, V.VB, R.floor], [-V.UL, V.VB, R.floor], [-V.UL, V.VB, low]]) : side === 'left' ? dataRoomPoly(V, [[-V.UL, V.VB, low], [-V.UL, -FAR, low], [-V.UL, -FAR, R.floor], [-V.UL, V.VB, R.floor]]) : [];
        if (pg.length > 2) { trace(y, pg); y.fill(); }
      });
      if (dark > 0) cut(1.1 * V.s, dark, function (side) {

        if (side === 'ceil' || (side === 'left' && !DATA_THING_NAMES.some(function (n) { if (p[n[2]] !== 'on') return false; const t = dataThingAt(n[0], V.UL); return dataCastHits(V, L, 'left', [t[0] - DATA_THING_ROOM[n[0]] * t[2] / 100, V.VB - .1, t[1]]) || dataCastHits(V, L, 'left', [t[0] - DATA_THING_ROOM[n[0]] * t[2] / 100, V.VB - .1, t[1] + .9 * t[2] / 100]); }))) return;
        const pen = dataPen(y, dataCastOn(V, L, side), V.s, true);
        dataRoomThings(pen, V);
        if (p.gear === 'on') dataDrawCape(pen, V);
        if (p.win === 'on') { dataDrawCurtain(pen, V, -1); dataDrawCurtain(pen, V, 1); }
      });
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalCompositeOperation = 'source-in';
      x.fillStyle = 'rgb(' + tint + ')'; x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'source-over';
      const corner = dataRoomScr(V, [-V.UL, V.VB, .9]), lit = function (X, Y) { const at = cell(X, Y); return [0, 1, 2].map(function (s) { return rnd(E[s][at] / top * 100); }); };
      lap = { brightest: where(topAt), corner: corner ? { at: [rnd(corner[0]), rnd(corner[1])], back: lit(corner[0] + 14, corner[1])[0], left: lit(corner[0] - 14, corner[1])[1] } : null };
    }
    if (!moon && !lap) return null;
    if (moon) both.drawImage(mv, 0, 0);
    if (lap) { both.globalCompositeOperation = 'lighter'; both.drawImage(lv, 0, 0); both.globalCompositeOperation = 'source-over'; }
    return { tint: tint, canvas: [w, h], brightest: lap ? lap.brightest : null, corner: lap ? lap.corner : null, laptop: !!lap, moon: moon };
  }

  function dataExtrasOff() {
    clearTimeout(data.viewT); data.viewT = 0;
    clearTimeout(data.signT); data.signT = 0;
    if (data.city) data.city.word = 'BUY';
    if (data.glow && data.glow.style.opacity) data.glow.style.opacity = '';
    [data.cape].concat(data.curtains || []).forEach(function (cv) { if (cv && cv.style.transform) cv.style.transform = ''; });
    [data.glow, data.lap, data.moon, data.view, data.cape, data.rope].concat(data.curtains || []).forEach(function (cv) { if (cv && cv.width) { cv.width = 0; cv.height = 0; } });
    data.glowKey = data.viewKey = data.capeKey = data.curtainKey = data.ropeKey = '';
    data.glowAt = data.viewAt = data.capeAt = data.curtainAt = data.ropeAt = null;
    if (root.dataset.pDataPlace) delete root.dataset.pDataPlace;
  }

  function dataExtrasSync(only) {
    const V = data.roomAt && data.roomAt.view, p = prefs.data;
    if (!V || !data.glow) { dataExtrasOff(); return; }
    const things = JSON.stringify([dataThing('win'), dataThing('cape')]);

    const tint = data.tab === 'purge' ? DATA_LIGHT.red : DATA_ROOM.ink, gk = p.light === 'on' ? [data.roomKey, p.moon, p.lap, p.shade, p.spread, tint].join('|') : '';
    if (gk !== data.glowKey && (!only || only === 'glow')) {
      data.glowKey = gk;
      if (gk) { try { data.glowAt = dataGlowDraw(V, tint); } catch (_) { data.glowAt = null; } }
      else { [data.glow, data.lap, data.moon].forEach(function (c) { if (c && c.width) { c.width = 0; c.height = 0; } }); data.glowAt = null; }
    }

    const vk = p.win === 'on' ? data.roomKey + '|' + things : '', wk = vk ? vk + '|' + p.lines : '';
    if (wk !== data.viewKey && (!only || only === 'view')) {
      data.viewKey = wk;
      if (wk) { try { data.viewAt = dataViewDraw(V); } catch (_) { data.viewAt = null; } }
      else { if (data.view.width) { data.view.width = 0; data.view.height = 0; } data.viewAt = null; }
    }

    if (vk !== data.curtainKey && (!only || only === 'cloth')) {
      data.curtainKey = vk;
      if (vk) { try { data.curtainAt = [dataCurtainDraw(V, 0), dataCurtainDraw(V, 1)]; if (!data.curtainAt[0] && !data.curtainAt[1]) data.curtainAt = null; } catch (_) { data.curtainAt = null; } }
      else { data.curtains.forEach(function (cv) { if (cv.width) { cv.width = 0; cv.height = 0; } }); data.curtainAt = null; }
    }

    const ck = p.gear === 'on' ? data.roomKey + '|' + things : '';
    if (ck !== data.capeKey && (!only || only === 'cloth')) {
      data.capeKey = ck;
      if (ck) { try { data.capeAt = dataCapeDraw(V); } catch (_) { data.capeAt = null; } }
      else { if (data.cape.width) { data.cape.width = 0; data.cape.height = 0; } data.capeAt = null; }
    }

    const rk = p.gear === 'on' ? data.roomKey + '|' + JSON.stringify(dataThing('rope')) : '';
    if (rk !== data.ropeKey && (!only || only === 'cloth')) {
      data.ropeKey = rk;
      if (rk) { try { data.ropeAt = dataRopeDraw(V); } catch (_) { data.ropeAt = null; } }
      else { if (data.rope.width) { data.rope.width = 0; data.rope.height = 0; } data.ropeAt = null; }
    }
    if (only) return;

    const lives = !!(data.viewAt || data.glowAt || data.capeAt || data.curtainAt) && !calm.matches;
    if (lives && !data.viewT) data.viewT = setTimeout(dataViewTick, 2200 + Math.random() * 3200);
    if (!lives && data.viewT) { clearTimeout(data.viewT); data.viewT = 0; }

    const place = p.place === 'on' ? 'on' : 'off';
    if (root.dataset.pDataPlace !== place) root.dataset.pDataPlace = place;
    if (place === 'on' && data.grips) {
      DATA_THING_NAMES.forEach(function (n) {
        const b = data.grips.querySelector('[data-thing="' + n[0] + '"]'), t = dataThingAt(n[0], V.UL);
        const at = dataRoomScr(V, [t[0], V.VB, t[1]]), hide = p[n[2]] !== 'on' || !at;
        if (b.hidden !== hide) b.hidden = hide;
        if (at) { const l = at[0].toFixed(1) + 'px', tp = at[1].toFixed(1) + 'px'; if (b.style.left !== l) b.style.left = l; if (b.style.top !== tp) b.style.top = tp; }
      });
    }
  }

  function dataExtrasStaged() {
    if (data.staging) return;
    data.staging = true;
    const parts = ['glow', 'view', 'cloth'];
    (function next() {
      requestAnimationFrame(function () {
        if (!alive || !data.roomAt) { data.staging = false; return; }
        dataExtrasSync(parts.shift());
        if (parts.length) next(); else { data.staging = false; dataExtrasSync(); }
      });
    })();
  }

  function dataGripsBuild() {
    const g = data.grips;
    g.innerHTML = DATA_THING_NAMES.map(function (n) { return '<button type="button" data-thing="' + n[0] + '" title="Drag to move it along the wall; the wheel makes it larger or smaller"><i></i>' + n[1] + '</button>'; }).join('');
    let drag = null, queued = false;
    const put = function (k, t) {
      prefs.data.things = Object.assign({}, prefs.data.things || {});
      prefs.data.things[k] = t.map(function (v) { return Math.round(v * 1000) / 1000; });
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; dataRoomSync(); });
    };
    g.addEventListener('pointerdown', function (e) {
      const b = e.target.closest('button[data-thing]'), V = data.roomAt && data.roomAt.view;
      if (!b || e.button !== 0 || !V) return;
      const r = b.getBoundingClientRect();
      drag = { k: b.dataset.thing, b: b, dx: e.clientX - parseFloat(b.style.left), dy: e.clientY - parseFloat(b.style.top), moved: false };
      if (!isFinite(drag.dx) || !isFinite(drag.dy)) { drag.dx = e.clientX - r.left; drag.dy = e.clientY - r.top; }
      try { b.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();
    });
    g.addEventListener('pointermove', function (e) {
      const V = data.roomAt && data.roomAt.view;
      if (!drag || !V) return;
      const R = DATA_ROOM, t = dataThing(drag.k), X = e.clientX - drag.dx, Y = e.clientY - drag.dy;
      const at = dataRoomOnWall(V, X, Y);
      if (at) { drag.moved = true; put(drag.k, [Math.max(-V.UL + .1, Math.min(4, at[0])), Math.max(R.floor + .05, Math.min(R.ceil - .05, at[1])), t[2]]); }
    });
    const drop = function () { if (drag && drag.moved) { save(); dataSaved(); } drag = null; };
    g.addEventListener('pointerup', drop);
    g.addEventListener('pointercancel', drop);
    g.addEventListener('wheel', function (e) {
      const b = e.target.closest('button[data-thing]');
      if (!b) return;
      e.preventDefault();
      const t = dataThing(b.dataset.thing);
      put(b.dataset.thing, [t[0], t[1], Math.max(40, Math.min(250, t[2] + (e.deltaY < 0 ? 5 : -5)))]);
      save(); dataSaved();
    }, { passive: false });
  }

  function dataRoomSync(free) {
    const cv = data.room, p = prefs.data;
    if (!cv) return;
    if (!dataOpen()) { if (free && cv.width) { cv.width = 0; cv.height = 0; data.roomKey = ''; data.roomAt = null; data.bedBox = null; dataExtrasOff(); } return; }
    const her = dataPanel.querySelector(':scope > .p-pose'), src = poseSrc.laptop;
    if (!(dataWanted() && p.room === 'on' && her && src && dataPanel.dataset.pPose === 'laptop' && her.width === src.w && her.offsetWidth > 0)) {
      if (cv.width) { cv.width = 0; cv.height = 0; }
      data.roomKey = ''; data.roomAt = null; data.bedBox = null;
      dataExtrasOff();
      return;
    }
    const bed = data.bed, his = dataBedHis(), chain = [data.glow, cv, data.view, data.props, bed];

    let inOrder = true, next = her;
    for (let i = chain.length - 1; i >= 0; i--) { if (next.previousElementSibling !== chain[i]) inOrder = false; next = chain[i]; }
    if (!inOrder) chain.forEach(function (el) { dataPanel.insertBefore(el, her); });
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = window.innerWidth, H = window.innerHeight;

    const cs = getComputedStyle(her), hw = parseFloat(cs.width), hh = parseFloat(cs.height), right = parseFloat(cs.right), foot = parseFloat(cs.bottom);
    const exact = hw > 0 && hh > 0 && isFinite(right) && isFinite(foot), hx = exact ? dataPanel.clientWidth - right - hw : her.offsetLeft, hy = exact ? dataPanel.clientHeight - foot - hh : her.offsetTop, s = (exact ? hw : her.offsetWidth) / src.w;
    const key = [W, H, dpr, hx, hy, s, src.at, p.turn, p.eye, p.depth, p.wallL, p.wallB, p.bedEdge, p.pillow, his ? data.bedAt.cutAt : 'drawn', p.win, p.gear, JSON.stringify(p.things || 0)].join('|');
    if (key === data.roomKey && cv.width) { dataExtrasSync(); return; }
    data.roomKey = key;

    if (his) {
      const B = data.bedAt, box = [hx + B.x * s, hy + B.y * s, B.w / B.scale * s, B.h / B.scale * s];
      ['left', 'top', 'width', 'height'].forEach(function (k, i) { bed.style[k] = Math.round(box[i] * 100) / 100 + 'px'; });
      data.bedBox = box.map(function (v) { return Math.round(v * 100) / 100; });
    } else data.bedBox = null;
    const first = !data.roomAt;
    try { data.roomAt = dataRoomDraw(cv, hx, hy, s, W, H, dpr, his); data.roomDraws++; } catch (_) { data.roomAt = null; }
    if (first && data.roomAt) dataExtrasStaged(); else dataExtrasSync();
  }

  function dataBedHis() { return prefs.data.room === 'on' && prefs.data.bed === 'his' && !!data.bedAt && !!poseSrc['laptop-bed']; }
  function dataBedRead() {
    const src = poseSrc['laptop-bed'];
    if (!src || !src.url || data.bedAsked === src.at) return;
    data.bedAsked = src.at;
    try {
      poseNotes('laptop-bed', src).then(function (j) {
        if (!alive) return;
        const ok = j && j.at && j.size && j.scale > 0 && isFinite(+j.at[0]) && isFinite(+j.at[1]);
        data.bedAt = ok ? { x: +j.at[0], y: +j.at[1], scale: +j.scale, w: src.w, h: src.h, cutAt: j.cutAt || '', bed: j.bed || [], how: j.found && j.found.how || '' } : null;
        dataQueue();
      }).catch(function () { data.bedAt = null; });
    } catch (_) { data.bedAt = null; }
  }

  function dataPainting() {
    const said = data.knobs && data.knobs.querySelector('.p-data-said'), src = poseSrc.laptop;
    if (!said || !labHere() || !src || !src.url || !/pose-laptop\.png/.test(src.url)) return;
    try {
      fetch(src.url.replace(/pose-laptop\.png.*$/, 'pose-laptop.json'), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j || !alive) return;
        const at = new Date(j.cutAt), two = function (v) { return (v < 10 ? '0' : '') + v; }, fresh = +at > src.at, names = function (l) { return l && l.length ? '"' + l.join('", "') + '"' : 'none'; };
        data.painting = j;
        data.said = 'YOUR PAINTING: brought in at ' + (isNaN(at) ? '?' : two(at.getHours()) + ':' + two(at.getMinutes()) + ':' + two(at.getSeconds())) + (fresh ? ' (reload this page to see it)' : '') +
          '. Her picture is your layers ' + names(j.hers) + '. ' + eyesSaid(j) + ' Other hidden layers are not opened.';
        said.textContent = data.said + (data.saidBed || '');
      }).catch(function () {});
      const bed = poseSrc['laptop-bed'];
      if (bed && bed.url) fetch(bed.url.replace(/\.png.*$/, '.json'), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j || !alive) return;
        const at = new Date(j.cutAt), two = function (v) { return (v < 10 ? '0' : '') + v; }, fresh = +at > bed.at;
        data.saidBed = ' YOUR BED: brought in at ' + (isNaN(at) ? '?' : two(at.getHours()) + ':' + two(at.getMinutes()) + ':' + two(at.getSeconds())) + (fresh ? ' (reload this page to see it)' : '') +
          '. It is your layer' + ((j.bed || []).length === 1 ? '' : 's') + ' "' + (j.bed || []).join('", "') + '"; she was ' + (j.found && j.found.how || 'placed') + ', which is how it knows where to lie under her.';
        said.textContent = (data.said || '') + data.saidBed;
      }).catch(function () {});
    } catch (_) {}
  }

  function dataSaved() {
    if (!labHere() || testBrowser) return;
    clearTimeout(data.saveT);
    data.saveT = setTimeout(function () {
      try {
        fetch(new URL('/__persona/lab?name=data', location.href), { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ steps: [], what: '',
                                 tab: data.tab, savedAt: new Date().toISOString(), window: [window.innerWidth, window.innerHeight], scale: window.devicePixelRatio, drawnBy: chip(), speedKnob: prefs.speed, paintingCutAt: data.painting ? data.painting.cutAt : null, knobs: prefs.data }) }).catch(function () {});
      } catch (_) {}
    }, 700);
  }
  if (dataPanel) {
    let wasOpen = dataOpen();
    const o = new MutationObserver(function () {
      const now = dataOpen();
      if (now === wasOpen) return;
      wasOpen = now;
      if (now) {
        data.tab = 'export';
        dataSync();
        shadeIn(dataPanel);
        dataTop();
        dataPainting();
      } else { shadeOut(dataPanel); clearTimeout(data.blinkT); data.due = false; later(function () { if (alive && !dataOpen()) dataRoomSync(true); }, 3000); }
    });
    o.observe(dataPanel, { attributes: true, attributeFilter: ['class'] });
    observers.push(o);
    window.addEventListener('resize', dataQueue);
    if (calm.addEventListener) calm.addEventListener('change', dataQueue);
    document.addEventListener('keydown', dataKey, true);
    dataPanel.addEventListener('click', dataBare, true);
    dataSync();
  }

  const SCHED_DEFAULTS = { stage: 'on', way: 'shadow', orange: 'theme', es: 100, ex: 0, ey: 0, lx: 4, col: 36, blink: 'on', scene: 'on', wall: 'on', tower: 'yours', city: 'on', secs: 'on', kx: 31, ky: 38, ks: 48, kb: 7, kw: 0, kt: 23, ke: 196, kd: 40, kh: 88, kp: 140, knobsOpen: true, wind: 100, glow: 150 };
  prefs.sched = Object.assign({}, SCHED_DEFAULTS, prefs.sched || {});
  const SCHED_SLIDERS = [['es', 'ELI SIZE', 40, 200, 1, 'How tall Eli and her wall are, in hundredths of the window\'s height', ' vh'],
                         ['ex', 'ACROSS', -100, 60, .5, 'How far the right edge of her picture is pushed out past the window\'s right edge, in hundredths of its width (under 0 she is drawn in from the edge, and far enough under it she is at the window\'s left)', ' vw'],
                         ['ey', 'DOWN', -40, 100, .5, 'How far the foot of her picture, where the wall is cut off, is under the window\'s bottom edge, in hundredths of its height (under 0 she is lifted off it, and the cut shows)', ' vh'],
                         ['lx', 'LIST', 0, 76, .5, 'Where the column of rows starts, in hundredths of the window\'s width from its left edge (it stops where the column would leave the window at the right)', ' vw'],
                         ['col', 'COLUMN', 24, 70, 1, 'How wide the column of rows is, in hundredths of the window\'s width', ' vw'],
                         ['wind', 'WIND', 0, WIND_MAX, 5, 'How hard the breeze blows her cape and her hair (0: none). What blows was traced on your painting', ' %'],
                         ['glow', 'EYE GLOW', 0, 300, 5, 'How bright the light in her open eyes is (0: none). How it swells and fades is CONFIG\'s GLOW REST, GLOW FADE and GLOW HOLD', ' %']];
  const sched = { scene: null, under: null, wall: null, wallAt: undefined, wallAsked: 0, wallBox: null, paint: null, paintAt: undefined, paintAsked: 0, paintBox: null, camHeld: null, zoom: null, tower: null, clock: null, face: null, hands: null, hub: null, sceneKey: '', faceS: '', clockAt: null, towerAt: null, shown: null, ang: {}, punch: 1, clockT: 0, freeT: 0, ticks: 0, now: 0, sweepTill: 0, pace: '', onTime: null, knobs: null, head: null, form: undefined, eyes: null, blinkT: 0, due: false, shut: false, held: '', blinks: 0, staged: undefined, queued: false, syncs: 0, saveT: 0, painting: null };
  function schedWanted() { return alive && !!schedPanel && prefs.sched.stage === 'on' && window.innerWidth >= 900; }
  function schedOpen() { return !!schedPanel && schedPanel.classList.contains('open'); }
  const SCHED_EYES = { st: sched, pose: 'perch', may: function () { return prefs.sched.blink === 'on' && schedOpen() && schedWanted(); }, open: schedOpen };

  const SCHED_CLOCK_SLIDERS = [['kx', 'CLOCK ACROSS', 0, 100, .5, 'Where the middle of the clock is, in hundredths of the window\'s width from its left edge', ' vw'],
                               ['ky', 'CLOCK DOWN', -20, 100, .5, 'Where the middle of the clock is, in hundredths of the window\'s height from its top edge', ' vh'],
                               ['ks', 'CLOCK SIZE', 15, 140, 1, 'How large the clock is from top to foot, in hundredths of the window\'s height (the tower is as much larger)', ' vh'],
                               ['kb', 'TOWER BACK', 0, 30, .5, 'How far behind her wall the tower\'s face is, in metres. Near, and it is a wall at her back with stones as large as her own; far, and it is a great tower with small stones (the clock keeps its place and size on the page either way)', ' m'],
                               ['kw', 'STONEWORK', 0, 100, 5, 'How much of the tower\'s stonework is drawn: its courses, the joints of its stones and the streaks under its ledges. At 0 the tower stands in the dark, as the unlit sides of things do in your painting: its edges, its two ledges and the clock are all there is of it, and no drawn stone of this file\'s is beside your own', ' %'],
                               ['kt', 'TURN', 0, 60, 1, 'How far the tower\'s face is turned from square on, in degrees: more, and its right end is further off, its lines fall more steeply to the right and the clock leans more. It starts at 23, where the face stands as your wall does and its courses run to the point your wall\'s run to (with STONEWORK at 0 there are no courses to disagree with your wall, and this is how far the clock leans)', '\u00b0'],
                               ['ke', 'EYE LEVEL', 100, 320, 1, 'How far under the top of her picture the eye\'s level is, in hundredths of her picture\'s height (100 is its foot). Lower, and she and the tower are seen from further under. It starts where the lines of your wall put it', ''],
                               ['kd', 'DEPTH', 0, 100, 1, 'How strongly things shrink with distance: 0 is a long lens from far off (flat), 100 a wide one from close by (steep)', ''],
                               ['kh', 'CITY HORIZON', 50, 200, 1, 'Where the city\'s horizon is, in hundredths of the window\'s height from its top. By the lines of your wall the eye is far under the window, and a horizon can only be seen at the eye\'s level: in view, the city\'s horizon and the tower\'s lines do not agree; far enough under the window, they do and there is only sky', ' vh'],
                               ['kp', 'PUNCH', 100, 250, 5, 'How large the clock is while a schedule is open, in hundredths of its own size (100: it stays as it is). Eli and her wall are pushed forward with the tower, as one picture', ' %']];
  const SCHED_INK = '253, 94, 3', SCHED_LAMP = '255, 224, 190', SCHED_HALO = '255, 140, 44', SCHED_BODY = '#0a0a0a';
  const SCHED_NUM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

  const SCHED_FACE = { ext: 1.3, band: .79, lip: 1.3, round: 1.47, tower: 1.46, course: .33, stone: .64, sweep: 950 };

  const SCHED_HER = { w: 999, h: 1528, cx: 500, seat: 905, ppm: 870 };
  function schedCam(her) {

    const held = sched.camHeld, p = held ? Object.assign({}, prefs.sched, { kd: held.kd, kt: held.kt, ke: held.ke, kb: held.kb }) : prefs.sched;
    const W = window.innerWidth, H = window.innerHeight, P = SCHED_HER, lim = function (v, a, b) { return Math.max(a, Math.min(b, +v || 0)); };
    if (!her || !(her[2] > 0)) return null;
    const s = her[2] / P.w, hx = her[0], hy = her[1], f = 6000 * Math.pow(.2, lim(p.kd, 0, 100) / 100), an = lim(p.kt, 0, 70) * Math.PI / 180, ca = Math.cos(an), sa = Math.sin(an);
    const Hy = lim(p.ke, 60, 400) / 100 * P.h, z0 = f / P.ppm, back = lim(p.kb, 0, 40);

    const O = [0, (Hy - P.seat) / P.ppm, z0], w = [ca, 0, sa], n = [sa, 0, -ca];
    const put = function (X, Y, Z) { return Z < .12 ? null : [hx + (P.cx + f * X / Z) * s, hy + (Hy - f * Y / Z) * s]; };
    const Q = [O[0] - back * n[0], O[1], O[2] - back * n[2]];
    const px = held ? hx + held.x * s : lim(p.kx, -50, 150) / 100 * W, py = held ? hy + held.y * s : lim(p.ky, -50, 150) / 100 * H, D = Math.max(24, held ? held.d * s : lim(p.ks, 5, 200) / 100 * H);
    const dx = ((px - hx) / s - P.cx) / f, dy = (Hy - (py - hy) / s) / f, dn = dx * n[0] + n[2], t = Math.abs(dn) < 1e-6 ? 0 : (Q[0] * n[0] + Q[2] * n[2]) / dn;
    if (!(t > .4)) return null;
    const C = [dx * t, dy * t, t], R = D * C[2] / (2 * f * s);
    const K = { W: W, H: H, D: D, R: R, F: f * s, back: back, eye: hy + Hy * s, camA: -(C[0] * w[0] + C[2] * w[2]) / R, seat: put(O[0], O[1], O[2]), meet: [Math.round(P.cx + f * ca / Math.max(1e-6, sa)), Math.round(Hy)] };
    K.at = function (a, b, d) { d = d || 0; return put(C[0] + (a * w[0] - d * n[0]) * R, C[1] + b * R, C[2] + (a * w[2] - d * n[2]) * R); };

    K.span = function (a, d) {
      const Z = C[2] + (a * w[2] - (d || 0) * n[2]) * R, up = function (Y) { return ((Hy - (Y - hy) / s) * Z / f - C[1]) / R; };
      return Z < .12 ? [0, 0] : [up(H + 40), up(-40)];
    };
    return K;
  }

  function schedCityDraw(x, K) {
    const C = dataCity(), W = K.W, H = K.H, p = prefs.sched, T = DATA_TONE, yh = Math.max(-200, Math.min(4000, (+p.kh || 0) / 100 * H)), F = K.F, rad = Math.PI / 180, D = F * Math.tan(rad), X0 = W / 2;
    const ink = function (a) { return 'rgba(' + SCHED_INK + ', ' + a + ')'; }, lamp = function (a) { return 'rgba(' + SCHED_LAMP + ', ' + a + ')'; };
    const sx = function (b) { return X0 + F * Math.tan(b * rad); }, sy = function (e) { return yh - F * Math.tan(e * rad); };
    const lo = Math.atan((0 - X0) / F) / rad - .5, hi = Math.atan((W - X0) / F) / rad + .5, deep = Math.min(-.5, Math.atan((yh - H) / F) / rad - .5);
    const rect = function (b0, e0, b1, e1) { x.rect(sx(b0), sy(e1), sx(b1) - sx(b0), sy(e0) - sy(e1)); };
    const seen = function (f) { return !(f[0] + f[1] < lo || f[0] > hi); }, glow = Math.max(2, D * .16);
    const sky = x.createLinearGradient(0, sy(-.5), 0, sy(14));
    sky.addColorStop(0, ink(.3)); sky.addColorStop(.16, ink(.17)); sky.addColorStop(.42, ink(.07)); sky.addColorStop(1, ink(0));
    x.fillStyle = sky; x.fillRect(0, 0, W, Math.min(H, sy(-.5)));
    const r = dataRoomRnd(4107);
    for (let i = 0; i < 150; i++) {
      const b = lo + r() * (hi - lo), e = 1.5 + r() * 46, a = (.2 + r() * .7) * Math.min(1, e / 9), rr = .5 + r() * 1.1;
      x.fillStyle = lamp(a); x.beginPath(); x.arc(sx(b), sy(e), rr, 0, Math.PI * 2); x.fill();
    }
    const lights = function (draw, much) { x.save(); x.shadowColor = 'rgba(' + SCHED_HALO + ', .95)'; x.shadowBlur = glow * much; x.fillStyle = lamp(.92); x.beginPath(); draw(); x.fill(); x.restore(); };

    x.beginPath();
    C.far.forEach(function (f) { if (!seen(f)) return; rect(f[0], deep, f[0] + f[1] + .02, f[2]); if (f[4] >= 0) rect(f[0] + f[1] * f[4] - .03, f[2], f[0] + f[1] * f[4] + .03, f[2] + .55); });
    x.fillStyle = SCHED_BODY; x.fill(); x.fillStyle = ink(.17); x.fill();
    lights(function () { C.far.forEach(function (f) { if (!seen(f)) return; f[3].forEach(function (l) { if (l[2]) rect(f[0] + f[1] * l[0], f[2] * l[1] - .05, f[0] + f[1] * l[0] + .055, f[2] * l[1] + .035); }); }); }, .8);
    const haze = x.createLinearGradient(0, sy(1.6), 0, sy(-2.6));
    haze.addColorStop(0, ink(0)); haze.addColorStop(1, ink(.12));
    x.fillStyle = haze; x.fillRect(0, sy(1.6), W, sy(-2.6) - sy(1.6));

    const grid = function (f, cw, chh, ww, wh, kind) {
      const g = f[3], m = (f[1] - g.cols * cw) / 2 + (cw - ww) / 2;
      g.wins.forEach(function (l) { if (l[2] !== kind) return; const e1 = f[2] - .2 - l[1] * chh; if (e1 - wh < deep) return; rect(f[0] + m + l[0] * cw, e1 - wh, f[0] + m + l[0] * cw + ww, e1); });
    };
    const mids = C.mid.filter(seen), nears = C.near.filter(seen);
    mids.forEach(function (f) {
      x.beginPath(); rect(f[0], deep, f[0] + f[1], f[2]);
      if (f[4] === 'step') rect(f[0] + f[1] * .2, f[2], f[0] + f[1] * .8, f[2] + .32);
      if (f[4] === 'tank') { rect(f[0] + f[1] * .55, f[2] + .12, f[0] + f[1] * .55 + .34, f[2] + .46); rect(f[0] + f[1] * .55 + .05, f[2], f[0] + f[1] * .55 + .09, f[2] + .12); rect(f[0] + f[1] * .55 + .25, f[2], f[0] + f[1] * .55 + .29, f[2] + .12); }
      x.fillStyle = SCHED_BODY; x.fill(); x.fillStyle = ink(.085); x.fill();
      if (f[4] === 'mast') { const c = f[0] + f[1] * (.3 + .4 * f[5]); dataStroke(x, [[sx(c), sy(f[2])], [sx(c), sy(f[2] + .9 + f[5] * .5)]], Math.max(.6, D * .035), ink(.6), 0, .5); }
    });
    x.fillStyle = ink(.4); x.beginPath(); mids.forEach(function (f) { grid(f, .27, .34, .12, .18, 2); }); x.fill();
    lights(function () { mids.forEach(function (f) { grid(f, .27, .34, .12, .18, 1); }); }, 1);

    nears.forEach(function (f) {
      const a0 = f[0], a1 = f[0] + f[1], top = f[2];
      x.beginPath(); rect(a0, deep, a1, top); rect(a0 - .06, top - .14, a1 + .06, top);
      x.fillStyle = SCHED_BODY; x.fill(); x.fillStyle = ink(.035); x.fill();
      dataStroke(x, [[sx(a0 - .06), sy(top - .14), .5], [sx(a0 - .06), sy(top), 1], [sx((a0 + a1) / 2), sy(top), 1.15], [sx(a1 + .06), sy(top), .45]], Math.max(.8, D * .08), ink(.95), .04, .1);
    });
    lights(function () { nears.forEach(function (f) { grid(f, .5, .62, .26, .36, 1); }); }, 1.3);
    return { horizon: Math.round(yh * 10) / 10, eye: Math.round(K.eye * 10) / 10 };
  }

  function schedTowerDraw(K) {
    const cv = sched.tower, p = prefs.sched, W = K.W, H = K.H, dpr = Math.min(2, window.devicePixelRatio || 1), F = SCHED_FACE, w = F.tower, T = DATA_TONE;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const x = cv.getContext('2d'), r = dataRoomRnd(2207), sw = Math.max(.6, Math.min(1.6, K.D / 560));
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, H);
    const ink = function (a) { return 'rgba(' + SCHED_INK + ', ' + a + ')'; };
    const pts = function (list) { const o = []; for (let i = 0; i < list.length; i++) { const q = list[i], g = K.at(q[0], q[1], q[2] || 0); if (!g) return null; o.push(q[3] === undefined ? g : [g[0], g[1], q[3]]); } return o; };
    const line = function (list, wd, a, t0, t1, closed) { const pg = pts(list); if (pg) dataStroke(x, pg, Math.max(.6, wd * sw), ink(a), t0 || 0, t1 || 0, closed); };
    const stw = Math.max(0, Math.min(1, (+(sched.camHeld ? sched.camHeld.kw : p.kw) || 0) / 100));
    const lay = function (list, wd, a, t0, t1) { if (stw > .001) line(list, wd, a * stw, t0, t1); };
    const fill = function (list, tone) { const pg = pts(list); if (!pg) return; x.beginPath(); pg.forEach(function (q, i) { if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath(); x.fillStyle = SCHED_BODY; x.fill(); if (tone) { x.fillStyle = ink(tone); x.fill(); } };
    const ring = function (rad, n, d, wt) { const o = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.push([rad * Math.sin(a), rad * Math.cos(a), d || 0, wt ? wt(a) : 1]); } return o; };
    let city = null;
    if (p.city === 'on') { try { city = schedCityDraw(x, K); } catch (_) {} }
    const side = K.camA < -w ? -1 : K.camA > w ? 1 : 0, dep = w * 2, spans = [K.span(-w, 0), K.span(w, 0), K.span(side * w, dep)];
    const lo = Math.min(spans[0][0], spans[1][0], spans[2][0]), hi = Math.max(spans[0][1], spans[1][1], spans[2][1]);

    const most = 90, course = Math.max(.27 / K.R, (hi - lo) / most), stone = course * 2.3, levels = [];
    for (let b = Math.ceil(lo / course) * course; b <= hi; b += course) levels.push(b);
    const fine = Math.max(.35, Math.min(1, course * K.D / 2 / 16));

    if (side) {
      fill([[side * w, lo, 0], [side * w, hi, 0], [side * w, hi, dep], [side * w, lo, dep]], T[0] * .5);
      levels.forEach(function (b) { lay([[side * w, b, 0], [side * w, b, dep]], 1, .3 * fine + .1); });
      line([[side * w, lo, dep], [side * w, hi, dep]], 1.6, .7);
    }

    fill([[-w, lo, 0], [-w, hi, 0], [w, hi, 0], [w, lo, 0]], 0);
    const R2 = F.round + .03, bands = [[-1.95, -1.78], [1.78, 1.95]], inBand = function (b) { return bands.some(function (l) { return b > l[0] - .01 && b < l[1] + .01; }); };
    levels.forEach(function (b, k) {
      if (!inBand(b)) {
        const cut = Math.abs(b) < R2 ? Math.sqrt(R2 * R2 - b * b) : 0;
        (cut ? [[-w, -cut], [cut, w]] : [[-w, w]]).forEach(function (run) { lay([[run[0], b, 0], [run[1], b, 0]], 1.15, .5 * fine + .12); });
      }
      const mid = b + course / 2;
      if (inBand(mid)) return;
      for (let a = -w + ((k % 2) ? stone / 2 : stone); a < w - stone * .2; a += stone) {
        if (a * a + mid * mid < R2 * R2) continue;
        lay([[a, b, 0], [a, b + course, 0]], 1, .42 * fine + .1);
      }
    });

    bands.forEach(function (l) {
      const o = .12, e = w + .06;
      fill([[-e, l[0], -o], [e, l[0], -o], [e, l[0], 0], [-e, l[0], 0]], T[0] * .9);
      fill([[-e, l[0], -o], [-e, l[1], -o], [e, l[1], -o], [e, l[0], -o]], 0);
      if (side) fill([[side * e, l[0], -o], [side * e, l[1], -o], [side * e, l[1], dep], [side * e, l[0], dep]], T[0] * .45);
      line([[-e, l[1], -o, .8], [-e * .3, l[1], -o, 1.2], [e, l[1], -o, .9]], 4.4, .97, .01, .02);
      line([[-e, l[0], -o], [e, l[0], -o]], 1.6, .85);
      line([[-e, l[0], 0], [e, l[0], 0]], 1.1, .5);
      [-1, 1].forEach(function (sd) { line([[sd * e, l[0], -o], [sd * e, l[1], -o]], 1.6, .85); });
      for (let a = -e + stone * .7; a < e - .1; a += stone * 1.5) lay([[a, l[0], -o], [a, l[1], -o]], 1, .5);
      if (side) { line([[side * e, l[1], -o], [side * e, l[1], dep]], 2, .8); line([[side * e, l[0], -o], [side * e, l[0], dep]], 1.2, .6); }
    });

    const lit = function (a) { return .6 + .7 * Math.pow(Math.max(0, Math.cos(a + .9)), 1.5); };
    fill(ring(F.round, 96, -.05), T[0] * .45);
    for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * Math.PI * 2; line([[F.lip * Math.sin(a), F.lip * Math.cos(a), -.05], [F.round * Math.sin(a), F.round * Math.cos(a), -.05]], 1.2, .6); }
    line(ring(F.round, 120, -.05, lit), 3, .95, 0, 0, true);
    fill(ring(F.lip, 96, -.05), T[1] * .7);
    fill(ring(F.lip, 96, .1).map(function (q) { return [q[0] + .05, q[1] - .06, q[2]]; }), 0);
    line(ring(F.lip, 120, -.05, function (a) { return .55 + .7 * Math.pow(Math.max(0, Math.cos(a + .9 + Math.PI)), 1.5); }), 2.2, .92, 0, 0, true);

    [-1, 1].forEach(function (e) { const heavy = side === e; line([[e * w, lo, 0, 1], [e * w, (lo + hi) / 2, 0, heavy ? 1.3 : 1], [e * w, hi, 0, 1]], heavy ? 4.2 : 2, heavy ? .97 : .8); });

    const streak = function (a, b, len, wd) { lay([[a, b, -.001, 1.2], [a, b - len * .5, -.001, .8], [a, b - len, -.001, .15]], wd, .95, 0, .5); };
    bands.forEach(function (l) { for (let i = 0; i < 5; i++) streak(-w + .15 + r() * (w * 2 - .3), l[0], .05 + r() * .15, 2 + r() * 2.5); });
    for (let i = 0; i < 4; i++) { const a = (.62 + r() * .76) * Math.PI; streak(F.round * Math.sin(a), F.round * Math.cos(a), .05 + r() * .13, 2 + r() * 2.5); }

    const fall = function (b) { const g0 = K.at(-.5, b, 0), g1 = K.at(.5, b, 0); return g0 && g1 ? Math.round((g1[1] - g0[1]) / (g1[0] - g0[0]) * 1000) / 1000 : null; };
    const up0 = K.at(-w, lo, 0), up1 = K.at(-w, hi, 0);
    return { canvas: [cv.width, cv.height], side: side, courses: levels.length, stonework: stw, radius: Math.round(K.R * 100) / 100, fall: fall(0), upright: up0 && up1 ? Math.round((up1[0] - up0[0]) * 100) / 100 : null, eye: Math.round(K.eye * 10) / 10, meet: K.meet, city: city };
  }

  function schedFaceDraw(cv, S) {
    const F = SCHED_FACE, u = S / 2 / F.ext, c = S / 2, x = cv.getContext('2d'), ink = function (a) { return 'rgba(' + SCHED_INK + ', ' + a + ')'; };
    if (cv.width !== S || cv.height !== S) { cv.width = S; cv.height = S; }
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, S, S);
    const at = function (rad, a) { return [c + rad * u * Math.sin(a), c - rad * u * Math.cos(a)]; }, circle = function (rad) { x.beginPath(); x.arc(c, c, rad * u, 0, Math.PI * 2); };
    x.fillStyle = ink(1);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, tip = i % 3 ? 1.15 : 1.27, hw = i % 3 ? .05 : .062;
      x.beginPath(); [at(.99, a - hw), at(tip, a), at(.99, a + hw)].forEach(function (q, j) { if (j) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath(); x.fill();
      const b = a + Math.PI / 12;
      x.beginPath(); [at(.99, b - .022), at(1.055, b), at(.99, b + .022)].forEach(function (q, j) { if (j) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath(); x.fill();
    }
    circle(1); x.fill();
    circle(F.band); x.fillStyle = SCHED_BODY; x.fill();
    x.strokeStyle = SCHED_BODY; x.lineWidth = Math.max(1, .012 * u);
    circle(.972); x.stroke(); circle(F.band + .026); x.stroke();
    x.fillStyle = SCHED_BODY; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '700 ' + (.158 * u).toFixed(1) + 'px "Times New Roman", Times, Georgia, serif';
    SCHED_NUM.forEach(function (name, i) {
      const a = i / 12 * Math.PI * 2, q = at((1 + F.band) / 2, a);
      x.save(); x.translate(q[0], q[1]); x.rotate(a); x.scale(name.length > 3 ? .8 : .92, 1); x.fillText(name, 0, .008 * u); x.restore();
    });
    x.strokeStyle = ink(.95); x.lineWidth = Math.max(1, .011 * u);
    circle(F.band - .03); x.stroke();
    x.strokeStyle = ink(.5); x.lineWidth = Math.max(.8, .006 * u);
    circle(F.band - .1); x.stroke();
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2, five = i % 5 === 0, q0 = at(F.band - .1, a), q1 = at(F.band - (five ? .03 : .065), a);
      x.strokeStyle = ink(five ? .95 : .6); x.lineWidth = Math.max(.8, (five ? .014 : .007) * u);
      x.beginPath(); x.moveTo(q0[0], q0[1]); x.lineTo(q1[0], q1[1]); x.stroke();
    }
  }

  const SCHED_HANDS = { h: [.5, .1, .062], m: [.76, .13, .04], s: [.84, .22, .03] };
  function schedHandDraw(cv, k, S, cssS) {
    const F = SCHED_FACE, u = S / 2 / F.ext, hd = SCHED_HANDS[k], fore = hd[0] * u, aft = hd[1] * u, hw = hd[2] * u, w = Math.ceil(hw * 2 + 4), h = Math.ceil(fore + aft + 4), q = cssS / S;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const st = cv.style, cx = w / 2, cy = fore + 2;
    [['width', w * q], ['height', h * q], ['left', cssS / 2 - cx * q], ['top', cssS / 2 - cy * q]].forEach(function (n) { const v = n[1].toFixed(2) + 'px'; if (st[n[0]] !== v) st[n[0]] = v; });
    const origin = (cx * q).toFixed(2) + 'px ' + (cy * q).toFixed(2) + 'px';
    if (st.transformOrigin !== origin) st.transformOrigin = origin;
    const x = cv.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
    const shape = function (pts) { x.beginPath(); pts.forEach(function (g, i) { if (i) x.lineTo(cx + g[0], cy - g[1]); else x.moveTo(cx + g[0], cy - g[1]); }); x.closePath(); };
    if (k === 's') {
      x.fillStyle = 'rgb(' + SCHED_LAMP + ')';
      shape([[-hw * .12, -aft * .55], [-hw * .1, fore], [0, fore + 1], [hw * .1, fore], [hw * .12, -aft * .55]]); x.fill();
      shape([[-hw * .5, -aft * .45], [-hw * .5, -aft], [hw * .5, -aft], [hw * .5, -aft * .45]]); x.fill();
      return;
    }

    shape([[-hw * .38, -aft], [-hw * .5, 0], [-hw, fore * .26], [-hw * .55, fore * .62], [0, fore], [hw * .55, fore * .62], [hw, fore * .26], [hw * .5, 0], [hw * .38, -aft]]);
    x.fillStyle = SCHED_BODY; x.fill();
    x.fillStyle = 'rgb(' + SCHED_INK + ')'; x.fill();
    x.fillStyle = 'rgba(' + SCHED_LAMP + ', .5)';
    shape([[-hw * .5, 0], [-hw, fore * .26], [-hw * .55, fore * .62], [0, fore], [0, fore * .2]]); x.fill();
    x.strokeStyle = SCHED_BODY; x.lineWidth = Math.max(1, hw * .16); x.lineJoin = 'round';
    shape([[-hw * .38, -aft], [-hw * .5, 0], [-hw, fore * .26], [-hw * .55, fore * .62], [0, fore], [hw * .55, fore * .62], [hw, fore * .26], [hw * .5, 0], [hw * .38, -aft]]); x.stroke();
  }

  function schedClockTime() {
    const el = document.getElementById('sched-time'), m = schedPanel.dataset.pSchedForm && el ? /^(\d{1,2}):(\d{2})/.exec(el.value || '') : null;
    if (m) return { h: +m[1] % 24, m: +m[2] % 60, s: 0, set: true };
    const d = sched.now ? new Date(sched.now) : new Date();
    return { h: d.getHours(), m: d.getMinutes(), s: d.getSeconds(), set: false };
  }

  function schedClockSet() {
    const c = sched.clock;
    if (!c || !sched.clockAt) return;
    const t = schedClockTime(), still = calm.matches, secs = prefs.sched.secs === 'on' && !still;
    const want = { h: ((t.h % 12) + t.m / 60 + (t.set ? 0 : t.s / 3600)) * 30, m: (t.m + (t.set || !secs ? 0 : t.s / 60)) * 6, s: t.set ? 0 : t.s * 6 };
    const was = sched.shown, mode = t.set ? 'set' : 'live', changed = !!was && (was.mode !== mode || (t.set && (was.h !== t.h || was.m !== t.m)));
    const now = Date.now();
    if (changed && !still) sched.sweepTill = now + SCHED_FACE.sweep;
    const move = !was || still ? 'none' : now < (sched.sweepTill || 0) ? 'sweep' : 'tick';
    if (c.dataset.move !== move) c.dataset.move = move;
    if ((c.dataset.set || '') !== (t.set ? '1' : '')) { if (t.set) c.dataset.set = '1'; else delete c.dataset.set; }
    const sv = secs ? 'on' : 'off';
    if (c.dataset.secs !== sv) c.dataset.secs = sv;
    ['h', 'm', 's'].forEach(function (k) {
      const cur = sched.ang[k], to = cur === undefined ? want[k] : want[k] + 360 * Math.round((cur - want[k]) / 360), v = 'rotate(' + to.toFixed(2) + 'deg)';
      sched.ang[k] = to;
      if (sched.hands[k].style.transform !== v) sched.hands[k].style.transform = v;
    });
    sched.shown = { mode: mode, h: t.h, m: t.m, s: t.s, move: move };
  }

  function schedClockRun() {
    clearTimeout(sched.clockT); sched.clockT = 0;
    if (!alive || !sched.clockAt || !schedOpen()) return;
    const secs = prefs.sched.secs === 'on' && !calm.matches, now = Date.now(), wait = secs ? 1000 - now % 1000 + 5 : 60000 - now % 60000 + 40;
    sched.clockT = setTimeout(function () { sched.ticks++; schedClockSet(); schedClockRun(); }, wait);
  }

  function schedPunchHer(tr, at) {
    if (!schedPanel) return;
    const st = schedPanel.style, o = tr && at ? (-at[0]) + 'px ' + (-at[1]) + 'px' : '';
    if (!o) { if (st.getPropertyValue('--p-sc-punch')) { st.removeProperty('--p-sc-punch'); st.removeProperty('--p-sc-punch-o'); st.removeProperty('--p-sc-punch-ol'); glowAgain(schedPanel); } return; }

    const E = LIVE_EDGE.perch, k = at[2] / (poseSrc.perch ? poseSrc.perch.w : 999), ol = (E.l * k - at[0]) + 'px ' + (E.t * k - at[1]) + 'px';
    const was = st.getPropertyValue('--p-sc-punch-o');
    if (st.getPropertyValue('--p-sc-punch') !== tr) st.setProperty('--p-sc-punch', tr);
    if (was !== o) st.setProperty('--p-sc-punch-o', o);
    if (st.getPropertyValue('--p-sc-punch-ol') !== ol) st.setProperty('--p-sc-punch-ol', ol);
    if (was !== o) glowAgain(schedPanel);
  }
  function schedWallOn() { return prefs.sched.wall === 'on' && !!sched.wallAt && !!poseSrc['perch-wall']; }
  function schedWallRead() {
    const src = poseSrc['perch-wall'];
    if (!src || !src.url || sched.wallAsked === src.at) return;
    sched.wallAsked = src.at;
    try {
      poseNotes('perch-wall', src).then(function (j) {
        if (!alive) return;
        const ok = j && j.at && j.size && j.scale > 0 && isFinite(+j.at[0]) && isFinite(+j.at[1]);
        sched.wallAt = ok ? { x: +j.at[0], y: +j.at[1], scale: +j.scale, w: src.w, h: src.h, cutAt: j.cutAt || '', painting: j.painting || '', layers: j.wall || [], how: j.found && j.found.how || '' } : null;
        schedQueue();
      }).catch(function () { sched.wallAt = null; });
    } catch (_) { sched.wallAt = null; }
  }

  function schedTowerOn() { return prefs.sched.tower !== 'standin' && !!sched.paintAt && !!poseSrc['perch-tower']; }
  function schedTowerRead() {
    const src = poseSrc['perch-tower'];
    if (!src || !src.url || sched.paintAsked === src.at) return;
    sched.paintAsked = src.at;
    try {
      poseNotes('perch-tower', src).then(function (j) {
        if (!alive) return;
        const c = j && j.cam, num = function (v) { return isFinite(+v); };
        const ok = j && j.at && j.scale > 0 && num(j.at[0]) && num(j.at[1]) && c && num(c.x) && num(c.y) && c.d > 0 && num(c.kb) && num(c.kt) && num(c.ke) && num(c.kd);
        sched.paintAt = ok ? { x: +j.at[0], y: +j.at[1], scale: +j.scale, w: src.w, h: src.h, cutAt: j.cutAt || '', painting: j.painting || '', changed: +j.changed || 0, fill: j.fill || null,
                               cam: { x: +c.x, y: +c.y, d: +c.d, kb: +c.kb, kt: +c.kt, ke: +c.ke, kd: +c.kd, kw: +c.kw || 0 } } : null;
        schedQueue();
        if (sched.knobs && schedOpen()) schedPainting();
      }).catch(function () { sched.paintAt = null; });
    } catch (_) { sched.paintAt = null; }
  }
  function schedSceneBuild() {
    if (sched.scene || !schedPanel) return;
    const make = function (tag, cls) { const el = document.createElement(tag); el.className = cls; if (tag === 'canvas') { el.width = 0; el.height = 0; } return el; };
    sched.scene = make('div', 'p-sched-scene');
    sched.scene.setAttribute('aria-hidden', 'true');
    sched.zoom = make('div', 'p-sched-zoom');
    sched.tower = make('canvas', 'p-sched-tower');
    sched.clock = make('div', 'p-sched-clock');
    sched.face = make('canvas', 'p-sched-face');
    sched.clock.appendChild(sched.face);
    sched.hands = {};
    ['h', 'm', 's'].forEach(function (k) { const cv = make('canvas', 'p-sched-hand'); cv.dataset.hand = k; sched.hands[k] = cv; sched.clock.appendChild(cv); });
    sched.hub = make('i', 'p-sched-hub');
    sched.clock.appendChild(sched.hub);
    sched.paint = make('i', 'p-sched-paint');
    sched.zoom.appendChild(sched.tower); sched.zoom.appendChild(sched.paint); sched.zoom.appendChild(sched.clock);
    sched.scene.appendChild(sched.zoom);
    sched.under = make('i', 'p-sched-under');
    sched.zoom.appendChild(sched.under);
    sched.wall = make('i', 'p-sched-wall');
    sched.zoom.appendChild(sched.wall);
    schedPanel.prepend(sched.scene);
    const time = document.getElementById('sched-time');
    if (time) { sched.onTime = function () { if (sched.clockAt) schedClockSet(); }; time.addEventListener('input', sched.onTime); time.addEventListener('change', sched.onTime); }
  }
  function schedSceneOff() {
    clearTimeout(sched.clockT); sched.clockT = 0;
    if (!sched.scene) return;
    [sched.tower, sched.face, sched.hands.h, sched.hands.m, sched.hands.s].forEach(function (cv) { if (cv.width) { cv.width = 0; cv.height = 0; } });
    sched.sceneKey = ''; sched.clockAt = null; sched.towerAt = null; sched.shown = null; sched.ang = {}; sched.punch = 1;
    if (sched.zoom.style.transform) sched.zoom.style.transform = '';
    schedPunchHer('');
  }

  function schedSceneSync() {
    const p = prefs.sched, on = schedWanted() && p.scene === 'on' && schedPanel.dataset.pPose === 'perch', says = on ? 'on' : 'off';
    if (root.dataset.pSchedScene !== says) root.dataset.pSchedScene = says;
    const wallOn = on && schedWallOn(), wallSays = wallOn ? 'on' : 'off';
    if (root.dataset.pSchedWall !== wallSays) root.dataset.pSchedWall = wallSays;
    if (!wallOn) sched.wallBox = null;
    const paintOn = on && schedTowerOn(), paintSays = paintOn ? 'on' : 'off';
    if (root.dataset.pSchedTower !== paintSays) root.dataset.pSchedTower = paintSays;
    if (!paintOn) sched.paintBox = null;
    sched.camHeld = paintOn ? sched.paintAt.cam : null;
    if (on) schedSceneBuild();
    if (!sched.scene) return;
    if (!on) { schedSceneOff(); return; }
    if (!schedOpen()) return;
    const her = schedPanel.querySelector(':scope > .p-pose');
    if (her && sched.scene.nextElementSibling !== her) schedPanel.insertBefore(sched.scene, her);
    const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1), F = SCHED_FACE;
    const box = her && her.offsetWidth ? [her.offsetLeft, her.offsetTop, her.offsetWidth, her.offsetHeight] : null;
    if (!box) return;
    ['left', 'top', 'width', 'height'].forEach(function (n, i) { const v = box[i] + 'px'; if (sched.under.style[n] !== v) sched.under.style[n] = v; });
    const cs = getComputedStyle(her), fx = parseFloat(cs.left), fy = parseFloat(cs.top), fw = parseFloat(cs.width);
    const hb = isFinite(fx) && isFinite(fy) && fw > 0 ? [fx, fy, fw] : box;
    if (wallOn) {
      const ws = hb[2] / SCHED_HER.w, B = sched.wallAt;
      const wb = [hb[0] + B.x * ws, hb[1] + B.y * ws, B.w / B.scale * ws, B.h / B.scale * ws].map(function (v) { return Math.round(v * 100) / 100; });
      ['left', 'top', 'width', 'height'].forEach(function (n, i) { const v = wb[i] + 'px'; if (sched.wall.style[n] !== v) sched.wall.style[n] = v; });
      sched.wallBox = wb;
    }
    if (paintOn) {
      const ts = box[2] / SCHED_HER.w, B = sched.paintAt;
      const tb = [box[0] + B.x * ts, box[1] + B.y * ts, B.w / B.scale * ts, B.h / B.scale * ts].map(function (v) { return Math.round(v * 100) / 100; });
      ['left', 'top', 'width', 'height'].forEach(function (n, i) { const v = tb[i] + 'px'; if (sched.paint.style[n] !== v) sched.paint.style[n] = v; });
      sched.paintBox = tb;
    }
    const key = [W, H, dpr, p.kx, p.ky, p.ks, p.kb, p.kw, p.kt, p.ke, p.kd, p.kh, p.kp, p.city, box.join(','), paintOn ? 'his ' + sched.paintAt.cutAt : 'drawn'].join('|');
    if (key !== sched.sceneKey || !sched.tower.width) {
      sched.sceneKey = key;
      try {
        const K = schedCam(box), far = Math.max(1, Math.min(2.5, (+p.kp || 100) / 100));
        if (!K) throw new Error('the tower is not before the eye');
        sched.towerAt = schedTowerDraw(K);

        const cssS = Math.max(40, Math.round(K.D * F.ext)), S = Math.min(2600, Math.round(cssS * dpr * Math.min(far, 2))), e = F.ext;
        const g = [K.at(-e, e, -.02), K.at(e, e, -.02), K.at(e, -e, -.02), K.at(-e, -e, -.02)];
        if (g.some(function (q) { return !q; })) throw new Error('the clock is behind the eye');
        const dx1 = g[1][0] - g[2][0], dx2 = g[3][0] - g[2][0], sx = g[0][0] - g[1][0] + g[2][0] - g[3][0], dy1 = g[1][1] - g[2][1], dy2 = g[3][1] - g[2][1], sy = g[0][1] - g[1][1] + g[2][1] - g[3][1], den = dx1 * dy2 - dx2 * dy1;
        const gg = (sx * dy2 - dx2 * sy) / den, hh = (dx1 * sy - sx * dy1) / den;
        const m = [g[1][0] - g[0][0] + gg * g[1][0], g[1][1] - g[0][1] + gg * g[1][1], gg, g[3][0] - g[0][0] + hh * g[3][0], g[3][1] - g[0][1] + hh * g[3][1], hh].map(function (v) { return v / cssS; });
        const st = sched.clock.style, size = cssS + 'px', mat = 'matrix3d(' + [m[0], m[1], 0, m[2], m[3], m[4], 0, m[5], 0, 0, 1, 0, g[0][0], g[0][1], 0, 1].map(function (v) { return +v.toPrecision(9); }).join(', ') + ')';
        if (st.width !== size) { st.width = size; st.height = size; }
        if (st.transform !== mat) st.transform = mat;
        if (sched.faceS !== S + '|' + cssS || !sched.face.width) {
          sched.faceS = S + '|' + cssS;
          schedFaceDraw(sched.face, S);
          ['h', 'm', 's'].forEach(function (k) { schedHandDraw(sched.hands[k], k, S, cssS); });
        }
        const mid = K.at(0, 0, -.02), rnd = function (q) { return [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]; };
        sched.clockAt = { middle: rnd(mid), quad: g.map(rnd), size: cssS, canvas: [sched.face.width, sched.face.height], across: Math.round(K.D) };
      } catch (_) { sched.clockAt = null; sched.towerAt = null; }
    }
    if (!sched.clockAt) { schedPunchHer(sched.zoom.style.transform, hb); return; }

    const k = schedPanel.dataset.pSchedForm ? Math.max(1, Math.min(2.5, (+p.kp || 100) / 100)) : 1, c = sched.clockAt.middle;
    let to = c;
    if (k > 1) {
      const L = Math.max(0, Math.min(W, (+p.lx || 0) / 100 * W)), Rt = Math.min(W, L + (+p.col || 0) / 100 * W), room = L >= W - Rt ? [0, L] : [Rt, W];
      to = [c[0] + ((room[0] + room[1]) / 2 - c[0]) * .6, c[1] + (H * .47 - c[1]) * .6];
    }
    const tr = 'translate(' + to[0].toFixed(1) + 'px, ' + to[1].toFixed(1) + 'px) scale(' + k + ') translate(' + (-c[0]).toFixed(1) + 'px, ' + (-c[1]).toFixed(1) + 'px)';
    if (sched.zoom.style.transform !== tr) sched.zoom.style.transform = tr;
    schedPunchHer(tr, hb);
    sched.punch = k;
    schedClockSet();
    const pace = p.secs === 'on' && !calm.matches ? 's' : 'm';
    if (!sched.clockT || sched.pace !== pace) { sched.pace = pace; schedClockRun(); }
  }
  function schedBuild() {
    if (sched.knobs || !schedPanel) return;
    const modal = schedPanel.querySelector('.modal'), editor = document.getElementById('sched-editor');
    if (!modal || !editor) return;
    sched.head = document.createElement('p');
    sched.head.className = 'p-sched-head';
    editor.before(sched.head);
    sched.knobs = document.createElement('div');
    sched.knobs.className = 'p-cfg-knobs p-data-knobs p-sched-knobs';
    sched.knobs.innerHTML = '<button type="button" class="p-cfg-knobs-head" data-sk="fold">SCHEDULER KNOBS (a first pass)</button><div class="p-cfg-knobs-body">' +
      '<div title="Rows and a form with Eli on her wall, or the app\'s own screen as it was"><span>SCREEN</span><button type="button" data-sk="stage" data-v="on">ROWS + FORM</button><button type="button" data-sk="stage" data-v="off">AS WAS</button></div>' +
      '<div title="Which orange the screen\'s own things have (the lit row, the title\'s shadow, the slab\'s two ends). HERS: the orange of your lines. THEME\'S: the orange this theme gives the scheduler, which is yellower. Eli is as you painted her either way"><span>ORANGE</span><button type="button" data-sk="orange" data-v="hers">HERS</button><button type="button" data-sk="orange" data-v="theme">THEME\'S</button></div>' +
      '<div title="Whether Eli blinks now and then. Her eyes shut for a moment now and then, where your painting has a step between open and shut (as the DATA painting has). This one has her eye open on two layers of their own and shut underneath, and nothing between: no blink, whatever this says (it would be a flash)"><span>BLINK</span><button type="button" data-sk="blink" data-v="on">ON</button><button type="button" data-sk="blink" data-v="off">OFF</button></div>' +
      '<div title="How this screen comes and goes. SHADOW: the soft black crosses the window, as on CONFIG, the cast screen and the mods screen: this screen is put under it and uncovered, and on the way out covered and put away. SLAB: as it was, in from the left on its slab and off to the right on it. (Never with reduce motion, or with WIPES off on the sketch knobs.)"><span>WAY</span><button type="button" data-sk="way" data-v="shadow">SHADOW</button><button type="button" data-sk="way" data-v="slab">SLAB</button></div>' +
      SCHED_SLIDERS.map(function (k) { return '<div class="p-dk-row" title="' + k[5] + '"><label>' + k[1] + '</label><input type="range" data-ss="' + k[0] + '" min="' + k[2] + '" max="' + k[3] + '" step="' + k[4] + '" aria-label="' + k[1] + '"><output></output></div>'; }).join('') +
      '<p class="p-cfg-pose-sub">THE CLOCK TOWER</p>' +
      '<div title="What is behind her. CLOCK TOWER: a tower seen from under with a clock that keeps your time, drawn by this theme in the orange of your lines. BARE: nothing, as it was"><span>SCENE</span><button type="button" data-sk="scene" data-v="on">CLOCK TOWER</button><button type="button" data-sk="scene" data-v="off">BARE</button></div>' +
      '<div title="Her wall, to her left. YOURS: your painting of it carried on (clocktower-addition.kra), placed by where she is in the picture of the screen you painted it over, so it goes wherever she goes and is the size she is. AS PAINTED: her wall stops where her own picture does"><span>HER WALL</span><button type="button" data-sk="wall" data-v="on">YOURS</button><button type="button" data-sk="wall" data-v="off">AS PAINTED</button></div>' +
      '<div title="The tower itself. YOURS: your painting of it (clocktower-alone-big.png), with this theme\'s clock keeping the time exactly over the clock in it, and this theme\'s sky and city behind it. It goes wherever she goes and is the size she is; the clock\'s place and size, TOWER BACK, STONEWORK, TURN, EYE LEVEL and DEPTH are held as they were when the picture you painted on was taken, and their sliders are greyed. STAND-IN: the tower this theme draws, by the sliders"><span>TOWER</span><button type="button" data-sk="tower" data-v="yours">YOURS</button><button type="button" data-sk="tower" data-v="standin">STAND-IN</button></div>' +
      '<div title="The city behind the tower: towers seen from under with their windows lit, and stars"><span>CITY</span><button type="button" data-sk="city" data-v="on">ON</button><button type="button" data-sk="city" data-v="off">OFF</button></div>' +
      '<div title="The clock\'s second hand, which steps once a second. OFF: the clock moves once a minute"><span>SECONDS</span><button type="button" data-sk="secs" data-v="on">TICK</button><button type="button" data-sk="secs" data-v="off">OFF</button></div>' +
      SCHED_CLOCK_SLIDERS.map(function (k) { return '<div class="p-dk-row" title="' + k[5] + '"><label>' + k[1] + '</label><input type="range" data-ss="' + k[0] + '" data-clock="1" min="' + k[2] + '" max="' + k[3] + '" step="' + k[4] + '" aria-label="' + k[1] + '"><output></output></div>'; }).join('') +
      '<p class="p-data-said"></p></div>';
    schedPanel.appendChild(sched.knobs);
    sched.knobs.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-sk]');
      if (!b) return;
      if (b.dataset.sk === 'fold') prefs.sched.knobsOpen = !prefs.sched.knobsOpen; else prefs.sched[b.dataset.sk] = b.dataset.v;
      save(); schedSync(); schedSaved();
    });
    sched.knobs.addEventListener('input', function (e) {
      const t = e.target;
      if (!t.dataset.ss) return;
      prefs.sched[t.dataset.ss] = +t.value;
      save(); schedSync(); schedSaved();
    });
    knobsDrag(sched.knobs, function () { return prefs.sched; }, schedSaved);
    const o = new MutationObserver(schedQueue);
    o.observe(modal, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
    observers.push(o);
  }
  function schedQueue() { if (sched.queued) return; sched.queued = true; requestAnimationFrame(function () { sched.queued = false; if (alive) schedSync(); }); }
  function schedSync() {
    if (!schedPanel) return;
    sched.syncs++;
    schedBuild();
    const want = schedWanted(), st = want ? 'stage' : 'off';
    if (root.dataset.pSched !== st) root.dataset.pSched = st;
    shadeReady(schedPanel);
    if (root.dataset.pSchedOrange !== prefs.sched.orange) root.dataset.pSchedOrange = prefs.sched.orange;
    if (sched.staged !== want) {
      const first = sched.staged === undefined;
      sched.staged = want;
      if (!first && schedOpen()) poseIn(schedPanel);
    }
    if (sched.knobs) {
      sched.knobs.classList.toggle('p-folded', !prefs.sched.knobsOpen);
      sched.knobs.querySelectorAll('button[data-v]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(String(prefs.sched[b.dataset.sk]) === b.dataset.v));
        const off = (/^(city|secs|wall|tower)$/.test(b.dataset.sk) && prefs.sched.scene !== 'on') || (b.dataset.sk === 'wall' && !sched.wallAt) || (b.dataset.sk === 'tower' && !sched.paintAt);
        if (b.disabled !== off) b.disabled = off;
      });
      sched.knobs.querySelectorAll('input[data-ss]').forEach(function (r) {
        const v = +prefs.sched[r.dataset.ss] || 0, out = r.nextElementSibling, says = v + SCHED_SLIDERS.concat(SCHED_CLOCK_SLIDERS).find(function (k) { return k[0] === r.dataset.ss; })[6];
        const off = !!r.dataset.clock && (prefs.sched.scene !== 'on' || (schedTowerOn() && /^(kx|ky|ks|kb|kw|kt|ke|kd)$/.test(r.dataset.ss)));
        if (r.disabled !== off) r.disabled = off;
        if (document.activeElement !== r && +r.value !== v) r.value = v;
        if (out && out.textContent !== says) out.textContent = says;
      });
    }
    [['--p-sc-es', prefs.sched.es], ['--p-sc-ex', prefs.sched.ex], ['--p-sc-ey', prefs.sched.ey], ['--p-sc-lx', prefs.sched.lx], ['--p-sc-col', prefs.sched.col]].forEach(function (q) {
      const v = String(+q[1] || 0);
      if (schedPanel.style.getPropertyValue(q[0]) !== v) schedPanel.style.setProperty(q[0], v);
    });
    glowAgain(schedPanel);

    if (sched.knobs) knobsPlace(sched.knobs, prefs.sched.knobsAt);

    const editor = document.getElementById('sched-editor'), shown = !!editor && editor.style.display !== 'none';
    let id = null;
    try { id = editingSchedId; } catch (_) {}
    const form = !shown ? '' : id === '__new__' ? 'new' : 'edit';
    if ((schedPanel.dataset.pSchedForm || '') !== form) { if (form) schedPanel.dataset.pSchedForm = form; else delete schedPanel.dataset.pSchedForm; }
    if (sched.head) { const says = form === 'new' ? 'NEW SCHEDULE' : form === 'edit' ? 'EDIT SCHEDULE' : ''; if (sched.head.textContent !== says) sched.head.textContent = says; }
    if (form !== sched.form) {
      const first = sched.form === undefined;
      sched.form = form;
      if (!first && want && schedOpen()) {
        const a = document.activeElement;
        if (!(a && a !== document.body && schedPanel.contains(a) && schedSeen(a)) && !(a && a.closest && a.closest('.p-sched-knobs'))) {
          const to = form ? document.getElementById('sched-time') : schedStops(0)[0];
          if (to) to.focus({ preventScroll: true });
        }
        const modal = schedPanel.querySelector('.modal');
        if (modal) modal.scrollTop = 0;
      }
    }
    schedSceneSync();
    blinkSoon(SCHED_EYES);
  }

  function schedSeen(el) { return !!el && !el.disabled && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'; }

  function schedStops(col) {
    const out = [];
    schedPanel.querySelectorAll('#sched-list .card-item').forEach(function (row) {
      const b = Array.from(row.querySelectorAll('button')).filter(schedSeen);
      if (b.length) out.push(b[Math.min(col, b.length - 1)]);
    });
    schedPanel.querySelectorAll('#sched-footer button').forEach(function (b) { if (schedSeen(b)) out.push(b); });
    return out;
  }
  function schedKey(e) {
    if (!schedOpen() || !schedWanted() || e.altKey || e.ctrlKey || e.metaKey) return;
    const key = e.key;
    if (!/^(ArrowDown|ArrowUp|ArrowLeft|ArrowRight|Home|End)$/.test(key)) return;
    if (document.querySelector('.modal-backdrop.open:not(#sched-modal)') || document.body.classList.contains('tour-open')) return;
    if (schedPanel.dataset.pSchedForm) return;
    const t = e.target && e.target.closest ? e.target : document.body;
    if (t.closest('.p-sched-knobs, select, textarea, input, [contenteditable], .tip-body')) return;
    const take = function () { e.preventDefault(); e.stopPropagation(); };
    const row = t.closest('#sched-list .card-item'), mine = row ? Array.from(row.querySelectorAll('button')).filter(schedSeen) : [], at = mine.indexOf(t);
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      if (at < 0 || mine.length < 2) return;
      take();
      mine[Math.max(0, Math.min(mine.length - 1, at + (key === 'ArrowRight' ? 1 : -1)))].focus({ preventScroll: true });
      return;
    }
    const stops = schedStops(Math.max(0, at));
    if (!stops.length) return;
    const i = stops.indexOf(t);
    const to = key === 'Home' ? 0 : key === 'End' ? stops.length - 1 : i < 0 ? (key === 'ArrowUp' ? stops.length - 1 : 0) : Math.max(0, Math.min(stops.length - 1, i + (key === 'ArrowDown' ? 1 : -1)));
    take();
    stops[to].focus({ preventScroll: true });
    const whole = stops[to].closest('#sched-list .card-item') || stops[to];
    if (whole.scrollIntoView) whole.scrollIntoView({ block: 'nearest' });
  }
  function schedBare(e) { if (e.target === schedPanel && schedWanted()) e.stopImmediatePropagation(); }

  function schedPainting() {
    const said = sched.knobs && sched.knobs.querySelector('.p-data-said'), src = poseSrc.perch;
    if (!said || !labHere() || !src || !src.url || !/pose-perch\.png/.test(src.url)) return;
    try {
      fetch(src.url.replace(/pose-perch\.png.*$/, 'pose-perch.json'), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j || !alive) return;
        const at = new Date(j.cutAt), two = function (v) { return (v < 10 ? '0' : '') + v; }, fresh = +at > src.at, names = function (l) { return l && l.length ? '"' + l.join('", "') + '"' : 'none'; };
        sched.painting = j;
        said.textContent = 'YOUR PAINTING (' + String(j.painting || '').replace(/^.*\/([^/]+\/[^/]+)$/, '$1') + '): brought in at ' + (isNaN(at) ? '?' : two(at.getHours()) + ':' + two(at.getMinutes()) + ':' + two(at.getSeconds())) + (fresh ? ' (reload this page to see it)' : '') +
          '. Her picture is your layers ' + names(j.hers) + '. ' + eyesSaid(j) + ' Other hidden layers are not opened.' +
          (sched.wallAt ? ' YOUR WALL (' + String(sched.wallAt.painting || '').replace(/^.*\/([^/]+\/[^/]+)$/, '$1') + '): your layer' + (sched.wallAt.layers.length === 1 ? ' ' : 's ') + names(sched.wallAt.layers) + ', brought in at ' + String(sched.wallAt.cutAt).slice(11, 19) + ' and placed by where she is in the screen under it.' : '') +
          (sched.paintAt ? ' YOUR TOWER (' + String(sched.paintAt.painting || '').replace(/^.*\/([^/]+\/[^/]+)$/, '$1') + '): brought in at ' + String(sched.paintAt.cutAt).slice(11, 19) + ', ' + sched.paintAt.changed + ' pixels of it yours; the sky and the city behind it are the theme\'s' +
            (sched.paintAt.fill ? ', and the flat fill past the tower\'s outline (' + sched.paintAt.fill.colour.join(', ') + ') is left out.' : '.') : '');
      }).catch(function () {});
    } catch (_) {}
  }

  function schedSaved() {
    if (!labHere() || testBrowser) return;
    clearTimeout(sched.saveT);
    sched.saveT = setTimeout(function () {
      try {
        fetch(new URL('/__persona/lab?name=sched', location.href), { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ steps: [], what: '',
                                 savedAt: new Date().toISOString(), window: [window.innerWidth, window.innerHeight], scale: window.devicePixelRatio, drawnBy: chip(), speedKnob: prefs.speed, paintingCutAt: sched.painting ? sched.painting.cutAt : null, towerCutAt: sched.paintAt ? sched.paintAt.cutAt : null, knobs: prefs.sched }) }).catch(function () {});
      } catch (_) {}
    }, 700);
  }
  if (schedPanel) {
    let wasOpen = schedOpen();
    const o = new MutationObserver(function () {
      const now = schedOpen();
      if (now === wasOpen) return;
      wasOpen = now;
      if (now) {
        schedSync();
        shadeIn(schedPanel);
        const modal = schedPanel.querySelector('.modal'), list = document.getElementById('sched-list');
        if (modal) modal.scrollTop = 0;
        if (list) list.scrollTop = 0;
        schedPainting();
        clearTimeout(sched.freeT);
        [80, 700].forEach(function (ms) { setTimeout(function () { if (schedOpen()) schedQueue(); }, ms); });
      } else {
        shadeOut(schedPanel);
        clearTimeout(sched.blinkT); sched.due = false;
        clearTimeout(sched.clockT); sched.clockT = 0;
        clearTimeout(sched.freeT); sched.freeT = setTimeout(function () { if (!schedOpen()) schedSceneOff(); }, 3400);
      }
    });
    o.observe(schedPanel, { attributes: true, attributeFilter: ['class'] });
    observers.push(o);
    window.addEventListener('resize', schedQueue);
    if (calm.addEventListener) calm.addEventListener('change', schedQueue);
    document.addEventListener('keydown', schedKey, true);
    schedPanel.addEventListener('click', schedBare, true);
    schedSync();
  }

  const ABOUT_DEFAULTS = { stage: 'on', way: 'shadow', red: 'theme', es: 96, ax: 70, ey: 0, lx: 4, col: 36, blink: 'on', knobsOpen: true, gem: 'on', gg: 'thick', gc: 'clear', gs: 20, gx: 50, gy: 31, gp: 125, gr: 6, wind: 100, glow: 150, entry: 'mote', mw: 3, space: 'on', place: 'room', thrown: 'on', light: 'gold', sb: 100, sl: 35, sd: 220, sw: 65, se: 38 };
  prefs.about = Object.assign({}, ABOUT_DEFAULTS, prefs.about || {});
  const ABOUT_TABS = [['build', 'THIS BUILD'], ['private', 'PRIVATE BY DESIGN'], ['inside', 'WHAT\'S INSIDE'], ['stack', 'STACK'], ['data', 'YOUR DATA'], ['links', 'LINKS']];
  const ABOUT_SLIDERS = [['es', 'ELI SIZE', 30, 160, 1, 'How tall Eli is, in hundredths of the window\'s height (in a window narrower than it is tall she is sized by its width instead, so that she does not fill it)', ' vh'],
                         ['ax', 'ACROSS', 0, 100, .5, 'Where her middle is, in hundredths of the window\'s width from its left edge', ' vw'],
                         ['ey', 'DOWN', -40, 60, .5, 'How far her feet are under the window\'s bottom edge, in hundredths of its height (under 0 she is lifted off it)', ' vh'],
                         ['lx', 'LIST', 0, 76, .5, 'Where the column of tabs and words starts, in hundredths of the window\'s width from its left edge (it stops where the column would leave the window at the right)', ' vw'],
                         ['col', 'COLUMN', 24, 70, 1, 'How wide the column is, in hundredths of the window\'s width', ' vw'],
                         ['gs', 'GEM SIZE', 4, 90, .5, 'How large the heart is: its width at the shape it first had (GEM SHAPE 100), in hundredths of Eli\'s height', ' %'],
                         ['gp', 'GEM SHAPE', 80, 160, 1, 'How wide the heart is for its height, in hundredths of the first heart\'s (100: as it first was; more: wider and lower, with as much glass either way)', ' %'],
                         ['gr', 'GEM SPIN', 0, 30, .5, 'How fast it turns in place, in turns a minute (0: it only rocks a little to and fro, as it first did)', ' a min'],
                         ['gx', 'GEM ACROSS', 0, 100, .5, 'Where the heart\'s middle is across her picture, in hundredths of its width from its left edge (50 is her middle). It goes where she goes', ' %'],
                         ['gy', 'GEM DOWN', 0, 100, .5, 'Where the heart\'s middle is down her picture, in hundredths of its height from its top (her hands are at about 22)', ' %'],
                         ['mw', 'MOTE', .5, 10, .5, 'How long the gold mote floats by itself before the gem forms round it, in seconds (with ENTRY: MOTE)', ' s'],
                         ['sb', 'ROOM LIGHT', 0, 200, 5, 'How strong the light on the place round her is (the mote\'s, then the gem\'s), in hundredths of what it started at', ' %'],
                         ['sl', 'ROOM LINES', 0, 100, 1, 'How strongly the place\'s red lines show where no light falls on them (0: not at all, they are only seen where they are lit; 100: full red everywhere)', ' %'],
                         ['sd', 'BACK WALL', 60, 600, 5, 'How far behind her the back wall is, in hundredths of her height', ' %'],
                         ['sw', 'SIDE WALLS', 40, 400, 5, 'How far to each side of her the side walls are, in hundredths of her height (PLACE: LINE has none)', ' %'],
                         ['se', 'EYE LEVEL', 5, 90, 1, 'How high off the floor the place is seen from, in hundredths of her height (low: more wall and a thin strip of floor; high: more floor)', ' %'],
                         ['wind', 'WIND', 0, WIND_MAX, 5, 'How hard the breeze blows her cape and her hair (0: none). What blows was traced on your painting', ' %'],
                         ['glow', 'EYE GLOW', 0, 300, 5, 'How bright the light in her open eyes is (0: none). How it swells and fades is CONFIG\'s GLOW REST, GLOW FADE and GLOW HOLD', ' %']];
  const about = { restRun: 0, tab: 'build', tabs: null, knobs: null, box: null, lost: false, eyes: null, blinkT: 0, due: false, shut: false, held: '', blinks: 0, staged: undefined, queued: false, syncs: 0, saveT: 0, painting: null };
  function aboutWanted() { return alive && !!aboutPanel && !about.lost && prefs.about.stage === 'on' && window.innerWidth >= 900; }
  function aboutOpen() { return !!aboutPanel && aboutPanel.classList.contains('open'); }
  const ABOUT_EYES = { st: about, pose: 'wide', may: function () { return prefs.about.blink === 'on' && aboutOpen() && aboutWanted(); }, open: aboutOpen };
  function aboutBuild() {
    if (about.tabs || about.lost || !aboutPanel) return;
    const modal = aboutPanel.querySelector('.modal'), build = document.getElementById('about-build'), box = build && build.parentNode;

    if (!modal || !box || box === modal || box.parentNode !== modal) { about.lost = true; return; }
    about.box = box;
    box.dataset.pAbBox = '1';
    const brand = modal.querySelector(':scope > h2 + div');
    if (brand && brand !== box) brand.dataset.pAbBrand = '1';
    about.sign = document.createElement('div');
    about.sign.className = 'p-about-sign';
    about.sign.textContent = SIGNED;
    if (brand && brand !== box) brand.appendChild(about.sign); else box.before(about.sign);
    about.tabs = document.createElement('div');
    about.tabs.className = 'p-about-tabs';
    about.tabs.setAttribute('role', 'group');
    about.tabs.setAttribute('aria-label', 'About GobboNet');
    about.tabs.innerHTML = ABOUT_TABS.map(function (t) { return '<button type="button" data-tab="' + t[0] + '">' + t[1].replace(/'/g, '&#39;') + '</button>'; }).join('');
    box.before(about.tabs);
    modsAlong(about.tabs, 'tab', aboutTab);
    about.knobs = document.createElement('div');
    about.knobs.className = 'p-cfg-knobs p-data-knobs p-about-knobs';
    about.knobs.innerHTML = '<button type="button" class="p-cfg-knobs-head" data-ak="fold">ABOUT KNOBS (a first pass)</button><div class="p-cfg-knobs-body">' +
      '<div title="Tabs and a read with Eli standing by, or the app\'s own screen as it was"><span>SCREEN</span><button type="button" data-ak="stage" data-v="on">TABS + READ</button><button type="button" data-ak="stage" data-v="off">AS WAS</button></div>' +
      '<div title="Which red the screen\'s own things have (the lit tab, the lit row, the title\'s shadow, the slab\'s two ends). HERS: the red of your lines. THEME\'S: this theme\'s red, which is a little brighter. Eli is as you painted her either way"><span>RED</span><button type="button" data-ak="red" data-v="hers">HERS</button><button type="button" data-ak="red" data-v="theme">THEME\'S</button></div>' +
      '<div title="Whether Eli blinks now and then. Her eyes shut for a moment now and then, where your painting has a step between open and shut (as the DATA painting has). This one has her eyes open on two layers of their own and shut underneath, and nothing between: no blink, whatever this says (it would be a flash)"><span>BLINK</span><button type="button" data-ak="blink" data-v="on">ON</button><button type="button" data-ak="blink" data-v="off">OFF</button></div>' +
      '<div title="How this screen comes and goes. SHADOW: the soft black crosses the window, as on CONFIG, the cast screen and the mods screen: this screen is put under it and uncovered, and on the way out covered and put away. SLAB: as it was, in from the left on its slab and off to the right on it. (Never with reduce motion, or with WIPES off on the sketch knobs.)"><span>WAY</span><button type="button" data-ak="way" data-v="shadow">SHADOW</button><button type="button" data-ak="way" data-v="slab">SLAB</button></div>' +
      '<div title="A heart of glass between her hands: the glass sketch\'s plates and light, cut as a heart, with her seen through it. OFF: the screen without it"><span>GEM</span><button type="button" data-ak="gem" data-v="on">ON</button><button type="button" data-ak="gem" data-v="off">OFF</button></div>' +
      '<div title="How the gem comes. MOTE: once the screen has settled a gold mote floats in its place, wisps curling off it, and after MOTE seconds the gem forms round it out of grains of the same gold. PLAIN: as it was, the gem grows from nothing once the screen is in. (With reduce motion the gem is there at once.)"><span>ENTRY</span><button type="button" data-ak="entry" data-v="mote">MOTE</button><button type="button" data-ak="entry" data-v="plain">PLAIN</button></div>' +
      '<div title="A bare place round her, in this screen\'s red: a few lines on the black, dim until the mote\'s and the gem\'s light falls on them, and the gem\'s light on its floor and walls. It goes on behind the column of words. OFF: the black she stood in before. (It needs the gem: with GEM OFF there is no light.)"><span>SPACE</span><button type="button" data-ak="space" data-v="on">ON</button><button type="button" data-ak="space" data-v="off">OFF</button></div>' +
      '<div title="How much of the place is drawn. ROOM: where its sides meet and nothing else (the floor\'s far edge, the two corners behind her, the floor\'s two side edges). LINE: one line, where the floor meets the wall behind her, right across the window, and no side walls. (ROOM LINES at 0 draws none: the place is then seen only by the light on it.)"><span>PLACE</span><button type="button" data-ak="place" data-v="room">ROOM</button><button type="button" data-ak="place" data-v="line">LINE</button></div>' +
      '<div title="The colour of the light on the place: GOLD, as the mote is; WHITE; or this screen\'s RED"><span>LIGHT</span><button type="button" data-ak="light" data-v="gold">GOLD</button><button type="button" data-ak="light" data-v="white">WHITE</button><button type="button" data-ak="light" data-v="red">RED</button></div>' +
      '<div title="The light the gem throws. ON: patches of light on the floor and walls, one to each way the light leaves the glass through its facets; they move as the gem turns (GEM SPIN), and with COLOUR: PRISM their edges split into colours. OFF: the gem\'s light is plain, as the mote\'s is"><span>THROWN</span><button type="button" data-ak="thrown" data-v="on">ON</button><button type="button" data-ak="thrown" data-v="off">OFF</button></div>' +
      '<div title="The glass, by the numbers of two looks saved in the glass sketch: FINE (thin plates, hair seams) or THICK (heavy plates, wide ground rims)"><span>GLASS</span><button type="button" data-ak="gg" data-v="fine">FINE</button><button type="button" data-ak="gg" data-v="thick">THICK</button></div>' +
      '<div title="CLEAR: the glass as the glass sketch draws it. PRISM: its prism glass, which bends each colour a little differently, so edges and rims split into colours. RED: the clear drawing in this screen\'s red (the RED knob\'s), white only where it is brightest"><span>COLOUR</span><button type="button" data-ak="gc" data-v="clear">CLEAR</button><button type="button" data-ak="gc" data-v="prism">PRISM</button><button type="button" data-ak="gc" data-v="red">RED</button></div>' +
      ABOUT_SLIDERS.map(function (k) { return '<div class="p-dk-row" title="' + k[5] + '"><label>' + k[1] + '</label><input type="range" data-as="' + k[0] + '" min=""' + k[2] + '" max="' + k[3] + '" step="' + k[4] + '" aria-label="' + k[1] + '"><output></output></div>'; }).join('') +
      '<p class="p-data-said"></p></div>';
    aboutPanel.appendChild(about.knobs);
    about.knobs.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-ak]');
      if (!b) return;
      if (b.dataset.ak === 'fold') prefs.about.knobsOpen = !prefs.about.knobsOpen; else prefs.about[b.dataset.ak] = b.dataset.v;
      save(); aboutSync(); aboutSaved();
    });
    about.knobs.addEventListener('input', function (e) {
      const t = e.target;
      if (!t.dataset.as) return;
      prefs.about[t.dataset.as] = +t.value;
      save(); aboutSync(); aboutSaved();
    });
    knobsDrag(about.knobs, function () { return prefs.about; }, aboutSaved);
    const o = new MutationObserver(aboutQueue);
    o.observe(box, { childList: true });
    observers.push(o);
  }

  function aboutMark() {
    if (!about.box) return;
    Array.from(about.box.children).forEach(function (el) {
      if (!el.dataset || el.dataset.pAb) return;
      const head = el.id === 'about-build' ? el.querySelector(':scope > .about-build-head') : el.firstElementChild, says = head ? head.textContent : '';
      let t = '';
      if (el.id === 'about-build') t = 'build';
      else if (el.querySelector('#about-model-line')) t = 'stack';
      else if (el.querySelector('[onclick^="openAboutLink"]')) t = 'links';
      else if (/PRIVATE/i.test(says)) t = 'private';
      else if (/INSIDE/i.test(says)) t = 'inside';
      else if (/YOUR DATA/i.test(says)) t = 'data';
      if (!t) return;
      el.dataset.pAb = t;
      if (head && head !== el && head.children.length === 0) head.dataset.pAbName = '1';
    });
  }
  function aboutQueue() { if (about.queued) return; about.queued = true; requestAnimationFrame(function () { about.queued = false; if (alive) aboutSync(); }); }
  function aboutSync() {
    if (!aboutPanel) return;
    about.syncs++;
    aboutBuild();
    const want = aboutWanted(), st = want ? 'stage' : 'off';
    if (root.dataset.pAbout !== st) root.dataset.pAbout = st;
    shadeReady(aboutPanel);
    if (root.dataset.pAboutRed !== prefs.about.red) root.dataset.pAboutRed = prefs.about.red;
    if (about.staged !== want) {
      const first = about.staged === undefined;
      about.staged = want;
      if (!first && aboutOpen()) poseIn(aboutPanel);
    }
    if (about.knobs) {
      knobsPlace(about.knobs, prefs.about.knobsAt);
      about.knobs.classList.toggle('p-folded', !prefs.about.knobsOpen);
      about.knobs.querySelectorAll('button[data-v]').forEach(function (b) { b.setAttribute('aria-pressed', String(String(prefs.about[b.dataset.ak]) === b.dataset.v)); });
      about.knobs.querySelectorAll('input[data-as]').forEach(function (r) {
        const v = +prefs.about[r.dataset.as] || 0, out = r.nextElementSibling, says = v + ABOUT_SLIDERS.find(function (k) { return k[0] === r.dataset.as; })[6];
        if (document.activeElement !== r && +r.value !== v) r.value = v;
        if (out && out.textContent !== says) out.textContent = says;
      });
    }
    [['--p-ab-es', prefs.about.es], ['--p-ab-ax', prefs.about.ax], ['--p-ab-ey', prefs.about.ey], ['--p-ab-lx', prefs.about.lx], ['--p-ab-col', prefs.about.col]].forEach(function (q) {
      const v = String(+q[1] || 0);
      if (aboutPanel.style.getPropertyValue(q[0]) !== v) aboutPanel.style.setProperty(q[0], v);
    });
    aboutGemSync();
    glowAgain(aboutPanel);
    if (!want || !about.tabs) { blinkSoon(ABOUT_EYES); return; }
    aboutMark();
    const there = {};
    about.tabs.querySelectorAll('button').forEach(function (b) {
      there[b.dataset.tab] = !!about.box.querySelector(':scope > [data-p-ab="' + b.dataset.tab + '"]');
      if (b.hidden === there[b.dataset.tab]) b.hidden = !there[b.dataset.tab];
    });
    if (!there[about.tab]) { const first = ABOUT_TABS.find(function (t) { return there[t[0]]; }); if (first) about.tab = first[0]; }
    if (aboutPanel.dataset.pAboutTab !== about.tab) aboutPanel.dataset.pAboutTab = about.tab;
    about.tabs.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.tab === about.tab)); });
    blinkSoon(ABOUT_EYES);
  }
  function aboutTab(tab) {
    if (!ABOUT_TABS.some(function (t) { return t[0] === tab; })) return;
    about.tab = tab;
    aboutSync();
    aboutTop();
  }

  function aboutTop() {
    const modal = aboutPanel.querySelector('.modal');
    if (!modal || !aboutWanted()) return;
    modal.scrollTop = 0;
    if (about.box) about.box.scrollTop = 0;
  }

  function aboutSeen(el) { return !!el && !el.disabled && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'; }

  function aboutStops() {
    const modal = aboutPanel.querySelector('.modal'), out = [];
    if (!modal || !about.box) return out;
    about.box.querySelectorAll('button, a[href], input:not([type="hidden"]), select, textarea, summary').forEach(function (el) { if (aboutSeen(el) && !el.closest('.tip-body')) out.push(el); });
    modal.querySelectorAll(':scope > .modal-actions button').forEach(function (el) { if (aboutSeen(el)) out.push(el); });
    return out;
  }
  function aboutKey(e) {
    if (!aboutOpen() || !aboutWanted() || !about.tabs || e.altKey || e.ctrlKey || e.metaKey) return;
    const key = e.key;
    if (!/^(ArrowDown|ArrowUp|ArrowLeft|ArrowRight|Home|End)$/.test(key)) return;
    if (document.querySelector('.modal-backdrop.open:not(#about-modal)') || document.body.classList.contains('tour-open')) return;
    const t = e.target && e.target.closest ? e.target : document.body;
    if (t.closest('.p-about-knobs, select, textarea, input, [contenteditable], .tip-body')) return;
    const take = function () { e.preventDefault(); e.stopPropagation(); };
    const tabs = Array.from(about.tabs.querySelectorAll('button:not([hidden])')), onTabs = !!t.closest('.p-about-tabs'), box = about.box;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      if (onTabs || !tabs.length) return;
      const i = Math.max(0, tabs.findIndex(function (b) { return b.dataset.tab === about.tab; }));
      take();
      const to = tabs[(i + (key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      aboutTab(to.dataset.tab);
      to.focus({ preventScroll: true });
      return;
    }
    if (onTabs && key !== 'ArrowDown') return;
    const stops = aboutStops(), i = stops.indexOf(t), room = box.scrollHeight - box.clientHeight, step = Math.max(60, Math.round(box.clientHeight * .4));
    const inSight = function (el) { if (!box.contains(el)) return true; const r = el.getBoundingClientRect(), b = box.getBoundingClientRect(); return r.top >= b.top - 1 && r.bottom <= b.bottom + 1; };
    const go = function (el) { el.focus({ preventScroll: true }); if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); };
    take();
    if (key === 'Home') { box.scrollTop = 0; if (stops.length) go(stops[0]); return; }
    if (key === 'End') { box.scrollTop = room; if (stops.length) go(stops[stops.length - 1]); return; }
    if (key === 'ArrowDown') {
      const next = stops[i + 1];

      if (room > 1 && box.scrollTop < room - 1 && (!next || !box.contains(next) || !inSight(next))) { box.scrollTop = Math.min(room, box.scrollTop + step); return; }
      if (next) go(next);
      return;
    }
    const prev = i > 0 ? stops[i - 1] : i < 0 && stops.length ? stops[stops.length - 1] : null;
    if (box.scrollTop > 1 && (i < 0 || !prev || (box.contains(prev) && !inSight(prev)))) { box.scrollTop = Math.max(0, box.scrollTop - step); return; }
    if (prev) { go(prev); return; }
    const b = about.tabs.querySelector('button[aria-pressed="true"]');
    if (b) b.focus({ preventScroll: true });
  }
  function aboutBare(e) { if (e.target === aboutPanel && aboutWanted()) e.stopImmediatePropagation(); }

  function gemGlass(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'default' });
    if (!gl) return null;
    const VERT = '#version 300 es\nvoid main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }';
    const FRAG = `#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D uS;   // one row per plate: a ball that holds it, how many sides, then each flat side
uniform sampler2D uBack;      // her picture, which stands behind the gem
uniform int uN;
uniform vec2 uRes;
uniform float uT, uYaw, uPitch, uBound, uCam, uZb, uHer;
uniform vec4 uBk;
uniform vec3 uTake, uInk;
uniform float uDuo, uPrism;
uniform int uEv;               // how many meetings with the glass a line of sight is followed through (EVENTS at the most)
out vec4 o;
const float FOCAL = 2.6;
const int EVENTS = 14;
const int PL = 3;
const int MAXP = 24;
const float F0 = .045;
mat3 gCam;
float gHit;
vec3 farLight(vec3 d) {
  vec3 v = transpose(gCam) * d;
  float ang = atan(v.y, v.x);
  float front = smoothstep(.15, .4, v.z) * smoothstep(.82, .62, v.z);
  float sweep = .55 + .45 * sin(ang * 3.0 + uT * .17);
  float back = smoothstep(-.1, -.35, v.z) * smoothstep(-.98, -.8, v.z);
  float panels = smoothstep(.1, .55, sin(ang * 2.0 - uT * .11) + .35 * sin(v.z * 7.0));
  return vec3(1) * (front * sweep * 2.2 + back * panels * 1.25);
}
vec3 behind(vec3 p, vec3 d) {
  vec3 dc = transpose(gCam) * d;
  if (dc.z < .2 || uHer < .5) return vec3(0);
  vec3 pc = transpose(gCam) * p;
  vec3 q = pc + dc * ((uZb - pc.z) / dc.z);
  vec2 uv = FOCAL * q.xy / (uCam + uZb);
  vec2 st = vec2(uBk.x + uv.x * uBk.z, uBk.y - uv.y * uBk.w);
  if (st.x < 0.0 || st.x > 1.0 || st.y < 0.0 || st.y > 1.0) return vec3(0);
  vec4 c = texture(uBack, st);
  return pow(c.rgb, vec3(2.2)) * c.a * smoothstep(.2, .45, dc.z);
}
vec3 mirrored(vec3 d) {
  vec3 v = transpose(gCam) * d;
  vec3 room = vec3(.035) * smoothstep(-.3, 1.0, d.y);
  float lamp = pow(max(dot(v, normalize(vec3(-.55, .6, -.58))), 0.0), 3.0);
  float strip = smoothstep(.93, .985, dot(v, normalize(vec3(.72, .18, -.67))));
  float low = pow(max(dot(v, normalize(vec3(.1, -.8, -.6))), 0.0), 4.0);
  return farLight(d) + room + vec3(.95, .97, 1.0) * lamp * .5 + vec3(1.0, .96, .9) * strip * 1.5 + vec3(.5, .6, .9) * low * .16;
}
bool through(int i, int count, vec3 ro, vec3 rd, out float tIn, out float tOut, out int sIn, out int sOut) {
  tIn = -1e9; tOut = 1e9; sIn = 0; sOut = 0;
  for (int p = 0; p < MAXP; p++) {
    if (p >= count) break;
    vec4 P = texelFetch(uS, ivec2(PL + p, i), 0);
    float dn = dot(P.xyz, rd), ds = P.w - dot(P.xyz, ro);
    if (abs(dn) < 1e-7) { if (ds < 0.0) return false; continue; }
    float t = ds / dn;
    if (dn < 0.0) { if (t > tIn) { tIn = t; sIn = p; } }
    else if (t < tOut) { tOut = t; sOut = p; }
    if (tIn > tOut) return false;
  }
  return true;
}
int meet(vec3 ro, vec3 rd, int skip, out float tHit, out int side) {
  int id = -1;
  tHit = 1e9; side = 0;
  for (int i = 0; i < uN; i++) {
    if (i == skip) continue;
    vec4 S = texelFetch(uS, ivec2(0, i), 0);
    vec3 oc = ro - S.xyz;
    float b = dot(oc, rd), h = b * b - dot(oc, oc) + S.w * S.w;
    if (h < 0.0) continue;
    h = sqrt(h);
    if (h - b < 0.0 || -b - h > tHit) continue;
    vec4 M = texelFetch(uS, ivec2(1, i), 0);
    float tIn, tOut; int sIn, sOut;
    if (!through(i, int(M.x + .5), ro, rd, tIn, tOut, sIn, sOut)) continue;
    if (tIn > -1e-3 && tOut > 1e-4 && tIn < tHit) { tHit = max(tIn, 0.0); id = i; side = sIn; }
  }
  return id;
}
int kindOf(int side, float walls) { return side == 0 ? 0 : side == 1 ? 1 : side < 2 + int(walls + .5) ? 2 : 3; }
vec3 follow(vec3 ro, vec3 rd, float bend) {
  float bq = dot(ro, rd), cq = dot(ro, ro) - uBound * uBound;
  if (bq * bq - cq < 0.0) return vec3(0);
  vec3 col = vec3(0), T = vec3(1), p = ro, d = rd;
  int cur = -1, skip = -1;
  bool gone = false;
  for (int ev = 0; ev < EVENTS; ev++) {
    if (ev >= uEv) { gone = true; break; }      // (followed no further: it is taken to leave the glass from where it is)
    if (cur < 0) {
      float t; int side;
      int id = meet(p, d, skip, t, side);
      if (id < 0) { gone = true; break; }
      gHit = 1.0;
      vec3 q = p + d * t;
      vec4 M = texelFetch(uS, ivec2(1, id), 0);
      vec3 n = texelFetch(uS, ivec2(PL + side, id), 0).xyz;
      int kind = kindOf(side, M.y);
      float cs = max(dot(-d, n), 0.0);
      float F = F0 + (1.0 - F0) * pow(1.0 - cs, 5.0);
      vec3 r = reflect(d, n);
      col += T * F * mirrored(r) * (ev == 0 ? 1.0 : .5);
      if (kind == 0) col += T * vec3(.62) * (.004 + .008 * fract(M.w * 7.0));
      T *= 1.0 - F;
      d = refract(d, n, 1.0 / bend);
      p = q; cur = id; skip = -1;
    } else {
      vec4 M = texelFetch(uS, ivec2(1, cur), 0);
      float tIn, tOut; int sIn, sOut;
      if (!through(cur, int(M.x + .5), p, d, tIn, tOut, sIn, sOut)) { skip = cur; cur = -1; continue; }
      tOut = max(tOut, 0.0);
      T *= exp(-uTake * tOut);
      vec3 q = p + d * tOut;
      vec3 n = texelFetch(uS, ivec2(PL + sOut, cur), 0).xyz;
      int kind = kindOf(sOut, M.y);
      vec3 out2 = refract(d, -n, bend);
      float F = 1.0;
      if (dot(out2, out2) > .5) F = F0 + (1.0 - F0) * pow(1.0 - max(dot(out2, n), 0.0), 5.0);
      if (kind == 1 && ev < 3 && F < .9) {
        vec3 nt = texelFetch(uS, ivec2(PL, cur), 0).xyz;
        vec3 g = refract(reflect(d, n), -nt, bend);
        if (dot(g, g) > .5) col += T * F * (1.0 - F0) * mirrored(g);
      }
      if (F > .5) { d = reflect(d, n); T *= F; }
      else { d = out2; T *= 1.0 - F; skip = cur; cur = -1; }
      p = q;
    }
    if (max(T.r, max(T.g, T.b)) < .012) return col;
  }
  if (gone) col += T * (farLight(d) + behind(p, d));
  else col += T * vec3(.62) * vec3(.05, .09, .08);
  return col;
}
void main() {
  vec2 uv = (gl_FragCoord.xy - .5 * uRes) / (.5 * uRes.y);
  float cy = cos(uYaw), sy = sin(uYaw), cp = cos(uPitch), sp = sin(uPitch);
  gCam = mat3(cy, 0, -sy, 0, 1, 0, sy, 0, cy) * mat3(1, 0, 0, 0, cp, sp, 0, -sp, cp);
  vec3 ro = gCam * vec3(0, 0, -uCam);
  vec3 rd = gCam * normalize(vec3(uv, FOCAL));
  gHit = 0.0;
  vec3 c;
  if (uPrism > .5) c = vec3(follow(ro, rd, 1.45).r, follow(ro, rd, 1.5).g, follow(ro, rd, 1.56).b);      // prism glass bends each colour a slightly different amount, so each is followed by itself
  else c = follow(ro, rd, 1.5);
  c = min(c, vec3(60.0));
  c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14);
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  if (uDuo > .5) { float l = dot(c, vec3(.5, .4, .1)); c = uInk * smoothstep(0.0, .5, l) + (vec3(1) - uInk) * smoothstep(.72, 1.0, l); }
  o = vec4(c * gHit, gHit);
}`;
    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    let prog, u = {};
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) { return { lost: String(e && e.message || e) }; }
    ['uS', 'uBack', 'uN', 'uRes', 'uT', 'uYaw', 'uPitch', 'uBound', 'uCam', 'uZb', 'uHer', 'uBk', 'uTake', 'uInk', 'uDuo', 'uPrism', 'uEv'].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
    gl.bindVertexArray(gl.createVertexArray());

    let tq = null, asked = null;
    try { tq = gl.getExtension('EXT_disjoint_timer_query_webgl2'); } catch (_) { tq = null; }

    function timed() {
      if (!tq || !asked) return null;
      try {
        if (!gl.getQueryParameter(asked, gl.QUERY_RESULT_AVAILABLE)) return null;
        const ns = gl.getQueryParameter(asked, gl.QUERY_RESULT), off = gl.getParameter(tq.GPU_DISJOINT_EXT);
        gl.deleteQuery(asked); asked = null;
        return off ? null : ns / 1e6;
      } catch (_) { asked = null; return null; }
    }

    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
    function mul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function len(a) { return Math.hypot(a[0], a[1], a[2]); }
    function norm(a) { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    function rand(seed) { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

    function outline(K) {
      const M = 900, dense = [], far = [0];
      for (let i = 0; i <= M; i++) {
        const t = Math.PI * i / M;
        dense.push([Math.pow(Math.sin(t), 3), (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.55) / 16]);
        if (i) far.push(far[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
      }
      const half = [];
      for (let k = 0, i = 0; k <= K / 2; k++) {
        const want = far[M] * k / (K / 2);
        while (i < M - 1 && far[i + 1] < want) i++;
        const f = (want - far[i]) / Math.max(1e-9, far[i + 1] - far[i]);
        half.push([dense[i][0] + (dense[i + 1][0] - dense[i][0]) * f, dense[i][1] + (dense[i + 1][1] - dense[i][1]) * f]);
      }
      half[0][0] = 0; half[K / 2][0] = 0;

      for (let pass = 0; pass < 6; pass++) for (let k = 1; k < K / 2; k++) {
        const a = half[k - 1], b = half[k], c = half[k + 1], ex = c[0] - a[0], ey = c[1] - a[1], el = Math.hypot(ex, ey) || 1;
        const off = (ex * (b[1] - a[1]) - ey * (b[0] - a[0])) / el;
        if (off < .004) { b[0] -= (.004 - off) * ey / el; b[1] += (.004 - off) * ex / el; }
      }
      const out = half.slice();
      for (let k = K / 2 - 1; k > 0; k--) out.push([-half[k][0], half[k][1]]);
      return out;
    }

    function facets(K, cut, shape) {
      const sx = Math.sqrt(shape || 1), sy = 1 / sx, O = outline(K).map(function (o) { return [o[0] * sx, o[1] * sy]; }), mid = [0, .05 * sy], V = [], P = [];
      function ring(s, z) { const at = V.length; O.forEach(function (o) { V.push([mid[0] + (o[0] - mid[0]) * s, mid[1] + (o[1] - mid[1]) * s, z]); }); return at; }
      function band(a, b) { for (let k = 0; k < K; k++) { const k1 = (k + 1) % K; P.push([a + k, a + k1, b + k1, b + k]); } }
      function fan(a, tip) { for (let k = 0; k < K; k++) P.push([a + k, a + (k + 1) % K, tip]); }
      function halves(a) { const r = [], l = []; for (let k = 0; k <= K / 2; k++) { r.push(a + k); l.push(a + (K / 2 + k) % K); } P.push(r); P.push(l); }
      const girdle = ring(1, 0);
      let last = girdle;
      cut.front.forEach(function (r) { const next = ring(r[0], -r[1]); band(last, next); last = next; });
      if (cut.tip === null) halves(last); else { V.push([mid[0], mid[1], -cut.tip]); fan(last, V.length - 1); }
      last = girdle;
      cut.back.forEach(function (r) { const next = ring(r[0], r[1]); band(last, next); last = next; });
      V.push([mid[0], mid[1], cut.keel]); fan(last, V.length - 1);
      const centre = [mid[0], mid[1], 0];
      return { V: V, P: P.map(function (ix) {
        let n = norm(cross(sub(V[ix[1]], V[ix[0]]), sub(V[ix[2]], V[ix[0]])));
        let C = [0, 0, 0];
        ix.forEach(function (i) { C = add(C, V[i]); });
        C = mul(C, 1 / ix.length);
        if (dot(n, sub(C, centre)) < 0) { n = mul(n, -1); ix = ix.slice().reverse(); }
        return { ix: ix, n: n };
      }) };
    }

    const COLS = 3 + 24;
    let tex = null, count = 0, bound = 2, wide = 0, geo = null;
    function build(K, cut, thick, gap, bevel, shape) {
      const g = facets(K, cut, shape), edge = {};
      geo = g;
      g.P.forEach(function (p, i) { p.ix.forEach(function (a, k) { edge[a + ':' + p.ix[(k + 1) % p.ix.length]] = i; }); });
      const data = new Float32Array(g.P.length * COLS * 4);
      count = 0; bound = 0; wide = 0;
      g.V.forEach(function (v) { wide = Math.max(wide, Math.abs(v[0])); });
      g.P.forEach(function (plate, i) {
        const X = plate.ix.map(function (v) { return g.V[v]; }), n = plate.n, m = X.length, h = dot(n, X[0]), cuts = [];
        for (let k = 0; k < m; k++) {
          const a = X[k], e = sub(X[(k + 1) % m], a), L = len(e);
          if (L < 1e-6) continue;
          let w = cross(mul(e, 1 / L), n);
          const j = edge[plate.ix[(k + 1) % m] + ':' + plate.ix[k]];
          if (j !== undefined) {
            const other = cross(mul(e, -1 / L), g.P[j].n), d = sub(w, other), dl = len(d);
            if (dl > 1e-6 && dot(d, w) / dl > .26) w = mul(d, 1 / dl);
          }
          cuts.push([w, dot(w, a) - gap / 2]);
        }
        let C = [0, 0, 0], wide = 0, p = 0, over = 0;
        X.forEach(function (x) { C = add(C, x); });
        C = mul(C, 1 / m);
        X.forEach(function (x) { wide = Math.max(wide, len(sub(x, C))); });
        const o = count * COLS * 4, seed = rand(i * 9.13 + 8);
        function put(v, w) { const q = o + (3 + p) * 4; data[q] = v[0]; data[q + 1] = v[1]; data[q + 2] = v[2]; data[q + 3] = w; p++; }
        put(n, h);
        const u1 = norm(cross(n, [.31, .83, .46])), u2 = cross(n, u1);
        const ang = seed * 18.85, slant = Math.min(.05, .45 * thick / Math.max(wide, 1e-3)) * (.4 + .6 * rand(seed * 91 + 2));
        const inner = mul(norm(add(n, add(mul(u1, Math.cos(ang) * slant), mul(u2, Math.sin(ang) * slant)))), -1);
        put(inner, dot(inner, sub(C, mul(n, thick))));
        cuts.forEach(function (c) { put(c[0], c[1]); const un = dot(c[0], n); if (un > 0) over = Math.max(over, thick * un / Math.sqrt(Math.max(1e-4, 1 - un * un))); });
        if (bevel > 1e-4) cuts.forEach(function (c) {
          const un = dot(c[0], n), flat = Math.sqrt(Math.max(1e-9, 1 - un * un)), along = mul(sub(c[0], mul(n, un)), 1 / flat), e = (c[1] - h * un) / flat;
          put(mul(add(n, along), Math.SQRT1_2), (h + e - bevel) * Math.SQRT1_2);
        });
        const midAt = sub(C, mul(n, .6 * thick)), reach = Math.sqrt((wide + over) * (wide + over) + .81 * thick * thick) + 1e-3;
        data[o] = midAt[0]; data[o + 1] = midAt[1]; data[o + 2] = midAt[2]; data[o + 3] = reach;
        data[o + 4] = p; data[o + 5] = cuts.length; data[o + 6] = 0; data[o + 7] = seed;
        count++;
        bound = Math.max(bound, len(midAt) + reach);
      });
      if (tex) gl.deleteTexture(tex);
      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, COLS, count, 0, gl.RGBA, gl.FLOAT, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    let back = null;
    function behind(src) {
      if (!back) back = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, back);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    function draw(q) {
      if (!tex || gl.isContextLost()) return false;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u.uS, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, back); gl.uniform1i(u.uBack, 1);
      gl.uniform1i(u.uN, count);
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform1f(u.uT, q.t); gl.uniform1f(u.uYaw, q.yaw); gl.uniform1f(u.uPitch, q.pitch);
      gl.uniform1f(u.uBound, bound + .05); gl.uniform1f(u.uCam, q.cam); gl.uniform1f(u.uZb, q.zb);
      gl.uniform1f(u.uHer, back && q.bk ? 1 : 0);
      gl.uniform4fv(u.uBk, q.bk || [0, 0, 1, 1]);
      gl.uniform3fv(u.uTake, q.take);
      gl.uniform3fv(u.uInk, q.ink || [1, 0, 0]); gl.uniform1f(u.uDuo, q.duo ? 1 : 0); gl.uniform1f(u.uPrism, q.prism ? 1 : 0);
      gl.uniform1i(u.uEv, Math.max(2, Math.min(14, q.ev || 14)));
      const timing = !!(q.probe && tq && !asked);
      if (timing) { try { asked = gl.createQuery(); gl.beginQuery(tq.TIME_ELAPSED_EXT, asked); } catch (_) { asked = null; } }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (timing && asked) { try { gl.endQuery(tq.TIME_ELAPSED_EXT); } catch (_) { asked = null; } }
      return true;
    }

    function seen() {
      const w = canvas.width, h = canvas.height, px = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let n = 0, r = 0, g = 0, b = 0;
      for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200) { n++; r += px[i]; g += px[i + 1]; b += px[i + 2]; }
      const at = function (x, y) { return px[(y * w + x) * 4 + 3]; };
      return { glass: Math.round(n / (w * h) * 1000) / 1000, ink: n ? [Math.round(r / n), Math.round(g / n), Math.round(b / n)] : null, mid: at(w >> 1, h >> 1), corner: at(2, 2) };
    }
    return { gl: gl, build: build, behind: behind, draw: draw, seen: seen, timer: !!tq, timed: timed, plates: function () { return count; }, wide: function () { return wide; }, geo: function () { return geo; } };
  }
  const GEM_CUT = { front: [[.62, .24]], tip: null, back: [[.55, .3]], keel: .62 }, GEM_CAM = 3.8, GEM_FILL = GEM_CAM / 2.6;
  const GEM_MAY = 6;
  const GEM_LOOKS = { fine: [.06, .004, .008, .6], thick: [.2, .012, .022, 1] };
  const gem = { canvas: null, glass: null, lost: '', raf: 0, last: 0, tick: 0, over: 1.25, cost: 0, fast: 0, probes: [], probeAt: 0, settled: false, secAt: 0, secN: 0, rate: 0, tired: false, ev: 14, every: 30, costs: '', t0: 0, built: '', look: 'thick', turn: 0, nod: 0, stale: true, bk: null, size: 0, dirty: false, held: null, drawn: 0 };
  function aboutGemWanted() { return aboutWanted() && prefs.about.gem === 'on' && !gem.lost && aboutPanel.dataset.pPose === 'wide'; }
  function aboutGemSync() {
    if (!aboutPanel) return;
    const want = aboutGemWanted(), st = want ? 'on' : 'off', her = aboutPanel.querySelector(':scope > .p-pose');
    if (aboutPanel.dataset.pAboutGem !== st) aboutPanel.dataset.pAboutGem = st;
    if (!want && aboutPanel.dataset.pAboutSpace !== 'off') aboutPanel.dataset.pAboutSpace = 'off';
    if (!want || !her || !aboutOpen()) return;
    if (!gem.canvas) {
      const c = document.createElement('canvas');
      c.className = 'p-about-gem';
      c.setAttribute('aria-hidden', 'true');
      c.width = c.height = 16;
      let g = null;
      try { g = gemGlass(c); } catch (e) { g = { lost: String((e && e.message) || e) }; }
      if (!g || g.lost) { gem.lost = g ? g.lost : 'this browser cannot start WebGL2'; aboutPanel.dataset.pAboutGem = 'off'; return; }
      gem.canvas = c; gem.glass = g;
      c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (!alive) return; gem.lost = 'the browser took its drawing away'; aboutGemSync(); });
    }

    let last = her;
    while (last.nextElementSibling && last.nextElementSibling.classList.contains('p-pose')) last = last.nextElementSibling;
    if (gem.canvas.previousElementSibling !== last) last.after(gem.canvas);

    const cs = getComputedStyle(her), mid = parseFloat(cs.left), top = parseFloat(cs.top), w = parseFloat(cs.width), h = parseFloat(cs.height);
    if (!(isFinite(mid) && isFinite(top) && w > 0 && h > 0)) return;
    const k = prefs.about, gx = (+k.gx || 0) / 100, gy = (+k.gy || 0) / 100, S = Math.max(8, (+k.gs || 0) / 100 * h * GEM_FILL);
    const css = gem.canvas.style, put = function (p, v) { if (css[p] !== v) css[p] = v; };
    put('left', (mid - w / 2 + gx * w).toFixed(2) + 'px'); put('top', (top + gy * h).toFixed(2) + 'px'); put('width', S.toFixed(2) + 'px'); put('height', S.toFixed(2) + 'px');
    gem.size = S;
    gem.bk = [gx, gy, S / 2 / w, S / 2 / h];
    aboutMotePlace();
    aboutSpaceSync(mid, top, w, h);
    const look = GEM_LOOKS[k.gg] ? k.gg : 'thick', shape = Math.min(2, Math.max(.6, (+k.gp || 100) / 100)), key = look + ' ' + shape;
    if (gem.built !== key) { const L = GEM_LOOKS[look]; gem.glass.build(14, GEM_CUT, L[0], L[1], L[2], shape); gem.built = key; gem.look = look; }
    const costs = look + ' ' + k.gc;
    if (gem.costs !== costs) { gem.costs = costs; gem.tired = false; gem.ev = 14; gem.every = 30; gem.over = Math.max(gem.over, 1); gem.probes = []; gem.settled = false; }
    gem.dirty = true;
    if (!gem.raf) gem.raf = requestAnimationFrame(aboutGemTick);
  }
  function aboutGemTick(now) {
    gem.raf = 0;
    calmWatch();
    if (!alive || !gem.glass || !aboutOpen() || !aboutGemWanted()) return;
    if ((entry.phase === 'wait' || entry.phase === 'mote') && gem.held === null) return;
    const still = (calm.matches || gem.tired) && gem.held === null, her = aboutPanel.querySelector(':scope > .p-pose');

    const gap = gem.tick ? now - gem.tick : 0;
    if (gap > 0 && (!gem.fast || gap < gem.fast)) gem.fast = gap;
    gem.tick = now;
    const done = gem.glass.timed();
    if (done !== null) gem.probes.push(done);
    if (!still && gem.held === null) {
      if (gap > 250 || !gem.secAt) { gem.secAt = now; gem.secN = 0; }
      else if (++gem.secN && now - gem.secAt >= 1000) {
        const rate = gem.secN * 1000 / (now - gem.secAt), least = gem.over <= .5 && gem.ev <= 5 && gem.every >= 100;
        gem.rate = rate; gem.secAt = now; gem.secN = 0;
        if (gem.glass.timer) {  }
        else if (rate < 12 && least) { gem.tired = true; gem.dirty = true; }
        else if (rate < 20 && !least) { if (gem.over > .5) gem.over = .5; else if (gem.ev > 5) gem.ev = gem.ev > 10 ? 10 : gem.ev > 7 ? 7 : 5; else gem.every = gem.every < 60 ? 60 : 100; }
      }
    }
    if (gem.dirty || (!still && now - gem.last >= gem.every)) {
      if (!still && gem.held === null && gem.probes.length >= 3) {
        const c = gem.probes.slice().sort(function (a, b) { return a - b; })[1], least = gem.over <= .5 && gem.ev <= 5 && gem.every >= 100;
        const was = gem.over + ' ' + gem.ev + ' ' + gem.every;
        gem.cost = c; gem.probes = [];
        if (c > GEM_MAY * 2) {
          if (least) { if (c > GEM_MAY * 4) { gem.tired = true; gem.dirty = true; } }
          else if (gem.over > .5) gem.over = Math.max(.5, gem.over * Math.max(.5, Math.min(.85, Math.sqrt(GEM_MAY / c))));
          else if (gem.ev > 5) gem.ev = gem.ev > 10 ? 10 : gem.ev > 7 ? 7 : 5;
          else gem.every = gem.every < 60 ? 60 : 100;
        }
        else if (c > GEM_MAY) { if (gem.over > .5) gem.over = Math.max(.5, gem.over * .85); }
        else if (c < GEM_MAY * .4 && gem.ev >= 14 && gem.every <= 30 && gem.over < 1.5) gem.over = Math.min(1.5, gem.over * 1.15);
        gem.settled = was === gem.over + ' ' + gem.ev + ' ' + gem.every;
      }
      const px = Math.max(16, Math.min(1100, Math.round(gem.size * Math.min(2, window.devicePixelRatio || 1) * (still ? 1.5 : gem.over))));
      if (gem.canvas.width !== px) gem.canvas.width = gem.canvas.height = px;
      if (gem.stale && her && her.width) { try { gem.glass.behind(her); gem.stale = false; } catch (_) {} }
      if (!gem.t0) gem.t0 = now;
      const t = gem.held !== null ? gem.held : still ? 1.4 : (now - gem.t0) / 1000, L = GEM_LOOKS[gem.look] || GEM_LOOKS.thick, ink = prefs.about.red === 'hers' ? [210, 23, 36] : [228, 0, 27];
      const spin = Math.max(0, +prefs.about.gr || 0);
      gem.turn = still ? .2 : spin > 0 ? t * spin / 60 * 2 * Math.PI : .3 * Math.sin(t * .5);
      gem.nod = .06 * Math.sin(t * .37 + 1);
      const probe = !still && gem.held === null && (!gem.settled || gem.probes.length > 0 || now - gem.probeAt > 1500);
      const ok = gem.glass.draw({ t: t, yaw: gem.turn, pitch: gem.nod, cam: GEM_CAM, zb: 2, take: [1.05 * L[3], .2 * L[3], .5 * L[3]], bk: gem.stale ? null : gem.bk,
                                  ev: still ? 14 : gem.ev, duo: prefs.about.gc === 'red', prism: prefs.about.gc === 'prism', ink: [ink[0] / 255, ink[1] / 255, ink[2] / 255], probe: probe });
      if (!ok) return;
      if (probe) gem.probeAt = now;
      gem.last = now; gem.dirty = false; gem.drawn++;
      aboutSpaceKick(now, true);
    }
    if (!still && gem.held === null) gem.raf = requestAnimationFrame(aboutGemTick);
  }

  const GOLD = [255, 188, 60], GOLD_HOT = [255, 236, 186];
  const ENTRY = { form: 1900, tail: 800, grains: 150 };
  const entry = { phase: 'idle', run: 0, canvas: null, x: null, raf: 0, t0: 0, last: 0, M: 0, edges: null, edgesOf: '', pick: null, level: 1, form: 1, held: null, drawn: 0 };
  function aboutAny(v) { const q = Math.sin(v * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }
  function aboutStep(v, a, b) { const q = Math.max(0, Math.min(1, (v - a) / (b - a))); return q * q * (3 - 2 * q); }
  function aboutEntryWanted() { return aboutGemWanted() && prefs.about.entry !== 'plain' && !calm.matches; }

  function aboutEntrySet(phase) {
    entry.phase = phase;
    const at = phase === 'idle' ? 'plain' : phase === 'after' ? 'there' : phase;
    if (aboutPanel.dataset.pAboutGemIn !== at) aboutPanel.dataset.pAboutGemIn = at;
  }
  function aboutGemKick() { if (!gem.raf && gem.glass && aboutOpen()) gem.raf = requestAnimationFrame(aboutGemTick); }

  function aboutEntryEnd() {
    if (entry.raf) cancelAnimationFrame(entry.raf);
    entry.raf = 0; entry.held = null; entry.level = 1; entry.form = 1;
    aboutEntrySet(entry.phase === 'idle' ? 'idle' : 'there');
    if (gem.canvas && gem.canvas.style.opacity) gem.canvas.style.opacity = '';
    if (entry.canvas && entry.canvas.style.visibility) entry.canvas.style.visibility = '';
    gem.dirty = true; aboutGemKick();
    aboutSpaceKick();
  }

  function aboutEntryOpen(end) {
    entry.run++;
    if (entry.raf) cancelAnimationFrame(entry.raf);
    entry.raf = 0; entry.held = null;
    if (gem.canvas && gem.canvas.style.opacity) gem.canvas.style.opacity = '';
    if (entry.canvas && entry.canvas.style.visibility) entry.canvas.style.visibility = '';
    if (!aboutEntryWanted()) { aboutEntrySet('idle'); entry.level = 1; entry.form = 1; return; }
    aboutEntrySet('wait'); entry.level = 0; entry.form = 0;
    const run = entry.run, go = function () { if (alive && run === entry.run && aboutOpen()) aboutMoteStart(); };
    if (end > 0) {
      const tick = function () {
        if (!alive || run !== entry.run) return;
        const a = passAnim;
        if (!a || (a.currentTime !== null && +a.currentTime >= end)) later(go, 200); else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } else later(go, 520 * tNow() + 250);
  }
  function aboutEntryShut() {
    entry.run++;
    if (entry.raf) cancelAnimationFrame(entry.raf);
    entry.raf = 0; entry.held = null;
  }

  function aboutMotePlace() {
    if (!gem.canvas) return;
    if (!entry.canvas) {
      const c = document.createElement('canvas');
      c.className = 'p-about-mote';
      c.setAttribute('aria-hidden', 'true');
      c.width = c.height = 16;
      entry.canvas = c; entry.x = c.getContext('2d');
    }
    if (entry.canvas.previousElementSibling !== gem.canvas) gem.canvas.after(entry.canvas);
    const M = Math.max(220, Math.min(1000, gem.size * 2.6)), css = entry.canvas.style, put = function (p, v) { if (css[p] !== v) css[p] = v; };
    put('left', gem.canvas.style.left); put('top', gem.canvas.style.top); put('width', M.toFixed(2) + 'px'); put('height', M.toFixed(2) + 'px');
    entry.M = M;
  }
  function aboutMoteStart() {
    if (!aboutEntryWanted() || !gem.canvas || !entry.canvas) { aboutEntryEnd(); return; }
    aboutEntrySet('mote');
    entry.t0 = performance.now(); entry.last = 0;
    if (!entry.raf) entry.raf = requestAnimationFrame(aboutEntryTick);
  }
  function aboutEntryTick(now) {
    entry.raf = 0;
    if (!alive || !aboutOpen() || entry.phase === 'idle' || entry.phase === 'there' || entry.phase === 'wait') return;
    calmWatch();
    if (!aboutEntryWanted() || !entry.canvas || !gem.canvas) { aboutEntryEnd(); return; }
    const held = entry.held !== null, at = held ? entry.held : (now - entry.t0) / 1000, wait = Math.max(.2, +prefs.about.mw || 0);
    const p = (at - wait) * 1000 / ENTRY.form;
    if (p >= 1 + ENTRY.tail / ENTRY.form && !held) { aboutEntryEnd(); return; }
    const phase = p < 0 ? 'mote' : p < 1 ? 'form' : 'after';
    if (phase !== entry.phase) { aboutEntrySet(phase); if (phase !== 'mote') { gem.dirty = true; aboutGemKick(); } }
    const shown = phase === 'form' ? aboutStep(p, .45, .92).toFixed(3) : '';
    if (gem.canvas.style.opacity !== shown) gem.canvas.style.opacity = shown;

    const flash = Math.exp(-Math.pow((p - .62) / .16, 2));
    entry.level = p < 0 ? .6 * aboutStep(at, 0, .9) * (.9 + .1 * Math.sin(at * 7.3) * Math.sin(at * 3.1 + 1)) : Math.min(1.6, .6 + .4 * aboutStep(p, .25, .85) + .5 * flash);
    entry.form = p < 0 ? 0 : aboutStep(p, .4, .95);
    if (held || now - entry.last >= 15) { aboutEntryDraw(at, p); entry.last = now; aboutSpaceKick(held ? undefined : now); }
    if (!held) entry.raf = requestAnimationFrame(aboutEntryTick);
  }

  function aboutEntryEdges() {
    const geo = gem.glass && gem.glass.geo();
    if (!geo) return null;
    if (entry.edgesOf === gem.built && entry.edges) return geo;
    const seen = {}, edges = [], far = [];
    let sum = 0;
    geo.P.forEach(function (pl) { pl.ix.forEach(function (a, k) {
      const b = pl.ix[(k + 1) % pl.ix.length], key = Math.min(a, b) + ':' + Math.max(a, b);
      if (seen[key]) return;
      seen[key] = 1;
      const A = geo.V[a], B = geo.V[b];
      sum += Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
      edges.push([a, b]); far.push(sum);
    }); });
    entry.edges = edges; entry.edgesOf = gem.built;
    entry.pick = [];
    for (let i = 0; i < ENTRY.grains; i++) { const want = aboutAny(i * 1.37 + 2) * sum; let e = 0; while (e < far.length - 1 && far[e] < want) e++; entry.pick.push(e); }
    return geo;
  }

  function gemLens(yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return function (X) {
      const x = cy * X[0] - sy * X[2], y = sy * sp * X[0] + cp * X[1] + cy * sp * X[2], z = sy * cp * X[0] - sp * X[1] + cy * cp * X[2], k = 2.6 / (GEM_CAM + z);
      return [x * k, -y * k];
    };
  }

  function aboutEntryDraw(at, p) {
    const c = entry.canvas, x = entry.x, S = gem.size, M = entry.M;
    if (!c || !x || !(S > 0) || !(M > 0)) return;
    const px = Math.max(64, Math.min(1400, Math.round(M * Math.min(1.5, window.devicePixelRatio || 1))));
    if (c.width !== px) c.width = c.height = px;
    if (c.style.visibility !== 'visible') c.style.visibility = 'visible';
    const k = px / M, rgba = function (q, a) { return 'rgba(' + q[0] + ',' + q[1] + ',' + q[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')'; };
    const glow = function (cx, cy, r, q, a) {
      if (a <= .004 || r <= 0) return;
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, rgba(q, a)); g.addColorStop(.3, rgba(q, a * .42)); g.addColorStop(1, rgba(q, 0));
      x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    };
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, px, px);
    x.globalCompositeOperation = 'lighter';
    x.setTransform(k, 0, 0, k, px / 2, px / 2);
    const f = Math.max(0, p), born = aboutStep(at, 0, .8), gather = aboutStep(f, 0, .5), gone = 1 - aboutStep(f, .45, .8);

    const mx = (Math.sin(at * .9) * 3.2 + Math.sin(at * 2.3 + 1) * 1.1) * S / 100 * (1 - gather), my = (Math.sin(at * 1.3 + 2) * 2.8 + Math.cos(at * .7) * 1.6) * S / 100 * (1 - gather);
    const a0 = born * gone * (.86 + .14 * Math.sin(at * 9.1) * Math.sin(at * 3.7 + 1));
    if (a0 > .004) {
      glow(mx, my, S * (.42 + .5 * gather), GOLD, .16 * a0);
      glow(mx, my, S * (.16 + .2 * gather), GOLD, .55 * a0);
      glow(mx, my, S * .05 * (1 + gather), GOLD_HOT, .95 * a0);
      for (let i = 0; i < 5; i++) {
        const base = i * 1.2566 + .5 * Math.sin(at * .33 + i * 2.1) + at * .12, len = S * (.3 + .1 * Math.sin(at * .6 + i * 2)) * born * (1 - gather), pts = [];
        if (len < 2) continue;
        for (let j = 0; j <= 18; j++) {
          const s = j / 18, bend = base + 1.3 * s * Math.sin(at * .5 + i * 1.7), wave = len * .16 * s * Math.sin(s * 5.2 - at * 1.7 + i * 1.3), cx = Math.cos(bend), cy = Math.sin(bend);
          pts.push([mx + cx * s * len - cy * wave, my + cy * s * len + cx * wave - s * s * len * .38, Math.pow(1 - s, .7)]);
        }
        dataStroke(x, pts, S * .04, rgba(GOLD, .34 * a0), 0, 0);
        dataStroke(x, pts.slice(0, 11), S * .013, rgba(GOLD_HOT, .6 * a0), 0, 0);
      }
      for (let i = 0; i < 16; i++) {
        const L = 1.7, age = at - i / 16 * L;
        if (age < 0) continue;
        const cyc = Math.floor(age / L), a = age - cyc * L, r1 = aboutAny(i * 7.3 + cyc * 13.7), r2 = aboutAny(i * 3.1 + cyc * 5.9 + 4), r3 = aboutAny(i * 11.9 + cyc * 2.3 + 9);
        const ang = r1 * 6.2832 + (r2 - .5) * 2.2 * a, far = S * (.1 + .3 * r3) * (1 - Math.exp(-2.2 * a));
        glow(mx + Math.cos(ang) * far, my + Math.sin(ang) * far - a * a * S * .05, S * (.014 + .014 * r2), GOLD_HOT, .9 * Math.min(1, a / .12) * Math.pow(1 - a / L, 1.4) * a0);
      }
    }
    if (f <= 0) { entry.drawn++; return; }

    const geo = aboutEntryEdges();
    if (geo) {
      const lens = gemLens(gem.turn, gem.nod), half = S / 2, P2 = geo.V.map(function (v) { const q = lens(v); return [q[0] * half, q[1] * half]; });
      const wire = aboutStep(f, .2, .58) * (1 - aboutStep(f, .62, .98));
      if (wire > .004) {
        x.beginPath();
        entry.edges.forEach(function (e) { x.moveTo(P2[e[0]][0], P2[e[0]][1]); x.lineTo(P2[e[1]][0], P2[e[1]][1]); });
        x.lineJoin = x.lineCap = 'round';
        x.strokeStyle = rgba(GOLD, .16 * wire); x.lineWidth = 5; x.stroke();
        x.strokeStyle = rgba(GOLD_HOT, .7 * wire); x.lineWidth = 1.2; x.stroke();
      }
      glow(0, 0, S * (.5 + .5 * f), GOLD, .5 * Math.exp(-Math.pow((f - .62) / .16, 2)));
      for (let i = 0; i < ENTRY.grains; i++) {
        const r1 = aboutAny(i * 1.37 + 2), r2 = aboutAny(i * 2.91 + 5), r3 = aboutAny(i * 4.33 + 7), r4 = aboutAny(i * 7.77 + 1), e = entry.edges[entry.pick[i]];
        const tx = P2[e[0]][0] + (P2[e[1]][0] - P2[e[0]][0]) * r2, ty = P2[e[0]][1] + (P2[e[1]][1] - P2[e[0]][1]) * r2, q = (f - r3 * .38) / .34, rel = .64 + r4 * .2;
        if (q <= 0) continue;
        let gx, gy, al, tail = null;
        if (f < rel) {
          const qq = Math.min(1, q), ez = qq * qq * (3 - 2 * qq), R0 = S * (.55 + .6 * r1), ta = Math.atan2(ty, tx), tr = Math.hypot(tx, ty), sw = (r4 - .5) * 5.2;
          const pos = function (z) { const ang = ta + (1 - z) * (1 - z) * sw, rad = R0 + (tr - R0) * z; return [Math.cos(ang) * rad, Math.sin(ang) * rad]; };
          const A = pos(ez);
          gx = A[0]; gy = A[1]; al = Math.min(1, q / .15);
          if (qq < 1) tail = pos(Math.max(0, ez - .04));
        } else {
          const d = (f - rel) / .5, out = Math.hypot(tx, ty) || 1;
          if (d >= 1) continue;
          gx = tx + tx / out * S * .22 * d + Math.sin(d * 5 + i) * S * .02; gy = ty + ty / out * S * .22 * d - d * d * S * .3; al = Math.pow(1 - d, 1.5);
        }
        if (tail) { x.strokeStyle = rgba(GOLD, .42 * al); x.lineWidth = .7 + .8 * r3; x.beginPath(); x.moveTo(tail[0], tail[1]); x.lineTo(gx, gy); x.stroke(); }
        glow(gx, gy, 2.4 + 2.8 * r3, GOLD_HOT, .95 * al);
      }
    }
    entry.drawn++;
  }

  function aboutEntrySeen() {
    const c = entry.canvas;
    if (!c || !entry.x || c.width < 32) return null;
    const d = entry.x.getImageData(0, 0, c.width, c.height).data;
    let n = 0, r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 24) { n++; r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    return { lit: Math.round(n / (d.length / 4) * 10000) / 10000, ink: n ? [Math.round(r / n), Math.round(g / n), Math.round(b / n)] : null, mid: d[((c.height >> 1) * c.width + (c.width >> 1)) * 4 + 3] };
  }

  function gemThrow(geo, etas, N) {
    const V = geo.V, F = geo.P.map(function (pl) { const X = pl.ix.map(function (i) { return V[i]; }), n = pl.n; return { X: X, n: n, h: n[0] * X[0][0] + n[1] * X[0][1] + n[2] * X[0][2] }; });
    const dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
    const norm = function (a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const O = [0, 0, 0];
    V.forEach(function (v) { O[0] += v[0] / V.length; O[1] += v[1] / V.length; O[2] += v[2] / V.length; });

    function leave(o, d) {
      let best = -1, far = 1e9;
      for (let i = 0; i < F.length; i++) {
        const f = F[i], dn = dot(f.n, d);
        if (dn < 1e-6) continue;
        const t = (f.h - dot(f.n, o)) / dn;
        if (t < 1e-5 || t >= far) continue;
        const q = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t], X = f.X;
        let inside = true;
        for (let k = 0; k < X.length && inside; k++) {
          const a = X[k], b = X[(k + 1) % X.length];
          if (dot(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [q[0] - a[0], q[1] - a[1], q[2] - a[2]]), f.n) < -1e-6) inside = false;
        }
        if (inside) { best = i; far = t; }
      }
      return best < 0 ? null : { f: best, t: far };
    }
    const mid = etas.length >> 1, bundles = {};
    let sent = 0;
    function step(count) {
     const end = Math.min(N, sent + count);
     for (let i = sent; i < end; i++) {
      const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996323;
      let d = [Math.cos(a) * r, y, Math.sin(a) * r], o = O, w = 1, key = '';
      for (let b = 0; b < 5; b++) {
        const hit = leave(o, d);
        if (!hit) break;
        const n = F[hit.f].n, ci = dot(n, d), q = [o[0] + d[0] * hit.t, o[1] + d[1] * hit.t, o[2] + d[2] * hit.t], e0 = etas[mid], s0 = e0 * e0 * (1 - ci * ci);
        key += (b ? '>' : '') + hit.f;
        if (s0 < 1) {
          const R = .04 + .96 * Math.pow(1 - Math.sqrt(1 - s0), 5);
          const outs = etas.map(function (e) { const s = e * e * (1 - ci * ci); if (s >= 1) return null; const k = Math.sqrt(1 - s) - e * ci; return [e * d[0] + k * n[0], e * d[1] + k * n[1], e * d[2] + k * n[2]]; });
          (bundles[key] = bundles[key] || []).push({ d: outs, w: w * (1 - R) });
          if (R < .12) break;
          w *= R;
        }
        if (w < .03) break;
        d = [d[0] - 2 * ci * n[0], d[1] - 2 * ci * n[1], d[2] - 2 * ci * n[2]];
        o = [q[0] - n[0] * 1e-4, q[1] - n[1] * 1e-4, q[2] - n[2] * 1e-4];
      }
     }
     sent = end;
     return sent >= N;
    }

    function hull(pts) {
      pts.sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; });
      const turn = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, lo = [], hi = [];
      pts.forEach(function (p) { while (lo.length >= 2 && turn(lo[lo.length - 2], lo[lo.length - 1], p) <= 1e-9) lo.pop(); lo.push(p); });
      pts.slice().reverse().forEach(function (p) { while (hi.length >= 2 && turn(hi[hi.length - 2], hi[hi.length - 1], p) <= 1e-9) hi.pop(); hi.push(p); });
      lo.pop(); hi.pop();
      const H = lo.concat(hi);
      while (H.length > 10) {
        let least = 0, by = 1e9;
        for (let k = 0; k < H.length; k++) { const a = H[(k + H.length - 1) % H.length], b = H[k], c = H[(k + 1) % H.length], area = Math.abs(turn(a, b, c)); if (area < by) { by = area; least = k; } }
        H.splice(least, 1);
      }
      return H;
    }
    function beams() {
    const beams = [];
    Object.keys(bundles).forEach(function (key) {
      const B = bundles[key];
      if (B.length < 10) return;
      const ch = etas.map(function (_, c) {
        let m = [0, 0, 0], sum = 0, n = 0;
        B.forEach(function (r) { const d = r.d[c]; if (!d) return; m[0] += d[0] * r.w; m[1] += d[1] * r.w; m[2] += d[2] * r.w; sum += r.w; n++; });
        if (n < 10) return null;
        m = norm(m);
        const u = norm(cross(m, Math.abs(m[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), v = cross(m, u), pts = [];
        B.forEach(function (r) { const d = r.d[c]; if (!d) return; const z = dot(d, m); if (z > .3) pts.push([dot(d, u) / z, dot(d, v) / z]); });
        if (pts.length < 10) return null;
        const H = hull(pts);
        if (H.length < 3) return null;
        let area = 0;
        H.forEach(function (p, i) { const q = H[(i + 1) % H.length]; area += p[0] * q[1] - q[0] * p[1]; });
        area = Math.abs(area) / 2;
        if (area < 2e-5) return null;
        return { dirs: H.map(function (p) { return norm([m[0] + u[0] * p[0] + v[0] * p[1], m[1] + u[1] * p[0] + v[1] * p[1], m[2] + u[2] * p[0] + v[2] * p[1]]); }), gain: Math.min(4, sum / N * 12.566 / area), flux: sum / N, mid: m };
      });
      if (!ch[mid]) return;
      beams.push({ ch: ch, flux: ch[mid].flux, gain: ch[mid].gain, turns: key.split('>').length - 1 });
    });
    beams.sort(function (a, b) { return b.flux - a.flux; });
    return beams;
    }
    return { step: step, beams: beams };
  }

  const SPACE = { z0: 2.4, gz: .22, near: .3, rays: 9000, chunk: 1000, keep: 140, amb: .1, gain: 1.2, least: .45, cap: .6, room: 4, tone: .6, glow: .12, lit: 2.4, stroke: 3.4, wide: 30, pool: 8, fine: .5, prism: [1.488, 1.5, 1.512] };
  const space = { canvas: null, gl: null, lost: '', g: null, lines: null, cam: null, key: '', sized: '', beams: null, beamsOf: '', job: null, jobOf: '', jobT: 0, raf: 0, dirty: false, last: 0, every: 33, ms: 0, cost: 0, asked: null, drawn: 0, patches: 0, corners: 0, verts: new Float32Array(5 * 3 * 2048) };
  function aboutSpaceWanted() { return aboutGemWanted() && prefs.about.space === 'on' && !space.lost; }
  function aboutLightInk() { const l = prefs.about.light; return l === 'white' ? [255, 242, 226] : l === 'red' ? (prefs.about.red === 'hers' ? [240, 40, 54] : [255, 30, 52]) : [255, 170, 50]; }

  function gemTurn(yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return function (X) { return [cy * X[0] - sy * X[2], sy * sp * X[0] + cp * X[1] + cy * sp * X[2], sy * cp * X[0] - sp * X[1] + cy * cp * X[2]]; };
  }

  function aboutSpaceGl() {
    const c = space.canvas;
    let gl = null;
    try { gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); } catch (_) { gl = null; }
    if (!gl) { space.lost = 'no WebGL2 for the place'; return false; }
    function program(vs, fs) {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { const sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh); gl.attachShader(p, sh); });
      gl.linkProgram(p);
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
    }
    const add = program(
      '#version 300 es\nin vec2 aAt; in vec3 aAmt; uniform vec2 uSize; out vec3 vAmt;\nvoid main() { vAmt = aAmt; gl_Position = vec4(aAt.x / uSize.x * 2. - 1., 1. - aAt.y / uSize.y * 2., 0., 1.); }',
      '#version 300 es\nprecision mediump float; in vec3 vAmt; out vec4 o;\nvoid main() { o = vec4(vAmt, 1.); }');
    const lay = program(
      '#version 300 es\nout vec2 vUv;\nvoid main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vUv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }',
      '#version 300 es\nprecision highp float; in vec2 vUv; out vec4 o;\n' +
      'uniform sampler2D uLight, uLines, uPool; uniform vec3 uInk, uRed; uniform vec2 uPoolUv; uniform float uPlain, uLevel, uShow, uRoom, uTone, uGlow, uLit;\n' +
      'void main() {\n' +
      '  float pool = texture(uPool, vec2(vUv.x * uPoolUv.x, 1. - (1. - vUv.y) * uPoolUv.y)).r;\n' +
      '  vec3 thrown = texture(uLight, vUv).rgb * uRoom * pool;\n' +
      '  float bare = uPlain * pool;\n' +
      '  vec3 c = uInk * min(vec3(1.), (1. - exp(-thrown * uTone)) + (1. - exp(-bare * uTone)) * uGlow);\n' +
      '  float ln = texture(uLines, vUv).r;\n' +
      '  c += uRed * ln * (uShow + (1. - uShow) * (1. - exp(-((thrown.r + thrown.g + thrown.b) / 6. + uLevel * pool) * uLit)));\n' +
      '  c = min(c, vec3(1.));\n' +
      '  o = vec4(c, max(c.r, max(c.g, c.b)));\n' +
      '}');
    if (!add || !lay) { space.lost = 'the place\'s programs did not build'; return false; }
    const g = { add: add, lay: lay, u: {}, vaoAdd: gl.createVertexArray(), vaoLay: gl.createVertexArray(), vbo: gl.createBuffer(), lw: 0, lh: 0, light: null, fbo: null, many: null, manyFbo: null, tLines: gl.createTexture(), tPool: gl.createTexture(), tq: null };
    ['uSize'].forEach(function (n) { g.u[n] = gl.getUniformLocation(add, n); });
    ['uLight', 'uLines', 'uPool', 'uPoolUv', 'uInk', 'uRed', 'uPlain', 'uLevel', 'uShow', 'uRoom', 'uTone', 'uGlow', 'uLit'].forEach(function (n) { g.u[n] = gl.getUniformLocation(lay, n); });
    gl.bindVertexArray(g.vaoAdd);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.vbo);
    const at = gl.getAttribLocation(add, 'aAt'), amt = gl.getAttribLocation(add, 'aAmt');
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(amt); gl.vertexAttribPointer(amt, 3, gl.FLOAT, false, 20, 8);
    gl.bindVertexArray(null);
    [g.tLines, g.tPool].forEach(function (t) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    });
    try { g.tq = gl.getExtension('EXT_disjoint_timer_query_webgl2'); } catch (_) { g.tq = null; }
    space.gl = gl; space.g = g; space.sized = ''; space.asked = null;
    return true;
  }

  function aboutSpaceSize(cw, ch) {
    const gl = space.gl, g = space.g, pw = Math.max(8, Math.round(cw * SPACE.fine)), ph = Math.max(8, Math.round(ch * SPACE.fine)), key = pw + 'x' + ph;
    g.lw = pw; g.lh = ph;
    if (space.sized === key) return;
    space.sized = key;
    [g.light, g.many].forEach(function (o, i) { if (o) { if (i) gl.deleteRenderbuffer(o); else gl.deleteTexture(o); } });
    [g.fbo, g.manyFbo].forEach(function (o) { if (o) gl.deleteFramebuffer(o); });
    g.many = g.manyFbo = null;
    g.light = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, g.light);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, pw, ph);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    g.fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, g.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, g.light, 0);
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) | 0);
    if (n > 1) {
      g.many = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, g.many);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, pw, ph);
      g.manyFbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, g.manyFbo);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, g.many);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { gl.deleteFramebuffer(g.manyFbo); gl.deleteRenderbuffer(g.many); g.many = g.manyFbo = null; }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  function aboutSpaceSync(mid, top, w, h) {
    if (!aboutPanel) return;
    const her = aboutPanel.querySelector(':scope > .p-pose');
    let want = aboutSpaceWanted();
    if (want && her && aboutOpen() && h > 0 && !space.canvas) {
      const c = document.createElement('canvas');
      c.className = 'p-about-space';
      c.setAttribute('aria-hidden', 'true');
      c.width = c.height = 16;
      c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); space.gl = null; space.g = null; });
      c.addEventListener('webglcontextrestored', function () { if (!alive || space.canvas !== c) return; space.key = ''; aboutGemSync(); });
      space.canvas = c;
      space.lines = document.createElement('canvas');
      if (!aboutSpaceGl()) want = false;
    }
    const st = want ? 'on' : 'off';
    if (aboutPanel.dataset.pAboutSpace !== st) aboutPanel.dataset.pAboutSpace = st;
    if (!want || !her || !aboutOpen() || !(h > 0) || !space.canvas) return;
    if (!space.gl && !aboutSpaceGl()) { aboutPanel.dataset.pAboutSpace = 'off'; return; }
    if (space.canvas.nextElementSibling !== her) her.before(space.canvas);
    const k = prefs.about, W = window.innerWidth, H = window.innerHeight, line = k.place === 'line';
    const q = Math.min(1.25, window.devicePixelRatio || 1, Math.sqrt(2.4e6 / Math.max(1, W * H)));
    const key = [W, H, q.toFixed(3), mid.toFixed(1), top.toFixed(1), w.toFixed(1), h.toFixed(1), k.sd, k.sw, k.se, k.gx, k.gy, k.place].join(' ');
    if (space.key !== key) {
      space.key = key;
      const css = space.canvas.style, gl = space.gl, g = space.g;
      css.left = '0px'; css.width = W + 'px'; css.height = H + 'px';
      const pw = Math.max(16, Math.round(W * q)), ph = Math.max(16, Math.round(H * q));
      space.canvas.width = pw; space.canvas.height = ph;
      aboutSpaceSize(pw, ph);
      const e = Math.max(.02, (+k.se || 0) / 100), D = Math.max(.3, (+k.sd || 0) / 100), Wd = line ? SPACE.wide : Math.max(.2, (+k.sw || 0) / 100), Z0 = SPACE.z0, f = h * Z0, feet = top + h * .996, hy = feet - e * h, zn = SPACE.near - Z0;
      const G = [((+k.gx || 0) / 100 - .5) * w / h, (feet - (top + (+k.gy || 0) / 100 * h)) / h, -SPACE.gz];
      const to = function (X, Y, Z) { const zc = Z + Z0; return [(mid + X * f / zc) * q, (hy - (Y - e) * f / zc) * q]; };

      const sides = [
        { name: 'floor', n: [0, 1, 0], h: 0, at: function (sx, sy) { if (sy <= hy + .5) return null; const zc = e * f / (sy - hy), X = (sx - mid) * zc / f; return zc - Z0 > D || Math.abs(X) > Wd ? null : [X, 0, zc - Z0]; } },
        { name: 'back', n: [0, 0, 1], h: D, at: function (sx, sy) { const zc = D + Z0, X = (sx - mid) * zc / f, Y = e - (sy - hy) * zc / f; return Y < 0 || Math.abs(X) > Wd ? null : [X, Y, D]; } },
        { name: 'right', n: [1, 0, 0], h: Wd, at: function (sx, sy) { if (sx <= mid + .5) return null; const zc = Wd * f / (sx - mid), Y = e - (sy - hy) * zc / f; return Y < 0 || zc - Z0 > D ? null : [Wd, Y, zc - Z0]; } },
        { name: 'left', n: [1, 0, 0], h: -Wd, at: function (sx, sy) { if (sx >= mid - .5) return null; const zc = -Wd * f / (sx - mid), Y = e - (sy - hy) * zc / f; return Y < 0 || zc - Z0 > D ? null : [-Wd, Y, zc - Z0]; } }];

      const step = SPACE.pool, nx = Math.ceil(pw / step) + 1, ny = Math.ceil(ph / step) + 1, pool = new Uint8Array(nx * ny), seen = {};
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const sx = (i + .5) * step / q, sy = (j + .5) * step / q;
        let a = 0;
        for (let s = 0; s < 4; s++) {
          const S = sides[s], P = S.at(sx, sy);
          if (!P) continue;
          const lx = P[0] - G[0], ly = P[1] - G[1], lz = P[2] - G[2], r2 = lx * lx + ly * ly + lz * lz;
          a = Math.min(1, 1.9 * Math.pow(Math.abs(S.n[0] * lx + S.n[1] * ly + S.n[2] * lz) / Math.sqrt(r2), .7) / (Math.pow(r2, .65) + 1));
          seen[S.name] = 1;
          break;
        }
        pool[(ny - 1 - j) * nx + i] = Math.round(a * 255);
      }
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.bindTexture(gl.TEXTURE_2D, g.tPool);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, nx, ny, 0, gl.RED, gl.UNSIGNED_BYTE, pool);
      space.cam = { q: q, pw: pw, ph: ph, z0: Z0, zn: zn, D: D, W: Wd, e: e, f: f, mid: mid, hy: hy, G: G, to: to, sides: sides, seen: seen, line: line, uv: [pw / (nx * step), ph / (ny * step)] };
      aboutSpaceLines(space.cam);
    }
    aboutSpaceKick();
  }

  function aboutSpaceLines(cam) {
    const c = space.lines, gl = space.gl, g = space.g;
    c.width = cam.pw; c.height = cam.ph;
    const x = c.getContext('2d'), to = cam.to, D = cam.D, W = cam.W, zn = cam.zn + .12, zc = D + cam.z0;
    x.fillStyle = '#000';
    x.fillRect(0, 0, cam.pw, cam.ph);
    function line(A, B, wt, t0, t1) {
      const pts = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12, Z = A[2] + (B[2] - A[2]) * t, p = to(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, Z); pts.push([p[0], p[1], Math.min(2.2, cam.z0 / (Z + cam.z0)) * (.72 + .28 * Math.sin(Math.PI * t))]); }
      dataStroke(x, pts, SPACE.stroke * cam.q * wt, '#fff', t0, t1);
    }
    if (cam.line) {
      const pad = 80 / cam.q, X0 = (-pad - cam.mid) * zc / cam.f, X1 = (cam.pw / cam.q + pad - cam.mid) * zc / cam.f;
      line([X0, 0, D], [X1, 0, D], 2, 0, 0);
    } else {
      const top = cam.e + (cam.hy + 40) * zc / cam.f;
      line([-W, 0, D], [W, 0, D], 2, .04, .04);
      [-W, W].forEach(function (X) { line([X, 0, D], [X, 0, zn], 1.5, .05, 0); line([X, 0, D], [X, top, D], 2, .04, 0); });
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.bindTexture(gl.TEXTURE_2D, g.tLines);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }

  function aboutSpaceBeams() {
    if (!gem.glass || !gem.built) return;
    const prism = prefs.about.gc === 'prism', key = gem.built + (prism ? ' prism' : '');
    if (space.beamsOf === key || space.jobT) return;
    if (!space.job || space.jobOf !== key) { const geo = gem.glass.geo(); if (!geo) return; space.job = gemThrow(geo, prism ? SPACE.prism : [1.5], SPACE.rays); space.jobOf = key; }
    space.jobT = later(function () {
      space.jobT = 0;
      if (!alive || !space.job) return;
      if (space.job.step(SPACE.chunk)) { space.beams = space.job.beams().slice(0, SPACE.keep); space.beamsOf = space.jobOf; space.job = null; aboutSpaceKick(); }
      else aboutSpaceBeams();
    }, space.beams ? 30 : 4);
  }

  function aboutSpacePatch(cam, S, dirs) {
    const G = cam.G, n = S.n, far = S.h - (n[0] * G[0] + n[1] * G[1] + n[2] * G[2]), sg = far < 0 ? -1 : 1, poly = [];
    for (let i = 0; i < dirs.length; i++) {
      const a = dirs[i], b = dirs[(i + 1) % dirs.length], da = sg * (n[0] * a[0] + n[1] * a[1] + n[2] * a[2]) - .03, db = sg * (n[0] * b[0] + n[1] * b[1] + n[2] * b[2]) - .03;
      if (da >= 0) poly.push(a);
      if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); poly.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); }
    }
    if (poly.length < 3) return null;
    let pts = poly.map(function (d) { const t = far / (n[0] * d[0] + n[1] * d[1] + n[2] * d[2]); return [G[0] + d[0] * t, G[1] + d[1] * t, G[2] + d[2] * t]; });

    const cuts = S.name === 'floor' ? [[2, -1, cam.D], [0, -1, cam.W], [0, 1, cam.W]] : S.name === 'back' ? [[1, 1, 0], [0, -1, cam.W], [0, 1, cam.W]] : [[1, 1, 0], [2, -1, cam.D]];
    cuts.push([2, 1, -cam.zn]);
    for (let c = 0; c < cuts.length && pts.length >= 3; c++) {
      const ax = cuts[c][0], sgn = cuts[c][1], lim = cuts[c][2], next = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], da = sgn * a[ax] + lim, db = sgn * b[ax] + lim;
        if (da >= 0) next.push(a);
        if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); next.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); }
      }
      pts = next;
    }
    if (pts.length < 3) return null;
    const out = pts.map(function (p) { return cam.to(p[0], p[1], p[2]); });
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    out.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    return x1 < 0 || y1 < 0 || x0 > cam.pw || y0 > cam.ph ? null : out;
  }

  function aboutSpaceDraw() {
    const gl = space.gl, g = space.g, cam = space.cam;
    if (!gl || !g || !cam) return;
    const k = prefs.about, ink = aboutLightInk(), red = k.red === 'hers' ? [210, 23, 36] : [228, 0, 27];
    const level = Math.max(0, entry.level) * Math.max(0, +k.sb || 0) / 100, form = k.thrown === 'off' ? 0 : entry.form, prism = k.gc === 'prism';
    const beams = level > .003 && form > .003 && space.beams && space.beamsOf === gem.built + (prism ? ' prism' : '') ? space.beams : null;
    const plain = level * (beams ? (1 - form) + form * SPACE.amb : 1);
    let n = 0, patches = 0, v = space.verts;
    if (beams) {
      const turn = gemTurn(gem.turn, gem.nod), three = beams[0].ch.length === 3;
      for (let i = 0; i < beams.length; i++) {
        const a = level * form * beams[i].gain * SPACE.gain;
        if (a < SPACE.least) continue;
        const amt = Math.min(SPACE.cap, a) / SPACE.room, chs = beams[i].ch;
        for (let ci = 0; ci < chs.length; ci++) {
          if (!chs[ci]) continue;
          const dirs = chs[ci].dirs.map(turn);
          for (let s = 0; s < 4; s++) {
            const P = aboutSpacePatch(cam, cam.sides[s], dirs);
            if (!P) continue;
            if ((n + (P.length - 2) * 3) * 5 > v.length) { const more = new Float32Array(v.length * 2); more.set(v); v = space.verts = more; }
            for (let j = 1; j < P.length - 1; j++) [P[0], P[j], P[j + 1]].forEach(function (p) {
              const o = n * 5;
              v[o] = p[0]; v[o + 1] = p[1]; v[o + 2] = !three || ci === 0 ? amt : 0; v[o + 3] = !three || ci === 1 ? amt : 0; v[o + 4] = !three || ci === 2 ? amt : 0;
              n++;
            });
            patches++;
          }
        }
      }
    }
    if (space.asked && g.tq) {
      try {
        if (gl.getQueryParameter(space.asked, gl.QUERY_RESULT_AVAILABLE)) {
          const ns = gl.getQueryParameter(space.asked, gl.QUERY_RESULT), off = gl.getParameter(g.tq.GPU_DISJOINT_EXT);
          gl.deleteQuery(space.asked); space.asked = null;
          if (!off) space.cost = ns / 1e6;
        }
      } catch (_) { space.asked = null; }
    }
    let timing = !!(g.tq && !space.asked && space.drawn % 20 === 5);
    if (timing) { try { space.asked = gl.createQuery(); gl.beginQuery(g.tq.TIME_ELAPSED_EXT, space.asked); } catch (_) { space.asked = null; timing = false; } }
    gl.bindFramebuffer(gl.FRAMEBUFFER, g.manyFbo || g.fbo);
    gl.viewport(0, 0, g.lw, g.lh);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (n) {
      gl.useProgram(g.add);
      gl.uniform2f(g.u.uSize, cam.pw, cam.ph);
      gl.bindVertexArray(g.vaoAdd);
      gl.bindBuffer(gl.ARRAY_BUFFER, g.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, v.subarray(0, n * 5), gl.DYNAMIC_DRAW);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.drawArrays(gl.TRIANGLES, 0, n);
      gl.disable(gl.BLEND);
    }
    if (g.manyFbo) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, g.manyFbo);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, g.fbo);
      gl.blitFramebuffer(0, 0, g.lw, g.lh, 0, 0, g.lw, g.lh, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cam.pw, cam.ph);
    gl.useProgram(g.lay);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.light); gl.uniform1i(g.u.uLight, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, g.tLines); gl.uniform1i(g.u.uLines, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, g.tPool); gl.uniform1i(g.u.uPool, 2);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform3f(g.u.uInk, ink[0] / 255, ink[1] / 255, ink[2] / 255);
    gl.uniform3f(g.u.uRed, red[0] / 255, red[1] / 255, red[2] / 255);
    gl.uniform2f(g.u.uPoolUv, cam.uv[0], cam.uv[1]);
    gl.uniform1f(g.u.uPlain, plain);
    gl.uniform1f(g.u.uLevel, level);
    gl.uniform1f(g.u.uShow, Math.max(0, Math.min(1, (+k.sl || 0) / 100)));
    gl.uniform1f(g.u.uRoom, SPACE.room);
    gl.uniform1f(g.u.uTone, SPACE.tone);
    gl.uniform1f(g.u.uGlow, SPACE.glow);
    gl.uniform1f(g.u.uLit, SPACE.lit);
    gl.bindVertexArray(g.vaoLay);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    if (timing && space.asked) { try { gl.endQuery(g.tq.TIME_ELAPSED_EXT); } catch (_) { space.asked = null; } }
    space.patches = patches; space.corners = n;
  }

  function aboutSpaceKick(now, withGem) {
    if (!space.canvas || !space.cam) return;
    space.dirty = true;
    if (now !== undefined && aboutOpen()) { if (space.raf) { cancelAnimationFrame(space.raf); space.raf = 0; } aboutSpaceTick(now, withGem); return; }
    if (!space.raf && aboutOpen()) space.raf = requestAnimationFrame(aboutSpaceTick);
  }
  function aboutSpaceTick(now, withGem) {
    space.raf = 0;
    if (!alive || !space.dirty || !space.cam || !aboutOpen() || !aboutSpaceWanted()) return;
    if (entry.phase !== 'wait') aboutSpaceBeams();
    if (withGem !== true && now - space.last < space.every - 4 && entry.held === null && gem.held === null) { space.raf = requestAnimationFrame(aboutSpaceTick); return; }
    const t0 = performance.now();
    aboutSpaceDraw();
    space.ms = space.ms ? space.ms * .8 + (performance.now() - t0) * .2 : performance.now() - t0;
    space.last = now; space.dirty = false; space.drawn++;
  }

  function aboutSpaceSeen() {
    const c = space.canvas, gl = space.gl;
    if (!c || !gl || !space.cam || c.width < 32) return null;
    aboutSpaceDraw();
    const w = c.width, h = c.height, d = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d);
    const all = { n: 0, of: 0, r: 0, g: 0, b: 0 }, left = { n: 0, of: 0, r: 0, g: 0, b: 0 };
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 4, lit = d[i + 3] > 24;
      [all, x < w * .3 ? left : null].forEach(function (o) { if (!o) return; o.of++; if (lit) { o.n++; o.r += d[i]; o.g += d[i + 1]; o.b += d[i + 2]; } });
    }
    const say = function (o) { return { lit: Math.round(o.n / Math.max(1, o.of) * 1000) / 1000, ink: o.n ? [Math.round(o.r / o.n), Math.round(o.g / o.n), Math.round(o.b / o.n)] : null }; };
    const out = say(all);
    out.left = say(left);
    return out;
  }

  function aboutPainting() {
    const said = about.knobs && about.knobs.querySelector('.p-data-said'), src = poseSrc.wide;
    if (!said || !labHere() || !src || !src.url || !/pose-wide\.png/.test(src.url)) return;
    try {
      fetch(src.url.replace(/pose-wide\.png.*$/, 'pose-wide.json'), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j || !alive) return;
        const at = new Date(j.cutAt), two = function (v) { return (v < 10 ? '0' : '') + v; }, fresh = +at > src.at, names = function (l) { return l && l.length ? '"' + l.join('", "') + '"' : 'none'; };
        about.painting = j;
        said.textContent = 'YOUR PAINTING (' + String(j.painting || '').replace(/^.*\/([^/]+\/[^/]+)$/, '$1') + '): brought in at ' + (isNaN(at) ? '?' : two(at.getHours()) + ':' + two(at.getMinutes()) + ':' + two(at.getSeconds())) + (fresh ? ' (reload this page to see it)' : '') +
          '. Her picture is your layers ' + names(j.hers) + '. ' + eyesSaid(j) + ' Other hidden layers are not opened.' + (gem.lost ? ' THE GEM is not shown: ' + gem.lost + '.' : '');
      }).catch(function () {});
    } catch (_) {}
  }

  function aboutSaved() {
    if (!labHere() || testBrowser) return;
    clearTimeout(about.saveT);
    about.saveT = setTimeout(function () {
      try {
        fetch(new URL('/__persona/lab?name=about', location.href), { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ steps: [], what: '',
                                 savedAt: new Date().toISOString(), window: [window.innerWidth, window.innerHeight], scale: window.devicePixelRatio, drawnBy: chip(), speedKnob: prefs.speed, paintingCutAt: about.painting ? about.painting.cutAt : null, gemDrawnWith: gem.canvas ? { px: gem.canvas.width, over: Math.round(gem.over * 100) / 100, costMs: Math.round(gem.cost * 10) / 10, timer: gem.glass ? gem.glass.timer : null, turnsASecond: Math.round(gem.rate * 10) / 10, beatMs: Math.round(gem.fast * 10) / 10, meetings: gem.ev, everyMs: gem.every, leftStill: gem.tired } : gem.lost || null, spaceDrawnWith: space.canvas && space.cam ? { by: 'chip', px: [space.cam.pw, space.cam.ph], everyMs: space.every, ms: Math.round(space.ms * 10) / 10, costMs: Math.round(space.cost * 100) / 100, timer: !!(space.g && space.g.tq), beams: space.beams ? space.beams.length : 0, patches: space.patches, corners: space.corners } : space.lost || null, knobs: prefs.about }) }).catch(function () {});
      } catch (_) {}
    }, 700);
  }

  function aboutRest(end) {
    const run = ++about.restRun;
    if (aboutPanel.classList.contains('p-about-rest')) aboutPanel.classList.remove('p-about-rest');
    if (end === undefined) return;
    const set = function () { if (alive && run === about.restRun && aboutOpen() && aboutWanted()) aboutPanel.classList.add('p-about-rest'); };
    if (end > 0) {
      const tick = function () {
        if (!alive || run !== about.restRun) return;
        const a = passAnim;
        if (!a || (a.currentTime !== null && +a.currentTime >= end)) later(set, 120); else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } else later(set, 520 * tNow() + 300);
  }
  if (aboutPanel) {
    let wasOpen = aboutOpen();
    const o = new MutationObserver(function () {
      const now = aboutOpen();
      if (now === wasOpen) return;
      wasOpen = now;
      if (now) {
        about.tab = 'build';
        gem.stale = true;
        aboutSync();
        const end = shadeIn(aboutPanel);
        aboutEntryOpen(end);
        aboutRest(end);
        aboutTop();
        aboutPainting();
        later(function () { gem.stale = true; gem.dirty = true; if (!gem.raf && gem.glass && aboutOpen()) gem.raf = requestAnimationFrame(aboutGemTick); }, 450);
      } else { shadeOut(aboutPanel); aboutRest(); aboutEntryShut(); clearTimeout(about.blinkT); about.due = false; }
    });
    o.observe(aboutPanel, { attributes: true, attributeFilter: ['class'] });
    observers.push(o);
    window.addEventListener('resize', aboutQueue);
    if (calm.addEventListener) calm.addEventListener('change', aboutQueue);
    document.addEventListener('keydown', aboutKey, true);
    aboutPanel.addEventListener('click', aboutBare, true);
    aboutSync();
  }

  function activeThread() { try { return state.activeThreadId; } catch (_) { return null; } }

  const box = document.getElementById('messages');
  const SLAM_MS = 300;
  const ARRIVE = { most: 8, after: 150, lead: .45, pad: 14 };
  let seen = { thread: activeThread(), count: box ? box.querySelectorAll(':scope > .message').length : 0 };
  let born = {};
  let queued = false;

  let chatInT = 0;
  function chatIn(bubbles, now) {
    const move = prefs.move;
    if (!prefs.wipes || calm.matches || move === 'plain' || !bubbles.length) return;
    const pushes = move === 'push' || move === 'both';
    if (pushes) {
      box.classList.remove('p-chat-in');
      void box.offsetWidth;
      box.classList.add('p-chat-in');
      clearTimeout(chatInT);
      chatInT = later(function () { box.classList.remove('p-chat-in'); }, 260 * tNow() + 80);
    }
    if (move === 'arrive' || move === 'both') {

      const from = Math.max(0, bubbles.length - ARRIVE.most), gap = arriveGap(), first = pushes ? from + 1 : from, t0 = now + (pushes ? ARRIVE.after * tNow() : 0);
      for (let i = first; i < bubbles.length; i++) born[i] = t0 + (i - first) * gap;
      followStart(bubbles, from, gap, now);
    }
  }

  const follow = { raf: 0, from: 0, n: 0, count: 0, at: null, top: 0, pos: 0, gap: 0, last: 0 };
  function topIn(el) { return el.offsetParent === box ? el.offsetTop : el.offsetTop - box.offsetTop - box.clientTop; }
  function followStop(atEnd) {
    if (follow.raf) cancelAnimationFrame(follow.raf);
    follow.raf = 0;
    if (atEnd && box) box.scrollTop = box.scrollHeight;
    if (root.dataset.pArriving) later(function () { if (!follow.raf) delete root.dataset.pArriving; }, 300);
  }
  function followStart(bubbles, from, gap, now) {
    followStop(false);
    const view = box.clientHeight, max = box.scrollHeight - view;
    if (max < 2) return;
    const top = Math.max(0, Math.min(max, topIn(bubbles[from]) - ARRIVE.pad));
    if (max - top < 2) return;
    follow.from = from; follow.n = bubbles.length - from; follow.count = bubbles.length; follow.gap = gap;
    follow.at = []; for (let i = from; i < bubbles.length; i++) follow.at.push(born[i] === undefined ? now : born[i]);
    follow.top = follow.pos = top; follow.last = performance.now();
    root.dataset.pArriving = '1';
    box.scrollTop = top;
    follow.raf = requestAnimationFrame(followTick);
  }
  function followTick(now) {
    follow.raf = 0;
    if (!alive || !box) return;
    const bubbles = box.querySelectorAll(':scope > .message');
    if (bubbles.length !== follow.count || activeThread() !== seen.thread) { followStop(true); return; }
    const view = box.clientHeight, max = Math.max(0, box.scrollHeight - view), lead = follow.gap * ARRIVE.lead;
    let want = follow.top, k = 0;
    for (; k < follow.n && now >= follow.at[k] - lead; k++) { const el = bubbles[follow.from + k]; want = Math.max(want, topIn(el) + el.offsetHeight + ARRIVE.pad - view); }
    const all = k >= follow.n;
    want = all ? max : Math.min(max, want);
    const dt = Math.min(64, Math.max(0, now - follow.last)), tau = Math.max(70, Math.min(260, follow.gap * .45));
    follow.last = now;
    follow.pos += (want - follow.pos) * (1 - Math.exp(-dt / tau));
    if (all && Math.abs(max - follow.pos) < .6) { followStop(true); return; }
    box.scrollTop = follow.pos;
    follow.raf = requestAnimationFrame(followTick);
  }
  function followLetGo(e) {
    if (!follow.raf) return;
    if (e.type === 'keydown' && !/^(PageUp|PageDown|Home|End|ArrowUp|ArrowDown| )$/.test(e.key)) return;
    followStop(false);
  }
  if (box) {
    ['wheel', 'touchstart', 'pointerdown'].forEach(function (n) { box.addEventListener(n, followLetGo, { passive: true }); });
    document.addEventListener('keydown', followLetGo, true);
  }

  function stepped(at, dir) {
    if (!box) return;
    const bubbles = box.querySelectorAll(':scope > .message');
    let from = -1;
    bubbles.forEach(function (el, i) { if (from < 0 && +el.dataset.index >= at) from = i; });
    if (from < 0) return;
    for (let i = from; i < bubbles.length; i++) { bubbles[i].classList.remove('p-in'); bubbles[i].classList.add(dir); }
    seen.count = bubbles.length; born = {};
  }
  function markNew() {
    queued = false;
    if (!alive || !box) return;
    const bubbles = box.querySelectorAll(':scope > .message');
    const thread = activeThread();
    const now = performance.now();
    if (thread !== seen.thread) {
      seen = { thread: thread, count: bubbles.length }; born = {};
      followStop(false);
      if (thread) chatIn(bubbles, now);
    }
    for (let i = seen.count; i < bubbles.length; i++) born[i] = now;
    seen.count = bubbles.length;
    Object.keys(born).forEach(function (i) {
      const age = now - born[i];
      const el = bubbles[i];
      if (age > SLAM_MS || !el) { delete born[i]; return; }
      if (el.classList.contains('p-in')) return;
      el.style.animationDelay = (-age) + 'ms';
      el.classList.add('p-in');
    });
  }
  if (box) {
    const o = new MutationObserver(function () {
      if (alive && activeThread() !== seen.thread) { markNew(); return; }
      if (!queued) { queued = true; requestAnimationFrame(markNew); }
    });
    o.observe(box, { childList: true });
    observers.push(o);
  }

  const home = { was: false, tab: /^(chars|groups|sched|starters)$/.test(prefs.homeTab) ? prefs.homeTab : 'chars', groupTop: 0 };
  function homeTake() { return /^(menu|pair|asis)$/.test(prefs.home) ? prefs.home : 'board'; }
  function homeTop() {
    let n = 0;
    const hold = function () {
      if (!alive || !box || !box.querySelector(':scope > .landing-page')) return;
      if (box.scrollTop) box.scrollTop = 0;
      if (++n < 5) requestAnimationFrame(hold);
    };
    hold();
  }

  function homeNoGroups(page) {
    if (page.querySelector(':scope > .landing-section > .landing-group-list')) return;
    const lists = page.querySelectorAll(':scope > .landing-section > .landing-char-list');
    if (!lists.length) return;
    const sec = document.createElement('div'), head = document.createElement('div'), name = document.createElement('span'), make = document.createElement('button'), list = document.createElement('div'), none = document.createElement('div');
    sec.className = 'landing-section p-home-nogroups';
    head.className = 'landing-section-header';
    name.textContent = '\uD83D\uDC65 YOUR GROUPS';
    make.type = 'button'; make.className = 'btn btn-sm'; make.textContent = '+ New group';
    make.addEventListener('click', function () { if (typeof openCharacters === 'function' && typeof createGroup === 'function') { openCharacters(); createGroup(); } });
    list.className = 'landing-group-list';
    none.className = 'landing-empty';
    none.textContent = 'No groups yet. A group is one chat with several characters in it.';
    head.appendChild(name); head.appendChild(make); list.appendChild(none); sec.appendChild(head); sec.appendChild(list);
    lists[0].parentNode.after(sec);
  }
  function homeSync() {
    if (!alive || !box) return;
    const page = box.querySelector(':scope > .landing-page'), take = homeTake();
    if (take === 'asis') { if (root.dataset.pHome) delete root.dataset.pHome; } else if (root.dataset.pHome !== take) root.dataset.pHome = take;
    if (box.classList.contains('p-home') !== !!page) box.classList.toggle('p-home', !!page);
    if (page && !home.was) homeTop();
    home.was = !!page;
    if (!page) { arrSync(); return; }
    pairSync(page, take);
    if (take === 'pair') homeNoGroups(page);
    let charLists = 0, groups = false;
    const kinds = {};
    page.querySelectorAll(':scope > .landing-section').forEach(function (sec) {
      const list = sec.querySelector(':scope > .landing-sched-list, :scope > .landing-group-list, :scope > .landing-char-list');
      if (!list) return;
      const kind = list.classList.contains('landing-sched-list') ? 'sched' : list.classList.contains('landing-group-list') ? 'groups' : charLists++ ? 'starters' : 'chars';
      sec.dataset.pHs = kind; kinds[kind] = true;
      if (kind === 'groups') { groups = true; if (home.groupTop) list.scrollTop = home.groupTop; }
      const head = sec.querySelector(':scope > .landing-section-header'), name = head && head.firstElementChild;
      if (name) name.dataset.pN = String(list.querySelectorAll(':scope > :not(.landing-empty)').length);
      if (head && take === 'menu') { head.setAttribute('role', 'tab'); head.tabIndex = 0; head.setAttribute('aria-selected', String(kind === home.tab)); }
    });
    page.dataset.pGroups = groups ? '1' : '0';
    if (!kinds[home.tab]) home.tab = 'chars';
    if (box.dataset.pHomeTab !== home.tab) box.dataset.pHomeTab = home.tab;
    arrSync();
  }
  function homeTab(kind) {
    if (!/^(chars|groups|sched|starters)$/.test(kind)) return;
    home.tab = prefs.homeTab = kind; save();
    homeSync();
  }
  function homePick(e) {
    if (root.dataset.pHome !== 'menu' || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return;
    const head = e.target.closest && e.target.closest('.landing-section-header');
    if (!head || !box.contains(head) || e.target.closest('button, a, input')) return;
    if (e.type === 'keydown') e.preventDefault();
    homeTab(head.parentNode.dataset.pHs);
    const again = box.querySelector('.landing-section[data-p-hs="' + home.tab + '"] > .landing-section-header');
    if (again && e.type === 'keydown') again.focus({ preventScroll: true });
  }
  function homeScrolled(e) { const t = e.target; if (t && t.classList && t.classList.contains('landing-group-list')) home.groupTop = t.scrollTop; }

  const pair = { el: null, sig: {}, who: { you: null, them: null }, focus: null, puts: 0 };
  function pairPic(holder, avatar, name) {
    let src = '';
    try { src = typeof safeImageUrl === 'function' ? safeImageUrl(avatar) : (/^data:image\//.test(avatar || '') ? avatar : ''); } catch (_) {}
    holder.textContent = '';
    if (src) { const img = document.createElement('img'); img.alt = ''; img.draggable = false; img.src = src; holder.appendChild(img); }
    else { const l = document.createElement('span'); l.textContent = String(name || '?').trim().charAt(0).toUpperCase() || '?'; holder.appendChild(l); }
    holder.classList.toggle('p-pair-letter', !src);
  }
  function pairBuild() {
    const el = document.createElement('div');
    el.id = 'p-home-pair';
    const side = function (k, tag, label) {
      return '<div class="p-pair-side" data-side="' + k + '"><b class="p-pair-tag">' + tag + '</b>' +
        '<div class="p-pair-card"><div class="p-pair-pic" aria-hidden="true"></div><div class="p-pair-name"></div><div class="p-pair-line"></div></div>' +
        '<div class="p-pair-row" role="group" aria-label="' + label + '"></div></div>';
    };
    el.innerHTML = side('you', 'YOU ARE', 'Your personas: choose who you are') +
      '<div class="p-pair-mid"><i class="p-pair-x" aria-hidden="true"></i><button type="button" class="p-pair-go" title="A new chat with this character, as this persona (the same as + THREAD)">START A CHAT</button></div>' +
      side('them', 'TALKING TO', 'Your characters: choose who you talk to');
    el.addEventListener('click', pairClick);
    el.addEventListener('focusin', function (e) { pair.focus = e.target; });
    el.addEventListener('focusout', function (e) {
      const t = e.target, n = pair.puts;
      setTimeout(function () { if (pair.puts === n && pair.focus === t) pair.focus = null; }, 0);
    });
    el.addEventListener('animationend', function (e) { const c = e.target.closest ? e.target.closest('.p-pair-swap') : null; if (c) { c.classList.remove('p-pair-swap'); arrPlaceSoon(); } });
    return el;
  }
  function pairFill() {
    const el = pair.el;
    const sides = {
      you:  { all: (state.personaCards || []).filter(Boolean),   on: state.activePersonaId, line: function (p) { return p.description || ''; } },
      them: { all: (state.characterCards || []).filter(Boolean), on: state.activeCardId,    line: function (c) { return c.personality || c.writingStyle || ''; } },
    };
    Object.keys(sides).forEach(function (k) {
      const s = sides[k], side = el.querySelector('.p-pair-side[data-side="' + k + '"]');
      const who = s.all.find(function (c) { return c.id === s.on; }) || s.all[0] || null;
      const mark = function (c) { const a = String(c.avatar || ''); return c.id + '\n' + c.name + '\n' + a.length + a.slice(-32); };

      const line = who ? String(s.line(who)).replace(/\s+/g, ' ').trim().slice(0, 150) : '';
      const sig = who ? mark(who) + '\n' + line : '';
      if (pair.sig[k] !== sig) {
        const card = side.querySelector('.p-pair-card');
        pairPic(card.querySelector('.p-pair-pic'), who ? who.avatar : '', who ? who.name : '?');
        card.querySelector('.p-pair-name').textContent = who ? (who.name || 'Unnamed') : 'Nobody yet';
        card.querySelector('.p-pair-line').textContent = line;
        if (pair.sig[k] !== undefined && pair.who[k] !== (who && who.id)) { card.classList.remove('p-pair-swap'); void card.offsetWidth; card.classList.add('p-pair-swap'); }
        pair.sig[k] = sig; pair.who[k] = who ? who.id : null;
      }

      const row = side.querySelector('.p-pair-row'), rowSig = s.all.map(mark).join('\n\n');
      if (pair.sig[k + 'Row'] !== rowSig) {
        row.textContent = '';
        s.all.forEach(function (c) {
          const b = document.createElement('button'), pic = document.createElement('span'), nm = document.createElement('span');
          b.type = 'button'; b.className = 'p-pair-chip'; b.dataset.id = c.id;
          pic.className = 'p-pair-chip-pic'; pic.setAttribute('aria-hidden', 'true'); pairPic(pic, c.avatar, c.name);
          nm.className = 'p-pair-chip-name'; nm.textContent = c.name || 'Unnamed';
          b.title = c.name || 'Unnamed';
          b.appendChild(pic); b.appendChild(nm); row.appendChild(b);
        });
        pair.sig[k + 'Row'] = rowSig;
      }
      row.querySelectorAll('.p-pair-chip').forEach(function (b) { const on = !!who && b.dataset.id === who.id; if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', String(on)); });
    });
    const go = el.querySelector('.p-pair-go');
    if (go.disabled !== !sides.them.all.length) go.disabled = !sides.them.all.length;
  }
  function pairSync(page, take) {
    if (take !== 'pair') { if (pair.el && pair.el.parentNode) pair.el.remove(); return; }
    if (!pair.el) pair.el = pairBuild();
    try { pairFill(); } catch (_) {}
    if (pair.el.parentNode !== page) {
      const held = pair.focus;
      pair.puts++;
      page.insertBefore(pair.el, page.querySelector(':scope > .landing-section'));
      if (held && held.isConnected && document.activeElement !== held) { try { held.focus({ preventScroll: true }); } catch (_) {} }
    }
  }
  function pairClick(e) {
    const chip = e.target.closest('.p-pair-chip'), go = e.target.closest('.p-pair-go');
    try {
      if (chip) { pair.focus = chip; if (chip.closest('.p-pair-side').dataset.side === 'you') activatePersona(chip.dataset.id); else activateCard(chip.dataset.id); }
      else if (go && !go.disabled) createThread();
    } catch (_) {}
  }

  const HP = {

    title:    { n: 'TITLE',         sel: ':scope > .landing-header > .landing-title', fit: 'wh' },
    status:   { n: 'STATUS',        sel: ':scope > .landing-header > .landing-subtitle', fit: 'wh', corner: true },
    note:     { n: 'NOTE',          sel: ':scope > .landing-header > .landing-subtitle ~ .landing-subtitle', fit: 'wh', corner: true },
    sched:    { n: 'SCHEDULE',      sel: ':scope > .landing-section[data-p-hs="sched"]', fix: 'w', fit: 'h', list: true },
    groups:   { n: 'GROUPS',        sel: ':scope > .landing-section[data-p-hs="groups"]', fix: 'w', fit: 'h', list: true },
    starters: { n: 'STARTERS',      sel: ':scope > .landing-section[data-p-hs="starters"]', fix: 'w', fit: 'h', list: true },
    hint:     { n: 'HINT',          sel: ':scope > .landing-hint', fit: 'wh', r: true },
    youPic:   { n: 'YOUR PICTURE',  sel: ':scope > #p-home-pair .p-pair-side[data-side="you"] .p-pair-pic', fix: 'wh', fit: '', edge: [10, 10] },
    youLine:  { n: 'YOUR LINE',     sel: ':scope > #p-home-pair .p-pair-side[data-side="you"] .p-pair-line', fix: 'wh', fit: 'h', edge: [10, 5], low: true },
    themPic:  { n: 'THEIR PICTURE', sel: ':scope > #p-home-pair .p-pair-side[data-side="them"] .p-pair-pic', fix: 'wh', fit: '', edge: [10, 10] },
    themLine: { n: 'THEIR LINE',    sel: ':scope > #p-home-pair .p-pair-side[data-side="them"] .p-pair-line', fix: 'wh', fit: 'h', edge: [10, 5], low: true },
    youRow:   { n: 'YOUR OTHERS',   sel: ':scope > #p-home-pair .p-pair-side[data-side="you"] .p-pair-row', fix: 'w', fit: 'h', run: true },
    themRow:  { n: 'THEIR OTHERS',  sel: ':scope > #p-home-pair .p-pair-side[data-side="them"] .p-pair-row', fix: 'w', fit: 'h', run: true },
    x:        { n: 'X',             sel: ':scope > #p-home-pair .p-pair-x', fix: 'wh', fit: '' },
    go:       { n: 'START',         sel: ':scope > #p-home-pair .p-pair-go', fit: 'wh', font: true },
    youTag:   { n: 'YOU ARE',       sel: ':scope > #p-home-pair .p-pair-side[data-side="you"] .p-pair-tag', fit: 'wh' },
    themTag:  { n: 'TALKING TO',    sel: ':scope > #p-home-pair .p-pair-side[data-side="them"] .p-pair-tag', fit: 'wh' },
    youName:  { n: 'YOUR NAME',     sel: ':scope > #p-home-pair .p-pair-side[data-side="you"] .p-pair-name', fit: 'wh', font: true, clip: true, mid: 6.195 },
    themName: { n: 'THEIR NAME',    sel: ':scope > #p-home-pair .p-pair-side[data-side="them"] .p-pair-name', fit: 'wh', font: true, clip: true, r: true, mid: 5.545 },
  };
  const HP_VARS = ['x', 'r', 'y', 'z', 'w', 'h', 's', 'm', 'v', 'n', 'f'];
  const HA_PIECES = { board: ['head', 'chars', 'groups', 'sched', 'starters'], menu: ['head', 'names', 'panel'], pair: Object.keys(HP) };
  const HA_NAMES = { head: 'TITLE', chars: 'CHARACTERS', groups: 'GROUPS', sched: 'SCHEDULE', starters: 'STARTERS', names: 'NAMES', panel: 'LIST' };
  const HA_KINDS = ['chars', 'groups', 'sched', 'starters'];
  const HA_SLAB = { left: 60, top: 18, more: 82, tall: 40 };
  const arr = { layer: null, drag: null, key: null, vars: [], saidT: 0, raf: 0, late: 0, pick: null, cv: null, wide: window.matchMedia('(min-width: 1000px) and (min-height: 620px)') };
  function arrOn() { return labHere() && prefs.homeArr !== false; }
  function arrNum(n) { return typeof n === 'number' && isFinite(n); }
  function arrLayout(take) {
    const a = prefs.homeAt && prefs.homeAt[take];
    if (!a || typeof a !== 'object') return null;
    const ks = Object.keys(a);
    return ks.length && ks.every(function (k) { return a[k] && arrNum(a[k].x) && arrNum(a[k].y); }) ? a : null;
  }
  function arrPage() { return box ? box.querySelector(':scope > .landing-page') : null; }
  function arrEls(page, take) {
    const q = function (sel) { return page.querySelector(sel); };
    if (take === 'pair') { const own = {}; HA_PIECES.pair.forEach(function (k) { own[k] = q(HP[k].sel); }); return own; }
    const els = { head: q(':scope > .landing-header') };
    if (take === 'board') HA_KINDS.forEach(function (k) { els[k] = q(':scope > .landing-section[data-p-hs="' + k + '"]'); });
    else {
      els.names = HA_KINDS.map(function (k) { return q(':scope > .landing-section[data-p-hs="' + k + '"] > .landing-section-header'); }).filter(Boolean);
      els.panel = q(':scope > .landing-section[data-p-hs="' + home.tab + '"] > :is(.landing-char-list, .landing-sched-list, .landing-group-list)');
    }
    return els;
  }
  function arrMeasure(take, page) {
    const els = arrEls(page, take), W = page.clientWidth || 1, H = page.clientHeight || 1, lay = {};
    const pc = function (n, of) { return Math.round(n / of * 10000) / 100; };
    let z = 1;
    if (els.head) lay.head = { x: pc(els.head.offsetLeft, W), y: pc(els.head.offsetTop, H), s: 1, z: z++ };
    if (take === 'board') HA_KINDS.forEach(function (k) { const el = els[k]; if (el) lay[k] = { x: pc(el.offsetLeft, W), y: pc(el.offsetTop, H), w: pc(el.offsetWidth, W), h: null, z: z++ }; });
    else {
      const hs = els.names;
      if (hs.length) lay.names = { x: pc(hs[0].offsetLeft, W), y: pc(hs[0].offsetTop, H), w: pc(hs[0].offsetWidth + HA_SLAB.more, W), s: 1, row: hs.length > 1 ? Math.round((hs[hs.length - 1].offsetTop - hs[0].offsetTop) / (hs.length - 1)) : 58, z: z++ };
      if (els.panel) lay.panel = { x: pc(els.panel.offsetLeft, W), y: pc(els.panel.offsetTop, H), w: pc(els.panel.offsetWidth, W), h: null, z: z++ };
    }
    return lay;
  }
  function arrMeasurePair(page) {
    const els = arrEls(page, 'pair'), W = page.clientWidth || 1, H = page.clientHeight || 1, pr = page.getBoundingClientRect(), x0 = pr.left + page.clientLeft, y0 = pr.top + page.clientTop, lay = {};
    const pc = function (n, of) { return Math.round(n / of * 10000) / 100; };
    let z = 1;
    HA_PIECES.pair.forEach(function (k) {
      const el = els[k], d = HP[k], r = el ? el.getBoundingClientRect() : null;
      if (!r || !(r.width || r.height)) return;
      const edge = d.edge || [0, 0], w = el.offsetWidth + edge[0], h = el.offsetHeight + edge[1];
      const cx = (r.left + r.right) / 2 - x0, cy = (r.top + r.bottom) / 2 - y0 + (d.low ? edge[1] / 2 : 0);
      const list = d.list ? el.querySelector(':scope > .landing-char-list, :scope > .landing-sched-list, :scope > .landing-group-list') : null, fix = d.fix || '';
      const fixW = fix.indexOf('w') >= 0 || (!!d.clip && el.scrollWidth > el.clientWidth + 1);
      const fixH = fix.indexOf('h') >= 0 || (!!list && list.scrollHeight > list.clientHeight + 1);
      lay[k] = { x: d.mid && !fixW ? Math.round((pc(cx, W) + (d.r ? d.mid : -d.mid)) * 100) / 100 : pc(d.r ? cx + w / 2 : cx - w / 2, W), y: pc(cy - h / 2, H), w: fixW ? pc(w, W) : null, h: fixH ? pc(h, H) : null, s: 1, z: z++ };
      if (d.font) { const px = Math.round(parseFloat(getComputedStyle(el).fontSize) * 100) / 100; if (px > 0) lay[k].f = px; }
    });
    return lay;
  }
  function arrTake(take, page) {
    let lay = arrLayout(take);
    if (!lay) {
      lay = take === 'pair' ? arrMeasurePair(page) : arrMeasure(take, page);
      prefs.homeAt = prefs.homeAt && typeof prefs.homeAt === 'object' ? prefs.homeAt : {};
      prefs.homeAt[take] = lay;
      if (take === 'pair') {
        prefs.homeBox = prefs.homeBox && typeof prefs.homeBox === 'object' ? prefs.homeBox : {};
        prefs.homeBox.pair = [page.clientWidth || 1, page.clientHeight || 1];
      }
    }

    HA_PIECES[take].forEach(function (k, i) {
      if (lay[k]) return;
      if (take === 'pair') { const fix = HP[k].fix || ''; lay[k] = { x: HP[k].r ? 62 : 38, y: 40, w: fix.indexOf('w') >= 0 ? 24 : null, h: fix.indexOf('h') >= 0 ? 12 : null, s: 1, z: 1 }; return; }
      lay[k] = k === 'head' ? { x: 1, y: 0, s: 1, z: 1 } : k === 'names' ? { x: 0, y: 12, w: 26, s: 1, row: 58, z: 1 } : { x: 56, y: 10 + i * 6, w: 30, h: null, z: 1 };
    });
    return lay;
  }
  function arrApply() {
    const take = homeTake(), lay = HA_PIECES[take] ? arrLayout(take) : null, own = take === 'pair', key = lay && !own ? take + JSON.stringify(lay) : '';
    if (!!root.dataset.pHomeFree !== !!lay) { if (lay) root.dataset.pHomeFree = '1'; else delete root.dataset.pHomeFree; }
    if (own && lay) arrStamp(arrLevel(lay));
    if (key === arr.key) return;
    arr.key = key;
    arr.vars.forEach(function (v) { root.style.removeProperty(v); });
    arr.vars = [];
    if (!lay || own) return;
    const set = function (name, value) { root.style.setProperty(name, value); arr.vars.push(name); };
    Object.keys(lay).forEach(function (k) {
      const p = lay[k], v = '--p-hf-' + k + '-';
      set(v + 'x', p.x + '%'); set(v + 'y', p.y + '%'); set(v + 'z', String((p.z || 1) * 2));
      if (arrNum(p.w)) set(v + 'w', p.w + '%');
      if (arrNum(p.s)) set(v + 's', String(p.s));
      if (arrNum(p.row)) set(v + 'row', p.row + 'px');
      if (arrNum(p.h)) set(v + 'h', p.h + '%');
      else if (arrNum(p.w) && !arrNum(p.s)) set(v + 'mh', 'calc(100% - ' + Math.max(0, p.y) + '%)');
    });
    if (root.dataset.pHomeFree !== '1') root.dataset.pHomeFree = '1';
  }

  const lev = { key: '', lay: null };
  function arrLevel(lay) {
    if (root.dataset.pLook !== 'phosphor') return lay;
    const page = arrPage();
    if (!page) return lay;
    const els = arrEls(page, 'pair'), said = function (k) { return els[k] ? els[k].textContent : ''; };
    const key = [JSON.stringify(lay), page.clientWidth, page.clientHeight, said('youName'), said('themName'), HA_PIECES.pair.filter(function (k) { return els[k]; }).join(), document.fonts ? document.fonts.status : ''].join('|');
    if (key !== lev.key) {
      arrStamp(lay);
      lev.key = key; lev.lay = arrTidied(lay, page);
    }
    return lev.lay || lay;
  }

  function arrMid(k, p) { return HP[k] && HP[k].mid && p && !arrNum(p.w) ? (HP[k].r ? -HP[k].mid : HP[k].mid) : 0; }
  function arrStamp(lay) {
    const page = arrPage();
    if (!page) return;
    const els = arrEls(page, 'pair'), W = page.clientWidth || 1, H = page.clientHeight || 1, b = prefs.homeBox && prefs.homeBox.pair;
    const bw = b && b[0] > 0 ? b[0] : W, bh = b && b[1] > 0 ? b[1] : H, f = Math.min(W / bw, H / bh), cw = bw * f, ch = bh * f, ox = (W - cw) / 2, oy = (H - ch) / 2;
    arr.cv = { f: f, cw: cw, ch: ch };
    const n = function (v) { return Math.round(v * 1000) / 1000; };
    HA_PIECES.pair.forEach(function (k) {
      const el = els[k];
      if (!el) return;
      if (!lay[k]) { const fix = HP[k].fix || ''; lay[k] = { x: HP[k].r ? 62 : 38, y: 40, w: fix.indexOf('w') >= 0 ? 24 : null, h: fix.indexOf('h') >= 0 ? 12 : null, s: 1, z: 1 }; }

      const cx = HP[k].corner ? W - cw : ox, cy = HP[k].corner ? 0 : oy;
      const p = lay[k], st = el.style, mid = arrMid(k, p), left = (cx + (p.x + mid) / 100 * cw) / W * 100, top = (cy + p.y / 100 * ch) / H * 100;
      const say = { y: n(top) + '%', z: String(p.z || 1), s: String(n((arrNum(p.s) ? p.s : 1) * f)) };
      if (HP[k].r && !mid) say.r = n(100 - left) + '%'; else say.x = n(left) + '%';
      if ((el.dataset.pMid !== undefined) !== !!mid) { if (mid) el.dataset.pMid = ''; else delete el.dataset.pMid; }
      if (arrNum(p.w)) say.w = n(p.w / 100 * cw / W * 100) + '%';
      if (arrNum(p.h)) say.h = n(p.h / 100 * ch / H * 100) + '%';
      else if (HP[k].list) say.m = n(Math.max(5, 100 - top)) + '%';
      if (p.hide) say.v = 'hidden';
      if (arrNum(p.f)) say.f = n(p.f) + 'px';
      if (HP[k].low && arrNum(p.h)) say.n = String(Math.max(1, Math.floor((p.h / 100 * ch / ((arrNum(p.s) ? p.s : 1) * f) - 26) / 17.55 + .08)));
      if (el.dataset.pPc !== k) el.dataset.pPc = k;
      if (HP[k].run) {
        const down = arrNum(p.w) && arrNum(p.h) && p.h / 100 * ch > p.w / 100 * cw;
        if ((el.dataset.pRun === 'down') !== down) { if (down) el.dataset.pRun = 'down'; else delete el.dataset.pRun; }
      }
      HP_VARS.forEach(function (v) {
        const name = '--p-hf-' + v, now = st.getPropertyValue(name);
        if (say[v] === undefined) { if (now) st.removeProperty(name); } else if (now !== say[v]) st.setProperty(name, say[v]);
      });
    });

    ['status', 'note'].forEach(function (k) {
      const el = els[k], p = lay[k];
      if (!el || !p || p.hide || arrNum(p.w)) return;
      const r = el.getBoundingClientRect(), pr = page.getBoundingClientRect(), over = r.right - (pr.right - 10);
      if (r.width && over > .5) el.style.setProperty('--p-hf-x', n(Math.max(0, r.left - over - pr.left) / W * 100) + '%');
    });
    const more = page.querySelector(':scope > .landing-header > .landing-offline-details'), status = els.status;
    if (more && status) { more.dataset.pPc = 'more'; ['x', 'y', 'z', 's'].forEach(function (v) { more.style.setProperty('--p-hf-' + v, status.style.getPropertyValue('--p-hf-' + v)); }); }
  }
  function arrRect(k, els, lay, page) {
    if (k === 'names') {
      const hs = els.names;
      if (!hs || !hs.length) return null;
      const a = hs[0].getBoundingClientRect(), b = hs[hs.length - 1].getBoundingClientRect(), edge = box.getBoundingClientRect().left + 4;
      const left = Math.max(edge, a.left - HA_SLAB.left), right = a.left - HA_SLAB.left + (lay && lay.names && arrNum(lay.names.w) ? lay.names.w / 100 * page.clientWidth : hs[0].offsetWidth + HA_SLAB.more);
      return { left: left, top: a.top - HA_SLAB.top, width: Math.max(60, right - left), height: b.bottom - a.top + HA_SLAB.tall };
    }
    const el = els[k], r = el ? el.getBoundingClientRect() : null;
    return r && r.width ? { left: r.left, top: r.top, width: r.width, height: r.height } : null;
  }
  function arrPlace() {
    const layer = arr.layer;
    if (!layer) return;
    const page = arrPage(), take = homeTake();
    const show = alive && arrOn() && !!page && !!HA_PIECES[take] && arr.wide.matches;
    if (layer.classList.contains('p-on') !== show) layer.classList.toggle('p-on', show);
    if (!show) return;
    if (layer.dataset.take !== take) {
      layer.dataset.take = take;
      arr.pick = null;
      layer.innerHTML = HA_PIECES[take].map(function (k) {
        if (take === 'pair') return '<div class="p-ha p-ha-pc" data-piece="' + k + '"><span class="p-ha-top"><b class="p-ha-bar" title="' + HP[k].n + '. Drag: move this piece"><span>' + HP[k].n + '</span></b>' +
          (HP[k].fit ? '<button type="button" class="p-ha-fit" title="As large as what it holds again">FIT</button>' : '') +
          '<button type="button" class="p-ha-front" title="In front of the other pieces">FRONT</button><button type="button" class="p-ha-back" title="Behind the other pieces">BACK</button>' +
          '<button type="button" class="p-ha-hide" title="Hide this piece (its frame stays, with SHOW on it)"></button></span>' +
          '<i class="p-ha-w" title="Drag: wider or narrower"></i><i class="p-ha-h" title="Drag: taller or shorter"></i><i class="p-ha-s" title="Drag: the whole piece larger or smaller"></i></div>';
        return '<div class="p-ha" data-piece="' + k + '"><b class="p-ha-bar" title="Drag: move this piece">' + HA_NAMES[k] + '</b><button type="button" class="p-ha-fit" title="As tall as its list again">FIT</button><i class="p-ha-grip" title="Drag: size this piece"></i></div>';
      }).join('');
    }
    const els = arrEls(page, take), lay = arrLayout(take);
    HA_PIECES[take].forEach(function (k) {
      const ha = layer.querySelector('.p-ha[data-piece="' + k + '"]'), r = arrRect(k, els, lay, page);
      if (!ha) return;
      ha.hidden = !r;
      if (!r) return;
      ha.style.left = Math.round(r.left) + 'px'; ha.style.top = Math.round(r.top) + 'px';
      ha.style.width = Math.round(r.width) + 'px'; ha.style.height = Math.round(r.height) + 'px';
      if (take === 'pair') {
        const p = lay && lay[k], fit = HP[k].fit || '';
        ha.classList.toggle('p-ha-tall', !!p && ((fit.indexOf('w') >= 0 && arrNum(p.w)) || (fit.indexOf('h') >= 0 && arrNum(p.h))));
        ha.classList.toggle('p-ha-on', arr.pick === k);
        ha.classList.toggle('p-ha-off', !!(p && p.hide));
      } else ha.classList.toggle('p-ha-tall', !!(lay && lay[k] && arrNum(lay[k].h)));
    });
  }
  function arrPlaceSoon() {
    arrPlace();
    if (!arr.raf) arr.raf = requestAnimationFrame(function () { arr.raf = 0; arrPlace(); });
    clearTimeout(arr.late);
    arr.late = setTimeout(arrPlace, 600);
  }
  function arrButtons() {
    const k = document.getElementById('p-knobs');
    if (!k) return;
    const take = homeTake(), can = !!HA_PIECES[take], lay = can ? arrLayout(take) : null, was = prefs.homeWas && prefs.homeWas[take];
    const go = k.querySelector('button[data-ha="arrange"]'), reset = k.querySelector('button[data-ha="reset"]'), size = k.querySelector('#p-home-size');
    if (go) { go.setAttribute('aria-pressed', String(arrOn())); go.disabled = !can; }
    if (reset) { reset.textContent = !lay && was ? 'BRING BACK' : 'RESET'; reset.disabled = !can || (!lay && !was); }
    const tidy = k.querySelector('button[data-ha="tidy"]'), kept = prefs.homeTidy && prefs.homeTidy[take];
    if (tidy) { tidy.textContent = lay && kept && kept.was && kept.now === JSON.stringify(lay) ? 'UNTIDY' : 'TIDY'; tidy.disabled = take !== 'pair' || !lay; }
    if (size) { size.disabled = !!lay; size.parentNode.style.opacity = lay ? '.45' : ''; }
  }
  function arrSync() { arrApply(); arrButtons(); arrPlaceSoon(); }
  function arrSaid() {
    if (!alive || !labHere() || testBrowser) return;
    clearTimeout(arr.saidT);
    arr.saidT = setTimeout(function () {
      try {
        fetch(new URL('/__persona/lab?name=home', location.href), { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ steps: [], what: '',
                                 savedAt: new Date().toISOString(), window: [window.innerWidth, window.innerHeight], pagePx: (function () { const p = arrPage(); return p ? [p.clientWidth, p.clientHeight] : null; })(),
                                 take: homeTake(), arrange: arrOn(), dials: { sizePct: homeSize(), roomPct: homeRoom() }, layouts: prefs.homeAt || {}, was: prefs.homeWas || {}, boxes: prefs.homeBox || {},
                                 beforeTidy: (function () { const t = prefs.homeTidy || {}, o = {}; Object.keys(t).forEach(function (k) { if (t[k] && t[k].was) o[k] = t[k].was; }); return o; })(),
                                 tidied: (function () { const t = prefs.homeTidy && prefs.homeTidy[homeTake()], l = arrLayout(homeTake()); return !!(t && l && t.now === JSON.stringify(l)); })() }) }).catch(function () {});
      } catch (_) {}
    }, 900);
  }
  function setArr(on) {
    prefs.homeArr = !!on; save();
    arrSync();
    mainSaid();
  }
  function arrReset() {
    const take = homeTake();
    if (!HA_PIECES[take]) return;
    prefs.homeAt = prefs.homeAt && typeof prefs.homeAt === 'object' ? prefs.homeAt : {};
    prefs.homeWas = prefs.homeWas && typeof prefs.homeWas === 'object' ? prefs.homeWas : {};
    if (arrLayout(take)) { prefs.homeWas[take] = prefs.homeAt[take]; prefs.homeAt[take] = null; }
    else if (prefs.homeWas[take]) { prefs.homeAt[take] = prefs.homeWas[take]; delete prefs.homeWas[take]; }
    else return;
    save();
    arrSync();
    arrSaid(); mainSaid();
  }

  const HP_TWINS = [['youPic', 'themPic'], ['youLine', 'themLine'], ['youRow', 'themRow'], ['youTag', 'themTag'], ['youName', 'themName'], ['sched', 'groups']];
  const HP_MID = ['title', 'x', 'go', 'starters', 'hint'], HP_NEAR = 1.2, HP_ALIKE = .15;
  function arrTidied(lay, page) {
    const els = arrEls(page, 'pair'), cv = arr.cv;
    if (!cv || !(cv.cw > 0) || !(cv.ch > 0)) return null;
    const tx = HP_NEAR, ty = HP_NEAR * cv.cw / cv.ch, R = {}, r2 = function (v) { return Math.round(v * 100) / 100; };
    HA_PIECES.pair.forEach(function (k) {
      const p = lay[k], el = els[k];
      if (!p || !el) return;
      const s = arrNum(p.s) ? p.s : 1, zoom = s * cv.f;
      const w = arrNum(p.w) ? p.w : el.offsetWidth * zoom / cv.cw * 100, h = arrNum(p.h) ? p.h : el.offsetHeight * zoom / cv.ch * 100;
      const mid = arrMid(k, p);
      R[k] = { l: mid ? p.x + mid - w / 2 : HP[k].r ? p.x - w : p.x, t: p.y, w: w, h: h, s: s, fw: arrNum(p.w), fh: arrNum(p.h), mid: mid };
    });
    const cx = function (r) { return r.l + r.w / 2; }, cy = function (r) { return r.t + r.h / 2; };
    const toCx = function (r, v) { r.l = v - r.w / 2; }, toCy = function (r, v) { r.t = v - r.h / 2; };
    const wide = function (r, w) { const c = cx(r); r.w = w; toCx(r, c); }, tall = function (r, h) { const c = cy(r); r.h = h; toCy(r, c); };
    const scale = function (r, s) { const by = s / r.s; r.s = s; if (!r.fw) wide(r, r.w * by); if (!r.fh) tall(r, r.h * by); };
    const nearest = function (ways, near) { ways.sort(function (p, q) { return p.off - q.off; }); if (ways[0].off < near) ways[0].go(); };
    const level = function (a, b) {
      nearest([
        { off: Math.abs(cy(a) - cy(b)), go: function () { const c = (cy(a) + cy(b)) / 2; toCy(a, c); toCy(b, c); } },
        { off: Math.abs(a.t - b.t), go: function () { const t = (a.t + b.t) / 2; a.t = t; b.t = t; } },
        { off: Math.abs(a.t + a.h - b.t - b.h), go: function () { const f = (a.t + a.h + b.t + b.h) / 2; a.t = f - a.h; b.t = f - b.h; } },
      ], ty);
    };
    HP_TWINS.forEach(function (t) {
      const a = R[t[0]], b = R[t[1]];
      if (!a || !b) return;
      if (a.s !== b.s && Math.abs(a.s - b.s) / Math.max(a.s, b.s) <= HP_ALIKE) { const s = r2((a.s + b.s) / 2); scale(a, s); scale(b, s); }
      if (a.fw && b.fw && Math.abs(a.w - b.w) < tx) { const w = (a.w + b.w) / 2; wide(a, w); wide(b, w); }
      if (a.fh && b.fh && Math.abs(a.h - b.h) < ty) { const h = (a.h + b.h) / 2; tall(a, h); tall(b, h); }
      level(a, b);
      nearest([
        { off: Math.abs(cx(a) + cx(b) - 100), go: function () { const d = (cx(b) - cx(a)) / 2; toCx(a, 50 - d); toCx(b, 50 + d); } },
        { off: Math.abs(a.l - (100 - b.l - b.w)), go: function () { const m = (a.l + 100 - b.l - b.w) / 2; a.l = m; b.l = 100 - m - b.w; } },
        { off: Math.abs(a.l + a.w - (100 - b.l)), go: function () { const m = (a.l + a.w + 100 - b.l) / 2; a.l = m - a.w; b.l = 100 - m; } },
      ], tx);
    });
    HP_MID.forEach(function (k) { const r = R[k]; if (r && Math.abs(cx(r) - 50) < tx) toCx(r, 50); });
    if (R.x && R.go) level(R.x, R.go);
    [['youLine', 'youPic'], ['themLine', 'themPic']].forEach(function (t) {
      const line = R[t[0]], pic = R[t[1]];
      if (!line || !pic || !line.fw || !pic.fw) return;
      if (Math.abs(line.w - pic.w) >= tx || Math.abs(cx(line) - cx(pic)) >= tx || Math.abs(line.t + line.h - pic.t - pic.h) >= ty) return;
      const tilt = (parseFloat(getComputedStyle(els[t[1]]).rotate) || 0) * Math.PI / 180, d = (pic.h - line.h) / 200 * cv.ch;
      wide(line, pic.w);
      toCx(line, cx(pic) - d * Math.sin(tilt) / cv.cw * 100); toCy(line, cy(pic) + d * Math.cos(tilt) / cv.ch * 100);
    });
    const over = [['youTag', 'youPic'], ['themTag', 'themPic']].filter(function (t) { return R[t[0]] && R[t[1]]; });
    if (over.length && over.every(function (t) { return Math.abs(cx(R[t[0]]) - cx(R[t[1]])) < tx; })) over.forEach(function (t) { toCx(R[t[0]], cx(R[t[1]])); });
    if (R.status && R.note) {
      const a = R.status, b = R.note;
      nearest([
        { off: Math.abs(cx(a) - cx(b)), go: function () { const c = (cx(a) + cx(b)) / 2; toCx(a, c); toCx(b, c); } },
        { off: Math.abs(a.l - b.l), go: function () { const l = (a.l + b.l) / 2; a.l = l; b.l = l; } },
        { off: Math.abs(a.l + a.w - b.l - b.w), go: function () { const e = (a.l + a.w + b.l + b.w) / 2; a.l = e - a.w; b.l = e - b.w; } },
      ], tx);
    }
    const foot = ['sched', 'starters', 'groups'].map(function (k) { return R[k]; }).filter(Boolean);
    if (foot.length > 1) {
      const ws = foot.map(function (r) { return r.w; }), fs = foot.map(function (r) { return r.t + r.h; }), mean = function (a) { return a.reduce(function (s, v) { return s + v; }, 0) / a.length; };
      if (foot.every(function (r) { return r.fw; }) && Math.max.apply(null, ws) - Math.min.apply(null, ws) < tx) { const w = mean(ws); foot.forEach(function (r) { wide(r, w); }); }
      if (Math.max.apply(null, fs) - Math.min.apply(null, fs) < ty) { const f = mean(fs); foot.forEach(function (r) { if (r.fh) r.h = f - r.t; else r.t = f - r.h; }); }
    }
    const out = {};
    Object.keys(lay).forEach(function (k) {
      const p = Object.assign({}, lay[k]), r = R[k];
      if (r) { p.x = r2(r.mid ? r.l + r.w / 2 - r.mid : HP[k].r ? r.l + r.w : r.l); p.y = r2(r.t); if (r.fw) p.w = r2(r.w); if (r.fh) p.h = r2(r.h); p.s = r.s; }
      out[k] = p;
    });
    return out;
  }
  function arrTidy() {
    const take = homeTake(), page = arrPage(), lay = take === 'pair' ? arrLayout(take) : null;
    if (!lay || !page) return;
    prefs.homeTidy = prefs.homeTidy && typeof prefs.homeTidy === 'object' ? prefs.homeTidy : {};
    const kept = prefs.homeTidy[take];
    if (kept && kept.was && kept.now === JSON.stringify(lay)) { prefs.homeAt[take] = kept.was; delete prefs.homeTidy[take]; }
    else {
      arrApply();
      const tidy = arrTidied(lay, page);
      if (!tidy) return;
      prefs.homeTidy[take] = { was: lay, now: JSON.stringify(tidy) };
      prefs.homeAt[take] = tidy;
    }
    save();
    arrSync();
    arrSaid(); mainSaid();
  }
  function arrLim(n, lo, hi) { return Math.round(Math.min(hi, Math.max(lo, n)) * 100) / 100; }
  function arrDown(e) {
    const t = e.target, ha = t.closest ? t.closest('.p-ha') : null;
    if (!ha || e.button || arr.drag) return;
    const piece = ha.dataset.piece, take = homeTake(), page = arrPage();
    if (!page || !HA_PIECES[take]) return;
    const c = t.classList, own = take === 'pair', fit = c.contains('p-ha-fit');
    const press = own ? (c.contains('p-ha-hide') ? 'hide' : c.contains('p-ha-front') ? 'front' : c.contains('p-ha-back') ? 'back' : '') : '';
    const mode = c.contains('p-ha-grip') ? 'size' : c.contains('p-ha-bar') ? 'move' : !own ? '' : c.contains('p-ha-s') ? 'scale' : c.contains('p-ha-w') ? 'wide' : c.contains('p-ha-h') ? 'tall' : '';
    if (!fit && !press && !mode) return;
    e.preventDefault();
    const lay = arrTake(take, page), p = lay[piece];
    if (!p) return;
    if (own) {
      arr.pick = piece;
      if (press === 'front' || press === 'back') {
        const pile = Object.keys(lay).filter(function (k) { return k !== piece; }).sort(function (a, b) { return (lay[a].z || 0) - (lay[b].z || 0); });
        if (press === 'front') pile.push(piece); else pile.unshift(piece);
        pile.forEach(function (k, i) { lay[k].z = i + 1; });
      }
      if (press === 'hide') { if (p.hide) delete p.hide; else p.hide = true; }
      if (fit) {
        const can = HP[piece].fit || '';
        if (can.indexOf('w') >= 0) {
          if (HP[piece].mid && arrNum(p.w)) p.x = HP[piece].r ? p.x - p.w / 2 + HP[piece].mid : p.x + p.w / 2 - HP[piece].mid;
          p.w = null;
        }
        if (can.indexOf('h') >= 0) p.h = null;
      }
      if (fit || press) { save(); arrSync(); arrSaid(); mainSaid(); return; }
    } else {
      let top = 0;
      Object.keys(lay).forEach(function (k) { top = Math.max(top, lay[k].z || 0); });
      if ((p.z || 0) < top) p.z = top + 1;
      if (fit) { p.h = null; save(); arrSync(); arrSaid(); return; }
    }
    arrApply();
    const els = arrEls(page, take), el = piece === 'names' ? null : els[piece], r = arrRect(piece, els, lay, page) || ha.getBoundingClientRect();
    const cv = own && arr.cv ? arr.cv : { f: 1, cw: page.clientWidth || 1, ch: page.clientHeight || 1 }, zoom = own ? (arrNum(p.s) ? p.s : 1) * cv.f : 1;
    arr.drag = { id: e.pointerId, piece: piece, mode: mode, take: take, x0: e.clientX, y0: e.clientY, was: Object.assign({}, p), own: own,
                 pw: cv.cw, ph: cv.ch, rw: r.width || 1, rh: r.height || 1, eh: el && piece !== 'head' ? el.offsetHeight : 0, ew: own && el ? el.offsetWidth * zoom : 0, et: own && el ? el.offsetHeight * zoom : 0, ha: ha };
    if (own) arrPlace();
    try { t.setPointerCapture(e.pointerId); } catch (_) {}
    ha.classList.add('p-ha-held');
  }
  function arrMove(e) {
    const d = arr.drag;
    if (!d || e.pointerId !== d.id) return;
    const lay = arrLayout(d.take), p = lay && lay[d.piece];
    if (!p) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (d.own) {
      const right = !!HP[d.piece].r, s0 = arrNum(d.was.s) ? d.was.s : 1, w0 = arrNum(d.was.w) ? d.was.w : d.ew / d.pw * 100, h0 = arrNum(d.was.h) ? d.was.h : d.et / d.ph * 100;
      if (d.mode === 'move') { p.x = arrLim(d.was.x + dx / d.pw * 100, right ? 2 : -30, right ? 130 : 98); p.y = arrLim(d.was.y + dy / d.ph * 100, -12, 98); }
      else if (d.mode === 'scale') {
        p.s = arrLim(s0 * Math.max(.02, (d.rw + dx + d.rh + dy) / (d.rw + d.rh)), .1, 12);
        const by = p.s / s0;
        if (arrNum(d.was.w)) p.w = arrLim(d.was.w * by, .5, 300);
        if (arrNum(d.was.h)) p.h = arrLim(d.was.h * by, .5, 300);
        if (right && !arrMid(d.piece, d.was)) p.x = arrLim(d.was.x + w0 * (by - 1), 2, 300);
      }
      else if (d.mode === 'wide') {
        const m0 = arrMid(d.piece, d.was), e0 = m0 ? d.was.x + m0 + (right ? w0 / 2 : -w0 / 2) : d.was.x;
        p.w = arrLim(w0 + dx / d.pw * 100, 1, 300);
        if (right) p.x = arrLim(e0 + (p.w - w0), 2, 300); else if (m0) p.x = e0;
      }
      else if (d.mode === 'tall') p.h = arrLim(h0 + dy / d.ph * 100, 1, 300);
    }
    else if (d.mode === 'move') { p.x = arrLim(d.was.x + dx / d.pw * 100, -8, 96); p.y = arrLim(d.was.y + dy / d.ph * 100, -4, 94); }
    else if (d.piece === 'head') p.s = arrLim(d.was.s * (d.rw + dx) / d.rw, .4, 3);
    else if (d.piece === 'names') { p.w = arrLim(d.was.w + dx / d.pw * 100, 8, 100); p.s = arrLim(d.was.s * (d.rh + dy) / d.rh, .5, 2.5); }
    else { p.w = arrLim(d.was.w + dx / d.pw * 100, 9, 120); p.h = arrLim(((d.eh || d.rh) + dy) / d.ph * 100, 7, 120); }
    arrApply();
    arrPlace();
  }
  function arrUp(e) {
    const d = arr.drag;
    if (!d || e.pointerId !== d.id) return;
    arr.drag = null;
    d.ha.classList.remove('p-ha-held');
    save();
    arrSync();
    arrSaid(); mainSaid();
  }
  function arrResized() { if (alive) { arrApply(); arrPlaceSoon(); } }
  {
    const layer = document.createElement('div');
    layer.id = 'p-home-arr';
    layer.addEventListener('pointerdown', arrDown);
    layer.addEventListener('pointermove', arrMove);
    layer.addEventListener('pointerup', arrUp);
    layer.addEventListener('pointercancel', arrUp);
    document.body.appendChild(layer);
    arr.layer = layer;
    window.addEventListener('resize', arrResized);
    if (box && window.ResizeObserver) { const ro = new ResizeObserver(arrResized); ro.observe(box); observers.push(ro); }
  }
  function setHome(v) {
    prefs.home = /^(menu|pair|asis)$/.test(v) ? v : 'board'; save();
    knobsPressed('hm', prefs.home);
    homeSync();
    mainSaid();
  }
  if (box) {
    const o = new MutationObserver(homeSync);
    o.observe(box, { childList: true });
    observers.push(o);
    box.addEventListener('click', homePick);
    box.addEventListener('keydown', homePick);
    box.addEventListener('scroll', homeScrolled, true);
    home.was = !!box.querySelector(':scope > .landing-page');
    setHome(prefs.home);
  }

  let sheetSeen = false;
  function sheetHere() { try { return getComputedStyle(root).getPropertyValue('--p-sheet').trim() === '1'; } catch (_) { return true; } }
  function goneCheck() {
    if (!alive) return;
    let gone = !!SELF && SELF.classList.contains('gobbonet-ext') && !SELF.isConnected;
    if (sheetHere()) sheetSeen = true; else if (sheetSeen) gone = true;
    if (gone && window.gobboPersona && window.gobboPersona.uninstall) window.gobboPersona.uninstall();
  }
  const goneWatch = new MutationObserver(goneCheck);
  goneWatch.observe(document.head, { childList: true });
  observers.push(goneWatch);
  [0, 600, 2500, 8000].forEach(function (ms) { later(goneCheck, ms); });

  window.gobboPersona = {
    version: '1.0.1',
    colour: paint,
    wipe: function () { blackOver(function () {}); },
    look: function (v) { if (v !== undefined) setLook(v); return lookNow(); },
    glow: function (v) { if (v !== undefined) setPhGlow(v); return phGlowNow(); },
    thread: function (move) { if (move !== undefined) setMove(move); return prefs.move; },
    pair: function () { return { on: homeTake() === 'pair', there: !!(pair.el && pair.el.isConnected), you: pair.who.you, them: pair.who.them }; },
    pieces: function (on) { if (on !== undefined) setArr(on); return { arrange: arrOn(), take: homeTake(), layout: arrLayout(homeTake()) }; },
    tidy: function () { arrTidy(); const t = prefs.homeTidy && prefs.homeTidy[homeTake()], l = arrLayout(homeTake()); return { tidied: !!(t && l && t.now === JSON.stringify(l)), layout: l }; },
    dots: function (k, v) { if (k === 'start') setDots(); else if (k !== undefined) setDots(k, k === 'apart' ? DOTS.apart.max + DOTS.apart.min - Number(v) : v); return dotsNow(); },
    home: function (take, tab, size, room) { if (take !== undefined && take !== null) setHome(take); if (tab) homeTab(tab); if (size) setHomeSize(size); if (room) setHomeRoom(room); return { take: homeTake(), tab: home.tab, size: homeSize(), room: homeRoom() }; },
    door: function () { return { lost: door.lost, drawn: door.drawn, still: door.still, scale: door.scale, every: door.every, cost: door.cost || 0, px: door.canvas ? door.canvas.width : 0, timer: door.glass ? door.glass.timer : null, live: !!door.wrap && door.wrap.classList.contains('p-door-live') }; },
    held: function () {},

    cast: function (changes) { if (changes) { Object.assign(prefs.cast, changes); save(); castKnobs(); } return { stage: root.dataset.pCast, tower: root.dataset.pTower, part: cast.part, lit: Object.assign({}, cast.lit), dive: cast.dive, syncs: cast.syncs, back: cityBackSays(), knobs: Object.assign({}, prefs.cast) }; },
    castPlace: function (part, changes) {
      if (!CAST_POSE[part]) return null;
      if (changes === 'start') prefs.cast.pose[part] = Object.assign({}, CAST_POSE[part]); else if (changes) Object.assign(prefs.cast.pose[part], changes);
      if (changes) { save(); castKnobs(); }
      return Object.assign({}, prefs.cast.pose[part]);
    },
    castPart: function (part) { castPart(part); return cast.part; },

    mods: function (changes) { if (changes) { Object.assign(prefs.mods, changes); save(); modsSync(); } return { stage: root.dataset.pMods, tab: mods.tab, part: mods.part, picked: mods.picked, syncs: mods.syncs, knobs: Object.assign({}, prefs.mods) }; },

    data: function (changes) { if (changes) { Object.assign(prefs.data, changes); save(); dataSync(); } return { stage: root.dataset.pData, tab: data.tab, syncs: data.syncs, pose: dataPanel ? dataPanel.dataset.pPose || '' : '', eyes: data.eyes ? { box: [data.eyes.x, data.eyes.y, data.eyes.open.width, data.eyes.open.height], shut: data.shut, step: data.step, steps: data.eyes.steps.length, held: data.held, blinks: data.blinks, due: data.due } : null, room: data.roomAt ? Object.assign({ draws: data.roomDraws }, data.roomAt, { things: Object.assign({}, data.roomAt.things, data.ropeAt ? { rope: { box: data.ropeAt.box } } : {}) }) : null, bed: { his: dataBedHis(), at: data.bedAt ? Object.assign({}, data.bedAt) : data.bedAt, box: data.bedBox }, light: data.glowAt, view: data.viewAt ? Object.assign({ ticks: data.viewTicks }, data.viewAt) : null, cape: data.capeAt, curtains: data.curtainAt, gusts: data.gusts, sign: { word: data.city && data.city.word === 'OBEY' ? 'OBEY' : 'BUY', swaps: data.signs }, knobs: Object.assign({}, prefs.data) }; },
    dataTab: function (tab) { dataTab(tab); return data.tab; },
    dataEyes: function (how) { return eyesHold(DATA_EYES, how); },
    dataSign: function (hold) { clearTimeout(data.signT); data.signT = 0; return dataSignSwap(hold); },
    dataLights: function () { return { laptop: data.lap, moon: data.moon }; },
    sched: function (changes) { if (changes) { Object.assign(prefs.sched, changes); save(); schedSync(); } return { stage: root.dataset.pSched, form: schedPanel ? schedPanel.dataset.pSchedForm || '' : '', syncs: sched.syncs, pose: schedPanel ? schedPanel.dataset.pPose || '' : '', eyes: sched.eyes ? { box: [sched.eyes.x, sched.eyes.y, sched.eyes.open.width, sched.eyes.open.height], shut: sched.shut, step: sched.step, steps: sched.eyes.steps.length, held: sched.held, blinks: sched.blinks, due: sched.due } : null, wall: { on: root.dataset.pSchedWall || '', at: sched.wallAt ? Object.assign({}, sched.wallAt) : sched.wallAt, box: sched.wallBox }, tower: { on: root.dataset.pSchedTower || '', at: sched.paintAt ? Object.assign({}, sched.paintAt) : sched.paintAt, box: sched.paintBox }, scene: { on: root.dataset.pSchedScene || '', tower: sched.towerAt, clock: sched.clockAt, shown: sched.shown, turned: Object.assign({}, sched.ang), punch: sched.punch, ticks: sched.ticks, held: sched.now || 0 }, knobs: Object.assign({}, prefs.sched) }; },
    schedEyes: function (how) { return eyesHold(SCHED_EYES, how); },

    eyes: function (v) { if (v !== undefined) eyesSet(v); return prefs.eyes; },
    eyesAt: function () {
      const lamp = modsPanel && modsPanel.classList.contains('open') ? modsPanel.querySelector('.p-mods-glow i[data-g="eye"]') : null;
      if (lamp) { const q = lamp.getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; }
      const who = [CFG_EYES, CAST_EYES, DATA_EYES, SCHED_EYES, ABOUT_EYES].find(function (w) { return w.st.eyes && w.st.eyes.canvas && w.st.eyes.canvas.parentNode && w.st.eyes.canvas.parentNode.classList.contains('open'); });
      if (!who) return null;
      const e = who.st.eyes, c = e.canvas.parentNode.querySelector(':scope > .p-pose-live') || e.canvas, shown = c.getClientRects().length && getComputedStyle(c).display !== 'none' ? c : e.canvas, q = e.canvas.getBoundingClientRect();
      return [q.left + e.x / e.canvas.width * q.width, q.top + e.y / e.canvas.height * q.height, e.open.width / e.canvas.width * q.width, e.open.height / e.canvas.height * q.height, shown === c ? 'wind' : 'still'];
    },
    castEyes: function (how) { if (how !== undefined) eyesHold(CAST_EYES, how); return castEyes.eyes ? { box: [castEyes.eyes.x, castEyes.eyes.y, castEyes.eyes.open.width, castEyes.eyes.open.height], shut: castEyes.shut, step: castEyes.step, held: castEyes.held, due: castEyes.due, blinks: castEyes.blinks } : null; },
    castFig: function () { const o = {}; if (castPanel) CAST_FIG_PROPS.forEach(function (n) { o[n] = castPanel.style.getPropertyValue(n); }); o.pose = castPanel ? castPanel.dataset.pPose || '' : ''; o.layered = !!live.layered && live.panel === castPanel; o.rope = rope.key; const still = castPanel ? castPanel.querySelector(':scope > .p-pose:not(.p-pose-live):not(.p-pose-glow):not(.p-pose-rope)') : null; o.ink = still && still.pInk ? still.pInk.slice() : null; return o; },
    cfgEyes: function (how) { if (how !== undefined) eyesHold(CFG_EYES, how); return cfgEyes.eyes ? { box: [cfgEyes.eyes.x, cfgEyes.eyes.y, cfgEyes.eyes.open.width, cfgEyes.eyes.open.height], shut: cfgEyes.shut, step: cfgEyes.step, held: cfgEyes.held, due: cfgEyes.due, blinks: cfgEyes.blinks } : null; },

    about: function (changes) { if (changes) { Object.assign(prefs.about, changes); save(); aboutSync(); } return { stage: root.dataset.pAbout, tab: about.tab, syncs: about.syncs, pose: aboutPanel ? aboutPanel.dataset.pPose || '' : '', known: !about.lost, eyes: about.eyes ? { box: [about.eyes.x, about.eyes.y, about.eyes.open.width, about.eyes.open.height], shut: about.shut, step: about.step, steps: about.eyes.steps.length, held: about.held, blinks: about.blinks, due: about.due } : null, knobs: Object.assign({}, prefs.about) }; },
    aboutTab: function (tab) { aboutTab(tab); return about.tab; },

    aboutGem: function (at, ev) {
      if (typeof at === 'number') { gem.held = at < 0 ? null : at; gem.dirty = true; if (at < 0) { gem.tired = false; gem.probes = []; gem.settled = false; gem.ev = 14; gem.every = 30; gem.cost = 0; gem.tick = 0; } if (typeof ev === 'number') gem.ev = Math.max(2, Math.min(14, Math.round(ev))); if (gem.raf) cancelAnimationFrame(gem.raf); if (gem.glass && aboutOpen()) aboutGemTick(performance.now()); }
      const c = gem.canvas, out = { on: aboutPanel ? aboutPanel.dataset.pAboutGem || '' : '', lost: gem.lost, plates: gem.glass ? gem.glass.plates() : 0, look: gem.look, wide: gem.glass ? gem.glass.wide() : 0, turn: gem.turn, drawn: gem.drawn, over: gem.over, ev: gem.ev, every: gem.every, wait: gem.cost, cost: gem.cost, timer: gem.glass ? gem.glass.timer : null, rate: gem.rate, beat: gem.fast, px: c ? c.width : 0, box: c ? [parseFloat(c.style.left), parseFloat(c.style.top), parseFloat(c.style.width)] : null, her: !gem.stale, held: gem.held, tired: gem.tired };
      if (typeof at === 'number' && at >= 0 && gem.glass && c && aboutOpen()) out.seen = gem.glass.seen();
      return out;
    },

    aboutEntry: function (at) {
      if (at === 'again' && aboutPanel && aboutOpen()) aboutEntryOpen(0);
      else if (typeof at === 'number' && aboutPanel && aboutOpen() && aboutEntryWanted() && entry.canvas) {
        entry.run++;
        if (entry.raf) cancelAnimationFrame(entry.raf);
        entry.raf = 0;
        if (at < 0) aboutEntryEnd(); else { entry.held = at; if (entry.phase === 'idle' || entry.phase === 'there' || entry.phase === 'wait') aboutEntrySet('mote'); aboutEntryTick(performance.now()); }
      }
      const c = entry.canvas, out = { phase: entry.phase, said: aboutPanel ? aboutPanel.dataset.pAboutGemIn || '' : '', wanted: aboutEntryWanted(), level: Math.round(entry.level * 1000) / 1000, form: Math.round(entry.form * 1000) / 1000, held: entry.held, drawn: entry.drawn, running: !!entry.raf, gem: gem.canvas ? gem.canvas.style.opacity : null,
                                      box: c ? [parseFloat(c.style.left), parseFloat(c.style.top), parseFloat(c.style.width)] : null, shown: c ? c.style.visibility === 'visible' : false, edges: entry.edges ? entry.edges.length : 0 };
      if (typeof at === 'number' && at >= 0 && c) out.seen = aboutEntrySeen();
      return out;
    },

    aboutSpace: function (read) {
      const c = space.canvas, cam = space.cam, out = { on: aboutPanel ? aboutPanel.dataset.pAboutSpace || '' : '', place: prefs.about.place, lost: space.lost, drawn: space.drawn, every: space.every, ms: Math.round(space.ms * 10) / 10, cost: Math.round(space.cost * 100) / 100, timer: !!(space.g && space.g.tq), smoothed: !!(space.g && space.g.manyFbo), beams: space.beams ? space.beams.length : 0, beamsOf: space.beamsOf, patches: space.patches, corners: space.corners, level: Math.round(entry.level * 1000) / 1000, form: Math.round(entry.form * 1000) / 1000,
                                         box: c ? [parseFloat(c.style.left), parseFloat(c.style.width), parseFloat(c.style.height)] : null, px: c ? [c.width, c.height] : null, first: !!c && aboutPanel.firstElementChild === c, light: cam ? cam.G.map(function (v) { return Math.round(v * 1000) / 1000; }) : null,
                                         sides: cam ? cam.sides.map(function (S) { return S.name + (cam.seen[S.name] ? '' : ' (not in sight)'); }) : null };
      if (read && c) out.seen = aboutSpaceSeen();
      return out;
    },
    aboutEyes: function (how) { return eyesHold(ABOUT_EYES, how); },
    schedClock: function (at) { sched.now = at ? +new Date(at) || 0 : 0; schedClockSet(); return sched.shown; },

    modsLight: function (at) { if (typeof at === 'number') { mods.held = at; modsLightRun(); } return { take: mods.take, movers: mods.movers.map(function (m) { return m.how; }), anims: mods.anims.length, running: mods.anims.filter(function (a) { return a.playState === 'running'; }).length, held: mods.held, onHer: !!mods.lit, dark: !!mods.dark, caps: mods.dark ? modsCaps(mods.take) : null, mask: !!mods.maskUrl, shafts: MODS_RAYS.length, stillAt: MODS_LIGHT.stillAt, ink: modsInk().slice(), moon: mods.fan ? { at: mods.fan.M.map(Math.round), far: Math.round(mods.fan.D), fan: Math.round((mods.fan.hi - mods.fan.lo) * 1800 / Math.PI) / 10 } : null }; },

    modsGlow: function (at, how) {
      if (typeof at === 'number') { mods.glowHeld = at < 0 ? null : { at: at, clock: how === 'clock' }; modsGlowRun(); }
      const r = function (el) { const q = el.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; };
      return { on: !!mods.glow, box: mods.glow ? r(mods.glow) : null, held: mods.glowHeld ? mods.glowHeld.at : -1, picked: modsGlowPicked(), apart: modsGlowApart(), named: !!(mods.painting && mods.painting.glows),
               all: (mods.glowAll || []).map(function (l) { return { k: l.key, g: l.kind, label: l.label, frame: l.frame }; }),
               lamps: mods.lamps.map(function (l) { const cs = getComputedStyle(l.el), a = l.el._pulse; return { g: l.kind, k: l.key, box: r(l.el), on: +cs.opacity, top: l.set.on, late: l.set.late, halo: cs.filter !== 'none', picture: cs.backgroundImage.replace(/^.*\/([^\/"]+)"?\)$/, '$1'), frame: l.frame, swell: a ? { state: a.playState, at: a.currentTime, round: a.effect.getTiming().duration } : null }; }),
               order: Array.from(modsPanel.children).filter(function (c) { return /p-pose|p-mods-(dark|lit|glow)/.test(c.className); }).map(function (c) { return String(c.className).split(' ').pop(); }) };
    },

    modsWay: function () { return { wanted: modsWayWanted(), take: modsEmerge(), asked: prefs.mods.emerge, takes: MODS_EMERGE.slice(), rise: modsRiseMs(), sink: modsSinkMs(), out: modsOutMs(), smoke: (modsSmoke() || '').length, geo: modsWayGeo(), pace: mods.wayPace || null }; },

    modsFx: function (o) {
      o = o || {};
      if (o.chip === false) { modsFxEnd(); modsFx.ok = false; }
      if (o.wind !== undefined) modsFx.still = o.wind === false;
      if (o.sparks !== undefined) modsFx.dark = o.sparks === false;
      if (o.chip === true && !modsFx.gl) modsFx.ok = undefined; else if (o.chip === true) modsFx.ok = true;
      if (typeof o.hold === 'number') { if (o.hold < 0) modsFxEnd(); else modsFxStart(o.dir === 'out' ? 'out' : 'in', o.ms > 0 ? o.ms : o.dir === 'out' ? modsSinkMs() : modsRiseMs(), o.hold); }
      const run = modsFx.run, c = modsFx.canvas, sp = modsFx.sparks, r = function (el) { const q = el.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }, t = modsFx.turns;
      const says = { chip: modsFx.ok, wind: live.ease === undefined ? null : live.ease, on: !!modsPanel && modsPanel.classList.contains('p-mods-fxon'), run: run ? { take: run.take, dir: run.dir, k: run.k, p: run.p, from: run.src, held: run.held, done: run.done, motes: run.motes.length, her: run.box } : null, last: modsFx.last,
                     canvas: c && c.parentNode ? { size: [c.width, c.height], box: r(c), shown: getComputedStyle(c).display !== 'none', before: c.nextElementSibling ? String(c.nextElementSibling.className) : '' } : null,
                     sparks: sp && sp.parentNode ? { size: [sp.width, sp.height], box: r(sp), shown: getComputedStyle(sp).display !== 'none', after: sp.previousElementSibling ? String(sp.previousElementSibling.className) : '' } : null,
                     turns: t ? { take: t.take, key: t.key, grid: [t.w, t.h], lines: t.lines, lit: t.order.length, pens: t.pens, ms: t.ms } : null };
      if (o.probe && run && c && !run.done) {
        try {
          const gl = modsFx.gl, W = c.width, H = c.height, px = new Uint8Array(W * H * 4);
          modsFxFrame(performance.now());
          gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
          const from = run.shown, own = document.createElement('canvas');
          own.width = W; own.height = H;
          const ox = own.getContext('2d', { willReadFrequently: true });
          ox.drawImage(from, 0, 0);
          const od = ox.getImageData(0, 0, W, H).data;
          let seen = 0, differ = 0, hers = 0, lineSeen = 0, lines = 0;
          for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const a = 4 * ((H - 1 - y) * W + x), b = 4 * (y * W + x), pa = px[a + 3], oa = od[b + 3];
            if (pa > 8) seen++;
            if (oa > 8) hers++;
            const isLine = oa > 128 && od[b + 1] > 90;
            if (isLine) { lines++; if (pa > 128) lineSeen++; }
            if (Math.abs(pa - oa) > 3 || Math.abs(px[a + 1] - od[b + 1] * oa / 255) > 4) differ++;
          }
          says.probe = { seen: seen, hers: hers, differ: differ, of: W * H, lineSeen: lineSeen, lines: lines };
        } catch (e) { says.probe = { error: String(e) }; }
      }
      if (o.turn && t) { const at = o.turn; says.turnAt = at.map(function (q) { const x = Math.max(0, Math.min(t.w - 1, Math.round(q[0] / MODS_FX.cell))), y = Math.max(0, Math.min(t.h - 1, Math.round(q[1] / MODS_FX.cell))); return t.turn[y * t.w + x]; }); }
      return says;
    },
    modsTab: function (tab) { modsTab(tab); return mods.tab; },
    modsPart: function (part) { modsPart(part); return mods.part; },
    modsPick: function (id) { modsPick(id); return mods.picked; },
    castLight: function (i, part) { castLight(part || cast.part, i); return Object.assign({}, cast.lit); },
    castBackTimed: cityBackTimed,
    ropeLine: function () { return rope.his ? rope.his.slice() : null; },
    castWay: function (part, way, far, n) {
      const c0 = cityBackCam(CAST_PARTS[part] || part === 'edit' ? part : cast.part), w = cityBackWay(c0, far === undefined || far === null ? 9 * (+prefs.cast.flyFar || 0) : far, way === 'in');
      if (!w) return null;
      const cams = [];
      n = n > 0 ? n : 24;
      for (let i = 0; i <= n; i++) { const q = w.at(w.total * i / n); cams.push({ x: +q.x.toFixed(1), y: +q.y.toFixed(1), z: +q.z.toFixed(1), yaw: +q.yaw.toFixed(4), pitch: +q.pitch.toFixed(4), roll: +q.roll.toFixed(4), f: +q.f.toFixed(4), hit: cityBackHits(q.x, q.y, q.z, 3) }); }
      return { total: Math.round(w.total), hits: w.hits, joined: Math.round(w.joined), cams: cams };
    },
    castWayTimed: function (part, way, n) {
      const c0 = cityBackCam(CAST_PARTS[part] || part === 'edit' ? part : cast.part), back = way === 'in', w = cityBackWay(c0, 9 * (+prefs.cast.flyFar || 0), back);
      if (!w) return null;
      const cams = [];
      n = n > 0 ? n : 100;
      for (let i = 0; i <= n; i++) {
        const k = i / n, e = cityBackPace(back ? 'out' : 'in', k), l = back ? (1 - e) * w.total : e * w.total, q = w.at(l, back ? 1 - k : k), aim = cityBackAim(Object.assign({}, c0, q));
        cams.push({ x: q.x, y: q.y, z: q.z, yaw: q.yaw, pitch: q.pitch, roll: q.roll, f: q.f, len: l, hit: cityBackHits(q.x, q.y, q.z, 3), aim: [aim.x, aim.y] });
      }
      return { total: w.total, hits: w.hits, joined: w.joined, turn: w.turn, ms: back ? Math.max(150, +prefs.cast.flyIn || 520) * tNow() : castOutMs() * 1.25, cams: cams };
    },
    castWayShow: function (part, way, share) {
      const c0 = cityBackCam(part), w = cityBackWay(c0, 9 * (+prefs.cast.flyFar || 0), way === 'in');
      if (!w || !cityBack.ctx || cityBack.raf) return false;
      cityBackDraw(Object.assign({}, c0, w.at(w.total * share), { clear: 0 }), 0);
      cityBackLife(Object.assign({}, c0, w.at(w.total * share)), cityBack.view);
      return true;
    },
    castBackTrue: function (on) { cityBack.exact = !!on; if (cityBack.cam && cityBack.ctx && !cityBack.raf) cityBackDraw(cityBack.cam, 0); return cityBackSays(); },
    castBackSlow: function (on) { cityBack.forced = on === undefined || on === null ? null : !!on; if (cityBack.forced !== null) cityBack.slow = cityBack.forced; return cityBack.slow; },
    castLifeAt: function (t) { cityBack.held = t === undefined || t === null ? -1 : +t; if (cityBack.cam && cityBack.view) cityBackLife(cityBack.cam, cityBack.view); cityBackLifeOn(); return cityBackSays().life; },

    scene: function () { return { wanted: sceneWanted(cfgPanel), on: live.panel === castPanel ? 'cast' : live.panel === cfgPanel ? 'config' : live.panel && live.panel === modsPanel ? 'mods' : null, live: live.on, thread: live.viaWorker, ms: live.ms, pixels: live.pixels, moving: live.moving, calm: live.calmN, both: live.both, box: live.box, layered: !!live.layered,
                                  size: [live.W, live.H], turns: live.th.slice(), T: live.wT, every: live.gap, rate: live.rate, tick: live.tick, glow: glow.on, glowAt: glow.F }; },

    sceneBench: function (n) { return new Promise(function (done) { if (!live.on) { done(-1); return; } live.bench = done; windSend({ t: 'bench', n: n || 60 }); }); },
    sceneAt: function (T, turns) { if (!live.on) return false; live.frozen = true; live.T = T; windSend({ t: 'at', T: T, turns: turns || null }); return true; },
    sceneGo: function () { if (!live.on) return false; live.frozen = false; windSend({ t: 'start' }); return true; },
    poses: function () { return { loaded: POSE_FILES.filter(function (n) { return poseSrc[n]; }) }; },

    posePicture: function (name, hex) {
      if (!poseSrc[name]) return null;
      const c = document.createElement('canvas');
      paintPose(c, name, [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }));
      return c.toDataURL('image/png');
    },

    poseLight: function (name, hex) {
      if (!poseSrc[name]) return null;
      const c = document.createElement('canvas');
      paintPose(c, name, [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }));
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, lit = poseLights(name), seen = {};
      let best = null;
      for (let i = 0; i < lit.length; i++) {
        if (lit[i] < 255 || d[4 * i + 3] < 255) continue;
        const k = d[4 * i] + ',' + d[4 * i + 1] + ',' + d[4 * i + 2];
        seen[k] = (seen[k] || 0) + 1;
        if (!best || seen[k] > seen[best]) best = k;
      }
      return best ? { rgb: best.split(',').map(Number), n: seen[best] } : null;
    },

    pose: function (name, panel) {
      panel = panel || document.getElementById('settings-modal');
      const canvas = panel && panel.querySelector(':scope > .p-pose');
      if (!canvas || !panel.classList.contains('p-pose-on') || !poseSrc[name] || !poseSrc[name].data) return false;
      try { paintPose(canvas, name, inkOf(panel)); } catch (_) { return false; }
      panel.dataset.pPose = name;
      sceneIn(panel, canvas, name);
      if (panel === cfgPanel) slideCheck();
      return true;
    },
    move: setMove,
    config: function (changes) {
      if (changes) {
        if (changes.mode) setCfgMode(changes.mode);
        Object.keys(changes).forEach(function (k) { if (k !== 'mode') prefs.cfg[k] = changes[k]; });
        save(); applyCfgKnobs();
      }
      const g = menu.groups[menu.g];
      const it = g && g.items[menu.j];
      const label = menu.shown && menu.shown.querySelector(':scope > label');
      return { mode: prefs.cfg.mode, knobs: Object.assign({}, prefs.cfg), depth: menu.depth,
               sections: menu.groups.map(function (x) { return x.name; }), section: g ? g.name : null,
               settings: g ? g.items.map(function (x) { return x.name; }) : [], setting: it ? it.name : null,
               shown: menu.shown ? (label ? label.textContent : menu.shown.textContent).replace(/\s+/g, ' ').trim().slice(0, 40) : null,
               search: searchBox() ? searchBox().value : '' };
    },
    step: function (dir, col) { step(col || activeCol(), dir || 1, 'key'); },
    goto: function (where) { return gotoMenu(where); },
    lab: function () { openLab(); },
    dive: function () { dive(); },
    back: function () { back(); },
    speed: setSpeed,
    set: function (changes) { Object.assign(prefs, changes); save(); },
    prefs: prefs,
    uninstall: function () {
      alive = false;
      observers.forEach(function (o) { o.disconnect(); });
      timers.forEach(clearTimeout);
      Object.keys(ORIG).forEach(function (name) { window[name] = ORIG[name]; });
      unransom(sideTitle); unransom(threadTitle);
      document.querySelectorAll('.p-home-nogroups').forEach(function (el) { el.remove(); });
      document.querySelectorAll('.sidebar-header .p-logo, .sidebar-header .p-logo-say').forEach(function (el) { el.remove(); });

      clearTimeout(mainSaidT); followStop(false); delete root.dataset.pArriving; delete root.dataset.pBench;
      document.removeEventListener('keydown', followLetGo, true);
      if (box) ['wheel', 'touchstart', 'pointerdown'].forEach(function (n) { box.removeEventListener(n, followLetGo); });
      document.removeEventListener('keydown', catKey, true);
      window.removeEventListener('resize', catSync);
      if (catPanel) { catPanel.removeEventListener('contextmenu', catContext); catPanel.removeEventListener('click', catFilter, true); catPanel.querySelectorAll('.p-cat-deal').forEach(function (c) { c.classList.remove('p-cat-deal'); c.style.removeProperty('--p-i'); }); }
      catUnseat(); cat.on = false; delete root.dataset.pCat;
      if (cfgPanel) cfgPanel.classList.remove('p-cat-on');
      if (cfgCard) cfgCard.inert = false;
      window.removeEventListener('resize', doorResized);
      if (calm.removeEventListener) calm.removeEventListener('change', doorResized);
      if (door.raf) cancelAnimationFrame(door.raf);
      if (door.glass) { try { const lose = door.glass.gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch (_) {} }
      if (door.wrap) { door.wrap.remove(); door.wrap = null; door.canvas = null; door.glass = null; }

      if (box) { box.removeEventListener('click', homePick); box.removeEventListener('keydown', homePick); box.removeEventListener('scroll', homeScrolled, true); box.classList.remove('p-home'); delete box.dataset.pHomeTab; }
      delete root.dataset.pHome;
      root.style.removeProperty('--p-home-size'); root.style.removeProperty('--p-home-room');
      ['--p-dot-r', '--p-dot-t', '--p-dot-fade', '--p-dot-dark'].forEach(function (v) { root.style.removeProperty(v); }); delete root.dataset.pDotFade; delete root.dataset.pDotDark;

      window.removeEventListener('resize', arrResized);
      clearTimeout(arr.saidT); clearTimeout(arr.late); if (arr.raf) cancelAnimationFrame(arr.raf);
      arr.vars.forEach(function (v) { root.style.removeProperty(v); }); arr.vars = [];
      delete root.dataset.pHomeFree;
      if (pair.el) { pair.el.remove(); pair.el = null; }
      if (arr.layer) { arr.layer.remove(); arr.layer = null; }
      delete document.documentElement.dataset.pWipeMark;
      delete document.documentElement.dataset.pCast; delete root.dataset.pCastPull;
      window.removeEventListener('resize', castQueue);
      window.removeEventListener('resize', castKnobsAt);
      window.removeEventListener('resize', modsQueue);
      window.removeEventListener('resize', dataQueue);
      if (calm.removeEventListener) calm.removeEventListener('change', dataQueue);
      document.removeEventListener('keydown', dataKey, true);
      clearTimeout(data.blinkT); clearTimeout(data.saveT); clearTimeout(data.viewT); data.eyes = null;
      if (dataPanel) {
        dataPanel.removeEventListener('click', dataBare, true);
        dataUnmark();
        dataPanel.querySelectorAll('[data-p-dt]').forEach(function (el) { delete el.dataset.pDt; });
        [data.tabs, data.knobs, data.room, data.bed, data.glow, data.view, data.props, data.grips].forEach(function (el) { if (el) el.remove(); });
        delete dataPanel.dataset.pDataTab;
        ['--p-dt-es', '--p-dt-ex', '--p-dt-ey', '--p-dt-col', '--p-dt-lines'].forEach(function (v) { dataPanel.style.removeProperty(v); });
      }
      delete root.dataset.pData; delete root.dataset.pDataPurple; delete root.dataset.pDataRoom; delete root.dataset.pDataBed; delete root.dataset.pDataPlace;
      window.removeEventListener('resize', schedQueue);
      if (calm.removeEventListener) calm.removeEventListener('change', schedQueue);
      document.removeEventListener('keydown', schedKey, true);
      clearTimeout(sched.blinkT); clearTimeout(sched.saveT); sched.eyes = null;
      if (schedPanel) {
        schedPanel.removeEventListener('click', schedBare, true);
        [sched.clockT, sched.freeT].forEach(function (t) { clearTimeout(t); });
        if (sched.onTime) { const time = document.getElementById('sched-time'); if (time) { time.removeEventListener('input', sched.onTime); time.removeEventListener('change', sched.onTime); } }
        delete root.dataset.pSchedScene; delete root.dataset.pSchedWall; delete root.dataset.pSchedTower;
        [sched.knobs, sched.head, sched.scene].forEach(function (el) { if (el) el.remove(); });
        delete schedPanel.dataset.pSchedForm;
        ['--p-sc-es', '--p-sc-ex', '--p-sc-ey', '--p-sc-lx', '--p-sc-col', '--p-sc-punch', '--p-sc-punch-o', '--p-sc-punch-ol'].forEach(function (v) { schedPanel.style.removeProperty(v); });
      }
      delete root.dataset.pSched; delete root.dataset.pSchedOrange;
      [dataPanel, schedPanel, aboutPanel, cfgPanel, castPanel, modsPanel].forEach(function (p) { if (!p) return; shadeClear(p); p.classList.remove('p-shade', 'p-shade-veil', 'p-shade-gone'); p.style.removeProperty('--p-shade-out'); });
      window.removeEventListener('resize', shadeSized); if (phone.removeEventListener) phone.removeEventListener('change', phoneTurned);
      window.removeEventListener('resize', aboutQueue);
      if (calm.removeEventListener) { calm.removeEventListener('change', aboutQueue); calm.removeEventListener('change', liveCalm); calm.removeEventListener('change', calmNote); }
      document.removeEventListener('keydown', aboutKey, true);
      clearTimeout(about.blinkT); clearTimeout(about.saveT); about.eyes = null; clearTimeout(cfgEyes.blinkT); cfgEyes.eyes = null; clearTimeout(castEyes.blinkT); castEyes.eyes = null; clearTimeout(eyesSaveT); if (eyesKnob) eyesKnob.remove(); if (modsPanel) modsPanel.style.removeProperty('--p-pose-lean-eye');
      window.removeEventListener('resize', exitByTitleAll); EXIT_BY_TITLE.forEach(function (id) { const p = document.getElementById(id); if (p) { p.style.removeProperty('--p-exit-x'); p.style.removeProperty('--p-exit-y'); } });
      if (aboutPanel) {
        aboutPanel.removeEventListener('click', aboutBare, true);
        aboutPanel.querySelectorAll('[data-p-ab], [data-p-ab-name], [data-p-ab-box], [data-p-ab-brand]').forEach(function (el) { delete el.dataset.pAb; delete el.dataset.pAbName; delete el.dataset.pAbBox; delete el.dataset.pAbBrand; });
        [about.tabs, about.knobs, about.sign].forEach(function (el) { if (el) el.remove(); });
        if (gem.raf) cancelAnimationFrame(gem.raf);
        if (entry.raf) cancelAnimationFrame(entry.raf);
        if (entry.canvas) { entry.canvas.remove(); entry.canvas = null; entry.x = null; }
        if (space.raf) cancelAnimationFrame(space.raf);
        clearTimeout(space.jobT);
        if (space.canvas) { try { const lose = space.gl && space.gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch (_) {} space.canvas.remove(); space.canvas = null; space.gl = null; space.g = null; space.cam = null; }
        if (gem.canvas) { try { const lose = gem.glass.gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch (_) {} gem.canvas.remove(); gem.canvas = null; gem.glass = null; }
        aboutPanel.classList.remove('p-about-rest');
        delete aboutPanel.dataset.pAboutTab; delete aboutPanel.dataset.pAboutGem; delete aboutPanel.dataset.pAboutGemIn; delete aboutPanel.dataset.pAboutSpace;
        ['--p-ab-es', '--p-ab-ax', '--p-ab-ey', '--p-ab-lx', '--p-ab-col'].forEach(function (v) { aboutPanel.style.removeProperty(v); });
      }
      delete root.dataset.pAbout; delete root.dataset.pAboutRed;
      if (calm.removeEventListener) calm.removeEventListener('change', modsQueue);
      document.removeEventListener('keydown', modsKey, true);
      if (modsPanel) modsPanel.removeEventListener('click', modsBare, true);
      clearTimeout(mods.paceT);
      mods.anims.forEach(function (a) { try { a.cancel(); } catch (_) {} }); mods.anims = []; mods.movers = [];
      ['maskUrl'].forEach(function (k) { if (mods[k]) { try { URL.revokeObjectURL(mods[k]); } catch (_) {} mods[k] = ''; } });
      mods.lamps.forEach(function (l) { if (l.el && l.el._pulse) { try { l.el._pulse.cancel(); } catch (_) {} l.el._pulse = null; } }); mods.lamps = [];
      if (modsPanel) modsHer().forEach(function (el) { ['--hx', '--hy', '--p-md-smoke'].forEach(function (v) { el.style.removeProperty(v); }); });
      modsWay.timers.forEach(clearTimeout); modsWay.timers = [];
      clearTimeout(modsFx.warmT);
      if (modsPanel) modsFxEnd();
      cancelAnimationFrame(modsFx.gustRaf);
      [modsFx.canvas, modsFx.sparks].forEach(function (el) { if (el) el.remove(); });
      if (modsFx.gl) { try { const lose = modsFx.gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch (_) {} }
      modsFx.canvas = modsFx.gl = modsFx.sparks = modsFx.sx = modsFx.turns = null;
      if (modsPanel) ['p-mods-way', 'p-mods-veil', 'p-mods-night', 'p-mods-rise', 'p-mods-leave', 'p-mods-sink', 'p-mods-gone', 'p-mods-fxon'].forEach(function (c) { modsPanel.classList.remove(c); });
      [mods.tabs, mods.parts, mods.card, mods.note, mods.slab, mods.lit, mods.dark, mods.glow, mods.knobs].forEach(function (el) { if (el) el.remove(); });
      if (modsPanel) { delete modsPanel.dataset.pModsTab; delete modsPanel.dataset.pModsPart; delete modsPanel.dataset.pModsEmerge; ['--p-md-top', '--p-md-es', '--p-md-ex', '--p-md-ey', '--p-md-on', '--p-md-room', '--p-md-shade', '--p-md-unlit', '--p-md-out', '--p-md-rise', '--p-md-sink', '--p-md-ix', '--p-md-iy', '--p-md-ir', '--p-md-ix1', '--p-md-iy1', '--p-md-sw', '--p-md-sh', '--p-md-s0', '--p-md-s1', '--p-md-sv'].forEach(function (v) { modsPanel.style.removeProperty(v); }); modsPanel.querySelectorAll('[data-p-mt]').forEach(function (el) { delete el.dataset.pMt; }); modsPanel.querySelectorAll('[data-p-mp]').forEach(function (el) { delete el.dataset.pMp; }); modsPanel.querySelectorAll('.p-mods-picked').forEach(function (el) { el.classList.remove('p-mods-picked'); }); }
      delete root.dataset.pMods; delete root.dataset.pModsBack; delete root.dataset.pModsParts;
      castRock.anims.forEach(function (a) { try { a.cancel(); } catch (_) {} }); castRock.anims = [];
      cancelAnimationFrame(cityBack.raf); cancelAnimationFrame(cityBack.pend); cancelAnimationFrame(cityBack.lifeRaf); cancelAnimationFrame(cityBack.fadeRaf); clearTimeout(cityBack.restT); cityBack.raf = cityBack.pend = cityBack.lifeRaf = cityBack.fadeRaf = 0; cityBack.canvas = cityBack.ctx = cityBack.lifeCtx = cityBack.topCtx = cityBack.slabCtx = null; cityBack.key = '';
      if (castPanel) { castPanel.removeEventListener('input', castTyped); document.removeEventListener('keydown', castKey, true); castPanel.classList.remove('p-cast-dive'); delete castPanel.dataset.pCastPart; delete root.dataset.pTower; CAST_PLACE_PROPS.concat(CAST_FIG_PROPS).forEach(function (n) { castPanel.style.removeProperty(n); }); castPanel.querySelectorAll('.p-cast-tabs, .p-cast-card, .p-cast-deck, .p-cast-burst, .p-cast-peek, .p-cast-knobs, .p-cast-tower, .p-cast-smear, canvas.p-cast-chip, .p-ed-nav').forEach(function (el) { el.remove(); }); document.querySelectorAll('body > .p-cast-iris').forEach(function (el) { el.remove(); }); castPanel.querySelectorAll('[data-p-sec], [data-p-sec-on]').forEach(function (el) { el.removeAttribute('data-p-sec'); el.removeAttribute('data-p-sec-on'); }); ['--p-nav-x', '--p-nav-y', '--p-act-x', '--p-act-y'].forEach(function (n) { castPanel.style.removeProperty(n); }); Object.keys(CAST_LOOK_DATA).forEach(function (k) { delete root.dataset[CAST_LOOK_DATA[k]]; }); castPanel.querySelectorAll('.p-cast-lit, .p-cast-chipped').forEach(function (el) { el.classList.remove('p-cast-lit', 'p-cast-chipped'); }); }
      delete document.documentElement.dataset.pTitle;
      delete document.documentElement.dataset.pPicker;
      delete document.documentElement.dataset.pLook; document.documentElement.style.removeProperty('--p-ph-ga');
      if (sideTitle) { sideTitle.removeEventListener('click', pickLetter, true); sideTitle.removeEventListener('keydown', pickLetter, true); }
      if (box) box.classList.remove('p-chat-in'); window.removeEventListener('resize', mainKnobsPlace);
      const row = document.getElementById('p-colours'); if (row) row.remove();
      const knobs = document.getElementById('p-knobs'); if (knobs) knobs.remove();
      delete document.documentElement.dataset.pColour;
      delete document.documentElement.dataset.pEmblem;
      delete document.documentElement.dataset.pHeld;
      document.documentElement.style.removeProperty('--p-t'); document.documentElement.style.removeProperty('--p-wipe-edge');
      root.classList.remove('p-swing');
        document.querySelectorAll('.modal > .p-field').forEach(function (f) { f.remove(); });
      clearTimeout(menu.t2);
      if (cfgPanel) {
        cfgPanel.removeEventListener('wheel', onCfgWheel, { passive: false });
        cfgPanel.removeEventListener('contextmenu', onCfgContext);
        const search = document.getElementById('cfg-search');
        if (search) search.removeEventListener('input', onCfgSearch);
        cfgPanel.querySelectorAll('.p-cfg-on').forEach(function (el) { el.classList.remove('p-cfg-on', 'p-cfg-enter', 'p-cfg-opening', 'p-cfg-leave'); });
        menu.deck.forEach(undeck); menu.deck = []; clearTimeout(menu.swapT); menu.swap = false;
        cfgPanel.removeAttribute('data-p-deck-live');
        cfgPanel.removeEventListener('click', onDeckClick, true);
        if (deckRO) deckRO.disconnect();
        cfgPanel.querySelectorAll('.p-dk-shades, .p-dk-light').forEach(function (el) { el.remove(); });
        ['--p-dk-mv', '--p-dk-shade', '--p-dk-floor', '--p-dk-e', '--p-dk-r'].forEach(function (k) { cfgPanel.style.removeProperty(k); });
        const adv = document.getElementById('cfg-advanced');
        if (adv && menu.advWas !== null) adv.open = menu.advWas;
        delete cfgPanel.dataset.pDepth;
        cfgPanel.style.removeProperty('--p-mv');
        cfgPanel.style.removeProperty('--p-pop-ms');
        cfgPanel.style.removeProperty('--p-open-oy');
        ['--p-c1n', '--p-c1rows', '--p-c2n', '--p-c2box', '--p-fit', '--p-k1sel', '--p-k2sel'].forEach(function (k) { cfgPanel.style.removeProperty(k); });
        cfgPanel.querySelectorAll('.p-cfg-found').forEach(function (el) { el.classList.remove('p-cfg-found'); });
        cfgPanel.querySelectorAll('.p-cfg-go, .p-cfg-made').forEach(function (el) { el.remove(); });
        cfgPanel.removeAttribute('data-p-direct'); cfgPanel.removeAttribute('data-p-query');
      }
      document.removeEventListener('keydown', onCfgKey, true);
      window.removeEventListener('mousedown', onCfgSideButton, true);
      window.removeEventListener('mouseup', onCfgSideButton, true);
      window.removeEventListener('auxclick', onCfgSideButton, true);
      window.removeEventListener('resize', onCfgResize);
      window.removeEventListener('resize', flatAll);
      document.removeEventListener('mousemove', onCfgPointer, true);
      document.querySelectorAll('.p-cfg-menu, .p-cfg-back, .p-cfg-knobs').forEach(function (el) { el.remove(); });
      delete document.documentElement.dataset.pCfg;
      delete document.documentElement.dataset.pCfgDive;
      delete document.documentElement.dataset.pCfgHover;
      delete document.documentElement.dataset.pCfgReact;
      ['pCfgDeck', 'pDkCut', 'pDkBack', 'pDkTag', 'pCard', 'pPreview'].forEach(function (k) { delete document.documentElement.dataset[k]; });
      if (cfgPanel) { cfgPanel.removeAttribute('data-p-search'); cfgPanel.classList.remove('p-cfg-instant'); }
      liveOff(); glowOff(); windStop();
      passClear(); if (passAnim) passAnim.cancel(); pass.remove();
      clearInterval(sceneClock);
      document.querySelectorAll('.p-city, .p-ground, .p-beams, .p-pose-live, .p-pose-glow, .p-pose-rope').forEach(function (el) { el.remove(); });
      ['pSide', 'pBeams', 'pTexture', 'pNarrow', 'pOut', 'pFlourish'].forEach(function (k) { delete document.documentElement.dataset[k]; });
      if (cfgPanel) { cfgPanel.classList.remove('p-city-run', 'p-city-still', 'p-live-on', 'p-settled', 'p-veil', 'p-inplace', 'p-way', 'p-gone', 'p-noslide'); ['--p-eli-wait', '--p-leap-y', '--p-leap-r', '--p-leap-over', '--p-out-ms', '--p-out-dx', '--p-out-d', '--p-out-lead', '--p-out-ease', '--p-out-leap'].forEach(function (k) { cfgPanel.style.removeProperty(k); }); ['--p-city-far', '--p-city-near', '--p-city-fw', '--p-city-fh', '--p-city-nw', '--p-city-nh', '--p-city-k'].forEach(function (k) { cfgPanel.style.removeProperty(k); }); }
      delete document.documentElement.dataset.pScene;
      document.querySelectorAll('.modal-backdrop > .p-pose').forEach(function (c) {
        c.parentNode.classList.remove('p-pose-on'); delete c.parentNode.dataset.pPose; c.remove();
      });
      document.querySelectorAll('.modal-backdrop[data-p-flat-of]').forEach(function (m) { m.classList.remove('p-flat'); delete m.dataset.pFlatOf; m.style.removeProperty('--p-flat-far'); m.style.removeProperty('--p-flat-near'); });
      delete window.gobboPersona;
    },
  };
})();
