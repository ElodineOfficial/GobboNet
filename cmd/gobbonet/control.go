package main

// `gobbonet stop` and `gobbonet restart` (1.8.5).
//
// Linux testers had to stop a GobboNet they had started in the background, or
// from the menu, with `pidof gobbonet | xargs kill`, and had no way to restart
// one. Now the running server writes a control file in its data folder,
// readable only by its own user, holding its address and a random token, and
// these two commands ask it to stop or restart over loopback with that token
// (internal/server/control.go). It stops the way Ctrl+C stops it, with the
// chat model, ComfyUI, Kokoro and the embedding server stopped first, and
// restarts the way RESTART NOW does: in place, so a terminal, the desktop
// launcher or a service manager goes on watching the same process.

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"net"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"syscall"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/config"
	"github.com/ElodineOfficial/GobboNet/internal/server"
	"github.com/ElodineOfficial/GobboNet/internal/update"
	"github.com/ElodineOfficial/GobboNet/internal/version"
)

// controlFileName is in the data folder, beside the history the running
// server locks, so one data folder has at most one.
const controlFileName = ".gobbonet-control.json"

type controlFile struct {
	PID     int    `json:"pid"`
	URL     string `json:"url"`
	Token   string `json:"token"`
	Version string `json:"version"`
	Started string `json:"started"`
}

func controlPath(dataDir string) string { return filepath.Join(dataDir, controlFileName) }

func newControlToken() (string, error) {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}

// writeControlFile writes the file for this server, readable only by its
// user. Written to a temporary name and renamed, so a reader never sees half.
func writeControlFile(dataDir, localURL, token string) error {
	c := controlFile{PID: os.Getpid(), URL: localURL, Token: token, Version: version.Full(), Started: time.Now().UTC().Format(time.RFC3339Nano)}
	raw, err := json.MarshalIndent(c, "", "  ")
	if err != nil {
		return err
	}
	tmp, err := os.CreateTemp(dataDir, ".gobbonet-control-*.tmp")
	if err != nil {
		return err
	}
	// CreateTemp makes it 0600: only this user can read the token.
	name := tmp.Name()
	if _, err := tmp.Write(append(raw, '\n')); err != nil {
		tmp.Close()
		os.Remove(name)
		return err
	}
	if err := tmp.Close(); err != nil {
		os.Remove(name)
		return err
	}
	if err := os.Rename(name, controlPath(dataDir)); err != nil {
		os.Remove(name)
		return err
	}
	return nil
}

// removeControlFile removes the file if it is still this server's.
func removeControlFile(dataDir, token string) {
	if c, err := readControlFile(dataDir); err == nil && c.Token == token {
		os.Remove(controlPath(dataDir))
	}
}

func readControlFile(dataDir string) (controlFile, error) {
	var c controlFile
	raw, err := os.ReadFile(controlPath(dataDir))
	if err != nil {
		return c, err
	}
	if err := json.Unmarshal(raw, &c); err != nil {
		return c, fmt.Errorf("%s is not readable: %w", controlPath(dataDir), err)
	}
	if c.URL == "" || c.Token == "" {
		return c, fmt.Errorf("%s is incomplete", controlPath(dataDir))
	}
	return c, nil
}

// controlProgram is what to type to run this GobboNet's commands: the
// AppImage or the program file, or plain gobbonet for a package, which puts
// it on PATH. A variable so the ready panel's test can fix it.
var controlProgram = func() string {
	place := update.Locate()
	if place.Kind == update.KindPackage || place.Path == "" {
		return "gobbonet"
	}
	return place.Path
}

// controlHint is the stop or restart command for this server, with --config
// when it was started with a config file the command would not find itself.
func controlHint(cfg config.Config, action string) string {
	prog := controlProgram()
	if strings.ContainsAny(prog, " '\"") {
		prog = "'" + strings.ReplaceAll(prog, "'", `'\''`) + "'"
	}
	hint := prog + " " + action
	if def, _ := config.Discover(""); cfg.Path != "" && filepath.Clean(def) != filepath.Clean(cfg.Path) {
		path := cfg.Path
		if strings.ContainsAny(path, " '\"") {
			path = "'" + strings.ReplaceAll(path, "'", `'\''`) + "'"
		}
		hint += " --config " + path
	}
	return hint
}

func cmdStop(argv []string) error    { return cmdControl("stop", argv) }
func cmdRestart(argv []string) error { return cmdControl("restart", argv) }

// notRunning is what stop and restart say when there is nothing to ask.
func notRunning(dataDir string) error {
	return errNotice{msg: "GobboNet is not running with the data folder " + dataDir + ".\n" +
		"    A GobboNet older than 1.8.5 has no stop command: press Ctrl+C in its terminal,\n" +
		"    or run  pkill -x gobbonet  (on Windows, stop-gobbonet.bat)."}
}

func cmdControl(action string, argv []string) error {
	fs := flag.NewFlagSet("gobbonet "+action, flag.ContinueOnError)
	configPath := stringFlag(fs, "config", "path to config.toml")
	wait := fs.Int("wait", 60, "seconds to wait for it to "+action)
	if err := fs.Parse(argv); err != nil {
		return err
	}
	cfg, err := loadConfig(*configPath)
	if err != nil {
		return err
	}
	c, err := readControlFile(cfg.DataDir)
	if errors.Is(err, os.ErrNotExist) {
		return notRunning(cfg.DataDir)
	}
	if err != nil {
		return err
	}
	base := strings.TrimRight(c.URL, "/")
	u, err := url.Parse(base)
	if err != nil || u.Host == "" {
		return fmt.Errorf("%s names no address", controlPath(cfg.DataDir))
	}

	req, _ := http.NewRequest(http.MethodPost, base+"/control/"+action, nil)
	req.Header.Set(server.ControlHeader, c.Token)
	req.Header.Set("Accept", "application/json")
	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		if !listening(u.Host) {
			// Nothing at that address: the file is left over from a
			// GobboNet that did not get to remove it (killed, or the PC lost
			// power). Remove it, unless a new run wrote another meanwhile.
			removeControlFile(cfg.DataDir, c.Token)
			return notRunning(cfg.DataDir)
		}
		return errNotice{msg: fmt.Sprintf("could not ask GobboNet at %s to %s: %v", base, action, err)}
	}
	resp.Body.Close()
	if resp.StatusCode != http.StatusAccepted {
		return errNotice{msg: fmt.Sprintf("GobboNet at %s refused to %s (HTTP %d). Stop it with Ctrl+C in its terminal, or pkill -x gobbonet", base, action, resp.StatusCode)}
	}

	deadline := time.Now().Add(time.Duration(*wait) * time.Second)
	if action == "stop" {
		fmt.Printf(" [..] stopping GobboNet (pid %d): the chat model and anything else it runs first\n", c.PID)
		for time.Now().Before(deadline) {
			if !listening(u.Host) && !processAlive(c.PID) {
				fmt.Println(" [OK] GobboNet stopped")
				return nil
			}
			time.Sleep(250 * time.Millisecond)
		}
		return errNotice{msg: fmt.Sprintf("GobboNet (pid %d) was asked to stop and is still stopping after %d seconds", c.PID, *wait)}
	}

	fmt.Printf(" [..] restarting GobboNet (pid %d)\n", c.PID)
	for time.Now().Before(deadline) {
		// The restarted server writes a new control file once it is serving.
		if n, err := readControlFile(cfg.DataDir); err == nil && n.Token != c.Token && serving(strings.TrimRight(n.URL, "/")) {
			fmt.Printf(" [OK] GobboNet restarted: %s\n", n.URL)
			return nil
		}
		time.Sleep(250 * time.Millisecond)
	}
	return errNotice{msg: fmt.Sprintf("GobboNet was asked to restart and was not serving again after %d seconds.\n"+
		"    If it does not come back, start it again as you usually do", *wait)}
}

// listening reports whether anything accepts connections at host:port.
func listening(hostport string) bool {
	conn, err := net.DialTimeout("tcp", hostport, 300*time.Millisecond)
	if err != nil {
		return false
	}
	conn.Close()
	return true
}

// serving reports whether GobboNet answers at base: 200, or 401 when the
// password is on, as the launchers check.
func serving(base string) bool {
	client := &http.Client{Timeout: 2 * time.Second}
	req, err := http.NewRequest(http.MethodGet, base+"/health-fileserver", nil)
	if err != nil {
		return false
	}
	req.Header.Set("Accept", "application/json")
	resp, err := client.Do(req)
	if err != nil {
		return false
	}
	resp.Body.Close()
	return resp.StatusCode == http.StatusOK || resp.StatusCode == http.StatusUnauthorized
}

// processAlive reports whether pid still exists. Where that cannot be asked
// (Windows), a closed port is taken as the answer: GobboNet stops its
// children before it exits, and the port closes when it exits.
func processAlive(pid int) bool {
	if pid <= 0 {
		return false
	}
	p, err := os.FindProcess(pid)
	if err != nil {
		return false
	}
	err = p.Signal(syscall.Signal(0))
	if err == nil {
		return true
	}
	return errors.Is(err, syscall.EPERM)
}
