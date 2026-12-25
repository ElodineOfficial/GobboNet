// Package autostart, on a Mac: a LaunchAgent, macOS's own way to start
// something for one user when they log in. It shows under System Settings >
// General > Login Items, where it can be switched off as well.
package autostart

import (
	"bytes"
	"encoding/xml"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
)

const label = "com.goblincorps.gobbonet.login"

// Dir is where a user's LaunchAgents are.
func Dir() string {
	home, err := os.UserHomeDir()
	if err != nil {
		home = os.Getenv("HOME")
	}
	return filepath.Join(home, "Library", "LaunchAgents")
}

// Path is the full path of the entry.
func Path() string { return filepath.Join(Dir(), label+".plist") }

// Enabled reports whether the entry exists and macOS has not been told, with
// launchctl or in System Settings, to leave it alone.
func Enabled() bool {
	if _, err := os.Stat(Path()); err != nil {
		return false
	}
	out, err := exec.Command("/bin/launchctl", "print-disabled", "gui/"+strconv.Itoa(os.Getuid())).Output()
	return err != nil || !switchedOff(string(out))
}

func switchedOff(list string) bool {
	for _, l := range strings.Split(list, "\n") {
		if strings.Contains(l, `"`+label+`"`) {
			return strings.Contains(l, "=> disabled") || strings.Contains(l, "=> true")
		}
	}
	return false
}

// LauncherPath is what runs at login. GobboNet.app is opened the way the
// Finder opens it, so it has its Dock icon and menu; a gobbonet outside an app
// is run as it is.
func LauncherPath() (path, args string) {
	a := command()
	return a[0], strings.Join(a[1:], " ")
}

func command() []string {
	exe, _ := os.Executable()
	if r, err := filepath.EvalSymlinks(exe); err == nil {
		exe = r
	}
	return commandFor(exe)
}

func commandFor(exe string) []string {
	if app, _, ok := strings.Cut(exe, ".app/Contents/"); ok {
		// -g: behind whatever else is opening at login.
		return []string{"/usr/bin/open", "-g", "-a", app + ".app", "--args", "--no-browser"}
	}
	return []string{exe, "serve"}
}

func plist(args []string) []byte {
	var b bytes.Buffer
	b.WriteString(xml.Header + `<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">` +
		"\n<plist version=\"1.0\">\n<dict>\n\t<key>Label</key>\n\t<string>" + label + "</string>\n\t<key>ProgramArguments</key>\n\t<array>\n")
	for _, a := range args {
		b.WriteString("\t\t<string>")
		_ = xml.EscapeText(&b, []byte(a))
		b.WriteString("</string>\n")
	}
	b.WriteString("\t</array>\n\t<key>AssociatedBundleIdentifiers</key>\n\t<string>com.goblincorps.gobbonet</string>\n" +
		"\t<key>LimitLoadToSessionType</key>\n\t<string>Aqua</string>\n\t<key>RunAtLoad</key>\n\t<true/>\n</dict>\n</plist>\n")
	return b.Bytes()
}

// Enable writes the entry. It counts from the next login: loading it now would
// start a second GobboNet beside the one this was asked from.
func Enable() error {
	if err := os.MkdirAll(Dir(), 0o755); err != nil {
		return fmt.Errorf("could not create %s: %w", Dir(), err)
	}
	if err := os.WriteFile(Path(), plist(command()), 0o644); err != nil {
		return fmt.Errorf("could not write %s: %w", Path(), err)
	}
	// In case it was switched off before.
	_ = exec.Command("/bin/launchctl", "enable", "gui/"+strconv.Itoa(os.Getuid())+"/"+label).Run()
	return nil
}

// Disable removes the entry. Removing one that is not there is success.
func Disable() error {
	if err := os.Remove(Path()); err != nil && !os.IsNotExist(err) {
		return fmt.Errorf("could not remove %s: %w", Path(), err)
	}
	return nil
}

// Set applies a boolean, which is what the first-run page needs.
func Set(on bool) error {
	if on {
		return Enable()
	}
	return Disable()
}
