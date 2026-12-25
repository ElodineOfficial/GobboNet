package mods

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// The shapes below mirror goblincorps.com/catalog.json as it stood in
// December 2026: prompts beside mods, a stylesheet tagged "style sheet",
// scripts written as IIFEs, and character code that calls gobbo.on.
const (
	lightCSS = "/* Light mode */\n:root { --bg: #fff; --fg: #111; }\nbody { background: var(--bg); }\n"
	comfyJS  = "(function () {\n  'use strict';\n  const btn = document.createElement('button');\n  window.gobboComfy = btn;\n})();\n"
	plotJS   = "// Plot tracker\ngobbo.on('message', (m) => { gobbo.notify('beat ' + card.id); });\n"
	untagCSS = ".rail { display: flex; gap: 4px; }\n"
	untagJS  = "const order = ['a', 'b'];\nconsole.log(order);\n"
)

func siteItemJSON(id, typ, title string, tags []string, audience, updated string, example bool, content string) map[string]any {
	return map[string]any{
		"id": id, "type": typ, "title": title, "summary": title + " summary",
		"creatorTag": "Roguetinkerer", "creatorName": "Roguetinkerer",
		"tags": tags, "audience": audience, "updated": updated,
		"example": example, "sourceUrl": "", "content": content,
	}
}

func siteCatalogJSON(t *testing.T, items ...map[string]any) []byte {
	t.Helper()
	b, err := json.Marshal(map[string]any{"schemaVersion": 1, "items": items})
	if err != nil {
		t.Fatal(err)
	}
	return b
}

func sampleSiteCatalog(t *testing.T) []byte {
	return siteCatalogJSON(t,
		siteItemJSON("public-01", "prompt", "Ideal Roleplayer", []string{"prompt"}, "all", "2026-09-01", false, "You are..."),
		siteItemJSON("public-02", "mod", "UI Reskin - Light Mode", []string{"style sheet", "UI"}, "all", "2026-09-20", false, lightCSS),
		siteItemJSON("public-03", "mod", "Comfy UI Image Gen", []string{"ComfyUI", "images"}, "all", "2026-10-02", false, comfyJS),
		siteItemJSON("public-05", "mod", "Plot Tracker", []string{"character code"}, "all", "2026-10-05", false, plotJS),
		siteItemJSON("public-09", "mod", "Rail Stacker", []string{"UI"}, "all", "2026-11-01", false, untagCSS),
		siteItemJSON("public-10", "mod", "Load Order", nil, "all", "", false, untagJS),
		siteItemJSON("public-11", "mod", "Spicy Theme", []string{"css"}, "18+", "2026-11-05", false, untagCSS),
		siteItemJSON("public-12", "mod", "Example Mod", []string{"css"}, "all", "2026-11-06", true, untagCSS),
	)
}

func TestParseSiteCatalog(t *testing.T) {
	body := sampleSiteCatalog(t)
	if !isSiteCatalog(body) {
		t.Fatal("catalog.json not recognised")
	}
	l, notes, err := parseAny(body, "1.8.5")
	if err != nil {
		t.Fatal(err)
	}
	got := map[string]ListEntry{}
	for _, e := range l.Mods {
		got[e.ID] = e
	}
	if len(l.Mods) != 6 {
		t.Fatalf("want 6 mods (no prompt, no example), got %d: %v", len(l.Mods), l.Mods)
	}
	if _, ok := got["public-01"]; ok {
		t.Error("a prompt was listed as a mod")
	}
	if _, ok := got["public-12"]; ok {
		t.Error("an example was listed as a mod")
	}
	if !strings.Contains(strings.Join(notes, "|"), "2 items that are not mods") {
		t.Errorf("notes do not count the skipped items: %v", notes)
	}

	kind := func(id string) string { return got[id].Files[0].Path }
	for id, want := range map[string]string{
		"public-02": "style.css", // tagged "style sheet"
		"public-03": "mod.js",    // an IIFE
		"public-05": "mod.js",
		"public-09": "style.css", // untagged, CSS rules
		"public-10": "mod.js",    // untagged, a script
		"public-11": "style.css", // tagged css
	} {
		if g := kind(id); g != want {
			t.Errorf("%s: file %q, want %q", id, g, want)
		}
	}

	light := got["public-02"]
	if light.Version != "2026-09-20" || light.Name != "UI Reskin - Light Mode" || light.Description != "UI Reskin - Light Mode summary" {
		t.Errorf("light mode entry: %+v", light)
	}
	if light.Author != "Roguetinkerer" || light.Homepage != ExtrasPage || light.Adult || light.Problem != "" {
		t.Errorf("light mode entry: %+v", light)
	}
	if f := light.Files[0]; f.Content != lightCSS || f.SHA256 != sum(lightCSS) || f.Size != int64(len(lightCSS)) {
		t.Errorf("light mode file: %+v", f)
	}
	if got["public-10"].Version != "1" {
		t.Errorf("no updated date should read as version 1, got %q", got["public-10"].Version)
	}
	if got["public-05"].Problem != CharacterCodeNote {
		t.Errorf("character code not marked: %q", got["public-05"].Problem)
	}
	if got["public-03"].Problem != "" {
		t.Errorf("a page script was marked: %q", got["public-03"].Problem)
	}
	if !got["public-11"].Adult {
		t.Error("audience 18+ not marked adult")
	}

	// The content never goes to the browser with the list.
	b, _ := json.Marshal(light)
	if strings.Contains(string(b), "--bg") {
		t.Error("the list's JSON carries the mod's text")
	}
}

func TestParseSiteCatalogRejects(t *testing.T) {
	if _, _, err := ParseSiteCatalog([]byte(`{"schemaVersion": 2, "items": []}`)); err == nil {
		t.Error("a newer schema was read")
	}
	body := siteCatalogJSON(t,
		siteItemJSON("Bad ID!", "mod", "Bad", nil, "all", "", false, untagCSS),
		siteItemJSON("empty", "mod", "Empty", nil, "all", "", false, "  "),
		siteItemJSON("dup", "mod", "Dup", nil, "all", "", false, untagCSS),
		siteItemJSON("dup", "mod", "Dup again", nil, "all", "", false, untagCSS),
	)
	l, notes, err := ParseSiteCatalog(body)
	if err != nil {
		t.Fatal(err)
	}
	if len(l.Mods) != 1 || l.Mods[0].Name != "Dup" {
		t.Errorf("mods: %+v", l.Mods)
	}
	if len(notes) != 3 {
		t.Errorf("want 3 notes, got %v", notes)
	}
	// The 1.7.9 list is not mistaken for the catalog.
	if isSiteCatalog([]byte(`{"schema_version": 1, "mods": []}`)) {
		t.Error("the old list was read as catalog.json")
	}
}

func TestInstallFromSiteCatalog(t *testing.T) {
	l, _, err := ParseSiteCatalog(sampleSiteCatalog(t))
	if err != nil {
		t.Fatal(err)
	}
	e, _ := l.Find("public-02")
	s := Open(t.TempDir())
	// No client can reach anything: the text comes from the catalog itself.
	dead := &http.Client{Transport: roundTripFunc(func(*http.Request) (*http.Response, error) {
		t.Fatal("Install went online for a catalog mod")
		return nil, nil
	})}
	res, err := s.Install(e, DefaultListURL, dead)
	if err != nil {
		t.Fatal(err)
	}
	if !res.Enabled || res.Updated {
		t.Errorf("result: %+v", res)
	}
	b, err := os.ReadFile(filepath.Join(s.dir, "public-02", "style.css"))
	if err != nil || string(b) != lightCSS {
		t.Fatalf("style.css: %q %v", b, err)
	}
	if v, ok := s.InstalledFrom("public-02"); !ok || v != "2026-09-20" {
		t.Errorf("InstalledFrom: %q %v", v, ok)
	}

	// A newer date in the catalog is an update.
	e.Version = "2026-12-01"
	e.Files[0].Content = lightCSS + "a { color: red; }\n"
	e.Files[0].SHA256 = sum(e.Files[0].Content)
	res, err = s.Install(e, DefaultListURL, dead)
	if err != nil || !res.Updated || res.From != "2026-09-20" {
		t.Fatalf("update: %+v %v", res, err)
	}

	// Character code is not installed.
	cc, _ := l.Find("public-05")
	if _, err := s.Install(cc, DefaultListURL, dead); err == nil || !strings.Contains(err.Error(), "Custom Code") {
		t.Errorf("character code install: %v", err)
	}
}

type roundTripFunc func(*http.Request) (*http.Response, error)

func (f roundTripFunc) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }

func TestFetchSiteCatalogAndCache(t *testing.T) {
	body := sampleSiteCatalog(t)
	up := true
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !up {
			http.Error(w, "down", http.StatusBadGateway)
			return
		}
		w.Write(body)
	}))
	defer srv.Close()
	dir := t.TempDir()
	o := FetchOptions{URL: srv.URL + "/catalog.json", ClientVersion: "1.8.5", CacheDir: dir, Client: srv.Client(),
		Now: func() time.Time { return time.Date(2026, 12, 14, 0, 0, 0, 0, time.UTC) }}
	l, _, err := FetchList(o)
	if err != nil || l.Source != "remote" || len(l.Mods) != 6 {
		t.Fatalf("live: %v %+v", err, l)
	}
	up = false
	l, notes, err := FetchList(o)
	if err != nil || l.Source != "cache" || len(l.Mods) != 6 {
		t.Fatalf("cache: %v %+v", err, l)
	}
	if !strings.Contains(strings.Join(notes, "|"), "14 Dec 2026") {
		t.Errorf("notes: %v", notes)
	}
	// The cached copy still carries the text, so INSTALL works offline.
	e, _ := l.Find("public-03")
	if e.Files[0].Content != comfyJS {
		t.Error("the cached catalog lost the mod's text")
	}
}
