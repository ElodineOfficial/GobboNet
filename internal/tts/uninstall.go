package tts

import (
	"os"
	"path/filepath"
)

// Uninstall deletes the Kokoro that SET UP KOKORO made in dataDir: what
// `gobbonet uninstall` runs (1.8.5). The data folder can be one the user
// chose, so a kokoro folder without any of the files GobboNet writes there is
// somebody else's and stays, and only the names GobboNet makes are deleted.
func Uninstall(dataDir string) (found bool, err error) {
	if dataDir == "" {
		return false, nil
	}
	dir := filepath.Join(dataDir, dirName)
	for _, n := range []string{installFile, setupLog, workerLog, workerFile} {
		if _, serr := os.Stat(filepath.Join(dir, n)); serr == nil {
			found = true
		}
	}
	if !found {
		return false, nil
	}
	// The files that mark it as GobboNet's go last: if something cannot be
	// deleted now, running the command again still finds the rest.
	for _, n := range []string{binDir, pyDir, envDir, modelsDir, cacheDir, reqFile, installFile + ".tmp",
		workerFile, workerLog, installFile, setupLog} {
		if rerr := os.RemoveAll(filepath.Join(dir, n)); rerr != nil {
			return true, rerr
		}
	}
	_ = os.Remove(dir) // only when that emptied it
	return true, nil
}
