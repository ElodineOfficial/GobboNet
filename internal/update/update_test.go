package update_test

import (
	"bytes"
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/update"
	"github.com/ElodineOfficial/GobboNet/internal/update/updatetest"
)

// --- the rule: never backwards ----------------------------------------------

func TestParseBase(t *testing.T) {
	good := map[string][]int{
		"1.8.0": {1, 8, 0}, "v1.8.0": {1, 8, 0}, "1.7.6-Hotfix": {1, 7, 6},
		"1.8.0-go-abc1234": {1, 8, 0}, "2": {2}, "1.10.0": {1, 10, 0},
	}
	for in, want := range good {
		got, ok := update.ParseBase(in)
		if !ok || update.CompareBase(got, want) != 0 || len(got) != len(want) {
			t.Errorf("ParseBase(%q) = %v %v, want %v", in, got, ok, want)
		}
	}
	for _, bad := range []string{"", "dev", "v", "1..0", "1.8.x", "1.2.3.4.5", "-1.0", "1.8.0a", "9999999.0"} {
		if got, ok := update.ParseBase(bad); ok {
			t.Errorf("ParseBase(%q) = %v, want refused", bad, got)
		}
	}
	if update.CompareBase([]int{1, 10}, []int{1, 9, 9}) != 1 || update.CompareBase([]int{1, 8}, []int{1, 8, 0}) != 0 {
		t.Error("CompareBase does not order numerically, or treats a missing part as other than zero")
	}
}

func TestNewerNeverGoesBackwards(t *testing.T) {
	cur := update.Build{Version: "1.8.0", Build: "1.8.0-go-aaaaaaa", Serial: 1000}
	cases := []struct {
		name string
		cand update.Build
		want bool
	}{
		{"a later release", update.Build{"1.8.1", "1.8.1-go-bbbbbbb", 2000}, true},
		{"a later release built from an older commit", update.Build{"1.9.0", "1.9.0-go-bbbbbbb", 10}, true},
		{"the same release from a later commit: a fix is a new number (1.8.2)", update.Build{"1.8.0", "1.8.0-go-ccccccc", 1001}, false},
		{"the same release from an earlier commit", update.Build{"1.8.0", "1.8.0-go-ddddddd", 999}, false},
		{"the same release, same commit time", update.Build{"1.8.0", "1.8.0-go-eeeeeee", 1000}, false},
		{"the build already running", update.Build{"1.8.0", "1.8.0-go-aaaaaaa", 5000}, false},
		{"an older release, however recent", update.Build{"1.7.9", "1.7.9-go-fffffff", 99999}, false},
		{"the same release with no serial", update.Build{"1.8.0", "1.8.0-go-ggggggg", 0}, false},
		{"not a release number", update.Build{"next", "next", 5000}, false},
	}
	for _, c := range cases {
		if got := update.Newer(cur, c.cand); got != c.want {
			t.Errorf("%s: Newer = %v, want %v", c.name, got, c.want)
		}
	}
	dev := update.Build{Version: "dev", Build: "dev"}
	if update.Newer(dev, update.Build{"9.9.9", "9.9.9-go-x", 1}) || dev.Updatable() {
		t.Error("an unstamped dev build must never be offered anything")
	}
}

// --- checking (1.8.2: GobboNet's GitHub releases, no signing) ---------------

var (
	cur181 = update.Build{Version: "1.8.1", Build: "1.8.1-go-aaaaaaa", Serial: 1000}
	cur182 = update.Build{Version: "1.8.2", Build: "1.8.2-go-aaaaaaa", Serial: 1000}
)

func program(build string) []byte { return []byte("program " + build) }

// release is a published release as GobboNet's are: the update ZIP, the
// Windows installer and the Linux packages, each listed with its SHA-256.
func release(tag, build string) updatetest.Release {
	v := strings.TrimPrefix(tag, "v")
	u := strings.ReplaceAll(v, ".", "_")
	return updatetest.Release{Tag: tag, Assets: map[string][]byte{
		"GobboNet-" + u + "-update.zip":              updatetest.UpdateZip(program(build)),
		"GobboNetSetup-" + u + ".exe":                []byte("installer"),
		"gobbonet_" + v + "+go.abc-1_amd64.deb":      []byte("deb"),
		"GobboNet-" + v + "go.abc-1-x86_64.AppImage": program(build),
	}}
}

func check(t *testing.T, srv *updatetest.Server, cur update.Build, target string) *update.Result {
	t.Helper()
	res, err := srv.Checker().Check(context.Background(), cur, target)
	if err != nil {
		t.Fatal(err)
	}
	return res
}

func TestCheckOffersTheHighestNewerPublishedRelease(t *testing.T) {
	pre := release("v1.9.0", "1.9.0-go-ppppppp")
	pre.Prerelease = true
	draft := release("v1.8.4", "1.8.4-go-ddddddd")
	draft.Draft = true
	srv := updatetest.New(t, pre, draft, release("v1.8.3", "1.8.3-go-ccccccc"), release("v1.8.2", "1.8.2-go-bbbbbbb"),
		release("v1.8.1", "1.8.1-go-aaaaaaa"), release("1.7.6-Hotfix", "1.7.6-go-hhhhhhh"))
	res := check(t, srv, cur181, "linux-amd64")
	o := res.Offer
	if o == nil || o.Version != "1.8.3" || o.Tag != "v1.8.3" {
		t.Fatalf("offer = %+v, want v1.8.3: drafts and pre-releases are never offered", o)
	}
	if o.TargetKey != "linux-amd64" || o.Asset.Name != "GobboNet-1_8_3-update.zip" || o.Member != "GobboNet/linux-amd64/gobbonet" {
		t.Errorf("download = %s %s %s", o.TargetKey, o.Asset.Name, o.Member)
	}
	if o.Asset.SHA256() != updatetest.Sum(updatetest.UpdateZip(program("1.8.3-go-ccccccc"))) {
		t.Error("the offer does not carry the SHA-256 GitHub lists")
	}
	for _, tag := range []string{"v1.9.0", "v1.8.4", "v1.8.3", "v1.8.2"} {
		if n := srv.Hits("/download/" + tag + "/GobboNet-" + strings.ReplaceAll(strings.TrimPrefix(tag, "v"), ".", "_") + "-update.zip"); n != 0 {
			t.Errorf("a check downloaded %s's ZIP", tag)
		}
	}
	if w := check(t, srv, cur181, "windows-amd64").Offer; w == nil || w.Member != "GobboNet/gobbonet.exe" {
		t.Errorf("windows: %+v", w)
	}
	if a := check(t, srv, cur181, "appimage-amd64").Offer; a == nil || a.Asset.Name != "GobboNet-1.8.3go.abc-1-x86_64.AppImage" || a.Member != "" {
		t.Errorf("appimage: %+v", a)
	}
}

func TestCheckNeverGoesBackwards(t *testing.T) {
	srv := updatetest.New(t, release("v1.8.2", "1.8.2-go-bbbbbbb"), release("v1.8.1", "1.8.1-go-aaaaaaa"),
		release("v1.8", "1.8.0-go-zzzzzzz"), release("1.7.6-Hotfix", "1.7.6-go-hhhhhhh"))
	if o := check(t, srv, cur182, "linux-amd64").Offer; o != nil {
		t.Errorf("1.8.2 was offered %s: the same release, or an older one, is never offered", o.Tag)
	}
	// A fix is a new number; the same number again is not offered, even
	// published later.
	srv.SetReleases(release("v1.8.2", "1.8.2-go-later"), release("1.8.2-Hotfix", "1.8.2-go-later2"))
	if o := check(t, srv, cur182, "linux-amd64").Offer; o != nil {
		t.Errorf("the same release number was offered again: %s", o.Tag)
	}
	// A tag that is not a release number is passed over.
	srv.SetReleases(updatetest.Release{Tag: "latest", Assets: release("v9.9.9", "9.9.9-go-x").Assets})
	if o := check(t, srv, cur182, "linux-amd64").Offer; o != nil {
		t.Errorf("a tag with no release number was offered: %+v", o)
	}
	// Compared as numbers.
	srv.SetReleases(release("v1.10.0", "1.10.0-go-x"))
	if o := check(t, srv, update.Build{Version: "1.9.9", Build: "1.9.9-go-a"}, "linux-amd64").Offer; o == nil || o.Version != "1.10.0" {
		t.Errorf("1.10.0 above 1.9.9: %+v", o)
	}
}

// The ZIP is found by its name, so the files as they are really uploaded are
// found: the v1.8.1 release's was renamed.
func TestCheckFindsTheZipAsReleasesNameIt(t *testing.T) {
	zip := updatetest.UpdateZip(program("1.8.2-go-b"))
	big := append(append([]byte{}, zip...), make([]byte, 4096)...)
	cases := []struct {
		name   string
		assets map[string][]byte
		want   string
	}{
		{"as v1.8.1 has it", map[string][]byte{"GobboNet-1_8_2-update-08-version-1.8.2.zip": zip, "GobboNetSetup-1_8_2-f212b3c.exe": []byte("x")}, "GobboNet-1_8_2-update-08-version-1.8.2.zip"},
		{"as make-zip.sh names it", map[string][]byte{"GobboNet-1_8_2-update.zip": zip}, "GobboNet-1_8_2-update.zip"},
		{"the full ZIP alone", map[string][]byte{"GobboNet-1_8_2.zip": big}, "GobboNet-1_8_2.zip"},
		{"the update ZIP over the full one", map[string][]byte{"GobboNet-1_8_2.zip": zip, "GobboNet-1_8_2-update.zip": big}, "GobboNet-1_8_2-update.zip"},
		{"not a one-platform archive", map[string][]byte{"gobbonet-1.8.2-go-abc-linux-amd64.zip": zip, "GobboNet-1_8_2.zip": big}, "GobboNet-1_8_2.zip"},
		{"not someone else's ZIP", map[string][]byte{"models.zip": zip}, ""},
	}
	for _, c := range cases {
		srv := updatetest.New(t, updatetest.Release{Tag: "v1.8.2", Assets: c.assets})
		o := check(t, srv, cur181, "windows-amd64").Offer
		if o == nil {
			t.Errorf("%s: no offer", c.name)
			continue
		}
		if o.Asset.Name != c.want {
			t.Errorf("%s: took %q, want %q", c.name, o.Asset.Name, c.want)
		}
	}
}

// Only what GitHub lists as a complete file of GobboNet's own releases, with
// its SHA-256, is taken.
func TestCheckTakesOnlyWhatGitHubVouchesFor(t *testing.T) {
	name := "GobboNet-1_8_2-update.zip"
	cases := []struct {
		why    string
		change func(*updatetest.Release)
		note   string
	}{
		{"no SHA-256 listed", func(r *updatetest.Release) { r.Digest = map[string]string{name: ""} }, "no SHA-256"},
		{"a SHA-256 that is not one", func(r *updatetest.Release) { r.Digest = map[string]string{name: "sha256:abc"} }, "no SHA-256"},
		{"another kind of digest", func(r *updatetest.Release) { r.Digest = map[string]string{name: "md5:" + strings.Repeat("a", 32)} }, "no SHA-256"},
		{"an upload that did not finish", func(r *updatetest.Release) { r.State = map[string]string{name: "starter"} }, "no GobboNet ZIP"},
		{"a file somewhere else", func(r *updatetest.Release) {
			r.URLOverride = map[string]string{name: "https://github.com/someone/else/releases/download/v1.8.2/" + name}
		}, "not one of GobboNet's release files"},
	}
	for _, c := range cases {
		r := release("v1.8.2", "1.8.2-go-b")
		c.change(&r)
		srv := updatetest.New(t, r)
		res := check(t, srv, cur181, "linux-amd64")
		if res.Offer == nil || res.Offer.TargetKey != "" {
			t.Errorf("%s: installable: %+v", c.why, res.Offer)
			continue
		}
		if !strings.Contains(strings.Join(res.Notes, " | "), c.note) {
			t.Errorf("%s: notes %v, want one saying %q", c.why, res.Notes, c.note)
		}
	}
}

func TestDownloadsAreGobboNetsReleaseFiles(t *testing.T) {
	list := update.DefaultReleasesURL
	good := []string{
		"https://github.com/ElodineOfficial/GobboNet/releases/download/v1.8.1/GobboNet-1_8_1-update-08-version-1.8.1.zip",
		"https://github.com/elodineofficial/gobbonet/releases/download/v1.8.2/GobboNet-1_8_2-update.zip",
		"https://github.com/ElodineOfficial/GobboNet/releases/download/v1.8.1/gobbonet_1.8.1%2Bgo.f212b3c-1_amd64.deb",
	}
	for _, u := range good {
		if err := update.AllowedAsset(u, list); err != nil {
			t.Errorf("%s: %v", u, err)
		}
	}
	bad := []string{
		"https://github.com/someone/gobbonet/releases/download/v1.8.2/x.zip",
		"https://github.com/ElodineOfficial/gobbonet-fork/releases/download/v1.8.2/x.zip",
		"https://github.com/ElodineOfficial/gobbonet/releases/download/../../../someone/x.zip",
		"https://github.com/ElodineOfficial/gobbonet/releases/download/v1.8.2/sub/x.zip",
		"https://github.com/ElodineOfficial/gobbonet/releases/download/x.zip",
		"https://github.com/ElodineOfficial/gobbonet/raw/main/x.zip",
		"http://github.com/ElodineOfficial/gobbonet/releases/download/v1.8.2/x.zip",
		"https://github.com:8443/ElodineOfficial/gobbonet/releases/download/v1.8.2/x.zip",
		"https://github.com.evil.example/ElodineOfficial/gobbonet/releases/download/v1.8.2/x.zip",
		"https://evil.example/ElodineOfficial/gobbonet/releases/download/v1.8.2/x.zip",
		"https://objects.githubusercontent.com/x.zip",
		"http://127.0.0.1:9/download/v1.8.2/x.zip",
	}
	for _, u := range bad {
		if err := update.AllowedAsset(u, list); err == nil {
			t.Errorf("%s was allowed", u)
		}
	}
	// A list on this machine (the tests') allows files on the same machine
	// and port, and nothing else.
	if err := update.AllowedAsset("http://127.0.0.1:5000/download/v1/x.zip", "http://127.0.0.1:5000/releases"); err != nil {
		t.Error(err)
	}
	if err := update.AllowedAsset("http://127.0.0.1:5001/download/v1/x.zip", "http://127.0.0.1:5000/releases"); err == nil {
		t.Error("another port on this machine was allowed")
	}
}

func TestTheReleaseListIsGobboNetsOwn(t *testing.T) {
	for _, u := range []string{
		update.DefaultReleasesURL,
		"https://api.github.com/repos/ElodineOfficial/GobboNet/releases",
		"https://API.GITHUB.COM/repos/elodineofficial/gobbonet/releases/?per_page=5",
		"http://127.0.0.1:5000/releases", "http://localhost:5000/anything",
	} {
		if err := update.AllowedReleasesURL(u); err != nil {
			t.Errorf("%s: %v", u, err)
		}
	}
	for _, u := range []string{
		"https://api.github.com/repos/someone/gobbonet/releases",
		"https://api.github.com/repos/ElodineOfficial/gobbonet/releases/latest",
		"https://api.github.com/repos/ElodineOfficial/gobbonet/tags",
		"http://api.github.com/repos/ElodineOfficial/gobbonet/releases",
		"https://example.com/releases",
		"https://mirror.example/repos/ElodineOfficial/gobbonet/releases",
		"not a url",
	} {
		if err := update.AllowedReleasesURL(u); err == nil {
			t.Errorf("%s was allowed as the release list", u)
		}
		if _, err := update.NewClient(u); err == nil {
			t.Errorf("NewClient(%s) made a client", u)
		}
	}
}

// One that installs here beats a higher one that cannot; a newer release with
// nothing for this install is still offered, to link its page.
func TestCheckPrefersAReleaseThatInstallsHere(t *testing.T) {
	bare := updatetest.Release{Tag: "v1.8.3", Assets: map[string][]byte{"GobboNetSetup-1_8_3.exe": []byte("installer")}}
	srv := updatetest.New(t, bare, release("v1.8.2", "1.8.2-go-b"))
	res := check(t, srv, cur181, "linux-amd64")
	if res.Offer == nil || res.Offer.Version != "1.8.2" || res.Offer.TargetKey == "" {
		t.Errorf("offer = %+v, want the installable 1.8.2", res.Offer)
	}
	if !strings.Contains(strings.Join(res.Notes, " "), "v1.8.3: it has no GobboNet ZIP") {
		t.Errorf("notes = %v", res.Notes)
	}
	srv.SetReleases(bare)
	res = check(t, srv, cur181, "linux-amd64")
	if res.Offer == nil || res.Offer.Version != "1.8.3" || res.Offer.TargetKey != "" {
		t.Errorf("offer = %+v, want 1.8.3 with nothing to install", res.Offer)
	}
	if o := check(t, srv, cur181, "linux-arm64").Offer; o == nil || o.TargetKey != "" {
		t.Errorf("a platform no release file serves: %+v", o)
	}
}

func TestCheckErrors(t *testing.T) {
	srv := updatetest.New(t)
	srv.Status = http.StatusForbidden
	if _, err := srv.Checker().Check(context.Background(), cur181, "linux-amd64"); err == nil || !strings.Contains(err.Error(), "limiting") {
		t.Errorf("rate limited: %v", err)
	}
	if _, err := (&update.Checker{}).Check(context.Background(), cur181, "linux-amd64"); !errors.Is(err, update.ErrOff) {
		t.Errorf("no URL: %v, want ErrOff", err)
	}
	dev := update.Build{Version: "dev", Build: "dev"}
	srv.Status = 0
	srv.SetReleases(release("v9.0.0", "9.0.0-go-x"))
	if res := check(t, srv, dev, "linux-amd64"); res.Offer != nil {
		t.Error("a dev build was offered an update")
	}
}

// Every request, and every redirect, stays on GitHub or the list's own host.
func TestRequestsStayOnAllowedHosts(t *testing.T) {
	evil := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.Write([]byte("[]")) }))
	defer evil.Close()
	evilURL := strings.Replace(evil.URL, "127.0.0.1", "localhost", 1)
	redirector := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Redirect(w, r, "https://evil.example/releases", http.StatusFound)
	}))
	defer redirector.Close()
	c := &update.Checker{ReleasesURL: redirector.URL + "/releases",
		Client: update.GuardClient(redirector.Client(), redirector.URL+"/releases")}
	if _, err := c.Check(context.Background(), cur181, "linux-amd64"); err == nil || !strings.Contains(err.Error(), "evil.example") {
		t.Errorf("a redirect off the allowed hosts: %v", err)
	}
	// A download named by a list on one host, from another host, is refused.
	client := update.GuardClient(evil.Client(), "http://127.0.0.1:1/releases")
	if _, err := client.Get(evilURL + "/x"); err == nil {
		t.Error("a request to a host that is neither GitHub nor the list's was let through")
	}
}

// --- installing ----------------------------------------------------------------

func installFixture(t *testing.T, tag, build string) (*updatetest.Server, string, *update.Offer) {
	t.Helper()
	srv := updatetest.New(t, release(tag, build))
	res := check(t, srv, cur181, "linux-amd64")
	if res.Offer == nil || res.Offer.TargetKey == "" {
		t.Fatalf("no offer: %+v", res)
	}
	exe := filepath.Join(t.TempDir(), "gobbonet")
	if err := os.WriteFile(exe, []byte("old program"), 0o755); err != nil {
		t.Fatal(err)
	}
	return srv, exe, res.Offer
}

func stampSays(build string) func(context.Context, string) (update.Stamp, error) {
	return func(context.Context, string) (update.Stamp, error) {
		v := build
		if i := strings.Index(build, "-go-"); i > 0 {
			v = build[:i]
		}
		return update.Stamp{Version: v, Build: build, Serial: 2000, GOOS: runtime.GOOS, GOARCH: runtime.GOARCH}, nil
	}
}

func place(exe string) update.Place {
	return update.Place{Kind: update.KindFile, Path: exe, Target: "linux-amd64"}
}

func TestInstallReplacesTheProgram(t *testing.T) {
	srv, exe, offer := installFixture(t, "v1.8.2", "1.8.2-go-bbbbbbb")
	var stages []string
	in := &update.Installer{Client: srv.GuardedClient(), WorkDir: t.TempDir(),
		Smoke:    stampSays("1.8.2-go-bbbbbbb"),
		Progress: func(stage string, done, total int64) { stages = append(stages, stage) }}
	got, err := in.Install(context.Background(), cur181, offer, place(exe))
	if err != nil {
		t.Fatal(err)
	}
	if got.Build.Build != "1.8.2-go-bbbbbbb" {
		t.Errorf("installed %+v", got.Build)
	}
	if b, _ := os.ReadFile(exe); !bytes.Equal(b, program("1.8.2-go-bbbbbbb")) {
		t.Errorf("the program is %q, want the one from the ZIP", b)
	}
	if b, _ := os.ReadFile(got.Old); string(b) != "old program" {
		t.Errorf("the old program should be kept beside it until the next start, at %s", got.Old)
	}
	if fi, _ := os.Stat(exe); runtime.GOOS != "windows" && fi.Mode().Perm()&0o100 == 0 {
		t.Error("the new program is not executable")
	}
	if !strings.Contains(strings.Join(stages, ","), update.StageInstalling) {
		t.Errorf("progress stages: %v", stages)
	}
	removed, left := update.CleanupOld(exe)
	if len(removed) != 1 || len(left) != 0 {
		t.Errorf("CleanupOld removed %v, left %v", removed, left)
	}
}

func TestInstallAnAppImage(t *testing.T) {
	srv := updatetest.New(t, release("v1.8.2", "1.8.2-go-bbbbbbb"))
	res := check(t, srv, cur181, "appimage-amd64")
	if res.Offer == nil || res.Offer.TargetKey == "" {
		t.Fatal(res)
	}
	img := filepath.Join(t.TempDir(), "GobboNet.AppImage")
	os.WriteFile(img, []byte("old program"), 0o755)
	in := &update.Installer{Client: srv.GuardedClient(), WorkDir: t.TempDir(), Smoke: stampSays("1.8.2-go-bbbbbbb")}
	if _, err := in.Install(context.Background(), cur181, res.Offer,
		update.Place{Kind: update.KindAppImage, Path: img, Target: "appimage-amd64"}); err != nil {
		t.Fatal(err)
	}
	if b, _ := os.ReadFile(img); !bytes.Equal(b, program("1.8.2-go-bbbbbbb")) {
		t.Errorf("the AppImage is %q", b)
	}
}

func TestInstallKeepsTheOldProgramWhenACheckFails(t *testing.T) {
	cases := map[string]struct {
		change func(*update.Offer, *update.Installer, *update.Build)
		says   string
	}{
		"the download is not the file GitHub lists": {func(o *update.Offer, in *update.Installer, c *update.Build) {
			o.Asset.Digest = "sha256:" + strings.Repeat("0", 64)
		}, "does not match the SHA-256 GitHub lists"},
		"GitHub lists no SHA-256":      {func(o *update.Offer, in *update.Installer, c *update.Build) { o.Asset.Digest = "" }, "no SHA-256"},
		"the download is another size": {func(o *update.Offer, in *update.Installer, c *update.Build) { o.Asset.Size-- }, "GitHub lists"},
		"the program is another release than the tag": {func(o *update.Offer, in *update.Installer, c *update.Build) {
			in.Smoke = stampSays("1.8.3-go-bbbbbbb")
		}, "holds GobboNet 1.8.3-go-bbbbbbb, not 1.8.2"},
		"the program is not newer than this one": {func(o *update.Offer, in *update.Installer, c *update.Build) { *c = cur182 }, "not newer"},
		"the program will not start": {func(o *update.Offer, in *update.Installer, c *update.Build) {
			in.Smoke = func(context.Context, string) (update.Stamp, error) {
				return update.Stamp{}, errors.New("exec format error")
			}
		}, "would not start"},
		"the program is for another platform": {func(o *update.Offer, in *update.Installer, c *update.Build) {
			in.Smoke = func(ctx context.Context, p string) (update.Stamp, error) {
				s, _ := stampSays("1.8.2-go-bbbbbbb")(ctx, p)
				s.GOOS = "plan9"
				return s, nil
			}
		}, "plan9"},
		"the ZIP lacks the program": {func(o *update.Offer, in *update.Installer, c *update.Build) { o.Member = "GobboNet/elsewhere" }, "no GobboNet/elsewhere"},
	}
	for name, c := range cases {
		srv, exe, offer := installFixture(t, "v1.8.2", "1.8.2-go-bbbbbbb")
		o := *offer
		cur := cur181
		in := &update.Installer{Client: srv.GuardedClient(), WorkDir: t.TempDir(), Smoke: stampSays("1.8.2-go-bbbbbbb")}
		c.change(&o, in, &cur)
		_, err := in.Install(context.Background(), cur, &o, place(exe))
		if err == nil {
			t.Errorf("%s: installed anyway", name)
			continue
		}
		if !strings.Contains(err.Error(), c.says) {
			t.Errorf("%s: %v, want it to say %q", name, err, c.says)
		}
		if b, _ := os.ReadFile(exe); string(b) != "old program" {
			t.Errorf("%s: the old program was replaced", name)
		}
		entries, _ := os.ReadDir(filepath.Dir(exe))
		if len(entries) != 1 {
			var names []string
			for _, e := range entries {
				names = append(names, e.Name())
			}
			t.Errorf("%s: left behind %v", name, names)
		}
	}
}

func TestInstallRefusesAnInstallItCannotDo(t *testing.T) {
	srv, exe, offer := installFixture(t, "v1.8.2", "1.8.2-go-bbbbbbb")
	in := &update.Installer{Client: srv.GuardedClient(), WorkDir: t.TempDir(), Smoke: stampSays("1.8.2-go-bbbbbbb")}
	pkg := update.Place{Kind: update.KindPackage, Path: exe, Target: "linux-amd64", Reason: "installed by a package"}
	if _, err := in.Install(context.Background(), cur181, offer, pkg); err == nil {
		t.Error("a package-managed program was replaced")
	}
	win := update.Place{Kind: update.KindFile, Path: exe, Target: "windows-amd64"}
	if _, err := in.Install(context.Background(), cur181, offer, win); err == nil {
		t.Error("a linux download was installed over a windows program")
	}
	if _, err := in.Install(context.Background(), cur181, &update.Offer{Version: "1.8.2"}, place(exe)); err == nil {
		t.Error("an offer with no download was installed")
	}
}

// Try is everything but the swap, and leaves nothing behind.
func TestTryChecksWithoutInstalling(t *testing.T) {
	srv, exe, offer := installFixture(t, "v1.8.2", "1.8.2-go-bbbbbbb")
	work := t.TempDir()
	in := &update.Installer{Client: srv.GuardedClient(), WorkDir: work, Smoke: stampSays("1.8.2-go-bbbbbbb")}
	st, err := in.Try(context.Background(), cur181, offer)
	if err != nil || st.Build != "1.8.2-go-bbbbbbb" {
		t.Fatalf("%+v %v", st, err)
	}
	if b, _ := os.ReadFile(exe); string(b) != "old program" {
		t.Error("Try replaced the program")
	}
	if entries, _ := os.ReadDir(work); len(entries) != 0 {
		t.Errorf("Try left %d files in its work folder", len(entries))
	}
	o := *offer
	o.Asset.Digest = "sha256:" + strings.Repeat("1", 64)
	if _, err := in.Try(context.Background(), cur181, &o); err == nil {
		t.Error("Try passed a download GitHub does not list")
	}
}

func TestPlace(t *testing.T) {
	yes := func(string) bool { return true }
	no := func(string) bool { return false }
	cases := []struct {
		name                   string
		goos, exe, img, appdir string
		writable               func(string) bool
		kind, target           string
	}{
		{"the Windows ZIP or installer", "windows", `C:\Users\me\AppData\Local\GobboNet\gobbonet.exe`, "", "", yes, update.KindFile, "windows-amd64"},
		{"a folder that cannot be written", "windows", `C:\Program Files\GobboNet\gobbonet.exe`, "", "", no, update.KindReadOnly, "windows-amd64"},
		{"the Linux ZIP", "linux", "/home/me/GobboNet/linux-amd64/gobbonet", "", "", yes, update.KindFile, "linux-amd64"},
		{"a .deb or .rpm", "linux", "/usr/lib/gobbonet/gobbonet", "", "", yes, update.KindPackage, "linux-amd64"},
		{"an AppImage", "linux", "/tmp/.mount_GobboX/usr/lib/gobbonet/gobbonet", "/home/me/Apps/GobboNet.AppImage", "/tmp/.mount_GobboX", yes, update.KindAppImage, "appimage-amd64"},
		{"another AppImage's variables", "linux", "/home/me/GobboNet/linux-amd64/gobbonet", "/home/me/Apps/Terminal.AppImage", "/tmp/.mount_Term", yes, update.KindFile, "linux-amd64"},
	}
	for _, c := range cases {
		p := update.LocateFor(c.goos, "amd64", c.exe, c.img, c.appdir, c.writable)
		if p.Kind != c.kind || p.Target != c.target {
			t.Errorf("%s: %s/%s, want %s/%s", c.name, p.Kind, p.Target, c.kind, c.target)
		}
		if (p.Kind == update.KindFile || p.Kind == update.KindAppImage) != p.CanInstall() {
			t.Errorf("%s: CanInstall = %v", c.name, p.CanInstall())
		}
		if !p.CanInstall() && p.Reason == "" {
			t.Errorf("%s: no reason given", c.name)
		}
	}
	if p := update.LocateFor("linux", "amd64", "/tmp/.mount_X/usr/lib/gobbonet/gobbonet", "/home/me/G.AppImage", "/tmp/.mount_X", yes); p.Path != "/home/me/G.AppImage" {
		t.Errorf("an AppImage update replaces the .AppImage file, not %s", p.Path)
	}
}

func TestDownloadStalls(t *testing.T) {
	restore := update.SetStallTimeout(200 * time.Millisecond)
	defer restore()
	block := make(chan struct{})
	slow := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Length", "100")
		w.Write([]byte("x"))
		w.(http.Flusher).Flush()
		<-block
	}))
	defer slow.Close()
	defer close(block)
	exe := filepath.Join(t.TempDir(), "gobbonet")
	os.WriteFile(exe, []byte("old program"), 0o755)
	o := &update.Offer{Version: "1.8.2", Tag: "v1.8.2", TargetKey: "linux-amd64", Member: "GobboNet/linux-amd64/gobbonet",
		Asset: update.Asset{Name: "x.zip", URL: slow.URL + "/x", Size: 100, Digest: "sha256:" + strings.Repeat("a", 64)}}
	in := &update.Installer{Client: update.GuardClient(slow.Client(), slow.URL), WorkDir: t.TempDir()}
	_, err := in.Install(context.Background(), cur181, o, place(exe))
	if err == nil || !strings.Contains(err.Error(), "stalled") {
		t.Errorf("err = %v, want a stall", err)
	}
}

func TestNewPathKeepsExeLast(t *testing.T) {
	if got := update.NewPathFor(filepath.Join("dir", "gobbonet.exe")); got != filepath.Join("dir", "gobbonet.new.exe") {
		t.Errorf("windows: %s", got)
	}
	if got := update.NewPathFor(filepath.Join("dir", "gobbonet")); got != filepath.Join("dir", "gobbonet.new") {
		t.Errorf("linux: %s", got)
	}
	dir := t.TempDir()
	exe := filepath.Join(dir, "gobbonet.exe")
	for _, n := range []string{"gobbonet.exe", "gobbonet.new.exe", "gobbonet.exe.old", "gobbonet.exe.old-123", "gobbonet.exe.keep"} {
		os.WriteFile(filepath.Join(dir, n), []byte("x"), 0o644)
	}
	removed, left := update.CleanupOld(exe)
	if len(removed) != 3 || len(left) != 0 {
		t.Errorf("CleanupOld removed %v, left %v", removed, left)
	}
	if _, err := os.Stat(exe); err != nil {
		t.Error("CleanupOld removed the program itself")
	}
	if _, err := os.Stat(filepath.Join(dir, "gobbonet.exe.keep")); err != nil {
		t.Error("CleanupOld removed a file that is not its own")
	}
}

func TestSwapPutsTheOldProgramBack(t *testing.T) {
	dir := t.TempDir()
	exe := filepath.Join(dir, "gobbonet")
	os.WriteFile(exe, []byte("old program"), 0o755)
	if _, err := update.Swap(exe, filepath.Join(dir, "missing.new")); err == nil {
		t.Fatal("a swap with nothing to put in place succeeded")
	}
	if b, _ := os.ReadFile(exe); string(b) != "old program" {
		t.Error("the old program was not moved back")
	}
}
