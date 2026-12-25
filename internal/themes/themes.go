// Package themes holds the themes that come with GobboNet (1.8.5): mods made
// by GobboNet's users, checked and shipped inside the program, so MODS can
// offer them with no download. Installing one copies it into the mods folder
// like any other mod (internal/mods), where it has its own switch.
//
// # Layout
//
//	files/<id>/mod.json   id, name, version, order, author, description, files
//	files/<id>/...        the stylesheets and scripts it lists
//
// An author not yet confirmed is left as PlaceholderAuthor, for the credits
// to be filled in once each theme has been checked (Eli, Dec 21).
//
// order is the place MODS lists a theme in: the viewers' ranking from
// GobboNet's theme contest (Eli, Dec 22): 1st DaeNight, then a three-way tie
// for 2nd (Larck Drakengold, Roguetinkerer, Cringe), then 3rd Cyrus. Themes
// with no order come last, by name.
package themes

import (
	"crypto/sha256"
	"embed"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io/fs"
	"path"
	"sort"

	"github.com/ElodineOfficial/GobboNet/internal/mods"
)

//go:embed all:files
var files embed.FS

// Origin is what an installed theme's mod.json says it came from.
const Origin = "bundled"

// PlaceholderAuthor stands in for a theme's maker until they are credited.
const PlaceholderAuthor = "[author to be credited]"

type manifest struct {
	ID          string   `json:"id"`
	Name        string   `json:"name"`
	Version     string   `json:"version"`
	Order       int      `json:"order,omitempty"`
	Author      string   `json:"author"`
	Description string   `json:"description"`
	Homepage    string   `json:"homepage,omitempty"`
	MinClient   string   `json:"min_client,omitempty"`
	Adult       bool     `json:"adult,omitempty"`
	Files       []string `json:"files"`
}

// List returns every bundled theme, with each file's text and checksum, in
// their order (see the package notes), then by name.
func List() ([]mods.ListEntry, error) {
	dirs, err := fs.ReadDir(files, "files")
	if err != nil {
		return nil, err
	}
	var out []mods.ListEntry
	place := map[string]int{}
	for _, d := range dirs {
		if !d.IsDir() {
			continue
		}
		raw, err := files.ReadFile(path.Join("files", d.Name(), "mod.json"))
		if err != nil {
			return nil, fmt.Errorf("theme %s: %w", d.Name(), err)
		}
		var m manifest
		if err := json.Unmarshal(raw, &m); err != nil {
			return nil, fmt.Errorf("theme %s: mod.json: %w", d.Name(), err)
		}
		if m.ID != d.Name() || !mods.ValidID(m.ID) || m.Name == "" || m.Version == "" || len(m.Files) == 0 {
			return nil, fmt.Errorf("theme %s: mod.json needs an id matching its folder, a name, a version and files", d.Name())
		}
		if m.Author == "" {
			m.Author = PlaceholderAuthor
		}
		e := mods.ListEntry{ID: m.ID, Type: "theme", Name: m.Name, Author: m.Author, Version: m.Version,
			Description: m.Description, Homepage: m.Homepage, Adult: m.Adult, MinClient: m.MinClient, Origin: Origin}
		for _, f := range m.Files {
			body, err := files.ReadFile(path.Join("files", m.ID, f))
			if err != nil {
				return nil, fmt.Errorf("theme %s: %w", m.ID, err)
			}
			sum := sha256.Sum256(body)
			e.Files = append(e.Files, mods.ListFile{Path: f, SHA256: hex.EncodeToString(sum[:]), Size: int64(len(body)), Content: string(body)})
		}
		place[e.ID] = m.Order
		out = append(out, e)
	}
	rank := func(id string) int {
		if p := place[id]; p > 0 {
			return p
		}
		return 1 << 30
	}
	sort.SliceStable(out, func(i, j int) bool {
		if a, b := rank(out[i].ID), rank(out[j].ID); a != b {
			return a < b
		}
		return out[i].Name < out[j].Name
	})
	return out, nil
}

// Find returns the bundled theme with this id.
func Find(id string) (mods.ListEntry, bool, error) {
	all, err := List()
	if err != nil {
		return mods.ListEntry{}, false, err
	}
	for _, e := range all {
		if e.ID == id {
			return e, true, nil
		}
	}
	return mods.ListEntry{}, false, nil
}
