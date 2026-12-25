/* What the Installer's and the uninstaller's pages share. */
'use strict';
const $ = id => document.getElementById(id);

async function api(name, body) {
  const r = await fetch('api/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || 'Something went wrong.');
  return j;
}
const size = b => b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : Math.max(1, Math.round(b / 1e6)) + ' MB';
function wrong(text) { const w = document.querySelector('.page.on .wrong'); if (w) w.textContent = text || ''; }

// Follows what the worker is doing in the log and the bar, to its end.
async function follow() {
  const bar = document.querySelector('.bar');
  $('log').textContent = '';
  for (let from = 0; ;) {
    const j = await api('progress', { from });
    from = j.next;
    if (j.lines.length) {
      $('log').append(j.lines.join('\n') + '\n');
      $('log').scrollTop = $('log').scrollHeight;
      const said = j.lines.filter(l => l.trim());
      if (said.length) $('i-now').textContent = said[said.length - 1].trim();
    }
    bar.firstElementChild.style.width = (j.progress * 100) + '%';
    bar.setAttribute('aria-valuenow', Math.round(j.progress * 100));
    if (j.state === 'done') return;
    if (j.state === 'failed') throw new Error(j.error);
    await new Promise(r => setTimeout(r, 120));
  }
}
document.addEventListener('contextmenu', e => e.preventDefault());
