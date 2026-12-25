package server

// The themes that come with GobboNet (1.8.5; internal/themes): user-made
// mods checked and shipped inside the program, so MODS lists them with no
// download, the endorsed list switched off or offline included.
//
//	GET  /theme-list.json        the themes, each marked against what is installed
//	POST /theme-list/install {id} copy one into the mods folder (this PC only)

import (
	"log"
	"net/http"

	"github.com/ElodineOfficial/GobboNet/internal/httpx"
	"github.com/ElodineOfficial/GobboNet/internal/mods"
	"github.com/ElodineOfficial/GobboNet/internal/themes"
)

func (s *Server) handleThemeList(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "GET only")
		return
	}
	all, err := themes.List()
	if err != nil {
		log.Printf("[mods] the themes inside this program could not be read: %v", err)
		httpx.Error(w, r, http.StatusInternalServerError, "The themes that come with GobboNet could not be read.")
		return
	}
	store := s.modStore()
	rows := make([]modListRow, 0, len(all))
	for _, e := range all {
		e.Files = filesWithoutContent(e.Files)
		row := modListRow{ListEntry: e}
		have, ours := store.InstalledAs(e.ID, themes.Origin)
		switch {
		case !ours:
			row.State = "taken"
		case have == "":
			row.State = "new"
		case have == e.Version:
			row.State, row.Installed = "installed", have
		default:
			row.State, row.Installed = "update", have
		}
		rows = append(rows, row)
	}
	httpx.WriteJSON(w, r, http.StatusOK, map[string]any{
		"canManage": fromThisPC(r),
		"mods":      rows,
	})
}

// filesWithoutContent keeps a list small: the page needs the names, not the
// themes' text (Steal Your Heart alone is over 3 MB).
func filesWithoutContent(in []mods.ListFile) []mods.ListFile {
	out := make([]mods.ListFile, len(in))
	for i, f := range in {
		f.Content = ""
		out[i] = f
	}
	return out
}

func (s *Server) handleThemeInstall(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "POST only")
		return
	}
	if !mayManage(w, r) {
		return
	}
	var body struct {
		ID string `json:"id"`
	}
	if !readJSON(w, r, &body, 4<<10) {
		return
	}
	e, ok, err := themes.Find(body.ID)
	if err != nil || !ok || !mods.ValidID(body.ID) {
		httpx.Error(w, r, http.StatusNotFound, "no such theme comes with GobboNet")
		return
	}
	res, err := s.modStore().Install(e, "", nil)
	if err != nil {
		log.Printf("[mods] did not install the theme %s: %v", e.ID, err)
		httpx.Error(w, r, http.StatusConflict, err.Error())
		return
	}
	if res.Updated {
		log.Printf("[mods] updated the theme %s from %s to %s (its switch kept: %v)", e.ID, res.From, e.Version, res.Enabled)
	} else {
		log.Printf("[mods] installed the theme %s %s, switched on", e.ID, e.Version)
	}
	httpx.WriteJSON(w, r, http.StatusOK, map[string]any{
		"id": e.ID, "version": e.Version, "updated": res.Updated, "from": res.From, "enabled": res.Enabled,
	})
}
