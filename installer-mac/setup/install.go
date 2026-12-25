package main

import (
	"archive/tar"
	"bytes"
	"compress/gzip"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"syscall"
	"time"
)

const appName = "GobboNet.app"

// payloadInfo is payload.json, which build-mac.sh writes beside the archives.
type payloadInfo struct {
	Version string           `json:"version"`
	Build   string           `json:"build"`
	Bytes   map[string]int64 `json:"bytes"` // unpacked size of each app
}

// payloadDir is where the two GobboNet.app archives are: in the Installer's
// own Resources. The variable is for running this on a machine without one.
func payloadDir() string {
	if d := os.Getenv("GOBBONET_SETUP_PAYLOAD"); d != "" {
		return d
	}
	exe, err := os.Executable()
	if err != nil {
		return ""
	}
	if r, err := filepath.EvalSymlinks(exe); err == nil {
		exe = r
	}
	return filepath.Join(filepath.Dir(exe), "..", "Resources", "payload")
}

func readPayload(dir string) (payloadInfo, error) {
	var p payloadInfo
	b, err := os.ReadFile(filepath.Join(dir, "payload.json"))
	if err != nil {
		return p, fmt.Errorf("this installer is incomplete; download it again (%w)", err)
	}
	return p, json.Unmarshal(b, &p)
}

// macArch is the chip, not what this program was started as: under Rosetta an
// Intel program on an M-series Mac is told it is on Intel, and GobboNet would
// lose the graphics.
func macArch() string {
	if runtime.GOARCH == "arm64" {
		return "arm64"
	}
	if out, err := exec.Command("/usr/sbin/sysctl", "-n", "hw.optional.arm64").Output(); err == nil && strings.TrimSpace(string(out)) == "1" {
		return "arm64"
	}
	return "x86_64"
}

// install is one run of the installation.
type install struct {
	folder   string // where GobboNet.app goes
	password string // "" leaves it alone
	port     int    // 0 leaves it alone
	log      func(string)
	step     func(done float64) // 0 to 1
}

func cliIn(folder string) string {
	return filepath.Join(folder, appName, "Contents", "Resources", "gobbonet", "gobbonet")
}

// run runs GobboNet's own program and returns what it printed.
func run(stdin string, cli string, args ...string) (string, error) {
	cmd := exec.Command(cli, args...)
	cmd.Dir = "/"
	cmd.Stdin = strings.NewReader(stdin)
	var out bytes.Buffer
	cmd.Stdout, cmd.Stderr = &out, &out
	err := cmd.Run()
	text := strings.TrimSpace(out.String())
	if err != nil && text != "" {
		err = fmt.Errorf("%s", text)
	}
	return text, err
}

// existing is a GobboNet that is already here.
type existing struct {
	Folder      string `json:"folder"`
	Version     string `json:"version"`
	Port        int    `json:"port"`
	PasswordSet bool   `json:"password_set"`
}

func homeApplications() string {
	h, _ := os.UserHomeDir()
	return filepath.Join(h, "Applications")
}

func findExisting(folders ...string) *existing {
	for _, f := range folders {
		cli := cliIn(f)
		if _, err := os.Stat(cli); err != nil {
			continue
		}
		e := &existing{Folder: f}
		if v, err := run("", cli, "version"); err == nil {
			e.Version, _, _ = strings.Cut(v, "-go-")
		}
		if haveConfig() {
			e.Port, _ = strconv.Atoi(first(run("", cli, "config", "get", "listen_port")))
			e.PasswordSet = first(run("", cli, "config", "get", "access_secret")) != ""
		}
		return e
	}
	return nil
}

func first(s string, err error) string {
	if err != nil {
		return ""
	}
	return strings.Trim(s, `"`)
}

func haveConfig() bool {
	base := os.Getenv("XDG_CONFIG_HOME")
	if base == "" {
		h, _ := os.UserHomeDir()
		base = filepath.Join(h, ".config")
	}
	_, err := os.Stat(filepath.Join(base, "gobbonet", "config.toml"))
	return err == nil
}

func freeBytes(dir string) int64 {
	for {
		var st syscall.Statfs_t
		if syscall.Statfs(dir, &st) == nil {
			return int64(st.Bavail) * int64(st.Bsize)
		}
		up := filepath.Dir(dir)
		if up == dir {
			return 0
		}
		dir = up
	}
}

// writable tries what installing does.
func writable(dir string) error {
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return err
	}
	d, err := os.MkdirTemp(dir, ".gobbonet-check-")
	if err != nil {
		return err
	}
	return os.Remove(d)
}

// checkPort says in words why a port cannot be used. ours is the port a
// GobboNet that is already here uses, which it is about to give up.
func checkPort(port, ours int) error {
	if port < 1024 || port > 49151 {
		return errors.New("Choose a port from 1024 to 49151.")
	}
	if port == 11436 || port == 11437 {
		return errors.New("GobboNet's engine uses that one. Choose another.")
	}
	if port == ours {
		return nil
	}
	l, err := net.Listen("tcp", fmt.Sprintf("127.0.0.1:%d", port))
	if err != nil {
		return fmt.Errorf("Something on this Mac is already using port %d. Choose another.", port)
	}
	l.Close()
	return nil
}

// do installs, and leaves an older GobboNet as it was if anything fails.
func (in install) do(dir string, p payloadInfo) error {
	if err := writable(in.folder); err != nil {
		return fmt.Errorf("The installer cannot write to %s. Go back and choose \"Just me\". (%w)", in.folder, err)
	}
	arch := macArch()
	if need, have := p.Bytes[arch], freeBytes(in.folder); have > 0 && have < need+need/4 {
		return fmt.Errorf("There is not enough room in %s: GobboNet needs %d MB and there are %d MB free.", in.folder, need/1e6, have/1e6)
	}

	// A running copy keeps its files and its port. Ask it to stop.
	target := filepath.Join(in.folder, appName)
	if _, err := os.Stat(cliIn(in.folder)); err == nil {
		in.log("Stopping any running GobboNet...")
		if out, err := run("", cliIn(in.folder), "stop"); err != nil && !strings.Contains(out, "not running") {
			return fmt.Errorf("GobboNet is running and did not stop. Quit it from the Dock, then try again. (%s)", out)
		}
		if !quitApp(target) {
			return errors.New("GobboNet is still open. Quit it from the Dock, then try again.")
		}
	}
	in.step(0.05)

	work, err := os.MkdirTemp(in.folder, ".gobbonet-installing-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(work)
	in.log("Unpacking GobboNet " + p.Version + " for " + map[string]string{"arm64": "Apple silicon", "x86_64": "Intel"}[arch] + "...")
	if err := unpack(filepath.Join(dir, "GobboNet-"+arch+".tar.gz"), work, p.Bytes[arch], in); err != nil {
		return fmt.Errorf("GobboNet could not be unpacked: %w", err)
	}

	// Before anything is replaced: does what was unpacked run on this Mac?
	in.log("Checking that it runs on this Mac...")
	v, err := run("", cliIn(work), "version")
	if err != nil {
		return fmt.Errorf("GobboNet does not start on this Mac: %w", err)
	}
	in.log("  gobbonet " + strings.Fields(v + " ?")[0])
	eng := filepath.Join(filepath.Dir(cliIn(work)), "llama-cpp", "llama-server")
	if out, err := run("", eng, "--version"); err != nil {
		return fmt.Errorf("The engine does not start on this Mac: %w", err)
	} else {
		for _, l := range strings.Split(out, "\n") {
			if strings.HasPrefix(l, "version") {
				in.log("  llama.cpp " + strings.TrimSpace(l))
			}
		}
	}
	in.step(0.85)

	in.log("Installing to " + target)
	old := filepath.Join(work, "old.app")
	if err := os.Rename(target, old); err != nil && !os.IsNotExist(err) {
		return fmt.Errorf("macOS did not let the installer replace the GobboNet that is already here. Drag it from %s to the Trash, then try again. Your chats, models and settings are not in it, and stay. (%w)", in.folder, err)
	}
	if err := os.Rename(filepath.Join(work, appName), target); err != nil {
		_ = os.Rename(old, target)
		return err
	}
	in.step(0.9)

	cli := cliIn(in.folder)
	fresh := !haveConfig()
	if in.port != 0 {
		if _, err := run("", cli, "config", "set", "listen_port", strconv.Itoa(in.port)); err != nil {
			return fmt.Errorf("GobboNet is installed, but its port could not be saved: %w", err)
		}
		in.log("Web UI port: " + strconv.Itoa(in.port))
	}
	if fresh {
		// This Mac only, until phone access is asked for.
		if _, err := run("", cli, "config", "set", "listen_host", "127.0.0.1"); err != nil {
			return err
		}
	}
	if in.password != "" {
		in.log("Storing access password...")
		if _, err := run(in.password, cli, "set-password", "--stdin"); err != nil {
			return fmt.Errorf("GobboNet is installed, but the password could not be saved: %w", err)
		}
		in.log("  Access password stored as a salted hash.")
	}
	in.step(1)
	in.log("Completed")
	return nil
}

// quitApp asks GobboNet.app itself to quit, which also ends a first-run setup
// page still waiting, and waits until it has.
func quitApp(target string) bool {
	program := filepath.Join(target, "Contents", "MacOS", "GobboNet")
	open := func() (pids []int) {
		out, _ := exec.Command("/bin/ps", "-axo", "pid=,command=").Output()
		for _, l := range strings.Split(string(out), "\n") {
			id, command, _ := strings.Cut(strings.TrimSpace(l), " ")
			if c := strings.TrimSpace(command); c == program || strings.HasPrefix(c, program+" ") {
				if n, err := strconv.Atoi(id); err == nil {
					pids = append(pids, n)
				}
			}
		}
		return pids
	}
	for _, pid := range open() {
		_ = syscall.Kill(pid, syscall.SIGTERM)
	}
	for end := time.Now().Add(40 * time.Second); time.Now().Before(end); time.Sleep(200 * time.Millisecond) {
		if len(open()) == 0 {
			return true
		}
	}
	return false
}

// allowPhones turns on access from the home network.
func allowPhones(folder string) error {
	_, err := run("", cliIn(folder), "config", "set", "listen_host", "0.0.0.0")
	return err
}

// unpack writes one .tar.gz, names each file to the log, and refuses anything
// that would land outside to.
func unpack(archive, to string, total int64, in install) error {
	f, err := os.Open(archive)
	if err != nil {
		return err
	}
	defer f.Close()
	z, err := gzip.NewReader(f)
	if err != nil {
		return err
	}
	var done int64
	type stamp struct {
		path string
		t    time.Time
	}
	var dirs []stamp
	for t := tar.NewReader(z); ; {
		h, err := t.Next()
		if err == io.EOF {
			break
		}
		if err != nil {
			return err
		}
		name := filepath.Clean(h.Name)
		if name == "." {
			continue
		}
		if !filepath.IsLocal(name) {
			return fmt.Errorf("unexpected path %q", h.Name)
		}
		p := filepath.Join(to, name)
		switch h.Typeflag {
		case tar.TypeDir:
			if err := os.MkdirAll(p, 0o755); err != nil {
				return err
			}
			dirs = append(dirs, stamp{p, h.ModTime})
		case tar.TypeSymlink:
			if !filepath.IsLocal(filepath.Join(filepath.Dir(name), h.Linkname)) {
				return fmt.Errorf("unexpected link %q", h.Name)
			}
			if err := os.Symlink(h.Linkname, p); err != nil {
				return err
			}
		case tar.TypeReg:
			w, err := os.OpenFile(p, os.O_CREATE|os.O_EXCL|os.O_WRONLY, os.FileMode(h.Mode)&0o755|0o600)
			if err != nil {
				return err
			}
			if _, err := io.Copy(w, t); err != nil {
				w.Close()
				return err
			}
			if err := w.Close(); err != nil {
				return err
			}
			_ = os.Chtimes(p, h.ModTime, h.ModTime)
			done += h.Size
			in.log("Extract: " + filepath.Base(p))
			if total > 0 {
				in.step(0.05 + 0.75*min(1, float64(done)/float64(total)))
			}
		}
	}
	for _, d := range dirs {
		_ = os.Chtimes(d.path, d.t, d.t)
	}
	return nil
}
