package autostart

import (
	"os/exec"
	"strings"
	"testing"
)

func TestCommandOpensTheApp(t *testing.T) {
	got := strings.Join(commandFor("/Users/g/My Apps & Co/GobboNet.app/Contents/Resources/gobbonet/gobbonet"), "|")
	if want := "/usr/bin/open|-g|-a|/Users/g/My Apps & Co/GobboNet.app|--args|--no-browser"; got != want {
		t.Errorf("got %s", got)
	}
	if got := commandFor("/usr/local/bin/gobbonet"); got[0] != "/usr/local/bin/gobbonet" || got[1] != "serve" {
		t.Errorf("got %v", got)
	}
}

func TestEnableDisable(t *testing.T) {
	t.Setenv("HOME", t.TempDir())
	if Enabled() {
		t.Fatal("on before it was switched on")
	}
	if err := Set(true); err != nil {
		t.Fatal(err)
	}
	if out, err := exec.Command("/usr/bin/plutil", "-lint", Path()).CombinedOutput(); err != nil {
		t.Errorf("macOS cannot read the entry: %s", out)
	}
	if !Enabled() {
		t.Error("not on after switching it on")
	}
	if Set(false) != nil || Set(false) != nil || Enabled() {
		t.Error("still on after switching it off twice")
	}
}

func TestSwitchedOff(t *testing.T) {
	for list, want := range map[string]bool{
		"\t\t\"" + label + "\" => disabled\n": true, "\t\t\"" + label + "\" => true\n": true,
		"\t\t\"" + label + "\" => enabled\n": false, "\t\t\"com.apple.x\" => disabled\n": false,
	} {
		if switchedOff(list) != want {
			t.Errorf("%q: want %v", list, want)
		}
	}
}
