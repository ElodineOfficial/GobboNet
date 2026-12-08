// Package updatetest is a fake GitHub release list for the update button's
// tests: releases and the files attached to them, with the SHA-256 GitHub
// lists for each, served from this machine.
package updatetest

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"sort"
	"strings"
	"sync"
	"testing"

	"github.com/ElodineOfficial/GobboNet/internal/update"
)

// Release is one release in the list.
type Release struct {
	Tag        string
	Prerelease bool
	Draft      bool
	// Assets are the files attached, by name.
	Assets map[string][]byte
	// Digest replaces what the list says a file's SHA-256 is; "" lists none.
	Digest map[string]string
	// SizeOverride reports a file's size as this in the list.
	SizeOverride map[string]int64
	// URLOverride lists a file at another address.
	URLOverride map[string]string
	// State lists a file as something other than "uploaded".
	State map[string]string
}

// Server serves the list at /releases and the files at /download/<tag>/<name>.
type Server struct {
	*httptest.Server

	mu       sync.Mutex
	releases []Release
	hits     map[string]int
	// Status, when set, is the list's answer instead of 200.
	Status int
}

// New starts a server, closed with the test.
func New(t testing.TB, releases ...Release) *Server {
	t.Helper()
	s := &Server{releases: releases, hits: map[string]int{}}
	s.Server = httptest.NewServer(http.HandlerFunc(s.serve))
	t.Cleanup(s.Close)
	return s
}

// SetReleases replaces the list.
func (s *Server) SetReleases(r ...Release) {
	s.mu.Lock()
	s.releases = r
	s.mu.Unlock()
}

// Hits is how often a path was asked for.
func (s *Server) Hits(path string) int {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.hits[path]
}

// ReleasesURL is the list's address, for update_releases_url.
func (s *Server) ReleasesURL() string { return s.URL + "/releases" }

// Checker asks this server.
func (s *Server) Checker() *update.Checker {
	return &update.Checker{ReleasesURL: s.ReleasesURL(), Client: update.GuardClient(s.Client(), s.ReleasesURL())}
}

// GuardedClient is the guarded client for downloads.
func (s *Server) GuardedClient() *http.Client {
	return update.GuardClient(s.Client(), s.ReleasesURL())
}

func (s *Server) serve(w http.ResponseWriter, r *http.Request) {
	s.mu.Lock()
	s.hits[r.URL.Path]++
	releases := append([]Release(nil), s.releases...)
	status := s.Status
	s.mu.Unlock()

	if r.URL.Path == "/releases" {
		if status != 0 {
			w.WriteHeader(status)
			return
		}
		var list []update.Release
		for _, rel := range releases {
			out := update.Release{TagName: rel.Tag, Name: "GobboNet " + rel.Tag, Draft: rel.Draft, Prerelease: rel.Prerelease,
				HTMLURL: "https://github.com/ElodineOfficial/gobbonet/releases/tag/" + rel.Tag, PublishedAt: "2026-12-01T00:00:00Z"}
			names := make([]string, 0, len(rel.Assets))
			for name := range rel.Assets {
				names = append(names, name)
			}
			sort.Strings(names)
			for _, name := range names {
				body := rel.Assets[name]
				a := update.Asset{Name: name, Size: int64(len(body)), URL: s.URL + "/download/" + rel.Tag + "/" + name,
					Digest: "sha256:" + Sum(body), State: "uploaded"}
				if o, ok := rel.SizeOverride[name]; ok {
					a.Size = o
				}
				if d, ok := rel.Digest[name]; ok {
					a.Digest = d
				}
				if u, ok := rel.URLOverride[name]; ok {
					a.URL = u
				}
				if st, ok := rel.State[name]; ok {
					a.State = st
				}
				out.Assets = append(out.Assets, a)
			}
			list = append(list, out)
		}
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(list)
		return
	}
	if rest, ok := strings.CutPrefix(r.URL.Path, "/download/"); ok {
		tag, name, _ := strings.Cut(rest, "/")
		for _, rel := range releases {
			if rel.Tag != tag {
				continue
			}
			if body, ok := rel.Assets[name]; ok {
				w.Write(body)
				return
			}
		}
	}
	http.NotFound(w, r)
}

// Zip makes a ZIP of files, by path.
func Zip(files map[string][]byte) []byte {
	var buf bytes.Buffer
	zw := zip.NewWriter(&buf)
	names := make([]string, 0, len(files))
	for name := range files {
		names = append(names, name)
	}
	sort.Strings(names)
	for _, name := range names {
		f, err := zw.Create(name)
		if err != nil {
			panic(err)
		}
		f.Write(files[name])
	}
	if err := zw.Close(); err != nil {
		panic(err)
	}
	return buf.Bytes()
}

// Sum is a SHA-256 in hex.
func Sum(b []byte) string {
	h := sha256.Sum256(b)
	return hex.EncodeToString(h[:])
}

// UpdateZip is a GobboNet update ZIP holding program as both platforms'
// program file, laid out as scripts/make-zip.sh lays it out.
func UpdateZip(program []byte) []byte {
	return Zip(map[string][]byte{
		"GobboNet/gobbonet.exe":           program,
		"GobboNet/linux-amd64/gobbonet":   program,
		"GobboNet/PATCH-README.txt":       []byte("notes"),
		"GobboNet/catalog/models.ini":     []byte("[catalog]"),
		"GobboNet/linux-amd64/models.ini": []byte("[catalog]"),
	})
}
