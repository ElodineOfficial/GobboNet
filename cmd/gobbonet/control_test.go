package main

import (
	"errors"

	"github.com/ElodineOfficial/GobboNet/internal/config"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

func TestControlFileIsPrivateAndOnlyItsOwnerRemovesIt(t *testing.T) {
	dir := t.TempDir()
	tok, err := newControlToken()
	if err != nil || len(tok) != 64 {
		t.Fatalf("token %q %v", tok, err)
	}
	if err := writeControlFile(dir, "http://127.0.0.1:9066", tok); err != nil {
		t.Fatal(err)
	}
	c, err := readControlFile(dir)
	if err != nil || c.Token != tok || c.PID != os.Getpid() || c.URL != "http://127.0.0.1:9066" || c.Started == "" {
		t.Fatalf("%+v %v", c, err)
	}
	if runtime.GOOS != "windows" {
		st, _ := os.Stat(controlPath(dir))
		if st.Mode().Perm() != 0o600 {
			t.Errorf("readable by others: %v", st.Mode().Perm())
		}
	}
	if left, _ := filepath.Glob(filepath.Join(dir, ".gobbonet-control-*.tmp")); len(left) != 0 {
		t.Errorf("temporary file left: %v", left)
	}
	removeControlFile(dir, "someone else's token")
	if _, err := os.Stat(controlPath(dir)); err != nil {
		t.Error("another run's token removed it")
	}
	removeControlFile(dir, tok)
	if _, err := os.Stat(controlPath(dir)); !errors.Is(err, os.ErrNotExist) {
		t.Error("its own token did not remove it")
	}
}

// A control file left by a GobboNet that was killed: stop says it is not
// running and removes the file.
func TestStopWithNothingRunning(t *testing.T) {
	dir := t.TempDir()
	data := filepath.Join(dir, "data")
	os.MkdirAll(data, 0o700)
	cfgPath := filepath.Join(dir, "config.toml")
	os.WriteFile(cfgPath, []byte("data_dir = \""+filepath.ToSlash(data)+"\"\nllm_url = \"http://127.0.0.1:1\"\n"), 0o600)

	err := cmdControl("stop", []string{"--config", cfgPath, "--wait", "1"})
	var n errNotice
	if !errors.As(err, &n) || !strings.Contains(n.msg, "not running") {
		t.Fatalf("no control file: %v", err)
	}
	// Port 1 on loopback: nothing listens there.
	if err := writeControlFile(data, "http://127.0.0.1:1", "ab"); err != nil {
		t.Fatal(err)
	}
	err = cmdControl("restart", []string{"--config", cfgPath, "--wait", "1"})
	if !errors.As(err, &n) || !strings.Contains(n.msg, "not running") || !strings.Contains(n.msg, "pkill -x gobbonet") {
		t.Fatalf("left-over control file: %v", err)
	}
	if _, err := os.Stat(controlPath(data)); !errors.Is(err, os.ErrNotExist) {
		t.Error("the left-over file was kept")
	}
}

func TestUsageNamesStopAndRestart(t *testing.T) {
	r, w, _ := os.Pipe()
	old := os.Stdout
	os.Stdout = w
	usage()
	w.Close()
	os.Stdout = old
	buf := make([]byte, 1<<16)
	n, _ := r.Read(buf)
	out := string(buf[:n])
	if !strings.Contains(out, "gobbonet stop [--config PATH]") || !strings.Contains(out, "gobbonet restart [--config PATH]") {
		t.Errorf("usage: %s", out)
	}
}

func TestControlHintQuotesAndNamesTheConfig(t *testing.T) {
	old := controlProgram
	defer func() { controlProgram = old }()
	controlProgram = func() string { return "/home/me/Apps/Gobbo Net.AppImage" }
	def, _ := config.Discover("")
	if got := controlHint(config.Config{Path: def}, "stop"); got != "'/home/me/Apps/Gobbo Net.AppImage' stop" {
		t.Errorf("default config: %q", got)
	}
	if got := controlHint(config.Config{Path: "/srv/gn/config.toml"}, "restart"); got != "'/home/me/Apps/Gobbo Net.AppImage' restart --config /srv/gn/config.toml" {
		t.Errorf("another config: %q", got)
	}
}
