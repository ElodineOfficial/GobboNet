package state

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/atomicfile"
)

// # Recovery (1.8.3)
//
// On 2026-12-08 a phone page that had not yet read its own chats back from the
// browser deleted every one of them on the server, and every device then
// dropped its copy. The client no longer works deletes out from what is
// missing (js/06-state-sync.js, DELETES ARE SAID, NOT INFERRED), but the server
// is the last place a chat can be kept when a client gets something wrong, so
// it now keeps three things beside each state file, in recovery/:
//
//   - RECENTLY DELETED. Every chat this package takes out of a state file -- a
//     per-chat DELETE, a whole-history upload that leaves it out, a deleted
//     backup -- is kept for TrashDays, one file per chat in
//     recovery/<file>.trash/, and any device can put it back.
//
//   - The record of deletes. A per-chat DELETE is a person deleting that chat,
//     and only that counts as a delete: /state/index lists those ids under
//     "deleted", and a device removes its own copy of a chat the server lacks
//     only when the chat is on that list. A chat missing for any other reason
//     was lost, and the device that has it puts it back. Ids and times only,
//     kept for deletedKeepDays.
//
//   - DAILY COPIES. The first write to a state file each day first copies the
//     file as it stands to recovery/<file>.<day>.json, and the newest
//     DailyCopies are kept: a last resort for what nothing above foresaw. A
//     copy is the file's own bytes, so it is sealed exactly when the file is.
//
// Every other file here goes through the state file's key, sealed when the
// install is encrypted. `gobbonet keyring` seals and unseals them with the rest
// (cmd/gobbonet/keyring.go, stateFiles), and `gobbonet uninstall` removes the
// folder with the history.
const (
	// TrashDays is how long a deleted chat can be put back (the maintainer's
	// choice for 1.8.3: a week).
	TrashDays = 7
	// DailyCopies is how many whole-history copies are kept, one per day a
	// state file was written to (the maintainer's choice for 1.8.3: three).
	DailyCopies = 3

	deletedKeepDays   = 365
	maxDeletedRecords = 2000

	whyDeleted       = "deleted"
	whyLeftOut       = "left out"
	whyBackupDeleted = "backup deleted"
)

// now is the clock, so tests can move it.
var now = time.Now

func nowMS() int64 { return now().UnixNano() / int64(time.Millisecond) }

// recoveryDir holds the recovery files of every state file in a data folder.
func recoveryDir(statePath string) string {
	return filepath.Join(filepath.Dir(statePath), "recovery")
}

// stem is a state file's name without .json: "state", or "state-phone". A
// profile name holds no dot, so "<stem>." never starts another stem's files.
func stem(statePath string) string {
	return strings.TrimSuffix(filepath.Base(statePath), ".json")
}

func trashDir(statePath string) string {
	return filepath.Join(recoveryDir(statePath), stem(statePath)+".trash")
}

// sidecar is a recovery file of t, under t's key.
func (t target) sidecar(path string) target {
	return target{path: path, key: t.key, recovery: true}
}

// --- recently deleted --------------------------------------------------------

type trashItem struct {
	Key      string `json:"key"`
	ID       string `json:"id"`
	Name     string `json:"name"`
	Messages int    `json:"messages"`
	Bytes    int    `json:"bytes"`
	At       int64  `json:"at"`
	Why      string `json:"why"`
}

type deletedRecord struct {
	ID string `json:"id"`
	At int64  `json:"at"`
}

type trashIndex struct {
	Version int             `json:"version"`
	Items   []trashItem     `json:"items"`
	Deleted []deletedRecord `json:"deleted"`
}

// A trash key names one kept chat and its file: when it was kept, and some
// randomness so two kept in the same millisecond do not collide. The time
// comes first so an item's age can be read from its file name without the key
// that unseals it -- the sweep needs that for files whose index entry is gone.
var trashKeyRe = regexp.MustCompile(`^([0-9]{13})-[0-9a-f]{8}$`)

func newTrashKey(ms int64) (string, error) {
	b := make([]byte, 4)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return fmt.Sprintf("%013d-%s", ms, hex.EncodeToString(b)), nil
}

func (t target) trashIndexTarget() target {
	return t.sidecar(filepath.Join(trashDir(t.path), "index.json"))
}

func (t target) trashItemTarget(key string) target {
	return t.sidecar(filepath.Join(trashDir(t.path), key+".json"))
}

// loadTrash reads the index of what is kept for t. None yet is an empty one.
func loadTrash(t target) (*trashIndex, error) {
	idx := &trashIndex{Version: 1}
	it := t.trashIndexTarget()
	if _, err := os.Stat(it.path); os.IsNotExist(err) {
		return idx, nil
	}
	raw, err := it.read()
	if err != nil {
		return nil, err
	}
	if err := json.Unmarshal(raw, idx); err != nil {
		return nil, fmt.Errorf("%s is not readable: %w", it.path, err)
	}
	return idx, nil
}

func saveTrash(t target, idx *trashIndex) error {
	idx.Version = 1
	if idx.Items == nil {
		idx.Items = []trashItem{}
	}
	if idx.Deleted == nil {
		idx.Deleted = []deletedRecord{}
	}
	body, err := marshalJSON(idx)
	if err != nil {
		return err
	}
	if err := os.MkdirAll(trashDir(t.path), 0o700); err != nil {
		return err
	}
	return t.trashIndexTarget().write(body)
}

// pruneTrash drops what is past keeping: items older than TrashDays (and
// their files, including any whose index entry was lost), and records of
// deletes older than deletedKeepDays or beyond the newest maxDeletedRecords.
// Reports whether the index changed.
func pruneTrash(t target, idx *trashIndex) bool {
	cutoff := nowMS() - TrashDays*24*int64(time.Hour/time.Millisecond)
	changed := false
	kept := idx.Items[:0]
	for _, it := range idx.Items {
		if it.At < cutoff {
			_ = os.Remove(t.trashItemTarget(it.Key).path)
			changed = true
			continue
		}
		kept = append(kept, it)
	}
	idx.Items = kept

	// Files the index no longer names: a crash between writing one and
	// updating the index, or an index that had to be started again.
	if entries, err := os.ReadDir(trashDir(t.path)); err == nil {
		named := map[string]bool{}
		for _, it := range idx.Items {
			named[it.Key+".json"] = true
		}
		for _, e := range entries {
			name := e.Name()
			key := strings.TrimSuffix(name, ".json")
			m := trashKeyRe.FindStringSubmatch(key)
			if e.IsDir() || m == nil || named[name] || name == key {
				continue
			}
			if ms, err := strconv.ParseInt(m[1], 10, 64); err == nil && ms < cutoff {
				_ = os.Remove(filepath.Join(trashDir(t.path), name))
			}
		}
	}

	recordCutoff := nowMS() - deletedKeepDays*24*int64(time.Hour/time.Millisecond)
	recs := idx.Deleted[:0]
	for _, d := range idx.Deleted {
		if d.At >= recordCutoff {
			recs = append(recs, d)
		} else {
			changed = true
		}
	}
	idx.Deleted = recs
	if len(idx.Deleted) > maxDeletedRecords {
		sort.SliceStable(idx.Deleted, func(i, j int) bool { return idx.Deleted[i].At > idx.Deleted[j].At })
		idx.Deleted = idx.Deleted[:maxDeletedRecords]
		changed = true
	}
	return changed
}

// threadName reads a conversation's display name, if it has one.
func threadName(raw json.RawMessage) string {
	var probe struct {
		Name string `json:"name"`
	}
	if err := json.Unmarshal(raw, &probe); err != nil {
		return ""
	}
	return probe.Name
}

// keepThreads puts chats taken out of t into its recently deleted. markDeleted
// also records them as deleted -- for a per-chat DELETE only, which is a person
// deleting that chat; a chat merely left out of an upload was not deleted by
// anyone, and a device that still has it puts it back.
//
// The caller holds t's lock, and calls this BEFORE writing the state file
// without them: a crash in between leaves a chat in both places, never in
// neither.
func keepThreads(t target, threads []json.RawMessage, why string, markDeleted bool) error {
	if len(threads) == 0 {
		return nil
	}
	idx, err := loadTrash(t)
	if err != nil {
		// An index that cannot be read must not cost a chat: start a new one
		// beside it. The old one's items are still on disk, and pruneTrash
		// collects them by age.
		log.Printf("[state] %v -- starting a new recently-deleted index", err)
		idx = &trashIndex{Version: 1}
	}
	if err := os.MkdirAll(trashDir(t.path), 0o700); err != nil {
		return err
	}
	at := nowMS()
	for _, raw := range threads {
		key, err := newTrashKey(at)
		if err != nil {
			return err
		}
		if err := t.trashItemTarget(key).write(raw); err != nil {
			return err
		}
		id, _ := threadID(raw)
		idx.Items = append(idx.Items, trashItem{
			Key: key, ID: id, Name: threadName(raw), Messages: messageCount(raw),
			Bytes: len(raw), At: at, Why: why,
		})
		if markDeleted && id != "" {
			idx.Deleted = removeRecord(idx.Deleted, id)
			idx.Deleted = append(idx.Deleted, deletedRecord{ID: id, At: at})
		}
	}
	pruneTrash(t, idx)
	return saveTrash(t, idx)
}

func removeRecord(recs []deletedRecord, id string) []deletedRecord {
	out := recs[:0]
	for _, d := range recs {
		if d.ID != id {
			out = append(out, d)
		}
	}
	return out
}

// forgetDeleted takes chats off the record of deletes: they are on the server
// again (created anew, uploaded, put back), so they are not deleted. The
// caller holds t's lock. Writes only when something changed.
func forgetDeleted(t target, ids []string) {
	if len(ids) == 0 {
		return
	}
	if _, err := os.Stat(t.trashIndexTarget().path); os.IsNotExist(err) {
		return
	}
	idx, err := loadTrash(t)
	if err != nil {
		log.Printf("[state] %v", err)
		return
	}
	alive := map[string]bool{}
	for _, id := range ids {
		alive[id] = true
	}
	out := idx.Deleted[:0]
	for _, d := range idx.Deleted {
		if !alive[d.ID] {
			out = append(out, d)
		}
	}
	if len(out) == len(idx.Deleted) {
		return
	}
	idx.Deleted = out
	if err := saveTrash(t, idx); err != nil {
		log.Printf("[state] could not update the record of deleted chats: %v", err)
	}
}

// deletedList is the record of deletes for /state/index. Never nil: an empty
// list says "this server keeps the record, and nothing is on it", which is not
// the same as an older server that keeps none.
func deletedList(t target) []deletedRecord {
	idx, err := loadTrash(t)
	if err != nil {
		log.Printf("[state] %v", err)
		return []deletedRecord{}
	}
	if idx.Deleted == nil {
		return []deletedRecord{}
	}
	return idx.Deleted
}

// --- keeping to 7 days -------------------------------------------------------

var (
	sweepMu   sync.Mutex
	lastSweep = map[string]time.Time{}
)

// SweepRecovery deletes every kept chat older than TrashDays, in every
// history's recently deleted in the data folder of statePath.
//
// "Kept for 7 days" has to hold for a history nobody opens RECOVER for, or
// deletes anything from again -- pruneTrash only runs when a trash is
// touched. The age is in each file's name, so this needs no key and runs on
// an encrypted install before anyone has signed in. An index entry whose file
// is gone is dropped the next time that index is read, as it is past the same
// cutoff. Called when the server starts and, through Handle, at most hourly.
func SweepRecovery(statePath string) {
	root := recoveryDir(statePath)
	dirs, err := os.ReadDir(root)
	if err != nil {
		return
	}
	cutoff := nowMS() - TrashDays*24*int64(time.Hour/time.Millisecond)
	for _, d := range dirs {
		if !d.IsDir() || !strings.HasSuffix(d.Name(), ".trash") {
			continue
		}
		dir := filepath.Join(root, d.Name())
		files, err := os.ReadDir(dir)
		if err != nil {
			continue
		}
		for _, f := range files {
			key := strings.TrimSuffix(f.Name(), ".json")
			m := trashKeyRe.FindStringSubmatch(key)
			if f.IsDir() || m == nil || key == f.Name() {
				continue
			}
			if ms, err := strconv.ParseInt(m[1], 10, 64); err == nil && ms < cutoff {
				if err := os.Remove(filepath.Join(dir, f.Name())); err != nil && !os.IsNotExist(err) {
					log.Printf("[state] could not remove an expired deleted chat: %v", err)
				}
			}
		}
	}
}

// maybeSweep runs SweepRecovery for a data folder at most once an hour.
func maybeSweep(statePath string) {
	dir := filepath.Dir(statePath)
	sweepMu.Lock()
	due := now().Sub(lastSweep[dir]) >= time.Hour
	if due {
		lastSweep[dir] = now()
	}
	sweepMu.Unlock()
	if due {
		SweepRecovery(statePath)
	}
}

// --- daily copies ------------------------------------------------------------

var copyDayRe = regexp.MustCompile(`^[0-9]{4}-[0-9]{2}-[0-9]{2}$`)

func copyPath(statePath, day string) string {
	return filepath.Join(recoveryDir(statePath), stem(statePath)+"."+day+".json")
}

// copyDays lists the days a copy of statePath is kept for, newest first.
func copyDays(statePath string) []string {
	entries, err := os.ReadDir(recoveryDir(statePath))
	if err != nil {
		return nil
	}
	prefix := stem(statePath) + "."
	var days []string
	for _, e := range entries {
		name := e.Name()
		if e.IsDir() || !strings.HasPrefix(name, prefix) || !strings.HasSuffix(name, ".json") {
			continue
		}
		day := strings.TrimSuffix(strings.TrimPrefix(name, prefix), ".json")
		if copyDayRe.MatchString(day) {
			days = append(days, day)
		}
	}
	sort.Sort(sort.Reverse(sort.StringSlice(days)))
	return days
}

// keepDailyCopy copies the state file as it stands, once a day, before the
// first write of that day changes it. Best effort: a copy that cannot be made
// is logged, and the write it precedes goes ahead -- refusing the person's own
// change because a spare copy failed would put the change at risk to protect
// an older version of it.
func keepDailyCopy(t target) {
	info, err := os.Stat(t.path)
	if err != nil || !info.Mode().IsRegular() {
		return // nothing written yet: nothing to keep
	}
	day := now().Format("2006-01-02")
	dest := copyPath(t.path, day)
	if _, err := os.Stat(dest); err == nil {
		return
	}
	raw, err := os.ReadFile(t.path)
	if err == nil {
		err = os.MkdirAll(recoveryDir(t.path), 0o700)
	}
	if err == nil {
		err = atomicfile.Write(dest, raw, 0o600)
	}
	if err != nil {
		log.Printf("[state] could not keep today's copy of %s: %v", t.path, err)
		return
	}
	if days := copyDays(t.path); len(days) > DailyCopies {
		for _, old := range days[DailyCopies:] {
			_ = os.Remove(copyPath(t.path, old))
		}
	}
}

// removeCopies deletes every daily copy of a state file that is itself being
// deleted. Its chats go to recently deleted first (see remove).
func removeCopies(statePath string) {
	for _, day := range copyDays(statePath) {
		_ = os.Remove(copyPath(statePath, day))
	}
}

// loadCopy reads one daily copy of t.
func loadCopy(t target, day string) (*document, os.FileInfo, error) {
	if !copyDayRe.MatchString(day) {
		return nil, nil, os.ErrNotExist
	}
	ct := t.sidecar(copyPath(t.path, day))
	info, err := os.Stat(ct.path)
	if err != nil {
		return nil, nil, err
	}
	raw, err := ct.read()
	if err != nil {
		return nil, nil, err
	}
	d, err := parseDocument(raw)
	if err != nil {
		return nil, nil, err
	}
	return d, info, nil
}

// --- putting a chat back -----------------------------------------------------

// withIdentity returns a conversation under another id and name, for a chat
// put back beside a live one that has its id.
func withIdentity(raw json.RawMessage, id, name string) (json.RawMessage, error) {
	fields := map[string]json.RawMessage{}
	if err := json.Unmarshal(raw, &fields); err != nil {
		return nil, errors.New("not a conversation object")
	}
	idJSON, err := marshalJSON(id)
	if err != nil {
		return nil, err
	}
	nameJSON, err := marshalJSON(name)
	if err != nil {
		return nil, err
	}
	fields["id"] = idJSON
	fields["name"] = nameJSON
	return marshalJSON(fields)
}

// putBack adds a kept chat to d. Under its own id when nothing on the server
// has that id now; otherwise beside it, as a copy with a new id and a name
// that says where it came from -- the live chat is never replaced.
func putBack(d *document, raw json.RawMessage, suffix string) (id, name string, copied bool, err error) {
	id, _ = threadID(raw)
	name = threadName(raw)
	if id != "" && d.find(id) < 0 {
		d.threads = append(d.threads, raw)
		d.hadThreads = true
		return id, name, false, nil
	}
	base := id
	if base == "" {
		base = "chat"
	}
	newID := base + "-r" + strconv.FormatInt(nowMS(), 36)
	for n := 2; d.find(newID) >= 0; n++ {
		newID = base + "-r" + strconv.FormatInt(nowMS(), 36) + "-" + strconv.Itoa(n)
	}
	if name == "" {
		name = "Untitled"
	}
	name += " (" + suffix + ")"
	copyRaw, err := withIdentity(raw, newID, name)
	if err != nil {
		return "", "", false, err
	}
	d.threads = append(d.threads, copyRaw)
	d.hadThreads = true
	return newID, name, true, nil
}
