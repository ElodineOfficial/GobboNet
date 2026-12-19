//go:build !windows

package server

import (
	"encoding/json"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/comfy"
	"github.com/ElodineOfficial/GobboNet/internal/config"
)

// GobboNet's own ComfyUI (1.8.4): the routes for setting it up, and the
// ComfyUI it starts. internal/comfy tests a whole setup with a stand-in uv;
// here a ComfyUI is put where setup leaves one (install.json, env/bin/python,
// app/main.py), with a stand-in Python that answers as ComfyUI does, so the
// server's side runs for real.

// fakeComfyPy answers /system_stats and /object_info as ComfyUI does, and
// lists the models in --base-directory's models/checkpoints.
const fakeComfyPy = `
import json, os, sys
from http.server import BaseHTTPRequestHandler, HTTPServer
args = sys.argv[1:]
port = int(args[args.index("--port") + 1])
base = args[args.index("--base-directory") + 1]
with open(os.environ["FAKE_COMFY_ARGS"], "a") as f:
    f.write(" ".join(args) + "\n")
class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass
    def send(self, obj):
        b = json.dumps(obj).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)
    def do_GET(self):
        if self.path == "/system_stats":
            return self.send({"system": {"comfyui_version": "0.48.2"}, "devices": [{"name": "cuda:0 NVIDIA GeForce RTX 4070", "type": "cuda", "vram_total": 12878086144, "vram_free": 11811160064}]})
        if self.path == "/object_info/CheckpointLoaderSimple":
            names = sorted(os.listdir(os.path.join(base, "models", "checkpoints")))
            return self.send({"CheckpointLoaderSimple": {"input": {"required": {"ckpt_name": [names, {}]}}}})
        if self.path.startswith("/object_info/"):
            return self.send({self.path[len("/object_info/"):]: {}})
        self.send_response(404)
        self.end_headers()
print("Starting server", flush=True)
HTTPServer(("127.0.0.1", port), H).serve_forever()
`

type comfyInstall struct {
	dir, args string
}

// installFakeComfy puts a ComfyUI where setup would, under the server's
// data folder.
func installFakeComfy(t *testing.T, cfg config.Config) comfyInstall {
	t.Helper()
	py, err := exec.LookPath("python3")
	if err != nil {
		t.Skip("python3 is needed for the stand-in ComfyUI")
	}
	dir := filepath.Join(cfg.DataDir, "comfyui")
	ins := comfyInstall{dir: dir, args: filepath.Join(t.TempDir(), "comfy-args")}
	for _, d := range []string{"env/bin", "app", "base/models/checkpoints"} {
		if err := os.MkdirAll(filepath.Join(dir, d), 0o755); err != nil {
			t.Fatal(err)
		}
	}
	script := filepath.Join(t.TempDir(), "fake_comfy.py")
	os.WriteFile(script, []byte(fakeComfyPy), 0o644)
	// ComfyUI is started as: python -s app/main.py --listen ... ; the
	// stand-in drops the first two.
	os.WriteFile(filepath.Join(dir, "env/bin/python"), []byte("#!/bin/sh\nshift 2\nFAKE_COMFY_ARGS='"+ins.args+"' exec '"+py+"' -I '"+script+"' \"$@\"\n"), 0o755)
	os.WriteFile(filepath.Join(dir, "app/main.py"), []byte("# ComfyUI\n"), 0o644)
	os.WriteFile(filepath.Join(dir, "base/models/checkpoints/v1-5-pruned-emaonly.safetensors"), []byte("model"), 0o644)
	info, _ := json.Marshal(comfy.InstallInfo{ComfyVersion: comfy.ComfyVersion, Python: "3.13", Torch: "auto", TorchLabel: "NVIDIA CUDA",
		Device: "cuda", DeviceName: "NVIDIA GeForce RTX 4070", TorchVersion: "2.11.0+cu130", Starter: "v1-5-pruned-emaonly.safetensors",
		Manager: true, InstalledAt: time.Now().UTC()})
	os.WriteFile(filepath.Join(dir, "install.json"), info, 0o644)
	return ins
}

func managedComfyServer(t *testing.T) (*Server, config.Config) {
	t.Helper()
	srv, cfg := newTestServer(t)
	srv.Shutdown()
	if err := os.WriteFile(cfg.Path, []byte(config.DefaultTOML), 0o600); err != nil {
		t.Fatal(err)
	}
	cfg.ComfyUIEnabled = true
	cfg.ComfyUIMode = comfy.ModeGobboNet
	return nil, cfg
}

func startServer(t *testing.T, cfg config.Config) *Server {
	t.Helper()
	s, err := New(cfg, config.ModeRemote, nil)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(s.Shutdown)
	return s
}

func TestComfySetupPlanAndWhoMayChangeIt(t *testing.T) {
	_, cfg := managedComfyServer(t)
	s := startServer(t, cfg)

	// Not set up: the status says what to press, and TEST says so too.
	w := comfyReq(s, "GET", "/comfy/status", "", nil)
	var st struct {
		Mode      string
		Usable    bool
		Installed bool
		Detail    string
	}
	json.Unmarshal(w.Body.Bytes(), &st)
	if st.Mode != comfy.ModeGobboNet || st.Usable || st.Installed || !strings.Contains(st.Detail, "SET UP COMFYUI") {
		t.Fatalf("not set up: %s", w.Body)
	}
	w = comfyReq(s, "POST", "/comfy/test", "", nil)
	if w.Code != 200 || !strings.Contains(w.Body.String(), "SET UP COMFYUI") {
		t.Fatalf("TEST before setup: %d %s", w.Code, w.Body)
	}

	// The plan, before anything is downloaded.
	w = comfyReq(s, "GET", "/comfy/setup", "", nil)
	var v struct {
		Plan struct {
			Supported     bool
			ComfyVersion  string `json:"comfyui_version"`
			GPU           struct{ Kind string }
			TorchLabel    string `json:"torch_label"`
			DownloadBytes int64  `json:"download_bytes"`
			Folder        string
			Starters      []struct{ Key, URL, SHA256 string }
		}
		Progress struct{ State string }
		Editable bool
		LogPath  string `json:"log_path"`
	}
	json.Unmarshal(w.Body.Bytes(), &v)
	if w.Code != 200 || v.Plan.ComfyVersion != comfy.ComfyVersion || v.Plan.GPU.Kind != comfy.GPUUnknown || v.Progress.State != "idle" || !v.Editable {
		t.Fatalf("plan: %d %s", w.Code, w.Body)
	}
	if v.Plan.Supported && (v.Plan.DownloadBytes <= 0 || !strings.HasSuffix(v.Plan.Folder, "comfyui") || v.LogPath == "") {
		t.Fatalf("plan for this PC: %s", w.Body)
	}
	if strings.Contains(w.Body.String(), "/resolve/") || strings.Contains(w.Body.String(), `"sha256"`) {
		t.Error("the page is told where the models come from, which it has no use for")
	}

	// From a phone: it may look, without the PC's folders, and change nothing.
	w = comfyReq(s, "GET", "/comfy/setup", "", comfyFromPhone)
	if w.Code != 200 || strings.Contains(w.Body.String(), `"folder"`) || strings.Contains(w.Body.String(), "log_path") || !strings.Contains(w.Body.String(), `"editable":false`) {
		t.Fatalf("from a phone: %d %s", w.Code, w.Body)
	}
	for _, c := range []struct{ method, path, body string }{
		{"POST", "/comfy/setup", `{"starter":"sd15"}`},
		{"DELETE", "/comfy/setup", ""},
		{"POST", "/comfy/run", `{"action":"start"}`},
		{"POST", "/comfy/remove", `{"everything":true}`},
	} {
		if w := comfyReq(s, c.method, c.path, c.body, comfyFromPhone); w.Code != 403 {
			t.Errorf("%s %s from a phone: %d %s", c.method, c.path, w.Code, w.Body)
		}
		if w := comfyReq(s, c.method, c.path, c.body, func(r *cfReq) { r.origin = "https://evil.example" }); w.Code != 403 {
			t.Errorf("%s %s from another site: %d", c.method, c.path, w.Code)
		}
	}
	if w := comfyReq(s, "POST", "/comfy/setup", `{"starter":"flux"}`, nil); w.Code != 400 {
		t.Errorf("an unknown starter: %d %s", w.Code, w.Body)
	}
	if w := comfyReq(s, "POST", "/comfy/run", `{"action":"start"}`, nil); w.Code != 409 || !strings.Contains(w.Body.String(), "not set up") {
		t.Errorf("START before setup: %d %s", w.Code, w.Body)
	}
	if w := comfyReq(s, "POST", "/comfy/run", `{"action":"explode"}`, nil); w.Code != 400 {
		t.Errorf("an unknown action: %d", w.Code)
	}
	// Nothing to cancel is not an error.
	if w := comfyReq(s, "DELETE", "/comfy/setup", "", nil); w.Code != 200 {
		t.Errorf("cancel with nothing running: %d %s", w.Code, w.Body)
	}
}

func TestComfyGobboNetRunsItsOwnComfyUI(t *testing.T) {
	_, cfg := managedComfyServer(t)
	ins := installFakeComfy(t, cfg)
	s := startServer(t, cfg)

	// Set up: the models are listed without starting it.
	w := comfyReq(s, "GET", "/comfy/status", "", nil)
	var st struct {
		Usable, Installed bool
		Checkpoints       []string
		Runner            struct{ State, URL string }
	}
	json.Unmarshal(w.Body.Bytes(), &st)
	if !st.Installed || !st.Usable || len(st.Checkpoints) != 1 || st.Checkpoints[0] != "v1-5-pruned-emaonly.safetensors" || st.Runner.State != "off" {
		t.Fatalf("set up, not started: %s", w.Body)
	}
	if _, err := os.Stat(ins.args); err == nil {
		t.Fatal("ComfyUI was started just by opening CONFIG")
	}

	// TEST starts it, and finds what it has.
	w = comfyReq(s, "POST", "/comfy/test", `{"mode":"gobbonet","checkpoint":""}`, nil)
	var tr struct {
		OK, Ready   bool
		URL         string
		Checkpoints []string
		Error       string
	}
	json.Unmarshal(w.Body.Bytes(), &tr)
	if w.Code != 200 || !tr.OK || !tr.Ready || len(tr.Checkpoints) != 1 || !strings.HasPrefix(tr.URL, "http://127.0.0.1:81") {
		t.Fatalf("TEST of GobboNet's own ComfyUI: %d %s", w.Code, w.Body)
	}
	args, _ := os.ReadFile(ins.args)
	for _, want := range []string{"--listen 127.0.0.1", "--disable-auto-launch", "--base-directory " + filepath.Join(ins.dir, "base"), "--enable-manager"} {
		if !strings.Contains(string(args), want) {
			t.Errorf("ComfyUI was started without %s: %s", want, args)
		}
	}
	if strings.Contains(string(args), "--cpu") {
		t.Error("--cpu for a PyTorch that found a card")
	}
	if log, _ := os.ReadFile(filepath.Join(ins.dir, "comfyui.log")); !strings.Contains(string(log), "Starting server") {
		t.Errorf("comfyui.log: %q", log)
	}

	// The chat model standing down takes ComfyUI with it.
	s.comfyStandDown()
	w = comfyReq(s, "GET", "/comfy/setup?progress=1", "", nil)
	if !strings.Contains(w.Body.String(), `"state":"standby"`) {
		t.Fatalf("after the chat model stood down: %s", w.Body)
	}

	// START and STOP.
	w = comfyReq(s, "POST", "/comfy/run", `{"action":"start"}`, nil)
	if w.Code != 200 || !strings.Contains(w.Body.String(), `"state":"running"`) {
		t.Fatalf("START: %d %s", w.Code, w.Body)
	}
	w = comfyReq(s, "POST", "/comfy/run", `{"action":"stop"}`, nil)
	if w.Code != 200 || !strings.Contains(w.Body.String(), `"state":"off"`) {
		t.Fatalf("STOP: %d %s", w.Code, w.Body)
	}

	// Switching to "I already run ComfyUI myself" lets GobboNet's go.
	comfyReq(s, "POST", "/comfy/run", `{"action":"start"}`, nil)
	w = comfyReq(s, "POST", "/comfy/settings", `{"enabled":true,"mode":"own","url":"http://127.0.0.1:8188","checkpoint":""}`, nil)
	if w.Code != 200 || !strings.Contains(w.Body.String(), `"mode":"own"`) {
		t.Fatalf("saving the own mode: %d %s", w.Code, w.Body)
	}
	if b, _ := os.ReadFile(cfg.Path); !strings.Contains(string(b), `comfyui_mode = "own"`) {
		t.Errorf("config.toml was not changed: %s", b)
	}
	s.comfyRunMu.Lock()
	gone := s.comfyRun == nil
	s.comfyRunMu.Unlock()
	if !gone {
		t.Error("GobboNet's ComfyUI kept running after switching to the own mode")
	}

	// REMOVE keeps the models unless asked.
	w = comfyReq(s, "POST", "/comfy/remove", `{"everything":false}`, nil)
	if w.Code != 200 {
		t.Fatalf("REMOVE: %d %s", w.Code, w.Body)
	}
	if _, err := os.Stat(filepath.Join(ins.dir, "install.json")); err == nil {
		t.Error("install.json kept after REMOVE")
	}
	if _, err := os.Stat(filepath.Join(ins.dir, "base/models/checkpoints/v1-5-pruned-emaonly.safetensors")); err != nil {
		t.Error("REMOVE took the models")
	}
	w = comfyReq(s, "POST", "/comfy/remove", `{"everything":true}`, nil)
	if _, err := os.Stat(filepath.Join(ins.dir, "base")); w.Code != 200 || err == nil {
		t.Errorf("REMOVE with everything: %d, base kept=%v", w.Code, err == nil)
	}
}

func TestComfyIdleMinutesStopIt(t *testing.T) {
	_, cfg := managedComfyServer(t)
	installFakeComfy(t, cfg)
	cfg.ComfyUIIdleMinutes = 0
	s := startServer(t, cfg)
	run := s.comfyRunner()
	if run == nil {
		t.Fatal("no runner for a set-up ComfyUI")
	}
	if st := run.Status(); st.IdleMinutes != 0 {
		t.Errorf("comfyui_idle_minutes = 0 should never stand down: %+v", st)
	}
	s.dropComfyRunner()
	set := s.comfy.Settings()
	set.IdleMinutes = 3
	if _, err := s.comfy.Update(set); err != nil {
		t.Fatal(err)
	}
	if st := s.comfyRunner().Status(); st.IdleMinutes != 3 {
		t.Errorf("idle minutes: %+v", st)
	}
}
