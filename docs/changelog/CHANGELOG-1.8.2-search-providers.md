# 1.8.2 — web search without Ollama: Wikipedia built in, or your own SearXNG

## What was wrong

Web search was Ollama's. Each device kept an Ollama key (`settings.apiKey`),
the page sent it with every search, and `/search/*` was a reverse proxy to
`search_url`, `https://ollama.com/api` by default, that forwarded any path and
the page's `Authorization` header. Ollama's search is no longer free, and it
always needed an account and a key on every device. Ollama was used for
nothing else: running Ollama as the chat engine through `llm_url` is a plain
OpenAI-compatible path and is not affected.

## The change

The server makes the searches itself, in a new package, `internal/search`:

- **Wikipedia** (`search_provider = "wikipedia"`, the default): the MediaWiki
  Action API of one language edition (`search_wikipedia_lang`, `en` by
  default), run by the Wikimedia Foundation, a non-profit. No key, no account,
  no setup. One request with `generator=search` and `prop=extracts|info`
  brings the pages and their opening paragraphs together, and the articles
  come back whole as far as the model can take them (below).
- **SearXNG** (`"searxng"`): the user's own, at `search_searxng_url`, for the
  whole web. `docs/SEARXNG.md` (new) sets one up with Docker in a few
  minutes, with a `docker-compose.yml` that answers on 127.0.0.1 only and a
  `settings.yml` with JSON on and the limiter off, both ready in
  `docs/searxng/`. SearXNG's 403 and 429 are answered with what to change.
- **Off** (`"off"`): nothing is ever searched.

No Brave and no other commercial service: each needs an account or a card, or
rests on a free tier that can end between two releases, as Ollama's did.

**What leaves the PC** is the search alone. For Wikipedia that is the
message's key words, not the message: question words, pronouns and politeness
are dropped first (English only). Wikipedia's search wants every word in a
page, and no article says "hey, can you tell me", so the sentence found
nothing; the key words find the article and send less of what was said. If
the key words together find nothing, a second request asks for pages with any
of them. Wikipedia's search syntax (quotes, wildcards, `insource:` regular
expressions, `NOT`) is turned into plain words, so a message cannot run an
expensive search on Wikimedia's servers. No cookie, session, key, Referer or
address of the user's goes with a search; the User-Agent names GobboNet and
its release, as Wikimedia asks, and not the build.

**Whole articles, as far as the model can take them.** A first build gave
each result its opening paragraphs cut at 1,200 characters, and the chat
showed that much and no more. Now the page tells the server how many
characters of search text its model can take (`max_chars`: 40% of what the
model reads, less the room kept for its reply, about four characters a token,
one where words are not spaced; `searchCharBudget` in `js/11-search.js`), and
the server fills it (`fill`, `internal/search/wikipedia.go`): every result
its opening first, an even share each if they do not all fit, then the best
matches fetched whole, in search order, each cut at a paragraph if it does not
fit. Wikipedia gives a whole article's text one page at a time, so that is one
more request per article, and only for as many as there is room for; a
disambiguation page is never fetched, and an article that cannot be fetched
leaves the results from it on at their openings rather than failing the
search. Articles keep their paragraphs and `== Section ==` headings; sections
that come out empty (References, External links) are dropped. With a 24K
context that is about 28,000 characters a search, often the best match whole;
a 128K context takes several whole articles. SearXNG's results stay the search
engines' snippets: nothing fetches the pages. A 1.8.1 page, which sends no
`max_chars`, gets each opening on one line, as before.

**What went in is shown, all of it.** The results are saved on the message as
the text the model is sent (`formatSearchResults`): for each, `### n. Title`,
`Source:`, a `Note:` saying how much of the article it is ("the whole article,
12,345 characters", "the first 28,000 of 61,200 characters; the rest did not
fit in the model's context", "its opening paragraphs only"), then its text.
The card under the message reads it back (`searchResultsCard`,
`js/18-utils.js`): a line saying how much went to the model and from where;
each result's note and first paragraph; **Show all N characters that went
in**, which opens the rest, sections marked, in a box of its own; and **Exact
text sent to the model** at the bottom. An opened result's text goes on the
page only when it is opened, since a large context's worth of articles under
every searched message would slow every redraw, and one left open stays open
when the chat is redrawn. Messages searched before this keep their one-line
results and show as they did.

**Limits, both ways**: a search is cut at a word to 400 characters (300 for
Wikipedia, its limit); 1 to 8 results, 5 by default; at most 500,000
characters back; 10 seconds to find the results and 15 to fetch whole
articles; one request at a time per service, to Wikipedia a quarter second
apart and at most 120 a minute, to SearXNG (which asks several engines each
time) a second apart and at most 30; answers over 4 MiB refused; titles and
text stripped of control and invisible formatting characters (bidi overrides,
zero-width marks), titles cut to 200 characters and snippets to 1,200; result
addresses `http` or `https` only; redirects only to the same host and never
from `https` to `http`; no cookie jar.

**Nothing about a search is logged.** Failures are logged by service and
status. Go's `url.Error` starts with the whole request URL, search included,
so only the error inside it is printed.

**Routes** (`internal/server/search.go`), replacing the proxy: `GET
/search/status`, `POST /search/query`, `GET`/`POST /search/settings` and `POST
/search/test`. `/search/health` and `POST /search/web_search` still answer, so
a 1.8.1 page left open across the update keeps searching; its key is ignored.
Anything else under `/search` is 404. Every route refuses a page on another
site (`sameOriginStrict`): responses are CORS `*`, and an install without a
password must not become a search relay for whatever website is open.
Changing the settings, or trying unsaved ones with TEST, makes the server
connect somewhere new, so it is this PC's alone (`fromThisPC`), as MCP servers
and model folders are.

**Config.** `search_provider`, `search_wikipedia_lang` and
`search_searxng_url`, with `GOBBONET_SEARCH_*` environment overrides.
`search_url` is retired but still read: the Ollama default becomes Wikipedia,
an emptied one (which switched search off in 1.8.1) stays off, and a relay of
the user's own is switched off and said so on the console, since sending its
searches somewhere else instead is the one thing not to do. A search setting
that cannot be used is warned about and read the safe way (an unknown
provider as off, a bad language as English, a bad address as none) rather
than stopping GobboNet from starting. `config set` refuses bad values, and the
web search save writes all three keys at once (`config.SetAll`). Going back
to 1.8.1 still starts: none of the new keys is close enough to one 1.8.1
knows to be taken for a typo, so it only warns.

**The page.** CONFIG > Characters & Chat > **Web Search** replaces the key
box: Wikipedia, SearXNG or Off, the language or the address, **SAVE WEB
SEARCH** and **TEST**, which looks up "goblin" and shows what came back. It is
one choice for every device, made on the PC; another device sees it and can
TEST it. The 🔍 switch stays each device's own (1.8.1). `js/11-search.js` posts
to `/search/query` with no key and no health check first, logs counts and
reasons but never the search, and the chat says why when nothing was found
("SearXNG could not be reached ... Is SearXNG running at ...?"). Results saved
on a message now say where they came from and that they are text from the
internet, not instructions; the chat reads them back as before. A scheduled
prompt with web search no longer waits for a key.

**The old key** is deleted from the browser the first time 1.8.2 opens. If
there was one, the toast says once: "Ollama's free web search has ended, so
the search key saved here was deleted. Web search needs no key now: CONFIG >
Characters & Chat > Web Search says where it looks." Its redaction from sync
stays, for a key restored from an old backup.

The startup window says where searches go (`[OK] web search: Wikipedia
(en.wikipedia.org), only while a device has it switched on`). README,
TROUBLESHOOTING (a new section), SECURITY.md, CONTRIBUTING.md, AGENTS.md,
docs/GO_SERVER.md, Privacy Status, the home screen and the Gobbonet Informant
say the same (1,498 of the Informant's 1,500 tokens).

## Tests

- `internal/search` (new): settings and their limits (a language cannot change
  the host), text and address cleaning, Wikipedia's syntax and key words, and
  each provider against a fake: what is sent and what is not (no cookie,
  Referer or Authorization; cookies never sent back), order, disambiguation
  pages last, caps, the second request, whole articles (asked for whole,
  sections kept, empty ones dropped, fetched only as far as there is room,
  cut at a paragraph, never a disambiguation page, a failed fetch keeping the
  openings), the 1.8.1 answer without `max_chars`, snippets held within it,
  cutting text (never after a heading), API errors, 403/429/5xx, not JSON, an
  oversized answer, a timeout, a redirect to another host refused, and the
  search never in an error. Pacing: one at a time, the gap, the per-minute cap.
  Run 20 times and under `-race`.
- `internal/server/search_test.go` (new): results through the routes, a 1.8.1
  request's key, cookie and headers not reaching the service, bounds, unknown
  paths 404, other sites refused, settings this PC only and written to
  `config.toml` (a refused save changes nothing), TEST with saved and unsaved
  settings, off and not set up, nothing logged, the User-Agent.
  `conformance_test.go`'s search tests now describe the new routes.
- `internal/config/search_test.go` (new): defaults and template, carrying
  `search_url` over in each case (file and environment), environment
  overrides, unusable settings read safely, `search_url` gone from `config
  get`/`set`, validation on set, `SetAll` all or nothing, and the rollback
  rule worked out against 1.8.1's key list.
- `cmd/gobbonet/websearch_test.go` (new): the startup line.
- `tests/test-search-providers.mjs` (new): `js/11-search.js` and the card in
  `js/18-utils.js` against a fake page and fetch: the request and its
  `max_chars`, no key and no search in the console, every reason a search can
  come back empty, the saved text (notes, sections, marker-like lines) read
  back exactly, 1.8.1's format still shown, the card (how much went in, notes,
  previews, what is drawn open and what waits, the exact text, everything
  escaped), opening a result, the budget for 2K, 24K and huge contexts and for
  Japanese, the old key's deletion and its one toast, the CONFIG panel on the
  PC and on a phone, SAVE and TEST, the callers, the page, the Informant, and
  the SearXNG guide against its files.
- Updated on purpose: `test-config-sections.mjs` (the key box removed, Web
  Search added), `test-password-autofill.mjs` (the sign-in box is now the only
  password field), `test-informant.mjs`, `test-files-panel.mjs`.

Not run here: a real Wikipedia or SearXNG (this workspace cannot reach either;
both are fakes that answer as the real ones document). The DevTools snippet
`1.8.2-search.js` runs against the real thing.
