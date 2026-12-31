/* @gobbonet-split js/05-persistence.js
   Moved verbatim from chat.html lines 3353-4014.
   localStorage / IndexedDB, saveState
   Load order is a contract -- see REFACTOR-PLAN.md before reordering.
   @end-split-header */
/* ================================================================
   PERSISTENCE
================================================================ */
/* ----------------------------------------------------------------
   IndexedDB persistence layer

   Why: the whole app state used to be one JSON blob in one localStorage
   key, rewritten on every save. localStorage caps at ~5 MB per origin, so
   long multi-day chats eventually hit QuotaExceededError and saves silently
   froze. IndexedDB is disk-backed (hundreds of MB to GB), async (off the
   synchronous hot path), and supports per-record writes — so a streaming
   tick can rewrite just the active thread instead of the entire history.

   Layout (db 'gobbonet-state', v1):
     - store 'meta'    (out-of-line keys): one record under key 'app' holding
       the non-threads part of the blob (settings, cards, personas, folders,
       macros, scalars). Small; rewritten wholesale on a full save.
     - store 'threads' (keyPath 'id'): one record per thread — where the
       volume lives and where per-record writes pay off.

   buildStateBlob() stays the single source of truth for the blob shape, so
   the /state server backup format is unchanged.

   Graceful fallback: if IndexedDB is unavailable (rare private-mode cases)
   STORAGE_BACKEND stays 'localstorage' and the original localStorage path
   runs unchanged, so the app still works.
---------------------------------------------------------------- */
const IDB_DB = 'gobbonet-state', IDB_VER = 2;
let _idb = null;
let STORAGE_BACKEND = 'localstorage'; // upgraded to 'idb' after a successful open

function idbOpen() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined' || !indexedDB) return reject(new Error('no-indexeddb'));
    const req = indexedDB.open(IDB_DB, IDB_VER);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('meta'))    db.createObjectStore('meta');
      if (!db.objectStoreNames.contains('threads')) db.createObjectStore('threads', { keyPath: 'id' });
      // v2 (RAG Stage 1): two local-only stores that are NEVER part of the
      // /state sync blob (telemetry is bulky; vectors are derivable). Keeping
      // them in IndexedDB out of /state matches the design's storage rules.
      //  - 'vectors':   embedding cache keyed by content hash, so re-saving a
      //                 storybook only re-embeds the chunks whose text changed.
      //  - 'telemetry': per-turn retrieval records (ring-buffered). Stage 2's
      //                 tracker reads/exports these; Stage 1 just appends.
      if (!db.objectStoreNames.contains('vectors'))   db.createObjectStore('vectors',   { keyPath: 'hash' });
      if (!db.objectStoreNames.contains('telemetry')) db.createObjectStore('telemetry', { keyPath: 'turn_id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}
function idbTx(store, mode) { return _idb.transaction(store, mode).objectStore(store); }
function idbGet(store, key)  { return new Promise((res, rej) => { const r = idbTx(store,'readonly').get(key); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
function idbGetAll(store)     { return new Promise((res, rej) => { const r = idbTx(store,'readonly').getAll(); r.onsuccess=()=>res(r.result||[]); r.onerror=()=>rej(r.error); }); }
// put(val,key): only pass `key` when defined. The 'threads' store has an
// in-line keyPath, so calling put(value, key) on it throws DataError — the
// streaming path calls idbPut('threads', thread) with no key, which must
// resolve to a bare put(value).
function idbPut(store, val, key) {
  return new Promise((res, rej) => {
    const tx = _idb.transaction(store, 'readwrite');
    const os = tx.objectStore(store);
    tx.oncomplete = () => res();
    tx.onabort = tx.onerror = () => rej(tx.error || new Error('Storage transaction aborted'));
    try {
      (key === undefined) ? os.put(val) : os.put(val, key);
      // Committed now, not whenever the browser next gets round to it -- which
      // a page being frozen may never let it do (1.8.2, COMMITTED WRITES).
      if (typeof tx.commit === 'function') tx.commit();
    }
    catch (e) { tx.abort(); rej(e); }
  });
}

// A full snapshot is one commit. Publishing meta before conversations left a
// seemingly initialized but empty database after a quota error or interrupted
// migration. Restores must not clear the old conversations until the replacement
// is guaranteed to commit, either. The marker is local-only, never synced.
function idbWriteSnapshot(blob, replace = false, original = null) {
  return new Promise((resolve, reject) => {
    const tx = _idb.transaction(['meta', 'threads'], 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(tx.error || new Error('Storage transaction aborted'));
    try {
      const threads = tx.objectStore('threads');
      if (original) tx.objectStore('meta').put(original, 'pre-split');
      if (replace) threads.clear();
      for (const thread of (blob.threads || [])) threads.put(thread);
      tx.objectStore('meta').put({ ...metaPartOf(blob), _storageLayout: 1 }, 'app');
      if (typeof tx.commit === 'function') tx.commit();
    } catch (e) { tx.abort(); reject(e); }
  });
}

let legacyBrowserRecovery = null;
let storageRecoveryMessage = '';
let storageLoadFailed = false;
// True while loadState() reads this device's history back (1.8.3). Nothing is
// saved meanwhile: what is in memory is not this device's yet.
let stateLoading = false;
// Keep both names intact: the pre-upgrade blob is the rollback copy. A failed
// copy/rename must never make that original disappear.
function legacyBrowserSnapshot() {
  let found = false;
  for (const key of [STORAGE_KEY, LEGACY_STORAGE_KEY]) {
    let raw;
    try { raw = localStorage.getItem(key); } catch (_) { continue; }
    if (raw) {
      found = true;
      try {
        const blob = JSON.parse(raw);
        if (blob && typeof blob === 'object' && !Array.isArray(blob)) {
          if (blob.threads === undefined && (Array.isArray(blob.characterCards) || Array.isArray(blob.personaCards) || (blob.settings && typeof blob.settings === 'object'))) blob.threads = [];
          if (Array.isArray(blob.threads)) return { key, raw, blob };
        }
      } catch (_) { /* another known key may hold a valid snapshot */ }
    }
  }
  if (found) throw new Error('Older browser history is not readable; original copies are preserved');
  return null;
}
function idbBulkPutThreads(threads) {
  return new Promise((res, rej) => {
    const tx = _idb.transaction('threads','readwrite'); const os = tx.objectStore('threads');
    for (const t of (threads || [])) os.put(t);
    tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
  });
}
function idbClearThreads() { return new Promise((res, rej) => { const r = idbTx('threads','readwrite').clear(); r.onsuccess=()=>res(); r.onerror=()=>rej(r.error); }); }

/* Clear one object store completely. idbClearThreads above is the same
   operation hard-coded to 'threads'; this generalises it so the purge path can
   reach the local-only stores too. */
function idbClearStore(store) {
  return new Promise((res, rej) => {
    const r = idbTx(store, 'readwrite').clear();
    r.onsuccess = () => res();
    r.onerror = () => rej(r.error);
  });
}

/**
 * Destroy every local trace of the user's data.
 *
 * This exists because saving an empty state does NOT delete anything.
 * writeFullToIdb uses idbWriteSnapshot without replacing the store, iterating the
 * array calling put() -- so an empty array iterates zero times, writes nothing,
 * and clears nothing. Every previously stored thread stays in the object store,
 * and the load path reads that store wholesale. PURGE ALL therefore reported
 * success while leaving the entire history on disk, and the threads could
 * reappear on the next reload.
 *
 * The clear-then-write pattern already existed correctly in the server-restore
 * path (06-state-sync.js). The save path never got it, because in normal use a
 * bulk put over a shrinking-but-nonempty set is close enough to right that the
 * gap stays invisible. Purge is the one caller where the set goes to zero, and
 * the one where being wrong matters most.
 *
 * Two stores are cleared here that no sync path touches:
 *   vectors   -- cached embeddings of lore and documents. Derived from user
 *                content and still descriptive of it.
 *   telemetry -- per-turn retrieval records carrying thread ids, model ids and
 *                timestamps. Enough to reconstruct conversation shape without
 *                any message text.
 *
 * Best-effort per store on purpose: one failure must not abandon the rest. A
 * partial purge should still clear everything it can reach, and say what it
 * could not.
 */
async function wipeLocalStorageAll() {
  const failed = [];
  legacyBrowserRecovery = null;
  storageRecoveryMessage = '';
  storageLoadFailed = false;

  if (STORAGE_BACKEND === 'idb' && _idb) {
    for (const store of ['threads', 'vectors', 'telemetry', 'meta']) {
      try {
        await idbClearStore(store);
      } catch (e) {
        failed.push(store);
        console.warn('[purge] could not clear', store, e && e.message);
      }
    }
    // Re-seed meta from the (already emptied) live state so the next boot finds
    // a valid record instead of falling through to the localStorage migration
    // branch and reading a key this function is about to delete.
    try {
      await idbPut('meta', metaPartOf(buildStateBlob()), 'app');
    } catch (e) {
      failed.push('meta');
      console.warn('[purge] could not reseed meta', e && e.message);
    }
  }

  // SYNC_META_KEY holds lastKnownMtime. Leaving a stale value behind is what
  // makes a "restore from server" prompt appear immediately after a factory
  // reset -- the comparison comes up against a mtime that predates nothing.
  // Built inside a try because SYNC_META_KEY is declared in 06-state-sync.js,
  // which loads after this file. At call time it always resolves -- but if that
  // file ever failed to parse, a ReferenceError while building the array would
  // escape the per-key catch below and abandon the whole wipe. For a function
  // whose entire contract is "best effort", that is the wrong failure. The
  // literals are the same values, kept only as a floor.
  let keys;
  try {
    keys = [STORAGE_KEY, LEGACY_STORAGE_KEY, SYNC_META_KEY, 'gobbonet_before_upgrade_recovery'];
  } catch (e) {
    keys = ['gobbonet_chat_state', 'gemma4_chat_state', 'gobbonet_sync_meta', 'gobbonet_before_upgrade_recovery'];
  }
  // Device-local records (DEVICE-LOCAL RECORDS below), when IndexedDB was not
  // available to hold them.
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.indexOf('gobbonet_local_') === 0) keys.push(k);
    }
  } catch (e) {}
  for (const k of keys) {
    try { localStorage.removeItem(k); } catch (e) { failed.push(k); }
  }

  try {
    if (window.__gobboTelemetry) window.__gobboTelemetry.length = 0;
  } catch (e) {}

  return failed;
}
/* ================================================================
   DEVICE-LOCAL RECORDS AND COMMITTED WRITES (1.8.2)

   Some things belong to this browser and must never sync: a lore pass's
   breadcrumb says "this device has a job running for that conversation", and
   on any other device it would be false. They live in the IndexedDB 'meta'
   store under 'local:<name>' -- never 'app', which is the synced meta -- or,
   where IndexedDB is unavailable, in localStorage. PURGE ALL clears both
   (wipeLocalStorageAll above clears the whole 'meta' store, and the
   localStorage keys below).

   saveThreadNow is the write that must land before something slow starts: one
   conversation and, optionally, one local record, in a single transaction that
   is committed (tx.commit(), where the browser has it) and resolved only once
   it has. saveState() hands the same write to a 250 ms timer, which a frozen
   page never runs. Item 3 of 1.8.2 builds the message write-ahead on this.
================================================================ */
const LOCAL_RECORD_LS_PREFIX = 'gobbonet_local_';

async function readLocalRecord(name) {
  if (STORAGE_BACKEND === 'idb' && _idb) {
    try { const v = await idbGet('meta', 'local:' + name); return (v === undefined) ? null : v; }
    catch (e) { return null; }
  }
  try {
    const raw = localStorage.getItem(LOCAL_RECORD_LS_PREFIX + name);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

/**
 * Write `thread` (may be null) and `record` ({ name, value }, may be omitted;
 * a null value deletes it) and resolve once both are on disk. Resolves false
 * instead of throwing: a caller about to start a request goes ahead either
 * way, it just has less to come back to.
 */
function saveThreadNow(thread, record) {
  return saveNow(thread, { record: record });
}

/* ================================================================
   COMMITTED WRITES (1.8.2, item 3: messages that survive tabbing)

   A message is safe once it is in IndexedDB or on the server, and both writes
   used to wait on timers: IndexedDB 250 ms after saveState(), the server 2 s
   after. A page that is frozen inside that window -- the phone locked, the app
   switched, the tab put to sleep -- runs neither, and if it is then discarded
   the message is gone. Three things close that window:

   saveNow(thread)   one conversation, written at once and committed. Used
                     where losing the moment would lose words: a message added,
                     a reply slot and its job's key, a reply or lore entry
                     folded in, a schedule fired. It resolves once the write is
                     on disk. The 250 ms debounce stays for everything else.

   dirty tracking    a reply streams between its 2.5 s saves; the feeder marks
                     its conversation dirty, and a write clears the mark.

   flushNow()        what the hide and freeze handlers run, whatever is
                     generating: the pending full save (committed), then every
                     dirty conversation and the one a turn is running in.

   A finished job is acknowledged to the server only once its reply has been
   committed (ackJobAfterSave): until then the server's copy is the one a
   reloaded page would replay, and acknowledging first used to leave a window
   where neither copy was whole.
================================================================ */
const _dirtyThreads = new Set();

/** The reply in this conversation has moved since its last write. */
function markThreadDirty(thread) {
  if (thread && thread.id) _dirtyThreads.add(thread.id);
}

/* Each write and each queued acknowledgement takes a number from one counter,
   so a write can tell which acknowledgements it covers: those queued before
   its snapshot of the conversation was taken. */
let _saveSeq = 0;
const _acksAfterSave = [];   // { threadId, jobId, seq }
function _snapSeq() { return ++_saveSeq; }

/** Acknowledge `jobId` once a write of `thread` taken after now commits. */
function ackJobAfterSave(thread, jobId) {
  if (!jobId) return;
  _acksAfterSave.push({ threadId: (thread && thread.id) || null, jobId: jobId, seq: ++_saveSeq });
}

/** A write taken at `snap` committed: acknowledge what it covers. A null
 *  threadId is a full save, which covers every conversation. */
function _drainAcks(snap, threadId) {
  for (let i = _acksAfterSave.length - 1; i >= 0; i--) {
    const a = _acksAfterSave[i];
    if (a.seq < snap && (threadId === null || a.threadId === threadId)) {
      _acksAfterSave.splice(i, 1);
      if (typeof ackJob === 'function') ackJob(a.jobId);
    }
  }
}

/* The one-thread checkpoint in saveState goes through these, so it is
   tracked like saveNow without saveState taking on any of it. */
function noteThreadWriting(threadId) { _dirtyThreads.delete(threadId); return _snapSeq(); }
function noteThreadWritten(threadId, snap) { _drainAcks(snap, threadId); }

/**
 * Write one conversation now, committed. opts:
 *   record  { name, value } -- a device-local record in the same transaction
 *           (null value deletes it)
 *   meta    true -- the settings half too (a schedule's lastFired)
 * A conversation deleted meanwhile is never written back. Resolves false
 * instead of throwing: a caller about to start something slow goes ahead
 * either way, with less to come back to.
 */
function saveNow(thread, opts) {
  opts = opts || {};
  const record = opts.record;
  if (storageLoadFailed) return Promise.resolve(false);
  const live = (thread && Array.isArray(state.threads))
    ? (state.threads.find(t => t && t.id === thread.id) || null) : null;
  if (STORAGE_BACKEND === 'idb' && _idb) {
    return new Promise((resolve) => {
      let tx;
      try { tx = _idb.transaction(['meta', 'threads'], 'readwrite'); }
      catch (e) {
        if (live) markThreadDirty(live);
        console.warn('[storage] committed write could not start:', e && e.message);
        resolve(false); return;
      }
      const snap = live ? noteThreadWriting(live.id) : _snapSeq();
      tx.oncomplete = () => {
        if (live) noteThreadWritten(live.id, snap);
        if (opts.meta) _drainAcks(snap, null);
        resolve(true);
      };
      tx.onabort = tx.onerror = () => {
        if (live) markThreadDirty(live);
        console.warn('[storage] committed write failed:', tx.error && tx.error.message);
        resolve(false);
      };
      try {
        if (live) tx.objectStore('threads').put(cleanThread(live));
        if (opts.meta) tx.objectStore('meta').put({ ...buildStateMeta(), _storageLayout: 1 }, 'app');
        if (record && record.name) {
          const meta = tx.objectStore('meta');
          if (record.value === null || record.value === undefined) meta.delete('local:' + record.name);
          else meta.put(record.value, 'local:' + record.name);
        }
        // Without this the browser commits when it gets round to it, which a
        // page being frozen may never let it do.
        if (typeof tx.commit === 'function') tx.commit();
      } catch (e) {
        try { tx.abort(); } catch (_) {}
        console.warn('[storage] committed write failed:', e && e.message);
        resolve(false);
      }
    });
  }
  // localStorage: the whole state is one synchronous write, and so is the record.
  try {
    const snap = _snapSeq();
    if (live || opts.meta) saveState({ skipServerSchedule: true, thread: live || undefined });
    if (record && record.name) {
      const k = LOCAL_RECORD_LS_PREFIX + record.name;
      if (record.value === null || record.value === undefined) localStorage.removeItem(k);
      else localStorage.setItem(k, JSON.stringify(record.value));
    }
    _drainAcks(snap, null);
    return Promise.resolve(true);
  } catch (e) {
    console.warn('[storage] committed write failed:', e && e.message);
    return Promise.resolve(false);
  }
}

/**
 * The hide and freeze flush. Everything this page holds that is not yet on
 * disk goes now, committed: the full save still waiting on its timer, then
 * each conversation a reply has moved since its last write and the one a
 * turn is running in. Only those -- not the whole library -- unless a full
 * save was pending.
 */
function flushNow() {
  if (storageLoadFailed || stateLoading) return;
  if (STORAGE_BACKEND !== 'idb' || !_idb) {
    try { saveState({ skipServerSchedule: true }); } catch (_) {}
    return;
  }
  flushPendingIdbSave();
  const ids = new Set(_dirtyThreads);
  if (typeof _turnLive !== 'undefined' && _turnLive && _turnLive.threadId) ids.add(_turnLive.threadId);
  if (typeof currentJob !== 'undefined' && currentJob && currentJob.threadId) ids.add(currentJob.threadId);
  for (const id of ids) {
    const t = (state.threads || []).find(x => x && x.id === id);
    if (t) saveNow(t);
    else _dirtyThreads.delete(id);
  }
}

// Generic helpers used by the RAG stores ('vectors', 'telemetry'). Best-effort
// callers wrap these in try/catch, so a missing store or closed db just no-ops.
function idbDelete(store, key) { return new Promise((res, rej) => { const r = idbTx(store,'readwrite').delete(key); r.onsuccess=()=>res(); r.onerror=()=>rej(r.error); }); }
function idbGetAllKeys(store)  { return new Promise((res, rej) => { const r = idbTx(store,'readonly').getAllKeys(); r.onsuccess=()=>res(r.result||[]); r.onerror=()=>rej(r.error); }); }

// Assign a parsed state blob into the live `state` object and run all the
// in-place migrations. Source-agnostic: the blob may come from IndexedDB,
// the localStorage cache, or a server-restore string — factored out of the
// old synchronous loadState so every load path shares one migration code path.
function applyLoadedState(saved) {
  try {
      // Which shape this blob was written in, before anything is read out of
      // it. null means it predates the stamp — a thing to look at, not an
      // error. A version we do not know about is the case worth shouting
      // about: the file was written by a newer GobboNet, so every write this
      // device makes splices an older shape into a document it does not fully
      // understand, and fields that version added are the ones at risk.
      // Recorded here and acted on by the migration pass, which owns the
      // decision between migrating forward and refusing to write.
      loadedSchemaVersion = (typeof saved.schemaVersion === 'number') ? saved.schemaVersion : null;
      if (loadedSchemaVersion !== null && loadedSchemaVersion > STATE_SCHEMA_VERSION) {
        console.error('[state] This history was written by a newer GobboNet (schema ' +
                      loadedSchemaVersion + '; this build understands ' + STATE_SCHEMA_VERSION +
                      '). Anything that version added is not preserved by what this build writes.');
      }

      state.threads = saved.threads || [];

      // Restore the thread order. The IndexedDB 'threads' store is keyed by
      // id, so idbGetAll('threads') hands records back in id order — the
      // array order has to be rebuilt from something. That something is now
      // `thread.order`, a number on each conversation (see CONVERSATION ORDER
      // in js/04-state.js), which is why this is a sort and not a lookup.
      //
      // Saves written before that field read their arrangement from a separate
      // `threadOrder` list of ids. It is read here, once, and carried into the
      // numeric keys by adoptLegacyThreadOrder(), which pins only the
      // conversations the user had placed against the grain of activity --
      // everything else keeps sorting by its own latest activity, which is
      // where that list had them anyway. The list is never written again;
      // loadState() persists the result straight away so this runs once.
      //
      // This used to be a tiebreaker only, which reshuffled every manual
      // arrangement on upgrade, on the grounds that numbers minted from each
      // device's copy of the list would turn every chat into a conflict. They
      // do not: reconcile compares conversations without their place in the
      // list (orderlessThread), so a difference in placement is settled
      // silently by the last writer, and devices that synced the same list
      // mint the same numbers anyway. The rank sort stays as the tiebreaker
      // for anything the keys leave equal.
      legacyThreadOrderAdopted = [];
      if (Array.isArray(saved.threadOrder) && state.threads.length > 1) {
        const rank = new Map(saved.threadOrder.map((id, i) => [id, i]));
        const unranked = saved.threadOrder.length;
        state.threads.sort((a, b) =>
          (rank.has(a.id) ? rank.get(a.id) : unranked) -
          (rank.has(b.id) ? rank.get(b.id) : unranked));
        if (typeof adoptLegacyThreadOrder === 'function') {
          legacyThreadOrderAdopted = adoptLegacyThreadOrder(saved.threadOrder);
        }
      }
      sortThreadsByOrder();

      state.activeThreadId = saved.activeThreadId || null;
      // Whether this device has ever chosen for itself. Read once, by the
      // server-preset seed in js/21-data.js: presets are taken by a device
      // with nothing of its own, and only offered to one that has settings
      // already. Recorded here because this is the only place that can tell
      // the difference — by the time boot looks, state.settings is populated
      // either way.
      hadOwnSettings = !!(saved.settings && Object.keys(saved.settings).length);
      state.settings = { ...DEFAULT_SETTINGS, ...(saved.settings || {}) };
      state.sidebarOpen = saved.sidebarOpen !== undefined ? saved.sidebarOpen : true;
      state.characterCards = saved.characterCards || [{ ...DEFAULT_CARD }];
      state.activeCardId = saved.activeCardId || 'default';

      // ── PERSONAS ─────────────────────────────────────────────────
      // If the save file is from before personas existed (no personaCards
      // field), migrate the user identity fields out of settings into a
      // freshly-minted default persona. Existing chats keep showing the
      // same name/avatar/colors because getActivePersona() now sources them.
      //
      // If personaCards already exists we honor it verbatim — that's the
      // user's saved roster.
      if (Array.isArray(saved.personaCards) && saved.personaCards.length > 0) {
        // Patch any older entries that predate fields we've added since.
        state.personaCards = saved.personaCards.map(p => ({ ...DEFAULT_PERSONA, ...p }));
        state.activePersonaId = saved.activePersonaId || state.personaCards[0].id;
      } else {
        const legacy = saved.settings || {};
        // Treat the legacy default-but-never-customized 'Guest' as unset.
        // Anyone who really wanted 'Guest' can rename their persona; this
        // covers the much larger group who just never opened settings and
        // gets a sensible 'Anonymous' default instead of an artifact name.
        const legacyName = legacy.userName;
        const personaName = (legacyName && legacyName !== 'Guest') ? legacyName : 'Anonymous';
        const migrated = {
          ...DEFAULT_PERSONA,
          name: personaName,
          avatar: legacy.userAvatar || '',
          textColor: legacy.userTextColor || '',
          dialogColor: legacy.userDialogColor || ''
        };
        state.personaCards = [migrated];
        state.activePersonaId = migrated.id;

        // Strip the moved-out fields from settings so we don't carry two
        // copies of the same data around. Old saves on disk still have
        // them, but they'll be pruned on the next saveState().
        delete state.settings.userName;
        delete state.settings.userAvatar;
        delete state.settings.userTextColor;
        delete state.settings.userDialogColor;
      }

      // Group chats (1.8.0). Absent in anything saved before them. Every
      // group is read through normalizeGroup (js/04-state.js), like one from
      // an imported file: this blob may have come from another device.
      state.groups = (typeof normalizeGroups === 'function') ? normalizeGroups(saved.groups) : [];

      state.schedules = saved.schedules || [];
      // The 🔍 switch is this device's (js/11-search.js). A stored true is
      // another device's, or a 1.8.0 one's, and never switches search on here.
      state.searchEnabled = false;
      state.folders = saved.folders || [];
      // Character and persona folders: absent in anything saved before them.
      const _castFolders = (typeof normalizeCastFolders === 'function') ? normalizeCastFolders
        : (l => Array.isArray(l) ? l : []);
      state.cardFolders = _castFolders(saved.cardFolders);
      state.personaFolders = _castFolders(saved.personaFolders);
      state.extensions = migrateExtensions(saved.extensions);
      // What mods keep (#87). Absent in anything saved before it.
      state.modData = (typeof normalizeModData === 'function') ? normalizeModData(saved.modData) : {};
      state.macros = Array.isArray(saved.macros) ? saved.macros : DEFAULT_MACROS.map(m => ({ ...m }));

      // Seed any new DEFAULT_MACROS the user hasn't seen yet.
      //
      // The contract: each default macro is seeded at most once per user.
      // Users who delete a default afterward DON'T get it re-added on the
      // next load — that would be infuriating.
      //
      // For users predating this tracking (saved.seededDefaultMacros is
      // missing), we assume any default macros that shipped before this
      // field existed (continue, fast_forward) were already seen — even
      // if they're not currently in the user's macro list (they might
      // have been deleted). New defaults added after this point will
      // seed normally.
      if (Array.isArray(saved.seededDefaultMacros)) {
        state.seededDefaultMacros = [...saved.seededDefaultMacros];
      } else {
        // Pre-tracking user: backfill with every default trigger that has
        // ever shipped, including ones since removed from DEFAULT_MACROS.
        // 'auto_continue' was shipped briefly as a static macro before
        // being replaced by the {{auto_continue_N}} chain pattern — list
        // it here so anyone who deleted it doesn't get it re-added.
        state.seededDefaultMacros = ['continue', 'fast_forward', 'auto_continue'];
      }
      for (const def of DEFAULT_MACROS) {
        if (state.seededDefaultMacros.includes(def.trigger)) continue;
        // Only inject if the user doesn't already have a macro with the
        // same trigger — don't clobber their customization.
        // Matched without regard to case, as expansion is: a user's own
        // "system" macro is theirs, and must not get a twin (1.7.9).
        const exists = state.macros.some(m => m && typeof m.trigger === 'string'
          && m.trigger.toLowerCase() === def.trigger.toLowerCase());
        if (!exists) {
          state.macros.push({ ...def });
        }
        state.seededDefaultMacros.push(def.trigger);
      }

      // Migrate threads: add folder/pin/tag/branch fields if missing
      for (const t of state.threads) {
        if (!t.hasOwnProperty('pinned'))      t.pinned      = false;
        if (!t.hasOwnProperty('folderId'))    t.folderId    = null;
        if (!t.hasOwnProperty('tags'))        t.tags        = [];
        if (!t.hasOwnProperty('forkSource'))  t.forkSource  = null;
      }
      // cardId / personaId are deliberately NOT backfilled here. Which
      // character produced a pre-1.7 message is information the app never
      // recorded, so any value invented now would be a guess presented as
      // fact — and the most available guess (the active card) is exactly the
      // wrong answer that issue #19 is about. Unstamped threads fall through
      // makeCastResolver() to getActiveCard() and render exactly as they do
      // today; anything sent from here on is stamped and correct.

      // --- MIGRATIONS ---

      // Migrate old Ollama system prompt into character cards
      if (saved.settings && saved.settings.systemPrompt && !saved.characterCards) {
        state.characterCards = [{
          ...DEFAULT_CARD,
          writingStyle: saved.settings.systemPrompt,
          personality: saved.settings.reminderPrompt || DEFAULT_CARD.personality
        }];
      }

      // Remove stale Ollama-era settings
      delete state.settings.privacyScrub;

      // Fix old Ollama model names
      if (state.settings.modelName && state.settings.modelName.includes(':')) {
        state.settings.modelName = 'auto'; // was old Ollama format
      }

      // Bump old tiny token limits — previous versions defaulted to 2048-4096
      // which starved the model. Most modern models support 128K+; 24K is a
      // safe default that fits comfortably with quantized KV cache on 16 GB.
      if (state.settings.tokenLimit && state.settings.tokenLimit < 8192) {
        console.log('[migration] Bumping tokenLimit from', state.settings.tokenLimit, 'to 24576');
        state.settings.tokenLimit = 24576;
      }

      // Clean up messages: strip runtime flags, fix empty content
      for (const thread of state.threads) {
        if (!thread.messages) continue;
        for (const m of thread.messages) {
          delete m._reasoningDone; // legacy flag from v1 parser
          delete m._parseState;    // v2 parser state
          // If assistant message has reasoning but no content, the old
          // streaming didn't split properly. Move reasoning to content.
          if (m.role === 'assistant' && m.reasoning && !m.content) {
            m.content = m.reasoning;
            m.reasoning = '';
          }
        }
      }

      // Recover orphaned turns. If a thread ends in an assistant message
      // that is completely empty (no content AND no reasoning), it's usually a
      // placeholder from a generation that was killed before a single token
      // landed — the page got navigated away / suspended in the first
      // streaming tick. Leaving it renders as a broken blank bubble and, once
      // present, makes the whole thread "look stuck."
      //
      // BUT an empty top-level assistant message is NOT always a throwaway. A
      // reroll blanks the top-level content/reasoning (so the typing indicator
      // shows) while stashing every prior generation in msg.variants. If the
      // page is saved during that pre-first-token window and then reloaded, the
      // message looks empty up top yet still carries real responses below.
      // Blindly popping it here would silently discard the whole reroll history
      // — exactly the "my responses vanished after a refresh" data loss we must
      // never cause. So we only drop a trailing empty assistant turn when there
      // is nothing to recover ANYWHERE. If it holds variants with real text, we
      // roll the dead (empty) reroll slot back to the last good variant and
      // re-mirror it, so the prior rerolls survive and the thread ends on a
      // real reply instead of a blank bubble.
      //
      // Partial replies (top-level content has *some* text) are untouched by
      // either path — those are legitimately-interrupted answers to keep. The
      // streaming-tick saves make that the common case instead of total loss;
      // only the zero-token race produces a truly empty top-level slot.
      const variantHasText = v =>
        !!v && (((v.content || '').trim()) || ((v.reasoning || '').trim()));
      for (const thread of state.threads) {
        if (!thread.messages || thread.messages.length === 0) continue;
        const last = thread.messages[thread.messages.length - 1];
        if (!last || last.role !== 'assistant') continue;

        const topEmpty =
          !((last.content || '').trim()) && !((last.reasoning || '').trim());
        if (!topEmpty) continue;

        // Interrupted reroll? Prior generations may still live in variants even
        // though the top-level slot was blanked for the typing indicator.
        if (Array.isArray(last.variants) && last.variants.length > 0) {
          // Trim only the trailing empty reroll slot(s) — the in-progress one
          // that never received a token. Earlier variants always hold text
          // (completed generations, or aborts/errors that still wrote a note),
          // so trimming from the end can never eat a real response.
          while (last.variants.length > 0 &&
                 !variantHasText(last.variants[last.variants.length - 1])) {
            last.variants.pop();
          }
          if (last.variants.length > 0) {
            // Roll back to the last surviving variant and mirror it onto the
            // message so content/reasoning/searchData are restored on screen.
            last.activeVariant = last.variants.length - 1;
            applyVariantToMessage(last);
            // One variant left means there's no history left to flip through —
            // collapse back to the plain single-variant shape so the ◀ ▶
            // navigator doesn't surface a lone 1/1. This restores the exact
            // pre-reroll state of the message.
            if (last.variants.length === 1) {
              delete last.variants;
              delete last.activeVariant;
            }
            console.log('[recover] Rolled an interrupted reroll back to its last saved response in thread', thread.id);
            continue;   // message kept — do NOT drop
          }
          // Every variant was empty: nothing to recover, fall through to drop.
        }

        thread.messages.pop();
        console.log('[recover] Dropped an empty trailing assistant placeholder in thread', thread.id);
      }
      return true;
  } catch (e) {
    console.error('Failed to apply loaded state:', e);
    return false;
  }
}

// Async loader. Picks a storage backend (IndexedDB preferred, localStorage
// fallback), reads the persisted blob, and feeds it through applyLoadedState.
// On a fresh IndexedDB that has an existing localStorage blob, performs a
// one-time forward migration into IDB (idempotent — after that `meta` exists
// and this branch is skipped). The localStorage blob is intentionally LEFT in
// place for one release as a rollback safety net (see migration plan §5).
//
// TODO(cleanup): once the IDB backend is confirmed in the wild, delete
// STORAGE_KEY after a successful migration to reclaim the ~5 MB localStorage
// cache. Keep SYNC_META_KEY (tiny) regardless.
async function loadState(rawOverride) {
  // Path A — explicit override (server restore feeds a JSON string).
  if (rawOverride !== undefined && rawOverride !== null) {
    try { applyLoadedState(JSON.parse(rawOverride)); }
    catch (e) { console.error('Failed to load state from override:', e); }
    return;
  }
  // While this device's history is being read back, what is in memory is the
  // built-in empty state. A save from it -- the hide or freeze flush, which
  // can fire at any moment -- would write that empty state over the real one
  // (on the localStorage backend, the whole history at once), so saves wait
  // (1.8.3). See NOTHING GOES TO THE SERVER BEFORE THE PAGE HAS LOADED in
  // js/06-state-sync.js for the same rule on the server's side.
  stateLoading = true;
  try { await loadStateFromStorage(); }
  finally { stateLoading = false; }
}

async function loadStateFromStorage() {
  // Path B — try IndexedDB. On any open failure, degrade to localStorage.
  try {
    _idb = await idbOpen();
    STORAGE_BACKEND = 'idb';
  } catch (e) {
    STORAGE_BACKEND = 'localstorage';
    console.warn('[storage] IndexedDB unavailable — using localStorage fallback:', e && e.message);
  }

  if (STORAGE_BACKEND === 'idb') {
    try {
      const meta = await idbGet('meta', 'app');
      const threads = await idbGetAll('threads');
      if (meta) {
        // Some older databases carry the merged document in the meta record.
        // Split it without dropping per-thread records that already exist.
        if (Array.isArray(meta.threads) && meta.threads.length) {
          const originalMeta = JSON.parse(JSON.stringify(meta));
          const byId = new Map(meta.threads.map(t => [t.id, t]));
          const conflicting = threads.some(t => byId.has(t.id) && JSON.stringify(byId.get(t.id)) !== JSON.stringify(t));
          for (const t of threads) byId.set(t.id, t);
          const merged = { ...meta, threads: Array.from(byId.values()) };
          if (!applyLoadedState(merged)) throw new Error('Could not read older browser history');
          if (conflicting) legacyBrowserRecovery = { blob: originalMeta, raw: JSON.stringify(originalMeta) };
          try {
            await idbWriteSnapshot(buildStateBlob(), true, originalMeta);
            if (conflicting) await idbPut('meta', true, 'recovery-offered');
          }
          catch (e) { storageRecoveryMessage = 'Older history is loaded, but the local migration could not be saved. Free disk space and reopen GobboNet. The original database is preserved.'; }
          return;
        }
        const retained = await idbGet('meta', 'pre-split');
        if (retained && Array.isArray(retained.threads) && await idbGet('meta', 'recovery-offered')) legacyBrowserRecovery = { blob: retained, raw: JSON.stringify(retained) };
        // An unmarked empty split database may be an interrupted old migration,
        // or a deliberate deletion. Offer the untouched old copy in DATA;
        // never guess and resurrect deleted chats automatically.
        if (!meta._storageLayout && threads.length === 0) {
          const legacy = legacyBrowserSnapshot();
          if (legacy && legacy.blob.threads.length) {
            legacyBrowserRecovery = legacy;
            try {
              await idbPut('meta', legacy.blob, 'pre-split');
              await idbPut('meta', true, 'recovery-offered');
            } catch (_) {}
            storageRecoveryMessage = 'An older browser backup with ' + legacy.blob.threads.length + ' conversation(s) is available. Open DATA > Upgrade recovery to restore it.';
          }
        }
        if (!applyLoadedState({ ...meta, threads })) throw new Error('Could not read browser history');
        await persistAdoptedThreadOrder(meta);
        return;
      }
      const legacy = legacyBrowserSnapshot();
      if (legacy || threads.length) {
        const original = legacy ? legacy.blob : { threads };
        const byId = new Map((original.threads || []).map(t => [t.id, t]));
        for (const t of threads) byId.set(t.id, t);
        if (!applyLoadedState({ ...original, threads: Array.from(byId.values()) })) throw new Error('Could not read older browser history');
        try {
          await idbWriteSnapshot(buildStateBlob(), true, original);
          console.log('[storage] Migrated older browser history into IndexedDB. Original retained.');
        } catch (mErr) {
          // Continue using the intact old backend for this session. Retry the
          // migration on the next load, not with a partially initialized DB.
          if (legacy && threads.length === 0) STORAGE_BACKEND = 'localstorage';
          storageRecoveryMessage = 'Your older history is loaded. Browser database migration could not finish; GobboNet is using the original storage and will retry next time.';
          console.warn('[storage] Migration deferred:', mErr && mErr.message);
        }
        return;
      }
      // No IDB record and no localStorage blob → fresh install; defaults stand.
      return;
    } catch (e) {
      // Reads failed after a successful open — fall through to the localStorage
      // path rather than booting empty.
      console.warn('[storage] IndexedDB read failed — falling back to localStorage:', e && e.message);
      STORAGE_BACKEND = 'localstorage';
      storageLoadFailed = true;
      storageRecoveryMessage = 'Could not read the browser database. Automatic saves and sync are paused to protect it. Reopen GobboNet to retry, or use DATA to recover a backup.';
    }
  }

  // Path C — localStorage fallback (IDB unavailable or read failed).
  try {
    const legacy = legacyBrowserSnapshot();
    if (storageLoadFailed && legacy) legacyBrowserRecovery = legacy;
    const raw = legacy ? legacy.raw : localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      // A legacy threadOrder list was just carried into the conversations'
      // own keys; write that back now so it is not carried twice (see
      // persistAdoptedThreadOrder). Best-effort, like every save here.
      if (!applyLoadedState(saved)) throw new Error('Could not apply older browser history');
      if (!storageLoadFailed && Array.isArray(saved.threadOrder)) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(buildStateBlob())); }
        catch (e) { console.warn('[order] Arrangement carried over in memory; saving it waits for the next save:', e && e.message); }
      }
    }
  } catch (e) {
    storageLoadFailed = true;
    storageRecoveryMessage = 'Could not read saved browser history. Automatic saves and sync are paused; the original is preserved. Use DATA to recover a backup.';
    console.error('Failed to load state from localStorage:', e);
  }
}

// The legacy threadOrder list is carried into numeric keys exactly once. Saved
// here, before anything else runs, rather than left for the next full save:
// were it read again after a chat had floated on new activity, the list would
// pin that chat back where it used to be. Only the pinned conversations and
// the meta record minus that one field are written -- nothing else in either
// changes. On failure the carry simply runs again next load, which is safe
// then because nothing has had a chance to move.
async function persistAdoptedThreadOrder(meta) {
  if (!meta || !Array.isArray(meta.threadOrder)) return;
  try {
    for (const t of legacyThreadOrderAdopted) await idbPut('threads', cleanThread(t));
    const { threadOrder, ...rest } = meta;
    await idbPut('meta', rest, 'app');
    if (legacyThreadOrderAdopted.length) {
      console.log('[order] Kept your sidebar arrangement: ' + legacyThreadOrderAdopted.length +
                  ' chat(s) stay where you placed them until they are next used.');
    }
  } catch (e) {
    console.warn('[order] Arrangement carried over in memory; saving it waits for the next save:', e && e.message);
  }
}

/**
 * Build a JSON string suitable for pushing to the unauthenticated /state
 * endpoint on the file server: same shape as the localStorage blob, but
 * with settings.apiKey stripped. The key stays in localStorage only
 * (same-origin, browser-sandboxed) — the /state file lives on disk in the
 * project root and is readable by any device on the LAN.
 *
 * On restore, checkServerStateOnBoot's
 *   { ...DEFAULT_SETTINGS, ...(saved.settings || {}) }
 * merge handles the missing key gracefully — the user re-enters it once.
 * That's by design; forcing re-entry beats persisting the key in plaintext
 * on an unauthenticated endpoint.
 *
 * Accepts an optional in-memory blob (saveState passes its freshly built
 * object to skip an extra build on the ~2s save loop). With no argument, it
 * builds the blob from live in-memory state via buildStateBlob(); returns '{}'
 * only if that build throws, so we never push garbage upstream.
 */
function redactedSyncJson(blob) {
  if (blob === undefined) {
    // Source from live in-memory state (the single source of truth), NOT the
    // localStorage cache. localStorage is no longer authoritative once the
    // IndexedDB backend is active; buildStateBlob() returns the same shape the
    // old localStorage read produced, so the rest of the sync layer is
    // unaffected by which storage backend is in use.
    try {
      blob = buildStateBlob();
    } catch (e) {
      console.warn('[sync] Could not build state blob for sync:', e.message);
      return '{}';
    }
  }
  if (!blob || !blob.settings) return JSON.stringify(blob);
  const redacted = { ...blob, settings: { ...blob.settings } };
  delete redacted.settings.apiKey;
  return JSON.stringify(redacted);
}

// True once a localStorage write has been refused for lack of space. We
// keep persisting to the on-disk server backup and recover the full history
// from it on reload (see checkServerStateOnBoot / restoreFromServer).
let storageQuotaHit = false;

// localStorage quota errors surface under different names/codes across
// browsers; normalize the check so we never mistake one for a generic error.
function isQuotaError(e) {
  return !!e && (
    e.name === 'QuotaExceededError' ||
    e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||  // Firefox
    e.code === 22 || e.code === 1014
  );
}

// Message fields that exist only while the app is running and are never
// persisted. Named once because two places have to agree on the list: the
// cleaner below, and the per-conversation fingerprint in 06-state-sync.js
// that decides whether a thread has changed since it was last pushed. If the
// fingerprint counted a field the cleaner strips, every thread with a live
// parser state would look permanently dirty and re-upload forever.
//
//   _reasoningDone     legacy v1 parser flag
//   _parseState        current parser state
//   _smartLimitAt      smart-limit crossing marker
//   _pendingToolCalls  tool_calls deltas collected so far this round
//   _finishReason      the round's finish_reason, read once by the tool loop
// (toolPrefix is NOT here: a reload between tool rounds replays onto it.)
const RUNTIME_MESSAGE_FIELDS = ['_reasoningDone', '_parseState', '_smartLimitAt',
                                '_pendingToolCalls', '_finishReason'];

// Strip the runtime-only message fields (never persisted) from one thread.
// Single source of truth reused by buildStateBlob and the streaming-tick
// active-thread write.
function cleanThread(t) {
  return {
    ...t,
    messages: (t.messages || []).map(m => {
      const clean = { ...m };
      for (const f of RUNTIME_MESSAGE_FIELDS) delete clean[f];
      return clean;
    })
  };
}

// In-memory `state` → the full persistable blob. The single source of truth
// for both the /state server sync (via redactedSyncJson) and the IDB writes,
// so the on-disk backup format never drifts from what we store locally.
function buildStateBlob() {
  return {
    threads: state.threads.map(cleanThread),
    ...buildStateMeta()
  };
}

// Everything in the blob that is NOT a conversation — the IDB 'meta' record,
// and the body of PUT /state/meta.
//
// Split out of buildStateBlob so the per-conversation sync can build it
// without also cleaning and copying every thread in the history: on a device
// with a few hundred megabytes of chat, "has anything outside the
// conversations changed?" should not cost a full deep copy of all of them.
// buildStateBlob spreads this, so the two can never list different keys.
function buildStateMeta() {
  // `threadOrder` used to be here: a list of every thread id, so that a load
  // could rebuild the array order the sidebar reads. It is gone, and nothing
  // replaced it — the order rides on each conversation as `thread.order`, so
  // it reconciles per conversation like everything else about one. See
  // CONVERSATION ORDER in js/04-state.js, and applyLoadedState() for the
  // one place the old list is still read.
  return {
    // Always OUR version, never the one that was loaded: this is a statement
    // about the shape of what is being written. It lives in the meta half
    // deliberately -- PUT /state/meta replaces the non-conversation keys of
    // the document wholesale, so a stamp anywhere else would be erased by the
    // first per-conversation sync.
    schemaVersion: STATE_SCHEMA_VERSION,
    activeThreadId: state.activeThreadId,
    settings: state.settings,
    characterCards: state.characterCards,
    activeCardId: state.activeCardId,
    personaCards: state.personaCards,
    activePersonaId: state.activePersonaId,
    groups: state.groups || [],
    schedules: state.schedules,
    sidebarOpen: state.sidebarOpen,
    searchEnabled: false,   // per device now (js/11-search.js); false so a 1.8.0 reader turns its own off
    folders: state.folders,
    cardFolders: state.cardFolders || [],
    personaFolders: state.personaFolders || [],
    extensions: state.extensions,
    modData: state.modData || {},
    macros: state.macros,
    seededDefaultMacros: state.seededDefaultMacros
  };
}

// The blob without `threads` — i.e. the contents of the IDB 'meta' record.
function metaPartOf(blob) {
  const { threads, _storageLayout, ...meta } = blob;
  return meta;
}

// ── IDB full-save coalescing ──────────────────────────────────────────────
// A full save rewrites the small meta record plus all thread records. Several
// saveState() calls often fire in a burst (e.g. `saveState(); renderSidebar()`
// repeated across a batch op), so we debounce the bulk write briefly. This is
// a performance nicety, not a correctness requirement — flushPendingIdbSave()
// drains it on page exit so a just-settled action can't be stranded.
let _idbFullSaveTimer = null;
let _idbPendingBlob = null;

function writeFullToIdb(blob, snap) {
  // Metadata and conversations commit together, including on ordinary saves.
  Promise.resolve()
    .then(() => idbWriteSnapshot(blob))
    .then(() => {
      // Every conversation was in it: what was queued before its snapshot is
      // covered (COMMITTED WRITES, above).
      if (typeof _drainAcks === 'function' && snap) _drainAcks(snap, null);
      if (storageQuotaHit) { // recovered (e.g. disk freed up)
        storageQuotaHit = false;
        if (typeof stateSync !== 'undefined' && stateSync.status === 'quota') {
          stateSync.status = 'ok';
          updateSyncIndicator();
        }
      }
    })
    .catch(e => {
      // IDB can still throw QuotaExceededError if the *disk* is genuinely full
      // (rare). Handle it like the old localStorage cap: keep the server backup
      // authoritative and warn — don't throw to the fire-and-forget caller.
      if (isQuotaError(e)) {
        if (!storageQuotaHit) {
          console.warn('[storage] IndexedDB quota exceeded (disk full?) — the ' +
                       'on-disk server backup remains the source of truth.');
        }
        storageQuotaHit = true;
        if (syncEnabled()) { stateSync.status = 'quota'; updateSyncIndicator(); }
      } else {
        console.warn('[storage] IndexedDB full save failed:', e && e.message);
      }
    });
}

let _idbPendingSnap = 0;
function saveFullToIdb(blob, snap) {
  _idbPendingBlob = blob;
  _idbPendingSnap = snap || 0;
  if (_idbFullSaveTimer) clearTimeout(_idbFullSaveTimer);
  _idbFullSaveTimer = setTimeout(() => {
    _idbFullSaveTimer = null;
    const b = _idbPendingBlob; _idbPendingBlob = null;
    if (b) writeFullToIdb(b, _idbPendingSnap);
  }, 250);
}

// Drain any pending debounced full save immediately (best-effort). Called from
// the page-exit path: IDB writes are async and may not complete during a
// teardown, but issuing them gives them a chance, and the most recent streaming
// tick plus the settled /state beacon cover the critical cases.
function flushPendingIdbSave() {
  if (STORAGE_BACKEND !== 'idb') return;
  if (_idbFullSaveTimer) {
    clearTimeout(_idbFullSaveTimer);
    _idbFullSaveTimer = null;
    const b = _idbPendingBlob; _idbPendingBlob = null;
    if (b) writeFullToIdb(b, _idbPendingSnap);
  }
}

function saveState(opts) {
  if (storageLoadFailed) return;
  // Still reading this device's history back (1.8.3): see stateLoading.
  if (stateLoading) return;
  // opts.skipServerSchedule: persist locally only, don't arm the debounced
  // /state push. Used by the streaming-tick saves and the visibilitychange /
  // pagehide exit save — during a generation the server push always defers
  // anyway (stateSyncWouldBeTransient). On the IDB backend this flag ALSO
  // selects the cheap active-thread-only write (see below).
  //
  // opts.localOnly: the whole state goes to this device's storage and nothing
  // is scheduled for the server -- for a save that must not push (the state
  // check at boot failed) but also must not be reduced to one conversation,
  // because what changed is a setting.
  const localOnly = !!(opts && opts.localOnly);
  const skipServerSchedule = localOnly || !!(opts && opts.skipServerSchedule);

  // Streaming checkpoints need only this thread. Choose the cheap path before
  // building the full library snapshot (including every unrelated message).
  if (STORAGE_BACKEND === 'idb' && skipServerSchedule && !localOnly) {
    const thread = opts && opts.thread ? opts.thread : getActiveThread();
    // Never a conversation deleted meanwhile: writing it back would undo the
    // delete on the next load (1.8.2).
    if (thread && Array.isArray(state.threads) && !state.threads.some(t => t && t.id === thread.id)) return;
    if (thread) {
      // Tracked like saveNow (COMMITTED WRITES): the write clears the dirty
      // mark and, once committed, acknowledges the jobs it covers.
      const snap = (typeof noteThreadWriting === 'function') ? noteThreadWriting(thread.id) : 0;
      try {
        idbPut('threads', cleanThread(thread))
          .then(() => { if (typeof noteThreadWritten === 'function') noteThreadWritten(thread.id, snap); })
          .catch(e => {
            if (typeof markThreadDirty === 'function') markThreadDirty(thread);
            console.warn('[storage] active-thread write failed:', e && e.message);
          });
      } catch (e) { console.error('Failed to serialize thread for save:', e); }
    }
    return;
  }

  // Build the snapshot once from in-memory state. If serialization fails there
  // is nothing we can persist, so bail rather than half-saving.
  let blob;
  // Numbered before it is taken: what it covers is what was queued before.
  const snap = (typeof _snapSeq === 'function') ? _snapSeq() : 0;
  try {
    blob = buildStateBlob();
  } catch (e) {
    console.error('Failed to serialize state for save:', e);
    return;
  }
  // Every conversation is in this snapshot, so none is dirty any more.
  if (typeof _dirtyThreads !== 'undefined') _dirtyThreads.clear();

  // 1) DURABLE server-side backup FIRST, decoupled from the local write.
  //    The /state file on the file server lives on disk and has no ~5MB
  //    ceiling. Scheduling it before (and independent of) the local write
  //    means a local failure can no longer also kill the backup — the complete
  //    conversation still reaches durable storage and a reload can recover it.
  //    apiKey is stripped before sending; see redactedSyncJson().
  //    (Streaming ticks pass skipServerSchedule and defer the push by design.)
  //
  //    No snapshot is serialised here any more. This used to hand
  //    redactedSyncJson(blob) — a JSON.stringify of the ENTIRE history,
  //    attachments and all — to a 2-second debounce that then threw away
  //    every copy but the last. The sync layer now works out for itself which
  //    conversations actually moved, so all this has to do is say "something
  //    changed"; see PER-CONVERSATION SYNC in 06-state-sync.js.
  if (!skipServerSchedule) {
    scheduleStateSync();
  }

  // 2) Local persistence.
  if (STORAGE_BACKEND === 'idb') {
    // Full save: meta record + all thread records (debounced/coalesced).
    saveFullToIdb(blob, snap);
    return;
  }

  // 3) localStorage fallback (IDB unavailable). The original synchronous path,
  //    kept intact so private mode / read-failure cases still work. On long
  //    histories this can exceed the quota; if it does we must NOT swallow it
  //    silently (that swallow is what froze the stored copy while the screen
  //    kept growing, so a back/reload showed a stale chat).
  let json;
  try {
    json = JSON.stringify(blob);
  } catch (e) {
    console.error('Failed to serialize state for save:', e);
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, json);
    if (typeof _drainAcks === 'function' && snap) _drainAcks(snap, null);
    if (storageQuotaHit) {
      // We fit again (e.g. after deleting some chats). Clear the warning.
      storageQuotaHit = false;
      if (typeof stateSync !== 'undefined' && stateSync.status === 'quota') {
        stateSync.status = 'ok';
        updateSyncIndicator();
      }
    }
  } catch (e) {
    if (isQuotaError(e)) {
      if (!storageQuotaHit) {
        console.warn('[storage] localStorage quota exceeded — the on-disk server ' +
                     'backup is now the source of truth for this conversation. ' +
                     'Reload to pull the full history back.');
      }
      storageQuotaHit = true;
      if (syncEnabled()) { stateSync.status = 'quota'; updateSyncIndicator(); }
    } else {
      console.error('Failed to save state to localStorage:', e);
    }
  }
}

function getActiveCard() {
  return state.characterCards.find(c => c.id === state.activeCardId) || state.characterCards[0] || DEFAULT_CARD;
}

// Returns the currently-active persona. Falls back through the list and
// finally to a synthetic DEFAULT_PERSONA so callers never have to null-check.
// Personas own the user's name, avatar, and text colors — the legacy
// state.settings.userName etc. fields are no longer read anywhere and are
// stripped from settings during migration in loadState.
function getActivePersona() {
  if (!Array.isArray(state.personaCards) || state.personaCards.length === 0) {
    return { ...DEFAULT_PERSONA };
  }
  return state.personaCards.find(p => p.id === state.activePersonaId)
      || state.personaCards[0]
      || { ...DEFAULT_PERSONA };
}

