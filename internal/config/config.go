// Package config resolves everything the server needs at startup from a single
// TOML file, shared with launch.bat and launch.sh.
//
// This replaces three scattered sources that used to disagree with each other:
// the CONFIG block at the top of launch.bat, the Get-EnvOrDefault block at the
// top of the 1.7 PowerShell server, and the GEMMA_* environment variables launch.bat
// exported to bridge the two. One file, one parser, one source of truth.
//
// Discovery order (first hit wins):
//
//	--config <path>
//	$GOBBONET_CONFIG              ($GEMMA_CONFIG accepted, with a warning)
//	$XDG_CONFIG_HOME/gobbonet/config.toml
//	~/.config/gobbonet/config.toml
//	./config.toml                 (matches the Windows layout, next to launch.bat)
//
// Data — state backup, downloaded models, logs — lives under
// $XDG_DATA_HOME/gobbonet (~/.local/share/gobbonet). Config is not data; the
// two directories are deliberately separate.
package config

import (
	"errors"
	"fmt"
	"math"
	"net"
	"net/url"
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"time"

	"github.com/BurntSushi/toml"

	"github.com/ElodineOfficial/GobboNet/internal/catalog"
	"github.com/ElodineOfficial/GobboNet/internal/comfy"
	"github.com/ElodineOfficial/GobboNet/internal/engine"
	"github.com/ElodineOfficial/GobboNet/internal/mods"
	"github.com/ElodineOfficial/GobboNet/internal/search"
	"github.com/ElodineOfficial/GobboNet/internal/tts"
	"github.com/ElodineOfficial/GobboNet/internal/update"
)

// Mode is what the server does about llama.cpp: supervise it, or just proxy to
// it. Everything else — auth, state sync, jobs, static files, the proxy itself
// — behaves identically in both.
type Mode string

const (
	// ModeLocal: we own the llama-server process, so hot-swap works and model
	// metadata comes from GGUF headers on disk.
	ModeLocal Mode = "local"
	// ModeRemote: llama.cpp is somebody else's problem. Hot-swap answers 503
	// and model metadata comes from the upstream's /props.
	ModeRemote Mode = "remote"
)

// Defaults. These are also the values written into a freshly generated
// config.toml, so the file documents itself.
const (
	// 11437, not 11434: 11434 is Ollama's default port, and llama.cpp sitting on
	// it meant that on any machine with Ollama installed the launcher found
	// *something* answering, decided llama-server was already up, skipped
	// starting its own, then found nothing healthy and restarted — a loop caused
	// entirely by sharing a well-known port. Upstream moved in 1.5.8; matching
	// it keeps one llama.cpp serving whichever server is in front of it.
	DefaultLLMURL = "http://127.0.0.1:11437"
	// legacySearchURL is what search_url said by default until 1.8.2, when
	// web search stopped going through Ollama. A 1.8.1 config still saying
	// it is carried over to the new default; see settleSearch.
	legacySearchURL   = "https://ollama.com/api"
	DefaultEmbedURL   = "http://127.0.0.1:11436"
	DefaultListenHost = "0.0.0.0"
	// 9066 ("gobb" on a keypad), not 8080. 8080 is the most contended port on a
	// developer machine — Tomcat, Jenkins and half of every tutorial want it —
	// and on Windows the dynamic ranges Hyper-V, WSL2 and Docker Desktop reserve
	// can swallow it outright, which presents as a bind failure netstat cannot
	// explain. Existing installs are unaffected: a config.toml written before
	// this change carries an explicit listen_port and keeps it.
	DefaultListenPort = 9066

	DefaultCtxSize     = 16384
	DefaultGPULayers   = -1
	DefaultKVCacheType = "q8_0"

	DefaultSessionTTLHours = 12

	// New-password length (1.7.9). Eight by default; min_password_length
	// lowers or raises it, but never below MinPasswordFloor, a four-digit PIN,
	// which is where GobboNet started. Applied only where a password is
	// CHOSEN: one already set signs in whatever its length.
	DefaultMinPasswordLength = 8
	MinPasswordFloor         = 4

	// Five minutes, as specified. Long enough that a pause to read a reply or
	// answer the door does not cost a reload; short enough that walking away
	// gives the memory back while you are still in the next room.
	DefaultIdleStandDownMinutes = 5
	// One generation at a time. The app has always worked that way and
	// llama-server is launched with a single slot, so a cap of 4 only ever
	// bought a backlog it could not serve — press Stop, send again, and the new
	// request queued behind a generation nobody was reading. Past the cap the
	// jobs manager now supersedes rather than refusing; see internal/jobs.
	DefaultJobMaxConcurrent = 1
	DefaultJobMaxAgeHours   = 48

	// How long a model may take to load before the load counts as failed, and
	// how long a reply may take to start. Both were constants until 1.7.8:
	// three minutes is short for a big model off a slow disk or onto the CPU,
	// and five minutes is short for a long prompt read on the CPU. The bounds
	// reject nonsense; inside them the number is the user's.
	DefaultModelLoadTimeoutSeconds  = 180
	DefaultReplyStartTimeoutSeconds = 300
	MinTimeoutSeconds               = 10
	MaxModelLoadTimeoutSeconds      = 7200  // two hours
	MaxReplyStartTimeoutSeconds     = 86400 // a day
)

// Config is the parsed config.toml. Field tags are the TOML keys; the launchers
// write these names and `gobbonet config set` edits them in place.
type Config struct {
	// --- Upstreams ---------------------------------------------------------
	LLMURL   string `toml:"llm_url"`
	EmbedURL string `toml:"embed_url"`

	// --- Web search (1.8.2) --------------------------------------------------
	// Where the 🔍 button looks things up: "wikipedia", "searxng" or "off";
	// which Wikipedia; and the user's own SearXNG. This server does the
	// searching (internal/search). CONFIG > Characters & Chat changes them
	// from the PC.
	SearchProvider      string `toml:"search_provider"`
	SearchWikipediaLang string `toml:"search_wikipedia_lang"`
	SearchSearXNGURL    string `toml:"search_searxng_url"`

	// SearchURL is search_url, retired in 1.8.2: it named the web-search API
	// /search was forwarded to, ollama.com's by default. It is still read, so
	// that a 1.8.1 config keeps its choice -- an emptied one, which switched
	// search off, stays off (settleSearch) -- but nothing else uses it, and
	// config get, config set and the typo check do not know it.
	SearchURL string `toml:"search_url" retired:"1.8.2"`

	// --- ComfyUI (1.8.4) ----------------------------------------------------
	// Pictures from the user's own ComfyUI, asked for from a chat. Off until
	// switched on in CONFIG > Advanced. This server talks to ComfyUI, never
	// the page (internal/comfy). comfyui_checkpoint is the model the built-in
	// workflow uses: empty, the first ComfyUI lists. The user's own workflow
	// is a file in <data_dir>/comfyui, not a setting.
	ComfyUIEnabled    bool   `toml:"comfyui_enabled"`
	ComfyUIURL        string `toml:"comfyui_url"`
	ComfyUICheckpoint string `toml:"comfyui_checkpoint"`
	// Who runs ComfyUI: "gobbonet" (SET UP COMFYUI put it in
	// <data_dir>/comfyui and GobboNet starts and stops it) or "own" (the
	// user's, at comfyui_url). comfyui_torch is the PyTorch build setup
	// installs, "auto" letting uv pick it for the driver; comfyui_idle_minutes
	// stands GobboNet's ComfyUI down after that long without a picture.
	ComfyUIMode        string `toml:"comfyui_mode"`
	ComfyUITorch       string `toml:"comfyui_torch"`
	ComfyUIIdleMinutes int    `toml:"comfyui_idle_minutes"`
	// comfyui_pause_chat unloads the chat model while a picture is made, so
	// ComfyUI has the whole graphics card, and the next message brings it
	// back once the picture is done. Off by default (1.8.4, step 4).
	ComfyUIPauseChat bool `toml:"comfyui_pause_chat"`
	// comfyui_prompt_from is what a picture's prompt is written from:
	// "card" (the character, the persona and the message; the default) or
	// "message" (only the message) (1.8.5).
	ComfyUIPromptFrom string `toml:"comfyui_prompt_from"`

	// --- Voice (1.8.5) ------------------------------------------------------
	// Kokoro reads replies aloud (internal/tts). Off until switched on in
	// CONFIG > Advanced > Voice, where SET UP KOKORO puts it in
	// <data_dir>/kokoro. tts_voice is the voice for characters that have
	// none of their own, tts_speed how fast (0.5 to 2), and tts_read what is
	// read: "all" of a reply, or only its "quotes".
	TTSEnabled bool    `toml:"tts_enabled"`
	TTSVoice   string  `toml:"tts_voice"`
	TTSSpeed   float64 `toml:"tts_speed"`
	TTSRead    string  `toml:"tts_read"`

	// LLMAPIKey is sent upstream and never exposed to the browser.
	// LLMAPIKeyFile is read at startup and wins over the inline value, so the
	// secret can live outside a file that the launchers rewrite.
	LLMAPIKey     string `toml:"llm_api_key"`
	LLMAPIKeyFile string `toml:"llm_api_key_file"`

	// --- Listener ----------------------------------------------------------
	ListenHost string `toml:"listen_host"`
	ListenPort int    `toml:"listen_port"`

	// AllowedHosts extends the Host-header allowlist with extra names.
	// Empty is not "allow everything" — see HostAllowed for the default policy,
	// which permits IP literals and localhost but refuses unknown DNS names so a
	// rebinding attack can't reach a server bound to 0.0.0.0.
	AllowedHosts []string `toml:"allowed_hosts"`

	// OpenBrowser opens the chat in a browser when GobboNet starts (1.8.0, PR
	// #58): `gobbonet launch` (the shortcuts), launch.bat's hand-over, "Setup or
	// add a model", the Linux launcher and `gobbonet setup` all read it, and a
	// --no-browser flag beats it. Off is for someone who keeps a tab open or
	// uses GobboNet from a phone. CONFIG > Basics sets it from any signed-in
	// device: it decides nothing but whether a tab opens on the PC.
	//
	// A plain bool for the same reason as ModelCatalogRemote: Load seeds from
	// Default(), so an absent key keeps the default (true) and `config set`
	// can format it.
	OpenBrowser bool `toml:"open_browser"`

	// --- Local backend (hot-swap) ------------------------------------------
	ServerExe     string `toml:"server_exe"`
	GPULayers     int    `toml:"gpu_layers"`
	GPUReserveMiB int    `toml:"gpu_reserve_mib"`
	CtxSize       int    `toml:"ctx_size"`
	KVCacheType   string `toml:"kv_cache_type"`
	// GPUDevice is which GPU the engine uses (1.8.0, #72): "auto", "none", or
	// device IDs as llama-server --list-devices names them ("Vulkan1",
	// "CUDA0,CUDA1"). See internal/engine/gpuchoice.go.
	GPUDevice string `toml:"gpu_device"`
	// GPUPrimeOffload sets the PRIME render-offload pair on the engine process,
	// so a hybrid laptop's NVIDIA card is used from a menu launch, which never
	// goes through prime-run. Linux only; off by default.
	GPUPrimeOffload bool `toml:"gpu_prime_offload"`

	// --- Embedding server (1.8.0, #15) ---------------------------------------
	// EmbedMode is who runs the embedding server semantic search uses:
	// "managed" (this program starts and watches it on embed_url's port),
	// "external" (something else does; embed_url as is), or "off".
	EmbedMode string `toml:"embed_mode"`
	// EmbedModel is the embedding GGUF. Empty means GobboNet's own
	// (EmbedModelFile), found by EmbedModelPath and checked against its pin.
	EmbedModel     string `toml:"embed_model"`
	EmbedGPULayers int    `toml:"embed_gpu_layers"`
	EmbedCtx       int    `toml:"embed_ctx"`

	// --- Directories -------------------------------------------------------
	ModelDir string `toml:"model_dir"`
	WebRoot  string `toml:"web_root"`
	DataDir  string `toml:"data_dir"`

	// --- Models already on this computer (1.7.9, issue #12) -----------------
	// ModelDirs are extra folders to look in for .gguf files -- LM Studio's,
	// another app's, a second drive. ScanHFCache adds the HuggingFace cache
	// (HF_HUB_CACHE, else HF_HOME/hub, else ~/.cache/huggingface/hub). What
	// is found is offered in Add a Model under "Found on this computer" and
	// linked into model_dir when picked, never copied: internal/localmodels.
	// Read only when that window opens; nothing is scanned at start-up and
	// nothing leaves the machine.
	ModelDirs   []string `toml:"model_dirs"`
	ScanHFCache bool     `toml:"scan_hf_cache"`

	// --- Access control ----------------------------------------------------
	// AccessSecret is either a legacy "salt:hash" SHA-256 pair or an Argon2id
	// PHC string. See internal/auth: a legacy secret is verified as-is and
	// rewritten as Argon2id on the next successful login.
	AccessSecret string `toml:"access_secret"`

	// --- Model catalogue ----------------------------------------------------
	// ModelCatalogURL is the published download catalogue. Fetched by this
	// binary, never by the browser, as a plain GET with no parameters and
	// nothing identifying — see internal/catalog/fetch.go.
	//
	// ModelCatalogRemote switches that fetch off entirely. When false, nothing
	// is requested and the list comes from the cache or the shipped
	// models.ini. This is the setting the config panel exposes.
	//
	// A plain bool rather than a pointer: Load seeds from Default() before
	// decoding, so an absent key keeps the default (true) and an explicit
	// `false` still wins. A *bool would distinguish those too, but it would
	// break `config set`, whose formatValue quotes anything that is not a
	// plain Int, Bool or Slice.
	ModelCatalogURL    string `toml:"model_catalog_url"`
	ModelCatalogRemote bool   `toml:"model_catalog_remote"`

	// ModListURL is the list of endorsed mods (1.7.9, F6), browsed from
	// the MODS panel. Fetched by this binary only when that list is opened.
	// Since 1.8.5 the default is the site's catalog.json, which carries each
	// mod's text inline; a 1.7.9-style list (gen-mod-list.py) still works and
	// its files are fetched only when INSTALL is clicked and checked against
	// the SHA-256 it pins. Empty switches it off. See internal/mods/endorsed.go
	// and internal/mods/sitecatalog.go.
	ModListURL string `toml:"mod_list_url"`

	// UpdateReleasesURL is the release list ABOUT > CHECK FOR UPDATES asks
	// (1.8.0): GobboNet's releases on GitHub, and since 1.8.2 nothing else
	// (internal/update refuses another list). Asked only when the button is
	// pressed, as a plain GET with nothing about the install. Empty switches
	// the button off.
	UpdateReleasesURL string `toml:"update_releases_url"`

	// RequireChecksum refuses to download a model that no source can vouch
	// for, instead of falling back to the size floor.
	//
	// Off by default, and that is a compatibility decision rather than a
	// preference: the shipped models.ini carries no hashes and the live
	// catalogue publishes null for every entry, so defaulting it on would
	// refuse every download on a stock install. It is here for a catalogue the
	// operator controls, where a missing pin means the catalogue is wrong.
	//
	// A plain bool for the same reason as ModelCatalogRemote above: Load seeds
	// from Default() before decoding, so an absent key keeps the default and an
	// explicit value still wins, while `config set` keeps working.
	RequireChecksum bool `toml:"require_checksum"`

	// --- Chat template overrides -------------------------------------------
	ChatTemplateName string `toml:"chat_template_name"`
	ChatTemplateFile string `toml:"chat_template_file"`

	// --- Sessions and jobs -------------------------------------------------
	// IdleStandDownMinutes unloads the model after this many minutes with no
	// requests, freeing its VRAM, and reloads it on the next message.
	//
	// Server-side on purpose. The case that matters most is the browser being
	// CLOSED, and a tab that has been shut cannot run a timer — a client-side
	// version would free VRAM in every situation except the one where the user
	// has most obviously finished.
	//
	// 0 disables it. Managed mode only: in remote mode llama.cpp is somebody
	// else's process and stopping it is not ours to do.
	IdleStandDownMinutes int `toml:"idle_standdown_minutes"`

	// ShowEngineOutput mirrors llama.cpp's own output into this program's
	// console as it arrives.
	//
	// Default TRUE, and the default is the point. Until 1.7.5 the engine's
	// output went only to a log file and an in-memory error ring, so a model
	// taking a minute to load printed nothing at all and the window looked
	// frozen -- and whether the model reached the GPU, which is the first
	// question anyone asks when it runs slowly, was unanswerable from the
	// terminal. launch.bat had always shown both.
	//
	// Off is for a machine where nobody is reading the console: a service, a
	// scheduled task, or anyone who finds a 70B load's chatter too much. It
	// changes nothing else -- the log file and the error ring are written
	// either way.
	//
	// A plain bool, not a pointer, for the same reason as ModelCatalogRemote:
	// Load seeds from Default() before decoding, so an absent key keeps the
	// default and an explicit false still wins, and `config set` can format it.
	ShowEngineOutput bool `toml:"show_engine_output"`

	// EngineOutputFull shows every line llama.cpp prints instead of the
	// filtered set.
	//
	// Default FALSE, because unfiltered is what the complaint was about: a
	// 13-minute session produced 901 console lines, 680 of them the engine's
	// own load dump and per-reply bookkeeping, and the things being watched for
	// were single lines adrift in that. The filter keeps the device list, the
	// offload summary, the VRAM split, warnings, errors and every state change;
	// it drops the GGUF metadata dump, the per-message slot chatter, and the
	// formatted prompt the engine echoes at -lv 4.
	//
	// The log file always has everything, filtered or not.
	EngineOutputFull bool `toml:"engine_output_full"`

	// UI presets browser-side settings for every device that reaches this
	// server. See the [ui] section of DefaultTOML for what goes in it.
	//
	// A free-form map on purpose. The keys are the frontend's own settings,
	// which are defined in js/04-state.js and grow every release; mirroring
	// them into a Go struct would mean two lists that drift, and the drift
	// would be silent -- a setting added to the UI would simply stop being
	// presettable, with nothing to notice it. Go carries the values without
	// interpreting them, and the browser validates against the object that
	// defines them. Neither side has to know what the other added.
	UI map[string]any `toml:"ui"`

	SessionTTLHours  int `toml:"session_ttl_hours"`
	MinPasswordLen   int `toml:"min_password_length"`
	JobMaxConcurrent int `toml:"job_max_concurrent"`
	JobMaxAgeHours   int `toml:"job_max_age_hours"`

	// ModelLoadTimeoutSeconds bounds a model load: start-up, a swap, the reload
	// after idle stand-down, and a restart from CONFIG > Performance. The chat
	// page reads it from /swap-status and waits a little longer, so the
	// server's verdict, with its reason, always arrives first.
	ModelLoadTimeoutSeconds int `toml:"model_load_timeout_seconds"`
	// ReplyStartTimeoutSeconds bounds the wait for llama.cpp's first byte: the
	// prompt being read before the reply starts. Once the reply is streaming
	// it no longer applies; the gap between chunks has its own watchdog.
	ReplyStartTimeoutSeconds int `toml:"reply_start_timeout_seconds"`

	// MCPCallTimeoutSeconds bounds one MCP tool call (1.8.0, #16). The call is
	// cancelled at the server and the character is told it ran out of time.
	MCPCallTimeoutSeconds int `toml:"mcp_call_timeout_seconds"`
	// MCPServers are the [[mcp_server]] tables: programs GobboNet may start
	// to give characters tools. See mcp.go and internal/mcp.
	MCPServers []MCPServer `toml:"mcp_server"`

	// --- Not from the file -------------------------------------------------
	// AutoCtxSize, AutoGPULayers and AutoKVCacheType are what config.toml said
	// before perf.toml was overlaid — the hardware-detected baseline the
	// settings panel offers to reset to. Only ApplyPerf sets them; without that
	// call they are zero and the three live values above are the file's.
	AutoCtxSize     int    `toml:"-"`
	AutoGPULayers   int    `toml:"-"`
	AutoKVCacheType string `toml:"-"`
	// PerfOverridden reports whether a perf.toml was found and applied.
	PerfOverridden bool `toml:"-"`

	// Path is where this config was loaded from; `config set` writes back here
	// and set-password persists the new secret here.
	Path string `toml:"-"`
	// RequireAuth is cleared by --no-auth for a loopback-only run.
	RequireAuth bool `toml:"-"`
	// Deferred holds misconfigurations that are fatal to running a server but
	// irrelevant to inspecting the config. Load records them; Runnable reports
	// them. Keeps `config get` working on a config that `serve` would reject.
	Deferred []error `toml:"-"`
}

// Runnable reports the first misconfiguration that makes this config unfit to
// serve with. Call it from every command that actually starts doing work.
func (c *Config) Runnable() error {
	if len(c.Deferred) > 0 {
		return c.Deferred[0]
	}
	return nil
}

// Default returns the configuration used when no file exists yet. It is also
// what WriteDefault serialises, so the generated file and the in-memory
// defaults can never drift.
func Default() Config {
	return Config{
		LLMURL:              DefaultLLMURL,
		SearchProvider:      search.DefaultProvider,
		SearchWikipediaLang: search.DefaultWikipediaLang,
		ComfyUIURL:          comfy.DefaultURL,
		ComfyUIMode:         comfy.ModeGobboNet,
		ComfyUITorch:        comfy.TorchAuto,
		ComfyUIIdleMinutes:  DefaultComfyUIIdleMinutes,
		ComfyUIPromptFrom:   comfy.PromptFromCard,
		TTSVoice:            tts.DefaultVoice,
		TTSSpeed:            1.0,
		TTSRead:             tts.ReadAll,
		EmbedURL:            DefaultEmbedURL,
		EmbedMode:           EmbedManaged,
		EmbedCtx:            DefaultEmbedCtx,
		ListenHost:          DefaultListenHost,
		ListenPort:          DefaultListenPort,
		GPULayers:           DefaultGPULayers,
		GPUReserveMiB:       1024,
		GPUDevice:           "auto",
		CtxSize:             DefaultCtxSize,
		KVCacheType:         DefaultKVCacheType,
		// Left empty on purpose: normalise() then resolves it to
		// <data_dir>/models, i.e. the XDG data directory. A literal "./models"
		// here would resolve against the *config* directory and put multi-
		// gigabyte GGUFs under ~/.config, which is what the XDG split exists to
		// prevent. A portable install opts back in by setting a relative path.
		ModelDir:        "",
		SessionTTLHours: DefaultSessionTTLHours,
		MinPasswordLen:  DefaultMinPasswordLength,
		// On by default, because the problem it solves is one users hit
		// without knowing it is a setting: several gigabytes of VRAM pinned
		// against an app nobody is using. The cost of being wrong is one model
		// load on the next message, and it is visible while it happens.
		IdleStandDownMinutes:     DefaultIdleStandDownMinutes,
		ShowEngineOutput:         true,
		EngineOutputFull:         false,
		JobMaxConcurrent:         DefaultJobMaxConcurrent,
		JobMaxAgeHours:           DefaultJobMaxAgeHours,
		ModelLoadTimeoutSeconds:  DefaultModelLoadTimeoutSeconds,
		ReplyStartTimeoutSeconds: DefaultReplyStartTimeoutSeconds,
		MCPCallTimeoutSeconds:    DefaultMCPCallTimeoutSeconds,
		RequireAuth:              true,
		// The catalogue fetch is on by default. It is the only thing besides
		// web search that leaves the machine, it is a plain GET of a static
		// file with nothing identifying attached, and off by default would
		// mean most users never see a model added after their install. The
		// config panel makes it one click to turn off.
		ModelCatalogURL:    catalog.DefaultURL,
		ModelCatalogRemote: true,
		ModListURL:         mods.DefaultListURL,
		UpdateReleasesURL:  update.DefaultReleasesURL,
		// Explicitly false: see the field comment. Stated here rather than
		// left to the zero value so that flipping the default later is a
		// visible edit in this list.
		RequireChecksum: false,
		// On: it reads folders on this machine and nothing else, and only
		// when the Add a Model window asks.
		ScanHFCache: true,
		// On, as every launcher behaved before the setting existed.
		OpenBrowser: true,
	}
}

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------

func homeDir() string {
	if h, err := os.UserHomeDir(); err == nil && h != "" {
		return h
	}
	return "."
}

// ConfigDir is $XDG_CONFIG_HOME/gobbonet, falling back to ~/.config/gobbonet.
func ConfigDir() string {
	if x := os.Getenv("XDG_CONFIG_HOME"); x != "" {
		return filepath.Join(x, "gobbonet")
	}
	return filepath.Join(homeDir(), ".config", "gobbonet")
}

// DataDir is $XDG_DATA_HOME/gobbonet, falling back to ~/.local/share/gobbonet.
// State, models and logs live here — never in ConfigDir.
func DataDir() string {
	if x := os.Getenv("XDG_DATA_HOME"); x != "" {
		return filepath.Join(x, "gobbonet")
	}
	return filepath.Join(homeDir(), ".local", "share", "gobbonet")
}

// DefaultPath is where a config is written when none was found.
func DefaultPath() string { return filepath.Join(ConfigDir(), "config.toml") }

// Discover returns the config path to use, and whether it already exists.
// An explicit path (flag or env) is returned even when missing — the caller
// reports that as an error rather than silently writing a new file somewhere
// the user didn't ask for.
func Discover(flagPath string) (path string, explicit bool) {
	if flagPath != "" {
		return flagPath, true
	}
	if p := os.Getenv("GOBBONET_CONFIG"); p != "" {
		return p, true
	}
	if p := os.Getenv("GEMMA_CONFIG"); p != "" {
		warnDeprecated("GEMMA_CONFIG", "GOBBONET_CONFIG")
		return p, true
	}
	if p := DefaultPath(); fileExists(p) {
		return p, false
	}
	if p := "config.toml"; fileExists(p) {
		abs, err := filepath.Abs(p)
		if err != nil {
			return p, false
		}
		return abs, false
	}
	return DefaultPath(), false
}

func fileExists(p string) bool {
	st, err := os.Stat(p)
	return err == nil && !st.IsDir()
}

func isDir(p string) bool {
	st, err := os.Stat(p)
	return err == nil && st.IsDir()
}

// ---------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------

// ErrNotFound means no config file exists at the resolved path. The caller is
// expected to write the commented default, tell the user, and exit — not to
// carry on with in-memory defaults, which would leave no artifact to edit.
var ErrNotFound = errors.New("config file not found")

// Load reads and normalises the config at path. Missing file yields ErrNotFound.
func Load(path string) (Config, error) {
	cfg := Default()
	cfg.Path = path

	if !fileExists(path) {
		return cfg, ErrNotFound
	}

	md, err := toml.DecodeFile(path, &cfg)
	if err != nil {
		return cfg, fmt.Errorf("parse %s: %w", path, err)
	}
	// An unrecognised key is one of two very different things, and they need
	// opposite treatment.
	//
	// A TYPO in a hand-edited file is fatal. Silently ignoring `listen_prot`
	// means the setting the user thought they changed never took effect, and
	// they find out by wondering why the port is wrong. Refusing to start
	// names the key and costs them ten seconds.
	//
	// A key from a NEWER VERSION is not fatal, and treating it as such was a
	// real trap. Every config key this release added -- idle_standdown_minutes
	// and the [ui] table -- is unknown to 1.7.3, so a config written by this
	// build stopped the previous binary from starting at all:
	//
	//   [ERROR] gobbonet.toml: unknown setting(s): idle_standdown_minutes, ui
	//
	// which reads as "your config is broken" when the truth is "your binary is
	// old". Anyone who updated the web files and the binary in either order,
	// or rolled back to check whether something was a regression, met a server
	// that would not boot. A config file should not be a one-way door.
	//
	// So: keys that look like a misspelling of something we know are refused;
	// keys that resemble nothing are reported and ignored. See unknownKeyKind.
	if undecoded := md.Undecoded(); len(undecoded) > 0 {
		var typos, future []string
		for _, k := range undecoded {
			key := k.String()
			if near := nearestKey(key); near != "" {
				typos = append(typos, key+" (did you mean "+near+"?)")
			} else if near := mcpTypo(key); near != "" {
				typos = append(typos, key+" (did you mean "+near+"?)")
			} else {
				future = append(future, key)
			}
		}
		if len(future) > 0 {
			// stderr, not silence: an ignored setting still has to be visible,
			// and this is the line that tells someone their binary is behind
			// their config rather than their config being wrong.
			fmt.Fprintf(os.Stderr,
				"WARNING: %s has setting(s) this version does not know: %s\n"+
					"         They are being ignored. This usually means the config was written by a\n"+
					"         newer GobboNet than the binary now running it \u2014 update the binary to use them.\n",
				path, strings.Join(future, ", "))
		}
		if len(typos) > 0 {
			return cfg, fmt.Errorf("%s: unknown setting(s): %s", path, strings.Join(typos, ", "))
		}
	}

	cfg.applyEnv()
	cfg.settleSearch(md.IsDefined("search_provider") || envSet("SEARCH_PROVIDER"),
		md.IsDefined("search_url") || envSet("SEARCH_URL"))
	cfg.settleComfyUI()
	cfg.settleTTS()
	cfg.settleModList()
	if err := cfg.normalise(); err != nil {
		return cfg, err
	}
	return cfg, nil
}

// settleModList moves a config off 1.7.9's endorsed-list address (1.8.5).
//
// Every config.toml since 1.7.9 was written with mod_list_url set to
// gobbonet_mod_list.json, a file goblincorps.com never put up, so the MODS
// panel's endorsed list was always empty. The extras page shows its
// collection from catalog.json, and that is what GobboNet reads now. The old
// address is read as the new one; any other value, or an empty one that
// switches the list off, is the user's choice and stays.
func (c *Config) settleModList() {
	if strings.TrimSpace(c.ModListURL) == mods.OldListURL {
		c.ModListURL = mods.DefaultListURL
	}
}

// settleComfyUI checks the ComfyUI settings (1.8.4). One that cannot be used
// is warned about and read the safe way -- a bad address as ComfyUI's own,
// a bad model name as none chosen -- rather than stopping GobboNet from
// starting: pictures are optional.
func (c *Config) settleComfyUI() {
	if u, err := comfy.NormalizeURL(c.ComfyUIURL); err != nil {
		fmt.Fprintf(os.Stderr, " [!] %v. Using ComfyUI's own address, %s.\n", err, comfy.DefaultURL)
		c.ComfyUIURL = comfy.DefaultURL
	} else {
		c.ComfyUIURL = u
	}
	if ck, err := comfy.NormalizeCheckpoint(c.ComfyUICheckpoint); err != nil {
		fmt.Fprintf(os.Stderr, " [!] %v. The built-in workflow uses the first model ComfyUI has.\n", err)
		c.ComfyUICheckpoint = ""
	} else {
		c.ComfyUICheckpoint = ck
	}
	if m, err := comfy.NormalizeMode(c.ComfyUIMode); err != nil {
		fmt.Fprintf(os.Stderr, " [!] %v. Using %q.\n", err, comfy.ModeGobboNet)
		c.ComfyUIMode = comfy.ModeGobboNet
	} else {
		c.ComfyUIMode = m
	}
	if p, err := comfy.NormalizePromptFrom(c.ComfyUIPromptFrom); err != nil {
		fmt.Fprintf(os.Stderr, " [!] %v. Using %q.\n", err, comfy.PromptFromCard)
		c.ComfyUIPromptFrom = comfy.PromptFromCard
	} else {
		c.ComfyUIPromptFrom = p
	}
	if t, err := comfy.NormalizeTorch(c.ComfyUITorch); err != nil {
		fmt.Fprintf(os.Stderr, " [!] %v. Using %q.\n", err, comfy.TorchAuto)
		c.ComfyUITorch = comfy.TorchAuto
	} else {
		c.ComfyUITorch = t
	}
	if c.ComfyUIIdleMinutes < 0 || c.ComfyUIIdleMinutes > MaxComfyUIIdleMinutes {
		fmt.Fprintf(os.Stderr, " [!] comfyui_idle_minutes = %d is not between 0 and %d. Using %d.\n",
			c.ComfyUIIdleMinutes, MaxComfyUIIdleMinutes, DefaultComfyUIIdleMinutes)
		c.ComfyUIIdleMinutes = DefaultComfyUIIdleMinutes
	}
}

// settleTTS checks the voice settings (1.8.5). One that cannot be used is
// warned about and replaced by its default: the voice is optional.
func (c *Config) settleTTS() {
	d := tts.DefaultSettings()
	set := tts.Settings{Enabled: c.TTSEnabled, Voice: c.TTSVoice, Speed: c.TTSSpeed, Read: c.TTSRead}.Normalize()
	if _, ok := tts.VoiceOf(set.Voice); !ok {
		fmt.Fprintf(os.Stderr, " [!] tts_voice = %q is not one of Kokoro's voices. Using %q.\n", set.Voice, d.Voice)
		set.Voice = d.Voice
	}
	if math.IsNaN(set.Speed) || set.Speed < tts.MinSpeed || set.Speed > tts.MaxSpeed {
		fmt.Fprintf(os.Stderr, " [!] tts_speed = %v is not between %v and %v. Using %v.\n", set.Speed, tts.MinSpeed, tts.MaxSpeed, d.Speed)
		set.Speed = d.Speed
	}
	if set.Read != tts.ReadAll && set.Read != tts.ReadQuotes {
		fmt.Fprintf(os.Stderr, " [!] tts_read = %q is not \"all\" or \"quotes\". Using %q.\n", set.Read, d.Read)
		set.Read = d.Read
	}
	c.TTSVoice, c.TTSSpeed, c.TTSRead = set.Voice, set.Speed, set.Read
}

// ComfyUI stand-down: 10 minutes without a picture by default; 0 never; at
// most a day.
const (
	DefaultComfyUIIdleMinutes = 10
	MaxComfyUIIdleMinutes     = 1440
)

// envSet reports whether GOBBONET_<key>, or the older GEMMA_<key>, is set.
func envSet(key string) bool {
	return os.Getenv("GOBBONET_"+key) != "" || os.Getenv("GEMMA_"+key) != ""
}

// settleSearch decides the web search settings (1.8.2).
//
// A config written before 1.8.2 has search_url and no search_provider. Its
// choice is carried over rather than replaced:
//
//   - ollama.com's API, the old default: Wikipedia, the new default. Ollama's
//     web search is no longer free, and without a key it never searched.
//   - empty: in 1.8.1 that switched web search off. It stays off.
//   - anything else, a relay of the user's own: off, and said so. GobboNet
//     can no longer search through it, and sending the searches somewhere
//     the user did not choose instead is the one thing not to do.
//
// A setting that cannot be used is warned about and read the safe way --
// an unknown provider as off, a bad language as English, a bad SearXNG
// address as none -- rather than stopping GobboNet from starting: search is
// optional, and every one of those readings sends nothing anywhere new.
func (c *Config) settleSearch(providerSet, legacySet bool) {
	if !providerSet && legacySet {
		legacy := normaliseBaseURL(c.SearchURL)
		switch {
		case legacy == "":
			c.SearchProvider = search.ProviderOff
		case isOllamaURL(legacy):
			c.SearchProvider = search.DefaultProvider
		default:
			c.SearchProvider = search.ProviderOff
			fmt.Fprintf(os.Stderr, " [!] search_url = %q is no longer used: web search now looks things up on Wikipedia\n"+
				"     or your own SearXNG. It is off until you choose one in CONFIG > Characters & Chat > Web Search\n"+
				"     (search_provider in config.toml).\n", legacy)
		}
	}
	if p, err := search.NormalizeProvider(c.SearchProvider); err != nil {
		fmt.Fprintf(os.Stderr, " [!] %v. Web search is off until it is fixed.\n", err)
		c.SearchProvider = search.ProviderOff
	} else {
		c.SearchProvider = p
	}
	if l, err := search.NormalizeLang(c.SearchWikipediaLang); err != nil {
		fmt.Fprintf(os.Stderr, " [!] %v. Using English (en).\n", err)
		c.SearchWikipediaLang = search.DefaultWikipediaLang
	} else {
		c.SearchWikipediaLang = l
	}
	if u, err := search.NormalizeSearXNGURL(c.SearchSearXNGURL); err != nil {
		fmt.Fprintf(os.Stderr, " [!] %v. No SearXNG is set up until it is fixed.\n", err)
		c.SearchSearXNGURL = ""
	} else {
		c.SearchSearXNGURL = u
	}
}

// isOllamaURL reports whether a search_url pointed at ollama.com.
func isOllamaURL(raw string) bool {
	if raw == legacySearchURL {
		return true
	}
	u, err := url.Parse(raw)
	if err != nil {
		return false
	}
	host := strings.ToLower(u.Hostname())
	return host == "ollama.com" || host == "www.ollama.com"
}

// nearestKey returns the known config key a misspelling was probably meant to
// be, or "" if the name resembles nothing we have.
//
// The distinction it draws is the whole of the forward-compatibility rule
// above, so it is deliberately conservative: only a very close match counts as
// a typo. `listen_prot` is two edits from `listen_port` and is caught;
// `idle_standdown_minutes` is nowhere near anything a 1.7.3 binary knows and is
// let through with a warning.
//
// A table key arrives as "ui" and "ui.auto_scroll". Neither is close to
// anything, which is what we want -- a whole table from a newer version should
// never stop an older binary from starting.
func nearestKey(name string) string { return nearestKeyIn(name, Keys()) }

// nearestKeyIn is nearestKey against a given list of keys, which is also how
// a test asks what an older release, with its own list, makes of a new key.
func nearestKeyIn(name string, keys []string) string {
	// Short names are excluded from matching: at three characters or fewer,
	// two edits reaches most of the alphabet and the guess would be noise.
	if len(name) <= 3 {
		return ""
	}
	best, bestDist := "", 1<<30
	for _, known := range keys {
		d := editDistance(name, known)
		if d < bestDist {
			best, bestDist = known, d
		}
	}
	// Two edits, and no more than a quarter of the name's length, so a long
	// key is not matched to an unrelated long key that happens to share a
	// prefix.
	limit := 2
	if l := len(name) / 4; l < limit {
		limit = l
	}
	if limit < 1 {
		limit = 1
	}
	if bestDist <= limit {
		return best
	}
	return ""
}

// editDistance is plain Levenshtein. The key list is short and this runs once
// per unknown key at startup, so the obvious implementation is the right one.
func editDistance(a, b string) int {
	la, lb := len(a), len(b)
	prev := make([]int, lb+1)
	cur := make([]int, lb+1)
	for j := 0; j <= lb; j++ {
		prev[j] = j
	}
	for i := 1; i <= la; i++ {
		cur[0] = i
		for j := 1; j <= lb; j++ {
			cost := 1
			if a[i-1] == b[j-1] {
				cost = 0
			}
			m := prev[j] + 1
			if cur[j-1]+1 < m {
				m = cur[j-1] + 1
			}
			if prev[j-1]+cost < m {
				m = prev[j-1] + cost
			}
			cur[j] = m
		}
		prev, cur = cur, prev
	}
	return prev[lb]
}

// applyEnv lets environment variables override the file. GOBBONET_* is the
// current spelling; the GEMMA_* names the 1.7 PowerShell server read are still honoured so
// an existing Windows-side setup carries over, but each one warns once.
func (c *Config) applyEnv() {
	envStr := func(key string, dst *string) {
		if v := os.Getenv("GOBBONET_" + key); v != "" {
			*dst = v
			return
		}
		if v := os.Getenv("GEMMA_" + key); v != "" {
			warnDeprecated("GEMMA_"+key, "GOBBONET_"+key)
			*dst = v
		}
	}
	envInt := func(key string, dst *int) {
		var raw string
		if v := os.Getenv("GOBBONET_" + key); v != "" {
			raw = v
		} else if v := os.Getenv("GEMMA_" + key); v != "" {
			warnDeprecated("GEMMA_"+key, "GOBBONET_"+key)
			raw = v
		}
		if raw == "" {
			return
		}
		// A malformed number is a mistake worth surfacing, but the environment
		// is not the place to abort startup over — keep the file's value and
		// say why it was not used.
		n, err := strconv.Atoi(raw)
		if err != nil {
			fmt.Fprintf(os.Stderr, " [!] ignoring %s=%q: not a number\n", key, raw)
			return
		}
		*dst = n
	}

	envStr("LLM_URL", &c.LLMURL)
	envStr("SEARCH_PROVIDER", &c.SearchProvider)
	envStr("SEARCH_WIKIPEDIA_LANG", &c.SearchWikipediaLang)
	envStr("SEARCH_SEARXNG_URL", &c.SearchSearXNGURL)
	// Retired with search_url (1.8.2), and read only to carry it over.
	envStr("SEARCH_URL", &c.SearchURL)
	envStr("COMFYUI_URL", &c.ComfyUIURL)
	envStr("COMFYUI_CHECKPOINT", &c.ComfyUICheckpoint)
	envStr("COMFYUI_MODE", &c.ComfyUIMode)
	envStr("COMFYUI_TORCH", &c.ComfyUITorch)
	if raw := os.Getenv("GOBBONET_COMFYUI_ENABLED"); raw != "" {
		if b, err := strconv.ParseBool(raw); err == nil {
			c.ComfyUIEnabled = b
		} else {
			fmt.Fprintf(os.Stderr, " [!] ignoring GOBBONET_COMFYUI_ENABLED=%q: not true or false\n", raw)
		}
	}
	envStr("EMBED_URL", &c.EmbedURL)
	envStr("EMBED_MODE", &c.EmbedMode)
	envStr("LLM_API_KEY", &c.LLMAPIKey)
	envStr("LISTEN_HOST", &c.ListenHost)
	envInt("LISTEN_PORT", &c.ListenPort)
	envStr("SERVER_EXE", &c.ServerExe)
	envStr("MODEL_DIR", &c.ModelDir)
	envStr("WEB_ROOT", &c.WebRoot)
	envStr("DATA_DIR", &c.DataDir)
	envInt("CTX_SIZE", &c.CtxSize)
	envInt("GPU_LAYERS", &c.GPULayers)
	envStr("KV_CACHE_TYPE", &c.KVCacheType)
	envStr("ACCESS_SECRET", &c.AccessSecret)
}

var warnedDeprecated = map[string]bool{}

func warnDeprecated(old, current string) {
	if warnedDeprecated[old] {
		return
	}
	warnedDeprecated[old] = true
	fmt.Fprintf(os.Stderr, " [!] %s is deprecated; use %s\n", old, current)
}

// normalise resolves relative paths, fills in derived defaults, and reads the
// API key file. Relative paths in the config are interpreted against the config
// file's own directory, so a config that lives next to launch.bat behaves the
// way the Windows tree always did.
func (c *Config) normalise() error {
	if c.GPUReserveMiB < 0 || c.GPUReserveMiB > 65536 {
		return fmt.Errorf("gpu_reserve_mib must be between 0 and 65536")
	}
	if strings.TrimSpace(c.GPUDevice) == "" {
		c.GPUDevice = "auto"
	}
	if !engine.ValidDeviceSetting(c.GPUDevice) {
		return fmt.Errorf(`gpu_device must be "auto", "none", or device IDs as llama-server --list-devices names them (like "Vulkan1" or "CUDA0,CUDA1"), not %q`, c.GPUDevice)
	}
	if err := c.normaliseEmbed(); err != nil {
		return err
	}
	if err := c.normaliseMCP(); err != nil {
		return err
	}
	base := filepath.Dir(c.Path)

	c.LLMURL = normaliseBaseURL(c.LLMURL)
	c.EmbedURL = normaliseBaseURL(c.EmbedURL)

	if c.DataDir == "" {
		c.DataDir = DataDir()
	}
	c.DataDir = resolveAgainst(base, c.DataDir)

	if c.ModelDir == "" {
		c.ModelDir = filepath.Join(c.DataDir, "models")
	}
	c.ModelDir = resolveAgainst(base, c.ModelDir)

	// WebRoot is NOT auto-detected any more.
	//
	// It used to be: an empty web_root became detectWebRoot(), which searched
	// <exe dir>/web and then <exe dir>. Since the frontend now ships inside the
	// binary (internal/webui), discovery does active harm — a stale web/ left by
	// an older install would be found and served in preference to the copy the
	// binary was built with, which is precisely the "I replaced the files and
	// nothing changed" report. Empty means "use the one in the binary", and only
	// an explicit web_root overrides it. internal/server/webroot.go owns that
	// decision and explains it at length.
	if c.WebRoot != "" {
		c.WebRoot = resolveAgainst(base, c.WebRoot)
	}

	if c.ServerExe != "" {
		c.ServerExe = resolveAgainst(base, c.ServerExe)
	}
	if c.ChatTemplateFile != "" {
		c.ChatTemplateFile = resolveAgainst(base, c.ChatTemplateFile)
	}
	if c.EmbedModel != "" {
		c.EmbedModel = resolveAgainst(base, c.EmbedModel)
	}

	if c.LLMAPIKeyFile != "" {
		path := resolveAgainst(base, c.LLMAPIKeyFile)
		c.LLMAPIKeyFile = path
		raw, err := os.ReadFile(path)
		if err != nil {
			// The user pointed at a key file; a missing one means requests
			// upstream would go out unauthenticated and fail confusingly later.
			// That is fatal — but only for the commands that actually talk
			// upstream. Reporting it from Load() would break `config get`, which
			// launcher scripts depend on, and would leave the user unable to
			// read or repair any other setting until they hand-edited the file.
			//
			// Same placement as the missing server_exe: recorded here, raised by
			// serve and check, where the failure is real.
			c.Deferred = append(c.Deferred, fmt.Errorf("llm_api_key_file %s: %w", path, err))
		} else {
			c.LLMAPIKey = strings.TrimSpace(string(raw))
		}
	}

	if c.SessionTTLHours <= 0 {
		c.SessionTTLHours = DefaultSessionTTLHours
	}
	// Unset or zero means the default. Below the floor is lifted to the floor
	// rather than refused, so a typo cannot stop GobboNet from starting.
	if c.MinPasswordLen <= 0 {
		c.MinPasswordLen = DefaultMinPasswordLength
	} else if c.MinPasswordLen < MinPasswordFloor {
		c.MinPasswordLen = MinPasswordFloor
	}
	if c.JobMaxConcurrent <= 0 {
		c.JobMaxConcurrent = DefaultJobMaxConcurrent
	}
	if c.JobMaxAgeHours <= 0 {
		c.JobMaxAgeHours = DefaultJobMaxAgeHours
	}
	if c.ListenPort <= 0 || c.ListenPort > 65535 {
		return fmt.Errorf("listen_port %d is out of range", c.ListenPort)
	}
	// 0 or less reads as "the default", as the job settings above do.
	for _, t := range []struct {
		key      string
		v        *int
		def, max int
	}{
		{"model_load_timeout_seconds", &c.ModelLoadTimeoutSeconds, DefaultModelLoadTimeoutSeconds, MaxModelLoadTimeoutSeconds},
		{"reply_start_timeout_seconds", &c.ReplyStartTimeoutSeconds, DefaultReplyStartTimeoutSeconds, MaxReplyStartTimeoutSeconds},
	} {
		if *t.v <= 0 {
			*t.v = t.def
		}
		if *t.v < MinTimeoutSeconds || *t.v > t.max {
			return fmt.Errorf("%s must be between %d and %d seconds (default %d), got %d", t.key, MinTimeoutSeconds, t.max, t.def, *t.v)
		}
	}
	return nil
}

// ModelLoadTimeout is model_load_timeout_seconds as a duration.
func (c *Config) ModelLoadTimeout() time.Duration {
	return time.Duration(c.ModelLoadTimeoutSeconds) * time.Second
}

// ReplyStartTimeout is reply_start_timeout_seconds as a duration.
func (c *Config) ReplyStartTimeout() time.Duration {
	return time.Duration(c.ReplyStartTimeoutSeconds) * time.Second
}

func resolveAgainst(base, path string) string {
	if path == "" {
		return path
	}
	if strings.HasPrefix(path, "~") {
		path = filepath.Join(homeDir(), strings.TrimPrefix(path, "~"))
	}
	if !filepath.IsAbs(path) {
		path = filepath.Join(base, path)
	}
	return filepath.Clean(path)
}

// normaliseBaseURL accepts "host:port" shorthand and strips trailing slashes so
// callers can concatenate paths without thinking about it.
func normaliseBaseURL(raw string) string {
	s := strings.TrimSpace(raw)
	if s == "" {
		return ""
	}
	if !strings.Contains(s, "://") {
		s = "http://" + s
	}
	return strings.TrimRight(s, "/")
}

// ---------------------------------------------------------------------------
// Mode
// ---------------------------------------------------------------------------

// Mode reports whether this process supervises llama.cpp.
//
// A non-empty server_exe is a statement of intent. If it points at nothing, that
// is a fatal configuration error, NOT a quiet demotion to remote mode: the old
// behaviour turned one typo into a server that proxied to a port nothing
// listened on while /health-fileserver cheerfully reported "ok".
//
// model_dir deliberately does not enter into it. "Do I supervise the process"
// and "where do I enumerate models" are unrelated questions.
func (c *Config) Mode() (Mode, error) {
	if c.ServerExe == "" {
		return ModeRemote, nil
	}
	st, err := os.Stat(c.ServerExe)
	if err != nil {
		return "", fmt.Errorf("server_exe is set to %q but that file does not exist.\n"+
			"    Fix the path, or set server_exe = \"\" to run in remote mode.", c.ServerExe)
	}
	if st.IsDir() {
		return "", fmt.Errorf("server_exe %q is a directory, not the llama-server binary", c.ServerExe)
	}
	return ModeLocal, nil
}

// serverExeName is the llama.cpp binary's filename on this platform.
func serverExeName() string {
	if runtime.GOOS == "windows" {
		return "llama-server.exe"
	}
	return "llama-server"
}

// HealServerExe repairs a server_exe that names a file which is no longer
// there, when — and only when — there is an unambiguous replacement sitting
// beside this binary.
//
// Mode() is right to treat a missing server_exe as fatal, but it is fatal about
// a value the user never typed. The installer writes an ABSOLUTE path
// ($INSTDIR\llama-cpp\llama-server.exe), so installing to one folder and later
// reinstalling to another leaves the config pointing at the old one. On Linux
// the portable tarball has the same shape: unpack to ~/gobbonet-1.6, let the
// first-run wizard record that path, move the folder, and the config is stale.
// In both cases the correct binary is right next to the gobbonet that is
// running, and refusing to start is a worse answer than using it.
//
// This deliberately does NOT search widely. It looks where our own installers
// put the binary and nowhere else, because silently adopting some other
// llama-server found elsewhere on the machine would be a different program than
// the user installed. If nothing is found, the caller falls through to Mode()'s
// fatal error, which is still the right outcome — there is genuinely nothing to
// run.
//
// Returns the old path when it healed, so the caller can say what it changed.
func (c *Config) HealServerExe() (from string, healed bool) {
	if c.ServerExe == "" {
		return "", false
	}
	if st, err := os.Stat(c.ServerExe); err == nil && !st.IsDir() {
		return "", false
	}

	found := DiscoverServerExe()
	if found == "" {
		return "", false
	}
	old := c.ServerExe
	c.ServerExe = found
	return old, true
}

// DiscoverServerExe looks for a bundled llama-server beside this binary and
// returns its path, or "" if there is none.
//
// Split out of HealServerExe because the two questions are different, and
// conflating them cost every Linux user their first run. HealServerExe asks
// "this configured path is broken, is there a good one?" and deliberately
// declines to answer when server_exe is empty — because empty is not a mistake,
// it is how remote mode is spelled. `gobbonet config set server_exe ""` is
// exactly what the Windows installer runs to select a remote backend.
//
// This asks a question with no such baggage: "did this install ship an engine?"
// That is a property of the install, not of the user's configuration, so the
// answer is safe to show someone who has not chosen a backend yet without
// writing anything down. `gobbonet setup` uses it to decide whether to offer
// the local option at all; it had no fallback before and simply told everyone
// there was no engine, while one sat unopened beside the binary (SETUP-1).
//
// Nothing here writes to config. Choosing remote still leaves server_exe empty.
func DiscoverServerExe() string {
	name := serverExeName()
	var dirs []string
	if exe, err := os.Executable(); err == nil {
		// Resolve symlinks: on Linux the menu entry runs /usr/lib/gobbonet/gobbonet
		// but a packager may well have put a link in /usr/bin.
		if resolved, err := filepath.EvalSymlinks(exe); err == nil {
			exe = resolved
		}
		dirs = append(dirs, filepath.Dir(exe))
	}
	if wd, err := os.Getwd(); err == nil {
		dirs = append(dirs, wd)
	}

	for _, dir := range dirs {
		// llama-cpp/ first: that is where both installers put it. A bare
		// sibling is the portable-unzip layout. llama-cpp-cpu/ is the Debian
		// package's fallback build, which is the only engine present on a
		// machine where the Vulkan one was not bundled.
		for _, candidate := range []string{
			filepath.Join(dir, "llama-cpp", name),
			filepath.Join(dir, "llama-cpp-cpu", name),
			filepath.Join(dir, name),
		} {
			if st, err := os.Stat(candidate); err == nil && !st.IsDir() {
				return candidate
			}
		}
	}
	return ""
}

// ---------------------------------------------------------------------------
// The port sidecar
//
// setup-lan.bat reads the web port from .gobbonet-port in the install
// directory; the server reads listen_port from config.toml. Nothing wrote the
// sidecar, and nothing in Go ever read it, so the two could disagree — and when
// they did, the firewall rule and the URL reservation landed on one port while
// the server bound another. The visible symptom is a 503 on the port the user
// was told to visit, from HTTP.SYS answering for a reservation with no listener
// behind it, while the server runs perfectly somewhere else.
//
// The fix is ownership: the process that binds the port is the process that
// writes the file. There is then only one source of truth, and the scripts read
// it rather than guess.
//
// All of that is a Windows story. The scripts named above are the only readers
// anywhere, and they are batch files. Nothing on Linux reads the sidecar, so
// nothing on Linux writes one — see PortFileSupported.
// ---------------------------------------------------------------------------

// PortFileSupported reports whether this platform uses the sidecar at all.
//
// Windows only, and that is not an accident of where the file happens to be
// writable — it is what the file is for. The only readers are setup-lan.bat and
// launch.bat, neither of which ships in the .deb. The Linux launcher was
// written the other way round and says so at gobbonet-launch:187: "The port is
// a config key, not a sidecar file." It asks `gobbonet config get listen_port`.
//
// Writing it anyway on Linux was worse than useless (NEW-1). The path derives
// from the executable's directory, which on Windows is the install folder and
// writable, and on Linux is /usr/lib/gobbonet — root-owned, and deliberately so
// per installer-linux/README.md. So every launch by every normal user on every
// Linux install printed a permission warning about a file that platform has no
// reader for. The write could never succeed and nothing wanted it to.
//
// Skipping it here rather than relocating it is the reason the warning, the
// doctor row and the setup-lan.bat mention (NEW-2, NEW-3) all resolve at once:
// there is no longer a Linux sidecar to be wrong about.
func PortFileSupported() bool { return runtime.GOOS == "windows" }

// PortFilePath is the sidecar's location: beside the running binary, which is
// the "%~dp0.gobbonet-port" that setup-lan.bat and launch.bat already look at.
//
// Empty on platforms that do not use the sidecar, and empty is a valid answer
// here rather than a failure — see PortFileSupported.
func PortFilePath() string {
	if !PortFileSupported() {
		return ""
	}
	exe, err := os.Executable()
	if err != nil {
		return ""
	}
	if resolved, err := filepath.EvalSymlinks(exe); err == nil {
		exe = resolved
	}
	return filepath.Join(filepath.Dir(exe), ".gobbonet-port")
}

// WritePortFile records the port actually bound.
//
// A no-op returning nil where the sidecar is not used. Callers treat a non-nil
// error as something worth telling the user about, so "this platform has no
// sidecar" must not be spelled as an error — that is exactly the alarming
// non-problem NEW-1 was about.
//
// Still best effort where it does apply: an install folder can be read-only
// too, and a server that is bound and serving must not die over a hint file.
func WritePortFile(port int) error {
	if !PortFileSupported() {
		return nil
	}
	path := PortFilePath()
	if path == "" {
		return errors.New("could not locate the running binary")
	}
	return writePortFileTo(path, port)
}

// ReadPortFile returns the port recorded in the sidecar, or 0.
func ReadPortFile() int {
	path := PortFilePath()
	if path == "" {
		return 0
	}
	return readPortFileAt(path)
}

// writePortFileTo and readPortFileAt hold the actual format, split from the
// platform policy above so the round trip stays under test everywhere rather
// than skipping on the platforms that do not ship the sidecar.
func writePortFileTo(path string, port int) error {
	return os.WriteFile(path, []byte(strconv.Itoa(port)+"\n"), 0o644)
}

func readPortFileAt(path string) int {
	raw, err := os.ReadFile(path)
	if err != nil {
		return 0
	}
	// Digits only, matching how launch.bat and setup-lan.bat parse it.
	n, err := strconv.Atoi(strings.TrimSpace(string(raw)))
	if err != nil {
		return 0
	}
	return n
}

// PortFileWritable answers whether the sidecar could be written right now, by
// trying it rather than by reading permission bits.
//
// doctor needs this to tell "not written yet" apart from "can never be
// written" (NEW-2). Mode bits are not enough to decide that: ACLs, read-only
// mounts and container filesystems all deny writes that the bits appear to
// allow. The only honest test is to attempt one, so this creates a temporary
// file in the target directory and removes it.
//
// Reports (false, nil) where the platform has no sidecar — nothing is wrong,
// there is simply nothing to write.
func PortFileWritable() (bool, error) {
	path := PortFilePath()
	if path == "" {
		return false, nil
	}
	return dirWritable(filepath.Dir(path))
}

// dirWritable answers by writing, then cleaning up after itself.
//
// Split out so the probe itself stays under test on platforms that have no
// sidecar for PortFileWritable to ask about.
func dirWritable(dir string) (bool, error) {
	f, err := os.CreateTemp(dir, ".gobbonet-port-probe-*")
	if err != nil {
		return false, err
	}
	name := f.Name()
	f.Close()
	if err := os.Remove(name); err != nil {
		// Left behind a stray dotfile in the install directory. Say so rather
		// than reporting a clean success: a diagnostic that litters is worth
		// knowing about.
		return true, err
	}
	return true, nil
}

// ---------------------------------------------------------------------------
// Derived paths
// ---------------------------------------------------------------------------

func (c *Config) StatePath() string { return filepath.Join(c.DataDir, "state.json") }
func (c *Config) LogFile() string   { return filepath.Join(c.DataDir, "llama-server.log") }

// EngineChoicePath is where the Linux launcher notes which engine build it
// picked and why (1.8.0, #72): beside launch.log in the default data folder,
// which the launcher knows before any config exists.
func EngineChoicePath() string { return filepath.Join(DataDir(), "engine-choice") }

// KeyringPath is the sidecar holding the wrapped data key. Its presence is what
// "this install is encrypted" means: there is no flag in the config saying so,
// because a flag can disagree with the files and the files are the truth.
//
// One keyring covers every profile in the data directory. Which history is
// whose is what profiles decide; who may read them is decided at the door.
func (c *Config) KeyringPath() string { return filepath.Join(c.DataDir, "state.keyring") }

// ModelDirUsable reports whether there is a directory to enumerate GGUFs from.
// Independent of Mode: a remote-mode install may still list local files, and a
// local-mode install may have an empty models directory at first boot.
func (c *Config) ModelDirUsable() bool { return c.ModelDir != "" && isDir(c.ModelDir) }

// HostAllowed implements the Host-header check.
//
// We bind 0.0.0.0 by default, which puts DNS rebinding in scope: an attacker's
// page resolves their domain to 127.0.0.1 and the browser then makes
// same-origin requests to us carrying the session cookie. The defence is to
// refuse Host values we don't recognise.
//
// IP literals are always allowed, because that is exactly how the LAN use case
// works (a phone hits http://192.168.1.50:8080). Rebinding needs a *name*;
// there is nothing to rebind about a literal address the user typed.
func (c *Config) HostAllowed(host string) bool {
	if host == "" {
		// HTTP/1.1 requires Host. Something is malformed; don't guess.
		return false
	}
	name := host
	if h, _, err := splitHostPort(host); err == nil {
		name = h
	}
	name = strings.ToLower(strings.TrimSuffix(name, "."))

	if isIPLiteral(name) {
		return true
	}
	switch name {
	case "localhost", "localhost.localdomain":
		return true
	}
	// mDNS names are how a machine advertises itself on a home LAN, and they
	// resolve only there.
	if strings.HasSuffix(name, ".local") {
		return true
	}
	for _, allowed := range c.AllowedHosts {
		if strings.EqualFold(strings.TrimSuffix(strings.TrimSpace(allowed), "."), name) {
			return true
		}
	}
	return false
}

func splitHostPort(hostport string) (string, string, error) {
	// net.SplitHostPort rejects a bare host, which is a legal Host header.
	if strings.HasPrefix(hostport, "[") {
		if end := strings.LastIndex(hostport, "]"); end > 0 {
			rest := hostport[end+1:]
			return hostport[1:end], strings.TrimPrefix(rest, ":"), nil
		}
		return "", "", errors.New("malformed bracketed host")
	}
	if i := strings.LastIndex(hostport, ":"); i >= 0 {
		// A bare IPv6 literal has several colons and no port.
		if strings.Count(hostport, ":") == 1 {
			return hostport[:i], hostport[i+1:], nil
		}
	}
	return hostport, "", nil
}

func isIPLiteral(s string) bool {
	return s != "" && net.ParseIP(s) != nil
}
