package mods

// The extras page's own catalog (1.8.5).
//
// 1.7.9 read a list made for the app, gobbonet_mod_list.json, with every file
// pinned by SHA-256 and fetched from its own URL. That list was never put up:
// goblincorps.com/gobbonet_extras shows its collection from catalog.json, which
// holds each item's whole text inline. So BROWSE asked for a file that was not
// there, got nothing, and approved mods never reached the MODS panel.
//
// GobboNet now reads catalog.json, the same file the page shows, so what is
// endorsed there is what MODS lists:
//
//	{
//	  "schemaVersion": 1,
//	  "items": [{
//	    "id": "public-02", "type": "mod", "title": "UI Reskin - Light Mode",
//	    "summary": "Allergic to neon? Use this.",
//	    "creatorTag": "Roguetinkerer", "creatorName": "Roguetinkerer",
//	    "tags": ["style sheet", "UI"], "audience": "all",
//	    "updated": "2026-09-20", "example": false, "sourceUrl": "",
//	    "content": "/* the whole stylesheet or script */"
//	  }]
//	}
//
// The content is the mod: nothing else is downloaded. It arrives over HTTPS
// from the same address the page uses, which is the trust a reader of the page
// has too; a SHA-256 of that same text, from that same file, would add nothing.
//
// What becomes of an item:
//   - type "mod": a stylesheet (style.css) or a script (mod.js), decided from
//     its tags and its text. Its "updated" date is its version, so a newer
//     date on the page is offered as an UPDATE.
//   - a mod that is character code (it calls gobbo.on, gobbo.tool...) is
//     listed with a note saying it goes in a character's Custom Code, because
//     run as a page script it would do nothing.
//   - "audience" other than "all": marked 18+, so it stays covered until the
//     viewer says they are 18 or older.
//   - prompts, characters, examples: not installed from here yet, with a note.

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"regexp"
	"strings"
)

// SiteCatalogSchema is the catalog.json format this build reads.
const SiteCatalogSchema = 1

// ExtrasPage is the collection a person reads; the MODS panel links to it.
const ExtrasPage = "https://goblincorps.com/gobbonet_extras"

type siteCatalog struct {
	SchemaVersion int        `json:"schemaVersion"`
	Items         []siteItem `json:"items"`
}

type siteItem struct {
	ID          string   `json:"id"`
	Type        string   `json:"type"`
	Title       string   `json:"title"`
	Summary     string   `json:"summary"`
	CreatorTag  string   `json:"creatorTag"`
	CreatorName string   `json:"creatorName"`
	Tags        []string `json:"tags"`
	Audience    string   `json:"audience"`
	Updated     string   `json:"updated"`
	Example     bool     `json:"example"`
	SourceURL   string   `json:"sourceUrl"`
	Content     string   `json:"content"`
}

// isSiteCatalog tells catalog.json from the 1.7.9 list by its keys.
func isSiteCatalog(body []byte) bool {
	var probe struct {
		Camel *int            `json:"schemaVersion"`
		Items json.RawMessage `json:"items"`
	}
	return json.Unmarshal(body, &probe) == nil && probe.Camel != nil && probe.Items != nil
}

// CharacterCodeNote is shown on a catalog mod that belongs in a card.
const CharacterCodeNote = "is character code: copy it from the extras page and paste it into a character's Custom Code in the card editor"

// ParseSiteCatalog reads catalog.json into the same List the MODS panel shows.
func ParseSiteCatalog(body []byte) (*List, []string, error) {
	var c siteCatalog
	if err := json.Unmarshal(body, &c); err != nil {
		return nil, nil, fmt.Errorf("the extras catalog is not valid JSON: %w", err)
	}
	if c.SchemaVersion != SiteCatalogSchema {
		return nil, nil, fmt.Errorf("the extras catalog is schemaVersion %d and this build reads %d", c.SchemaVersion, SiteCatalogSchema)
	}
	var notes []string
	keep := []ListEntry{}
	seen := map[string]bool{}
	other := 0
	for _, it := range c.Items {
		if strings.ToLower(strings.TrimSpace(it.Type)) != "mod" || it.Example {
			other++
			continue
		}
		e, why := siteEntry(it)
		if why != "" {
			notes = append(notes, fmt.Sprintf("left out %q: %s", it.ID, why))
			continue
		}
		if seen[e.ID] {
			notes = append(notes, fmt.Sprintf("left out a second %q", e.ID))
			continue
		}
		seen[e.ID] = true
		keep = append(keep, e)
	}
	if other > 0 {
		notes = append(notes, fmt.Sprintf("%d items that are not mods (prompts, characters, examples) are not installed from here yet", other))
	}
	return &List{SchemaVersion: c.SchemaVersion, MinClient: "", Mods: keep}, notes, nil
}

func siteEntry(it siteItem) (ListEntry, string) {
	id := strings.TrimSpace(it.ID)
	if !ValidID(id) {
		return ListEntry{}, "its id must be lower-case letters, digits, '.', '-' or '_'"
	}
	name := strings.TrimSpace(it.Title)
	if name == "" {
		return ListEntry{}, "it has no title"
	}
	content := it.Content
	if strings.TrimSpace(content) == "" {
		return ListEntry{}, "it has no content"
	}
	if len(content) > maxModFileSize {
		return ListEntry{}, fmt.Sprintf("it is larger than %d MB", maxModFileSize>>20)
	}
	version := strings.TrimSpace(it.Updated)
	if version == "" {
		version = "1"
	}
	author := strings.TrimSpace(it.CreatorName)
	if tag := strings.TrimPrefix(strings.TrimSpace(it.CreatorTag), "@"); tag != "" {
		if author == "" {
			author = "@" + tag
		} else if !strings.EqualFold(tag, author) {
			author += " (@" + tag + ")"
		}
	}
	audience := strings.ToLower(strings.TrimSpace(it.Audience))

	file := "mod.js"
	if siteIsCSS(it.Tags, content) {
		file = "style.css"
	}
	sum := sha256.Sum256([]byte(content))
	e := ListEntry{
		ID:          id,
		Type:        "mod",
		Name:        name,
		Author:      author,
		Version:     version,
		Description: strings.TrimSpace(it.Summary),
		Homepage:    ExtrasPage,
		Adult:       audience != "" && audience != "all",
		Files: []ListFile{{
			Path:    file,
			SHA256:  hex.EncodeToString(sum[:]),
			Size:    int64(len(content)),
			Content: content,
		}},
	}
	if file == "mod.js" && characterCode.MatchString(content) {
		e.Problem = CharacterCodeNote
	}
	return e, ""
}

var (
	// Card code is handed `gobbo` (js/23-card-code.js); a page script is not.
	characterCode = regexp.MustCompile(`\bgobbo\.(on|tool|notify|generate|complete|store)\s*\(`)
	scriptSigns   = regexp.MustCompile(`\bfunction\b\s*[\w$]*\s*\(|=>|\b(const|let|var)\s+[\w$]|\bwindow\.|\bdocument\.|\(\s*\(\s*\)\s*=>|\(function\b`)
	cssSigns      = regexp.MustCompile(`(?s)[^{}]+\{[^{}]*:[^{}]*;?[^{}]*\}`)
)

// siteIsCSS decides between a stylesheet and a script. The tags say it when
// the creator did; otherwise a text with no sign of a script and the shape of
// CSS rules is a stylesheet.
func siteIsCSS(tags []string, content string) bool {
	for _, t := range tags {
		switch strings.ToLower(strings.TrimSpace(t)) {
		case "css", "style sheet", "stylesheet":
			return true
		case "script", "javascript", "js":
			return false
		}
	}
	body := stripComments(content)
	if scriptSigns.MatchString(body) {
		return false
	}
	return cssSigns.MatchString(body)
}

var blockComment = regexp.MustCompile(`(?s)/\*.*?\*/`)

func stripComments(s string) string { return blockComment.ReplaceAllString(s, " ") }
