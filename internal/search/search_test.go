package search

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"

	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"
	"unicode/utf8"
)

const testUA = "GobboNet/test (https://github.com/ElodineOfficial/GobboNet)"

// secret is a word put in searches so the tests can check it never reaches
// an error message.
const secret = "zebrapancake"

func newTestService(t *testing.T, set Settings) *Service {
	t.Helper()
	svc, err := New(set, testUA)
	if err != nil {
		t.Fatalf("New(%+v): %v", set, err)
	}
	for k := range svc.paces {
		svc.paces[k] = pace{}
	}
	return svc
}

// fakeWiki answers like the MediaWiki Action API. pages is called with the
// gsrsearch value and returns the pages for it; articles holds whole articles
// by page id, for a request with pageids.
type fakeWiki struct {
	mu        sync.Mutex
	requests  []*http.Request
	queries   []string
	fetched   []string // pageids asked for whole
	pages     func(q string) []map[string]any
	articles  map[int]string
	artStatus int
	status    int
	raw       string
}

func (f *fakeWiki) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	f.mu.Lock()
	f.requests = append(f.requests, r.Clone(context.Background()))
	if id := r.URL.Query().Get("pageids"); id != "" {
		f.fetched = append(f.fetched, id)
		f.mu.Unlock()
		if f.artStatus != 0 {
			w.WriteHeader(f.artStatus)
			return
		}
		var n int
		fmt.Sscan(id, &n)
		text, ok := f.articles[n]
		page := map[string]any{"pageid": n, "ns": 0, "title": "T", "extract": text}
		if !ok {
			page = map[string]any{"pageid": n, "missing": true}
		}
		json.NewEncoder(w).Encode(map[string]any{"batchcomplete": true, "query": map[string]any{"pages": []any{page}}})
		return
	}
	q := r.URL.Query().Get("gsrsearch")
	f.queries = append(f.queries, q)
	f.mu.Unlock()
	http.SetCookie(w, &http.Cookie{Name: "WMF-Last-Access", Value: "tracking"})
	if f.status != 0 {
		w.WriteHeader(f.status)
		fmt.Fprint(w, `{"error":"no"}`)
		return
	}
	if f.raw != "" {
		fmt.Fprint(w, f.raw)
		return
	}
	var pages []map[string]any
	if f.pages != nil {
		pages = f.pages(q)
	}
	body := map[string]any{"batchcomplete": true}
	if len(pages) > 0 {
		body["query"] = map[string]any{"pages": pages}
	}
	json.NewEncoder(w).Encode(body)
}

func wikiService(t *testing.T, f http.Handler) (*Service, *httptest.Server) {
	t.Helper()
	srv := httptest.NewServer(f)
	t.Cleanup(srv.Close)
	svc := newTestService(t, Settings{Provider: ProviderWikipedia, WikipediaLang: "de"})
	svc.wikiEndpoint = func(lang string) string { return srv.URL + "/" + lang + "/w/api.php" }
	return svc, srv
}

func page(index int, title, extract, link string) map[string]any {
	return map[string]any{
		"pageid": 100 + index, "ns": 0, "index": index, "title": title, "extract": extract,
		"fullurl": link, "canonicalurl": link,
	}
}

// --- Settings ----------------------------------------------------------------

func TestNormalizeProvider(t *testing.T) {
	for in, want := range map[string]string{"": "wikipedia", " Wikipedia ": "wikipedia", "SEARXNG": "searxng", "off": "off"} {
		got, err := NormalizeProvider(in)
		if err != nil || got != want {
			t.Errorf("NormalizeProvider(%q) = %q, %v; want %q", in, got, err, want)
		}
	}
	for _, bad := range []string{"ollama", "brave", "google", "wiki pedia"} {
		if _, err := NormalizeProvider(bad); err == nil {
			t.Errorf("NormalizeProvider(%q) accepted", bad)
		}
	}
}

func TestNormalizeLang(t *testing.T) {
	for in, want := range map[string]string{"": "en", "DE": "de", "simple": "simple", "zh-yue": "zh-yue", "be-tarask": "be-tarask", "zh-min-nan": "zh-min-nan"} {
		got, err := NormalizeLang(in)
		if err != nil || got != want {
			t.Errorf("NormalizeLang(%q) = %q, %v; want %q", in, got, err, want)
		}
	}
	// The language becomes part of a host name, so nothing that could
	// change which host is reached may get through.
	for _, bad := range []string{"e", "en.evil.com", "en/", "evil.com#", "en wiki", "de@x", "1en", "en-", "-en", "xn--80ak6aa92e"} {
		if _, err := NormalizeLang(bad); err == nil {
			t.Errorf("NormalizeLang(%q) accepted", bad)
		}
	}
}

func TestNormalizeSearXNGURL(t *testing.T) {
	good := map[string]string{
		"":                                 "",
		"http://127.0.0.1:8888":            "http://127.0.0.1:8888",
		" http://127.0.0.1:8888/ ":         "http://127.0.0.1:8888",
		"HTTP://LocalHost:8888/search":     "http://localhost:8888",
		"https://search.example.org/sx/":   "https://search.example.org/sx",
		"http://192.168.1.20:8080/search/": "http://192.168.1.20:8080",
		"http://[::1]:8888":                "http://[::1]:8888",
	}
	for in, want := range good {
		got, err := NormalizeSearXNGURL(in)
		if err != nil || got != want {
			t.Errorf("NormalizeSearXNGURL(%q) = %q, %v; want %q", in, got, err, want)
		}
	}
	bad := []string{
		"127.0.0.1:8888", "ftp://host", "javascript:alert(1)", "file:///etc/passwd", "http://",
		"http://user:pass@host", "http://host/?q=x", "http://host/#x", "http://ho st",
		"http://host/\x00", "http://" + strings.Repeat("a", 400) + ".example",
	}
	for _, in := range bad {
		if got, err := NormalizeSearXNGURL(in); err == nil {
			t.Errorf("NormalizeSearXNGURL(%q) accepted as %q", in, got)
		}
	}
}

func TestStatusIsWorkedOutWithoutTheNetwork(t *testing.T) {
	st := StatusOf(Settings{Provider: ProviderWikipedia, WikipediaLang: "fr"})
	if !st.Ready || st.Label != "Wikipedia" || !strings.Contains(st.Detail, "fr.wikipedia.org") {
		t.Errorf("wikipedia status = %+v", st)
	}
	st = StatusOf(Settings{Provider: ProviderSearXNG})
	if st.Ready || !strings.Contains(st.Detail, "SearXNG address") {
		t.Errorf("searxng without an address = %+v, want not ready, saying so", st)
	}
	st = StatusOf(Settings{Provider: ProviderSearXNG, SearXNGURL: "http://127.0.0.1:8888"})
	if !st.Ready {
		t.Errorf("searxng with an address = %+v, want ready", st)
	}
	st = StatusOf(Settings{Provider: ProviderOff})
	if st.Ready || st.Label != "Off" {
		t.Errorf("off status = %+v", st)
	}
}

func TestUpdateRefusesBadSettingsAndKeepsTheOldOnes(t *testing.T) {
	svc := newTestService(t, Settings{})
	if got := svc.Settings(); got.Provider != "wikipedia" || got.WikipediaLang != "en" {
		t.Fatalf("defaults = %+v", got)
	}
	if _, err := svc.Update(Settings{Provider: "searxng", SearXNGURL: "ftp://x"}); err == nil {
		t.Fatal("Update accepted an ftp address")
	}
	if got := svc.Settings(); got.Provider != "wikipedia" {
		t.Errorf("a refused update changed the settings to %+v", got)
	}
	if got, err := svc.Update(Settings{Provider: "searxng", SearXNGURL: "http://127.0.0.1:8888/"}); err != nil || got.SearXNGURL != "http://127.0.0.1:8888" {
		t.Errorf("Update = %+v, %v", got, err)
	}
}

// --- Text --------------------------------------------------------------------

func TestCleanTextStripsMarkupAndInvisibleCharacters(t *testing.T) {
	in := "<b>Tom</b> &amp; Jerry‮​ <script>x</script>\n\n  cartoon\x07 "
	if got, want := CleanText(in, 100), "Tom & Jerry x cartoon"; got != want {
		t.Errorf("CleanText = %q, want %q", got, want)
	}
	long := strings.Repeat("word ", 400)
	got := CleanText(long, 50)
	if n := utf8.RuneCountInString(got); n > 50 || !strings.HasSuffix(got, "…") || strings.HasSuffix(got, " …") {
		t.Errorf("CleanText cut = %q (%d runes)", got, n)
	}
}

func TestCleanQueryKeepsWhatWasTyped(t *testing.T) {
	if got := CleanQuery("what does <div> do?\r\n\tthanks⁦", 400); got != "what does <div> do? thanks" {
		t.Errorf("CleanQuery = %q", got)
	}
	if got := CleanQuery(strings.Repeat("é", 500), MaxQueryRunes); utf8.RuneCountInString(got) != MaxQueryRunes {
		t.Errorf("CleanQuery kept %d runes, want %d", utf8.RuneCountInString(got), MaxQueryRunes)
	}
}

func TestCleanURLAllowsOnlyWebAddresses(t *testing.T) {
	for _, ok := range []string{"https://en.wikipedia.org/wiki/Goblin", "http://192.168.1.2/x?y=1"} {
		if _, good := CleanURL(ok); !good {
			t.Errorf("CleanURL(%q) refused", ok)
		}
	}
	for _, bad := range []string{"javascript:alert(1)", "data:text/html,hi", "/wiki/Goblin", "//evil.example/x",
		"https://user:pw@evil.example", "https://evil.example/a b", "vbscript:x", "https://x\n.example", ""} {
		if got, good := CleanURL(bad); good {
			t.Errorf("CleanURL(%q) accepted as %q", bad, got)
		}
	}
}

func TestPlainWikiQueryDisarmsSearchSyntax(t *testing.T) {
	cases := map[string]string{
		`insource:/a.*b/ intitle:"x" -spam !foo`: "insource a. b intitle x spam foo",
		"Why is Pluto NOT a planet?":             "Why is Pluto not a planet",
		"C++ vs C# (2024)":                       "C++ vs C# 2024",
		"COVID-19 & e-mail || done~2":            "COVID-19 e-mail done 2",
	}
	for in, want := range cases {
		if got := PlainWikiQuery(in); got != want {
			t.Errorf("PlainWikiQuery(%q) = %q, want %q", in, got, want)
		}
	}
	if got := PlainWikiQuery(strings.Repeat("abc ", 200)); utf8.RuneCountInString(got) > 300 {
		t.Errorf("PlainWikiQuery kept %d runes, over Wikipedia's 300", utf8.RuneCountInString(got))
	}
}

func TestKeywords(t *testing.T) {
	cases := map[string]string{
		"hey, can you tell me what the James Webb telescope found?": "James Webb telescope found",
		"Who framed Roger Rabbit":                                   "framed Roger Rabbit",
		"what's the plot of The Truman Show":                        "plot Truman Show",
		"O'Brien COVID-19 3.5 x 7 o'brien":                          "O'Brien COVID-19 3.5 7",
		"one two three four five six seven eight nine ten":          "one two three four five six seven eight",
		"what is it": "",
	}
	for in, want := range cases {
		if got := strings.Join(Keywords(in), " "); got != want {
			t.Errorf("Keywords(%q) = %q, want %q", in, got, want)
		}
	}
}

// --- Wikipedia ---------------------------------------------------------------

func TestWikipediaRequestCarriesNothingButTheSearch(t *testing.T) {
	f := &fakeWiki{pages: func(string) []map[string]any {
		return []map[string]any{page(1, "Goblin", "A goblin is a small creature.", "https://de.wikipedia.org/wiki/Goblin")}
	}}
	svc, _ := wikiService(t, f)
	for i := 0; i < 2; i++ {
		if _, err := svc.Search(context.Background(), "tell me about goblins", Options{Max: 5}); err != nil {
			t.Fatal(err)
		}
	}
	if len(f.requests) != 2 {
		t.Fatalf("%d requests, want 2", len(f.requests))
	}
	r := f.requests[1]
	if r.Method != http.MethodGet || r.URL.Path != "/de/w/api.php" {
		t.Errorf("request = %s %s, want GET /de/w/api.php", r.Method, r.URL.Path)
	}
	q := r.URL.Query()
	want := map[string]string{
		"action": "query", "format": "json", "formatversion": "2", "generator": "search",
		"gsrsearch": "goblins", "gsrnamespace": "0", "gsrlimit": "7", "prop": "extracts|info|pageprops",
		"exintro": "1", "explaintext": "1", "inprop": "url",
	}
	for k, v := range want {
		if got := q.Get(k); got != v {
			t.Errorf("%s = %q, want %q", k, got, v)
		}
	}
	if got := r.Header.Get("User-Agent"); got != testUA {
		t.Errorf("User-Agent = %q, want %q", got, testUA)
	}
	for _, h := range []string{"Cookie", "Referer", "Authorization", "X-Forwarded-For", "Origin"} {
		if v := r.Header.Get(h); v != "" {
			t.Errorf("%s sent to Wikipedia: %q", h, v)
		}
	}
}

func TestWikipediaResultsAreOrderedCleanedAndCapped(t *testing.T) {
	f := &fakeWiki{pages: func(string) []map[string]any {
		dis := page(1, "Mercury", "Mercury may refer to:", "https://de.wikipedia.org/wiki/Mercury")
		dis["pageprops"] = map[string]any{"disambiguation": ""}
		bad := page(3, "Evil", "x", "javascript:alert(1)")
		bad["canonicalurl"] = "javascript:alert(1)"
		return []map[string]any{
			page(4, "Mercury (planet)", "<b>Mercury</b> is the &quot;smallest&quot; planet.‮", "https://de.wikipedia.org/wiki/Mercury_(planet)"),
			dis,
			bad,
			page(2, "Freddie Mercury", strings.Repeat("Singer. ", 400), "https://de.wikipedia.org/wiki/Freddie_Mercury"),
			page(5, "Mercury (element)", "An element.", "https://de.wikipedia.org/wiki/Mercury_(element)"),
		}
	}}
	svc, _ := wikiService(t, f)
	resp, err := svc.Search(context.Background(), "mercury", Options{Max: 3})
	if err != nil {
		t.Fatal(err)
	}
	var titles []string
	for _, r := range resp.Results {
		titles = append(titles, r.Title)
	}
	if got := strings.Join(titles, " | "); got != "Freddie Mercury | Mercury (planet) | Mercury (element)" {
		t.Errorf("titles = %q: want search order, disambiguation last, javascript: dropped, 3 at most", got)
	}
	if c := resp.Results[1].Content; c != `Mercury is the "smallest" planet.` {
		t.Errorf("content = %q", c)
	}
	if n := utf8.RuneCountInString(resp.Results[0].Content); n > SnippetRunes {
		t.Errorf("content is %d runes, over %d", n, SnippetRunes)
	}
	if resp.Provider != "wikipedia" || resp.Label != "Wikipedia" || resp.Results[0].Source != "Wikipedia" {
		t.Errorf("provider/label/source = %q %q %q", resp.Provider, resp.Label, resp.Results[0].Source)
	}
}

func TestWikipediaTriesAnyOfTheWordsWhenAllOfThemFindNothing(t *testing.T) {
	f := &fakeWiki{pages: func(q string) []map[string]any {
		if strings.Contains(q, " OR ") {
			return []map[string]any{page(1, "Inception", "A 2010 film.", "https://de.wikipedia.org/wiki/Inception")}
		}
		return nil
	}}
	svc, _ := wikiService(t, f)
	resp, err := svc.Search(context.Background(), "Can you summarize the plot of the movie Inception for me?", Options{Max: 5})
	if err != nil {
		t.Fatal(err)
	}
	if strings.Join(f.queries, " || ") != "plot movie Inception || plot OR movie OR Inception" {
		t.Errorf("queries = %q", f.queries)
	}
	if len(resp.Results) != 1 || resp.Query != "plot OR movie OR Inception" {
		t.Errorf("resp = %+v", resp)
	}
}

func TestWikipediaOneWordIsOneRequest(t *testing.T) {
	f := &fakeWiki{}
	svc, _ := wikiService(t, f)
	resp, err := svc.Search(context.Background(), "Zyzzyva?", Options{Max: 5})
	if err != nil || len(resp.Results) != 0 || len(f.queries) != 1 {
		t.Errorf("resp = %+v, err = %v, %d requests; want no results after one request", resp, err, len(f.queries))
	}
	if resp.Results == nil {
		t.Error("Results is nil; the page expects an empty list")
	}
	// Nothing searchable at all: nothing is sent.
	if _, err := svc.Search(context.Background(), `"?" ***`, Options{Max: 5}); err != nil || len(f.queries) != 1 {
		t.Errorf("punctuation alone: err = %v, %d requests; want none sent", err, len(f.queries))
	}
}

func TestWikipediaFailuresSayWhatWithoutTheSearch(t *testing.T) {
	cases := []struct {
		name string
		f    *fakeWiki
		want string
	}{
		{"429", &fakeWiki{status: 429}, "slow down"},
		{"503", &fakeWiki{status: 503}, "HTTP 503"},
		{"api error", &fakeWiki{raw: `{"error":{"code":"cirrussearch-query-too-long","info":"` + secret + `"}}`}, "cirrussearch-query-too-long"},
		{"not json", &fakeWiki{raw: `<html>` + secret + `</html>`}, "not JSON"},
	}
	for _, c := range cases {
		svc, _ := wikiService(t, c.f)
		_, err := svc.Search(context.Background(), "what about "+secret, Options{Max: 5})
		var ue *UpstreamError
		if !errors.As(err, &ue) {
			t.Errorf("%s: err = %v, want *UpstreamError", c.name, err)
			continue
		}
		if !strings.Contains(err.Error(), c.want) {
			t.Errorf("%s: %q does not say %q", c.name, err, c.want)
		}
		if strings.Contains(err.Error(), secret) {
			t.Errorf("%s: the error repeats the search: %q", c.name, err)
		}
	}
}

func TestUnreachableErrorDoesNotCarryTheURL(t *testing.T) {
	svc := newTestService(t, Settings{Provider: ProviderWikipedia})
	svc.wikiEndpoint = func(string) string { return "http://127.0.0.1:1/w/api.php" }
	_, err := svc.Search(context.Background(), secret, Options{Max: 5})
	if err == nil || strings.Contains(err.Error(), secret) || strings.Contains(err.Error(), "gsrsearch") {
		t.Errorf("err = %v: want a failure that names neither the search nor the URL", err)
	}
}

func TestOversizedAnswerIsRefused(t *testing.T) {
	big := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte(`{"query":{"pages":[{"title":"`))
		chunk := []byte(strings.Repeat("x", 64<<10))
		for i := 0; i < 70; i++ {
			w.Write(chunk)
		}
		w.Write([]byte(`"}]}}`))
	})
	svc, _ := wikiService(t, big)
	_, err := svc.Search(context.Background(), "x", Options{Max: 5})
	if err == nil || !strings.Contains(err.Error(), "too large") {
		t.Errorf("err = %v, want the answer refused as too large", err)
	}
}

func TestSlowServiceTimesOut(t *testing.T) {
	release := make(chan struct{})
	slow := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		select {
		case <-release:
		case <-r.Context().Done():
		}
	})
	svc, _ := wikiService(t, slow)
	defer close(release)
	ctx, cancel := context.WithTimeout(context.Background(), 200*time.Millisecond)
	defer cancel()
	start := time.Now()
	_, err := svc.Search(ctx, "x", Options{Max: 5})
	if err == nil || !strings.Contains(err.Error(), "in time") {
		t.Errorf("err = %v, want a timeout", err)
	}
	if time.Since(start) > 3*time.Second {
		t.Errorf("took %v", time.Since(start))
	}
}

func TestRedirectToAnotherHostIsRefused(t *testing.T) {
	var reached atomic.Int32
	other := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		reached.Add(1)
		fmt.Fprint(w, `{"query":{"pages":[]}}`)
	}))
	defer other.Close()
	// 127.0.0.1 and localhost are different host names for the same machine,
	// which is exactly the case: the name the request was sent to changes.
	otherURL := strings.Replace(other.URL, "127.0.0.1", "localhost", 1)
	redirect := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Redirect(w, r, otherURL+"/w/api.php?"+r.URL.RawQuery, http.StatusFound)
	})
	svc, _ := wikiService(t, redirect)
	_, err := svc.Search(context.Background(), "x", Options{Max: 5})
	if err == nil || !strings.Contains(err.Error(), "another host") {
		t.Errorf("err = %v, want the redirect refused", err)
	}
	if reached.Load() != 0 {
		t.Error("the search was sent on to the other host")
	}
}

// --- SearXNG -----------------------------------------------------------------

func TestSearXNGRequestAndResults(t *testing.T) {
	var got *http.Request
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		got = r.Clone(context.Background())
		fmt.Fprint(w, `{"query":"x","results":[
			{"url":"https://a.example/1","title":"<em>First</em>","content":"one &amp; two","engine":"ddg"},
			{"url":"https://a.example/1","title":"Duplicate","content":"dup"},
			{"url":"javascript:alert(1)","title":"Evil","content":"x"},
			{"url":"https://b.example/2","title":"","content":"no title"},
			{"url":"https://c.example/3","title":"Third","content":"3"}
		],"unresponsive_engines":[]}`)
	}))
	defer srv.Close()
	svc := newTestService(t, Settings{Provider: ProviderSearXNG, SearXNGURL: srv.URL + "/sx/"})
	resp, err := svc.Search(context.Background(), "what is a goblin?", Options{Max: 3})
	if err != nil {
		t.Fatal(err)
	}
	if got.URL.Path != "/sx/search" || got.URL.Query().Get("q") != "what is a goblin?" || got.URL.Query().Get("format") != "json" {
		t.Errorf("request = %s", got.URL)
	}
	if got.Header.Get("User-Agent") != testUA || got.Header.Get("Cookie") != "" || got.Header.Get("Authorization") != "" {
		t.Errorf("headers = %v", got.Header)
	}
	if len(resp.Results) != 3 {
		t.Fatalf("results = %+v, want 3", resp.Results)
	}
	r0, r1 := resp.Results[0], resp.Results[1]
	if r0.Title != "First" || r0.Content != "one & two" || r0.Source != "SearXNG" {
		t.Errorf("first = %+v", r0)
	}
	if r1.Title != "b.example" || r1.URL != "https://b.example/2" {
		t.Errorf("second = %+v: want the host as its title", r1)
	}
	if resp.Query != "what is a goblin?" || resp.Label != "SearXNG" {
		t.Errorf("resp = %+v", resp)
	}
}

func TestSearXNGSaysWhatToChange(t *testing.T) {
	for status, want := range map[int]string{403: "json under search", 429: "limiter: false", 404: "Check the SearXNG address", 502: "its own log"} {
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.WriteHeader(status)
		}))
		svc := newTestService(t, Settings{Provider: ProviderSearXNG, SearXNGURL: srv.URL})
		_, err := svc.Search(context.Background(), secret, Options{Max: 5})
		srv.Close()
		if err == nil || !strings.Contains(err.Error(), want) || strings.Contains(err.Error(), secret) {
			t.Errorf("HTTP %d: err = %v, want it to say %q and not the search", status, err, want)
		}
	}
	svc := newTestService(t, Settings{Provider: ProviderSearXNG, SearXNGURL: "http://127.0.0.1:1"})
	_, err := svc.Search(context.Background(), secret, Options{Max: 5})
	if err == nil || !strings.Contains(err.Error(), "Is SearXNG running at http://127.0.0.1:1") || strings.Contains(err.Error(), secret) {
		t.Errorf("unreachable: err = %v", err)
	}
}

func TestSearXNGNoteNamesEnginesThatFailed(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprint(w, `{"results":[],"unresponsive_engines":[["duckduckgo","CAPTCHA"],["google","timeout"]]}`)
	}))
	defer srv.Close()
	svc := newTestService(t, Settings{Provider: ProviderSearXNG, SearXNGURL: srv.URL})
	resp, err := svc.Search(context.Background(), "x", Options{Max: 5})
	if err != nil || len(resp.Results) != 0 || resp.Note != "These engines did not answer SearXNG: duckduckgo (CAPTCHA), google (timeout)." {
		t.Errorf("resp = %+v, err = %v", resp, err)
	}
}

func TestOffAndUnconfiguredSendNothing(t *testing.T) {
	svc := newTestService(t, Settings{Provider: ProviderOff})
	if _, err := svc.Search(context.Background(), "x", Options{Max: 5}); !errors.Is(err, ErrOff) {
		t.Errorf("off: err = %v", err)
	}
	svc = newTestService(t, Settings{Provider: ProviderSearXNG})
	if _, err := svc.Search(context.Background(), "x", Options{Max: 5}); !errors.Is(err, ErrNotConfigured) {
		t.Errorf("searxng without an address: err = %v", err)
	}
	svc = newTestService(t, Settings{})
	if _, err := svc.Search(context.Background(), " \n\t ", Options{Max: 5}); !errors.Is(err, ErrEmptyQuery) {
		t.Errorf("blank: err = %v", err)
	}
}

// --- Pacing ------------------------------------------------------------------

func TestRequestsGoOneAtATime(t *testing.T) {
	var inFlight, most atomic.Int32
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		n := inFlight.Add(1)
		for {
			m := most.Load()
			if n <= m || most.CompareAndSwap(m, n) {
				break
			}
		}
		time.Sleep(20 * time.Millisecond)
		inFlight.Add(-1)
		fmt.Fprint(w, `{"results":[]}`)
	}))
	defer srv.Close()
	svc := newTestService(t, Settings{Provider: ProviderSearXNG, SearXNGURL: srv.URL})
	var wg sync.WaitGroup
	for i := 0; i < 6; i++ {
		wg.Add(1)
		go func() { defer wg.Done(); svc.Search(context.Background(), "x", Options{Max: 5}) }()
	}
	wg.Wait()
	if most.Load() != 1 {
		t.Errorf("%d requests were in flight at once, want 1", most.Load())
	}
}

func TestRequestsAreSpacedOut(t *testing.T) {
	var times []time.Time
	var mu sync.Mutex
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		times = append(times, time.Now())
		mu.Unlock()
		fmt.Fprint(w, `{"results":[]}`)
	}))
	defer srv.Close()
	svc := newTestService(t, Settings{Provider: ProviderSearXNG, SearXNGURL: srv.URL})
	svc.paces[ProviderSearXNG] = pace{gap: 150 * time.Millisecond}
	for i := 0; i < 3; i++ {
		svc.Search(context.Background(), "x", Options{Max: 5})
	}
	for i := 1; i < len(times); i++ {
		if d := times[i].Sub(times[i-1]); d < 140*time.Millisecond {
			t.Errorf("requests %d and %d were %v apart, want at least the gap", i-1, i, d)
		}
	}
}

func TestPerMinuteCap(t *testing.T) {
	var hits atomic.Int32
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		hits.Add(1)
		fmt.Fprint(w, `{"results":[]}`)
	}))
	defer srv.Close()
	svc := newTestService(t, Settings{Provider: ProviderSearXNG, SearXNGURL: srv.URL})
	now := time.Date(2026, 12, 1, 12, 0, 0, 0, time.UTC)
	svc.now = func() time.Time { return now }
	perMinute := defaultPaces[ProviderSearXNG].perMinute
	svc.paces[ProviderSearXNG] = pace{perMinute: perMinute}
	for i := 0; i < perMinute; i++ {
		if _, err := svc.Search(context.Background(), "x", Options{Max: 5}); err != nil {
			t.Fatalf("search %d: %v", i+1, err)
		}
	}
	if _, err := svc.Search(context.Background(), "x", Options{Max: 5}); !errors.Is(err, ErrBusy) {
		t.Errorf("search %d in a minute: err = %v, want ErrBusy", perMinute+1, err)
	}
	if int(hits.Load()) != perMinute {
		t.Errorf("%d requests reached the service, want %d", hits.Load(), perMinute)
	}
	now = now.Add(61 * time.Second)
	if _, err := svc.Search(context.Background(), "x", Options{Max: 5}); err != nil {
		t.Errorf("a minute later: %v", err)
	}
}

func TestCookiesAreNeverSentBack(t *testing.T) {
	f := &fakeWiki{}
	svc, _ := wikiService(t, f)
	svc.Search(context.Background(), "one", Options{Max: 5})
	svc.Search(context.Background(), "two", Options{Max: 5})
	for i, r := range f.requests {
		if c := r.Header.Get("Cookie"); c != "" {
			t.Errorf("request %d sent a cookie: %q", i+1, c)
		}
	}
}

func TestMaxResultsIsBounded(t *testing.T) {
	var limit string
	f := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		limit = r.URL.Query().Get("gsrlimit")
		fmt.Fprint(w, `{}`)
	})
	svc, _ := wikiService(t, f)
	svc.Search(context.Background(), "x", Options{Max: 500})
	if limit != "10" {
		t.Errorf("gsrlimit = %q for 500 asked, want 10 (8 results plus spare)", limit)
	}
	svc.Search(context.Background(), "x", Options{Max: 0})
	if limit != "7" {
		t.Errorf("gsrlimit = %q for 0 asked, want 7 (the default 5 plus spare)", limit)
	}
}

// --- Whole articles (1.8.2) -------------------------------------------------------

func TestHeadingLevel(t *testing.T) {
	for line, want := range map[string]int{
		"== History ==": 2, "=== Early life ===": 3, "==History==": 2, "====== Six ======": 6,
		"= One =": 0, "== Unbalanced ===": 0, "====": 0, "== ==": 0, "a == b ==": 0, "x": 0, "": 0,
	} {
		if got := HeadingLevel(line); got != want {
			t.Errorf("HeadingLevel(%q) = %d, want %d", line, got, want)
		}
	}
}

func TestCleanArticleKeepsTheShape(t *testing.T) {
	in := "Goblins are small.\r\n\r\n\r\n\r\nThey  live\u202e in caves; 1 < 2.\n\n== Etymology ==\nFrom French.\n\n" +
		"== Tales ==\n\n=== Old tales ===\nMany.\n\n=== New tales ===\n\n== References ==\n\n\n== External links ==\n"
	want := "Goblins are small.\n\nThey live in caves; 1 < 2.\n\n== Etymology ==\nFrom French.\n\n== Tales ==\n\n=== Old tales ===\nMany."
	if got := CleanArticle(in); got != want {
		t.Errorf("CleanArticle =\n%q\nwant\n%q", got, want)
	}
}

func TestCutText(t *testing.T) {
	text := "First paragraph here.\n\n== Section ==\nSecond paragraph, which is longer. It has two sentences."
	if got, cut := cutText(text, 1000); got != text || cut {
		t.Errorf("no cut needed: %q %v", got, cut)
	}
	// Room for the first paragraph and the heading, not the section's text:
	// the heading is not left dangling.
	if got, _ := cutText(text, 40); got != "First paragraph here." {
		t.Errorf("cut = %q, want the first paragraph alone", got)
	}
	if got, _ := cutText(text, 80); got != "First paragraph here.\n\n== Section ==\nSecond paragraph, which is longer." {
		t.Errorf("cut = %q, want it at the sentence's end", got)
	}
	if got, _ := cutText(strings.Repeat("word ", 50), 23); got != "word word word word" {
		t.Errorf("cut = %q, want whole words", got)
	}
	if got, cut := cutText("abc", 0); got != "" || !cut {
		t.Errorf("no room: %q %v", got, cut)
	}
}

// goblinWiki is a fake with three results: two articles and a
// disambiguation page.
func goblinWiki() *fakeWiki {
	return &fakeWiki{
		pages: func(string) []map[string]any {
			dis := page(3, "Goblin (disambiguation)", "Goblin may refer to:", "https://de.wikipedia.org/wiki/Goblin_(disambiguation)")
			dis["pageprops"] = map[string]any{"disambiguation": ""}
			return []map[string]any{
				page(1, "Goblin", "A goblin is a small creature.\nIt appears in folklore.", "https://de.wikipedia.org/wiki/Goblin"),
				page(2, "Hobgoblin", "A hobgoblin is a household spirit.", "https://de.wikipedia.org/wiki/Hobgoblin"),
				dis,
			}
		},
		articles: map[int]string{
			101: "A goblin is a small creature.\nIt appears in folklore.\n\n\n== Etymology ==\n" + strings.Repeat("The word is old. ", 100) +
				"\n\n== In fiction ==\n" + strings.Repeat("Goblins appear in many stories. ", 100) + "\n\n== References ==\n",
			102: "A hobgoblin is a household spirit.\n\n== Tales ==\nSome tales.",
			103: "Goblin may refer to: lots of things.",
		},
	}
}

func TestWikipediaGivesWholeArticlesWhenThereIsRoom(t *testing.T) {
	f := goblinWiki()
	svc, _ := wikiService(t, f)
	resp, err := svc.Search(context.Background(), "goblin", Options{Max: 3, Chars: 100000})
	if err != nil {
		t.Fatal(err)
	}
	r := resp.Results
	if len(r) != 3 {
		t.Fatalf("%d results", len(r))
	}
	whole := CleanArticle(f.articles[101])
	if r[0].Extent != ExtentWhole || r[0].Content != whole || r[0].Total != RuneLen(whole) {
		t.Errorf("first: extent %q, total %d, %d runes; want the whole article", r[0].Extent, r[0].Total, RuneLen(r[0].Content))
	}
	if !strings.Contains(r[0].Content, "\n\n== In fiction ==\n") || strings.Contains(r[0].Content, "References") {
		t.Error("the article lost its sections, or kept an empty one")
	}
	if r[1].Extent != ExtentWhole || r[1].Content != "A hobgoblin is a household spirit.\n\n== Tales ==\nSome tales." {
		t.Errorf("second: %q %q", r[1].Extent, r[1].Content)
	}
	if r[2].Extent != ExtentOpening || r[2].Content != "Goblin may refer to:" {
		t.Errorf("the disambiguation page: %q %q, want its opening alone", r[2].Extent, r[2].Content)
	}
	if strings.Join(f.fetched, ",") != "101,102" {
		t.Errorf("fetched %v, want the two articles and not the disambiguation page", f.fetched)
	}
	// What the requests asked for.
	search, article := f.requests[0].URL.Query(), f.requests[1].URL.Query()
	if search.Get("exchars") != "" || search.Get("exintro") != "1" {
		t.Errorf("search: exchars %q exintro %q; want whole openings", search.Get("exchars"), search.Get("exintro"))
	}
	for k, v := range map[string]string{"action": "query", "prop": "extracts", "explaintext": "1", "exsectionformat": "wiki", "pageids": "101", "formatversion": "2"} {
		if article.Get(k) != v {
			t.Errorf("article request %s = %q, want %q", k, article.Get(k), v)
		}
	}
	if article.Get("exintro") != "" || article.Get("exchars") != "" {
		t.Error("the article request asked for less than the whole article")
	}
}

func TestWikipediaFillsOnlyWhatFits(t *testing.T) {
	f := goblinWiki()
	svc, _ := wikiService(t, f)
	chars := 1200
	resp, err := svc.Search(context.Background(), "goblin", Options{Max: 3, Chars: chars})
	if err != nil {
		t.Fatal(err)
	}
	used := 0
	for _, r := range resp.Results {
		used += RuneLen(r.Content) + resultOverhead(r.Title, r.URL)
	}
	if used > chars {
		t.Errorf("%d characters used of %d", used, chars)
	}
	if resp.Results[0].Extent != ExtentPart || resp.Results[0].Total != RuneLen(CleanArticle(f.articles[101])) {
		t.Errorf("first: %q, total %d; want part of the article, saying how long it is", resp.Results[0].Extent, resp.Results[0].Total)
	}
	if !strings.HasPrefix(resp.Results[0].Content, "A goblin is a small creature.") {
		t.Errorf("first starts %q", resp.Results[0].Content[:40])
	}
	for _, r := range resp.Results[1:] {
		if r.Extent != ExtentOpening || r.Content == "" {
			t.Errorf("%s: %q %q; want its opening", r.Title, r.Extent, r.Content)
		}
	}

	// No room past the openings: nothing is fetched.
	f = goblinWiki()
	svc, _ = wikiService(t, f)
	resp, _ = svc.Search(context.Background(), "goblin", Options{Max: 3, Chars: 600})
	if len(f.fetched) != 0 {
		t.Errorf("fetched %v with no room for more", f.fetched)
	}
	for _, r := range resp.Results {
		if r.Extent != ExtentOpening {
			t.Errorf("%s: %q", r.Title, r.Extent)
		}
	}
}

func TestWikipediaArticleFailureKeepsTheOpenings(t *testing.T) {
	f := goblinWiki()
	f.artStatus = 503
	svc, _ := wikiService(t, f)
	resp, err := svc.Search(context.Background(), "goblin", Options{Max: 3, Chars: 100000})
	if err != nil {
		t.Fatalf("an article that could not be fetched failed the search: %v", err)
	}
	if len(resp.Results) != 3 || resp.Results[0].Extent != ExtentOpening || resp.Results[0].Content != "A goblin is a small creature.\nIt appears in folklore." {
		t.Errorf("results = %+v", resp.Results)
	}
	if len(f.fetched) != 1 {
		t.Errorf("after a failure it went on fetching: %v", f.fetched)
	}
}

func TestWikipediaWithoutCharsIsAsBefore(t *testing.T) {
	f := goblinWiki()
	svc, _ := wikiService(t, f)
	resp, err := svc.Search(context.Background(), "goblin", Options{Max: 3})
	if err != nil {
		t.Fatal(err)
	}
	if len(f.fetched) != 0 || f.requests[0].URL.Query().Get("exchars") != "1200" {
		t.Errorf("a 1.8.1 caller fetched articles (%v) or asked for whole openings", f.fetched)
	}
	r := resp.Results[0]
	if r.Content != "A goblin is a small creature. It appears in folklore." || r.Extent != "" || r.Total != 0 {
		t.Errorf("first = %+v, want its opening on one line, as 1.8.1 had it", r)
	}
}

func TestSearXNGIsHeldWithinChars(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var res []map[string]string
		for i := 0; i < 8; i++ {
			res = append(res, map[string]string{"url": fmt.Sprintf("https://a.example/%d", i), "title": "T", "content": strings.Repeat("snippet ", 40)})
		}
		json.NewEncoder(w).Encode(map[string]any{"results": res})
	}))
	defer srv.Close()
	svc := newTestService(t, Settings{Provider: ProviderSearXNG, SearXNGURL: srv.URL})
	resp, err := svc.Search(context.Background(), "x", Options{Max: 8, Chars: 1000})
	if err != nil {
		t.Fatal(err)
	}
	used := 0
	for _, r := range resp.Results {
		used += RuneLen(r.Content) + resultOverhead(r.Title, r.URL)
		if r.Extent != "" {
			t.Errorf("a snippet has extent %q", r.Extent)
		}
	}
	if used > 1000 || len(resp.Results) == 0 {
		t.Errorf("%d results, %d characters of 1000", len(resp.Results), used)
	}
}

func TestCharsAreBounded(t *testing.T) {
	f := goblinWiki()
	svc, _ := wikiService(t, f)
	if _, err := svc.Search(context.Background(), "goblin", Options{Max: 1, Chars: 1 << 30}); err != nil {
		t.Fatal(err)
	}
	if _, err := svc.Search(context.Background(), "goblin", Options{Max: 1, Chars: -5}); err != nil {
		t.Fatal(err)
	}
	if len(f.fetched) != 1 {
		t.Errorf("fetched %v: a huge Chars fetches as MaxChars allows, a negative one as 0", f.fetched)
	}
}
