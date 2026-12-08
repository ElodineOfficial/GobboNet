package catalog

import (
	"os"
	"path/filepath"
	"testing"
	"time"
)

// OLDER MODELS (1.8.2): six models moved out of the main list. They stay in
// the catalogue and stay downloadable; only where they are listed changes.

// The six launch.bat moved, keyed by file as the catalogue is.
var agreedOlder = map[string]bool{
	"Mistral-7B-Instruct-v0.3-Q6_K.gguf":              true,
	"deepseek-ai_DeepSeek-R1-0528-Qwen3-8B-Q8_0.gguf": true,
	"c4ai-command-r7b-12-2024-Q6_K.gguf":              true,
	"c4ai-command-r-08-2024-Q4_K_S.gguf":              true,
	"phi-4-Q4_K_M.gguf":                               true,
	"Qwen3-Coder-30B-A3B-Instruct-Q4_K_M.gguf":        true,
}

func TestLoadReadsTheLegacyMark(t *testing.T) {
	c, err := Load(write(t, "[1]\r\ndisplay=Old\r\nrepo=o/r\r\nfile=old.gguf\r\nlegacy=1\r\n\r\n"+
		"[2]\r\ndisplay=New\r\nrepo=o/r\r\nfile=new.gguf\r\n\r\n"+
		"[3]\r\ndisplay=Odd\r\nrepo=o/r\r\nfile=odd.gguf\r\nlegacy=yes\r\n"))
	if err != nil {
		t.Fatal(err)
	}
	if e, _ := c.Find(1); !e.Legacy {
		t.Error("legacy=1 did not mark the entry as older")
	}
	if e, _ := c.Find(2); e.Legacy {
		t.Error("an entry without legacy= is current")
	}
	// gen-catalog.py writes 1 or nothing; anything else is not a mark.
	if e, _ := c.Find(3); e.Legacy {
		t.Error("legacy=yes is not legacy=1")
	}
	for _, e := range c.Entries {
		if !e.legacyStated {
			t.Errorf("%s: models.ini always states it, absent meaning current", e.Display)
		}
	}
}

func TestBundledListMarksTheAgreedOlderModels(t *testing.T) {
	c, err := Load(bundledINI)
	if err != nil {
		t.Fatal(err)
	}
	older := 0
	for _, e := range c.Entries {
		if e.Legacy != agreedOlder[e.File] {
			t.Errorf("%s: legacy=%v, want %v", e.Display, e.Legacy, agreedOlder[e.File])
		}
		if e.Legacy {
			older++
			// Older, not withdrawn: still pinned, still downloadable.
			if !e.Verified() {
				t.Errorf("%s: an older model keeps its pin", e.Display)
			}
		}
	}
	if older != len(agreedOlder) {
		t.Errorf("%d older models, want %d", older, len(agreedOlder))
	}
	// Nothing the catalogue offers first may be one of them.
	for _, pick := range []int{c.Default, c.CPUOnly} {
		if e, ok := c.Find(pick); !ok || e.Legacy {
			t.Errorf("recommended slot %d is missing or older", pick)
		}
	}
}

func TestParseRemoteReadsTheLegacyMark(t *testing.T) {
	body := `{"schema_version":1,"models":[
		{"index":1,"display":"Old","repo":"r/o","file":"old.gguf","legacy":true},
		{"index":2,"display":"New","repo":"r/n","file":"new.gguf","legacy":false},
		{"index":3,"display":"Unsaid","repo":"r/u","file":"unsaid.gguf"}
	]}`
	c, err := ParseRemote([]byte(body), "1.8.2")
	if err != nil {
		t.Fatal(err)
	}
	if e, _ := c.Find(1); !e.Legacy || !e.legacyStated {
		t.Errorf("true: %+v", e)
	}
	if e, _ := c.Find(2); e.Legacy || !e.legacyStated {
		t.Errorf("false: %+v", e)
	}
	if e, _ := c.Find(3); e.Legacy || e.legacyStated {
		t.Errorf("absent should be unstated, so it can be borrowed: %+v", e)
	}
}

// A live list from before 1.8.2 says nothing about it, and borrows the bundled
// list's marks by file. One that says anything keeps its own answer.
func TestTheLiveListBorrowsTheLegacyMark(t *testing.T) {
	bundled, err := Load(bundledINI)
	if err != nil {
		t.Skip("catalog/models.ini not present")
	}
	live := &Catalog{Entries: []Entry{
		{Index: 3, File: "Mistral-7B-Instruct-v0.3-Q6_K.gguf"},
		{Index: 17, File: "Qwen3-Coder-30B-A3B-Instruct-Q4_K_M.gguf", legacyStated: true},
		{Index: 4, File: "Qwen_Qwen3.5-9B-Q4_K_M.gguf"},
		{Index: 30, File: "not-in-the-bundled-list.gguf"},
		{Index: 31, File: "phi-4-Q4_K_M.gguf", Legacy: false, legacyStated: true},
	}}
	if n := borrowLegacy(live, bundled); n != 1 {
		t.Errorf("marked %d, want 1", n)
	}
	want := map[int]bool{3: true, 17: false, 4: false, 30: false, 31: false}
	for _, e := range live.Entries {
		if e.Legacy != want[e.Index] {
			t.Errorf("slot %d: legacy=%v, want %v", e.Index, e.Legacy, want[e.Index])
		}
		if !e.legacyStated {
			t.Errorf("slot %d is still unstated after borrowing", e.Index)
		}
	}
}

// End to end through Fetch: a pre-1.8.2 live list (the testdata copy has no
// legacy field) comes back with the bundled list's older models marked, and
// says so in the notes.
func TestFetchMarksOlderModelsOnAnOldLiveList(t *testing.T) {
	body, err := os.ReadFile(filepath.Join("testdata", "live-catalog.json"))
	if err != nil {
		t.Fatal(err)
	}
	dir := t.TempDir()
	if err := writeCache(dir, &cacheFile{FetchedAt: time.Now(), Body: string(body)}); err != nil {
		t.Fatal(err)
	}
	c, notes, err := Fetch(Options{Enabled: false, CacheDir: dir, BundledPath: bundledINI})
	if err != nil {
		t.Fatal(err)
	}
	if c.Source != "cache" {
		t.Fatalf("source %q, want cache", c.Source)
	}
	marked := 0
	for _, e := range c.Entries {
		if e.Legacy {
			marked++
			if !agreedOlder[e.File] {
				t.Errorf("%s marked older, and the bundled list does not say so", e.Display)
			}
		}
	}
	if marked == 0 {
		t.Fatal("no entry of the old live list was marked older")
	}
	said := false
	for _, n := range notes {
		if n == "took the older-model mark for "+itoa(marked)+" model(s) from the bundled list" {
			said = true
		}
	}
	if !said {
		t.Errorf("notes do not say where the marks came from: %q", notes)
	}
}
