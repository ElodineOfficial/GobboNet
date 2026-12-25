package server

// GobboNet's own voice (1.8.5): Kokoro, set up from CONFIG > Advanced >
// Voice and asked for a reply's words by the 🔊 button. internal/tts does
// the work; this file is the routes.
//
//	GET    /tts/status     on or off, the voice settings, whether Kokoro is
//	                       set up, and the voices
//	POST   /tts/settings   {enabled, voice, speed, read}; this PC only
//	GET    /tts/setup      what SET UP KOKORO would download, and how a
//	                       setup under way is going
//	POST   /tts/setup      set Kokoro up (or again, to repair it); this PC
//	DELETE /tts/setup      cancel a setup under way; this PC only
//	POST   /tts/remove     delete what setup made; this PC only
//	POST   /tts/speak      {text, voice, speed}: a WAV of Kokoro saying text;
//	                       any signed-in device, while the voice is on
//
// Settings and setup are this PC's alone: they download and start programs
// on it. Speaking is everyone's, like a picture: the PC does the work and
// the phone plays what comes back.

import (
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"strconv"
	"strings"

	"github.com/ElodineOfficial/GobboNet/internal/config"
	"github.com/ElodineOfficial/GobboNet/internal/httpx"
	"github.com/ElodineOfficial/GobboNet/internal/tts"
)

const (
	ttsNotOurPage = "Use the voice from GobboNet's own page."
	ttsNotThisPC  = "The voice settings can only be changed on the PC GobboNet runs on."
)

func ttsSettingsOf(cfg config.Config) tts.Settings {
	return tts.Settings{Enabled: cfg.TTSEnabled, Voice: cfg.TTSVoice, Speed: cfg.TTSSpeed, Read: cfg.TTSRead}
}

func (s *Server) handleTTS(w http.ResponseWriter, r *http.Request, path string) {
	switch path {
	case "/tts/status":
		s.ttsStatus(w, r)
	case "/tts/settings":
		s.ttsSettings(w, r)
	case "/tts/setup":
		s.ttsSetup(w, r)
	case "/tts/remove":
		s.ttsRemove(w, r)
	case "/tts/speak":
		s.ttsSpeak(w, r)
	default:
		httpx.Error(w, r, http.StatusNotFound, "not found")
	}
}

type ttsStatusView struct {
	Enabled   bool            `json:"enabled"`
	Voice     string          `json:"voice"`
	Speed     float64         `json:"speed"`
	Read      string          `json:"read"`
	Installed bool            `json:"installed"`
	Usable    bool            `json:"usable"`
	Running   bool            `json:"running"`
	Editable  bool            `json:"editable"`
	Voices    []tts.Voice     `json:"voices"`
	Setup     tts.SetupStatus `json:"setup"`
	Plan      *tts.Plan       `json:"plan,omitempty"`
	LogPath   string          `json:"log_path,omitempty"`
	MaxText   int             `json:"max_text"`
}

func (s *Server) ttsView(r *http.Request, withPlan bool) ttsStatusView {
	set := s.tts.Settings()
	_, installed := s.tts.Installed()
	v := ttsStatusView{
		Enabled: set.Enabled, Voice: set.Voice, Speed: set.Speed, Read: set.Read,
		Installed: installed, Running: s.tts.Running(), Editable: fromThisPC(r),
		Voices: s.tts.Voices(), Setup: s.tts.SetupStatus(), MaxText: tts.MaxText,
	}
	v.Usable = set.Enabled && installed && v.Setup.State != tts.SetupRunning
	if withPlan {
		p := s.tts.MakePlan(comfyFreeBytes(s.cfg.DataDir))
		if !v.Editable {
			p.Folder = ""
		}
		v.Plan = &p
	}
	if v.Editable {
		v.LogPath = s.tts.SetupLogPath()
	}
	return v
}

// GET /tts/status
func (s *Server) ttsStatus(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "GET only")
		return
	}
	if !sameOriginStrict(r, false) {
		httpx.Error(w, r, http.StatusForbidden, ttsNotOurPage)
		return
	}
	httpx.WriteJSON(w, r, http.StatusOK, s.ttsView(r, r.URL.Query().Get("plan") == "1"))
}

// ttsChange is the check every change makes: our page, on this PC.
func (s *Server) ttsChange(w http.ResponseWriter, r *http.Request) bool {
	if !sameOriginStrict(r, true) {
		httpx.Error(w, r, http.StatusForbidden, "Change the voice from GobboNet's own CONFIG panel.")
		return false
	}
	if !fromThisPC(r) {
		httpx.Error(w, r, http.StatusForbidden, ttsNotThisPC)
		return false
	}
	return true
}

// POST /tts/settings {enabled, voice, speed, read}; a key left out keeps
// what is saved.
func (s *Server) ttsSettings(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "POST only")
		return
	}
	if !s.ttsChange(w, r) {
		return
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 4<<10))
	if err != nil {
		httpx.Error(w, r, http.StatusRequestEntityTooLarge, "too large")
		return
	}
	var in struct {
		Enabled *bool    `json:"enabled"`
		Voice   *string  `json:"voice"`
		Speed   *float64 `json:"speed"`
		Read    *string  `json:"read"`
	}
	if json.Unmarshal(raw, &in) != nil {
		httpx.Error(w, r, http.StatusBadRequest, "Send {\"enabled\", \"voice\", \"speed\", \"read\"}.")
		return
	}
	set := s.tts.Settings()
	if in.Enabled != nil {
		set.Enabled = *in.Enabled
	}
	if in.Voice != nil {
		set.Voice = *in.Voice
	}
	if in.Speed != nil {
		set.Speed = *in.Speed
	}
	if in.Read != nil {
		set.Read = *in.Read
	}
	set = set.Normalize()
	if err := set.Check(); err != nil {
		httpx.Error(w, r, http.StatusBadRequest, err.Error())
		return
	}
	if s.cfg.Path == "" {
		httpx.Error(w, r, http.StatusConflict, "This server was started without a config file, so there is nowhere to save the voice settings.")
		return
	}
	err = config.SetAll(s.cfg.Path, [][2]string{
		{"tts_enabled", strconv.FormatBool(set.Enabled)},
		{"tts_voice", set.Voice},
		{"tts_speed", strconv.FormatFloat(set.Speed, 'f', -1, 64)},
		{"tts_read", set.Read},
	})
	if err != nil {
		log.Printf("[tts] could not save the voice settings to %s: %v", s.cfg.Path, err)
		httpx.Error(w, r, http.StatusInternalServerError, "config.toml could not be written, so the voice settings were not changed.")
		return
	}
	if err := s.tts.Update(set); err != nil {
		httpx.Error(w, r, http.StatusBadRequest, err.Error())
		return
	}
	if set.Enabled {
		log.Printf("[tts] the voice is on (%s at %.2gx, reading %s)", set.Voice, set.Speed, set.Read)
	} else {
		log.Printf("[tts] the voice is off")
	}
	httpx.WriteJSON(w, r, http.StatusOK, s.ttsView(r, false))
}

// GET/POST/DELETE /tts/setup
func (s *Server) ttsSetup(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet, http.MethodHead:
		if !sameOriginStrict(r, false) {
			httpx.Error(w, r, http.StatusForbidden, ttsNotOurPage)
			return
		}
		httpx.WriteJSON(w, r, http.StatusOK, s.ttsView(r, r.URL.Query().Get("progress") != "1"))
		return
	case http.MethodPost, http.MethodDelete:
	default:
		httpx.Error(w, r, http.StatusMethodNotAllowed, "GET, POST or DELETE only")
		return
	}
	if !s.ttsChange(w, r) {
		return
	}
	if r.Method == http.MethodDelete {
		if s.tts.CancelSetup() {
			log.Printf("[tts] setup cancelled from the CONFIG panel")
		}
		httpx.WriteJSON(w, r, http.StatusOK, s.ttsView(r, false))
		return
	}
	if s.tts.SetupRunning() {
		httpx.WriteJSON(w, r, http.StatusOK, s.ttsView(r, false))
		return
	}
	if err := s.tts.StartSetup(comfyFreeBytes(s.cfg.DataDir)); err != nil {
		httpx.Error(w, r, http.StatusConflict, err.Error())
		return
	}
	httpx.WriteJSON(w, r, http.StatusAccepted, s.ttsView(r, false))
}

// POST /tts/remove
func (s *Server) ttsRemove(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "POST only")
		return
	}
	if !s.ttsChange(w, r) {
		return
	}
	if s.tts.SetupRunning() {
		httpx.Error(w, r, http.StatusConflict, "Kokoro is being set up; cancel that first.")
		return
	}
	if err := s.tts.Remove(); err != nil {
		log.Printf("[tts] remove: %v", err)
		httpx.Error(w, r, http.StatusInternalServerError, "Not everything could be removed: "+err.Error())
		return
	}
	log.Printf("[tts] removed GobboNet's Kokoro")
	httpx.WriteJSON(w, r, http.StatusOK, s.ttsView(r, true))
}

// POST /tts/speak {text, voice, speed}
func (s *Server) ttsSpeak(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "POST only")
		return
	}
	if !sameOriginStrict(r, true) {
		httpx.Error(w, r, http.StatusForbidden, ttsNotOurPage)
		return
	}
	set := s.tts.Settings()
	if !set.Enabled {
		httpx.Error(w, r, http.StatusConflict, "The voice is switched off. It can be switched on in CONFIG > Advanced > Voice on the PC GobboNet runs on.")
		return
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 32<<10))
	if err != nil {
		httpx.Error(w, r, http.StatusRequestEntityTooLarge, "too much to say at once")
		return
	}
	var in struct {
		Text  string   `json:"text"`
		Voice string   `json:"voice"`
		Speed *float64 `json:"speed"`
	}
	if json.Unmarshal(raw, &in) != nil || strings.TrimSpace(in.Text) == "" {
		httpx.Error(w, r, http.StatusBadRequest, "Send {\"text\": \"what to say\"}.")
		return
	}
	voice := strings.TrimSpace(in.Voice)
	if _, ok := tts.VoiceOf(voice); !ok {
		// A character's voice that this GobboNet does not offer reads in
		// the default one rather than not at all.
		voice = set.Voice
	}
	speed := set.Speed
	if in.Speed != nil && *in.Speed > 0 {
		speed = *in.Speed
	}
	wav, err := s.tts.Say(r.Context(), in.Text, voice, speed)
	if err != nil {
		if r.Context().Err() != nil {
			return
		}
		code := http.StatusBadGateway
		if errors.Is(err, tts.ErrNotSetUp) {
			code = http.StatusConflict
		}
		httpx.Error(w, r, code, err.Error())
		return
	}
	w.Header().Set("Content-Type", "audio/wav")
	w.Header().Set("Content-Length", strconv.Itoa(len(wav)))
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(wav)
}

// applyTTSEdit puts voice settings saved in the config.toml editor in force
// at once, as the CONFIG panel's own SAVE does.
func (s *Server) applyTTSEdit(res config.EditResult) bool {
	changed := false
	for _, k := range res.Changed {
		if strings.HasPrefix(k, "tts_") {
			changed = true
		}
	}
	if !changed {
		return false
	}
	if err := s.tts.Update(ttsSettingsOf(res.New)); err != nil {
		log.Printf("[tts] the voice settings in config.toml apply at the next start: %v", err)
		return false
	}
	return true
}
