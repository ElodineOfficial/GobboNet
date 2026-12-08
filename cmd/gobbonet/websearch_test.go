package main

import (
	"bytes"
	"strings"
	"testing"

	"github.com/ElodineOfficial/GobboNet/internal/config"
)

func TestReportWebSearch(t *testing.T) {
	cases := []struct {
		cfg  config.Config
		want string
	}{
		{config.Config{SearchProvider: "wikipedia", SearchWikipediaLang: "de"}, "[OK] web search: Wikipedia (de.wikipedia.org)"},
		{config.Config{SearchProvider: "searxng", SearchSearXNGURL: "http://127.0.0.1:8888"}, "[OK] web search: your SearXNG at http://127.0.0.1:8888"},
		{config.Config{SearchProvider: "searxng"}, "[*]  web search: set to SearXNG, but no address is saved"},
		{config.Config{SearchProvider: "off"}, "[OK] web search: off"},
	}
	for _, c := range cases {
		var b bytes.Buffer
		reportWebSearch(&b, c.cfg)
		if !strings.Contains(b.String(), c.want) {
			t.Errorf("%+v: %q, want %q", c.cfg, b.String(), c.want)
		}
	}
}
