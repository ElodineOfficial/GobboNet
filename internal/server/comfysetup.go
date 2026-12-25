package server

// GobboNet's own ComfyUI (1.8.4): SET UP COMFYUI, and the ComfyUI it starts
// and stops. internal/comfy/setup.go does the setting up and
// internal/supervisor/comfy.go the running; this file is the routes and the
// glue.
//
//	GET    /comfy/setup    what SET UP would download for this PC, and how a
//	                       setup under way is going
//	POST   /comfy/setup    {starter}: set ComfyUI up (or again, to repair
//	                       it); this PC only
//	DELETE /comfy/setup    cancel a setup under way; this PC only
//	POST   /comfy/run      {action: "start" | "stop"}; this PC only
//	POST   /comfy/remove   {everything}: delete what setup made, models and
//	                       pictures too only with everything; this PC only
//
// Every change is this PC's alone, as the settings are: they download
// gigabytes and start programs on it.

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"path/filepath"
	"strings"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/comfy"
	"github.com/ElodineOfficial/GobboNet/internal/config"
	"github.com/ElodineOfficial/GobboNet/internal/engine"
	"github.com/ElodineOfficial/GobboNet/internal/httpx"
	"github.com/ElodineOfficial/GobboNet/internal/modelfetch"
	"github.com/ElodineOfficial/GobboNet/internal/supervisor"
)

// comfyPort is where GobboNet's own ComfyUI listens: one above ComfyUI's
// default, so a ComfyUI the user also runs keeps 8188.
const comfyPort = 8189

// comfyEnsureWait bounds how long a request waits for ComfyUI to start.
// The first start after setup unpacks and checks a great deal.
const comfyEnsureWait = 5 * time.Minute

// comfyGPU is the graphics card setup plans for, from the devices llama.cpp
// lists: the largest discrete card, or an Apple GPU, or none.
func (s *Server) comfyGPU() comfy.GPU {
	if s.sup == nil {
		return comfy.GPU{Kind: comfy.GPUUnknown}
	}
	devs, err := probeDevices(s.cfg.ServerExe)
	if err != nil {
		return comfy.GPU{Kind: comfy.GPUUnknown}
	}
	if d := engine.DedicatedGPU(devs); d != nil {
		if kind := comfy.GPUKind(d.Name); kind != comfy.GPUNone {
			return comfy.GPU{Kind: kind, Name: d.Name, VRAMGB: engine.NominalGB(d.TotalMiB)}
		}
	}
	for _, d := range devs {
		if comfy.GPUKind(d.Name) == comfy.GPUApple {
			return comfy.GPU{Kind: comfy.GPUApple, Name: d.Name, VRAMGB: d.TotalMiB / 1024}
		}
	}
	return comfy.GPU{Kind: comfy.GPUNone}
}

// comfyRunner is GobboNet's own ComfyUI, made the first time it is needed,
// or nil when it is not set up.
func (s *Server) comfyRunner() *supervisor.ComfyRunner {
	s.comfyRunMu.Lock()
	defer s.comfyRunMu.Unlock()
	if s.comfyRun != nil {
		return s.comfyRun
	}
	info, ok := s.comfy.Installed()
	if !ok {
		return nil
	}
	set := s.comfy.Settings()
	r, err := supervisor.NewComfyRunner(supervisor.ComfyOptions{
		Python:    s.comfy.EnvPython(),
		AppDir:    s.comfy.AppDir(),
		BaseDir:   s.comfy.BaseDir(),
		Env:       s.comfy.ChildEnv(),
		Port:      comfyPort,
		CPU:       info.Device == "cpu",
		Manager:   info.Manager,
		IdleAfter: time.Duration(set.IdleMinutes) * time.Minute,
		LogFile:   filepath.Join(s.comfy.Folder(), "comfyui.log"),
	})
	if err != nil {
		log.Printf("[comfy] %v", err)
		return nil
	}
	s.comfyRun = r
	return r
}

// dropComfyRunner stops GobboNet's ComfyUI and forgets it, so the next use
// starts afresh: after a setup, a REMOVE, or a change of how it runs.
func (s *Server) dropComfyRunner() {
	s.comfyRunMu.Lock()
	r := s.comfyRun
	s.comfyRun = nil
	s.comfyRunMu.Unlock()
	if r != nil {
		r.Shutdown()
	}
}

// comfyStandDown stands GobboNet's ComfyUI down with the chat model.
func (s *Server) comfyStandDown() {
	s.comfyRunMu.Lock()
	r := s.comfyRun
	s.comfyRunMu.Unlock()
	if r != nil {
		r.StandDown()
	}
}

// comfyRunnerStatus is what the panel is told about GobboNet's ComfyUI.
func (s *Server) comfyRunnerStatus() *supervisor.ComfyStatus {
	s.comfyRunMu.Lock()
	r := s.comfyRun
	s.comfyRunMu.Unlock()
	if r == nil {
		if _, ok := s.comfy.Installed(); !ok {
			return nil
		}
		return &supervisor.ComfyStatus{State: supervisor.ComfyOff, IdleMinutes: s.comfy.Settings().IdleMinutes}
	}
	st := r.Status()
	return &st
}

// errComfyNotSetUp is GobboNet's ComfyUI asked for before it is set up.
var errComfyNotSetUp = errors.New("ComfyUI is not set up yet: press SET UP COMFYUI in CONFIG > Advanced > ComfyUI")

// comfyAddress is where ComfyUI is reached for set: the user's own address,
// or GobboNet's own ComfyUI, started first if it is not running.
func (s *Server) comfyAddress(ctx context.Context, set comfy.Settings) (string, error) {
	if set.Mode == comfy.ModeOwn {
		return set.URL, nil
	}
	r := s.comfyRunner()
	if r == nil {
		return "", errComfyNotSetUp
	}
	ctx, cancel := context.WithTimeout(ctx, comfyEnsureWait)
	defer cancel()
	if err := r.Ensure(ctx); err != nil {
		return r.URL(), err
	}
	return r.URL(), nil
}

type comfySetupView struct {
	Plan     comfy.Plan              `json:"plan"`
	Progress comfy.SetupStatus       `json:"progress"`
	Runner   *supervisor.ComfyStatus `json:"runner,omitempty"`
	Editable bool                    `json:"editable"`
	LogPath  string                  `json:"log_path,omitempty"`
}

func (s *Server) comfySetupView(r *http.Request, withPlan bool) comfySetupView {
	v := comfySetupView{Progress: s.comfy.SetupStatus(), Runner: s.comfyRunnerStatus(), Editable: fromThisPC(r)}
	if withPlan {
		v.Plan = s.comfy.MakePlan(s.comfyGPU(), comfyFreeBytes(s.cfg.DataDir))
		if !v.Editable {
			v.Plan.Folder = ""
		}
	}
	if v.Editable {
		v.LogPath = s.comfy.SetupLogPath()
	}
	return v
}

func comfyFreeBytes(dir string) int64 {
	if dir == "" {
		return 0
	}
	return modelfetch.FreeBytes(dir)
}

// GET/POST/DELETE /comfy/setup
func (s *Server) comfySetupRoute(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet, http.MethodHead:
		if !sameOriginStrict(r, false) {
			httpx.Error(w, r, http.StatusForbidden, comfyNotOurPage)
			return
		}
		// ?progress=1 is the poll during a setup, which needs no card probe.
		httpx.WriteJSON(w, r, http.StatusOK, s.comfySetupView(r, r.URL.Query().Get("progress") != "1"))
		return
	case http.MethodPost, http.MethodDelete:
	default:
		httpx.Error(w, r, http.StatusMethodNotAllowed, "GET, POST or DELETE only")
		return
	}
	if !s.comfyChange(w, r) {
		return
	}
	if r.Method == http.MethodDelete {
		if s.comfy.CancelSetup() {
			log.Printf("[comfy] setup cancelled from the CONFIG panel")
		}
		httpx.WriteJSON(w, r, http.StatusOK, s.comfySetupView(r, false))
		return
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 4<<10))
	if err != nil {
		httpx.Error(w, r, http.StatusRequestEntityTooLarge, "too large")
		return
	}
	var in struct {
		Starter string `json:"starter"`
	}
	if len(strings.TrimSpace(string(raw))) > 0 && json.Unmarshal(raw, &in) != nil {
		httpx.Error(w, r, http.StatusBadRequest, "Send {\"starter\"}.")
		return
	}
	if in.Starter != "" && in.Starter != "none" {
		if _, ok := comfy.StarterByKey(in.Starter); !ok {
			httpx.Error(w, r, http.StatusBadRequest, "There is no starter model called "+in.Starter+".")
			return
		}
	}
	if s.comfy.SetupRunning() {
		httpx.WriteJSON(w, r, http.StatusOK, s.comfySetupView(r, false))
		return
	}
	if s.comfy.PresetDownloadStatus().State == comfy.SetupRunning {
		httpx.Error(w, r, http.StatusConflict, "A preset's files are downloading; wait for that or stop it first.")
		return
	}
	// A running ComfyUI has its files open; setting up again replaces them.
	s.dropComfyRunner()
	gpu := s.comfyGPU()
	err = s.comfy.StartSetup(comfy.SetupOptions{
		GPU:       gpu,
		Starter:   in.Starter,
		FreeBytes: comfyFreeBytes(s.cfg.DataDir),
		Check:     s.comfySetupCheck,
	})
	if err != nil {
		httpx.Error(w, r, http.StatusConflict, err.Error())
		return
	}
	log.Printf("[comfy] setting ComfyUI up for %s", gpu.Label())
	httpx.WriteJSON(w, r, http.StatusAccepted, s.comfySetupView(r, false))
}

// comfySetupCheck is setup's last step: start the new ComfyUI once. It is
// left running, so TEST and the first picture need not wait for it; it
// stands down by itself when it is not used.
func (s *Server) comfySetupCheck(ctx context.Context) (string, error) {
	s.dropComfyRunner()
	run := s.comfyRunner()
	if run == nil {
		return "", errComfyNotSetUp
	}
	if err := run.Ensure(ctx); err != nil {
		return "", err
	}
	// The built-in workflow needs a model; pick the starter if none is.
	if set := s.comfy.Settings(); set.Checkpoint == "" {
		if info, ok := s.comfy.Installed(); ok && info.Starter != "" {
			set.Checkpoint = info.Starter
			if s.cfg.Path != "" {
				if err := config.SetAll(s.cfg.Path, [][2]string{{"comfyui_checkpoint", set.Checkpoint}}); err == nil {
					_, _ = s.comfy.Update(set)
				}
			}
		}
	}
	return run.URL(), nil
}

// POST /comfy/run {action}
func (s *Server) comfyRunRoute(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "POST only")
		return
	}
	if !s.comfyChange(w, r) {
		return
	}
	var in struct {
		Action string `json:"action"`
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<10))
	if err != nil || json.Unmarshal(raw, &in) != nil {
		httpx.Error(w, r, http.StatusBadRequest, "Send {\"action\": \"start\" or \"stop\"}.")
		return
	}
	switch in.Action {
	case "start":
		run := s.comfyRunner()
		if run == nil {
			httpx.Error(w, r, http.StatusConflict, errComfyNotSetUp.Error())
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), comfyEnsureWait)
		err := run.Ensure(ctx)
		cancel()
		if r.Context().Err() != nil {
			return
		}
		if err != nil {
			httpx.Error(w, r, http.StatusBadGateway, "ComfyUI did not start: "+err.Error())
			return
		}
	case "stop":
		s.comfyRunMu.Lock()
		run := s.comfyRun
		s.comfyRunMu.Unlock()
		if run != nil {
			if err := run.Stop(); err != nil {
				httpx.Error(w, r, http.StatusInternalServerError, "ComfyUI could not be stopped: "+err.Error())
				return
			}
		}
	default:
		httpx.Error(w, r, http.StatusBadRequest, "Send {\"action\": \"start\" or \"stop\"}.")
		return
	}
	httpx.WriteJSON(w, r, http.StatusOK, s.comfySetupView(r, false))
}

// POST /comfy/remove {everything}
func (s *Server) comfyRemoveRoute(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "POST only")
		return
	}
	if !s.comfyChange(w, r) {
		return
	}
	var in struct {
		Everything bool `json:"everything"`
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<10))
	if err != nil || (len(strings.TrimSpace(string(raw))) > 0 && json.Unmarshal(raw, &in) != nil) {
		httpx.Error(w, r, http.StatusBadRequest, "Send {\"everything\": true or false}.")
		return
	}
	if s.comfy.SetupRunning() {
		httpx.Error(w, r, http.StatusConflict, "ComfyUI is being set up; cancel that first.")
		return
	}
	if s.comfy.PresetDownloadStatus().State == comfy.SetupRunning {
		httpx.Error(w, r, http.StatusConflict, "A preset's files are downloading; stop that first.")
		return
	}
	s.dropComfyRunner()
	if err := s.comfy.Remove(in.Everything); err != nil {
		log.Printf("[comfy] remove: %v", err)
		httpx.Error(w, r, http.StatusInternalServerError, "Not everything could be removed: "+err.Error())
		return
	}
	if in.Everything {
		log.Printf("[comfy] removed GobboNet's ComfyUI, its models and pictures")
	} else {
		log.Printf("[comfy] removed GobboNet's ComfyUI; its models and pictures are kept")
	}
	httpx.WriteJSON(w, r, http.StatusOK, s.comfySetupView(r, true))
}
