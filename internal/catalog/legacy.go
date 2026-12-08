package catalog

// borrowLegacy gives each entry in c whose list does not say whether it is an
// older model the answer of the entry in bundled with the same file, and
// reports how many it marked as older (1.8.2).
//
// Same reasoning as borrowBuckets, borrowMoE and borrowPins: the live list is
// published separately from this program, and one uploaded before 1.8.2 has no
// "legacy" field. Without this a 1.8.2 build reading it would list the models
// launch.bat has moved to OLDER MODELS beside the current ones, while the
// bundled models.ini next to it knows better. A live entry that states the
// field either way keeps its own answer -- the live list wins wherever it has
// an opinion -- and one the bundled list does not carry stays current.
func borrowLegacy(c, bundled *Catalog) int {
	if c == nil || bundled == nil {
		return 0
	}
	older := map[string]bool{}
	for _, e := range bundled.Entries {
		if e.Legacy {
			older[e.File] = true
		}
	}
	marked := 0
	for i := range c.Entries {
		e := &c.Entries[i]
		if e.legacyStated {
			continue
		}
		e.legacyStated = true
		if older[e.File] {
			e.Legacy = true
			marked++
		}
	}
	return marked
}
