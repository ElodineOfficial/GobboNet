package state

import (
	"encoding/json"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strings"

	"github.com/ElodineOfficial/GobboNet/internal/httpx"
)

// The routes behind DATA > RECOVER (1.8.3). What they keep, and why, is in
// recovery.go. Every one takes the same ?profile= selector as /state, so a
// device sees what was kept for the history it syncs with, and nothing else.
//
//	GET    /state/trash                        recently deleted chats: names, sizes, when
//	DELETE /state/trash                        delete all of them for good
//	DELETE /state/trash/<key>                  delete one for good
//	POST   /state/trash/<key>/restore          put one back
//	GET    /state/copies                       the daily copies: day, size, chats
//	GET    /state/copies/<day>                 what one holds that the history now lacks
//	POST   /state/copies/<day>/restore         put chats from it back: {"ids": [...]}
//
// Putting a chat back never replaces one: a chat whose id the server already
// holds comes back beside it, under a new id, named for where it came from.

// trashItemRoute splits /state/trash/<key> and /state/trash/<key>/restore.
func trashItemRoute(path string) (key, sub string, ok bool) {
	rest, found := strings.CutPrefix(path, "/state/trash/")
	if !found {
		return "", "", false
	}
	key, sub, _ = strings.Cut(rest, "/")
	if !trashKeyRe.MatchString(key) || (sub != "" && sub != "restore") {
		return "", "", false
	}
	return key, sub, true
}

// copyRoute splits /state/copies/<day> and /state/copies/<day>/restore.
func copyRoute(path string) (day, sub string, ok bool) {
	rest, found := strings.CutPrefix(path, "/state/copies/")
	if !found {
		return "", "", false
	}
	day, sub, _ = strings.Cut(rest, "/")
	if !copyDayRe.MatchString(day) || (sub != "" && sub != "restore") {
		return "", "", false
	}
	return day, sub, true
}

// --- recently deleted --------------------------------------------------------

func handleTrash(w http.ResponseWriter, r *http.Request, t target) {
	switch r.Method {
	case http.MethodGet, http.MethodHead:
		serveTrash(w, r, t)
	case http.MethodDelete:
		emptyTrash(w, r, t)
	default:
		httpx.Error(w, r, http.StatusMethodNotAllowed, "method not allowed")
	}
}

func serveTrash(w http.ResponseWriter, r *http.Request, t target) {
	mu := lockFor(t.path)
	mu.Lock()
	defer mu.Unlock()
	idx, err := loadTrash(t)
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "could not read recently deleted chats", err.Error())
		return
	}
	if pruneTrash(t, idx) {
		_ = saveTrash(t, idx)
	}
	// Live: a chat with this id is in the history now (it came back, or a
	// deleted backup was made again), so putting it back makes a copy.
	type listed struct {
		trashItem
		Live bool `json:"live,omitempty"`
	}
	live := map[string]bool{}
	if d, _, _, err := loadDocument(t); err == nil {
		for _, raw := range d.threads {
			if id, ok := threadID(raw); ok {
				live[id] = true
			}
		}
	}
	items := make([]listed, 0, len(idx.Items))
	for _, it := range idx.Items {
		items = append(items, listed{trashItem: it, Live: it.ID != "" && live[it.ID]})
	}
	sort.SliceStable(items, func(i, j int) bool { return items[i].At > items[j].At })
	httpx.WriteJSON(w, r, http.StatusOK, map[string]any{"keepDays": TrashDays, "items": items})
}

// emptyTrash deletes every kept chat for good. The record of deletes stays: it
// holds no chat, only ids, and without it a device still holding one of those
// chats would take it for lost and put it back.
func emptyTrash(w http.ResponseWriter, r *http.Request, t target) {
	mu := lockFor(t.path)
	mu.Lock()
	defer mu.Unlock()
	if _, err := os.Stat(trashDir(t.path)); os.IsNotExist(err) {
		httpx.WriteJSON(w, r, http.StatusOK, map[string]any{"status": "ok", "removed": 0})
		return
	}
	idx, err := loadTrash(t)
	if err != nil {
		idx = &trashIndex{Version: 1}
	}
	removed := 0
	if entries, err := os.ReadDir(trashDir(t.path)); err == nil {
		for _, e := range entries {
			key := strings.TrimSuffix(e.Name(), ".json")
			if !e.IsDir() && key != e.Name() && trashKeyRe.MatchString(key) {
				if os.Remove(filepath.Join(trashDir(t.path), e.Name())) == nil {
					removed++
				}
			}
		}
	}
	idx.Items = nil
	if len(idx.Deleted) == 0 {
		// Nothing kept and nothing on record: the folder has no reason to stay.
		_ = os.RemoveAll(trashDir(t.path))
	} else if err := saveTrash(t, idx); err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "could not empty recently deleted", err.Error())
		return
	}
	httpx.WriteJSON(w, r, http.StatusOK, map[string]any{"status": "ok", "removed": removed})
}

func handleTrashItem(w http.ResponseWriter, r *http.Request, t target, key, sub string) {
	switch {
	case sub == "" && r.Method == http.MethodDelete:
		forgetTrashItem(w, r, t, key)
	case sub == "restore" && r.Method == http.MethodPost:
		restoreTrashItem(w, r, t, key)
	default:
		httpx.Error(w, r, http.StatusMethodNotAllowed, "method not allowed")
	}
}

func findItem(idx *trashIndex, key string) int {
	for i, it := range idx.Items {
		if it.Key == key {
			return i
		}
	}
	return -1
}

// forgetTrashItem deletes one kept chat for good. One that is not there is a
// success: the caller asked for it to be gone, and it is.
func forgetTrashItem(w http.ResponseWriter, r *http.Request, t target, key string) {
	mu := lockFor(t.path)
	mu.Lock()
	defer mu.Unlock()
	idx, err := loadTrash(t)
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "could not read recently deleted chats", err.Error())
		return
	}
	_ = os.Remove(t.trashItemTarget(key).path)
	if i := findItem(idx, key); i >= 0 {
		idx.Items = append(idx.Items[:i], idx.Items[i+1:]...)
		if err := saveTrash(t, idx); err != nil {
			httpx.ErrorDetail(w, r, http.StatusInternalServerError, "could not update recently deleted", err.Error())
			return
		}
	}
	httpx.WriteJSON(w, r, http.StatusOK, map[string]any{"status": "ok"})
}

// restoreTrashItem puts one kept chat back into the history, where every
// device's next look at the server finds it.
func restoreTrashItem(w http.ResponseWriter, r *http.Request, t target, key string) {
	mu := lockFor(t.path)
	mu.Lock()
	defer mu.Unlock()
	idx, err := loadTrash(t)
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "could not read recently deleted chats", err.Error())
		return
	}
	i := findItem(idx, key)
	if i < 0 {
		httpx.Error(w, r, http.StatusNotFound, "that chat is no longer in recently deleted")
		return
	}
	raw, err := t.trashItemTarget(key).read()
	if os.IsNotExist(err) {
		idx.Items = append(idx.Items[:i], idx.Items[i+1:]...)
		_ = saveTrash(t, idx)
		httpx.Error(w, r, http.StatusNotFound, "that chat is no longer in recently deleted")
		return
	}
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "could not read the kept chat", err.Error())
		return
	}
	d, _, _, err := loadDocument(t)
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "read failed", err.Error())
		return
	}
	id, name, copied, err := putBack(d, json.RawMessage(raw), "restored")
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusConflict, "cannot put this chat back", err.Error())
		return
	}
	mtime, err := saveDocument(t, d)
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "write failed", err.Error())
		return
	}
	// Back on the server, so neither kept nor deleted any more. After the
	// history is written: a failure here leaves it in both places, not neither.
	idx.Items = append(idx.Items[:i], idx.Items[i+1:]...)
	if !copied {
		idx.Deleted = removeRecord(idx.Deleted, id)
	}
	_ = saveTrash(t, idx)
	_ = os.Remove(t.trashItemTarget(key).path)
	httpx.WriteJSON(w, r, http.StatusOK, map[string]any{
		"status": "ok", "id": id, "name": name, "copy": copied, "mtime": mtime,
	})
}

// --- daily copies ------------------------------------------------------------

func serveCopies(w http.ResponseWriter, r *http.Request, t target) {
	type copyInfo struct {
		Day     string `json:"day"`
		Mtime   int64  `json:"mtime,omitempty"`
		Size    int64  `json:"size,omitempty"`
		Threads int    `json:"threads"`
		Error   string `json:"error,omitempty"`
	}
	out := []copyInfo{}
	for _, day := range copyDays(t.path) {
		d, info, err := loadCopy(t, day)
		if err != nil {
			out = append(out, copyInfo{Day: day, Threads: -1, Error: err.Error()})
			continue
		}
		out = append(out, copyInfo{Day: day, Mtime: mtimeMS(info), Size: info.Size(), Threads: len(d.threads)})
	}
	httpx.WriteJSON(w, r, http.StatusOK, map[string]any{"keep": DailyCopies, "copies": out})
}

func handleCopy(w http.ResponseWriter, r *http.Request, t target, day, sub string) {
	switch {
	case sub == "" && (r.Method == http.MethodGet || r.Method == http.MethodHead):
		serveCopy(w, r, t, day)
	case sub == "restore" && r.Method == http.MethodPost:
		restoreFromCopy(w, r, t, day)
	default:
		httpx.Error(w, r, http.StatusMethodNotAllowed, "method not allowed")
	}
}

// serveCopy says what one daily copy holds that the history now lacks: chats
// that are gone, and chats that had more messages then than they have now.
func serveCopy(w http.ResponseWriter, r *http.Request, t target, day string) {
	c, _, err := loadCopy(t, day)
	if os.IsNotExist(err) {
		httpx.Error(w, r, http.StatusNotFound, "no copy for that day")
		return
	}
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "could not read that copy", err.Error())
		return
	}
	cur, _, _, err := loadDocument(t)
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "read failed", err.Error())
		return
	}
	type missing struct {
		ID       string `json:"id"`
		Name     string `json:"name"`
		Messages int    `json:"messages"`
		Bytes    int    `json:"bytes"`
	}
	type longer struct {
		ID       string `json:"id"`
		Name     string `json:"name"`
		Messages int    `json:"messages"`
		Now      int    `json:"now"`
	}
	gone, more := []missing{}, []longer{}
	for _, raw := range c.threads {
		id, ok := threadID(raw)
		if !ok {
			continue
		}
		i := cur.find(id)
		if i < 0 {
			gone = append(gone, missing{ID: id, Name: threadName(raw), Messages: messageCount(raw), Bytes: len(raw)})
			continue
		}
		if then, nowN := messageCount(raw), messageCount(cur.threads[i]); then > nowN {
			more = append(more, longer{ID: id, Name: threadName(raw), Messages: then, Now: nowN})
		}
	}
	httpx.WriteJSON(w, r, http.StatusOK, map[string]any{"day": day, "missing": gone, "longer": more})
}

// restoreFromCopy puts chats from one daily copy back. A chat the history
// lacks comes back as it was; one it still has comes back beside it, as a
// copy -- the live one is never replaced.
func restoreFromCopy(w http.ResponseWriter, r *http.Request, t target, day string) {
	body, ok := readJSONBody(w, r)
	if !ok {
		return
	}
	var ask struct {
		IDs []string `json:"ids"`
	}
	if err := json.Unmarshal(body, &ask); err != nil || len(ask.IDs) == 0 {
		httpx.Error(w, r, http.StatusBadRequest, `body must be {"ids": [...]} naming at least one chat`)
		return
	}
	mu := lockFor(t.path)
	mu.Lock()
	defer mu.Unlock()
	c, _, err := loadCopy(t, day)
	if os.IsNotExist(err) {
		httpx.Error(w, r, http.StatusNotFound, "no copy for that day")
		return
	}
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "could not read that copy", err.Error())
		return
	}
	d, _, _, err := loadDocument(t)
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "read failed", err.Error())
		return
	}
	type restored struct {
		ID   string `json:"id"`
		Name string `json:"name"`
		Copy bool   `json:"copy"`
	}
	done := []restored{}
	var back []string
	seen := map[string]bool{}
	for _, want := range ask.IDs {
		if seen[want] {
			continue
		}
		seen[want] = true
		i := c.find(want)
		if i < 0 {
			continue
		}
		id, name, copied, err := putBack(d, c.threads[i], "from "+day)
		if err != nil {
			httpx.ErrorDetail(w, r, http.StatusConflict, "cannot put a chat back", err.Error())
			return
		}
		done = append(done, restored{ID: id, Name: name, Copy: copied})
		if !copied {
			back = append(back, id)
		}
	}
	if len(done) == 0 {
		httpx.Error(w, r, http.StatusNotFound, "none of those chats are in that copy")
		return
	}
	mtime, err := saveDocument(t, d)
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "write failed", err.Error())
		return
	}
	forgetDeleted(t, back)
	httpx.WriteJSON(w, r, http.StatusOK, map[string]any{"status": "ok", "restored": done, "mtime": mtime})
}
