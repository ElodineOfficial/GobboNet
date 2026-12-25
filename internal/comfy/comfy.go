// Package comfy is GobboNet's ComfyUI integration (1.8.4): pictures made by
// the user's own ComfyUI, asked for from a chat.
//
// This server is what talks to ComfyUI, never the page. So a phone on the
// LAN makes pictures the same way the PC does, ComfyUI needs no CORS
// settings and no --listen, and its address is never handed to a browser to
// connect to.
//
// What is here (step 1): the settings (comfyui_enabled, comfyui_url,
// comfyui_checkpoint in config.toml), the workflow -- the user's own,
// exported from ComfyUI in API format, or a built-in one that needs nothing
// but a checkpoint -- and TEST, which asks ComfyUI who it is, which
// checkpoints it has and whether it has every node the workflow uses.
//
// The approach follows JoeyHarz's "Comfy UI Image Gen" mod on GobboNet's
// extras page: a node holding "(Prompt)" is where the prompt goes, and the
// picture comes back from ComfyUI's /history and /view.
package comfy

import (
	"errors"
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"unicode"
)

const (
	// DefaultURL is where ComfyUI listens unless told otherwise.
	DefaultURL = "http://127.0.0.1:8188"

	maxURL        = 300
	maxCheckpoint = 512

	// The folder in the data directory that holds the user's workflow.
	dirName      = "comfyui"
	workflowFile = "workflow.json"
	nameFile     = "workflow-name.txt"
)

// Who runs ComfyUI (comfyui_mode).
const (
	// ModeGobboNet: GobboNet sets ComfyUI up in its data folder and starts
	// and stops it itself (SET UP COMFYUI). The default.
	ModeGobboNet = "gobbonet"
	// ModeOwn: the user runs ComfyUI, at comfyui_url.
	ModeOwn = "own"
)

// NormalizeMode checks comfyui_mode. Empty is GobboNet's own.
func NormalizeMode(raw string) (string, error) {
	switch strings.ToLower(strings.TrimSpace(raw)) {
	case "", ModeGobboNet, "managed":
		return ModeGobboNet, nil
	case ModeOwn, "external":
		return ModeOwn, nil
	}
	return "", fmt.Errorf(`comfyui_mode must be %q (GobboNet sets ComfyUI up and runs it) or %q (you run ComfyUI yourself), not %q`, ModeGobboNet, ModeOwn, raw)
}

// Settings are the comfyui_* keys in config.toml.
type Settings struct {
	Enabled bool `json:"enabled"`
	// Mode is who runs ComfyUI: ModeGobboNet or ModeOwn.
	Mode string `json:"mode"`
	// URL is the user's own ComfyUI, used when Mode is ModeOwn.
	URL string `json:"url"`
	// Checkpoint is the model the built-in workflow uses; empty means the
	// first one ComfyUI lists. An uploaded workflow names its own.
	Checkpoint string `json:"checkpoint"`
	// Torch is the PyTorch build SET UP COMFYUI installs: "auto", or one
	// uv's --torch-backend takes (comfyui_torch).
	Torch string `json:"torch"`
	// IdleMinutes stands GobboNet's ComfyUI down after that long without a
	// picture; 0 never (comfyui_idle_minutes).
	IdleMinutes int `json:"idle_minutes"`
	// PauseChat unloads the chat model while a picture is made, so ComfyUI
	// has the whole graphics card (comfyui_pause_chat, off by default).
	PauseChat bool `json:"pause_chat"`
	// PromptFrom is what a picture's prompt is written from (1.8.5):
	// PromptFromCard, the character, the persona and the message, or
	// PromptFromMessage, the message alone (comfyui_prompt_from).
	PromptFrom string `json:"prompt_from"`
}

// What a picture's prompt is written from (comfyui_prompt_from).
const (
	PromptFromCard    = "card"
	PromptFromMessage = "message"
)

// NormalizePromptFrom checks comfyui_prompt_from. Empty is the character,
// the persona and the message, as before 1.8.5.
func NormalizePromptFrom(raw string) (string, error) {
	switch strings.ToLower(strings.TrimSpace(raw)) {
	case "", PromptFromCard:
		return PromptFromCard, nil
	case PromptFromMessage:
		return PromptFromMessage, nil
	}
	return "", fmt.Errorf(`comfyui_prompt_from must be %q (the character, the persona and the message) or %q (only the message), not %q`, PromptFromCard, PromptFromMessage, raw)
}

// The stand-down bound, as config.go has it.
const (
	maxIdleMinutes = 1440
)

// NormalizeURL checks comfyui_url: http or https, a host, nothing else but
// a path. Empty is ComfyUI's own address. A LAN address is fine: ComfyUI on
// another PC is what --listen is for.
func NormalizeURL(raw string) (string, error) {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return DefaultURL, nil
	}
	if len(raw) > maxURL {
		return "", fmt.Errorf("comfyui_url is longer than %d characters", maxURL)
	}
	for _, r := range raw {
		if r < 0x20 || r == 0x7f || unicode.IsSpace(r) {
			return "", errors.New("comfyui_url cannot contain spaces or control characters")
		}
	}
	// "127.0.0.1:8188" is how ComfyUI prints its own address; take it.
	if !strings.Contains(raw, "://") {
		raw = "http://" + raw
	}
	u, err := url.Parse(raw)
	if err != nil {
		return "", fmt.Errorf("comfyui_url is not an address: %v", err)
	}
	scheme := strings.ToLower(u.Scheme)
	if scheme != "http" && scheme != "https" {
		return "", fmt.Errorf(`comfyui_url must start with http:// or https://, like %q`, DefaultURL)
	}
	if u.Host == "" || u.Hostname() == "" {
		return "", errors.New("comfyui_url has no host name")
	}
	if u.User != nil {
		return "", errors.New("comfyui_url cannot hold a user name or password")
	}
	if u.RawQuery != "" || u.Fragment != "" || u.Opaque != "" {
		return "", errors.New("comfyui_url must be the address alone, without ? or #")
	}
	path := strings.TrimRight(u.EscapedPath(), "/")
	// The address of ComfyUI's page, copied from the browser with a route on
	// the end, is still ComfyUI.
	for _, tail := range []string{"/prompt", "/system_stats", "/queue", "/history"} {
		path = strings.TrimRight(strings.TrimSuffix(path, tail), "/")
	}
	return scheme + "://" + strings.ToLower(u.Host) + path, nil
}

// NormalizeCheckpoint checks comfyui_checkpoint: a file name as ComfyUI
// lists it, sub-folder and all, or empty.
func NormalizeCheckpoint(raw string) (string, error) {
	raw = strings.TrimSpace(raw)
	if len(raw) > maxCheckpoint {
		return "", fmt.Errorf("comfyui_checkpoint is longer than %d characters", maxCheckpoint)
	}
	for _, r := range raw {
		if r < 0x20 || r == 0x7f {
			return "", errors.New("comfyui_checkpoint cannot contain control characters")
		}
	}
	return raw, nil
}

// Normalize checks the settings together.
func Normalize(s Settings) (Settings, error) {
	var err error
	if s.Mode, err = NormalizeMode(s.Mode); err != nil {
		return s, err
	}
	if s.Torch, err = NormalizeTorch(s.Torch); err != nil {
		return s, err
	}
	if s.IdleMinutes < 0 || s.IdleMinutes > maxIdleMinutes {
		return s, fmt.Errorf("comfyui_idle_minutes must be between 0 and %d", maxIdleMinutes)
	}
	if s.URL, err = NormalizeURL(s.URL); err != nil {
		return s, err
	}
	if s.Checkpoint, err = NormalizeCheckpoint(s.Checkpoint); err != nil {
		return s, err
	}
	if s.PromptFrom, err = NormalizePromptFrom(s.PromptFrom); err != nil {
		return s, err
	}
	return s, nil
}

// Service holds the settings in force and where the workflow lives.
type Service struct {
	mu       sync.RWMutex
	settings Settings
	dir      string
	client   *client
	// fileMu keeps an upload and a reset from interleaving their two files.
	fileMu sync.Mutex

	// The one-click setup (setup.go): at most one at a time.
	setupOnce sync.Once
	setup     *setupJob

	// Pictures being made, and finished ones the page has not taken yet
	// (picture.go).
	picOnce  sync.Once
	pictures *pictures

	// A preset's files coming down (presets.go): one at a time.
	presetOnce sync.Once
	presetDL   *presetJob
}

// New makes the service. dataDir is GobboNet's data folder; the workflow is
// kept in its comfyui folder, which is made when one is first uploaded.
func New(set Settings, dataDir string) (*Service, error) {
	set, err := Normalize(set)
	if err != nil {
		return nil, err
	}
	dir := ""
	if dataDir != "" {
		dir = filepath.Join(dataDir, dirName)
	}
	return &Service{settings: set, dir: dir, client: newClient()}, nil
}

// Settings returns the settings in force.
func (s *Service) Settings() Settings {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return s.settings
}

// Update puts new settings in force.
func (s *Service) Update(set Settings) (Settings, error) {
	set, err := Normalize(set)
	if err != nil {
		return set, err
	}
	s.mu.Lock()
	s.settings = set
	s.mu.Unlock()
	return set, nil
}

// Status is what the panel and the 🎨 button need to know, without asking
// ComfyUI anything.
type Status struct {
	Settings
	Workflow Summary `json:"workflow"`
	// Usable: switched on, and the workflow can be used as far as can be
	// told from here. Whether ComfyUI answers is TEST's to say.
	Usable bool   `json:"usable"`
	Detail string `json:"detail,omitempty"`
	// Installed: GobboNet's own ComfyUI is set up (comfyui_mode =
	// "gobbonet").
	Installed bool `json:"installed"`
}

// Status reports the settings and the workflow.
func (s *Service) Status() Status {
	st := Status{Settings: s.Settings(), Workflow: s.Workflow()}
	_, st.Installed = s.Installed()
	switch {
	case !st.Enabled:
		st.Detail = "ComfyUI is switched off in CONFIG > Advanced."
	case st.Mode == ModeGobboNet && !st.Installed:
		st.Detail = "ComfyUI is not set up yet: press SET UP COMFYUI in CONFIG > Advanced > ComfyUI."
	case st.Workflow.Problem != "":
		st.Detail = st.Workflow.Problem
	default:
		st.Usable = true
	}
	return st
}

// WorkflowPath is where an uploaded workflow is kept, or "" without a data
// folder.
func (s *Service) WorkflowPath() string {
	if s.dir == "" {
		return ""
	}
	return filepath.Join(s.dir, workflowFile)
}

// Workflow summarises the workflow in use: the uploaded one if there is one,
// the built-in one otherwise. An uploaded file that cannot be used is
// reported, never silently replaced by the built-in one.
func (s *Service) Workflow() Summary {
	path := s.WorkflowPath()
	if path == "" {
		return builtinSummary(s.Settings().Checkpoint)
	}
	switch c := s.Choice(); c {
	case "":
	case ChoiceBuiltin:
		return builtinSummary(s.Settings().Checkpoint)
	default:
		if p, ok := PresetByKey(c); ok {
			return s.presetSummary(p)
		}
	}
	raw, err := os.ReadFile(path)
	if errors.Is(err, os.ErrNotExist) {
		return builtinSummary(s.Settings().Checkpoint)
	}
	name := workflowFile
	if b, err := os.ReadFile(filepath.Join(s.dir, nameFile)); err == nil {
		if n := cleanName(string(b)); n != "" {
			name = n
		}
	}
	if err != nil {
		return Summary{Source: SourceUploaded, Name: name, Problem: "The saved workflow could not be read: " + err.Error()}
	}
	sum, err := Analyze(raw)
	sum.Source, sum.Name = SourceUploaded, name
	if err != nil {
		sum.Problem = err.Error()
	}
	return sum
}

// LoadWorkflow returns the workflow to send ComfyUI: the uploaded one, or
// nil for the built-in one.
func (s *Service) LoadWorkflow() (Workflow, error) {
	path := s.WorkflowPath()
	if path == "" {
		return nil, nil
	}
	switch c := s.Choice(); c {
	case "":
	case ChoiceBuiltin:
		return nil, nil
	default:
		if p, ok := PresetByKey(c); ok {
			return p.Workflow(), nil
		}
	}
	raw, err := os.ReadFile(path)
	if errors.Is(err, os.ErrNotExist) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return parse(raw)
}

// SaveWorkflow checks and keeps an uploaded workflow. Nothing is written
// unless it can be used.
func (s *Service) SaveWorkflow(name string, raw []byte) (Summary, error) {
	if s.dir == "" {
		return Summary{}, errors.New("GobboNet has no data folder to keep a workflow in")
	}
	sum, err := Analyze(raw)
	if err != nil {
		return sum, err
	}
	// Kept as ComfyUI wrote it, wrapper and all, so the file in the folder
	// is the user's own and can be swapped by hand.
	s.fileMu.Lock()
	defer s.fileMu.Unlock()
	if err := os.MkdirAll(s.dir, 0o700); err != nil {
		return sum, err
	}
	if err := writeAtomic(filepath.Join(s.dir, workflowFile), raw); err != nil {
		return sum, err
	}
	name = cleanName(name)
	if name == "" {
		name = workflowFile
	}
	_ = writeAtomic(filepath.Join(s.dir, nameFile), []byte(name+"\n"))
	// An upload is used straight away, whatever was chosen before.
	s.clearChoice()
	sum.Source, sum.Name = SourceUploaded, name
	return sum, nil
}

// ResetWorkflow removes the uploaded workflow. A preset chosen in the
// meantime stays chosen; otherwise the built-in workflow is used again.
func (s *Service) ResetWorkflow() error {
	if s.dir == "" {
		return nil
	}
	s.fileMu.Lock()
	defer s.fileMu.Unlock()
	for _, f := range []string{workflowFile, nameFile} {
		if err := os.Remove(filepath.Join(s.dir, f)); err != nil && !errors.Is(err, os.ErrNotExist) {
			return err
		}
	}
	return nil
}

func writeAtomic(path string, data []byte) error {
	tmp, err := os.CreateTemp(filepath.Dir(path), ".tmp-*")
	if err != nil {
		return err
	}
	if _, err := tmp.Write(data); err != nil {
		tmp.Close()
		os.Remove(tmp.Name())
		return err
	}
	if err := tmp.Close(); err != nil {
		os.Remove(tmp.Name())
		return err
	}
	if err := os.Rename(tmp.Name(), path); err != nil {
		os.Remove(tmp.Name())
		return err
	}
	return nil
}

// cleanName keeps a file name fit to show: its base name, printable, short.
func cleanName(raw string) string {
	raw = strings.TrimSpace(raw)
	raw = raw[strings.LastIndexAny(raw, `/\`)+1:]
	var b strings.Builder
	for _, r := range raw {
		if unicode.IsPrint(r) {
			b.WriteRune(r)
		}
		if b.Len() >= 120 {
			break
		}
	}
	return strings.TrimSpace(b.String())
}
