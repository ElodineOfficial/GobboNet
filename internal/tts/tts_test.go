package tts

import (
	"bufio"
	"context"
	"crypto/sha256"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"
)

// The test binary doubles as a fake Kokoro worker (speak.py's protocol)
// when GOBBONET_FAKE_KOKORO is set, and as Python for the fake uv.
func TestMain(m *testing.M) {
	if mode := os.Getenv("GOBBONET_FAKE_KOKORO"); mode != "" {
		os.Exit(fakeWorker(mode))
	}
	os.Exit(m.Run())
}

func fakeWAV(n int) []byte {
	b := make([]byte, 44+n)
	copy(b, "RIFF")
	binary.LittleEndian.PutUint32(b[4:], uint32(36+n))
	copy(b[8:], "WAVE")
	return b
}

func fakeWorker(mode string) int {
	out := os.Stdout
	send := func(head map[string]any, data []byte) {
		raw, _ := json.Marshal(head)
		out.Write(append(raw, '\n'))
		out.Write(data)
	}
	switch mode {
	case "broken":
		send(map[string]any{"ready": false, "error": "Kokoro could not load: no model"}, nil)
		return 1
	case "silent":
		time.Sleep(10 * time.Second)
		return 0
	}
	// The args are -I -u speak.py model voices.
	if len(os.Args) < 6 || os.Args[1] != "-I" {
		send(map[string]any{"ready": false, "error": "bad args " + strings.Join(os.Args[1:], " ")}, nil)
		return 2
	}
	if v := os.Getenv("ORT_DISABLE_TELEMETRY"); mode == "telemetry" && v != "1" {
		send(map[string]any{"ready": false, "error": fmt.Sprintf("ORT_DISABLE_TELEMETRY = %q", v)}, nil)
		return 1
	}
	send(map[string]any{"ready": true, "voices": []string{"af_heart", "am_adam", "bf_emma", "jf_alpha"}}, nil)
	sc := bufio.NewScanner(os.Stdin)
	for sc.Scan() {
		var req struct {
			Text, Voice, Lang string
			Speed             float64
		}
		if json.Unmarshal(sc.Bytes(), &req) != nil {
			send(map[string]any{"ok": false, "error": "not a request"}, nil)
			continue
		}
		switch req.Text {
		case "crash":
			return 3
		case "slow":
			time.Sleep(5 * time.Second)
		case "refuse":
			send(map[string]any{"ok": false, "error": "cannot say that"}, nil)
			continue
		}
		wav := fakeWAV(max(len(req.Text)*2, 64))
		// The language and speed come back in the data, so tests see them.
		tag := []byte(fmt.Sprintf("%s|%s|%.2f", req.Voice, req.Lang, req.Speed))
		copy(wav[44:], tag)
		send(map[string]any{"ok": true, "bytes": len(wav), "rate": 24000}, wav)
	}
	return 0
}

// fakeInstall makes a Service whose Python is the test binary and whose
// model files exist, as a finished setup leaves them.
func fakeInstall(t *testing.T, mode string) *Service {
	t.Helper()
	if runtime.GOOS == "windows" {
		t.Skip("the fake worker uses a symlink")
	}
	t.Setenv("GOBBONET_FAKE_KOKORO", mode)
	s := New(Settings{Enabled: true}, t.TempDir())
	py := s.EnvPython()
	if err := os.MkdirAll(filepath.Dir(py), 0o755); err != nil {
		t.Fatal(err)
	}
	exe, _ := os.Executable()
	if err := os.Symlink(exe, py); err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(s.path(modelsDir), 0o755); err != nil {
		t.Fatal(err)
	}
	for _, m := range modelFiles {
		f, _ := os.Create(s.modelPath(m))
		f.Truncate(m.Bytes)
		f.Close()
	}
	raw, _ := json.Marshal(InstallInfo{KokoroVersion: KokoroVersion})
	os.WriteFile(s.path(installFile), raw, 0o644)
	t.Cleanup(s.Stop)
	return s
}

func TestVoices(t *testing.T) {
	v, ok := VoiceOf("af_heart")
	if !ok || v.Name != "Heart" || v.Lang != "en-us" || v.Gender != "female" || v.Language != "American English" {
		t.Fatalf("af_heart = %+v %v", v, ok)
	}
	if v, ok := VoiceOf("bm_george"); !ok || v.Lang != "en-gb" || v.Gender != "male" {
		t.Fatalf("bm_george = %+v", v)
	}
	for _, bad := range []string{"", "jf_alpha", "zm_yunxi", "xf_nope", "af", "af_", "afheart", "af_Heart", "a__x", "af_he art"} {
		if _, ok := VoiceOf(bad); ok {
			t.Errorf("%q should not be offered", bad)
		}
	}
	all := Voices(knownVoices)
	if len(all) != 41 {
		t.Errorf("%d voices offered, want 41 (54 less 5 Japanese and 8 Mandarin)", len(all))
	}
	if all[0].ID != "af_alloy" || all[len(all)-1].Lang != "pt-br" {
		t.Errorf("order: first %s, last %s", all[0].ID, all[len(all)-1].ID)
	}
	if _, ok := VoiceOf(DefaultVoice); !ok {
		t.Error("the default voice is not offered")
	}
}

func TestSettings(t *testing.T) {
	d := Settings{}.Normalize()
	if d.Voice != DefaultVoice || d.Speed != 1 || d.Read != ReadAll || d.Enabled {
		t.Fatalf("defaults = %+v", d)
	}
	if err := d.Check(); err != nil {
		t.Fatal(err)
	}
	for _, bad := range []Settings{
		{Voice: "jf_alpha", Speed: 1, Read: "all"},
		{Voice: "af_heart", Speed: 3, Read: "all"},
		{Voice: "af_heart", Speed: 0.2, Read: "all"},
		{Voice: "af_heart", Speed: 1, Read: "some"},
	} {
		if bad.Check() == nil {
			t.Errorf("%+v passed", bad)
		}
	}
	s := New(DefaultSettings(), "")
	if err := s.Update(Settings{Voice: "am_adam", Speed: 1.25, Read: "QUOTES"}); err != nil {
		t.Fatal(err)
	}
	if got := s.Settings(); got.Voice != "am_adam" || got.Read != ReadQuotes || got.Speed != 1.25 {
		t.Fatalf("after Update: %+v", got)
	}
	if s.Update(Settings{Voice: "nope"}) == nil {
		t.Fatal("a bad voice was taken")
	}
}

func TestPlan(t *testing.T) {
	if p := New(DefaultSettings(), "").MakePlan(0); p.Supported || p.Problem == "" {
		t.Fatalf("no data folder: %+v", p)
	}
	p := New(DefaultSettings(), t.TempDir()).MakePlan(5 << 30)
	if unsupported(runtime.GOOS, runtime.GOARCH, 0) == "" {
		if !p.Supported || p.DownloadBytes < 150<<20 || p.DownloadBytes > 300<<20 || p.DiskBytes <= p.DownloadBytes {
			t.Fatalf("plan = %+v", p)
		}
	}
	if p.Installed != nil {
		t.Fatal("nothing is installed yet")
	}
	if unsupported("darwin", "arm64", 13) == "" || unsupported("darwin", "arm64", 14) != "" || unsupported("darwin", "arm64", 0) != "" {
		t.Error("macOS 14 is the line")
	}
	if unsupported("darwin", "amd64", 15) == "" || unsupported("windows", "arm64", 0) == "" {
		t.Error("Intel Macs and Windows on ARM have no uv pin or no wheels")
	}
	if unsupported("windows", "amd64", 0) != "" || unsupported("linux", "arm64", 0) != "" {
		t.Error("Windows x64 and Linux ARM are supported")
	}
}

func TestPinsLookRight(t *testing.T) {
	for _, m := range modelFiles {
		if len(m.SHA256) != 64 || m.Bytes < 10<<20 || !strings.HasPrefix(m.URL, "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/") || !strings.HasSuffix(m.URL, "/"+m.File) {
			t.Errorf("pin %+v", m)
		}
	}
	req := string(requirementsTxt)
	if !strings.Contains(req, "kokoro-onnx=="+KokoroVersion) || strings.Count(req, "--hash=sha256:") < 50 {
		t.Error("requirements.txt is not the hash-locked list")
	}
	for _, line := range strings.Split(req, "\n") {
		line = strings.TrimSpace(line)
		if line == "" || strings.HasPrefix(line, "#") || strings.HasPrefix(line, "--hash") {
			continue
		}
		name, _, _ := strings.Cut(line, " ")
		if !strings.Contains(name, "==") {
			t.Errorf("unpinned line %q", line)
		}
	}
	if !strings.Contains(string(speakPy), "os.dup2(2, 1)") {
		t.Error("speak.py must keep stdout for the protocol")
	}
}

func TestSay(t *testing.T) {
	s := fakeInstall(t, "ok")
	ctx := context.Background()
	wav, err := s.Say(ctx, "Hello there.", "bf_emma", 1.5)
	if err != nil {
		t.Fatal(err)
	}
	if string(wav[:4]) != "RIFF" || !strings.HasPrefix(string(wav[44:]), "bf_emma|en-gb|1.50") {
		t.Fatalf("wav = %q", wav[:min(len(wav), 70)])
	}
	if !s.Running() {
		t.Fatal("the worker should stay up")
	}
	// The worker's own list replaces the built-in one.
	if vs := s.Voices(); len(vs) != 3 {
		t.Fatalf("voices = %+v", vs)
	}
	// Speed is held to Kokoro's range.
	wav, _ = s.Say(ctx, "Fast.", "am_adam", 9)
	if !strings.HasPrefix(string(wav[44:]), "am_adam|en-us|2.00") {
		t.Fatalf("speed not held: %q", wav[44:70])
	}
	// A refusal leaves the worker running.
	if _, err := s.Say(ctx, "refuse", "af_heart", 1); err == nil || err.Error() != "cannot say that" {
		t.Fatalf("refuse: %v", err)
	}
	if _, err := s.Say(ctx, "Still here?", "af_heart", 1); err != nil {
		t.Fatalf("after a refusal: %v", err)
	}
	for _, bad := range []struct{ text, voice string }{{"", "af_heart"}, {"x", "jf_alpha"}, {strings.Repeat("a", MaxText+1), "af_heart"}} {
		if _, err := s.Say(ctx, bad.text, bad.voice, 1); err == nil {
			t.Errorf("Say(%.10q, %s) worked", bad.text, bad.voice)
		}
	}
	// A crash fails that request; the next one starts a new worker.
	if _, err := s.Say(ctx, "crash", "af_heart", 1); err == nil {
		t.Fatal("crash said nothing")
	}
	if _, err := s.Say(ctx, "Back again.", "af_heart", 1); err != nil {
		t.Fatalf("after a crash: %v", err)
	}
	// Stop ends it; Say starts it again.
	s.Stop()
	if s.Running() {
		t.Fatal("still running after Stop")
	}
	if _, err := s.Say(ctx, "Once more.", "af_heart", 1); err != nil {
		t.Fatal(err)
	}
	if b, _ := os.ReadFile(s.path(workerFile)); string(b) != string(speakPy) {
		t.Error("speak.py was not written beside the model")
	}
}

func TestWorkerTelemetryOff(t *testing.T) {
	for name, value := range map[string]string{"user has it empty": "", "user sets 0": "0"} {
		t.Run(name, func(t *testing.T) {
			t.Setenv("ORT_DISABLE_TELEMETRY", value)
			s := fakeInstall(t, "telemetry")
			if _, err := s.Say(context.Background(), "Hello.", "af_heart", 1); err != nil {
				t.Fatalf("the worker did not start with telemetry off: %v", err)
			}
		})
	}
}

func TestSayCancelAndTimeout(t *testing.T) {
	s := fakeInstall(t, "ok")
	ctx, cancel := context.WithTimeout(context.Background(), 300*time.Millisecond)
	defer cancel()
	start := time.Now()
	if _, err := s.Say(ctx, "slow", "af_heart", 1); !errors.Is(err, context.DeadlineExceeded) {
		t.Fatalf("cancelled: %v", err)
	}
	if time.Since(start) > 3*time.Second {
		t.Fatal("a cancel did not stop the wait")
	}
	old := requestWait
	requestWait = 300 * time.Millisecond
	defer func() { requestWait = old }()
	if _, err := s.Say(context.Background(), "slow", "af_heart", 1); err == nil || !strings.Contains(err.Error(), "too long") {
		t.Fatalf("timeout: %v", err)
	}
	requestWait = old
	if _, err := s.Say(context.Background(), "Fine now.", "af_heart", 1); err != nil {
		t.Fatal(err)
	}
}

func TestIdleStop(t *testing.T) {
	s := fakeInstall(t, "ok")
	old := idleAfter
	idleAfter = 200 * time.Millisecond
	defer func() { idleAfter = old }()
	if _, err := s.Say(context.Background(), "Hi.", "af_heart", 1); err != nil {
		t.Fatal(err)
	}
	deadline := time.Now().Add(5 * time.Second)
	for s.Running() && time.Now().Before(deadline) {
		time.Sleep(20 * time.Millisecond)
	}
	if s.Running() {
		t.Fatal("the worker was not stopped when idle")
	}
}

func TestWorkerThatCannotLoad(t *testing.T) {
	s := fakeInstall(t, "broken")
	if _, err := s.Say(context.Background(), "Hi.", "af_heart", 1); err == nil || !strings.Contains(err.Error(), "no model") {
		t.Fatalf("broken: %v", err)
	}
	t.Setenv("GOBBONET_FAKE_KOKORO", "silent")
	old := startWait
	startWait = 300 * time.Millisecond
	defer func() { startWait = old }()
	if _, err := s.Say(context.Background(), "Hi.", "af_heart", 1); err == nil || !strings.Contains(err.Error(), "too long") {
		t.Fatalf("silent: %v", err)
	}
}

func TestNotSetUp(t *testing.T) {
	s := New(DefaultSettings(), t.TempDir())
	if _, err := s.Say(context.Background(), "Hi.", "af_heart", 1); !errors.Is(err, ErrNotSetUp) {
		t.Fatalf("err = %v", err)
	}
}

// TestSetup runs the whole setup with a fake uv, a fake Python and model
// files served from here.
func TestSetup(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("the fake uv is a shell script")
	}
	if unsupported(runtime.GOOS, runtime.GOARCH, macOSMajor()) != "" {
		t.Skip("no uv pin here")
	}
	t.Setenv("GOBBONET_FAKE_KOKORO", "ok")
	exe, _ := os.Executable()
	tools := t.TempDir()
	argsLog := filepath.Join(tools, "args.log")
	fakeUV := filepath.Join(tools, "uv")
	script := fmt.Sprintf(`#!/bin/sh
echo "$@" >> %q
case "$1" in
venv) mkdir -p "$2/bin" && ln -s %q "$2/bin/python" ;;
pip) echo "Downloading onnxruntime (12.0MiB)"; echo " Downloaded onnxruntime" ;;
*) exit 9 ;;
esac
`, argsLog, exe)
	os.WriteFile(fakeUV, []byte(script), 0o755)
	oldUV := ensureUV
	ensureUV = func(ctx context.Context, dir string, progress func(int64, int64), logLine func(string, ...any)) (string, error) {
		return fakeUV, nil
	}
	defer func() { ensureUV = oldUV }()

	files := map[string][]byte{"kokoro-v1.0.int8.onnx": []byte("model bytes"), "voices-v1.0.bin": []byte("voice bytes")}
	oldFiles, oldBase := modelFiles, modelURLBase
	defer func() { modelFiles, modelURLBase = oldFiles, oldBase }()
	modelFiles = nil
	for name, b := range files {
		sum := sha256.Sum256(b)
		modelFiles = append(modelFiles, ModelFile{File: name, Bytes: int64(len(b)), SHA256: hex.EncodeToString(sum[:])})
	}
	hits := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		hits++
		w.Write(files[strings.TrimPrefix(r.URL.Path, "/")])
	}))
	defer srv.Close()
	modelURLBase = srv.URL

	s := New(DefaultSettings(), t.TempDir())
	defer s.Stop()
	wait := func() SetupStatus {
		deadline := time.Now().Add(20 * time.Second)
		for s.SetupRunning() && time.Now().Before(deadline) {
			time.Sleep(20 * time.Millisecond)
		}
		return s.SetupStatus()
	}
	// Too little space stops it before anything is downloaded.
	if err := s.StartSetup(10 << 20); err != nil {
		t.Fatal(err)
	}
	if st := wait(); st.State != SetupFailed || !strings.Contains(st.Message, "free space") {
		t.Fatalf("low space: %+v", st)
	}
	if err := s.StartSetup(0); err != nil {
		t.Fatal(err)
	}
	st := wait()
	if st.State != SetupDone || st.Percent != 100 {
		t.Fatalf("setup: %+v\n%s", st, readFile(s.SetupLogPath()))
	}
	info, ok := s.Installed()
	if !ok || info.KokoroVersion != KokoroVersion || info.Voices != 4 {
		t.Fatalf("installed = %+v %v", info, ok)
	}
	args := readFile(argsLog)
	if !strings.Contains(args, "venv "+s.path(envDir)+" --python "+PythonVersion) ||
		!strings.Contains(args, "--require-hashes --only-binary :all: -r "+s.path(reqFile)) {
		t.Fatalf("uv was asked:\n%s", args)
	}
	if b, _ := os.ReadFile(s.path(reqFile)); string(b) != string(requirementsTxt) {
		t.Fatal("requirements.txt was not written")
	}
	if !strings.Contains(readFile(s.SetupLogPath()), "said hello") {
		t.Fatal("the first hello is not in the log")
	}
	// Again: the model files are already here and checked, not fetched.
	hits = 0
	if err := s.StartSetup(0); err != nil {
		t.Fatal(err)
	}
	if st := wait(); st.State != SetupDone || hits != 0 {
		t.Fatalf("again: %+v, %d downloads", st, hits)
	}
	// A model file that changed on disk is fetched again.
	os.WriteFile(s.path(modelsDir, "voices-v1.0.bin"), []byte("VOICE BYTES"), 0o644)
	if err := s.StartSetup(0); err != nil {
		t.Fatal(err)
	}
	if st := wait(); st.State != SetupDone || hits != 1 {
		t.Fatalf("repair: %+v, %d downloads", st, hits)
	}
	// Remove leaves nothing.
	if err := s.Remove(); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(s.Folder()); !os.IsNotExist(err) {
		t.Fatal("the kokoro folder is still there")
	}
	if _, ok := s.Installed(); ok {
		t.Fatal("still installed after Remove")
	}
}

func TestSetupCancel(t *testing.T) {
	if runtime.GOOS == "windows" || unsupported(runtime.GOOS, runtime.GOARCH, macOSMajor()) != "" {
		t.Skip()
	}
	block := make(chan struct{})
	oldUV := ensureUV
	ensureUV = func(ctx context.Context, dir string, progress func(int64, int64), logLine func(string, ...any)) (string, error) {
		close(block)
		<-ctx.Done()
		return "", ctx.Err()
	}
	defer func() { ensureUV = oldUV }()
	s := New(DefaultSettings(), t.TempDir())
	if err := s.StartSetup(0); err != nil {
		t.Fatal(err)
	}
	<-block
	if err := s.StartSetup(0); err == nil {
		t.Fatal("a second setup started")
	}
	if !s.CancelSetup() {
		t.Fatal("nothing to cancel")
	}
	if st := s.SetupStatus(); st.State != SetupCancelled {
		t.Fatalf("after cancel: %+v", st)
	}
}

func readFile(p string) string {
	b, _ := os.ReadFile(p)
	return string(b)
}
