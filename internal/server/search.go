package server

// Web search (1.8.2): the 🔍 button's lookups, made here by internal/search.
//
// Up to 1.8.1, /search/* was a reverse proxy to search_url (ollama.com's API)
// that passed on whatever Authorization header the page sent: any path, to a
// third party, with the user's key. It is replaced by a handful of fixed
// routes that forward nothing:
//
//	GET  /search/status     what search will do: provider, ready, why not
//	POST /search/query      {query, max_results, max_chars} -> {provider, label, query, results}
//	GET  /search/settings   the three config.toml keys, and whether this
//	                        device may change them
//	POST /search/settings   change them: from this PC only
//	POST /search/test       one search for "goblin", with the saved settings
//	                        or -- from this PC only -- with ones not yet saved
//	GET  /search/health     1.8.1's probe, still answered for a page that
//	                        was open across the update; the same for /search
//	POST /search/web_search 1.8.1's search, answered as /search/query, so
//	                        that page keeps searching. Its key is ignored.
//
// Anything else under /search is 404.
//
// WHO MAY DO WHAT. Searching and reading the status are for every signed-in
// device, as the 🔍 button is. Changing where searches go, or trying a
// SearXNG address, makes this server connect somewhere new, so it is this
// PC's alone, as MCP servers and model folders are (fromThisPC). Every route
// refuses a page on another site (sameOriginStrict): all responses are
// CORS "*", and an install without a password must not become a search
// relay for whatever website its user happens to have open.
//
// NOTHING ABOUT A SEARCH IS LOGGED but which service failed and how.

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/config"
	"github.com/ElodineOfficial/GobboNet/internal/httpx"
	"github.com/ElodineOfficial/GobboNet/internal/search"
	"github.com/ElodineOfficial/GobboNet/internal/version"
)

const (
	// A 1.8.1 page sends the whole message as the query; it is cut to
	// search.MaxQueryRunes, but has to be read first.
	maxSearchBody = 64 << 10

	// The word CONFIG's TEST looks up: harmless, and on every Wikipedia. Its
	// room is enough for the first article whole, usually, to show that
	// whole articles come back.
	searchTestQuery = "goblin"
	searchTestChars = 24000

	searchNotOurPage = "Search from GobboNet's own page."
	searchNotThisPC  = "Where web search looks things up can only be changed on the PC GobboNet runs on."
)

// searchUserAgent names GobboNet, as Wikimedia asks of every tool, and the
// release, not the build, so that it says nothing about one install that it
// does not say about all of them.
func searchUserAgent() string {
	release := version.Version
	if i := strings.IndexByte(release, '-'); i > 0 {
		release = release[:i]
	}
	return "GobboNet/" + release + " (https://github.com/ElodineOfficial/GobboNet)"
}

func newSearchService(cfg config.Config) (*search.Service, error) {
	return search.New(searchSettingsOf(cfg), searchUserAgent())
}

func searchSettingsOf(cfg config.Config) search.Settings {
	return search.Settings{
		Provider:      cfg.SearchProvider,
		WikipediaLang: cfg.SearchWikipediaLang,
		SearXNGURL:    cfg.SearchSearXNGURL,
	}
}

func (s *Server) handleSearch(w http.ResponseWriter, r *http.Request, path string) {
	switch path {
	case "/search", "/search/", "/search/health":
		s.searchHealth(w, r)
	case "/search/status":
		s.searchStatus(w, r)
	case "/search/query", "/search/web_search":
		s.searchQuery(w, r)
	case "/search/settings":
		s.searchSettings(w, r)
	case "/search/test":
		s.searchTest(w, r)
	default:
		httpx.Error(w, r, http.StatusNotFound, "not found")
	}
}

// searchHealth is 1.8.1's probe: a page from before the update asks it before
// every search and gives up on anything but 200. It reports configuration,
// not reachability, as it always has.
func (s *Server) searchHealth(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "GET only")
		return
	}
	st := s.search.Status()
	if !st.Ready {
		httpx.Error(w, r, http.StatusBadGateway, st.Detail)
		return
	}
	httpx.WriteJSON(w, r, http.StatusOK, map[string]any{"status": "ok", "provider": st.Provider})
}

type searchStatusView struct {
	search.Status
	// Editable: this device may change the settings (it is this PC).
	Editable bool `json:"editable"`
	// EnvOverride names environment variables that will set these again at
	// the next start, whatever is saved.
	EnvOverride []string `json:"env_override,omitempty"`
}

func (s *Server) searchStatusView(r *http.Request) searchStatusView {
	var env []string
	for _, key := range []string{"SEARCH_PROVIDER", "SEARCH_WIKIPEDIA_LANG", "SEARCH_SEARXNG_URL"} {
		for _, prefix := range []string{"GOBBONET_", "GEMMA_"} {
			if os.Getenv(prefix+key) != "" {
				env = append(env, prefix+key)
				break
			}
		}
	}
	return searchStatusView{Status: s.search.Status(), Editable: fromThisPC(r), EnvOverride: env}
}

func (s *Server) searchStatus(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "GET only")
		return
	}
	if !sameOriginStrict(r, false) {
		httpx.Error(w, r, http.StatusForbidden, searchNotOurPage)
		return
	}
	httpx.WriteJSON(w, r, http.StatusOK, s.searchStatusView(r))
}

func (s *Server) searchQuery(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "POST only")
		return
	}
	if !sameOriginStrict(r, false) {
		httpx.Error(w, r, http.StatusForbidden, searchNotOurPage)
		return
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxSearchBody))
	if err != nil {
		httpx.Error(w, r, http.StatusRequestEntityTooLarge, "That is too long to search for.")
		return
	}
	// max_chars (1.8.2) is how much text the page's model can take; without
	// it, as from a 1.8.1 page, each result is its opening on one line.
	var in struct {
		Query      string `json:"query"`
		MaxResults int    `json:"max_results"`
		MaxChars   int    `json:"max_chars"`
	}
	if json.Unmarshal(raw, &in) != nil {
		httpx.Error(w, r, http.StatusBadRequest, "Send {\"query\": \"...\"}.")
		return
	}
	resp, err := s.search.Search(r.Context(), in.Query, search.Options{Max: in.MaxResults, Chars: in.MaxChars})
	if err != nil {
		s.searchFailed(w, r, resp.Provider, err)
		return
	}
	httpx.WriteJSON(w, r, http.StatusOK, resp)
}

// searchFailed answers a search that did not happen, and logs which service
// failed and how -- never what was searched for.
func (s *Server) searchFailed(w http.ResponseWriter, r *http.Request, provider string, err error) {
	status := http.StatusBadGateway
	var ue *search.UpstreamError
	switch {
	case errors.Is(err, search.ErrOff), errors.Is(err, search.ErrNotConfigured):
		status = http.StatusConflict
	case errors.Is(err, search.ErrEmptyQuery):
		status = http.StatusBadRequest
	case errors.Is(err, search.ErrBusy):
		status = http.StatusTooManyRequests
	case errors.Is(err, context.DeadlineExceeded):
		status = http.StatusGatewayTimeout
		err = errors.New(search.Label(provider) + " did not answer in time")
	case errors.Is(err, context.Canceled):
		// The page went away; there is nobody to answer.
		return
	case errors.As(err, &ue):
		log.Printf("[search] %s: %s", ue.Provider, ue.Error())
	default:
		// Not expected. Its text is not logged, in case it holds the search.
		log.Printf("[search] %s: the search failed (%T)", provider, err)
		err = errors.New(search.Label(provider) + ": the search failed")
	}
	httpx.WriteJSON(w, r, status, map[string]any{"error": err.Error(), "provider": provider})
}

// GET /search/settings, POST /search/settings {provider, wikipedia_lang, searxng_url}
func (s *Server) searchSettings(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet, http.MethodHead:
		if !sameOriginStrict(r, false) {
			httpx.Error(w, r, http.StatusForbidden, searchNotOurPage)
			return
		}
		httpx.WriteJSON(w, r, http.StatusOK, s.searchStatusView(r))
		return
	case http.MethodPost:
	default:
		httpx.Error(w, r, http.StatusMethodNotAllowed, "GET or POST only")
		return
	}
	if !sameOriginStrict(r, true) {
		httpx.Error(w, r, http.StatusForbidden, "Change web search from GobboNet's own CONFIG panel.")
		return
	}
	if !fromThisPC(r) {
		httpx.Error(w, r, http.StatusForbidden, searchNotThisPC)
		return
	}
	set, ok := readSearchSettings(w, r)
	if !ok {
		return
	}
	if s.cfg.Path == "" {
		httpx.Error(w, r, http.StatusConflict, "This server was started without a config file, so there is nowhere to save web search settings.")
		return
	}
	// Saved first and used second, so the PC never searches somewhere the
	// file would not send it after a restart.
	err := config.SetAll(s.cfg.Path, [][2]string{
		{"search_provider", set.Provider},
		{"search_wikipedia_lang", set.WikipediaLang},
		{"search_searxng_url", set.SearXNGURL},
	})
	if err != nil {
		log.Printf("[search] could not save the web search settings to %s: %v", s.cfg.Path, err)
		httpx.Error(w, r, http.StatusInternalServerError, "config.toml could not be written, so web search was not changed.")
		return
	}
	if _, err := s.search.Update(set); err != nil {
		httpx.Error(w, r, http.StatusBadRequest, err.Error())
		return
	}
	log.Printf("[search] web search now uses %s", search.Label(set.Provider))
	httpx.WriteJSON(w, r, http.StatusOK, s.searchStatusView(r))
}

// readSearchSettings reads and checks {provider, wikipedia_lang, searxng_url}.
func readSearchSettings(w http.ResponseWriter, r *http.Request) (search.Settings, bool) {
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 4<<10))
	if err != nil {
		httpx.Error(w, r, http.StatusRequestEntityTooLarge, "too large")
		return search.Settings{}, false
	}
	var in search.Settings
	if json.Unmarshal(raw, &in) != nil {
		httpx.Error(w, r, http.StatusBadRequest, "Send {\"provider\", \"wikipedia_lang\", \"searxng_url\"}.")
		return search.Settings{}, false
	}
	set, err := search.Normalize(in)
	if err != nil {
		httpx.Error(w, r, http.StatusBadRequest, err.Error())
		return search.Settings{}, false
	}
	return set, true
}

type searchTestView struct {
	OK       bool            `json:"ok"`
	Provider string          `json:"provider"`
	Label    string          `json:"label"`
	Query    string          `json:"query"`
	Count    int             `json:"count"`
	Results  []search.Result `json:"results"`
	Note     string          `json:"note,omitempty"`
	Error    string          `json:"error,omitempty"`
	Millis   int64           `json:"ms"`
}

// POST /search/test [{provider, wikipedia_lang, searxng_url}]
//
// One search for "goblin". With no body it uses the saved settings, which any
// signed-in device may do: it is one search like any other. With settings it
// tries them before they are saved, which can make this server connect to an
// address nobody has saved yet, so it is this PC's alone.
func (s *Server) searchTest(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "POST only")
		return
	}
	if !sameOriginStrict(r, true) {
		httpx.Error(w, r, http.StatusForbidden, searchNotOurPage)
		return
	}
	set := s.search.Settings()
	if r.ContentLength != 0 {
		raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 4<<10))
		if err != nil {
			httpx.Error(w, r, http.StatusRequestEntityTooLarge, "too large")
			return
		}
		if len(strings.TrimSpace(string(raw))) > 0 {
			var in search.Settings
			if json.Unmarshal(raw, &in) != nil {
				httpx.Error(w, r, http.StatusBadRequest, "Send {\"provider\", \"wikipedia_lang\", \"searxng_url\"}, or nothing.")
				return
			}
			tried, err := search.Normalize(in)
			if err != nil {
				httpx.Error(w, r, http.StatusBadRequest, err.Error())
				return
			}
			if tried != set && !fromThisPC(r) {
				httpx.Error(w, r, http.StatusForbidden, "Settings that are not saved can only be tried on the PC GobboNet runs on.")
				return
			}
			set = tried
		}
	}
	start := time.Now()
	resp, err := s.search.SearchWith(r.Context(), set, searchTestQuery, search.Options{Max: 3, Chars: searchTestChars})
	view := searchTestView{
		Provider: set.Provider, Label: search.Label(set.Provider), Query: resp.Query,
		Count: len(resp.Results), Results: resp.Results, Note: resp.Note,
		Millis: time.Since(start).Milliseconds(),
	}
	if view.Results == nil {
		view.Results = []search.Result{}
	}
	if err != nil {
		if errors.Is(err, context.Canceled) {
			return
		}
		if errors.Is(err, context.DeadlineExceeded) {
			err = errors.New(search.Label(set.Provider) + " did not answer in time")
		}
		var ue *search.UpstreamError
		if errors.As(err, &ue) {
			log.Printf("[search] test of %s: %s", ue.Provider, ue.Error())
		}
		view.Error = err.Error()
	} else {
		view.OK = true
	}
	httpx.WriteJSON(w, r, http.StatusOK, view)
}
