package main

import (
	"fmt"
	"io"

	"github.com/ElodineOfficial/GobboNet/internal/config"
	"github.com/ElodineOfficial/GobboNet/internal/search"
)

// reportWebSearch says where the search button looks things up (1.8.2). It is
// what this server sends to the internet on the user's behalf, so it is on the
// banner rather than only in a CONFIG panel.
func reportWebSearch(w io.Writer, cfg config.Config) {
	switch cfg.SearchProvider {
	case search.ProviderOff:
		fmt.Fprintln(w, " [OK] web search: off")
	case search.ProviderWikipedia:
		fmt.Fprintf(w, " [OK] web search: Wikipedia (%s.wikipedia.org), only while a device has it switched on\n", cfg.SearchWikipediaLang)
	case search.ProviderSearXNG:
		if cfg.SearchSearXNGURL == "" {
			fmt.Fprintln(w, " [*]  web search: set to SearXNG, but no address is saved. CONFIG > Characters & Chat > Web Search")
			return
		}
		fmt.Fprintf(w, " [OK] web search: your SearXNG at %s, only while a device has it switched on\n", cfg.SearchSearXNGURL)
	}
}
