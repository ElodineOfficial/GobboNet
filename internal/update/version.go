// Package update finds a newer GobboNet on GitHub and installs it: the CHECK
// FOR UPDATES and UPDATE NOW buttons in ABOUT (1.8.0; 1.8.2 as below).
//
// WHERE IT COMES FROM. GobboNet's own releases on GitHub, ElodineOfficial/
// gobbonet, and nowhere else (1.8.2). The release list must be that
// repository's (AllowedReleasesURL), and a download must be GitHub's address
// for a file attached to one of its releases, over https; every redirect
// stays on GitHub's hosts. Drafts and pre-releases are never offered.
//
// WHAT IS CHECKED. GitHub works out a SHA-256 for every file uploaded to a
// release and lists it with the file; the download must be exactly that file,
// its size and its SHA-256, or it is thrown away. The program taken from it
// must then start on this machine and report the release number the
// release's tag names, newer than the one running; only then is it put in
// place. So what is installed is what the maintainer uploaded to GobboNet's
// releases. Getting something else onto a PC through this means getting into
// that GitHub account, which two-factor sign-in guards.
//
// (Up to 1.8.1 a release also needed an update file signed with a key built
// into the program. A lost key meant no install could ever update itself, and
// no release ever carried one, so the button never offered anything. Those
// builds still want it; they are updated to 1.8.2 by hand, once.)
//
// NEVER BACKWARDS. Only a release with a higher number than the running one
// is offered: a fix is a new number (1.8.3), not the same number again. An
// older release is never offered, whatever its date, and neither is the
// build already running.
//
// NOTHING HAPPENS ON ITS OWN. The release list is asked for only when someone
// presses CHECK FOR UPDATES, as a plain GET that carries nothing about the
// install -- the version comparison happens here, not on GitHub's side.
package update

import (
	"strconv"
	"strings"

	"github.com/ElodineOfficial/GobboNet/internal/version"
)

// Build identifies one build: its release number, its full stamp, and its
// serial (version.Serial).
type Build struct {
	// Version is the release number alone: "1.8.0".
	Version string `json:"version"`
	// Build is the full stamp: "1.8.0-go-abc1234".
	Build string `json:"build"`
	// Serial is the build's commit time in Unix seconds; 0 when unknown.
	Serial int64 `json:"serial"`
}

// Current is the build that is running.
func Current() Build {
	return Build{Version: version.Release(), Build: version.String(), Serial: version.SerialNumber()}
}

// maxBaseParts bounds a release number. Ours have three parts; four leaves
// room, and a bound stops a hostile string being a long number of zeros.
const maxBaseParts = 4

// ParseBase reads a release number such as "1.8.0" or "v1.8.0". Every part
// must be a plain number. A suffix after a dash or a plus ("1.7.6-Hotfix",
// "1.8.0-go-abc1234") is ignored, so a tag and a build stamp both parse to the
// release they name.
func ParseBase(s string) ([]int, bool) {
	s = strings.TrimSpace(s)
	s = strings.TrimPrefix(strings.TrimPrefix(s, "v"), "V")
	if i := strings.IndexAny(s, "-+ "); i >= 0 {
		s = s[:i]
	}
	if s == "" {
		return nil, false
	}
	parts := strings.Split(s, ".")
	if len(parts) > maxBaseParts {
		return nil, false
	}
	out := make([]int, len(parts))
	for i, p := range parts {
		if p == "" || len(p) > 6 {
			return nil, false
		}
		for _, c := range p {
			if c < '0' || c > '9' {
				return nil, false
			}
		}
		n, err := strconv.Atoi(p)
		if err != nil {
			return nil, false
		}
		out[i] = n
	}
	return out, true
}

// CompareBase orders two release numbers: -1, 0 or 1. Missing parts count as
// zero, so 1.8 and 1.8.0 are the same release.
func CompareBase(a, b []int) int {
	n := len(a)
	if len(b) > n {
		n = len(b)
	}
	for i := 0; i < n; i++ {
		var x, y int
		if i < len(a) {
			x = a[i]
		}
		if i < len(b) {
			y = b[i]
		}
		switch {
		case x < y:
			return -1
		case x > y:
			return 1
		}
	}
	return 0
}

// Updatable reports whether a build can be compared with a release at all. An
// unstamped "dev" build cannot: it has no release number, and replacing a
// developer's own build with a download is never what they meant.
func (b Build) Updatable() bool {
	if b.Build == "" || b.Build == "dev" {
		return false
	}
	_, ok := ParseBase(b.Version)
	return ok
}

// Newer is the rule: cand may replace cur only if its release number is
// higher. Never an older release, and never the same release again: a fix is
// a new number (1.8.2). Up to 1.8.1 the same number from a later commit was a
// hotfix, which took the signed update file's serial to tell apart; without
// the update file nothing says which of two builds of one release is later
// before it is downloaded.
func Newer(cur, cand Build) bool {
	cb, ok := ParseBase(cur.Version)
	if !ok || !cur.Updatable() {
		return false
	}
	nb, ok := ParseBase(cand.Version)
	return ok && cand.Build != "" && CompareBase(nb, cb) > 0
}
