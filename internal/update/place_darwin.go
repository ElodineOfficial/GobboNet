package update

import (
	"os"
	"path/filepath"
	"runtime"
	"strings"
)

// The kinds of install; place.go says what each is.
const (
	KindFile     = "file"
	KindAppImage = "appimage"
	KindPackage  = "package"
	KindReadOnly = "readonly"
	KindUnknown  = "unknown"
)

// Place is where this install's program file is and what replaces it.
type Place struct {
	Kind   string `json:"kind"`
	Path   string `json:"-"`
	Target string `json:"target"`
	Reason string `json:"reason,omitempty"`
}

// CanInstall reports whether UPDATE NOW can work here.
func (p Place) CanInstall() bool {
	return (p.Kind == KindFile || p.Kind == KindAppImage) && p.Path != "" && p.Target != ""
}

// Locate finds this install, which on a Mac is never one UPDATE NOW can work
// on. GobboNet.app is signed as a whole: replacing the program inside it would
// break the seal, and macOS would refuse to open it again. The Installer
// replaces all of it.
func Locate() Place {
	exe, err := os.Executable()
	if err != nil {
		return Place{Kind: KindUnknown, Reason: "GobboNet could not find its own program file, so it cannot replace it."}
	}
	if r, err := filepath.EvalSymlinks(exe); err == nil {
		exe = r
	}
	return locate(exe, runtime.GOARCH)
}

func locate(exe, goarch string) Place {
	p := Place{Kind: KindPackage, Path: exe, Target: "darwin-" + goarch,
		Reason: "Download the new .dmg from the release page and run the installer in it. It closes GobboNet, installs over this copy, and keeps your chats, models and settings."}
	if !strings.Contains(exe, ".app/Contents/") {
		p.Kind = KindReadOnly
		p.Reason = "This gobbonet is not part of GobboNet.app. Get the new one from the release page."
	}
	return p
}
