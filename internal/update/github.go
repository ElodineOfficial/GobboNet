package update

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"path"
	"regexp"
	"strconv"
	"strings"
	"time"
)

// DefaultReleasesURL is GitHub's list of GobboNet releases. Deliberately the
// only place it appears; config.toml's update_releases_url defaults to it.
const DefaultReleasesURL = "https://api.github.com/repos/ElodineOfficial/gobbonet/releases?per_page=20"

// ReleasesPage is where a person downloads a release by hand.
const ReleasesPage = "https://github.com/ElodineOfficial/gobbonet/releases"

// The only place an update comes from (1.8.2): this repository's releases on
// GitHub. The release list must be its list, and every download one of its
// files; GitHub's own address for a file is
// https://github.com/<owner>/<repo>/releases/download/<tag>/<name>.
const (
	releasesPath = "/repos/elodineofficial/gobbonet/releases"
	downloadPath = "/elodineofficial/gobbonet/releases/download/"
)

// maxReleaseListBytes caps the release list. Each release carries its notes,
// which are the bulk of it.
const maxReleaseListBytes = 8 << 20

// Bounds on what is downloaded: an AppImage with the engine inside is the
// largest asset, at a few hundred MB; the program file itself is about 20 MB.
const (
	maxAssetBytes  = 1 << 30
	maxMemberBytes = 256 << 20
)

var sha256Re = regexp.MustCompile(`^[0-9a-f]{64}$`)

// Release is the part of a GitHub release this uses.
type Release struct {
	TagName     string  `json:"tag_name"`
	Name        string  `json:"name"`
	Draft       bool    `json:"draft"`
	Prerelease  bool    `json:"prerelease"`
	HTMLURL     string  `json:"html_url"`
	PublishedAt string  `json:"published_at"`
	Assets      []Asset `json:"assets"`
}

// Asset is one file attached to a release.
type Asset struct {
	Name string `json:"name"`
	URL  string `json:"browser_download_url"`
	Size int64  `json:"size"`
	// Digest is "sha256:<hex>", which GitHub works out itself when a file is
	// uploaded and lists with it.
	Digest string `json:"digest"`
	// State is "uploaded" once a file is complete; GitHub lists an upload
	// that is still going, or that failed, as something else.
	State string `json:"state"`
}

// SHA256 is the SHA-256 GitHub lists for the file, in hex, or "" when it
// lists none.
func (a Asset) SHA256() string {
	d := strings.ToLower(strings.TrimSpace(a.Digest))
	h, ok := strings.CutPrefix(d, "sha256:")
	if !ok || !sha256Re.MatchString(h) {
		return ""
	}
	return h
}

// Offer is a release this build may update to.
type Offer struct {
	// Version is the release number its tag names: "1.8.3" for v1.8.3.
	Version   string
	Tag       string
	Title     string
	PageURL   string
	Published string
	// TargetKey, Asset and Member are this install's download: the file
	// attached to the release, and the program's path inside it when it is a
	// ZIP (empty for an AppImage, which is the program). All empty when the
	// release has nothing this install can take.
	TargetKey string
	Asset     Asset
	Member    string
}

// Result is one check.
type Result struct {
	Current Build
	// Offer is the release to update to, or nil when this build is current.
	Offer *Offer
	// Notes are newer releases that cannot be installed here, and why, for
	// the page to mention.
	Notes   []string
	Checked time.Time
}

// Checker asks GobboNet's release list for a newer release.
type Checker struct {
	// ReleasesURL is GitHub's release list (DefaultReleasesURL). A list on
	// this machine is allowed too, which is what the tests use.
	ReleasesURL string
	// Client is replaced in tests; nil means one built by NewClient.
	Client *http.Client
}

// ErrOff is a check with no release list to ask.
var ErrOff = errors.New("update checks are switched off: update_releases_url is empty in config.toml")

// Check asks for the release list and picks the release this build may
// update to: the highest release number above this build's, from a release
// that is published (not a draft or a pre-release). target is this install's
// platform key (Place.Target). A newer release with nothing this install can
// take is still offered -- the page links its release page -- unless another
// newer one can be installed here.
func (c *Checker) Check(ctx context.Context, cur Build, target string) (*Result, error) {
	res := &Result{Current: cur, Checked: time.Now()}
	if strings.TrimSpace(c.ReleasesURL) == "" {
		return res, ErrOff
	}
	client := c.Client
	if client == nil {
		var err error
		if client, err = NewClient(c.ReleasesURL); err != nil {
			return res, err
		}
	}
	if !cur.Updatable() {
		return res, nil
	}
	releases, err := c.fetchReleases(ctx, client)
	if err != nil {
		return res, err
	}

	var best *Offer
	var bestBase []int
	for _, r := range releases {
		if r.Draft || r.Prerelease {
			continue
		}
		base, ok := ParseBase(r.TagName)
		if !ok || !Newer(cur, Build{Version: JoinBase(base), Build: r.TagName}) {
			continue
		}
		offer := &Offer{Version: JoinBase(base), Tag: r.TagName, Title: r.Name, PageURL: r.HTMLURL, Published: r.PublishedAt}
		if a, member, why := PickAsset(r, target); why != "" {
			res.Notes = append(res.Notes, r.TagName+": "+why)
		} else if err := allowedAsset(a.URL, c.ReleasesURL); err != nil {
			res.Notes = append(res.Notes, fmt.Sprintf("%s: %s is not one of GobboNet's release files on GitHub (%v)", r.TagName, a.Name, err))
		} else {
			offer.TargetKey, offer.Asset, offer.Member = target, a, member
		}
		// One that can be installed here beats a higher one that cannot;
		// between two alike, the higher release number.
		switch {
		case best == nil:
			best, bestBase = offer, base
		case (offer.TargetKey != "") != (best.TargetKey != ""):
			if offer.TargetKey != "" {
				best, bestBase = offer, base
			}
		case CompareBase(base, bestBase) > 0:
			best, bestBase = offer, base
		}
	}
	res.Offer = best
	return res, nil
}

// The program's path inside a GobboNet ZIP, by platform: the layout
// scripts/make-zip.sh writes.
var zipMembers = map[string]string{
	"windows-amd64": "GobboNet/gobbonet.exe",
	"linux-amd64":   "GobboNet/linux-amd64/gobbonet",
}

// PickAsset finds what an install on target takes from a release: for a
// program file, the GobboNet ZIP (the update ZIP when there is one: any ZIP
// starting "GobboNet" with "update" in its name, so a renamed one is still
// found) and the program's path in it; for an AppImage, the x86_64 AppImage.
// Only a file GitHub lists as complete and with its SHA-256 is taken. why is
// set when there is nothing to take.
func PickAsset(r Release, target string) (a Asset, member, why string) {
	var pick func(name string) (rank int, ok bool)
	switch {
	case zipMembers[target] != "":
		member = zipMembers[target]
		pick = func(name string) (int, bool) {
			if !strings.HasPrefix(name, "gobbonet") || !strings.HasSuffix(name, ".zip") {
				return 0, false
			}
			// scripts/build-release.sh's one-platform archives are laid out
			// differently, with no GobboNet/ folder.
			for _, p := range []string{"-windows-", "-linux-", "-darwin-"} {
				if strings.Contains(name, p) {
					return 0, false
				}
			}
			if strings.Contains(name, "update") {
				return 0, true
			}
			return 1, true // the full ZIP, with the engine: larger, same program
		}
	case target == "appimage-amd64":
		pick = func(name string) (int, bool) {
			return 0, strings.HasPrefix(name, "gobbonet") && strings.HasSuffix(name, ".appimage") &&
				(strings.Contains(name, "x86_64") || strings.Contains(name, "amd64"))
		}
	case target == "":
		return Asset{}, "", ""
	default:
		return Asset{}, "", "it has no download that updates this copy of GobboNet (" + target + ")"
	}
	found, bestRank := false, 0
	unlisted := ""
	for _, x := range r.Assets {
		rank, ok := pick(strings.ToLower(x.Name))
		if !ok || (x.State != "" && x.State != "uploaded") || x.Size <= 0 || x.Size > maxAssetBytes {
			continue
		}
		if x.SHA256() == "" {
			unlisted = x.Name
			continue
		}
		if !found || rank < bestRank || (rank == bestRank && x.Size < a.Size) {
			a, bestRank, found = x, rank, true
		}
	}
	switch {
	case found:
		return a, member, ""
	case unlisted != "":
		return Asset{}, "", "GitHub lists no SHA-256 for " + unlisted + ", so it is not installed from here"
	case target == "appimage-amd64":
		return Asset{}, "", "it has no AppImage"
	default:
		return Asset{}, "", "it has no GobboNet ZIP"
	}
}

// JoinBase writes a release number back out: [1 8 3] is "1.8.3".
func JoinBase(b []int) string {
	parts := make([]string, len(b))
	for i, n := range b {
		parts[i] = strconv.Itoa(n)
	}
	return strings.Join(parts, ".")
}

func (c *Checker) fetchReleases(ctx context.Context, client *http.Client) ([]Release, error) {
	body, status, err := get(ctx, client, c.ReleasesURL, maxReleaseListBytes, "application/vnd.github+json")
	if err != nil {
		return nil, fmt.Errorf("could not reach the release list: %v", err)
	}
	switch {
	case status == http.StatusForbidden || status == http.StatusTooManyRequests:
		return nil, errors.New("GitHub is limiting how often this network can ask for the release list. Try again in an hour")
	case status == http.StatusNotFound:
		return nil, fmt.Errorf("no release list at %s", redact(c.ReleasesURL))
	case status != http.StatusOK:
		return nil, fmt.Errorf("the release list answered HTTP %d", status)
	}
	var releases []Release
	if err := json.Unmarshal(body, &releases); err != nil {
		return nil, errors.New("the release list is not in GitHub's format")
	}
	return releases, nil
}

// get is one bounded GET. A body over max is an error rather than a cut.
func get(ctx context.Context, client *http.Client, u string, max int64, accept string) ([]byte, int, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, u, nil)
	if err != nil {
		return nil, 0, err
	}
	setHeaders(req, accept)
	resp, err := client.Do(req)
	if err != nil {
		return nil, 0, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		io.Copy(io.Discard, io.LimitReader(resp.Body, 64<<10))
		return nil, resp.StatusCode, nil
	}
	body, err := io.ReadAll(io.LimitReader(resp.Body, max+1))
	if err != nil {
		return nil, resp.StatusCode, err
	}
	if int64(len(body)) > max {
		return nil, resp.StatusCode, errors.New("the response is larger than expected")
	}
	return body, resp.StatusCode, nil
}

// setHeaders is the whole of what a request says. No version and nothing
// about the install, the same rule as the model catalogue's fetch
// (internal/catalog/fetch.go): GitHub requires a User-Agent, and the product
// name is all it gets.
func setHeaders(req *http.Request, accept string) {
	req.Header.Set("User-Agent", "GobboNet")
	if accept != "" {
		req.Header.Set("Accept", accept)
	}
}

// --- where requests may go --------------------------------------------------

// githubHosts are the hosts GitHub serves releases from: the API, the
// download links, and the storage those redirect to.
var githubHosts = []string{"api.github.com", "github.com"}

func hostAllowed(host string, extra string) bool {
	host = strings.ToLower(strings.TrimSuffix(host, "."))
	for _, h := range githubHosts {
		if host == h {
			return true
		}
	}
	if strings.HasSuffix(host, ".githubusercontent.com") {
		return true
	}
	return extra != "" && host == extra
}

func loopbackHost(host string) bool {
	if host == "localhost" {
		return true
	}
	ip := net.ParseIP(host)
	return ip != nil && ip.IsLoopback()
}

// allowedURL is where any request in a check or a download may go: GitHub,
// over https, or -- for a release list on this machine, which is what tests
// use -- that machine over plain http.
func allowedURL(raw, extraHost string) error {
	u, err := url.Parse(raw)
	if err != nil || u.Host == "" {
		return fmt.Errorf("%q is not an address", redact(raw))
	}
	host := strings.ToLower(u.Hostname())
	if !hostAllowed(host, extraHost) {
		return fmt.Errorf("%s is not GitHub, so nothing is fetched from it", host)
	}
	switch u.Scheme {
	case "https":
		return nil
	case "http":
		if loopbackHost(host) {
			return nil
		}
	}
	return fmt.Errorf("%s is not an https address", redact(raw))
}

// AllowedReleasesURL holds update_releases_url to GobboNet's own release
// list on GitHub (1.8.2): updates come from there or nowhere. A list on this
// machine is the one exception, for tests; whoever can put one there can
// already replace the program.
func AllowedReleasesURL(raw string) error {
	u, err := url.Parse(strings.TrimSpace(raw))
	if err != nil || u.Host == "" {
		return fmt.Errorf("%q is not an address", redact(raw))
	}
	if loopbackHost(strings.ToLower(u.Hostname())) && (u.Scheme == "http" || u.Scheme == "https") {
		return nil
	}
	if u.Scheme != "https" || !strings.EqualFold(u.Hostname(), "api.github.com") ||
		!strings.EqualFold(strings.TrimSuffix(u.Path, "/"), releasesPath) {
		return fmt.Errorf("it must be GobboNet's release list on GitHub, %s, or empty to switch the button off", DefaultReleasesURL)
	}
	return nil
}

// allowedAsset holds a download to GobboNet's own release files: GitHub's
// address for a file attached to one of its releases, or a file on the same
// machine as a test's release list.
func allowedAsset(raw, releasesURL string) error {
	u, err := url.Parse(raw)
	if err != nil || u.Host == "" {
		return errors.New("not an address")
	}
	if lu, err := url.Parse(releasesURL); err == nil && loopbackHost(strings.ToLower(lu.Hostname())) {
		if strings.EqualFold(u.Host, lu.Host) && (u.Scheme == "http" || u.Scheme == "https") {
			return nil
		}
		return errors.New("not on the same machine as the release list")
	}
	// <tag>/<name> after the prefix, and nothing that walks back out of it.
	clean := path.Clean(u.Path)
	rest, ok := strings.CutPrefix(strings.ToLower(clean), downloadPath)
	if u.Scheme != "https" || !strings.EqualFold(u.Hostname(), "github.com") || u.Port() != "" ||
		!ok || clean != u.Path || strings.Count(rest, "/") != 1 || strings.HasPrefix(rest, "/") || strings.HasSuffix(rest, "/") {
		return errors.New("not https://github.com/ElodineOfficial/gobbonet/releases/download/<tag>/<file>")
	}
	return nil
}

// extraHost is the one host besides GitHub's that requests may go to: the
// machine a test's release list is on.
func extraHost(releasesURL string) string {
	if u, err := url.Parse(releasesURL); err == nil && loopbackHost(strings.ToLower(u.Hostname())) {
		return strings.ToLower(u.Hostname())
	}
	return ""
}

// NewClient is the client every check and download goes through. The release
// list must be GobboNet's (AllowedReleasesURL); each request, and each
// redirect it is sent to, must pass allowedURL; the timeouts bound the parts
// that should be quick, and the body of a download is bounded by stallTimeout
// in install.go.
func NewClient(releasesURL string) (*http.Client, error) {
	if err := AllowedReleasesURL(releasesURL); err != nil {
		return nil, fmt.Errorf("update_releases_url: %v", err)
	}
	extra := extraHost(releasesURL)
	return &http.Client{
		Transport: &guardedTransport{extra: extra, next: &http.Transport{
			Proxy:                 http.ProxyFromEnvironment,
			DialContext:           (&net.Dialer{Timeout: 20 * time.Second, KeepAlive: 30 * time.Second}).DialContext,
			TLSHandshakeTimeout:   20 * time.Second,
			ResponseHeaderTimeout: 30 * time.Second,
			ForceAttemptHTTP2:     true,
			IdleConnTimeout:       60 * time.Second,
		}},
		CheckRedirect: func(req *http.Request, via []*http.Request) error {
			if len(via) >= 5 {
				return errors.New("too many redirects")
			}
			return allowedURL(req.URL.String(), extra)
		},
	}, nil
}

// GuardClient wraps a test server's client in the same rules.
func GuardClient(c *http.Client, releasesURL string) *http.Client {
	extra := extraHost(releasesURL)
	next := c.Transport
	if next == nil {
		next = http.DefaultTransport
	}
	return &http.Client{
		Transport: &guardedTransport{extra: extra, next: next},
		CheckRedirect: func(req *http.Request, via []*http.Request) error {
			if len(via) >= 5 {
				return errors.New("too many redirects")
			}
			return allowedURL(req.URL.String(), extra)
		},
		Timeout: c.Timeout,
	}
}

// guardedTransport refuses a request to anywhere allowedURL does not allow.
// On the transport rather than only in CheckRedirect, so the first request is
// held to it as well as every hop after.
type guardedTransport struct {
	extra string
	next  http.RoundTripper
}

func (g *guardedTransport) RoundTrip(req *http.Request) (*http.Response, error) {
	if err := allowedURL(req.URL.String(), g.extra); err != nil {
		return nil, err
	}
	return g.next.RoundTrip(req)
}

// redact drops a query string, which is where a token in a mirror's address
// would be.
func redact(raw string) string {
	if i := strings.IndexByte(raw, '?'); i >= 0 {
		return raw[:i]
	}
	return raw
}
