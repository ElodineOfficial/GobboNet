package server

import (
	"encoding/json"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/ElodineOfficial/GobboNet/internal/themes"
)

func getThemeList(t *testing.T, rec interface {
	Result() *http.Response
}) modListResp {
	t.Helper()
	res := rec.Result()
	if res.StatusCode != http.StatusOK {
		t.Fatalf("GET /theme-list.json: %d", res.StatusCode)
	}
	var r modListResp
	if err := json.NewDecoder(res.Body).Decode(&r); err != nil {
		t.Fatal(err)
	}
	return r
}

func TestThemeListInstall(t *testing.T) {
	srv, _ := newTestServer(t)
	srv.cfg.ModListURL = "" // the endorsed list being off changes nothing here
	l := getThemeList(t, pc(t, srv, http.MethodGet, "/theme-list.json", ""))
	all, _ := themes.List()
	if !l.CanManage || len(l.Mods) != len(all) {
		t.Fatalf("list: %+v", l)
	}
	for _, m := range l.Mods {
		if m.State != "new" {
			t.Errorf("%s: %s before anything is installed", m.ID, m.State)
		}
	}
	if body := pc(t, srv, http.MethodGet, "/theme-list.json", "").Body.String(); strings.Contains(body, `"content"`) || len(body) > 64<<10 {
		t.Errorf("the list should carry names, not the themes' text (%d bytes)", len(body))
	}

	rec := pc(t, srv, http.MethodPost, "/theme-list/install", `{"id":"game-boy"}`)
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"enabled":true`) {
		t.Fatalf("install: %d %s", rec.Code, rec.Body.String())
	}
	m := listMods(t, pc(t, srv, http.MethodGet, "/mods", ""))
	if len(m.Mods) != 1 || m.Mods[0].ID != "game-boy" || !m.Mods[0].Enabled {
		t.Fatalf("after install: %+v", m)
	}
	raw, _ := os.ReadFile(filepath.Join(srv.cfg.DataDir, "mods", "game-boy", "mod.json"))
	if !strings.Contains(string(raw), `"origin": "bundled"`) && !strings.Contains(string(raw), `"origin":"bundled"`) {
		t.Errorf("mod.json should say it came with GobboNet: %s", raw)
	}
	gb, _, _ := themes.Find("game-boy")
	if got := pc(t, srv, http.MethodGet, "/mods/game-boy/files/gameboy-theme.css", ""); got.Body.String() != gb.Files[0].Content {
		t.Error("the served file is not the bundled one")
	}
	l = getThemeList(t, pc(t, srv, http.MethodGet, "/theme-list.json", ""))
	for _, x := range l.Mods {
		if x.ID == "game-boy" && (x.State != "installed" || x.Installed != gb.Version) {
			t.Errorf("after install: %+v", x)
		}
	}

	// Switched off, then installed again (as after an update): the switch is kept.
	pc(t, srv, http.MethodPost, "/mods/game-boy/enable", `{"enabled":false}`)
	rec = pc(t, srv, http.MethodPost, "/theme-list/install", `{"id":"game-boy"}`)
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"enabled":false`) {
		t.Errorf("reinstall: %d %s", rec.Code, rec.Body.String())
	}
}

func TestThemeInstallIsForThisPCOnly(t *testing.T) {
	srv, _ := newTestServer(t)
	if l := getThemeList(t, lan(t, srv, http.MethodGet, "/theme-list.json", "")); l.CanManage || len(l.Mods) == 0 {
		t.Errorf("LAN list: %+v", l)
	}
	if rec := lan(t, srv, http.MethodPost, "/theme-list/install", `{"id":"game-boy"}`); rec.Code != http.StatusForbidden {
		t.Errorf("install from the LAN: %d", rec.Code)
	}
	if rec := pc(t, srv, http.MethodPost, "/theme-list/install", `{"id":"no-such-theme"}`); rec.Code != http.StatusNotFound {
		t.Errorf("unknown theme: %d", rec.Code)
	}
	if rec := pc(t, srv, http.MethodPost, "/theme-list/install", `{"id":"../game-boy"}`); rec.Code == http.StatusOK {
		t.Errorf("a path as id: %d", rec.Code)
	}
	// A hand-made folder of the same name is never overwritten.
	os.MkdirAll(filepath.Join(srv.cfg.DataDir, "mods", "game-boy"), 0o755)
	os.WriteFile(filepath.Join(srv.cfg.DataDir, "mods", "game-boy", "mod.json"), []byte(`{"files":[]}`), 0o644)
	for _, x := range getThemeList(t, pc(t, srv, http.MethodGet, "/theme-list.json", "")).Mods {
		if x.ID == "game-boy" && x.State != "taken" {
			t.Errorf("hand-made folder: %+v", x)
		}
	}
	if rec := pc(t, srv, http.MethodPost, "/theme-list/install", `{"id":"game-boy"}`); rec.Code == http.StatusOK {
		t.Errorf("overwrote a hand-made folder: %s", rec.Body.String())
	}
}
