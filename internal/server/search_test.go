package server

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"sync"
	"testing"
	"unicode/utf8"

	"github.com/ElodineOfficial/GobboNet/internal/config"
)

// Web search (1.8.2): fixed routes in front of internal/search. These tests
// use SearXNG pointed at a fake, so nothing here reaches the internet.

const searchOrigin = "http://127.0.0.1:8080"

// fakeSearXNG answers like SearXNG's JSON API and keeps every request.
type fakeSearXNG struct {
	mu   sync.Mutex
	reqs []*http.Request
	srv  *httptest.Server
}

func newFakeSearXNG(t *testing.T) *fakeSearXNG {
	t.Helper()
	f := &fakeSearXNG{}
	f.srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		f.mu.Lock()
		f.reqs = append(f.reqs, r.Clone(r.Context()))
		f.mu.Unlock()
		if r.URL.Path != "/search" || r.URL.Query().Get("format") != "json" {
			w.WriteHeader(http.StatusForbidden)
			return
		}
		var results []map[string]string
		for i := 1; i <= 12; i++ {
			results = append(results, map[string]string{
				"url": fmt.Sprintf("https://example.org/%d", i), "title": fmt.Sprintf("Result %d", i),
				"content": "about " + r.URL.Query().Get("q"),
			})
		}
		json.NewEncoder(w).Encode(map[string]any{"results": results})
	}))
	t.Cleanup(f.srv.Close)
	return f
}

func (f *fakeSearXNG) last() *http.Request {
	f.mu.Lock()
	defer f.mu.Unlock()
	if len(f.reqs) == 0 {
		return nil
	}
	return f.reqs[len(f.reqs)-1]
}

func (f *fakeSearXNG) count() int {
	f.mu.Lock()
	defer f.mu.Unlock()
	return len(f.reqs)
}

// searchServer is a test server searching through f, with a config file the
// settings route can write.
func searchServer(t *testing.T, f *fakeSearXNG) *Server {
	t.Helper()
	srv, cfg := newTestServer(t)
	srv.Shutdown()
	if err := os.WriteFile(cfg.Path, []byte(config.DefaultTOML), 0o600); err != nil {
		t.Fatal(err)
	}
	cfg.SearchProvider = "searxng"
	cfg.SearchSearXNGURL = f.srv.URL
	s, err := New(cfg, config.ModeRemote, nil)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(s.Shutdown)
	return s
}

func searchFor(s *Server, path, body string, mod func(*cfReq)) *httptest.ResponseRecorder {
	c := cfReq{method: "POST", path: path, remote: local, origin: searchOrigin, body: body}
	if mod != nil {
		mod(&c)
	}
	return c.do(s)
}

func TestSearchQueryReturnsResults(t *testing.T) {
	f := newFakeSearXNG(t)
	s := searchServer(t, f)
	w := searchFor(s, "/search/query", `{"query":"what is a goblin?","max_results":3}`, nil)
	if w.Code != 200 {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
	var got struct {
		Provider, Label, Query string
		Results                []struct{ Title, URL, Content, Source string }
	}
	json.Unmarshal(w.Body.Bytes(), &got)
	if got.Provider != "searxng" || got.Label != "SearXNG" || got.Query != "what is a goblin?" || len(got.Results) != 3 {
		t.Fatalf("got %+v", got)
	}
	if r := got.Results[0]; r.Title != "Result 1" || r.URL != "https://example.org/1" || r.Content != "about what is a goblin?" {
		t.Errorf("first result = %+v", r)
	}
	if w.Header().Get("Access-Control-Allow-Origin") != "*" {
		t.Error("the answer lacks the CORS headers every route carries")
	}
}

// The page's key, cookie and address stay here: the search service is sent
// the search and nothing else, whatever the request to us carried.
func TestSearchForwardsNothingButTheSearch(t *testing.T) {
	f := newFakeSearXNG(t)
	s := searchServer(t, f)
	w := searchFor(s, "/search/web_search", `{"query":"goblin","max_results":5}`, func(c *cfReq) {
		c.headers = map[string]string{
			"Authorization":   "Bearer ollama-key-0123456789",
			"Cookie":          "gobbonet_session=abc",
			"Referer":         "http://127.0.0.1:8080/chat.html",
			"X-Forwarded-For": "10.0.0.9",
			"User-Agent":      "Mozilla/5.0 (the user's browser)",
		}
	})
	if w.Code != 200 {
		t.Fatalf("1.8.1's route: %d %s", w.Code, w.Body)
	}
	r := f.last()
	for _, h := range []string{"Authorization", "Cookie", "Referer", "X-Forwarded-For", "Origin"} {
		if v := r.Header.Get(h); v != "" {
			t.Errorf("%s reached the search service: %q", h, v)
		}
	}
	if ua := r.Header.Get("User-Agent"); !strings.HasPrefix(ua, "GobboNet/") || strings.Contains(ua, "Mozilla") {
		t.Errorf("User-Agent = %q, want GobboNet's own", ua)
	}
}

func TestSearchBounds(t *testing.T) {
	f := newFakeSearXNG(t)
	s := searchServer(t, f)
	w := searchFor(s, "/search/query", `{"query":"x","max_results":500}`, nil)
	var got struct{ Results []any }
	json.Unmarshal(w.Body.Bytes(), &got)
	if w.Code != 200 || len(got.Results) != 8 {
		t.Errorf("500 asked for: %d, %d results; want 8", w.Code, len(got.Results))
	}

	long := strings.Repeat("goblin ", 3000)
	body, _ := json.Marshal(map[string]any{"query": long})
	if w := searchFor(s, "/search/query", string(body), nil); w.Code != 200 {
		t.Fatalf("a long message: %d %s", w.Code, w.Body)
	}
	if q := f.last().URL.Query().Get("q"); utf8.RuneCountInString(q) > 400 {
		t.Errorf("%d characters were sent to the search service, over 400", utf8.RuneCountInString(q))
	}

	huge := `{"query":"` + strings.Repeat("a", 70<<10) + `"}`
	before := f.count()
	if w := searchFor(s, "/search/query", huge, nil); w.Code != http.StatusRequestEntityTooLarge {
		t.Errorf("a 70 KiB body: %d, want 413", w.Code)
	}
	if w := searchFor(s, "/search/query", `{"query":"  "}`, nil); w.Code != http.StatusBadRequest {
		t.Errorf("a blank query: %d, want 400", w.Code)
	}
	if w := searchFor(s, "/search/query", `not json`, nil); w.Code != http.StatusBadRequest {
		t.Errorf("not JSON: %d, want 400", w.Code)
	}
	if f.count() != before {
		t.Error("a refused request still reached the search service")
	}
}

// max_chars reaches the search: what comes back is held within it. Without it
// (a 1.8.1 page), nothing changes.
func TestSearchMaxChars(t *testing.T) {
	f := newFakeSearXNG(t)
	s := searchServer(t, f)
	w := searchFor(s, "/search/query", `{"query":"goblin","max_results":8,"max_chars":700}`, nil)
	var got struct {
		Results []struct{ Title, URL, Content string }
	}
	json.Unmarshal(w.Body.Bytes(), &got)
	used := 0
	for _, r := range got.Results {
		used += utf8.RuneCountInString(r.Content) + utf8.RuneCountInString(r.Title) + len(r.URL) + 100
	}
	if w.Code != 200 || len(got.Results) == 0 || len(got.Results) == 8 || used > 700 {
		t.Errorf("max_chars 700: %d, %d results, %d characters", w.Code, len(got.Results), used)
	}
	w = searchFor(s, "/search/query", `{"query":"goblin","max_results":8}`, nil)
	json.Unmarshal(w.Body.Bytes(), &got)
	if len(got.Results) != 8 {
		t.Errorf("no max_chars: %d results, want all 8 as before", len(got.Results))
	}
}

func TestSearchUnknownPathsAreNotFound(t *testing.T) {
	f := newFakeSearXNG(t)
	s := searchServer(t, f)
	for _, p := range []string{"/search/x", "/search/api/web_search", "/search/web_fetch", "/search/../llm", "/search/query/x"} {
		for _, m := range []string{"GET", "POST"} {
			w := searchFor(s, p, `{"query":"x"}`, func(c *cfReq) { c.method = m })
			if w.Code != http.StatusNotFound && w.Code != http.StatusMovedPermanently {
				t.Errorf("%s %s = %d, want 404", m, p, w.Code)
			}
		}
	}
	if f.count() != 0 {
		t.Errorf("%d requests reached the search service", f.count())
	}
}

func TestSearchRefusesOtherSites(t *testing.T) {
	f := newFakeSearXNG(t)
	s := searchServer(t, f)
	cross := []func(*cfReq){
		func(c *cfReq) { c.origin = "https://evil.example" },
		func(c *cfReq) { c.origin = ""; c.fetchSite = "cross-site" },
	}
	for i, mod := range cross {
		for _, rt := range []struct{ method, path string }{
			{"POST", "/search/query"}, {"POST", "/search/web_search"}, {"GET", "/search/status"},
			{"GET", "/search/settings"}, {"POST", "/search/settings"}, {"POST", "/search/test"},
		} {
			w := searchFor(s, rt.path, `{"query":"x","provider":"off"}`, func(c *cfReq) { c.method = rt.method; mod(c) })
			if w.Code != http.StatusForbidden {
				t.Errorf("case %d: %s %s from another site = %d, want 403", i, rt.method, rt.path, w.Code)
			}
		}
	}
	if f.count() != 0 {
		t.Errorf("%d requests from another site reached the search service", f.count())
	}
}

func TestSearchStatus(t *testing.T) {
	f := newFakeSearXNG(t)
	s := searchServer(t, f)
	w := cfReq{method: "GET", path: "/search/status", remote: local}.do(s)
	got := decode(t, w)
	if w.Code != 200 || got["provider"] != "searxng" || got["ready"] != true || got["editable"] != true {
		t.Errorf("this PC: %d %v", w.Code, got)
	}
	w = cfReq{method: "GET", path: "/search/status", remote: "192.168.1.20:5555", host: "192.168.1.10:8080"}.do(s)
	if got := decode(t, w); got["editable"] != false || got["provider"] != "searxng" {
		t.Errorf("a phone: %v, want the status, not editable", got)
	}
	if f.count() != 0 {
		t.Error("asking the status reached the search service")
	}
}

func TestSearchSettingsOnlyFromThisPC(t *testing.T) {
	f := newFakeSearXNG(t)
	s := searchServer(t, f)
	body := `{"provider":"wikipedia","wikipedia_lang":"de","searxng_url":""}`
	phone := func(c *cfReq) {
		c.remote = "192.168.1.20:5555"
		c.host = "192.168.1.10:8080"
		c.origin = "http://192.168.1.10:8080"
	}
	if w := searchFor(s, "/search/settings", body, phone); w.Code != http.StatusForbidden {
		t.Errorf("a phone saving: %d, want 403", w.Code)
	}
	if w := searchFor(s, "/search/settings", body, func(c *cfReq) { c.origin = "" }); w.Code != http.StatusForbidden {
		t.Errorf("a save with no Origin: %d, want 403", w.Code)
	}
	if got := s.search.Settings(); got.Provider != "searxng" {
		t.Fatalf("a refused save changed the settings: %+v", got)
	}

	w := searchFor(s, "/search/settings", body, nil)
	if w.Code != 200 {
		t.Fatalf("this PC saving: %d %s", w.Code, w.Body)
	}
	if got := decode(t, w); got["provider"] != "wikipedia" || got["wikipedia_lang"] != "de" {
		t.Errorf("answer = %v", got)
	}
	if got := s.search.Settings(); got.Provider != "wikipedia" || got.WikipediaLang != "de" {
		t.Errorf("in use: %+v", got)
	}
	cfg, err := config.Load(s.cfg.Path)
	if err != nil || cfg.SearchProvider != "wikipedia" || cfg.SearchWikipediaLang != "de" || cfg.SearchSearXNGURL != "" {
		t.Errorf("config.toml: %q %q %q, %v", cfg.SearchProvider, cfg.SearchWikipediaLang, cfg.SearchSearXNGURL, err)
	}

	raw, _ := os.ReadFile(s.cfg.Path)
	for _, bad := range []string{
		`{"provider":"brave"}`,
		`{"provider":"searxng","searxng_url":"http://user:pw@127.0.0.1:8888"}`,
		`{"provider":"wikipedia","wikipedia_lang":"en.evil.example"}`,
		`nope`,
	} {
		if w := searchFor(s, "/search/settings", bad, nil); w.Code != http.StatusBadRequest {
			t.Errorf("%s: %d, want 400", bad, w.Code)
		}
	}
	if after, _ := os.ReadFile(s.cfg.Path); !bytes.Equal(raw, after) {
		t.Error("a refused save changed config.toml")
	}
	if f.count() != 0 {
		t.Error("saving reached the search service; only TEST and a search should")
	}
}

func TestSearchTestRoute(t *testing.T) {
	saved := newFakeSearXNG(t)
	other := newFakeSearXNG(t)
	s := searchServer(t, saved)

	// The saved settings: any device of the user's.
	phone := func(c *cfReq) {
		c.remote = "192.168.1.20:5555"
		c.host = "192.168.1.10:8080"
		c.origin = "http://192.168.1.10:8080"
	}
	w := searchFor(s, "/search/test", "", phone)
	got := decode(t, w)
	if w.Code != 200 || got["ok"] != true || got["count"] != float64(3) || got["query"] != "goblin" {
		t.Fatalf("saved settings from a phone: %d %v", w.Code, got)
	}
	if q := saved.last().URL.Query().Get("q"); q != "goblin" {
		t.Errorf("searched for %q", q)
	}

	// Settings not saved yet: this PC alone, and nothing is saved.
	trial := `{"provider":"searxng","searxng_url":"` + other.srv.URL + `"}`
	if w := searchFor(s, "/search/test", trial, phone); w.Code != http.StatusForbidden {
		t.Errorf("trying unsaved settings from a phone: %d, want 403", w.Code)
	}
	if other.count() != 0 {
		t.Fatal("a phone made this server connect to an unsaved address")
	}
	w = searchFor(s, "/search/test", trial, nil)
	if got := decode(t, w); w.Code != 200 || got["ok"] != true || other.count() != 1 {
		t.Errorf("this PC trying settings: %d %v, %d requests", w.Code, got, other.count())
	}
	if s.search.Settings().SearXNGURL != saved.srv.URL {
		t.Error("a test changed the saved settings")
	}

	// A failure is a result, not an error status: it is what TEST is for.
	w = searchFor(s, "/search/test", `{"provider":"searxng","searxng_url":"http://127.0.0.1:1"}`, nil)
	if got := decode(t, w); w.Code != 200 || got["ok"] != false || !strings.Contains(fmt.Sprint(got["error"]), "Is SearXNG running") {
		t.Errorf("a SearXNG that is not running: %d %v", w.Code, got)
	}
}

func TestSearchWhenOffOrNotSetUp(t *testing.T) {
	f := newFakeSearXNG(t)
	s := searchServer(t, f)
	if _, err := s.search.Update(s.search.Settings()); err != nil {
		t.Fatal(err)
	}
	set := s.search.Settings()
	set.Provider = "off"
	s.search.Update(set)
	w := searchFor(s, "/search/query", `{"query":"x"}`, nil)
	if w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "switched off") {
		t.Errorf("off: %d %s", w.Code, w.Body)
	}
	set.Provider, set.SearXNGURL = "searxng", ""
	s.search.Update(set)
	w = searchFor(s, "/search/query", `{"query":"x"}`, nil)
	if w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "SearXNG address") {
		t.Errorf("searxng with no address: %d %s", w.Code, w.Body)
	}
	if f.count() != 0 {
		t.Error("a search went out while search was off")
	}
}

// What was searched for never reaches the log, whatever fails.
func TestSearchIsNeverLogged(t *testing.T) {
	var buf bytes.Buffer
	log.SetOutput(&buf)
	t.Cleanup(func() { log.SetOutput(os.Stderr) })

	const secret = "zebrapancake"
	for _, status := range []int{403, 429, 500} {
		upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.WriteHeader(status)
			fmt.Fprint(w, r.URL.RawQuery)
		}))
		f := &fakeSearXNG{srv: upstream}
		s := searchServer(t, f)
		w := searchFor(s, "/search/query", `{"query":"`+secret+`"}`, nil)
		upstream.Close()
		if w.Code == 200 {
			t.Errorf("HTTP %d upstream answered 200", status)
		}
		if strings.Contains(w.Body.String(), secret) {
			t.Errorf("HTTP %d: the answer repeats the search: %s", status, w.Body)
		}
	}
	s := searchServer(t, &fakeSearXNG{srv: httptest.NewServer(http.NotFoundHandler())})
	s.search.Update(searchSettingsOf(config.Config{SearchProvider: "searxng", SearchSearXNGURL: "http://127.0.0.1:1"}))
	searchFor(s, "/search/query", `{"query":"`+secret+`"}`, nil)
	searchFor(s, "/search/test", `{"provider":"searxng","searxng_url":"http://127.0.0.1:1"}`, nil)

	if buf.Len() == 0 {
		t.Fatal("nothing was logged; the failures should have been")
	}
	if strings.Contains(buf.String(), secret) {
		t.Errorf("the log holds the search:\n%s", buf.String())
	}
}

func TestSearchUserAgentNamesTheReleaseOnly(t *testing.T) {
	ua := searchUserAgent()
	if !strings.HasPrefix(ua, "GobboNet/") || !strings.Contains(ua, "(https://github.com/ElodineOfficial/GobboNet)") {
		t.Errorf("User-Agent = %q", ua)
	}
	if strings.Contains(ua, "-go-") {
		t.Errorf("User-Agent = %q names the build", ua)
	}
}
