package state

import (
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/keyring"
)

// Recovery (1.8.3): recently deleted chats, the record of deletes, and the
// daily copies. See recovery.go for what each is for.

// at moves the package clock for one test.
func at(t *testing.T, when time.Time) {
	t.Helper()
	prev := now
	now = func() time.Time { return when }
	t.Cleanup(func() { now = prev })
}

var day1 = time.Date(2026, 12, 8, 9, 0, 0, 0, time.Local)

func trashList(t *testing.T, sp, profile string) []trashItem {
	t.Helper()
	rec := send(t, sp, req{method: http.MethodGet, target: "/state/trash" + profile})
	if rec.Code != http.StatusOK {
		t.Fatalf("GET /state/trash%s: %d %s", profile, rec.Code, rec.Body)
	}
	var out struct {
		KeepDays int         `json:"keepDays"`
		Items    []trashItem `json:"items"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &out); err != nil {
		t.Fatal(err)
	}
	if out.KeepDays != TrashDays {
		t.Errorf("keepDays = %d, want %d", out.KeepDays, TrashDays)
	}
	return out.Items
}

func deletedIDs(t *testing.T, sp, profile string) []string {
	t.Helper()
	rec := send(t, sp, req{method: http.MethodGet, target: "/state/index" + profile})
	if rec.Code != http.StatusOK {
		t.Fatalf("GET /state/index: %d %s", rec.Code, rec.Body)
	}
	var out struct {
		Deleted []deletedRecord `json:"deleted"`
	}
	raw := map[string]json.RawMessage{}
	_ = json.Unmarshal(rec.Body.Bytes(), &raw)
	if _, ok := raw["deleted"]; !ok {
		t.Fatalf("the index has no \"deleted\" field, so a device cannot tell a delete from a loss: %s", rec.Body)
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &out); err != nil {
		t.Fatal(err)
	}
	ids := []string{}
	for _, d := range out.Deleted {
		ids = append(ids, d.ID)
	}
	return ids
}

func threadIDs(t *testing.T, sp string) []string {
	t.Helper()
	d, err := parseDocument(storedBytes(t, sp))
	if err != nil {
		t.Fatal(err)
	}
	ids := []string{}
	for _, raw := range d.threads {
		id, _ := threadID(raw)
		ids = append(ids, id)
	}
	return ids
}

func deleteChat(t *testing.T, sp, id string) {
	t.Helper()
	rec := send(t, sp, req{method: http.MethodDelete, target: "/state/threads/" + id,
		headers: map[string]string{"If-Match": etagFor(t, sp, id)}})
	if rec.Code != http.StatusOK {
		t.Fatalf("DELETE %s: %d %s", id, rec.Code, rec.Body)
	}
}

func same(a, b []string) bool { return strings.Join(a, ",") == strings.Join(b, ",") }

func TestDeletedChatIsKeptAndRecorded(t *testing.T) {
	at(t, day1)
	sp := seed(t)
	deleteChat(t, sp, "beta")

	if got := threadIDs(t, sp); !same(got, []string{"alpha"}) {
		t.Fatalf("history after the delete: %v", got)
	}
	items := trashList(t, sp, "")
	if len(items) != 1 || items[0].ID != "beta" || items[0].Name != "Beta" || items[0].Messages != 2 || items[0].Why != whyDeleted {
		t.Fatalf("recently deleted: %+v", items)
	}
	if got := deletedIDs(t, sp, ""); !same(got, []string{"beta"}) {
		t.Fatalf("record of deletes: %v", got)
	}
}

func TestIndexAlwaysCarriesTheRecord(t *testing.T) {
	sp := seed(t)
	if got := deletedIDs(t, sp, ""); len(got) != 0 {
		t.Fatalf("a fresh history has deletes on record: %v", got)
	}
}

func TestRestorePutsTheChatBack(t *testing.T) {
	at(t, day1)
	sp := seed(t)
	deleteChat(t, sp, "beta")
	key := trashList(t, sp, "")[0].Key

	rec := send(t, sp, req{method: http.MethodPost, target: "/state/trash/" + key + "/restore"})
	if rec.Code != http.StatusOK {
		t.Fatalf("restore: %d %s", rec.Code, rec.Body)
	}
	b := body(t, rec)
	if b["id"] != "beta" || b["copy"] != false {
		t.Fatalf("restore answered %v", b)
	}
	if got := threadIDs(t, sp); !same(got, []string{"alpha", "beta"}) {
		t.Fatalf("history after restore: %v", got)
	}
	// Exactly as it was: the same bytes the delete took out.
	r2 := send(t, sp, req{method: http.MethodGet, target: "/state/threads/beta"})
	if !strings.Contains(r2.Body.String(), `"content":"three"`) {
		t.Fatalf("restored chat: %s", r2.Body)
	}
	if items := trashList(t, sp, ""); len(items) != 0 {
		t.Fatalf("still in recently deleted: %+v", items)
	}
	if got := deletedIDs(t, sp, ""); len(got) != 0 {
		t.Fatalf("still on the record of deletes, so devices would drop it again: %v", got)
	}
	if entries, _ := os.ReadDir(trashDir(sp)); len(entries) != 1 {
		t.Fatalf("trash folder holds %d files, want the index alone", len(entries))
	}
}

func TestRestoreBesideALiveChatMakesACopy(t *testing.T) {
	at(t, day1)
	sp := seed(t)
	deleteChat(t, sp, "beta")
	key := trashList(t, sp, "")[0].Key
	// beta is created again meanwhile.
	rec := send(t, sp, req{method: http.MethodPut, target: "/state/threads/beta",
		body: `{"id":"beta","name":"Beta again","messages":[]}`, headers: map[string]string{"If-None-Match": "*"}})
	if rec.Code != http.StatusOK {
		t.Fatalf("re-create: %d %s", rec.Code, rec.Body)
	}
	if list := send(t, sp, req{method: http.MethodGet, target: "/state/trash"}); !strings.Contains(list.Body.String(), `"live":true`) {
		t.Fatalf("the list does not say a chat with that id is in the history now: %s", list.Body)
	}
	rec = send(t, sp, req{method: http.MethodPost, target: "/state/trash/" + key + "/restore"})
	b := body(t, rec)
	if rec.Code != http.StatusOK || b["copy"] != true || b["id"] == "beta" || b["name"] != "Beta (restored)" {
		t.Fatalf("restore beside a live chat: %d %v", rec.Code, b)
	}
	if got := threadIDs(t, sp); len(got) != 3 || got[1] != "beta" {
		t.Fatalf("history: %v", got)
	}
	live := send(t, sp, req{method: http.MethodGet, target: "/state/threads/beta"})
	if !strings.Contains(live.Body.String(), "Beta again") {
		t.Fatalf("the live chat was replaced: %s", live.Body)
	}
	copied := send(t, sp, req{method: http.MethodGet, target: "/state/threads/" + b["id"].(string)})
	if !strings.Contains(copied.Body.String(), `"content":"three"`) ||
		!strings.Contains(copied.Body.String(), `"id":"`+b["id"].(string)+`"`) {
		t.Fatalf("the copy: %s", copied.Body)
	}
}

func TestCreatingADeletedChatAgainTakesItOffTheRecord(t *testing.T) {
	sp := seed(t)
	deleteChat(t, sp, "beta")
	send(t, sp, req{method: http.MethodPut, target: "/state/threads/beta",
		body: `{"id":"beta","messages":[]}`, headers: map[string]string{"If-None-Match": "*"}})
	if got := deletedIDs(t, sp, ""); len(got) != 0 {
		t.Fatalf("record after re-creating it: %v", got)
	}
}

func TestDeleteForeverAndEmpty(t *testing.T) {
	sp := seed(t)
	deleteChat(t, sp, "alpha")
	deleteChat(t, sp, "beta")
	items := trashList(t, sp, "")
	if len(items) != 2 {
		t.Fatalf("kept: %+v", items)
	}
	rec := send(t, sp, req{method: http.MethodDelete, target: "/state/trash/" + items[0].Key})
	if rec.Code != http.StatusOK || len(trashList(t, sp, "")) != 1 {
		t.Fatalf("delete forever: %d, left %d", rec.Code, len(trashList(t, sp, "")))
	}
	if _, err := os.Stat(filepath.Join(trashDir(sp), items[0].Key+".json")); !os.IsNotExist(err) {
		t.Fatal("its file is still on disk")
	}
	rec = send(t, sp, req{method: http.MethodDelete, target: "/state/trash"})
	if rec.Code != http.StatusOK || len(trashList(t, sp, "")) != 0 {
		t.Fatalf("empty: %d", rec.Code)
	}
	if entries, _ := os.ReadDir(trashDir(sp)); len(entries) != 1 {
		t.Fatalf("after emptying the folder holds %d files, want the index alone", len(entries))
	}
	// The record holds no chat, and without it a device still holding one of
	// them would take it for lost and put it back.
	if got := deletedIDs(t, sp, ""); len(got) != 2 {
		t.Fatalf("record after emptying: %v", got)
	}
}

// A backup deleted and its recently deleted emptied leaves nothing of it
// behind -- what the 1.8.3 console check does with its throwaway profile.
func TestADeletedBackupEmptiedLeavesNothing(t *testing.T) {
	at(t, day1)
	sp := statePath(t)
	q := "?profile=scratch"
	send(t, sp, req{method: http.MethodPut, target: "/state/threads/x" + q, body: `{"id":"x","messages":[]}`,
		headers: map[string]string{"If-None-Match": "*"}})
	etag := send(t, sp, req{method: http.MethodGet, target: "/state/threads/x" + q}).Header().Get("ETag")
	send(t, sp, req{method: http.MethodDelete, target: "/state/threads/x" + q, headers: map[string]string{"If-Match": etag}})
	key := trashList(t, sp, q)[0].Key
	send(t, sp, req{method: http.MethodPost, target: "/state/trash/" + key + "/restore" + q})
	if rec := send(t, sp, req{method: http.MethodDelete, target: "/state" + q}); rec.Code != http.StatusOK {
		t.Fatalf("delete backup: %d", rec.Code)
	}
	if rec := send(t, sp, req{method: http.MethodDelete, target: "/state/trash" + q}); rec.Code != http.StatusOK {
		t.Fatalf("empty: %d", rec.Code)
	}
	scratch := filepath.Join(filepath.Dir(sp), "state-scratch.json")
	for _, p := range []string{scratch, trashDir(scratch)} {
		if _, err := os.Stat(p); !os.IsNotExist(err) {
			t.Errorf("%s is left", p)
		}
	}
	if days := copyDays(scratch); len(days) != 0 {
		t.Errorf("daily copies left: %v", days)
	}
}

func TestAnUploadThatLeavesChatsOutKeepsThemButDoesNotDeleteThem(t *testing.T) {
	sp := seed(t)
	deleteChat(t, sp, "alpha") // on the record
	rec := send(t, sp, req{method: http.MethodPost, target: "/state",
		body: `{"threads":[{"id":"alpha","messages":[]},{"id":"gamma","messages":[]}],"settings":{}}`})
	if rec.Code != http.StatusOK {
		t.Fatalf("upload: %d %s", rec.Code, rec.Body)
	}
	items := trashList(t, sp, "")
	var leftOut []string
	for _, it := range items {
		if it.Why == whyLeftOut {
			leftOut = append(leftOut, it.ID)
		}
	}
	if !same(leftOut, []string{"beta"}) {
		t.Fatalf("left out: %v (all: %+v)", leftOut, items)
	}
	if got := deletedIDs(t, sp, ""); len(got) != 0 {
		t.Fatalf("record of deletes after the upload: %v -- beta was not deleted by anyone, "+
			"and alpha is on the server again", got)
	}
}

func TestAnUnreadableUploadKeepsEveryChat(t *testing.T) {
	sp := seed(t)
	send(t, sp, req{method: http.MethodPost, target: "/state", body: `[1,2,3]`})
	if items := trashList(t, sp, ""); len(items) != 2 {
		t.Fatalf("kept: %+v", items)
	}
}

func TestDeletingABackupKeepsItsChats(t *testing.T) {
	at(t, day1)
	sp := statePath(t)
	if rec := send(t, sp, req{method: http.MethodPost, target: "/state?profile=phone", body: seedDoc}); rec.Code != http.StatusOK {
		t.Fatalf("seed phone: %d", rec.Code)
	}
	phone := filepath.Join(filepath.Dir(sp), "state-phone.json")
	// A chat deleted from the profile earlier, so it has a record of deletes.
	// (Handle given the profile's own file treats it as the default one.)
	deleteChat(t, phone, "alpha")
	// A daily copy exists from the next day's first write.
	at(t, day1.Add(24*time.Hour))
	send(t, sp, req{method: http.MethodPut, target: "/state/meta?profile=phone", body: `{"settings":{}}`,
		headers: map[string]string{"If-Match": "*"}})
	if len(copyDays(phone)) == 0 {
		t.Fatal("no daily copy to see removed")
	}

	rec := send(t, sp, req{method: http.MethodDelete, target: "/state?profile=phone"})
	if rec.Code != http.StatusOK {
		t.Fatalf("delete backup: %d %s", rec.Code, rec.Body)
	}
	if _, err := os.Stat(phone); !os.IsNotExist(err) {
		t.Fatal("the backup is still there")
	}
	items := trashList(t, sp, "?profile=phone")
	if len(items) != 2 { // alpha (deleted earlier) and beta (with the backup)
		t.Fatalf("kept: %+v", items)
	}
	if len(copyDays(phone)) != 0 {
		t.Fatalf("its daily copies are left: %v", copyDays(phone))
	}
	idx, err := loadTrash(target{path: phone, key: testKey})
	if err != nil || len(idx.Deleted) != 0 {
		t.Fatalf("its record of deletes is left: %v %v", idx, err)
	}
	// And the shared history saw none of it.
	if items := trashList(t, sp, ""); len(items) != 0 {
		t.Fatalf("the shared history's recently deleted: %+v", items)
	}
}

func TestRecentlyDeletedKeepsForTrashDays(t *testing.T) {
	at(t, day1)
	sp := seed(t)
	deleteChat(t, sp, "beta")
	key := trashList(t, sp, "")[0].Key
	// An item file the index lost (a crash between the two writes).
	orphan := filepath.Join(trashDir(sp), fmt.Sprintf("%013d-0badc0de.json", day1.UnixMilli()))
	if err := os.WriteFile(orphan, []byte(`{}`), 0o600); err != nil {
		t.Fatal(err)
	}

	at(t, day1.Add(TrashDays*24*time.Hour-time.Minute))
	if len(trashList(t, sp, "")) != 1 {
		t.Fatal("gone before its time")
	}
	at(t, day1.Add(TrashDays*24*time.Hour+time.Minute))
	if items := trashList(t, sp, ""); len(items) != 0 {
		t.Fatalf("kept past %d days: %+v", TrashDays, items)
	}
	for _, p := range []string{filepath.Join(trashDir(sp), key+".json"), orphan} {
		if _, err := os.Stat(p); !os.IsNotExist(err) {
			t.Errorf("%s is still on disk", filepath.Base(p))
		}
	}
	// The record outlives the chat: a device offline for longer than a week
	// must still learn that the chat was deleted rather than put it back.
	if got := deletedIDs(t, sp, ""); !same(got, []string{"beta"}) {
		t.Fatalf("record: %v", got)
	}
	at(t, day1.Add(deletedKeepDays*24*time.Hour+time.Hour))
	trashList(t, sp, "") // any write path prunes
	if got := deletedIDs(t, sp, ""); len(got) != 0 {
		t.Fatalf("record kept past %d days: %v", deletedKeepDays, got)
	}
}

func TestTheRecordIsCapped(t *testing.T) {
	sp := statePath(t)
	tg := target{path: sp, key: testKey}
	idx := &trashIndex{Version: 1}
	base := nowMS()
	for i := 0; i < maxDeletedRecords+50; i++ {
		idx.Deleted = append(idx.Deleted, deletedRecord{ID: fmt.Sprint("c", i), At: base + int64(i)})
	}
	if !pruneTrash(tg, idx) || len(idx.Deleted) != maxDeletedRecords {
		t.Fatalf("records: %d", len(idx.Deleted))
	}
	if idx.Deleted[0].ID != fmt.Sprint("c", maxDeletedRecords+49) {
		t.Fatalf("kept the oldest instead of the newest: %s first", idx.Deleted[0].ID)
	}
}

func TestADeleteThatCannotBeKeptDoesNotHappen(t *testing.T) {
	sp := seed(t)
	// A file where the recovery folder should be: nothing can be kept.
	if err := os.WriteFile(recoveryDir(sp), []byte("in the way"), 0o600); err != nil {
		t.Fatal(err)
	}
	rec := send(t, sp, req{method: http.MethodDelete, target: "/state/threads/beta",
		headers: map[string]string{"If-Match": etagFor(t, sp, "beta")}})
	if rec.Code != http.StatusInternalServerError {
		t.Fatalf("got %d, want 500", rec.Code)
	}
	if got := threadIDs(t, sp); !same(got, []string{"alpha", "beta"}) {
		t.Fatalf("history: %v", got)
	}
}

func TestDailyCopies(t *testing.T) {
	at(t, day1)
	sp := seed(t) // the first write ever: nothing to copy yet
	if days := copyDays(sp); len(days) != 0 {
		t.Fatalf("copies after the first write: %v", days)
	}
	before := storedBytesRaw(t, sp)
	deleteChat(t, sp, "beta") // first write of day 1
	if days := copyDays(sp); !same(days, []string{"2026-12-08"}) {
		t.Fatalf("copies: %v", days)
	}
	if got := storedBytesRaw(t, copyPath(sp, "2026-12-08")); string(got) != string(before) {
		t.Fatal("the copy is not the file as it stood before the day's first write")
	}
	deleteChat(t, sp, "alpha") // a second write the same day keeps the first copy
	if got := storedBytesRaw(t, copyPath(sp, "2026-12-08")); string(got) != string(before) {
		t.Fatal("the day's copy was replaced by a later write")
	}

	for i := 1; i <= 4; i++ {
		at(t, day1.Add(time.Duration(i)*24*time.Hour))
		send(t, sp, req{method: http.MethodPut, target: "/state/meta", body: fmt.Sprintf(`{"settings":{"n":%d}}`, i),
			headers: map[string]string{"If-Match": "*"}})
	}
	if days := copyDays(sp); !same(days, []string{"2026-12-12", "2026-12-11", "2026-12-10"}) {
		t.Fatalf("kept: %v, want the newest %d", days, DailyCopies)
	}
}

// storedBytesRaw is a file's bytes as they are on disk, sealed or not.
func storedBytesRaw(t *testing.T, path string) []byte {
	t.Helper()
	raw, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	return raw
}

func TestPuttingChatsBackFromACopy(t *testing.T) {
	at(t, day1)
	sp := seed(t)
	at(t, day1.Add(24*time.Hour))
	// The day's first write is a whole upload that loses beta and shortens alpha.
	send(t, sp, req{method: http.MethodPost, target: "/state",
		body: `{"threads":[{"id":"alpha","name":"Alpha","messages":[]}],"settings":{}}`})
	day := day1.Add(24 * time.Hour).Format("2006-01-02")

	rec := send(t, sp, req{method: http.MethodGet, target: "/state/copies"})
	var list struct {
		Keep   int `json:"keep"`
		Copies []struct {
			Day     string `json:"day"`
			Threads int    `json:"threads"`
		} `json:"copies"`
	}
	_ = json.Unmarshal(rec.Body.Bytes(), &list)
	if list.Keep != DailyCopies || len(list.Copies) != 1 || list.Copies[0].Day != day || list.Copies[0].Threads != 2 {
		t.Fatalf("copies: %s", rec.Body)
	}

	rec = send(t, sp, req{method: http.MethodGet, target: "/state/copies/" + day})
	var diff struct {
		Missing []struct {
			ID       string `json:"id"`
			Messages int    `json:"messages"`
		} `json:"missing"`
		Longer []struct {
			ID       string `json:"id"`
			Messages int    `json:"messages"`
			Now      int    `json:"now"`
		} `json:"longer"`
	}
	_ = json.Unmarshal(rec.Body.Bytes(), &diff)
	if len(diff.Missing) != 1 || diff.Missing[0].ID != "beta" || len(diff.Longer) != 1 ||
		diff.Longer[0].ID != "alpha" || diff.Longer[0].Messages != 1 || diff.Longer[0].Now != 0 {
		t.Fatalf("what the copy holds: %s", rec.Body)
	}

	rec = send(t, sp, req{method: http.MethodPost, target: "/state/copies/" + day + "/restore",
		body: `{"ids":["beta","alpha","nope"]}`})
	if rec.Code != http.StatusOK {
		t.Fatalf("restore from copy: %d %s", rec.Code, rec.Body)
	}
	ids := threadIDs(t, sp)
	if len(ids) != 3 || ids[0] != "alpha" || ids[1] != "beta" || !strings.HasPrefix(ids[2], "alpha-r") {
		t.Fatalf("history after: %v", ids)
	}
	copied := send(t, sp, req{method: http.MethodGet, target: "/state/threads/" + ids[2]})
	if !strings.Contains(copied.Body.String(), `"name":"Alpha (from `+day+`)"`) {
		t.Fatalf("the copy of alpha: %s", copied.Body)
	}
	live := send(t, sp, req{method: http.MethodGet, target: "/state/threads/alpha"})
	if !strings.Contains(live.Body.String(), `"messages":[]`) {
		t.Fatalf("the live alpha was replaced: %s", live.Body)
	}
	if rec := send(t, sp, req{method: http.MethodPost, target: "/state/copies/" + day + "/restore", body: `{"ids":["nope"]}`}); rec.Code != http.StatusNotFound {
		t.Fatalf("nothing to restore: %d", rec.Code)
	}
	if rec := send(t, sp, req{method: http.MethodGet, target: "/state/copies/2001-01-01"}); rec.Code != http.StatusNotFound {
		t.Fatalf("no such copy: %d", rec.Code)
	}
}

func TestRecoveryRoutesAreExact(t *testing.T) {
	sp := seed(t)
	for _, target := range []string{
		"/state/trash/",
		"/state/trash/nonsense",
		"/state/trash/../state",
		"/state/trash/1234567890123-0badc0de/extra",
		"/state/copies/",
		"/state/copies/yesterday",
		"/state/copies/2026-12-08/extra",
	} {
		for _, method := range []string{http.MethodGet, http.MethodPost, http.MethodDelete, http.MethodPut} {
			if rec := send(t, sp, req{method: method, target: target, body: `{"ids":["a"]}`}); rec.Code != http.StatusNotFound {
				t.Errorf("%s %s: %d, want 404", method, target, rec.Code)
			}
		}
	}
	for _, c := range []struct{ method, target string }{
		{http.MethodPut, "/state/trash"},
		{http.MethodPost, "/state/trash"},
		{http.MethodPost, "/state/copies"},
		{http.MethodGet, "/state/trash/1234567890123-0badc0de/restore"},
		{http.MethodPost, "/state/trash/1234567890123-0badc0de"},
		{http.MethodPost, "/state/copies/2026-12-08"},
		{http.MethodGet, "/state/copies/2026-12-08/restore"},
	} {
		if rec := send(t, sp, req{method: c.method, target: c.target}); rec.Code != http.StatusMethodNotAllowed {
			t.Errorf("%s %s: %d, want 405", c.method, c.target, rec.Code)
		}
	}
	if got := threadIDs(t, sp); !same(got, []string{"alpha", "beta"}) {
		t.Fatalf("history touched: %v", got)
	}
	if rec := send(t, sp, req{method: http.MethodGet, target: "/state/trash?profile=../x"}); rec.Code != http.StatusBadRequest {
		t.Fatalf("bad profile: %d", rec.Code)
	}
}

// Encrypted: every recovery file is sealed, and the daily copy is the sealed
// file's own bytes.
func TestRecoveryFilesAreSealed(t *testing.T) {
	testKey = unlockedKeyring(t)
	t.Cleanup(func() { testKey = nil })
	at(t, day1)
	sp := seed(t)
	deleteChat(t, sp, "beta")
	var files []string
	_ = filepath.Walk(recoveryDir(sp), func(p string, info os.FileInfo, err error) error {
		if err == nil && !info.IsDir() {
			files = append(files, p)
		}
		return nil
	})
	if len(files) != 3 { // index, one kept chat, one daily copy
		t.Fatalf("recovery files: %v", files)
	}
	for _, f := range files {
		raw := storedBytesRaw(t, f)
		if !keyring.IsSealed(raw) {
			t.Errorf("%s is plaintext on an encrypted install", f)
		}
		if strings.Contains(string(raw), "Beta") || strings.Contains(string(raw), "three") {
			t.Errorf("%s shows the chat", f)
		}
	}
	// And it all still works.
	key := trashList(t, sp, "")[0].Key
	if rec := send(t, sp, req{method: http.MethodPost, target: "/state/trash/" + key + "/restore"}); rec.Code != http.StatusOK {
		t.Fatalf("restore sealed: %d %s", rec.Code, rec.Body)
	}
}

func TestRecoveryBehavesTheSameSealed(t *testing.T) {
	testKey = unlockedKeyring(t)
	t.Cleanup(func() { testKey = nil })
	for name, fn := range map[string]func(*testing.T){
		"DeletedChatIsKeptAndRecorded":        TestDeletedChatIsKeptAndRecorded,
		"RestorePutsTheChatBack":              TestRestorePutsTheChatBack,
		"RestoreBesideALiveChatMakesACopy":    TestRestoreBesideALiveChatMakesACopy,
		"DeleteForeverAndEmpty":               TestDeleteForeverAndEmpty,
		"ADeletedBackupEmptiedLeavesNothing":  TestADeletedBackupEmptiedLeavesNothing,
		"AnUploadThatLeavesChatsOutKeeps":     TestAnUploadThatLeavesChatsOutKeepsThemButDoesNotDeleteThem,
		"DeletingABackupKeepsItsChats":        TestDeletingABackupKeepsItsChats,
		"RecentlyDeletedKeepsForTrashDays":    TestRecentlyDeletedKeepsForTrashDays,
		"DailyCopies":                         TestDailyCopies,
		"PuttingChatsBackFromACopy":           TestPuttingChatsBackFromACopy,
		"CreatingADeletedChatAgainTakesItOff": TestCreatingADeletedChatAgainTakesItOffTheRecord,
	} {
		t.Run(name, fn)
	}
}

// Kept for 7 days even when nobody opens RECOVER or deletes anything again:
// the sweep reads each kept chat's age from its file name, so it needs no key.
func TestTheSweepKeepsToTrashDays(t *testing.T) {
	at(t, day1)
	sp := seed(t)
	deleteChat(t, sp, "beta")
	key := trashList(t, sp, "")[0].Key
	item := filepath.Join(trashDir(sp), key+".json")

	at(t, day1.Add(TrashDays*24*time.Hour-time.Minute))
	SweepRecovery(sp)
	if _, err := os.Stat(item); err != nil {
		t.Fatal("swept before its time")
	}
	at(t, day1.Add(TrashDays*24*time.Hour+time.Minute))
	SweepRecovery(sp)
	if _, err := os.Stat(item); !os.IsNotExist(err) {
		t.Fatalf("still on disk after %d days", TrashDays)
	}
	if entries, _ := os.ReadDir(trashDir(sp)); len(entries) != 1 {
		t.Fatalf("the sweep touched more than kept chats: %d files left, want the index", len(entries))
	}
	if items := trashList(t, sp, ""); len(items) != 0 {
		t.Fatalf("the list still names it: %+v", items)
	}
}

// Handle sweeps at most once an hour.
func TestHandleSweepsHourly(t *testing.T) {
	at(t, day1)
	sp := seed(t)
	deleteChat(t, sp, "beta")
	key := trashList(t, sp, "")[0].Key
	item := filepath.Join(trashDir(sp), key+".json")
	at(t, day1.Add(TrashDays*24*time.Hour+time.Minute))
	send(t, sp, req{method: http.MethodGet, target: "/state/info"})
	if _, err := os.Stat(item); !os.IsNotExist(err) {
		t.Fatal("a request after the cutoff did not sweep")
	}
}
