package config

import (
	"strings"
	"testing"

	"github.com/ElodineOfficial/GobboNet/internal/mods"
)

// The endorsed mods list (1.8.5): the extras page's catalog.json by default,
// and a config written with 1.7.9's never-published address moved to it.

func TestModListDefaultIsTheCatalog(t *testing.T) {
	if d := Default(); d.ModListURL != mods.DefaultListURL || mods.DefaultListURL != "https://goblincorps.com/catalog.json" {
		t.Errorf("default mod_list_url = %q", d.ModListURL)
	}
	if !strings.Contains(DefaultTOML, "\nmod_list_url = \"https://goblincorps.com/catalog.json\"\n") {
		t.Error("the config template does not name catalog.json")
	}
	if strings.Contains(DefaultTOML, "gobbonet_mod_list.json") {
		t.Error("the config template still names the old list")
	}
}

func TestModListOldAddressMoves(t *testing.T) {
	for in, want := range map[string]string{
		"https://goblincorps.com/gobbonet_mod_list.json":   "https://goblincorps.com/catalog.json",
		" https://goblincorps.com/gobbonet_mod_list.json ": "https://goblincorps.com/catalog.json",
		"https://example.org/my-list.json":                 "https://example.org/my-list.json",
		"":                                                 "",
	} {
		cfg, err := Load(writeConfig(t, "mod_list_url = \""+in+"\"\n"))
		if err != nil {
			t.Fatal(err)
		}
		if cfg.ModListURL != want {
			t.Errorf("mod_list_url %q read as %q, want %q", in, cfg.ModListURL, want)
		}
	}
}
