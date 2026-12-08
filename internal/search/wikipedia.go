package search

// Wikipedia: the MediaWiki Action API of one language edition, run by the
// Wikimedia Foundation. https://www.mediawiki.org/wiki/API:Search
//
// FINDING THE PAGES is one request, usually: generator=search finds them,
// and in the same answer prop=extracts gives each one's opening paragraphs as
// plain text and prop=info its address. A second request is made only when
// the first finds nothing (see below).
//
// WHOLE ARTICLES (1.8.2) are one more request each, as Wikipedia gives a whole
// article's text only one page at a time. They are fetched only as far as the
// caller has room for them; see fill.
//
// WHAT IS SENT is the key words of the message, not the message. The 🔍 switch
// searches whatever was typed, and people type to a chat model in sentences:
// "hey, can you tell me what the James Webb telescope found?". Wikipedia's
// search wants every word to appear in a page, and no article says "hey", so
// the sentence finds nothing. The question words, pronouns and politeness are
// dropped first (English only; other languages go as typed), which finds the
// article and sends Wikimedia less of what was said. If even the key words
// together find nothing, the second request asks for pages with ANY of them,
// best matches first.
//
// SEARCH SYNTAX IS NOT PASSED ON. Wikipedia's search reads quotes, wildcards,
// regular expressions (insource:/.../), keywords such as intitle: and
// operators such as NOT. A chat message is not meant as any of those, and some
// are expensive for Wikimedia to run, so they are turned into plain words.

import (
	"context"
	"encoding/json"
	"errors"
	"net/url"
	"sort"
	"strconv"
	"strings"
	"unicode"
)

// maxKeywords is how many key words a search sends at most.
const maxKeywords = 8

type wikiAnswer struct {
	Error *struct {
		Code string `json:"code"`
	} `json:"error"`
	Query struct {
		Pages []wikiPage `json:"pages"`
	} `json:"query"`
}

type wikiPage struct {
	PageID       int    `json:"pageid"`
	Title        string `json:"title"`
	Index        int    `json:"index"`
	Extract      string `json:"extract"`
	FullURL      string `json:"fullurl"`
	CanonicalURL string `json:"canonicalurl"`
	Missing      bool   `json:"missing"`
	Invalid      bool   `json:"invalid"`
	PageProps    struct {
		// Present (as "") on a disambiguation page, "Mercury may refer to:",
		// which says nothing about anything; such pages go last, and are
		// never fetched whole.
		Disambiguation json.RawMessage `json:"disambiguation"`
	} `json:"pageprops"`
}

// wikiHit is a page the search found, before fill decides how much of it to
// give.
type wikiHit struct {
	id      int
	title   string
	url     string
	opening string // its opening paragraphs, cleaned
	disamb  bool
}

// wikipedia searches one language edition and returns the results and what
// was finally searched for.
func (s *Service) wikipedia(ctx context.Context, lang, query string, opt Options) ([]Result, string, error) {
	endpoint := s.wikiEndpoint(lang)
	plain := PlainWikiQuery(query)
	if plain == "" {
		// Only punctuation and operators: nothing to look up, and nothing sent.
		return nil, "", nil
	}
	kws := Keywords(plain)
	used := plain
	if len(kws) > 0 {
		used = strings.Join(kws, " ")
	}
	sctx, cancel := context.WithTimeout(ctx, requestTimeout)
	defer cancel()
	hits, err := s.wikiSearch(sctx, endpoint, used, opt)
	if err == nil && len(hits) == 0 && len(kws) >= 2 {
		used = strings.Join(kws, " OR ")
		hits, err = s.wikiSearch(sctx, endpoint, used, opt)
	}
	if err != nil {
		return nil, used, err
	}
	if opt.Chars == 0 {
		// 1.8.1's answer: each opening on one line.
		out := make([]Result, 0, len(hits))
		for _, h := range hits {
			out = append(out, Result{Title: h.title, URL: h.url, Source: Label(ProviderWikipedia),
				Content: CleanText(h.opening, SnippetRunes)})
		}
		return out, used, nil
	}
	actx, acancel := context.WithTimeout(ctx, articleTimeout)
	defer acancel()
	return s.fill(actx, endpoint, hits, opt.Chars), used, nil
}

func (s *Service) wikiSearch(ctx context.Context, endpoint, q string, opt Options) ([]wikiHit, error) {
	// A couple more than asked for, so that dropping a disambiguation page
	// or an entry with no address still leaves enough.
	limit := opt.Max + 2
	if limit > 10 {
		limit = 10
	}
	params := url.Values{}
	params.Set("action", "query")
	params.Set("format", "json")
	params.Set("formatversion", "2")
	params.Set("generator", "search")
	params.Set("gsrsearch", q)
	params.Set("gsrnamespace", "0")
	params.Set("gsrlimit", strconv.Itoa(limit))
	// Lets Wikipedia search for its own spelling correction when the words
	// as typed find nothing.
	params.Set("gsrenablerewrites", "1")
	params.Set("prop", "extracts|info|pageprops")
	params.Set("exintro", "1")
	params.Set("explaintext", "1")
	if opt.Chars == 0 {
		// Only the first SnippetRunes are kept, so only those are asked for.
		params.Set("exchars", strconv.Itoa(SnippetRunes))
	}
	params.Set("exlimit", "max")
	params.Set("inprop", "url")
	params.Set("ppprop", "disambiguation")

	var ans wikiAnswer
	status, err := s.getJSON(ctx, ProviderWikipedia, endpoint, params, &ans)
	if err != nil {
		return nil, wikiFailure(err)
	}
	if ans.Error != nil {
		return nil, &UpstreamError{Provider: ProviderWikipedia, Status: status,
			Msg: "Wikipedia refused the search (" + safeCode(ans.Error.Code) + ")."}
	}

	pages := ans.Query.Pages
	sort.SliceStable(pages, func(i, j int) bool {
		di, dj := len(pages[i].PageProps.Disambiguation) > 0, len(pages[j].PageProps.Disambiguation) > 0
		if di != dj {
			return !di
		}
		return pages[i].Index < pages[j].Index
	})
	out := make([]wikiHit, 0, opt.Max)
	for _, p := range pages {
		if len(out) >= opt.Max {
			break
		}
		if p.Missing || p.Invalid {
			continue
		}
		title := CleanText(p.Title, MaxTitleRunes)
		if title == "" {
			continue
		}
		link, ok := CleanURL(p.CanonicalURL)
		if !ok {
			if link, ok = CleanURL(p.FullURL); !ok {
				continue
			}
		}
		out = append(out, wikiHit{id: p.PageID, title: title, url: link,
			opening: CleanArticle(p.Extract), disamb: len(p.PageProps.Disambiguation) > 0})
	}
	return out, nil
}

// wikiFailure says what an HTTP failure from Wikipedia means.
func wikiFailure(err error) error {
	var ue *UpstreamError
	if errors.As(err, &ue) {
		switch {
		case ue.Status == 429:
			ue.Msg = "Wikipedia asked GobboNet to slow down (HTTP 429). Wait a minute and try again."
		case ue.Status == 403:
			ue.Msg = "Wikipedia refused the request (HTTP 403)."
		case ue.Status >= 500:
			ue.Msg = "Wikipedia is having trouble right now (HTTP " + strconv.Itoa(ue.Status) + "). Try again later."
		}
	}
	return err
}

// Room a result takes besides its text: its title, address and the lines
// the page puts around them.
func resultOverhead(title, link string) int { return RuneLen(title) + len(link) + 100 }

// minMore is the least extra text worth fetching a whole article for.
const minMore = 600

// fill decides how much of each page goes back, within chars, and fetches
// whole articles where there is room for more than their openings.
//
// Breadth first: every result gets its opening paragraphs, cut at a
// paragraph to an even share of chars if they do not all fit (a short
// opening leaves its share to the others). Then depth, in search order: the
// best match is fetched whole and given as much of what is left as it needs,
// then the next, until chars runs out. A result that could gain fewer than
// minMore characters is left at its opening; a disambiguation page is never
// fetched. If an article cannot be fetched -- an error, Wikipedia asking to
// slow down, the time for articles running out -- it and the results after
// it keep their openings: what was found is still worth giving.
func (s *Service) fill(ctx context.Context, endpoint string, hits []wikiHit, chars int) []Result {
	out := make([]Result, len(hits))
	left := chars
	for i, h := range hits {
		out[i] = Result{Title: h.title, URL: h.url, Source: Label(ProviderWikipedia), Extent: ExtentOpening}
		left -= resultOverhead(h.title, h.url)
	}
	if left <= 0 {
		return out
	}

	// Breadth: shortest openings first, so each takes what it needs and
	// leaves the rest of its share to the longer ones.
	order := make([]int, len(hits))
	for i := range order {
		order[i] = i
	}
	sort.SliceStable(order, func(a, b int) bool {
		return RuneLen(hits[order[a]].opening) < RuneLen(hits[order[b]].opening)
	})
	for k, i := range order {
		share := left / (len(order) - k)
		out[i].Content, _ = cutText(hits[i].opening, share)
		left -= RuneLen(out[i].Content)
	}

	// Depth.
	for i, h := range hits {
		if left < minMore {
			break
		}
		if h.disamb || h.id == 0 || out[i].Content != hits[i].opening {
			continue
		}
		text, err := s.wikiArticle(ctx, endpoint, h.id)
		if err != nil {
			break
		}
		whole := CleanArticle(text)
		total := RuneLen(whole)
		if total == 0 {
			continue
		}
		room := left + RuneLen(out[i].Content)
		part, cut := cutText(whole, room)
		if RuneLen(part) < RuneLen(out[i].Content) {
			// The article came back shorter than its opening did (it changed
			// in between): the opening stands.
			continue
		}
		left = room - RuneLen(part)
		out[i].Content, out[i].Total = part, total
		out[i].Extent = ExtentWhole
		if cut {
			out[i].Extent = ExtentPart
		}
	}
	return out
}

// wikiArticle fetches one article's whole text, sections and all, as plain
// text with its headings written "== History ==".
func (s *Service) wikiArticle(ctx context.Context, endpoint string, id int) (string, error) {
	params := url.Values{}
	params.Set("action", "query")
	params.Set("format", "json")
	params.Set("formatversion", "2")
	params.Set("prop", "extracts")
	params.Set("explaintext", "1")
	params.Set("exsectionformat", "wiki")
	params.Set("pageids", strconv.Itoa(id))
	var ans wikiAnswer
	status, err := s.getJSON(ctx, ProviderWikipedia, endpoint, params, &ans)
	if err != nil {
		return "", wikiFailure(err)
	}
	if ans.Error != nil {
		return "", &UpstreamError{Provider: ProviderWikipedia, Status: status,
			Msg: "Wikipedia refused the article (" + safeCode(ans.Error.Code) + ")."}
	}
	for _, p := range ans.Query.Pages {
		if p.PageID == id && !p.Missing && !p.Invalid {
			return p.Extract, nil
		}
	}
	return "", &UpstreamError{Provider: ProviderWikipedia, Status: status, Msg: "Wikipedia did not send the article."}
}

// safeCode keeps an API error code to the characters codes are made of, so a
// strange answer cannot put anything else into a message or a log.
func safeCode(code string) string {
	var b strings.Builder
	for _, r := range code {
		if b.Len() >= 60 {
			break
		}
		if r < 0x80 && (unicode.IsLetter(r) || unicode.IsDigit(r) || r == '-' || r == '_') {
			b.WriteRune(r)
		}
	}
	if b.Len() == 0 {
		return "no reason given"
	}
	return b.String()
}

// PlainWikiQuery turns a message into words for Wikipedia's search: its
// syntax characters become spaces, a leading - or ! (meaning NOT) is dropped,
// the operators AND, OR and NOT become ordinary words, and the result is cut
// at a word to the 300 characters Wikipedia's search accepts.
func PlainWikiQuery(q string) string {
	var b strings.Builder
	b.Grow(len(q))
	for _, r := range q {
		switch r {
		case '"', '“', '”', '~', '*', '\\', '/', ':', '?', '!', '(', ')', '[', ']', '{', '}', '<', '>', '^', '|', '&':
			b.WriteByte(' ')
		default:
			b.WriteRune(r)
		}
	}
	fields := strings.Fields(b.String())
	out := fields[:0]
	for _, f := range fields {
		f = strings.TrimLeft(f, "-")
		switch f {
		case "AND", "OR", "NOT":
			f = strings.ToLower(f)
		}
		if f != "" {
			out = append(out, f)
		}
	}
	return truncate(strings.Join(out, " "), maxWikipediaQueryRunes, false)
}

// Keywords returns the words of q that say what it is about, in order, each
// once, at most maxKeywords of them: q without its question words, pronouns,
// helper verbs and politeness, in English. Punctuation at the edges of a word
// goes; inside one ("COVID-19", "O'Brien", "3.5") it stays.
func Keywords(q string) []string {
	var out []string
	seen := map[string]bool{}
	for _, f := range strings.Fields(q) {
		w := strings.TrimFunc(f, func(r rune) bool { return !unicode.IsLetter(r) && !unicode.IsDigit(r) })
		if w == "" {
			continue
		}
		low := strings.ToLower(strings.ReplaceAll(w, "’", "'"))
		if fillerWords[low] || seen[low] {
			continue
		}
		if len([]rune(w)) == 1 && !unicode.IsDigit([]rune(w)[0]) {
			continue
		}
		seen[low] = true
		out = append(out, w)
		if len(out) == maxKeywords {
			break
		}
	}
	return out
}

// fillerWords are the English words a chat message is padded with: they say
// how something is asked, not what about. Kept short on purpose -- a word
// that can be part of a name or a title (one, show, free, new, use) is not
// here.
var fillerWords = func() map[string]bool {
	m := map[string]bool{}
	for _, w := range strings.Fields(`
		a an the and or not nor but if then so as than
		about above after again against at before by for from in into of off on onto over to under up with within without
		i me my mine myself you your yours yourself we us our ours he him his she her hers it its they them their theirs
		this that these those there here
		am is are was were be been being do does did doing done have has had having
		can could will would shall should may might must
		i'm i'd i've i'll you're you've you'd it's that's there's what's who's how's where's when's why's let's
		im dont didnt doesnt isnt arent wasnt cant wont
		don't didn't doesn't isn't aren't wasn't weren't can't won't couldn't wouldn't shouldn't
		what which who whom whose when where why how
		please pls thanks thank hey hi hello ok okay yes yeah yep sure well just really very also too
		tell explain describe summarize summarise define give
		know think want wanted wondering wonder curious need looking look search find info information
		some any something anything thing things stuff kind sort lot lots much many more most
		`) {
		m[w] = true
	}
	return m
}()
