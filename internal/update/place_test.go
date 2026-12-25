//go:build !darwin

package update_test

import (
	"testing"

	"github.com/ElodineOfficial/GobboNet/internal/update"
)

func TestPlace(t *testing.T) {
	yes := func(string) bool { return true }
	no := func(string) bool { return false }
	cases := []struct {
		name                   string
		goos, exe, img, appdir string
		writable               func(string) bool
		kind, target           string
	}{
		{"the Windows ZIP or installer", "windows", `C:\Users\me\AppData\Local\GobboNet\gobbonet.exe`, "", "", yes, update.KindFile, "windows-amd64"},
		{"a folder that cannot be written", "windows", `C:\Program Files\GobboNet\gobbonet.exe`, "", "", no, update.KindReadOnly, "windows-amd64"},
		{"the Linux ZIP", "linux", "/home/me/GobboNet/linux-amd64/gobbonet", "", "", yes, update.KindFile, "linux-amd64"},
		{"a .deb or .rpm", "linux", "/usr/lib/gobbonet/gobbonet", "", "", yes, update.KindPackage, "linux-amd64"},
		{"an AppImage", "linux", "/tmp/.mount_GobboX/usr/lib/gobbonet/gobbonet", "/home/me/Apps/GobboNet.AppImage", "/tmp/.mount_GobboX", yes, update.KindAppImage, "appimage-amd64"},
		{"another AppImage's variables", "linux", "/home/me/GobboNet/linux-amd64/gobbonet", "/home/me/Apps/Terminal.AppImage", "/tmp/.mount_Term", yes, update.KindFile, "linux-amd64"},
	}
	for _, c := range cases {
		p := update.LocateFor(c.goos, "amd64", c.exe, c.img, c.appdir, c.writable)
		if p.Kind != c.kind || p.Target != c.target {
			t.Errorf("%s: %s/%s, want %s/%s", c.name, p.Kind, p.Target, c.kind, c.target)
		}
		if (p.Kind == update.KindFile || p.Kind == update.KindAppImage) != p.CanInstall() {
			t.Errorf("%s: CanInstall = %v", c.name, p.CanInstall())
		}
		if !p.CanInstall() && p.Reason == "" {
			t.Errorf("%s: no reason given", c.name)
		}
	}
	if p := update.LocateFor("linux", "amd64", "/tmp/.mount_X/usr/lib/gobbonet/gobbonet", "/home/me/G.AppImage", "/tmp/.mount_X", yes); p.Path != "/home/me/G.AppImage" {
		t.Errorf("an AppImage update replaces the .AppImage file, not %s", p.Path)
	}
}
