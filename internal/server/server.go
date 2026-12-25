// Package server wires every route together. It began as a port of the
// `while ($listener.IsListening)` dispatch block of the 1.7 PowerShell server
// (removed in 1.8.0).
//
// Route order matters — more-specific prefixes must come before catch-alls:
//
//	/login, /logout            unauthenticated
//	/favicon.ico               unauthenticated (so the login tab isn't ugly)
//	/manifest.webmanifest,     unauthenticated: the home-screen manifest and
//	/icons/gobbonet-*.png      icons, publicAssets below
//	-------------------------- auth gate --------------------------
//	/health-fileserver         liveness, plus what this server is capable of
//	/active-model.json         model identity for the UI
//	/models-list.json          the header dropdown
//	/catalog.json              the download catalogue, for the add-a-model modal
//	/model-download            start (POST) and poll (GET) a model download
//	/model-check               CHECK FILE: re-hash an installed model (POST), poll (GET)
//	/state, /state/*           cross-device state sync
//	/perf                      llama-server tuning the settings panel edits
//	/launch-settings           open_browser, from CONFIG > Basics (any signed-in device)
//	/model-folders             model_dir, model_dirs, scan_hf_cache: CONFIG > Model Folders (this PC only)
//	/gpu                       the engine's GPUs and gpu_device: CONFIG > Performance (1.8.0, #72)
//	/config/file[/restore]     CONFIG's config.toml editor, this PC only
//	/mcp/tools, /mcp/call,     MCP servers (1.8.0, #16): tools and calls from any
//	/mcp/servers               signed-in device; adding or switching one on, this PC only
//	/update/check, /status     the update button (1.8.0): checking from any signed-in
//	/update/install, /restart  device; installing and restarting, this PC only
//	/swap-model, /swap-status  model-swap contract
//	/llm/jobs, /llm/jobs/*     detached generation (OUR routes, not llama.cpp's)
//	/llm, /llm/*               reverse proxy -> llama.cpp
//	/search, /search/*         web search (1.8.2): fixed routes, made here by
//	                           internal/search; nothing is forwarded. search.go
//	/comfy/*                   ComfyUI pictures (1.8.4): its settings, workflow and
//	                           TEST, made here by internal/comfy. comfy.go
//	/tts/*                     Kokoro's voice (1.8.5): settings and setup, this PC
//	                           only; speaking, any signed-in device. tts.go
//	/embed, /embed/*           reverse proxy -> embedding server
//	everything else            static files
package server

import (
	"context"
	"errors"
	"fmt"
	"io/fs"
	"log"
	"net"
	"net/http"
	"os"
	"strings"
	"sync"
	"syscall"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/auth"
	"github.com/ElodineOfficial/GobboNet/internal/catalog"
	"github.com/ElodineOfficial/GobboNet/internal/comfy"
	"github.com/ElodineOfficial/GobboNet/internal/config"
	"github.com/ElodineOfficial/GobboNet/internal/httpx"
	"github.com/ElodineOfficial/GobboNet/internal/jobs"
	"github.com/ElodineOfficial/GobboNet/internal/keyring"
	"github.com/ElodineOfficial/GobboNet/internal/mcp"
	"github.com/ElodineOfficial/GobboNet/internal/models"
	"github.com/ElodineOfficial/GobboNet/internal/mods"
	"github.com/ElodineOfficial/GobboNet/internal/proxy"
	"github.com/ElodineOfficial/GobboNet/internal/search"
	"github.com/ElodineOfficial/GobboNet/internal/state"
	"github.com/ElodineOfficial/GobboNet/internal/static"
	"github.com/ElodineOfficial/GobboNet/internal/supervisor"
	"github.com/ElodineOfficial/GobboNet/internal/tts"
	"github.com/ElodineOfficial/GobboNet/internal/version"
)

// Server holds the long-lived state shared by every request.
type Server struct {
	cfg  config.Config
	mode config.Mode

	// ctl is `gobbonet stop` and `gobbonet restart` (control.go).
	ctl control

	// Custom hostnames can be updated from CONFIG without mutating cfg.
	hostsMu      sync.RWMutex
	allowedHosts []string
	legacyMu     sync.Mutex
	legacyDone   bool
	legacyResult state.LegacyMigration

	// Refused sessions already reported in the log (authlog.go).
	rejected rejectLog

	// web is the frontend: the copy built into the binary, or a disk directory
	// layered over it when web_root names one. Resolved once in New rather than
	// looked up per request, so a request can never be served by a different
	// frontend than the one the boot banner described. See webroot.go.
	web    fs.FS
	webSrc webSource

	sessions *auth.SessionStore
	limiter  *auth.LoginLimiter
	info     *models.Info
	jobs     *jobs.Manager
	sup      *supervisor.Supervisor
	// tuning is the live ctx/gpu-layers/kv-cache triple. Held here rather than
	// read off cfg because /perf changes it while the server runs.
	tuning *tuning
	// check is CHECK FILE's one running check (modelcheck.go).
	check modelChecker

	llmProxy *proxy.Proxy
	// standDown is the idle timer's mutable timeout plus its stop channel.
	// See standdown.go.
	standDown  standDown
	embedProxy *proxy.Proxy
	// search makes the 🔍 button's lookups (1.8.2). See search.go.
	search *search.Service
	// comfy talks to ComfyUI (1.8.4). See comfy.go. comfyRun is the
	// ComfyUI GobboNet set up itself, made when first needed
	// (comfysetup.go).
	comfy *comfy.Service
	// tts is Kokoro, GobboNet's own voice (1.8.5). See tts.go.
	tts        *tts.Service
	comfyRunMu sync.Mutex
	comfyRun   *supervisor.ComfyRunner
	// handoff counts the pictures that paused the chat model
	// (comfyui_pause_chat). See comfyhandoff.go.
	handoff comfyHandoff
	// embed is the managed embedding server, or nil (off, external, remote
	// mode, a test harness). See embed.go.
	embed *supervisor.Embedder
	// mcp runs the [[mcp_server]] programs (1.8.0, #16). Always set; a
	// server with no tables, or none switched on, starts nothing. See mcp.go.
	mcp *mcp.Manager
	// upd is ABOUT's update button (1.8.0): the last check and the one
	// install. See update.go.
	upd *updater

	// httpSrv is what Serve is running, so a restart into an update can stop
	// it. Guarded: set by Serve, read by StopServing from another goroutine.
	httpMu  sync.Mutex
	httpSrv *http.Server

	// vault is the unlocked keyring, or nil. It is filled by the login that
	// unwrapped it and lives until the process exits.
	//
	// That lifetime is not a compromise, it is the session table's lifetime.
	// internal/auth keeps sessions in memory and loses them on restart, so a
	// server holding a valid session is a server that unwrapped the key, and
	// there is no state where somebody is authenticated against a store nobody
	// has opened. It does mean unlocking is global: the first device to log in
	// after a restart opens the history for every other valid session, which is
	// the same trust boundary the door already draws.
	vaultMu sync.RWMutex
	vault   *keyring.Keyring

	// secret is guarded because a successful login against a legacy hash
	// rewrites it in place.
	secretMu sync.RWMutex
	secret   string

	// cat is the download catalogue, loaded on first use by catalog(). catErr
	// caches the failure so a missing models.ini disables the add-a-model modal
	// rather than being re-stat-ed on every request.
	//
	// catForced is when an explicit refresh last bypassed the fetch's own 24
	// hour disk cache, so that opening the modal repeatedly on a dead network
	// costs one timeout rather than one per open.
	catMu     sync.Mutex
	cat       *catalog.Catalog
	catErr    error
	catSource string
	catNotes  []string
	catForced time.Time
	catForce  bool

	// The endorsed mod list (1.7.9, F6), held for modListHold; modlist.go.
	// modHTTP is nil in use (the default client) and a test server's client
	// in tests.
	mods         *mods.Store
	modsOnce     sync.Once
	modListMu    sync.Mutex
	modListGot   *mods.List
	modListAt    time.Time
	modListNotes []string
	modHTTP      *http.Client

	// downloads enforces one model download at a time, the wizard's policy.
	downloads downloads

	upstream upstreamHealth

	// upstreamList caches {llm_url}/v1/models for the header dropdown in
	// remote mode. Separate from upstream above: that one answers "is it
	// alive", this one answers "what is it serving", and they have different
	// staleness tolerances.
	upstreamList upstreamModels

	// bind is what Listen actually got, published so /health-fileserver can
	// report whether LAN access exists. Guarded because it is written once at
	// startup and read by every health request thereafter.
	//
	// It is reported over HTTP because the startup banner scrolls away, and
	// "I can't reach it from my phone" arrives long after it did. A user who
	// cannot read a terminal can still open /health-fileserver in the browser
	// — the same reason the build stamp is served there.
	bindMu sync.RWMutex
	bind   *Bind
}

// New builds a Server. sup may be nil, which selects remote mode behaviour for
// the swap routes.
func New(cfg config.Config, mode config.Mode, sup *supervisor.Supervisor) (*Server, error) {
	webSrc, err := resolveWeb(cfg)
	if err != nil {
		return nil, err
	}

	s := &Server{
		cfg:          cfg,
		allowedHosts: append([]string{}, cfg.AllowedHosts...),
		mode:         mode,
		web:          webSrc.FS,
		webSrc:       webSrc,
		sessions:     auth.NewSessionStore(cfg.SessionTTLHours),
		limiter:      auth.NewLoginLimiter(),
		sup:          sup,
		secret:       cfg.AccessSecret,
		tuning:       newTuning(cfg),
	}

	// Mods removed last run were kept only so UNDO could bring them back; no
	// page can be offering that UNDO any more (1.7.9).
	s.modStore().PurgeRemoved()

	s.info = models.NewInfo(cfg.LLMURL, cfg.LLMAPIKey, cfg.ModelDir, mode == config.ModeLocal)
	if sup != nil {
		s.info.LocalFile = sup.CurrentFile
		// A completed swap must not leave the UI describing the old model.
		sup.OnReady = s.info.Invalidate
	}

	s.jobs = jobs.NewManager(cfg.LLMURL, cfg.LLMAPIKey, cfg.JobMaxConcurrent, cfg.JobMaxAgeHours)
	if sup != nil {
		s.jobs.Acquire = sup.AcquireRequest
	}

	// How long a reply may take to start (reply_start_timeout_seconds): the
	// detached jobs every reply and, since 1.8.2, every lore pass goes
	// through, and the direct /llm route a page without jobs (file://) still
	// uses. Not /embed, which keeps its default, nor web search, which has its
	// own.
	s.jobs.SetReplyStartTimeout(cfg.ReplyStartTimeout())

	// Only the LLM upstream gets the API key: it is the one we authenticate to.
	if s.llmProxy, err = proxy.New("/llm", cfg.LLMURL, cfg.LLMAPIKey); err != nil {
		return nil, fmt.Errorf("llm_url: %w", err)
	}
	s.llmProxy.SetResponseHeaderTimeout(cfg.ReplyStartTimeout())
	if s.search, err = newSearchService(cfg); err != nil {
		return nil, fmt.Errorf("web search: %w", err)
	}
	s.tts = tts.New(ttsSettingsOf(cfg), cfg.DataDir)
	if s.comfy, err = comfy.New(comfySettingsOf(cfg), cfg.DataDir); err != nil {
		return nil, fmt.Errorf("comfyui: %w", err)
	}
	if s.sup != nil {
		// GobboNet's own ComfyUI stands down with the chat model, to give
		// the graphics card back whole (AttachEmbedder adds the embedder).
		s.sup.OnStandDown = s.comfyStandDown
		// A picture that paused the chat model finishes before the chat
		// model loads again (comfyui_pause_chat).
		s.sup.BeforeWake = s.comfyBeforeWake
	}
	if s.embedProxy, err = proxy.New("/embed", cfg.EmbedURL, ""); err != nil {
		return nil, fmt.Errorf("embed_url: %w", err)
	}

	// Nothing starts here: a server starts the first time a tool list or a
	// call needs it.
	s.mcp = newMCPManager(cfg)
	s.upd = newUpdater(cfg.DataDir, cfg.UpdateReleasesURL)

	// Started here rather than at Boot: the timer has to be running before the
	// first request arrives, and a Server built by a test harness with no
	// supervisor is a no-op inside it.
	s.startStandDownWatch()

	// Deleted chats are kept 7 days and no longer (1.8.3): what expired while
	// the server was off goes now, before anyone asks.
	state.SweepRecovery(cfg.StatePath())

	return s, nil
}

// Info exposes the model resolver for CLI subcommands.
func (s *Server) Info() *models.Info { return s.info }

// Shutdown releases everything the server owns.
func (s *Server) Shutdown() {
	s.stopStandDownWatch()
	s.upd.stop()
	s.jobs.Shutdown()
	s.mcp.Shutdown()
	s.comfy.CancelSetup()
	s.comfy.StopPictures()
	s.tts.Stop()
	s.dropComfyRunner()
	if s.embed != nil {
		s.embed.Shutdown()
	}
	if s.sup != nil {
		s.sup.Shutdown()
	}
}

// authRequired reports whether the password gate is active.
func (s *Server) authRequired() bool {
	// An encrypted install always requires the password, whatever the config
	// or --no-auth say. The password is the only thing that unwraps the data
	// key, so dropping the gate would not open the history -- it would leave
	// every other route unguarded while the history stayed locked, which is
	// the worst of both. Startup refuses the combination outright; this is the
	// second lock on the same door.
	if s.encrypted() {
		return true
	}
	if !s.cfg.RequireAuth {
		return false
	}
	s.secretMu.RLock()
	defer s.secretMu.RUnlock()
	return auth.SecretConfigured(s.secret)
}

func (s *Server) authenticated(r *http.Request) bool {
	if !s.authRequired() {
		return true
	}
	token := auth.TokenFromRequest(r)
	ok, why := s.sessions.Check(token, auth.ClientFingerprint(r))
	if !ok {
		s.noteRejected(r, token, why)
	}
	return ok
}

// publicAssets are the home-screen manifest and its icons (issue #63), served
// before sign-in. A phone meets GobboNet at the login page, and "Add to Home
// Screen" there has to find the name and icon -- and Chrome fetches a manifest
// without cookies anyway. They are named one by one rather than as an /icons/
// prefix, so nothing added to the web root later becomes public by accident.
// None of them says anything about the user or their chats.
var publicAssets = map[string]bool{
	"/manifest.webmanifest":   true,
	"/icons/gobbonet-180.png": true,
	"/icons/gobbonet-192.png": true,
	"/icons/gobbonet-256.png": true,
}

// ServeHTTP is the dispatcher.
func (s *Server) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	// Host validation before anything else. We bind 0.0.0.0 by default, so a
	// DNS-rebinding page could otherwise reach us from a victim's browser with
	// their session cookie attached.
	if !s.hostAllowed(r.Host) {
		httpx.ErrorDetail(w, r, http.StatusMisdirectedRequest, "unrecognised Host header",
			"Open GobboNet using this machine's IP address or localhost, sign in, then add your exact DuckDNS, Tailscale or other hostname in CONFIG > Network access. Only add names you control. On older builds, set allowed_hosts in config.toml and restart.")
		return
	}

	// CORS preflight never carries credentials and must answer before the auth
	// gate, or the browser reports a CORS failure instead of a 401 the app can
	// actually handle.
	if r.Method == http.MethodOptions {
		httpx.CommonHeaders(w)
		w.Header().Set("Content-Length", "0")
		w.WriteHeader(http.StatusNoContent)
		return
	}

	path := r.URL.Path

	// --- Unauthenticated routes ---------------------------------------------
	switch {
	case path == "/login":
		s.handleLogin(w, r)
		return
	case path == "/logout":
		s.handleLogout(w, r)
		return
	case path == "/control/stop" || path == "/control/restart":
		s.handleControl(w, r, path)
		return
	case path == "/favicon.ico" && !s.authenticated(r):
		// Served without auth purely so the login tab isn't ugly.
		static.Serve(w, r, s.web, "/favicon.ico")
		return
	case publicAssets[path] && (r.Method == http.MethodGet || r.Method == http.MethodHead):
		static.Serve(w, r, s.web, path)
		return
	}

	// --- Auth gate -----------------------------------------------------------
	if !s.authenticated(r) {
		// A browser navigating to a page gets the login screen; an API or proxy
		// call gets a clean JSON 401 that chat.html can detect and act on.
		if r.Method == http.MethodGet && strings.Contains(r.Header.Get("Accept"), "text/html") {
			httpx.WriteText(w, r, http.StatusUnauthorized, "text/html; charset=utf-8", auth.LoginPage(false))
		} else {
			httpx.WriteJSON(w, r, http.StatusUnauthorized, map[string]string{
				"error": "authentication required",
				"login": "/login",
			})
		}
		return
	}

	// --- Routing -------------------------------------------------------------
	switch {
	case path == "/health-fileserver":
		s.handleHealth(w, r)
	case path == "/network/hosts":
		s.handleNetworkHosts(w, r)

	case path == "/active-model.json":
		// The live context size, not cfg's: a /perf change that has been applied
		// by a swap must not leave the UI budgeting against the old window.
		httpx.WriteJSON(w, r, http.StatusOK, s.info.ActiveModelPayload(s.tuning.CtxSize()))

	case path == "/models-list.json":
		s.handleModelsList(w, r)

	// The add-a-model modal. Authenticated like everything else in this block —
	// /model-download writes files to disk and makes outbound requests, and this
	// server can be bound to the LAN.
	case path == "/catalog.json":
		s.handleCatalog(w, r)

	case path == "/model-download":
		s.handleModelDownload(w, r)

	// CHECK FILE (1.8.0, #67): re-hash an installed catalogue model.
	case path == "/model-check":
		s.handleModelCheck(w, r)

	// Add a Model's "Found on this computer" (1.7.9, issue #12): the HF cache
	// and model_dirs, read only when asked; see localmodels.go.
	case path == "/local-models.json":
		s.handleLocalModels(w, r)
	case path == "/local-models/link":
		s.handleLocalModelLink(w, r)

	// Mods (1.7.9, F1); see mods.go for who may do what.
	case path == "/mods" || strings.HasPrefix(path, "/mods/"):
		s.handleMods(w, r, path)
	case path == "/mod-list.json":
		s.handleModList(w, r)
	case path == "/mod-list/install":
		s.handleModInstall(w, r)
	case path == "/theme-list.json":
		s.handleThemeList(w, r)
	case path == "/theme-list/install":
		s.handleThemeInstall(w, r)

	case path == "/ui-defaults.json":
		// The [ui] table from the config file, handed to the chat page as-is.
		// The server does not interpret it: the keys are the frontend's own
		// settings and the frontend is the only place that knows which exist
		// and what type each should be. Validating here would mean a second
		// list of every setting, kept in step by hand.
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			httpx.Error(w, r, http.StatusMethodNotAllowed, "method not allowed")
			return
		}
		ui := s.cfg.UI
		if ui == nil {
			ui = map[string]any{}
		}
		httpx.WriteJSON(w, r, http.StatusOK, map[string]any{"ui": ui})

	case path == "/state" || strings.HasPrefix(path, "/state/"):
		key, unlocked := s.stateVault(w, r)
		if !unlocked {
			return
		}
		migration, err := s.importLegacyHistory(key)
		if err != nil {
			httpx.ErrorDetail(w, r, http.StatusConflict, "Older history could not be migrated; sync is paused to protect it", err.Error())
			return
		}
		if path == "/state/migration" {
			if r.Method != http.MethodGet && r.Method != http.MethodHead {
				httpx.Error(w, r, http.StatusMethodNotAllowed, "GET only")
				return
			}
			httpx.WriteJSON(w, r, http.StatusOK, migration)
			return
		}
		state.Handle(w, r, s.cfg.StatePath(), key)

	case path == "/perf":
		s.handlePerf(w, r)

	// CONFIG > config.toml. Only a browser on this PC may read or save it;
	// see configfile.go.
	case path == "/config/file" || path == "/config/file/restore":
		s.handleConfigFile(w, r)

	// CONFIG's "Phone & Other Devices": the addresses phones can use, and the
	// listen address and port for the next start. See lan.go.
	case path == "/lan":
		s.handleLAN(w, r)

	case path == "/standdown":
		s.handleStandDown(w, r)

	// MCP servers (1.8.0, #16): tools, calls and CONFIG's list. See mcp.go
	// for who may do what.
	case strings.HasPrefix(path, "/mcp/"):
		s.handleMCP(w, r, path)

	// The update button (1.8.0). See update.go for who may do what.
	case strings.HasPrefix(path, "/update/"):
		s.handleUpdate(w, r, path)

	case path == "/restart":
		s.handleRestart(w, r)

	case path == "/launch-settings":
		s.handleLaunchSettings(w, r)
	case path == "/model-folders":
		s.handleModelFolders(w, r)
	case path == "/gpu":
		s.handleGPU(w, r)

	// Wrapped rather than delegated straight through: the model about to be
	// launched may have a published ctx/kv, and this is the only point at which
	// we know which model that is. See handleSwapModel in models.go.
	case path == "/swap-model":
		s.handleSwapModel(w, r)

	case path == "/swap-status":
		supervisor.Handlers{Sup: s.sup}.HandleSwapStatus(w, r)

	// Must precede the /llm/* proxy catch-all — these are OUR routes, not
	// llama.cpp's. Living under /llm keeps the client's relative addressing
	// (and the session cookie) working unchanged.
	case path == "/llm/jobs" || strings.HasPrefix(path, "/llm/jobs/"):
		// Wrapped for the same reason as the proxy below: this is the route the
		// chat page actually generates through, so it is the one that has to
		// mark activity and wake a stood-down model. See standdown.go.
		s.serveLLMJobs(w, r)

	case path == "/llm" || strings.HasPrefix(path, "/llm/"):
		// Wrapped rather than proxied straight through: the model may have
		// been unloaded to free VRAM, in which case it is reloaded before the
		// request is forwarded. See standdown.go.
		s.serveLLMProxy(w, r)

	case path == "/search" || strings.HasPrefix(path, "/search/"):
		s.handleSearch(w, r, path)

	case path == "/comfy" || strings.HasPrefix(path, "/comfy/"):
		s.handleComfy(w, r, path)

	case strings.HasPrefix(path, "/tts/"):
		s.handleTTS(w, r, path)

	case path == "/embed" || strings.HasPrefix(path, "/embed/"):
		// RAG embeddings. If nothing is listening the proxy returns 502 and the
		// client falls back to tag-only retrieval. A managed server stood down
		// with the chat model is brought back first, so the first message
		// after a stand-down still matches by meaning.
		if s.embed != nil {
			s.embed.WakeAndWait(embedWakeWait)
		}
		s.embedProxy.ServeHTTP(w, r)

	default:
		static.Serve(w, r, s.web, path)
	}
}

// --- Auth routes -----------------------------------------------------------

func (s *Server) handleLogin(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		httpx.WriteText(w, r, http.StatusOK, "text/html; charset=utf-8", auth.LoginPage(false))
		return
	}

	// Rate limit before doing any work. Constant-time comparison stops an
	// attacker learning the password a byte at a time; it does nothing about
	// simply trying a lot of passwords quickly.
	if !s.limiter.Allow(r) {
		if strings.Contains(r.Header.Get("Accept"), "text/html") {
			httpx.WriteText(w, r, http.StatusTooManyRequests, "text/html; charset=utf-8", auth.TooManyAttemptsPage())
		} else {
			httpx.Error(w, r, http.StatusTooManyRequests, "too many login attempts")
		}
		return
	}

	if err := r.ParseForm(); err != nil {
		httpx.WriteText(w, r, http.StatusBadRequest, "text/html; charset=utf-8", auth.LoginPage(true))
		return
	}
	password := r.PostFormValue("password")

	// On an encrypted install this is also what unlocks the store: the password
	// keyslot is the verifier, so proving the password and unwrapping the data
	// key are one act. See vault.go.
	ok, err := s.checkPassword(password)
	if !ok || err != nil {
		httpx.WriteText(w, r, http.StatusUnauthorized, "text/html; charset=utf-8", auth.LoginPage(true))
		return
	}

	token, err := s.sessions.Create(auth.ClientFingerprint(r))
	if err != nil {
		httpx.ErrorDetail(w, r, http.StatusInternalServerError, "could not create session", err.Error())
		return
	}
	auth.SetSessionCookie(w, token, s.sessions.TTL())
	httpx.WriteRedirect(w, "/")
}

// upgradeSecret rewrites a verified legacy SHA-256 secret as Argon2id.
//
// This is the whole migration: the user logs in once with the password they
// already have, and the weak hash is gone. No forced reset, no separate step.
func (s *Server) upgradeSecret(password string) {
	upgraded, err := auth.NewSecret(password)
	if err != nil {
		log.Printf("[auth] could not compute Argon2 hash: %v", err)
		return
	}

	s.secretMu.Lock()
	s.secret = upgraded
	s.secretMu.Unlock()

	if err := config.Set(s.cfg.Path, "access_secret", upgraded); err != nil {
		// The in-memory upgrade still stands for this run, but it will be lost
		// on restart, so say so rather than let it fail silently every time.
		log.Printf("[auth] upgraded password hash to Argon2id but could not save it to %s: %v", s.cfg.Path, err)
		return
	}
	log.Printf("[auth] upgraded stored password hash from SHA-256 to Argon2id")
}

func (s *Server) handleLogout(w http.ResponseWriter, r *http.Request) {
	s.sessions.Revoke(auth.TokenFromRequest(r))
	auth.ClearSessionCookie(w)
	httpx.WriteRedirect(w, "/login")
}

// --- Health ----------------------------------------------------------------

// upstreamHealth caches the upstream liveness probe.
type upstreamHealth struct {
	mu      sync.Mutex
	ok      bool
	checked time.Time
}

const upstreamHealthTTL = 3 * time.Second

// upstreamOK probes the upstream's /health, cached briefly so a dashboard
// polling this endpoint can't turn into a probe storm.
func (s *Server) upstreamOK() bool {
	s.upstream.mu.Lock()
	defer s.upstream.mu.Unlock()

	if time.Since(s.upstream.checked) < upstreamHealthTTL {
		return s.upstream.ok
	}

	client := &http.Client{Timeout: 2 * time.Second}
	resp, err := client.Get(s.cfg.LLMURL + "/health")
	ok := false
	if err == nil {
		resp.Body.Close()
		ok = resp.StatusCode == http.StatusOK
	}

	// /health is llama.cpp's, not OpenAI's. Ollama does not implement it, so an
	// Ollama upstream answered 404 forever and the status badge sat red while
	// chat streamed perfectly -- reported in #27, and worth fixing here rather
	// than in the badge, because every other consumer of upstream_ok inherited
	// the same wrong answer.
	//
	// Only consulted when /health did not already say yes, so a llama.cpp
	// upstream costs exactly one request as before.
	if !ok {
		if ids, mErr := s.UpstreamModelIDs(); mErr == nil && len(ids) > 0 {
			ok = true
		}
	}

	s.upstream.ok = ok
	s.upstream.checked = time.Now()
	return ok
}

// handleModelsList backs the header dropdown.
//
// Local mode is unchanged: the model directory is the list, and selecting an
// entry hot-swaps llama-server. Remote mode used to fall through the same scan,
// find no .gguf files because there are none to find, and render an empty
// dropdown against a server with models loaded (#47, #27).
//
// The local scan still runs in remote mode and still wins. A remote install can
// legitimately have GGUFs sitting in model_dir -- config.ModelDirUsable is
// documented as independent of Mode for exactly this reason -- and dropping
// them would be a regression for anyone running remote against their own
// llama.cpp with a local library beside it.
func (s *Server) handleModelsList(w http.ResponseWriter, r *http.Request) {
	payload := s.info.ModelsListPayload()
	if s.mode != config.ModeRemote {
		httpx.WriteJSON(w, r, http.StatusOK, payload)
		return
	}

	payload["mode"] = "remote"

	ids, err := s.UpstreamModelIDs()
	if err != nil {
		// Say why. An empty dropdown with no explanation is the whole of #47:
		// the user could not tell "the upstream has no models" from "GobboNet
		// never asked", and neither could we from the report.
		payload["upstream_error"] = err.Error()
		httpx.WriteJSON(w, r, http.StatusOK, payload)
		return
	}

	local, _ := payload["models"].([]models.Record)
	active, _ := payload["active"].(string)

	// With no local files there is nothing marked active, so the dropdown would
	// render the upstream list with no selection and fall back to "Unknown".
	// The first id is what the browser will display; name it.
	if active == "" && len(local) == 0 && len(ids) > 0 {
		active = ids[0]
		payload["active"] = active
	}

	// []any rather than a common struct: Record already carries the json tags
	// the dropdown reads, and the upstream rows have no file on disk to
	// describe. Marshalling a mixed slice keeps both honest instead of forcing
	// remote models through a shape built for local ones.
	merged := make([]any, 0, len(local)+len(ids))
	seen := make(map[string]bool, len(local))
	for _, rec := range local {
		merged = append(merged, rec)
		seen[rec.File] = true
	}
	for _, m := range upstreamRecords(ids, active) {
		if file, _ := m["file"].(string); seen[file] {
			continue
		}
		merged = append(merged, m)
	}
	payload["models"] = merged
	httpx.WriteJSON(w, r, http.StatusOK, payload)
}

// handleHealth reports both liveness and capability.
//
// The PowerShell version sent {status, pid, hotswap} and the Python version sent
// {status, upstream, hotswap:false}; a client had to know which server it was
// talking to. This sends all of it, always, so the frontend can adapt without
// guessing.
//
// upstream_ok matters more than it looks: without it this endpoint reports only
// that the Go process is alive, which for a proxy is close to useless — the
// diagnostic endpoint would say "ok" in precisely the scenario you'd use it to
// debug.
func (s *Server) handleHealth(w http.ResponseWriter, r *http.Request) {
	body := map[string]any{
		"status": "ok",
		// WHICH PROGRAM IS ANSWERING. Up to 1.7.9 two different servers could
		// be in front of the same chat page: this one, and the PowerShell
		// server launch.bat could start instead. They had different
		// capabilities — /standdown exists only here — and the page used to
		// have to guess which it was talking to by watching a route 404. 1.8.0
		// removed the other one, but a copy left running from before an
		// upgrade still answers, so the page still asks.
		//
		// It guessed wrong in the most common case and gave advice that could
		// not be followed. So each server now says what it is, by name. The
		// page keeps the old fallback too (a reply with no `version` is the
		// PowerShell server from before it learned to introduce itself), but
		// this is the field that answers the question outright.
		"server":  "gobbonet",
		"version": version.String(),
		"pid":     os.Getpid(),
		// When this program started, so CONFIG's RESTART (1.8.5) can tell
		// the restarted server apart: a restart keeps the pid on Linux.
		"started":     processStarted.UnixMilli(),
		"hotswap":     s.sup != nil,
		"mode":        string(s.mode),
		"upstream":    s.cfg.LLMURL,
		"upstream_ok": s.upstreamOK(),
	}

	// Who answers /embed, so Privacy Status and the RAG indicator can say
	// whether matching by meaning is on, and why not (1.8.0, #15): running,
	// starting, restarting, standby, failed, external or off.
	body["embed"], body["embed_detail"] = s.embedState()
	if body["embed_detail"] == "" {
		delete(body, "embed_detail")
	}

	// Absent when nothing published a bind — a Server driven directly by a test
	// harness, say. Reporting an unknown bind as "no LAN access" would be a
	// guess, and the fields are omitted rather than guessed at.
	if b := s.Bind(); b != nil {
		body["listen_host"] = b.Host
		body["listen_port"] = b.Port
		body["lan_access"] = b.LANReachable()
		if b.FellBack {
			body["lan_bind_denied"] = b.WideErr.Error()
		}
		// The candidate addresses, for the same reason the bind is here at
		// all: the banner scrolls away and "it wouldn't let me connect from my
		// phone" arrives days later. A user who has already lost the terminal
		// can open this in a browser and read the list off it.
		if b.LANReachable() {
			addrs := []map[string]any{}
			for _, a := range LANAddrsFor(b.Host) {
				addrs = append(addrs, map[string]any{
					"url":       a.URL(b.Port),
					"ip":        a.IP,
					"interface": a.Iface,
					"kind":      a.Kind.String(),
					"default":   a.Default,
				})
			}
			body["lan_addresses"] = addrs
		}
	}
	httpx.WriteJSON(w, r, http.StatusOK, body)
}

// SetBind publishes the bind for the health endpoint to report.
func (s *Server) SetBind(b *Bind) {
	s.bindMu.Lock()
	defer s.bindMu.Unlock()
	s.bind = b
}

// Bind returns the published bind, or nil if none was set.
func (s *Server) Bind() *Bind {
	s.bindMu.RLock()
	defer s.bindMu.RUnlock()
	return s.bind
}

// --- Listening -------------------------------------------------------------

// Bind is the outcome of Listen: the socket, and what had to be given up to
// get it.
//
// The caller needs more than a net.Listener because the two outcomes are not
// interchangeable to a user. Binding 0.0.0.0 means the phone on the sofa can
// reach this; binding 127.0.0.1 means it cannot. A banner that prints the
// configured host rather than the bound one would promise phone access that
// does not exist, which is the specific wrong-but-reassuring status this whole
// path exists to remove.
type Bind struct {
	Listener net.Listener

	// Host is the address actually bound, which is not always cfg.ListenHost.
	Host string
	Port int

	// FellBack is set when a wide bind was refused and loopback was taken
	// instead. WideErr is why, kept so the caller can print the real OS error
	// rather than a paraphrase of it.
	FellBack bool
	WideErr  error

	// Loopback is the loopback address also being served when Host names one
	// specific network address ("127.0.0.1" beside "192.168.1.20"), and empty
	// otherwise. LoopbackErr is why it could not be, when it could not.
	//
	// Roadmap 1.7.7 #7 lets a user pin the address their phone connects to.
	// A single listener on that address would quietly stop 127.0.0.1 working
	// on the PC itself -- and 127.0.0.1 is what the launchers open, what the
	// desktop shortcut's browser tab is on, and what the Linux launcher probes
	// to decide whether GobboNet is already running. So pinning narrows what
	// the NETWORK can reach, and never what this machine can.
	Loopback    string
	LoopbackErr error
}

// LANReachable reports whether the bound address is one another device can
// reach. Loopback is not, whether it was configured or fallen back to.
func (b *Bind) LANReachable() bool {
	return !isLoopbackHost(b.Host)
}

// LocalHost is the address a browser on this machine should use: loopback
// whenever loopback is being served, which is every case except a pinned
// address whose loopback companion could not be bound.
func (b *Bind) LocalHost() string {
	switch {
	case b.Loopback != "":
		return b.Loopback
	case b.Host == "" || b.Host == "0.0.0.0":
		return "127.0.0.1"
	case b.Host == "::" || b.Host == "[::]":
		return "::1"
	}
	return b.Host
}

// LocalURL is LocalHost as something to open in a browser.
func (b *Bind) LocalURL() string {
	return (LANAddr{IP: b.LocalHost()}).URL(b.Port)
}

// pinnedHost reports whether host names one specific network address -- not a
// wildcard, which already includes loopback, and not loopback itself.
func pinnedHost(host string) bool {
	if isLoopbackHost(host) {
		return false
	}
	v4, v6 := familiesFor(host)
	return !v4 && !v6
}

// Listen binds the configured address without serving.
//
// Split from Serve so the caller can fail before it prints "serving on ...".
// The banner used to go out first and a bind failure landed underneath it,
// which reads as a server that started and then broke rather than one that
// never got the port — the same confusion launch.bat's port-holder check was
// added to clear up in 1.6.0.
//
// When the configured host is network-facing and the kernel refuses it, this
// retries on loopback instead of failing. The file server SERVES THE CHAT PAGE:
// before the retry a user whose machine would not allow a wide bind lost
// desktop chat entirely, while llama.cpp on its own port stayed healthy — which
// reads as a front-end bug and is the hardest kind of report to act on. Phone
// access genuinely needs the wide bind; chat on this machine never did.
//
// The retry only ever NARROWS what is exposed. There is no path here from
// loopback out to the network, so a machine that was configured to stay local
// cannot be widened by a failure.
func (s *Server) Listen() (*Bind, error) {
	host := s.cfg.ListenHost
	port := s.cfg.ListenPort
	ln, err := net.Listen("tcp", net.JoinHostPort(host, fmt.Sprintf("%d", port)))
	if err == nil {
		b := &Bind{Listener: ln, Host: host, Port: port}
		if pinnedHost(host) {
			// Best effort. Something else holding loopback on this port is
			// odd but not fatal: the pinned address -- the one the user asked
			// for -- is bound, and the banner says which address to use here.
			lb := loopbackFor(host)
			if lln, lerr := net.Listen("tcp", net.JoinHostPort(lb, fmt.Sprintf("%d", port))); lerr == nil {
				b.Listener = joinListeners(ln, lln)
				b.Loopback = lb
			} else {
				b.LoopbackErr = lerr
			}
		}
		return b, nil
	}

	// Already loopback, or a failure loopback would hit too: report it as it
	// is. Retrying an in-use port on a narrower address would either fail the
	// same way or, worse, quietly succeed while another GobboNet holds the
	// address the user was told to visit.
	if isLoopbackHost(host) || !recoverableOnLoopback(err) {
		return nil, err
	}

	wideErr := err
	fallbackHost := loopbackFor(host)
	ln, err = net.Listen("tcp", net.JoinHostPort(fallbackHost, fmt.Sprintf("%d", port)))
	if err != nil {
		// Both failed. The wide error is the one that describes the user's
		// actual problem; the loopback attempt was diagnosis, and saying so
		// keeps the caller from reporting the narrower failure as the cause.
		return nil, wideErr
	}
	return &Bind{
		Listener: ln,
		Host:     fallbackHost,
		Port:     port,
		FellBack: true,
		WideErr:  wideErr,
	}, nil
}

// recoverableOnLoopback reports whether a wide-bind failure is the kind that a
// loopback bind might survive.
//
// Permission and address-availability failures are: they are properties of the
// address, and loopback is a different address. "Already in use" is not — the
// port is occupied, the user needs to hear that rather than be moved somewhere
// quieter, and portInUseError already says it well.
//
// The Windows numbers are checked directly because WSA errors are their own
// Errno values that do not compare equal to the syscall constants of the same
// name: WSAEACCES is 10013, not EACCES's 13.
func recoverableOnLoopback(err error) bool {
	for _, target := range []syscall.Errno{
		syscall.EACCES,        // policy, privileged port, or a reserved range
		syscall.EADDRNOTAVAIL, // configured address is not on this machine
		syscall.EAFNOSUPPORT,  // e.g. "::" where IPv6 is switched off
	} {
		if errors.Is(err, target) {
			return true
		}
	}
	var errno syscall.Errno
	if errors.As(err, &errno) {
		switch uintptr(errno) {
		case 10013, // WSAEACCES
			10047, // WSAEAFNOSUPPORT
			10049: // WSAEADDRNOTAVAIL
			return true
		}
	}
	return false
}

// isLoopbackHost reports whether host names only this machine.
func isLoopbackHost(host string) bool {
	if host == "" {
		// The empty host is the wildcard, not loopback: net.Listen on ":9066"
		// binds every interface. Reading it as local-only would be the one
		// mistake this file must not make.
		return false
	}
	if host == "localhost" {
		return true
	}
	ip := net.ParseIP(host)
	return ip != nil && ip.IsLoopback()
}

// loopbackFor picks the loopback address in the same family as the host we
// failed to bind, so an IPv6-only configuration does not land on an IPv4 socket
// its clients cannot reach.
func loopbackFor(host string) string {
	if ip := net.ParseIP(host); ip != nil && ip.To4() == nil {
		return "::1"
	}
	return "127.0.0.1"
}

// Serve runs until the listener is closed.
func (s *Server) Serve(ln net.Listener) error {
	srv := &http.Server{
		Handler: s,
		// No WriteTimeout: a streaming generation legitimately holds a response
		// open for many minutes, and a write deadline would sever it mid-reply.
		// The proxy's own idle watchdog bounds a wedged upstream instead.
		ReadHeaderTimeout: 20 * time.Second,
		IdleTimeout:       120 * time.Second,
	}
	s.httpMu.Lock()
	s.httpSrv = srv
	s.httpMu.Unlock()
	return srv.Serve(ln)
}

// StopServing stops Serve: no new connections, and up to wait for the ones
// in progress before they are closed. A reply still streaming is the reason
// for the limit. Used by the restart into an update.
func (s *Server) StopServing(wait time.Duration) {
	s.httpMu.Lock()
	srv := s.httpSrv
	s.httpMu.Unlock()
	if srv == nil {
		return
	}
	ctx, cancel := context.WithTimeout(context.Background(), wait)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		srv.Close()
	}
}

// ListenAndServe binds and serves until the listener is closed.
func (s *Server) ListenAndServe() error {
	b, err := s.Listen()
	if err != nil {
		return err
	}
	s.SetBind(b)
	return s.Serve(b.Listener)
}

// LANIP is the single best-guess address for callers that can only show one.
//
// It used to BE the guess -- a UDP dial to a routable address, read back the
// source the kernel chose. That answers "which interface reaches the internet",
// which is not the question, and on a multi-adapter machine it returns an
// address the phone cannot reach with no second line to try. See lanaddr.go.
//
// The enumeration is the real answer now and callers that can print a list
// should use LANAddrsFor. This stays for the ones that cannot, and returns the
// same address the list puts first.
func LANIP() string {
	if addrs := LANAddrsFor("0.0.0.0"); len(addrs) > 0 {
		return addrs[0].IP
	}
	if ip := defaultRouteIP(); ip != nil {
		return ip.String()
	}
	return "127.0.0.1"
}
