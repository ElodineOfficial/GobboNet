/* @gobbonet-split js/35-browse-cards.js
   Hand-written module -- NOT produced by refactor-split.py.
   BROWSE CARDS (1.8.5): a character site in a window inside GobboNet.
   Load order is a contract -- see REFACTOR-PLAN.md before reordering.
   @end-split-header */
/* ================================================================
   BROWSE CARDS

   CAST > BROWSE CARDS opens a character card site in a window inside
   GobboNet, so finding a character doesn't mean leaving GobboNet. The person
   picks the site: AI Character Cards or Character Tavern (both let their
   pages be shown inside another page; Chub and Pygmalion do not).

   It is the site itself, used the way anyone uses it:
   - GobboNet asks the site for nothing. No API, no search of its own, no
     card list kept or hosted here. The frame loads only when the window is
     opened, and is emptied when it closes.
   - A card is downloaded with the site's own download button, into the
     browser's downloads as always. Dropping it on the bar under the window,
     or IMPORT CARD there, hands it to GobboNet's own importer
     (importCharacterCard, js/16-card-io.js), exactly as CAST's IMPORT CARD
     does. Imported code arrives switched off, as it always does.
   - The frame is sandboxed: the site can run, sign in and download, but it
     cannot move GobboNet's page somewhere else, and it is not told
     GobboNet's address (no referrer).
   - The site's own rules, sign-in and age checks apply. GobboNet ticks no
     box and fills nothing in there.
   - OPEN IN NEW TAB opens the same site in a tab of its own, for a browser
     that keeps a site's sign-in from working inside another page.

   Which site was last used is this device's own (localStorage).
================================================================ */

const BROWSE_SITES = [
  {
    id: 'aicc',
    name: 'AI Character Cards',
    url: 'https://aicharactercards.com/',
    note: 'A moderated community hub. Its SFW and NSFW badges show what a card is; adult cards are for verified adults.',
  },
  {
    id: 'tavern',
    name: 'Character Tavern',
    url: 'https://character-tavern.com/search/cards',
    note: 'A large, searchable library of community cards.',
  },
];
const BROWSE_SITE_KEY = 'gobbonet.browse.site';
// The sandbox the site runs in: everything a site needs to be used, but not
// allow-top-navigation, so nothing in it can take GobboNet's page away.
const BROWSE_SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals allow-storage-access-by-user-activation';
// No sign of the page after this long: say what to do.
const BROWSE_SLOW_MS = 15000;

let _browseSite = '';
let _browseSlowTimer = null;
let _browseWired = false;
let _browseDragDepth = 0;

function browseSiteById(id) {
  return BROWSE_SITES.find(s => s.id === id) || null;
}

function _browseRemembered() {
  try { return (typeof localStorage !== 'undefined' && localStorage.getItem(BROWSE_SITE_KEY)) || ''; } catch (e) { return ''; }
}

function _browseEls() {
  const $ = (id) => document.getElementById(id);
  return {
    modal: $('browse-modal'), frame: $('browse-frame'), pick: $('browse-pick'), stage: $('browse-stage'),
    tabs: $('browse-tabs'), newTab: $('browse-newtab'), note: $('browse-note'), slow: $('browse-slow'),
    drop: $('browse-drop'), status: $('browse-status'), file: $('browse-file'), review: $('browse-review'),
  };
}

function _browseStatus(msg, tone) {
  const { status } = _browseEls();
  if (!status) return;
  status.textContent = msg || '';
  if (tone) status.dataset.tone = tone; else delete status.dataset.tone;
}

/** Open the window. With a site remembered it opens there; otherwise the
 *  person picks one first. */
function openBrowseCards() {
  const f = _browseEls();
  if (!f.modal) return;
  _browseWire();
  f.modal.classList.add('open');
  _browseStatus('');
  if (f.review) f.review.style.display = 'none';
  const site = browseSiteById(_browseRemembered());
  if (site) browseShowSite(site.id);
  else browseShowPicker();
}

/** The first screen: which site to browse. */
function browseShowPicker() {
  const f = _browseEls();
  _browseUnload();
  _browseSite = '';
  if (f.pick) f.pick.style.display = '';
  if (f.stage) f.stage.style.display = 'none';
  if (f.newTab) f.newTab.style.display = 'none';
  _browseMarkTabs();
}

/** Show a site in the window, and remember it on this device. */
function browseShowSite(id) {
  const site = browseSiteById(id);
  const f = _browseEls();
  if (!site || !f.frame) return;
  try { localStorage.setItem(BROWSE_SITE_KEY, site.id); } catch (e) {}
  if (f.pick) f.pick.style.display = 'none';
  if (f.stage) f.stage.style.display = '';
  if (f.newTab) {
    f.newTab.style.display = '';
    f.newTab.href = site.url;
    f.newTab.setAttribute('aria-label', 'Open ' + site.name + ' in a new tab');
  }
  if (f.note) f.note.textContent = site.note;
  if (_browseSite === site.id && f.frame.getAttribute('src') === site.url) { _browseMarkTabs(); return; }
  _browseSite = site.id;
  _browseMarkTabs();
  if (f.slow) f.slow.classList.remove('show');
  clearTimeout(_browseSlowTimer);
  _browseSlowTimer = setTimeout(() => { if (f.slow) f.slow.classList.add('show'); }, BROWSE_SLOW_MS);
  f.frame.setAttribute('sandbox', BROWSE_SANDBOX);
  f.frame.setAttribute('referrerpolicy', 'no-referrer');
  f.frame.title = site.name + ', shown inside GobboNet';
  f.frame.setAttribute('src', site.url);
}

function _browseMarkTabs() {
  const { tabs } = _browseEls();
  if (!tabs) return;
  for (const b of tabs.querySelectorAll('[data-site]')) {
    const on = b.getAttribute('data-site') === _browseSite;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
}

/** Empty the frame, so a closed window asks the site for nothing more. */
function _browseUnload() {
  const { frame, slow } = _browseEls();
  clearTimeout(_browseSlowTimer);
  _browseSlowTimer = null;
  if (slow) slow.classList.remove('show');
  if (frame && frame.getAttribute('src') && frame.getAttribute('src') !== 'about:blank') frame.setAttribute('src', 'about:blank');
}

function closeBrowseCards() {
  const f = _browseEls();
  if (!f.modal || !f.modal.classList.contains('open')) return;
  f.modal.classList.remove('open');
  _browseUnload();
  _browseSite = '';
  _browseDragDepth = 0;
  if (f.drop) f.drop.classList.remove('dragging');
  if (f.frame) f.frame.style.pointerEvents = '';
}

/** Close the window and show the newest imported character in the editor,
 *  which the import already opened behind it. */
function browseReview() {
  closeBrowseCards();
}

/** Hand files to GobboNet's importer, one at a time, as CAST's IMPORT CARD
 *  does. Says how many came in. */
async function browseImportFiles(files) {
  const list = Array.from(files || []).filter(Boolean);
  if (!list.length) return 0;
  if (typeof importCharacterCard !== 'function') {
    _browseStatus('This page cannot import cards.', 'err');
    return 0;
  }
  const cards = (typeof state !== 'undefined' && state && Array.isArray(state.characterCards)) ? state.characterCards : null;
  const before = cards ? cards.length : 0;
  const names = [];
  for (const file of list) {
    const n = cards ? cards.length : 0;
    // importCharacterCard reads fileInput.files[0] and clears .value.
    await importCharacterCard({ files: [file], value: '' });
    if (cards && cards.length > n) names.push(cards[cards.length - 1].name);
  }
  const got = cards ? cards.length - before : 0;
  const f = _browseEls();
  if (got > 0) {
    _browseStatus((got === 1 ? 'Imported “' + names[0] + '”.' : 'Imported ' + got + ' characters.') +
      ' It is in your CAST; REVIEW IT closes this window and shows it. Imported code arrives switched off.', 'ok');
    if (f.review) f.review.style.display = '';
  } else {
    _browseStatus(list.length === 1
      ? 'That file did not import; the message at the bottom of the screen says why.'
      : 'None of those files imported; the messages at the bottom of the screen say why.', 'err');
  }
  return got;
}

function _browseWire() {
  if (_browseWired) return;
  const f = _browseEls();
  if (!f.modal) return;
  _browseWired = true;
  if (f.tabs) {
    f.tabs.textContent = '';
    for (const site of BROWSE_SITES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'browse-tab';
      b.setAttribute('data-site', site.id);
      b.setAttribute('aria-pressed', 'false');
      b.textContent = site.name;
      b.title = 'Browse ' + site.name + ' (' + site.url.replace(/^https:\/\//, '').replace(/\/.*$/, '') + ')';
      b.addEventListener('click', () => browseShowSite(site.id));
      f.tabs.appendChild(b);
    }
  }
  if (f.pick) {
    const list = f.pick.querySelector('.browse-pick-list');
    if (list) {
      list.textContent = '';
      for (const site of BROWSE_SITES) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'browse-pick-btn';
        const name = document.createElement('span');
        name.className = 'browse-pick-name';
        name.textContent = site.name;
        const host = document.createElement('span');
        host.className = 'browse-pick-host';
        host.textContent = site.url.replace(/^https:\/\//, '').replace(/\/.*$/, '');
        const note = document.createElement('span');
        note.className = 'browse-pick-note';
        note.textContent = site.note;
        b.appendChild(name); b.appendChild(host); b.appendChild(note);
        b.addEventListener('click', () => browseShowSite(site.id));
        list.appendChild(b);
      }
    }
  }
  if (f.frame) f.frame.addEventListener('load', () => {
    if (f.frame.getAttribute('src') === 'about:blank') return;
    clearTimeout(_browseSlowTimer);
    if (f.slow) f.slow.classList.remove('show');
  });
  if (f.file) f.file.addEventListener('change', async () => {
    const files = Array.from(f.file.files || []);
    f.file.value = '';
    await browseImportFiles(files);
  });
  // The backdrop, not the window, closes it, like the other panels.
  f.modal.addEventListener('click', (e) => { if (e.target === f.modal) closeBrowseCards(); });
  // A file dragged over the window lands on the drop bar wherever it is let
  // go: the frame stops taking the pointer while something is dragged over
  // GobboNet's part of the window.
  const dragHasFiles = (e) => !!(e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files'));
  f.modal.addEventListener('dragenter', (e) => {
    if (!dragHasFiles(e)) return;
    _browseDragDepth++;
    if (f.drop) f.drop.classList.add('dragging');
    if (f.frame) f.frame.style.pointerEvents = 'none';
  });
  f.modal.addEventListener('dragleave', () => {
    _browseDragDepth = Math.max(0, _browseDragDepth - 1);
    if (!_browseDragDepth) {
      if (f.drop) f.drop.classList.remove('dragging');
      if (f.frame) f.frame.style.pointerEvents = '';
    }
  });
  f.modal.addEventListener('dragover', (e) => {
    if (!dragHasFiles(e)) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  });
  f.modal.addEventListener('drop', async (e) => {
    if (!dragHasFiles(e)) return;
    e.preventDefault();
    e.stopPropagation();
    _browseDragDepth = 0;
    if (f.drop) f.drop.classList.remove('dragging');
    if (f.frame) f.frame.style.pointerEvents = '';
    await browseImportFiles(e.dataTransfer.files);
  });
}

// Escape closes this window and nothing under it: CAST stays open.
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const m = document.getElementById('browse-modal');
    if (!m || !m.classList.contains('open')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    closeBrowseCards();
  }, true);
}
