package server

import (
	"context"
	"encoding/json"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/update"
	"github.com/ElodineOfficial/GobboNet/internal/update/updatetest"
)

// The update button (1.8.0): who may check, install and restart, and the
// rule that nothing older is ever installed. The releases come from a fake
// GitHub on this machine (internal/update/updatetest): since 1.8.2 a release
// is its files, each with the SHA-256 GitHub lists for it, and nothing signed.

var running181 = update.Build{Version: "1.8.1", Build: "1.8.1-go-aaaaaaa", Serial: 1000}

func fakeRelease(tag, build string) updatetest.Release {
	v := strings.TrimPrefix(tag, "v")
	return updatetest.Release{Tag: tag, Assets: map[string][]byte{
		"GobboNet-" + strings.ReplaceAll(v, ".", "_") + "-update.zip": updatetest.UpdateZip([]byte("program " + build)),
		"GobboNetSetup-" + strings.ReplaceAll(v, ".", "_") + ".exe":   []byte("installer"),
	}}
}

const install182 = `{"version":"1.8.2","tag":"v1.8.2"}`

// updateServer is a Server whose update button asks gh and installs over a
// program file in a temporary folder.
func updateServer(t *testing.T, gh *updatetest.Server) (*Server, string) {
	t.Helper()
	s, cfg := newTestServer(t)
	s.cfg.UpdateReleasesURL = gh.ReleasesURL()
	exe := filepath.Join(t.TempDir(), "gobbonet")
	if err := os.WriteFile(exe, []byte("old program"), 0o755); err != nil {
		t.Fatal(err)
	}
	s.upd.place = update.Place{Kind: update.KindFile, Path: exe, Target: "linux-amd64"}
	s.upd.current = func() update.Build { return running181 }
	s.upd.newChecker = gh.Checker
	s.upd.newInstaller = func() *update.Installer {
		return &update.Installer{Client: gh.GuardedClient(), WorkDir: filepath.Join(cfg.DataDir, "update"),
			Smoke: func(_ context.Context, path string) (update.Stamp, error) {
				// The program the fake release carries says which build it is.
				b, err := os.ReadFile(path)
				if err != nil {
					return update.Stamp{}, err
				}
				build := strings.TrimPrefix(string(b), "program ")
				v, _, _ := strings.Cut(build, "-go-")
				return update.Stamp{Version: v, Build: build, Serial: 2000, GOOS: runtime.GOOS, GOARCH: runtime.GOARCH}, nil
			}}
	}
	return s, exe
}

func checkBody(t *testing.T, s *Server, req cfReq) map[string]any {
	t.Helper()
	w := req.do(s)
	if w.Code != 200 {
		t.Fatalf("%s %s: %d %s", req.method, req.path, w.Code, w.Body)
	}
	var out map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &out); err != nil {
		t.Fatal(err)
	}
	return out
}

func TestUpdateCheckOffersANewerRelease(t *testing.T) {
	gh := updatetest.New(t, fakeRelease("v1.8.1", "1.8.1-go-ooooooo"), fakeRelease("v1.8.2", "1.8.2-go-bbbbbbb"))
	s, _ := updateServer(t, gh)
	body := checkBody(t, s, fromPC("GET", "/update/check", ""))
	if body["status"] != "available" {
		t.Fatalf("status = %v, want available: %v", body["status"], body)
	}
	offer, _ := body["offer"].(map[string]any)
	if offer["version"] != "1.8.2" || offer["tag"] != "v1.8.2" || offer["installable"] != true || offer["asset"] != "GobboNet-1_8_2-update.zip" {
		t.Errorf("offer = %v", offer)
	}
	if offer["size"] == nil {
		t.Error("the offer does not say how big the download is")
	}
	if body["source"] != "github.com/ElodineOfficial/gobbonet" {
		t.Errorf("source = %v", body["source"])
	}
	if _, ok := body["signing_key"]; ok {
		t.Error("the answer still talks about a signing key")
	}

	// A phone may check, and is told where to install.
	body = checkBody(t, s, fromPhone("GET", "/update/check", ""))
	if body["status"] != "available" || body["on_this_pc"] != false {
		t.Errorf("from a phone: status %v, on_this_pc %v", body["status"], body["on_this_pc"])
	}
	// The second check came from the cache, not GitHub.
	if n := gh.Hits("/releases"); n != 1 {
		t.Errorf("the release list was asked %d times for two presses within a minute", n)
	}
}

func TestUpdateCheckStates(t *testing.T) {
	gh := updatetest.New(t, fakeRelease("v1.8.1", "1.8.1-go-ooooooo"), fakeRelease("v1.8", "1.8.0-go-zzzzzzz"))
	s, _ := updateServer(t, gh)
	if got := checkBody(t, s, fromPC("GET", "/update/check", ""))["status"]; got != "current" {
		t.Errorf("only this release and older on GitHub: status %v, want current", got)
	}

	// A newer release with nothing this install can take is shown, with its
	// page, and cannot be installed.
	s.upd.lastAt = time.Time{}
	gh.SetReleases(updatetest.Release{Tag: "v1.8.2", Assets: map[string][]byte{"GobboNetSetup-1_8_2.exe": []byte("installer")}})
	body := checkBody(t, s, fromPC("GET", "/update/check", ""))
	offer, _ := body["offer"].(map[string]any)
	if body["status"] != "manual" || offer["version"] != "1.8.2" || offer["installable"] != false {
		t.Errorf("nothing to take: status %v, offer %v", body["status"], offer)
	}
	if notes, _ := body["notes"].([]any); len(notes) == 0 {
		t.Error("the answer does not say why it cannot be installed")
	}
	if w := fromPC("POST", "/update/install", install182).do(s); w.Code != 409 {
		t.Errorf("install with nothing to take: %d, want 409", w.Code)
	}

	s.upd.current = func() update.Build { return update.Build{Version: "dev", Build: "dev"} }
	hits := gh.Hits("/releases")
	if got := checkBody(t, s, fromPC("GET", "/update/check", ""))["status"]; got != "dev" {
		t.Errorf("a dev build: status %v", got)
	}
	if gh.Hits("/releases") != hits {
		t.Error("a dev build asked GitHub anyway")
	}

	s.cfg.UpdateReleasesURL = ""
	if got := checkBody(t, s, fromPC("GET", "/update/check", ""))["status"]; got != "off" {
		t.Errorf("update_releases_url empty: status %v", got)
	}
}

func TestUpdateCheckOnAPackageInstallPointsAtTheRelease(t *testing.T) {
	gh := updatetest.New(t, fakeRelease("v1.8.2", "1.8.2-go-bbbbbbb"))
	s, exe := updateServer(t, gh)
	s.upd.place = update.Place{Kind: update.KindPackage, Path: exe, Target: "linux-amd64", Reason: "installed from a package"}
	body := checkBody(t, s, fromPC("GET", "/update/check", ""))
	if body["status"] != "manual" || body["reason"] != "installed from a package" {
		t.Errorf("status %v reason %v", body["status"], body["reason"])
	}
	w := fromPC("POST", "/update/install", install182).do(s)
	if w.Code != 409 {
		t.Errorf("install on a package install: %d, want 409", w.Code)
	}
}

func TestUpdateRoutesWhoMay(t *testing.T) {
	gh := updatetest.New(t, fakeRelease("v1.8.2", "1.8.2-go-bbbbbbb"))
	s, exe := updateServer(t, gh)
	install := install182

	crossSite := fromPC("GET", "/update/check", "")
	crossSite.origin, crossSite.fetchSite = "https://evil.example", "cross-site"
	if w := crossSite.do(s); w.Code != 403 {
		t.Errorf("a check from another website: %d, want 403", w.Code)
	}
	if w := fromPhone("POST", "/update/install", install).do(s); w.Code != 403 {
		t.Errorf("install from a phone: %d, want 403", w.Code)
	}
	noOrigin := fromPC("POST", "/update/install", install)
	noOrigin.origin = ""
	if w := noOrigin.do(s); w.Code != 403 {
		t.Errorf("install with no Origin: %d, want 403", w.Code)
	}
	evil := fromPC("POST", "/update/install", install)
	evil.origin, evil.fetchSite = "https://evil.example", "cross-site"
	if w := evil.do(s); w.Code != 403 {
		t.Errorf("install from another website: %d, want 403", w.Code)
	}
	if w := fromPhone("POST", "/update/restart", "").do(s); w.Code != 403 {
		t.Errorf("restart from a phone: %d, want 403", w.Code)
	}
	if w := fromPC("GET", "/update/install", "").do(s); w.Code != 405 {
		t.Errorf("GET install: %d, want 405", w.Code)
	}
	if b, _ := os.ReadFile(exe); string(b) != "old program" {
		t.Error("a refused request changed the program")
	}
	if gh.Hits("/download/v1.8.2/GobboNet-1_8_2-update.zip") != 0 {
		t.Error("a refused request downloaded something")
	}
}

func TestUpdateInstallOnlyWhatWasOffered(t *testing.T) {
	gh := updatetest.New(t, fakeRelease("v1.8.2", "1.8.2-go-bbbbbbb"), fakeRelease("v1.8.1", "1.8.1-go-ooooooo"))
	s, exe := updateServer(t, gh)
	for _, body := range []string{
		`{"version":"1.8.3","tag":"v1.8.2"}`,
		`{"version":"1.8.2","tag":"v1.8.3"}`,
		`{"version":"1.8.1","tag":"v1.8.1"}`,
		`{"version":"1.8.2"}`,
		`{"build":"1.8.2-go-bbbbbbb","serial":2000}`,
	} {
		if w := fromPC("POST", "/update/install", body).do(s); w.Code != 409 && w.Code != 400 {
			t.Errorf("install %s: %d, want 409 or 400", body, w.Code)
		}
	}
	if b, _ := os.ReadFile(exe); string(b) != "old program" {
		t.Error("the program changed")
	}
}

func waitInstalled(t *testing.T, s *Server) map[string]any {
	t.Helper()
	deadline := time.Now().Add(10 * time.Second)
	for time.Now().Before(deadline) {
		st := checkBody(t, s, fromPC("GET", "/update/status", ""))
		switch st["state"] {
		case "installed", "failed":
			return st
		}
		time.Sleep(20 * time.Millisecond)
	}
	t.Fatal("the install never finished")
	return nil
}

func TestUpdateInstallAndRestart(t *testing.T) {
	gh := updatetest.New(t, fakeRelease("v1.8.2", "1.8.2-go-bbbbbbb"))
	s, exe := updateServer(t, gh)
	restarted := make(chan struct{}, 1)

	// Before anything is installed there is nothing to restart into.
	s.SetRestart(func() { restarted <- struct{}{} })
	if w := fromPC("POST", "/update/restart", "").do(s); w.Code != 409 {
		t.Errorf("restart with nothing installed: %d, want 409", w.Code)
	}

	w := fromPC("POST", "/update/install", install182).do(s)
	if w.Code != 202 {
		t.Fatalf("install: %d %s", w.Code, w.Body)
	}
	st := waitInstalled(t, s)
	if st["state"] != "installed" || st["build"] != "1.8.2-go-bbbbbbb" || st["can_restart"] != true {
		t.Fatalf("status = %v", st)
	}
	if b, _ := os.ReadFile(exe); string(b) != "program 1.8.2-go-bbbbbbb" {
		t.Errorf("the program is %q", b)
	}
	if _, err := os.Stat(exe + ".old"); err != nil {
		t.Error("the replaced program should wait beside the new one until the next start")
	}

	// A second install is refused until the restart.
	if w := fromPC("POST", "/update/install", install182).do(s); w.Code != 409 {
		t.Errorf("a second install: %d, want 409", w.Code)
	}

	if w := fromPC("POST", "/update/restart", "").do(s); w.Code != 202 {
		t.Fatalf("restart: %d %s", w.Code, w.Body)
	}
	select {
	case <-restarted:
	case <-time.After(3 * time.Second):
		t.Fatal("RESTART NOW did not restart")
	}
}

func TestUpdateRestartWithoutARestarter(t *testing.T) {
	gh := updatetest.New(t, fakeRelease("v1.8.2", "1.8.2-go-bbbbbbb"))
	s, _ := updateServer(t, gh)
	fromPC("POST", "/update/install", install182).do(s)
	if st := waitInstalled(t, s); st["can_restart"] != false {
		t.Errorf("can_restart = %v with no way to restart", st["can_restart"])
	}
	w := fromPC("POST", "/update/restart", "").do(s)
	if w.Code != 409 || !strings.Contains(w.Body.String(), "start it again") {
		t.Errorf("restart with no restarter: %d %s", w.Code, w.Body)
	}
}

func TestUpdateInstallFailureKeepsTheProgram(t *testing.T) {
	r := fakeRelease("v1.8.2", "1.8.2-go-bbbbbbb")
	// GitHub lists one SHA-256 and the download is another file.
	r.Digest = map[string]string{"GobboNet-1_8_2-update.zip": "sha256:" + strings.Repeat("0", 64)}
	gh := updatetest.New(t, r)
	s, exe := updateServer(t, gh)
	fromPC("POST", "/update/install", install182).do(s)
	st := waitInstalled(t, s)
	if st["state"] != "failed" || !strings.Contains(st["error"].(string), "does not match the SHA-256 GitHub lists") {
		t.Errorf("status = %v", st)
	}
	if b, _ := os.ReadFile(exe); string(b) != "old program" {
		t.Error("a failed install changed the program")
	}
	// After a failure the button can be pressed again.
	gh.SetReleases(fakeRelease("v1.8.2", "1.8.2-go-bbbbbbb"))
	s.upd.lastAt = time.Time{}
	if w := fromPC("POST", "/update/install", install182).do(s); w.Code != 202 {
		t.Errorf("retry after a failure: %d", w.Code)
	}
	if st := waitInstalled(t, s); st["state"] != "installed" {
		t.Errorf("retry: %v", st)
	}
}

// A release whose program is not the release its tag names is refused once
// downloaded: the tag says 1.8.2 and the program in it is 1.8.1.
func TestUpdateInstallRefusesAProgramThatIsNotTheRelease(t *testing.T) {
	r := fakeRelease("v1.8.2", "1.8.1-go-ooooooo")
	gh := updatetest.New(t, r)
	s, exe := updateServer(t, gh)
	fromPC("POST", "/update/install", install182).do(s)
	st := waitInstalled(t, s)
	if st["state"] != "failed" || !strings.Contains(st["error"].(string), "not 1.8.2") {
		t.Errorf("status = %v", st)
	}
	if b, _ := os.ReadFile(exe); string(b) != "old program" {
		t.Error("the program changed")
	}
}
