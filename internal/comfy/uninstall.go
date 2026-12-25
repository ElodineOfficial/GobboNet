package comfy

import (
	"io/fs"
	"os"
	"path/filepath"
)

// What `gobbonet uninstall` does with the comfyui folder (1.8.5; 1.8.4 left
// all of it). It works from the data folder alone: no server is running, and
// the config that names the settings is about to go.
//
// The data folder can be one the user chose, and on Windows "ComfyUI" and
// "comfyui" are the same folder, so this may be looking at a ComfyUI of the
// user's own, or at anything else of that name. Only a folder GobboNet can be
// seen to have made is touched (madeByGobboNet), and in it only the names
// GobboNet makes are deleted.

// madeByGobboNet reports whether dir is the comfyui folder GobboNet made, and
// not a ComfyUI somebody installed themselves: ComfyUI's own checkout has
// main.py at its top and its Windows download has python_embeded, where
// GobboNet keeps ComfyUI's code in app/.
func madeByGobboNet(dir string) bool {
	has := func(names ...string) bool {
		_, err := os.Lstat(filepath.Join(append([]string{dir}, names...)...))
		return err == nil
	}
	if has("main.py") || has(".git") || has("python_embeded") {
		return false
	}
	for _, n := range []string{installFile, setupLog, nameFile, choiceFile, filepath.Join(appDir, ".gobbonet-tree")} {
		if has(n) {
			return true
		}
	}
	// What is left when ComfyUI was removed in CONFIG and its models kept.
	if has(baseDir, "models") && has(baseDir, "custom_nodes") && has(baseDir, "output") {
		return true
	}
	// Or when `gobbonet uninstall` kept the models: base/models and nothing else.
	entries, err := os.ReadDir(dir)
	return err == nil && len(entries) == 1 && entries[0].Name() == baseDir && has(baseDir, "models", "checkpoints")
}

// PictureModels is the folder with the models of GobboNet's own ComfyUI and
// their size, or "" when there are none.
func PictureModels(dataDir string) (dir string, size int64) {
	if dataDir == "" || !madeByGobboNet(filepath.Join(dataDir, dirName)) {
		return "", 0
	}
	dir = filepath.Join(dataDir, dirName, baseDir, "models")
	files := 0
	// A folder of models linked in from elsewhere counts as a file here: it is
	// not walked into, and deleting it deletes only the link.
	_ = filepath.WalkDir(dir, func(_ string, d fs.DirEntry, err error) error {
		if err != nil || d.IsDir() {
			return nil
		}
		files++
		if info, err := d.Info(); err == nil && info.Mode().IsRegular() {
			size += info.Size()
		}
		return nil
	})
	if files == 0 {
		return "", 0
	}
	return dir, size
}

// Uninstall deletes GobboNet's ComfyUI, the workflow uploaded to it, and the
// pictures it drew. Its models go too with removeModels, and otherwise stay
// where they are. found is false when there was nothing of GobboNet's.
func Uninstall(dataDir string, removeModels bool) (found bool, err error) {
	if dataDir == "" {
		return false, nil
	}
	dir := filepath.Join(dataDir, dirName)
	if !madeByGobboNet(dir) {
		return false, nil
	}
	var paths []string
	for _, n := range []string{installFile, installFile + ".tmp", binDir, pyDir, envDir, appDir, appDir + ".new", appDir + ".old",
		cacheDir, setupLog, workflowFile, workflowFile + ".tmp", nameFile, nameFile + ".tmp", choiceFile, choiceFile + ".tmp"} {
		paths = append(paths, filepath.Join(dir, n))
	}
	if zips, _ := filepath.Glob(filepath.Join(dir, "comfyui-*.zip*")); zips != nil {
		paths = append(paths, zips...)
	}
	base := filepath.Join(dir, baseDir)
	if models, _ := PictureModels(dataDir); removeModels || models == "" {
		paths = append(paths, base)
	} else if entries, rerr := os.ReadDir(base); rerr == nil {
		for _, e := range entries {
			if e.Name() != "models" {
				paths = append(paths, filepath.Join(base, e.Name()))
			}
		}
	}
	for _, p := range paths {
		if _, serr := os.Lstat(p); serr != nil {
			continue
		}
		found = true
		if rerr := os.RemoveAll(p); rerr != nil && err == nil {
			err = rerr
		}
	}
	_ = os.Remove(dir) // only when that emptied it
	return found, err
}
