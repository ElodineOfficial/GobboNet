package config

import (
	"os"
	"path/filepath"
	"strings"
)

// ---------------------------------------------------------------------------
// The engine of an older AppImage
//
// An AppImage is mounted read-only somewhere in /tmp each time it runs, under a
// new random name: /tmp/.mount_GobboNxYz12/. The launcher passes the engine
// inside that mount to `gobbonet setup` on the first run, and setup writes it
// to config.toml as an absolute path. From then on server_exe names a file in
// one particular mount.
//
// Closing GobboNet unmounts it, the path goes missing, and HealServerExe finds
// the engine beside the binary on the next start. That covered every case until
// the update button. RESTART NOW execs the new AppImage file, which mounts the
// new image somewhere else and starts the new program from there; but the old
// launcher is still running, so the old mount is still there, so server_exe
// still names a file that exists. Nothing was missing, nothing was healed, and
// the new program started the OLD engine. 1.8.4's update from 1.8.3 ran b12774
// under the 1.8.4 program until the user closed and reopened GobboNet
// (CHANGELOG-1.8.4-appimage.md, "Found, and left for a later release").
//
// So when this program runs from an AppImage, an engine that lives inside some
// other AppImage's mount is not the user's choice: it is the engine of a
// GobboNet that is no longer the one running. Take the same file from our own
// image instead -- the same path inside the image, so a machine the launcher
// gave the CPU build (llama-cpp-cpu/) keeps the CPU build.
//
// What this leaves alone:
//   - Any engine outside an AppImage mount. A llama-server the user built or
//     installed themselves is theirs, whichever program is running.
//   - Every install that is not an AppImage: APPIMAGE and APPDIR are unset, or
//     belong to some other AppImage that started us.
//   - A new image that has no file at that path. Guessing a different build
//     could hand a machine without Vulkan the Vulkan engine, so the old one
//     keeps running, as before, and HealServerExe takes over once it is gone.
// ---------------------------------------------------------------------------

// appImageMountPrefixes are the names the AppImage runtime gives the directory
// it runs an image from: a FUSE mount (type 2 runtime), or the copy that
// --appimage-extract-and-run unpacks when FUSE is missing.
var appImageMountPrefixes = []string{".mount_", "appimage_extracted_"}

// AdoptAppImageEngine points server_exe at this AppImage's own engine when it
// names the engine inside an older GobboNet AppImage. It returns the old path
// when it changed anything, so the caller can say what it changed and save it.
func (c *Config) AdoptAppImageEngine() (from string, adopted bool) {
	exe, err := os.Executable()
	if err != nil {
		return "", false
	}
	if resolved, err := filepath.EvalSymlinks(exe); err == nil {
		exe = resolved
	}
	found := appImageEngine(c.ServerExe, exe, os.Getenv("APPIMAGE"), os.Getenv("APPDIR"), isFile)
	if found == "" {
		return "", false
	}
	old := c.ServerExe
	c.ServerExe = found
	return old, true
}

// appImageEngine is the decision, with every input passed in so the tests can
// drive it without an AppImage. It returns the engine to use instead of
// serverExe, or "" to leave serverExe as it is.
func appImageEngine(serverExe, exe, appImage, appDir string, exists func(string) bool) string {
	if serverExe == "" || exe == "" || appImage == "" || appDir == "" {
		// Empty server_exe is remote mode, which is a choice, not a mistake.
		return ""
	}
	appDir = filepath.Clean(appDir)
	serverExe = filepath.Clean(serverExe)

	// Are we the program inside this AppImage? The runtime gives APPIMAGE and
	// APPDIR to every child, so a gobbonet started by some other AppImage
	// would see that one's.
	if !inside(appDir, filepath.Clean(exe)) {
		return ""
	}
	// Already ours.
	if inside(appDir, serverExe) {
		return ""
	}
	root := appImageRoot(serverExe)
	if root == "" {
		// Not inside an AppImage at all: the user's own engine.
		return ""
	}
	rel, err := filepath.Rel(root, serverExe)
	if err != nil || rel == "." || strings.HasPrefix(rel, "..") {
		return ""
	}
	candidate := filepath.Join(appDir, rel)
	if !exists(candidate) {
		return ""
	}
	return candidate
}

// appImageRoot returns the AppImage mount that path lies in, or "".
func appImageRoot(path string) string {
	dir := filepath.Dir(path)
	for {
		base := filepath.Base(dir)
		for _, prefix := range appImageMountPrefixes {
			if strings.HasPrefix(base, prefix) && len(base) > len(prefix) {
				return dir
			}
		}
		parent := filepath.Dir(dir)
		if parent == dir {
			return ""
		}
		dir = parent
	}
}

// inside reports whether path is dir or lies under it.
func inside(dir, path string) bool {
	rel, err := filepath.Rel(dir, path)
	if err != nil {
		return false
	}
	return rel == "." || (rel != ".." && !strings.HasPrefix(rel, ".."+string(filepath.Separator)))
}

func isFile(path string) bool {
	st, err := os.Stat(path)
	return err == nil && !st.IsDir()
}
