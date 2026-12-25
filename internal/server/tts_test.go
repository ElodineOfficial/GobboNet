package server

import (
	"encoding/json"
	"os"
	"strings"
	"testing"

	"github.com/ElodineOfficial/GobboNet/internal/config"
)

// Kokoro's routes (1.8.5). internal/tts tests the worker and the setup
// with fakes; these test who may do what.

func ttsReq(s *Server, method, path, body string, mod func(*cfReq)) (int, map[string]any, string) {
	w := comfyReq(s, method, path, body, mod)
	var out map[string]any
	json.Unmarshal(w.Body.Bytes(), &out)
	return w.Code, out, w.Body.String()
}

func TestTTSStatusIsOffByDefault(t *testing.T) {
	s, _ := comfyServer(t, nil)
	code, st, body := ttsReq(s, "GET", "/tts/status", "", nil)
	if code != 200 || st["enabled"] != false || st["installed"] != false || st["usable"] != false || st["voice"] != "af_heart" || st["read"] != "all" || st["editable"] != true {
		t.Fatalf("%d %s", code, body)
	}
	voices, _ := st["voices"].([]any)
	if len(voices) != 41 {
		t.Errorf("%d voices offered", len(voices))
	}
	if _, ok := st["log_path"]; !ok {
		t.Error("this PC is not told where the setup log is")
	}
	// ?plan=1 adds what setup would download.
	if _, st, _ := ttsReq(s, "GET", "/tts/status?plan=1", "", nil); st["plan"] == nil {
		t.Error("no plan")
	}
	// A phone may read it, but not where the files are.
	code, st, body = ttsReq(s, "GET", "/tts/status?plan=1", "", comfyFromPhone)
	if code != 200 || st["editable"] != false || strings.Contains(body, "log_path") || strings.Contains(body, `"folder"`) {
		t.Errorf("from a phone: %d %s", code, body)
	}
	if code, _, _ := ttsReq(s, "GET", "/tts/status", "", func(c *cfReq) { c.origin = "https://evil.example" }); code != 403 {
		t.Errorf("another site: %d", code)
	}
	if code, _, _ := ttsReq(s, "GET", "/tts/nope", "", nil); code != 404 {
		t.Errorf("an unknown route: %d", code)
	}
}

func TestTTSSettingsSaveToTheFile(t *testing.T) {
	s, cfg := comfyServer(t, nil)
	code, st, body := ttsReq(s, "POST", "/tts/settings", `{"enabled":true,"voice":"bm_george","speed":1.25,"read":"quotes"}`, nil)
	if code != 200 || st["enabled"] != true || st["voice"] != "bm_george" || st["speed"] != 1.25 || st["read"] != "quotes" {
		t.Fatalf("%d %s", code, body)
	}
	if st["usable"] != false {
		t.Error("usable before it is set up")
	}
	saved, err := config.Load(cfg.Path)
	if err != nil {
		t.Fatal(err)
	}
	if !saved.TTSEnabled || saved.TTSVoice != "bm_george" || saved.TTSSpeed != 1.25 || saved.TTSRead != "quotes" {
		t.Errorf("config.toml says %+v %q %v %q", saved.TTSEnabled, saved.TTSVoice, saved.TTSSpeed, saved.TTSRead)
	}
	// A key left out keeps what is saved.
	if code, st, _ := ttsReq(s, "POST", "/tts/settings", `{"enabled":false}`, nil); code != 200 || st["voice"] != "bm_george" {
		t.Errorf("switching off: %d %v", code, st)
	}
	before, _ := os.ReadFile(cfg.Path)
	for _, bad := range []string{`{"voice":"jf_alpha"}`, `{"speed":4}`, `{"read":"some"}`, `not json`} {
		if code, _, _ := ttsReq(s, "POST", "/tts/settings", bad, nil); code != 400 {
			t.Errorf("%s: %d", bad, code)
		}
	}
	after, _ := os.ReadFile(cfg.Path)
	if string(before) != string(after) {
		t.Error("a refused setting changed config.toml")
	}
}

func TestTTSChangesAreThisPCsAlone(t *testing.T) {
	s, cfg := comfyServer(t, nil)
	before, _ := os.ReadFile(cfg.Path)
	cases := map[string]func(*cfReq){
		"a phone":           comfyFromPhone,
		"another site":      func(c *cfReq) { c.origin = "https://evil.example" },
		"no Origin":         func(c *cfReq) { c.origin = "" },
		"a forwarded proxy": func(c *cfReq) { c.headers = map[string]string{"X-Forwarded-For": "10.0.0.9"} },
	}
	for name, mod := range cases {
		for _, rq := range []struct{ method, path, body string }{
			{"POST", "/tts/settings", `{"enabled":true}`},
			{"POST", "/tts/setup", ``},
			{"DELETE", "/tts/setup", ``},
			{"POST", "/tts/remove", ``},
		} {
			if code, _, body := ttsReq(s, rq.method, rq.path, rq.body, mod); code != 403 {
				t.Errorf("%s %s from %s: %d %s", rq.method, rq.path, name, code, body)
			}
		}
	}
	after, _ := os.ReadFile(cfg.Path)
	if string(before) != string(after) || s.tts.Settings().Enabled || s.tts.SetupRunning() {
		t.Error("a refused change changed something")
	}
}

func TestTTSSpeak(t *testing.T) {
	s, _ := comfyServer(t, nil)
	// Off: refused, from anywhere.
	if code, _, body := ttsReq(s, "POST", "/tts/speak", `{"text":"Hello."}`, comfyFromPhone); code != 409 || !strings.Contains(body, "switched off") {
		t.Errorf("off: %d %s", code, body)
	}
	if code, _, _ := ttsReq(s, "POST", "/tts/settings", `{"enabled":true}`, nil); code != 200 {
		t.Fatal(code)
	}
	// On but not set up: a phone is told so, in words.
	if code, _, body := ttsReq(s, "POST", "/tts/speak", `{"text":"Hello.","voice":"not_a_voice"}`, comfyFromPhone); code != 409 || !strings.Contains(body, "SET UP KOKORO") {
		t.Errorf("not set up: %d %s", code, body)
	}
	if code, _, _ := ttsReq(s, "POST", "/tts/speak", `{"text":""}`, nil); code != 400 {
		t.Errorf("nothing to say: %d", code)
	}
	if code, _, _ := ttsReq(s, "POST", "/tts/speak", `{"text":"x"}`, func(c *cfReq) { c.origin = "https://evil.example" }); code != 403 {
		t.Errorf("another site: %d", code)
	}
	if code, _, _ := ttsReq(s, "POST", "/tts/speak", `{"text":"x"}`, func(c *cfReq) { c.origin = "" }); code != 403 {
		t.Errorf("no Origin: %d", code)
	}
	if code, _, _ := ttsReq(s, "GET", "/tts/speak", ``, nil); code != 405 {
		t.Errorf("GET: %d", code)
	}
}

func TestTTSEditInConfigFileAppliesNow(t *testing.T) {
	s, cfg := comfyServer(t, nil)
	view := openConfig(t, s)
	text, _ := view["text"].(string)
	version, _ := view["version"].(string)
	text = strings.Replace(text, `tts_voice = "af_heart"`, `tts_voice = "am_adam"`, 1)
	w := saveConfig(s, text, version)
	if w.Code != 200 || !strings.Contains(w.Body.String(), "tts_voice") {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
	if s.tts.Settings().Voice != "am_adam" {
		t.Errorf("voice is %q", s.tts.Settings().Voice)
	}
	_ = cfg
}
