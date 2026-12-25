package mods

import (
	"os"
	"path/filepath"
	"strings"
)

// Uninstall deletes the mods in dir (<data_dir>/mods), the ones removed in
// MODS that can still be put back, and the note of which are on: what
// `gobbonet uninstall` runs (1.8.5). A folder in there without a mod.json is
// not a mod, and stays: the data folder can be one the user chose, with a mods
// folder of their own in it. It returns how many mods went.
func Uninstall(dir string) (n int, err error) {
	entries, rerr := os.ReadDir(dir)
	if rerr != nil {
		return 0, nil
	}
	remove := func(name string) bool {
		if rerr := os.RemoveAll(filepath.Join(dir, name)); rerr != nil {
			if err == nil {
				err = rerr
			}
			return false
		}
		return true
	}
	for _, e := range entries {
		name := e.Name()
		switch {
		case name == stateName, name == removedDir, strings.HasPrefix(name, ".installing-"):
			remove(name)
		case e.IsDir() && ValidID(name):
			if _, serr := os.Stat(filepath.Join(dir, name, manifestName)); serr == nil && remove(name) {
				n++
			}
		}
	}
	_ = os.Remove(dir) // only when that emptied it
	return n, err
}
