package catalog

// An online list made for an older GobboNet than this one is set aside for the
// bundled models.ini (1.8.2).
//
// Found on a 1.8.2 test install: Add a Model showed the online list's 10
// models, made in August 2026, and none of the eight 1.8.2 adds, because an
// online list that answers always won over the shipped one. The list a release
// ships with is that release's list; an online list is only newer when it was
// made for this release or a later one.

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

const setAside = "the list that shipped with this version is newer and is used instead"

func joined(notes []string) string { return strings.Join(notes, " | ") }

func TestParseRemoteReadsTheRelease(t *testing.T) {
	c, err := ParseRemote(servedBytes(t, " 1.8.2 "), "1.8.2")
	if err != nil {
		t.Fatal(err)
	}
	if c.Release != "1.8.2" {
		t.Errorf("release %q, want 1.8.2", c.Release)
	}
	c, err = ParseRemote(liveBytes(t), "1.8.2")
	if err != nil {
		t.Fatalf("a list without a release is still a list: %v", err)
	}
	if c.Release != "" {
		t.Errorf("the live list names no release, got %q", c.Release)
	}
}

func TestFetchSetsAsideAnOnlineListOlderThanThisBuild(t *testing.T) {
	cases := []struct {
		release string // "" serves the live bytes as they are, without the field
		client  string
		want    string // the source
		note    string // a note that must be there
		why     string
	}{
		{"", "1.8.2-go-abc1234", "bundled", "names no release, so it is older than this version (1.8.2)",
			"a list from before the field is older than any build that reads it"},
		{"1.8.1", "1.8.2-go-abc1234", "bundled", "was made for GobboNet 1.8.1 and this is 1.8.2",
			"made for the release before"},
		{"1.7.9", "1.8.2", "bundled", "was made for GobboNet 1.7.9 and this is 1.8.2", "an unsuffixed version reads the same"},
		{"1.8.2", "1.8.2-go-abc1234", "remote", "", "made for this release: models added since it shipped reach it"},
		{"1.8", "1.8.0-go-abc1234", "remote", "", "1.8 is 1.8.0"},
		{"1.9.0", "1.8.2-go-abc1234", "remote", "", "made for a later release, and min_client lets this one read it"},
		{"1.10.0", "1.9.3", "remote", "", "compared as numbers, not as text"},
		{"", "dev", "remote", "", "a dev build has no version to compare, as with min_client"},
		{"1.8.1", "dev", "remote", "", "nor a list that names one"},
		{"next", "1.8.2", "remote", "", "a release that is not a version is no reason to set the list aside"},
	}
	for _, c := range cases {
		body := liveBytes(t)
		if c.release != "" {
			body = stamp(t, body, c.release)
		}
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("ETag", `"v1"`)
			w.Write(body)
		}))
		cat, notes, err := Fetch(Options{
			URL: srv.URL, Enabled: true, CacheDir: t.TempDir(),
			BundledPath: writeIni(t), ClientVersion: c.client,
		})
		srv.Close()
		if err != nil {
			t.Errorf("%s: %v (notes: %v)", c.why, err, notes)
			continue
		}
		if cat.Source != c.want {
			t.Errorf("release %q, client %q: source %q, want %s -- %s (notes: %s)",
				c.release, c.client, cat.Source, c.want, c.why, joined(notes))
			continue
		}
		if c.want == "bundled" {
			if e, ok := cat.Find(1); !ok || e.Display != "Bundled Model" {
				t.Errorf("%s: not the shipped list", c.why)
			}
			if !strings.Contains(joined(notes), c.note) || !strings.Contains(joined(notes), setAside) {
				t.Errorf("%s: the notes do not say why: %s", c.why, joined(notes))
			}
		} else if strings.Contains(joined(notes), setAside) {
			t.Errorf("%s: kept the online list and still said it was set aside: %s", c.why, joined(notes))
		}
	}
}

// The cache holds the same list, so it is set aside the same way: when the
// endpoint is down, while the copy is young (no request at all), and on a 304.
func TestFetchSetsAsideAnOlderCachedList(t *testing.T) {
	seed := func(t *testing.T, age time.Duration) string {
		dir := t.TempDir()
		if err := writeCache(dir, &cacheFile{FetchedAt: time.Now().Add(-age), ETag: `"v1"`, Body: string(liveBytes(t))}); err != nil {
			t.Fatal(err)
		}
		return dir
	}
	run := func(t *testing.T, name string, dir string, h http.HandlerFunc) int {
		hits := 0
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			hits++
			h(w, r)
		}))
		defer srv.Close()
		cat, notes, err := Fetch(Options{
			URL: srv.URL, Enabled: true, CacheDir: dir,
			BundledPath: writeIni(t), ClientVersion: "1.8.2-go-abc1234",
		})
		if err != nil {
			t.Fatalf("%s: %v", name, err)
		}
		if cat.Source != "bundled" || !strings.Contains(joined(notes), setAside) {
			t.Errorf("%s: source %q, notes %s", name, cat.Source, joined(notes))
		}
		if n := strings.Count(joined(notes), setAside); n > 1 {
			t.Errorf("%s: said it %d times", name, n)
		}
		return hits
	}

	run(t, "endpoint down", seed(t, 48*time.Hour), func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "down", http.StatusBadGateway)
	})
	if hits := run(t, "young cache", seed(t, time.Hour), func(w http.ResponseWriter, r *http.Request) {
		w.Write(liveBytes(t))
	}); hits != 0 {
		t.Errorf("young cache: %d requests; the day's wait applies to an older list too", hits)
	}
	run(t, "304", seed(t, 48*time.Hour), func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusNotModified)
	})
}

// Set aside is not forgotten: the fetched copy is cached with its validators,
// so asking again -- every Add a Model opens with a fresh ask -- is a 304, not
// a transfer, and the answer is still the shipped list.
func TestAnOlderListIsStillCachedForTheNextAsk(t *testing.T) {
	transfers, notModified := 0, 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("If-None-Match") == `"v1"` {
			notModified++
			w.WriteHeader(http.StatusNotModified)
			return
		}
		transfers++
		w.Header().Set("ETag", `"v1"`)
		w.Write(liveBytes(t))
	}))
	defer srv.Close()
	dir, ini := t.TempDir(), writeIni(t)
	opts := Options{URL: srv.URL, Enabled: true, CacheDir: dir, BundledPath: ini, ClientVersion: "1.8.2", Force: true}
	for i := 0; i < 2; i++ {
		cat, notes, err := Fetch(opts)
		if err != nil {
			t.Fatal(err)
		}
		if cat.Source != "bundled" {
			t.Fatalf("ask %d: source %q (notes %s)", i+1, cat.Source, joined(notes))
		}
	}
	if transfers != 1 || notModified != 1 {
		t.Errorf("%d transfers and %d 304s, want 1 and 1", transfers, notModified)
	}
	if c, err := readCache(dir); err != nil || c.ETag != `"v1"` {
		t.Errorf("cache %+v, %v", c, err)
	}
}

// An older list is still better than no list: when models.ini cannot be read,
// the online one is used after all, and the notes say so.
func TestAnOlderOnlineListBeatsNoListAtAll(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Write(liveBytes(t))
	}))
	defer srv.Close()
	cat, notes, err := Fetch(Options{
		URL: srv.URL, Enabled: true, CacheDir: t.TempDir(),
		BundledPath: filepath.Join(t.TempDir(), "missing", "models.ini"), ClientVersion: "1.8.2",
	})
	if err != nil {
		t.Fatalf("no list at all, with one in hand: %v", err)
	}
	if cat.Source != "remote" || len(cat.Entries) != 10 {
		t.Errorf("source %q with %d entries, want the online list's 10", cat.Source, len(cat.Entries))
	}
	if !strings.Contains(joined(notes), "used after all") {
		t.Errorf("notes: %s", joined(notes))
	}
}

// The list this tree generates is made for this tree: a build stamped from
// VERSION takes catalog/gobbonet_model_list.json rather than setting it aside.
// Fails when VERSION moves on and the list is not regenerated -- which is the
// release step that keeps the online list in use (AGENTS.md).
func TestTheGeneratedListIsMadeForThisTree(t *testing.T) {
	v, err := os.ReadFile(filepath.Join("..", "..", "VERSION"))
	if err != nil {
		t.Fatal(err)
	}
	body, err := os.ReadFile(filepath.Join("..", "..", "catalog", "gobbonet_model_list.json"))
	if err != nil {
		t.Skip("catalog/gobbonet_model_list.json not present")
	}
	build := strings.TrimSpace(string(v)) + "-go-abc1234"
	c, err := ParseRemote(body, build)
	if err != nil {
		t.Fatal(err)
	}
	if why := olderThanClient(c, build); why != "" {
		t.Errorf("a build of this tree sets aside the list made from it: %s\n"+
			"Re-run catalog/gen-remote-catalog.py after changing VERSION.", why)
	}
	if c.Release != strings.TrimSpace(string(v)) {
		t.Errorf("the list says release %q and VERSION says %q", c.Release, strings.TrimSpace(string(v)))
	}
}
