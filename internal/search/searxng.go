package search

// SearXNG: the user's own metasearch engine, for the whole web.
// https://docs.searxng.org/dev/search_api.html
//
// GobboNet asks it GET {address}/search?q=...&format=json and reads results[].
// Two things a fresh SearXNG does not allow have to be switched on in its
// settings.yml, and its answers to them are turned into what to change:
//
//   - JSON output. Without "json" under search.formats, SearXNG answers 403.
//   - Its limiter, meant for instances open to the public, turns away
//     programs that do not look like browsers, with 429. On your own
//     instance it can be switched off (server.limiter: false).
//
// docs/SEARXNG.md has a settings.yml with both, bound to this PC.

import (
	"context"
	"encoding/json"
	"errors"
	"net/url"
	"strconv"
	"strings"
)

type searxAnswer struct {
	Results []struct {
		URL     string `json:"url"`
		Title   string `json:"title"`
		Content string `json:"content"`
	} `json:"results"`
	// Pairs of [engine, reason]: the engines that failed this time.
	Unresponsive []json.RawMessage `json:"unresponsive_engines"`
}

// searxNote is put in Response.Note when SearXNG answered but its engines
// did not, so CONFIG's TEST can say why there were no results.
func searxNote(raw []json.RawMessage) string {
	var names []string
	for _, r := range raw {
		var pair []string
		if json.Unmarshal(r, &pair) != nil || len(pair) == 0 {
			continue
		}
		name := CleanText(pair[0], 40)
		if len(pair) > 1 {
			if why := CleanText(pair[1], 60); why != "" {
				name += " (" + why + ")"
			}
		}
		if name != "" {
			names = append(names, name)
		}
		if len(names) == 6 {
			break
		}
	}
	if len(names) == 0 {
		return ""
	}
	return "These engines did not answer SearXNG: " + strings.Join(names, ", ") + "."
}

// searxng searches the user's SearXNG. Its results are the search engines'
// snippets, each a line or two: SearXNG does not fetch the pages, and nor
// does GobboNet, so with Options.Chars they are only held within it.
func (s *Service) searxng(ctx context.Context, base, q string, opt Options) ([]Result, string, error) {
	ctx, cancel := context.WithTimeout(ctx, requestTimeout)
	defer cancel()
	max := opt.Max
	params := url.Values{}
	params.Set("q", q)
	params.Set("format", "json")
	params.Set("pageno", "1")

	var ans searxAnswer
	_, err := s.getJSON(ctx, ProviderSearXNG, base+"/search", params, &ans)
	if err != nil {
		var ue *UpstreamError
		if errors.As(err, &ue) {
			switch {
			case ue.Status == 403:
				ue.Msg = "SearXNG refused to answer in JSON (HTTP 403). In its settings.yml, list json under search: formats: (beside html), then restart SearXNG. docs/SEARXNG.md shows the lines."
			case ue.Status == 429:
				ue.Msg = "SearXNG's limiter turned GobboNet away (HTTP 429). On your own SearXNG, set limiter: false under server: in its settings.yml, then restart it."
			case ue.Status == 404:
				ue.Msg = "Nothing answered at " + base + "/search (HTTP 404). Check the SearXNG address: it is the one you open SearXNG at, such as http://127.0.0.1:8888."
			case ue.Status >= 500:
				ue.Msg = "SearXNG had a problem (HTTP " + strconv.Itoa(ue.Status) + "); its own log says what."
			case ue.Status == 0:
				ue.Msg += ". Is SearXNG running at " + base + "?"
			}
		}
		return nil, "", err
	}

	out := make([]Result, 0, max)
	seen := map[string]bool{}
	left := opt.Chars
	for _, r := range ans.Results {
		if len(out) >= max {
			break
		}
		link, ok := CleanURL(r.URL)
		if !ok || seen[link] {
			continue
		}
		seen[link] = true
		title := CleanText(r.Title, MaxTitleRunes)
		if title == "" {
			if u, err := url.Parse(link); err == nil {
				title = u.Hostname()
			}
		}
		content := CleanText(r.Content, SnippetRunes)
		if opt.Chars > 0 {
			left -= resultOverhead(title, link)
			if left < 0 {
				break
			}
			content, _ = cutText(content, left)
			left -= RuneLen(content)
		}
		out = append(out, Result{
			Title:   title,
			URL:     link,
			Content: content,
			Source:  Label(ProviderSearXNG),
		})
	}
	note := ""
	if len(out) == 0 {
		note = searxNote(ans.Unresponsive)
	}
	return out, note, nil
}
