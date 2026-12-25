package server

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

// 1.8.5: the endorsed list is the extras page's catalog.json, whose items
// carry their own text. The list reaches MODS, INSTALL writes the text, and
// the text itself never goes to the browser with the list.
func TestEndorsedListFromSiteCatalog(t *testing.T) {
	srv, _ := newTestServer(t)
	css := ":root { --bg: #fff; }\nbody { background: var(--bg); }\n"
	cat := map[string]any{"schemaVersion": 1, "items": []any{
		map[string]any{"id": "public-01", "type": "prompt", "title": "Ideal Roleplayer", "audience": "all", "content": "You are..."},
		map[string]any{"id": "public-02", "type": "mod", "title": "UI Reskin - Light Mode", "summary": "Allergic to neon?",
			"creatorTag": "Roguetinkerer", "creatorName": "Roguetinkerer", "tags": []string{"style sheet"},
			"audience": "all", "updated": "2026-09-20", "content": css},
		map[string]any{"id": "public-05", "type": "mod", "title": "Plot Tracker", "audience": "all", "updated": "2026-10-05",
			"content": "gobbo.on('message', m => gobbo.notify('x'));"},
	}}
	body, _ := json.Marshal(cat)
	hits := 0
	site := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		hits++
		if r.URL.Path != "/catalog.json" {
			http.NotFound(w, r)
			return
		}
		w.Write(body)
	}))
	t.Cleanup(site.Close)
	srv.cfg.ModListURL = site.URL + "/catalog.json"
	srv.modHTTP = site.Client()

	rec := pc(t, srv, http.MethodGet, "/mod-list.json", "")
	if strings.Contains(rec.Body.String(), "--bg") {
		t.Error("the mod's text was sent to the browser with the list")
	}
	if !strings.Contains(rec.Body.String(), `"page":"https://goblincorps.com/gobbonet_extras"`) {
		t.Errorf("no extras page link: %s", rec.Body.String())
	}
	l := getModList(t, rec)
	if l.Error != "" || len(l.Mods) != 2 {
		t.Fatalf("list: %+v", l)
	}
	if m := l.Mods[0]; m.ID != "public-02" || m.State != "new" || m.Version != "2026-09-20" {
		t.Errorf("light mode row: %+v", m)
	}
	if m := l.Mods[1]; m.ID != "public-05" || m.State != "problem" {
		t.Errorf("character code row: %+v", m)
	}

	before := hits
	rec = pc(t, srv, http.MethodPost, "/mod-list/install", `{"id":"public-02"}`)
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"enabled":true`) {
		t.Fatalf("install: %d %s", rec.Code, rec.Body.String())
	}
	if hits != before {
		t.Errorf("INSTALL went back to the site %d times; the catalog already had the text", hits-before)
	}
	if got := pc(t, srv, http.MethodGet, "/mods/public-02/files/style.css", ""); got.Body.String() != css {
		t.Errorf("served %q", got.Body.String())
	}
	if l := getModList(t, pc(t, srv, http.MethodGet, "/mod-list.json", "")); l.Mods[0].State != "installed" || l.Mods[0].Installed != "2026-09-20" {
		t.Errorf("after install: %+v", l.Mods[0])
	}
	if rec := pc(t, srv, http.MethodPost, "/mod-list/install", `{"id":"public-05"}`); rec.Code == http.StatusOK {
		t.Errorf("character code was installed: %s", rec.Body.String())
	}
}
