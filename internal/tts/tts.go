// Package tts is GobboNet's own voice (1.8.5): Kokoro, a small
// text-to-speech model (82 million parameters, Apache 2.0) that runs on the
// CPU of an ordinary PC, set up and run from CONFIG > Advanced > Voice the
// way ComfyUI is. Nobody installs anything by hand and nothing goes
// outside GobboNet's own data folder:
//
//	kokoro/
//	  bin/        uv, the installer (the same pinned uv ComfyUI's setup uses)
//	  py/         the Python uv sets up for Kokoro
//	  env/        its packages, from requirements.txt, every file hash-checked
//	  models/     the model and its voices, pinned in pins.go
//	  speak.py    the worker GobboNet starts (speaker.go)
//	  install.json   what was set up
//	  setup.log      everything the setup printed
//	  kokoro.log     what the worker printed
//
// The page asks /tts/speak for a message's words in a voice and plays the
// WAV that comes back. Nothing is sent anywhere: the voice is made on this
// PC.
package tts

import (
	"errors"
	"math"
	"path/filepath"
	"strings"
	"sync"
)

// What to read aloud.
const (
	ReadAll    = "all"    // every word of the reply
	ReadQuotes = "quotes" // only what is in quotation marks, the speech
)

// Settings are the voice settings (config.toml: tts_*).
type Settings struct {
	Enabled bool
	Voice   string
	Speed   float64
	Read    string
}

// DefaultSettings are the settings when config.toml says nothing.
func DefaultSettings() Settings {
	return Settings{Enabled: false, Voice: DefaultVoice, Speed: 1.0, Read: ReadAll}
}

// Speed limits: Kokoro reads at half to twice its own pace.
const (
	MinSpeed = 0.5
	MaxSpeed = 2.0
)

// Check reports a setting that cannot be used, in a person's words.
func (s Settings) Check() error {
	if _, ok := VoiceOf(s.Voice); !ok {
		return errors.New("tts_voice must be one of Kokoro's voices, like af_heart; CONFIG > Advanced > Voice lists them")
	}
	if math.IsNaN(s.Speed) || s.Speed < MinSpeed || s.Speed > MaxSpeed {
		return errors.New("tts_speed must be from 0.5 to 2.0")
	}
	if s.Read != ReadAll && s.Read != ReadQuotes {
		return errors.New(`tts_read must be "all" or "quotes"`)
	}
	return nil
}

// Normalize fills what is empty with the defaults.
func (s Settings) Normalize() Settings {
	d := DefaultSettings()
	s.Voice = strings.TrimSpace(s.Voice)
	if s.Voice == "" {
		s.Voice = d.Voice
	}
	if s.Speed == 0 {
		s.Speed = d.Speed
	}
	s.Read = strings.ToLower(strings.TrimSpace(s.Read))
	if s.Read == "" {
		s.Read = d.Read
	}
	return s
}

// Service is GobboNet's Kokoro: its setup and its worker.
type Service struct {
	dir string

	mu  sync.Mutex
	set Settings

	setupOnce sync.Once
	setup     *setupJob

	speaker *speaker
}

// New makes the service; dataDir "" means there is nowhere to set it up.
func New(set Settings, dataDir string) *Service {
	s := &Service{set: set.Normalize()}
	if dataDir != "" {
		s.dir = filepath.Join(dataDir, dirName)
	}
	s.speaker = newSpeaker(s)
	return s
}

// Settings are the settings now.
func (s *Service) Settings() Settings {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.set
}

// Update replaces the settings, once they are checked.
func (s *Service) Update(set Settings) error {
	set = set.Normalize()
	if err := set.Check(); err != nil {
		return err
	}
	s.mu.Lock()
	s.set = set
	s.mu.Unlock()
	if !set.Enabled {
		s.speaker.Stop()
	}
	return nil
}

// Folder is the kokoro folder.
func (s *Service) Folder() string { return s.dir }

func (s *Service) path(parts ...string) string {
	return filepath.Join(append([]string{s.dir}, parts...)...)
}
