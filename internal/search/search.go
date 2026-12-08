// Package search is web search (1.8.2): the 🔍 button's lookups, made by this
// server and never by the page.
//
// WHY IT CHANGED. Up to 1.8.1 the page sent each search, with the user's own
// Ollama key, to /search/web_search, and the server forwarded any /search/*
// path and that key to search_url, https://ollama.com/api by default. Ollama
// replaced its free plan with pay-per-use in late October 2026, so the default
// stopped being free, and it always needed an account and a key on every
// device. Its replacement has to be free, need no account, and send as little
// as possible to as few places as possible:
//
//   - "wikipedia": the MediaWiki Action API of one Wikipedia, run by the
//     Wikimedia Foundation, a non-profit. Built in, no key, no setup.
//   - "searxng": the user's own SearXNG, an open-source metasearch engine
//     they run themselves, for the whole web.
//   - "off": nothing is ever searched.
//
// WHAT LEAVES THE MACHINE. Only the search -- for Wikipedia, just its key
// words (wikipedia.go) -- from this PC, to the one service chosen. No cookie,
// session, Referer, key or client address goes with it; the User-Agent names
// GobboNet, never the user, because Wikimedia asks every tool to identify
// itself. The search is never logged: errors are logged by provider and
// status only, and Go's url.Error -- whose text carries the whole request
// URL, search included -- is unwrapped before anything prints it.
//
// WHAT COMES BACK is untrusted text from the internet. Titles and text are
// stripped of control and invisible formatting characters and capped; result
// addresses must be http or https. The page still escapes everything it
// shows.
//
// HOW MUCH COMES BACK (1.8.2) is up to the caller. The page says how many
// characters of search text its model can take (Options.Chars, worked out
// from the model's context), and Wikipedia's articles come back whole as far
// as that allows (fill, in wikipedia.go): every result's opening first, then
// the best matches in full, each cut at a paragraph if it does not fit. Asked
// for nothing in particular -- a 1.8.1 page -- each result is its opening, on
// one line, as before.
package search

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"html"
	"io"
	"net"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"sync"
	"time"
	"unicode"
	"unicode/utf8"
)

// Providers.
const (
	ProviderWikipedia = "wikipedia"
	ProviderSearXNG   = "searxng"
	ProviderOff       = "off"

	DefaultProvider      = ProviderWikipedia
	DefaultWikipediaLang = "en"
)

// Limits on what goes out and what comes back.
const (
	DefaultResults = 5
	MaxResults     = 8

	// MaxQueryRunes is the longest search sent anywhere. A longer message is
	// cut at a word, not refused: the 🔍 switch searches whatever was typed,
	// and a pasted page should still find something rather than fail.
	MaxQueryRunes = 400
	// CirrusSearch, behind Wikipedia's search, refuses anything longer.
	maxWikipediaQueryRunes = 300

	MaxTitleRunes = 200
	// SnippetRunes caps a result given on one line: a search engine's snippet,
	// or a Wikipedia opening for a caller that did not say how much it can
	// take (Options.Chars 0, a 1.8.1 page).
	SnippetRunes  = 1200
	maxURLBytes   = 2048
	maxSearXNGURL = 300

	// MaxChars is the most text one search returns, about 125,000 tokens: as
	// much as the largest contexts GobboNet runs can be given.
	MaxChars = 500000

	// maxBody bounds one answer. A whole Wikipedia article is rarely past a few
	// hundred kilobytes; anything near this is not one.
	maxBody = 4 << 20

	// requestTimeout covers finding the results, Wikipedia's second try
	// included; articleTimeout, after it, fetching whole articles. When it
	// runs out, the results not yet fetched keep their openings.
	requestTimeout = 10 * time.Second
	articleTimeout = 15 * time.Second
)

// Pacing. Requests to one service go one at a time, at least gap apart, and
// no more than perMinute in any minute. Wikimedia asks tools to send requests
// in series, never in parallel, which a whole article per result now means
// several of a search; a quarter second apart keeps that well inside what it
// asks. A search through SearXNG asks several search engines at once, so it
// goes slower. The cap also stops a runaway loop on a page from turning this
// PC into a source of abuse, and keeps the engines behind a SearXNG from
// blocking its address.
type pace struct {
	gap       time.Duration
	perMinute int
}

var defaultPaces = map[string]pace{
	ProviderWikipedia: {gap: 250 * time.Millisecond, perMinute: 120},
	ProviderSearXNG:   {gap: time.Second, perMinute: 30},
}

// Errors the server turns into status codes.
var (
	ErrOff           = errors.New("web search is switched off in CONFIG > Characters & Chat > Web Search")
	ErrNotConfigured = errors.New("web search is set to SearXNG, but no SearXNG address is saved yet: add it in CONFIG > Characters & Chat > Web Search, on the PC GobboNet runs on")
	ErrEmptyQuery    = errors.New("there is nothing to search for")
	ErrBusy          = errors.New("too many searches in the last minute; wait a moment and try again")
)

// UpstreamError is a search service that answered with something other than
// results, or did not answer. Its message is safe to show and to log: it never
// holds the query.
type UpstreamError struct {
	Provider string
	Status   int // HTTP status from the service, 0 when it was not reached
	Msg      string
}

func (e *UpstreamError) Error() string { return e.Msg }

// Settings are the three config.toml keys, as the server holds them.
type Settings struct {
	Provider      string `json:"provider"`
	WikipediaLang string `json:"wikipedia_lang"`
	SearXNGURL    string `json:"searxng_url"`
}

// Result is one search result. Title, URL, Content and Source are the names
// the page has read since 1.6.
type Result struct {
	Title string `json:"title"`
	URL   string `json:"url"`
	// Content is the result's text: one line for a snippet, paragraphs and
	// "== Section ==" headings on lines of their own for an article.
	Content string `json:"content"`
	Source  string `json:"source"`
	// Extent says how much of a Wikipedia article Content is, when the
	// caller said how much it can take (Options.Chars): ExtentWhole,
	// ExtentPart (cut at a paragraph to fit; Total says how long the article
	// is) or ExtentOpening (its opening paragraphs, the article not fetched as
	// there was no room for more). Empty for a search engine's snippet.
	Extent string `json:"extent,omitempty"`
	// Total is the whole article's length in characters, when it was fetched.
	Total int `json:"total,omitempty"`
}

// Extents.
const (
	ExtentWhole   = "whole"
	ExtentPart    = "part"
	ExtentOpening = "opening"
)

// Options shape one search.
type Options struct {
	// Max is how many results, 1 to MaxResults; 0 means DefaultResults.
	Max int
	// Chars is how many characters of search text the caller can use, for
	// all the results together, counting their titles and addresses. 0 asks
	// for 1.8.1's answer: each result's opening on one line, up to
	// SnippetRunes. More asks for whole articles as far as Chars allows; it is
	// held to MaxChars.
	Chars int
}

// Response is one search's answer. Query is what was finally searched for,
// which for Wikipedia is the message's key words; Note, when set, says why
// there are no results.
type Response struct {
	Provider string   `json:"provider"`
	Label    string   `json:"label"`
	Query    string   `json:"query"`
	Results  []Result `json:"results"`
	Note     string   `json:"note,omitempty"`
}

// Status is what CONFIG and the page are told about the current settings. It
// is worked out from the settings alone: asking it never reaches the network.
type Status struct {
	Provider      string `json:"provider"`
	Label         string `json:"label"`
	Ready         bool   `json:"ready"`
	Detail        string `json:"detail"`
	WikipediaLang string `json:"wikipedia_lang"`
	SearXNGURL    string `json:"searxng_url"`
}

// Label is a provider's name as people read it.
func Label(provider string) string {
	switch provider {
	case ProviderWikipedia:
		return "Wikipedia"
	case ProviderSearXNG:
		return "SearXNG"
	default:
		return "Off"
	}
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

// A Wikipedia language is the first label of its host name (en, de, simple,
// zh-yue, be-tarask), so it is held to what a host label can be. It goes into
// a host name, so nothing else may get through.
var langRe = regexp.MustCompile(`^[a-z]{2,12}(-[a-z]{2,12}){0,2}$`)

// ValidProvider reports whether p is a provider name.
func ValidProvider(p string) bool {
	return p == ProviderWikipedia || p == ProviderSearXNG || p == ProviderOff
}

// NormalizeProvider trims and lower-cases p; empty means the default.
func NormalizeProvider(p string) (string, error) {
	p = strings.ToLower(strings.TrimSpace(p))
	if p == "" {
		return DefaultProvider, nil
	}
	if !ValidProvider(p) {
		return "", fmt.Errorf(`search_provider must be "wikipedia", "searxng" or "off", not %q`, p)
	}
	return p, nil
}

// NormalizeLang trims and lower-cases lang; empty means English.
func NormalizeLang(lang string) (string, error) {
	lang = strings.ToLower(strings.TrimSpace(lang))
	if lang == "" {
		return DefaultWikipediaLang, nil
	}
	if !langRe.MatchString(lang) {
		return "", fmt.Errorf("search_wikipedia_lang must be a Wikipedia language code such as en, de, fr or simple, not %q", lang)
	}
	return lang, nil
}

// NormalizeSearXNGURL checks a SearXNG address and returns it as
// scheme://host[:port][/path], without a trailing slash. Empty stays empty.
//
// The address may be on this PC or the LAN -- that is the point of running
// your own -- so it is not held to public hosts. It is held to a plain base
// address: no credentials (they would sit in config.toml and in every log of
// a failed request), no query and no fragment. Someone who pastes the search
// page's own address (.../search) gets the base they meant.
func NormalizeSearXNGURL(raw string) (string, error) {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return "", nil
	}
	if len(raw) > maxSearXNGURL {
		return "", fmt.Errorf("search_searxng_url is longer than %d characters", maxSearXNGURL)
	}
	for _, r := range raw {
		if r < 0x20 || r == 0x7f || unicode.IsSpace(r) {
			return "", errors.New("search_searxng_url cannot contain spaces or control characters")
		}
	}
	u, err := url.Parse(raw)
	if err != nil {
		return "", fmt.Errorf("search_searxng_url is not an address: %v", err)
	}
	scheme := strings.ToLower(u.Scheme)
	if scheme != "http" && scheme != "https" {
		return "", fmt.Errorf(`search_searxng_url must start with http:// or https://, like "http://127.0.0.1:8888"`)
	}
	if u.Host == "" || u.Hostname() == "" {
		return "", errors.New("search_searxng_url has no host name")
	}
	if u.User != nil {
		return "", errors.New("search_searxng_url cannot hold a user name or password")
	}
	if u.RawQuery != "" || u.Fragment != "" || u.Opaque != "" {
		return "", errors.New("search_searxng_url must be the base address alone, without ? or #")
	}
	path := strings.TrimRight(u.EscapedPath(), "/")
	if strings.HasSuffix(path, "/search") {
		path = strings.TrimRight(strings.TrimSuffix(path, "/search"), "/")
	}
	return scheme + "://" + strings.ToLower(u.Host) + path, nil
}

// Normalize checks all three settings together.
func Normalize(s Settings) (Settings, error) {
	var err error
	if s.Provider, err = NormalizeProvider(s.Provider); err != nil {
		return s, err
	}
	if s.WikipediaLang, err = NormalizeLang(s.WikipediaLang); err != nil {
		return s, err
	}
	if s.SearXNGURL, err = NormalizeSearXNGURL(s.SearXNGURL); err != nil {
		return s, err
	}
	return s, nil
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

// Service makes the searches. Settings can change while it runs: CONFIG saves
// them, and the next search uses them, with no restart.
type Service struct {
	mu       sync.RWMutex
	settings Settings

	ua     string
	client *http.Client

	// wikiEndpoint, now and paces are replaced by tests.
	wikiEndpoint func(lang string) string
	now          func() time.Time
	paces        map[string]pace

	limMu  sync.Mutex
	limits map[string]*limiter
}

// New builds a Service. userAgent should name GobboNet and where to find it,
// as Wikimedia's User-Agent policy asks.
func New(s Settings, userAgent string) (*Service, error) {
	norm, err := Normalize(s)
	if err != nil {
		return nil, err
	}
	svc := &Service{
		settings:     norm,
		ua:           userAgent,
		client:       newClient(),
		wikiEndpoint: func(lang string) string { return "https://" + lang + ".wikipedia.org/w/api.php" },
		now:          time.Now,
		paces:        map[string]pace{},
		limits:       map[string]*limiter{},
	}
	for k, v := range defaultPaces {
		svc.paces[k] = v
	}
	return svc, nil
}

func newClient() *http.Client {
	return &http.Client{
		// No overall Timeout here: every search carries a context deadline,
		// which also bounds the body read.
		Transport: &http.Transport{
			Proxy:                 http.ProxyFromEnvironment,
			DialContext:           (&net.Dialer{Timeout: 5 * time.Second, KeepAlive: 30 * time.Second}).DialContext,
			TLSHandshakeTimeout:   5 * time.Second,
			ResponseHeaderTimeout: 8 * time.Second,
			MaxIdleConns:          4,
			IdleConnTimeout:       30 * time.Second,
			ForceAttemptHTTP2:     true,
		},
		// No cookie jar: nothing a search service sets is ever sent back.
		CheckRedirect: checkRedirect,
	}
}

// checkRedirect follows a redirect only to the same host, and never from
// https down to http. A search service has no reason to send the query
// anywhere else, and following it there would hand the query to a third party.
func checkRedirect(req *http.Request, via []*http.Request) error {
	if len(via) >= 3 {
		return errors.New("too many redirects")
	}
	first := via[0].URL
	if !strings.EqualFold(req.URL.Hostname(), first.Hostname()) {
		return errors.New("refused a redirect to another host")
	}
	if first.Scheme == "https" && req.URL.Scheme != "https" {
		return errors.New("refused a redirect from https to http")
	}
	return nil
}

// Settings returns the settings in force.
func (s *Service) Settings() Settings {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return s.settings
}

// Update replaces the settings after checking them.
func (s *Service) Update(in Settings) (Settings, error) {
	norm, err := Normalize(in)
	if err != nil {
		return s.Settings(), err
	}
	s.mu.Lock()
	s.settings = norm
	s.mu.Unlock()
	return norm, nil
}

// Status describes the settings in force.
func (s *Service) Status() Status { return StatusOf(s.Settings()) }

// StatusOf describes a set of settings without using them.
func StatusOf(set Settings) Status {
	st := Status{
		Provider:      set.Provider,
		Label:         Label(set.Provider),
		WikipediaLang: set.WikipediaLang,
		SearXNGURL:    set.SearXNGURL,
	}
	switch set.Provider {
	case ProviderWikipedia:
		st.Ready = true
		st.Detail = "Looks things up on " + set.WikipediaLang + ".wikipedia.org. No account or key; the search text goes from this PC to Wikipedia and nowhere else."
	case ProviderSearXNG:
		if set.SearXNGURL == "" {
			st.Detail = ErrNotConfigured.Error() + "."
		} else {
			st.Ready = true
			st.Detail = "Searches the web through your own SearXNG at " + set.SearXNGURL + "."
		}
	default:
		st.Detail = "Off: nothing is searched, whatever the 🔍 button says."
	}
	return st
}

// Search runs one search with the settings in force.
func (s *Service) Search(ctx context.Context, query string, opt Options) (Response, error) {
	return s.SearchWith(ctx, s.Settings(), query, opt)
}

// SearchWith runs one search with the given settings, which have already been
// through Normalize. CONFIG's TEST uses it to try settings before saving them.
func (s *Service) SearchWith(ctx context.Context, set Settings, query string, opt Options) (Response, error) {
	resp := Response{Provider: set.Provider, Label: Label(set.Provider), Results: []Result{}}
	q := CleanQuery(query, MaxQueryRunes)
	if q == "" {
		return resp, ErrEmptyQuery
	}
	if opt.Max <= 0 {
		opt.Max = DefaultResults
	}
	if opt.Max > MaxResults {
		opt.Max = MaxResults
	}
	if opt.Chars < 0 {
		opt.Chars = 0
	}
	if opt.Chars > MaxChars {
		opt.Chars = MaxChars
	}

	var (
		results []Result
		err     error
	)
	switch set.Provider {
	case ProviderWikipedia:
		results, resp.Query, err = s.wikipedia(ctx, set.WikipediaLang, q, opt)
	case ProviderSearXNG:
		if set.SearXNGURL == "" {
			return resp, ErrNotConfigured
		}
		resp.Query = q
		results, resp.Note, err = s.searxng(ctx, set.SearXNGURL, q, opt)
	default:
		return resp, ErrOff
	}
	if err != nil {
		return resp, err
	}
	if results != nil {
		resp.Results = results
	}
	return resp, nil
}

// ---------------------------------------------------------------------------
// Rate limiting
// ---------------------------------------------------------------------------

type limiter struct {
	turn   chan struct{} // capacity 1: one request at a time
	last   time.Time
	recent []time.Time
}

func (s *Service) limiterFor(provider string) *limiter {
	s.limMu.Lock()
	defer s.limMu.Unlock()
	l := s.limits[provider]
	if l == nil {
		l = &limiter{turn: make(chan struct{}, 1)}
		s.limits[provider] = l
	}
	return l
}

// acquire waits for this provider's turn. The returned func ends it.
func (s *Service) acquire(ctx context.Context, provider string) (func(), error) {
	l := s.limiterFor(provider)
	select {
	case l.turn <- struct{}{}:
	case <-ctx.Done():
		return nil, ctx.Err()
	}
	release := func() { <-l.turn }

	now := s.now()
	keep := l.recent[:0]
	for _, t := range l.recent {
		if now.Sub(t) < time.Minute {
			keep = append(keep, t)
		}
	}
	l.recent = keep
	p := s.paces[provider]
	if p.perMinute > 0 && len(l.recent) >= p.perMinute {
		release()
		return nil, ErrBusy
	}
	if wait := p.gap - now.Sub(l.last); !l.last.IsZero() && wait > 0 {
		t := time.NewTimer(wait)
		select {
		case <-t.C:
		case <-ctx.Done():
			t.Stop()
			release()
			return nil, ctx.Err()
		}
		now = s.now()
	}
	l.last = now
	l.recent = append(l.recent, now)
	return release, nil
}

// ---------------------------------------------------------------------------
// HTTP
// ---------------------------------------------------------------------------

// getJSON fetches endpoint?params for provider and decodes the answer into
// into. It returns the HTTP status, and an error whose text never holds the
// query.
func (s *Service) getJSON(ctx context.Context, provider, endpoint string, params url.Values, into any) (int, error) {
	release, err := s.acquire(ctx, provider)
	if err != nil {
		return 0, err
	}
	defer release()

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, endpoint+"?"+params.Encode(), nil)
	if err != nil {
		return 0, &UpstreamError{Provider: provider, Msg: Label(provider) + ": the request could not be built"}
	}
	req.Header.Set("User-Agent", s.ua)
	req.Header.Set("Accept", "application/json")

	resp, err := s.client.Do(req)
	if err != nil {
		return 0, &UpstreamError{Provider: provider, Msg: Label(provider) + " could not be reached: " + reason(err)}
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(io.LimitReader(resp.Body, maxBody+1))
	if err != nil {
		return resp.StatusCode, &UpstreamError{Provider: provider, Status: resp.StatusCode,
			Msg: Label(provider) + "'s answer was cut off: " + reason(err)}
	}
	if len(body) > maxBody {
		return resp.StatusCode, &UpstreamError{Provider: provider, Status: resp.StatusCode,
			Msg: Label(provider) + " sent an answer too large to be search results"}
	}
	if resp.StatusCode != http.StatusOK {
		return resp.StatusCode, &UpstreamError{Provider: provider, Status: resp.StatusCode,
			Msg: fmt.Sprintf("%s answered HTTP %d", Label(provider), resp.StatusCode)}
	}
	if err := json.Unmarshal(body, into); err != nil {
		return resp.StatusCode, &UpstreamError{Provider: provider, Status: resp.StatusCode,
			Msg: Label(provider) + " did not answer with search results (not JSON)"}
	}
	return resp.StatusCode, nil
}

// reason is why a request failed, without the request URL. url.Error's own
// text starts with the whole URL -- the search text included -- so only the
// error inside it is kept.
func reason(err error) string {
	var ue *url.Error
	if errors.As(err, &ue) {
		err = ue.Err
	}
	if errors.Is(err, context.DeadlineExceeded) {
		return "it did not answer in time"
	}
	if errors.Is(err, context.Canceled) {
		return "the search was cancelled"
	}
	msg := err.Error()
	if len(msg) > 200 {
		msg = msg[:200]
	}
	return msg
}

// ---------------------------------------------------------------------------
// Text
// ---------------------------------------------------------------------------

var tagRe = regexp.MustCompile(`<[^>]*>`)

// CleanText turns a title or snippet from the web into one plain line: tags
// removed, entities decoded, whitespace collapsed, control and invisible
// formatting characters (bidi overrides, zero-width marks) dropped, and cut
// at a word to max runes.
func CleanText(s string, max int) string {
	s = tagRe.ReplaceAllString(s, " ")
	s = html.UnescapeString(s)
	return truncate(oneLine(s), max, true)
}

// CleanQuery is CleanText for what the user typed: the same one-line,
// no-control-characters rule, but nothing is taken as markup -- "what does
// <div> do" is a question, not a tag -- and no ellipsis is added.
func CleanQuery(s string, max int) string {
	return truncate(oneLine(s), max, false)
}

func oneLine(s string) string {
	var b strings.Builder
	b.Grow(len(s))
	space := false
	for _, r := range s {
		if r == utf8.RuneError || unicode.IsSpace(r) || unicode.IsControl(r) || unicode.Is(unicode.Cf, r) {
			if unicode.IsSpace(r) || unicode.IsControl(r) {
				space = true
			}
			continue
		}
		if space && b.Len() > 0 {
			b.WriteByte(' ')
		}
		space = false
		b.WriteRune(r)
	}
	return b.String()
}

// truncate cuts s to at most max runes, at a space when one is near the end.
func truncate(s string, max int, ellipsis bool) string {
	if max <= 0 || utf8.RuneCountInString(s) <= max {
		return s
	}
	limit := max
	if ellipsis {
		limit = max - 1
	}
	runes := []rune(s)[:limit]
	cut := len(runes)
	for i := len(runes) - 1; i >= 0 && i >= len(runes)-40; i-- {
		if runes[i] == ' ' {
			cut = i
			break
		}
	}
	out := strings.TrimRight(string(runes[:cut]), " ")
	if ellipsis {
		out += "…"
	}
	return out
}

// CleanArticle is CleanText for a whole article, which keeps its shape: each
// line is cleaned as CleanText cleans one (control and invisible formatting
// characters dropped, spaces collapsed), paragraphs are kept apart by one
// blank line, and a section heading ("== History ==") whose section came out
// empty -- References, External links, usually -- is dropped. Nothing is
// taken as markup: a Wikipedia extract is plain text already, and "a < b"
// in it is maths, not a tag.
func CleanArticle(s string) string {
	s = strings.ReplaceAll(s, "\r\n", "\n")
	s = strings.ReplaceAll(s, "\r", "\n")
	raw := strings.Split(s, "\n")
	lines := make([]string, 0, len(raw))
	for _, l := range raw {
		lines = append(lines, oneLine(l))
	}
	lines = dropEmptySections(lines)
	var b strings.Builder
	blank := false
	for _, l := range lines {
		if l == "" {
			blank = b.Len() > 0
			continue
		}
		if b.Len() > 0 {
			b.WriteByte('\n')
			if blank {
				b.WriteByte('\n')
			}
		}
		blank = false
		b.WriteString(l)
	}
	return b.String()
}

// HeadingLevel is 2 to 6 for a section heading line ("== History ==", as
// Wikipedia's extracts write them), else 0.
func HeadingLevel(line string) int {
	n := 0
	for n < len(line) && line[n] == '=' {
		n++
	}
	if n < 2 || n > 6 || len(line) < 2*n+1 || !strings.HasSuffix(line, strings.Repeat("=", n)) {
		return 0
	}
	if inner := strings.TrimSpace(line[n : len(line)-n]); inner == "" || strings.HasPrefix(inner, "=") || strings.HasSuffix(inner, "=") {
		return 0
	}
	return n
}

// dropEmptySections removes each heading with no text under it before the
// next heading of its level or above.
func dropEmptySections(lines []string) []string {
	out := make([]string, 0, len(lines))
	for i, l := range lines {
		if lv := HeadingLevel(l); lv > 0 {
			empty := true
			for j := i + 1; j < len(lines); j++ {
				if hj := HeadingLevel(lines[j]); hj > 0 && hj <= lv {
					break
				} else if hj == 0 && lines[j] != "" {
					empty = false
					break
				}
			}
			if empty {
				continue
			}
		}
		out = append(out, l)
	}
	return out
}

// cutText returns s cut to at most max characters, and whether it was cut.
// It cuts at the last paragraph break before max, or failing that a line
// break, a sentence's end or a space, so as not to leave half a word; and
// never right after a heading, whose section would then be missing.
func cutText(s string, max int) (string, bool) {
	runes := []rune(s)
	if len(runes) <= max {
		return s, false
	}
	if max <= 0 {
		return "", true
	}
	head := string(runes[:max])
	cut := -1
	for _, sep := range []string{"\n\n", "\n", ". ", " "} {
		if i := strings.LastIndex(head, sep); i >= len(head)/2 {
			cut = i
			if sep == ". " {
				cut++ // keep the full stop
			}
			break
		}
	}
	if cut < 0 {
		cut = len(head)
	}
	out := strings.TrimRight(head[:cut], " \n")
	for out != "" {
		i := strings.LastIndexByte(out, '\n')
		if HeadingLevel(out[i+1:]) == 0 {
			break
		}
		if i < 0 {
			out = ""
			break
		}
		out = strings.TrimRight(out[:i], " \n")
	}
	return out, true
}

// RuneLen is a text's length in characters, the unit every limit here uses.
func RuneLen(s string) int { return utf8.RuneCountInString(s) }

// CleanURL returns a result's address if it is a plain http or https URL.
func CleanURL(raw string) (string, bool) {
	raw = strings.TrimSpace(raw)
	if raw == "" || len(raw) > maxURLBytes {
		return "", false
	}
	for _, r := range raw {
		if r < 0x20 || r == 0x7f || unicode.IsSpace(r) {
			return "", false
		}
	}
	u, err := url.Parse(raw)
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" || u.User != nil {
		return "", false
	}
	return u.String(), true
}
