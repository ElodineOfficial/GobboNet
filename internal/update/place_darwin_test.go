package update_test

import (
	"strings"
	"testing"

	"github.com/ElodineOfficial/GobboNet/internal/update"
)

func TestPlaceOnAMac(t *testing.T) {
	p := update.LocateFor("/Applications/GobboNet.app/Contents/Resources/gobbonet/gobbonet", "arm64")
	if p.CanInstall() || p.Kind != update.KindPackage || p.Target != "darwin-arm64" || !strings.Contains(p.Reason, ".dmg") {
		t.Errorf("GobboNet.app: %+v", p)
	}
	if p := update.LocateFor("/Users/g/src/gobbonet", "arm64"); p.CanInstall() || p.Reason == "" {
		t.Errorf("a program by itself: %+v", p)
	}
}
