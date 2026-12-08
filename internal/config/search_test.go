package config

import (
	"os"
	"strings"
	"testing"
)

// Web search settings (1.8.2): Ollama's search_url is retired, and a 1.8.1
// config is carried over without asking anyone anything.

func TestSearchDefaults(t *testing.T) {
	d := Default()
	if d.SearchProvider != "wikipedia" || d.SearchWikipediaLang != "en" || d.SearchSearXNGURL != "" || d.SearchURL != "" {
		t.Errorf("defaults = %q %q %q %q", d.SearchProvider, d.SearchWikipediaLang, d.SearchSearXNGURL, d.SearchURL)
	}
	if strings.Contains(DefaultTOML, "ollama.com/api") || strings.Contains(DefaultTOML, "\nsearch_url") {
		t.Error("the config template still sets search_url")
	}
}

func TestSearchURLFromOlderConfigIsCarriedOver(t *testing.T) {
	cases := []struct {
		name, body, want string
	}{
		{"1.8.1 default", `search_url = "https://ollama.com/api"`, "wikipedia"},
		{"ollama, written another way", `search_url = "https://ollama.com/api/"`, "wikipedia"},
		{"emptied: search was off", `search_url = ""`, "off"},
		{"a relay of the user's own", `search_url = "http://192.168.1.5:9000/api"`, "off"},
		{"no search keys at all", `llm_url = "http://x:1"`, "wikipedia"},
		{"the new key wins", "search_url = \"\"\nsearch_provider = \"wikipedia\"", "wikipedia"},
		{"the new key wins, both ways", "search_url = \"https://ollama.com/api\"\nsearch_provider = \"off\"", "off"},
	}
	for _, c := range cases {
		cfg, err := Load(writeConfig(t, c.body+"\n"))
		if err != nil {
			t.Errorf("%s: %v", c.name, err)
			continue
		}
		if cfg.SearchProvider != c.want {
			t.Errorf("%s: search_provider = %q, want %q", c.name, cfg.SearchProvider, c.want)
		}
	}
}

func TestSearchURLFromTheEnvironmentIsCarriedOverToo(t *testing.T) {
	t.Setenv("GOBBONET_SEARCH_URL", "http://my-relay:1")
	cfg, err := Load(writeConfig(t, "llm_url = \"http://x:1\"\n"))
	if err != nil || cfg.SearchProvider != "off" {
		t.Errorf("a relay named in the environment: provider %q, %v; want off", cfg.SearchProvider, err)
	}
	t.Setenv("GOBBONET_SEARCH_PROVIDER", "wikipedia")
	cfg, err = Load(writeConfig(t, "llm_url = \"http://x:1\"\n"))
	if err != nil || cfg.SearchProvider != "wikipedia" {
		t.Errorf("GOBBONET_SEARCH_PROVIDER: provider %q, %v; want wikipedia", cfg.SearchProvider, err)
	}
}

func TestSearchEnvOverridesFile(t *testing.T) {
	t.Setenv("GOBBONET_SEARCH_PROVIDER", "searxng")
	t.Setenv("GOBBONET_SEARCH_SEARXNG_URL", "http://127.0.0.1:8888/")
	t.Setenv("GOBBONET_SEARCH_WIKIPEDIA_LANG", "FR")
	cfg, err := Load(writeConfig(t, "search_provider = \"off\"\n"))
	if err != nil {
		t.Fatal(err)
	}
	if cfg.SearchProvider != "searxng" || cfg.SearchSearXNGURL != "http://127.0.0.1:8888" || cfg.SearchWikipediaLang != "fr" {
		t.Errorf("got %q %q %q", cfg.SearchProvider, cfg.SearchSearXNGURL, cfg.SearchWikipediaLang)
	}
}

// A search setting that cannot be used does not stop GobboNet from starting.
// It is read the way that sends nothing anywhere new.
func TestUnusableSearchSettingsAreReadSafely(t *testing.T) {
	cfg, err := Load(writeConfig(t, "search_provider = \"ollama\"\nsearch_wikipedia_lang = \"en.evil.example\"\nsearch_searxng_url = \"ftp://x\"\n"))
	if err != nil {
		t.Fatalf("a bad search setting stopped the load: %v", err)
	}
	if cfg.SearchProvider != "off" || cfg.SearchWikipediaLang != "en" || cfg.SearchSearXNGURL != "" {
		t.Errorf("got %q %q %q, want off, en and no address", cfg.SearchProvider, cfg.SearchWikipediaLang, cfg.SearchSearXNGURL)
	}
}

func TestSearchURLIsNoLongerAKey(t *testing.T) {
	for _, k := range Keys() {
		if k == "search_url" {
			t.Error("search_url is still offered by config get/set")
		}
	}
	path := writeConfig(t, "search_url = \"https://ollama.com/api\"\n")
	if err := Set(path, "search_url", "http://x"); err == nil {
		t.Error("config set search_url was accepted; it would do nothing")
	}
	cfg, _ := Load(path)
	if _, err := cfg.Get("search_url"); err == nil {
		t.Error("config get search_url was answered")
	}
	// Still a known name: a 1.8.1 config holding it loads without a word.
	if got := nearestKey("search_url"); got != "" {
		t.Errorf("nearestKey(search_url) = %q", got)
	}
}

func TestSearchKeysAreValidatedOnSet(t *testing.T) {
	path := writeConfig(t, DefaultTOML)
	for key, bad := range map[string]string{
		"search_provider":       "brave",
		"search_wikipedia_lang": "en.example.com",
		"search_searxng_url":    "http://user:pw@127.0.0.1:8888",
	} {
		if err := Set(path, key, bad); err == nil {
			t.Errorf("config set %s %q was accepted", key, bad)
		}
	}
	if err := Set(path, "search_provider", "searxng"); err != nil {
		t.Fatal(err)
	}
	if err := Set(path, "search_searxng_url", "http://127.0.0.1:8888"); err != nil {
		t.Fatal(err)
	}
	cfg, err := Load(path)
	if err != nil || cfg.SearchProvider != "searxng" || cfg.SearchSearXNGURL != "http://127.0.0.1:8888" {
		t.Errorf("after set: %q %q, %v", cfg.SearchProvider, cfg.SearchSearXNGURL, err)
	}
	// The template's line was replaced, not a second one added.
	raw, _ := os.ReadFile(path)
	if n := strings.Count(string(raw), "\nsearch_provider ="); n != 1 {
		t.Errorf("search_provider appears %d times", n)
	}
}

func TestSetAllChangesEverythingOrNothing(t *testing.T) {
	path := writeConfig(t, DefaultTOML)
	before, _ := os.ReadFile(path)
	err := SetAll(path, [][2]string{{"search_provider", "searxng"}, {"search_searxng_url", "not an address"}})
	if err == nil {
		t.Fatal("SetAll accepted a bad address")
	}
	after, _ := os.ReadFile(path)
	if string(before) != string(after) {
		t.Error("a refused SetAll changed the file")
	}
	if err := SetAll(path, [][2]string{{"search_provider", "searxng"}, {"search_searxng_url", "http://127.0.0.1:8888"}, {"search_wikipedia_lang", "de"}}); err != nil {
		t.Fatal(err)
	}
	cfg, err := Load(path)
	if err != nil || cfg.SearchProvider != "searxng" || cfg.SearchSearXNGURL != "http://127.0.0.1:8888" || cfg.SearchWikipediaLang != "de" {
		t.Errorf("after SetAll: %q %q %q, %v", cfg.SearchProvider, cfg.SearchSearXNGURL, cfg.SearchWikipediaLang, err)
	}
}

// Going back to 1.8.1 must still start. 1.8.1 refuses a key that looks like
// a misspelling of one it knows and only warns about the rest; worked out
// here with 1.8.1's own list of keys, none of the new ones is close enough
// to anything in it to be taken for a typo.
func TestOlderReleaseOnlyWarnsAboutTheNewKeys(t *testing.T) {
	newKeys := map[string]bool{"search_provider": true, "search_wikipedia_lang": true, "search_searxng_url": true}
	old := []string{"search_url"}
	for _, k := range Keys() {
		if !newKeys[k] {
			old = append(old, k)
		}
	}
	for k := range newKeys {
		if near := nearestKeyIn(k, old); near != "" {
			t.Errorf("1.8.1 would take %s for a typo of %s and refuse to start", k, near)
		}
	}
	// And this release catches the typos of the new ones.
	for _, typo := range []string{"search_provder", "search_wikipedia_lan", "search_searxg_url"} {
		if nearestKey(typo) == "" {
			t.Errorf("%s was not caught as a typo", typo)
		}
	}
}
