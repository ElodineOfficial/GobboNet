package themes

import (
	"crypto/sha256"
	"encoding/hex"
	"strings"
	"testing"
)

func TestListIsCompleteAndPinned(t *testing.T) {
	all, err := List()
	if err != nil {
		t.Fatal(err)
	}
	want := map[string]bool{"game-boy": true, "gobbo-glamour": true, "gobbo-nosferatu": true, "palette-rainbow-connection": true,
		"sidebar-overhaul": true, "steal-your-heart": true, "light-mode": true}
	if len(all) != len(want) {
		t.Fatalf("%d themes, want %d", len(all), len(want))
	}
	for _, e := range all {
		if !want[e.ID] {
			t.Errorf("unexpected theme %q", e.ID)
		}
		if e.Origin != Origin || e.Type != "theme" || e.Author == "" || e.Description == "" {
			t.Errorf("%s: %+v", e.ID, e)
		}
		for _, f := range e.Files {
			sum := sha256.Sum256([]byte(f.Content))
			if f.Content == "" || f.SHA256 != hex.EncodeToString(sum[:]) || f.Size != int64(len(f.Content)) {
				t.Errorf("%s/%s: empty, or its checksum or size is wrong", e.ID, f.Path)
			}
			if f.Size > 5<<20 {
				t.Errorf("%s/%s is over the 5 MB a mod file may be", e.ID, f.Path)
			}
		}
	}
	// The contest's ranking (Eli, Dec 22): DaeNight first, the tie for 2nd,
	// then Cyrus.
	var ids []string
	for _, e := range all {
		ids = append(ids, e.ID)
	}
	if got, want := strings.Join(ids, ","), "palette-rainbow-connection,gobbo-glamour,steal-your-heart,game-boy,light-mode,sidebar-overhaul,gobbo-nosferatu"; got != want {
		t.Errorf("order:\n got %s\nwant %s", got, want)
	}
	if _, ok, _ := Find("game-boy"); !ok {
		t.Error("Find(game-boy)")
	}
	if _, ok, _ := Find("../game-boy"); ok {
		t.Error("Find took a path")
	}
}

// GobboNet is fully offline: nothing that comes with it may load a font, a
// stylesheet or a script from the internet (Eli, Dec 21: Gobbo Glamour's
// Google Fonts were swapped for fonts already on the device).
func TestNothingGoesOnline(t *testing.T) {
	all, err := List()
	if err != nil {
		t.Fatal(err)
	}
	bad := []string{"googleapis", "gstatic", "@import url('http", `@import url("http`, "@import url(http",
		"url(http", "url('http", `url("http`, "fetch('http", `fetch("http`, "/__persona/lab"}
	for _, e := range all {
		for _, f := range e.Files {
			for _, b := range bad {
				if strings.Contains(f.Content, b) {
					if b == "/__persona/lab" && strings.Contains(f.Content, "function labHere() { return false; }") {
						continue // Steal Your Heart's test bench, switched off for good
					}
					t.Errorf("%s/%s contains %q", e.ID, f.Path, b)
				}
			}
		}
	}
}

// A theme GobboNet changed to fit 1.8.5 says so in its version and marks
// what it added, so the author's own work can be told apart.
func TestFittedCopiesAreMarked(t *testing.T) {
	all, _ := List()
	fitted := 0
	for _, e := range all {
		if !strings.HasSuffix(e.Version, "-gn1.8.5") {
			continue
		}
		fitted++
		marked := false
		for _, f := range e.Files {
			if strings.Contains(f.Content, "GobboNet 1.8.5") {
				marked = true
			}
		}
		if !marked {
			t.Errorf("%s is marked as fitted to 1.8.5 but none of its files says what changed", e.ID)
		}
	}
	if fitted != 5 {
		t.Errorf("%d fitted themes, want 5 (Game Boy, Glamour, Nosferatu, Steal Your Heart, Light Mode)", fitted)
	}
}
