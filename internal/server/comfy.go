package server

// ComfyUI (1.8.4): pictures from the user's own ComfyUI. Step 1 is its
// settings, its workflow and TEST, all made here by internal/comfy:
//
//	GET    /comfy/status     switched on?, address, the workflow in use, and
//	                         whether this device may change them
//	GET    /comfy/settings   the same
//	POST   /comfy/settings   {enabled, url, checkpoint}: from this PC only
//	POST   /comfy/test       [{url, checkpoint}] ask ComfyUI who it is, which
//	                         models it has, and whether the workflow runs on it
//	GET    /comfy/workflow   the workflow in use, summarised
//	POST   /comfy/workflow   {name, text}: keep the user's own (API format);
//	                         from this PC only
//	DELETE /comfy/workflow   back to the built-in one: from this PC only
//	POST   /comfy/preset     {choice}: "builtin", "uploaded" or a preset's
//	                         key (1.8.5); with GobboNet's own ComfyUI a
//	                         preset's missing files start downloading. From
//	                         this PC only
//	DELETE /comfy/preset     stop that download: from this PC only
//	/comfy/setup, /comfy/run, /comfy/remove
//	                         GobboNet's own ComfyUI: comfysetup.go
//	/comfy/picture, /comfy/picture/image
//	                         a picture for the chat: comfypicture.go
//
// Anything else under /comfy is 404.
//
// WHO MAY DO WHAT, as for web search (search.go): reading the status and
// testing what is saved are for every signed-in device. Changing where this
// server connects, or trying an address nobody has saved, is this PC's
// alone (fromThisPC), and so is the workflow, which decides what ComfyUI is
// asked to run. Every route refuses a page on another site (sameOriginStrict).

import (
	"encoding/json"
	"io"
	"log"
	"net/http"
	"os"
	"strconv"
	"strings"

	"github.com/ElodineOfficial/GobboNet/internal/comfy"
	"github.com/ElodineOfficial/GobboNet/internal/config"
	"github.com/ElodineOfficial/GobboNet/internal/httpx"
	"github.com/ElodineOfficial/GobboNet/internal/supervisor"
)

const (
	// A workflow with many nodes and long prompts is a few hundred KB.
	maxComfyWorkflowBody = 4 << 20

	comfyNotOurPage = "Use ComfyUI from GobboNet's own page."
	comfyNotThisPC  = "ComfyUI's settings can only be changed on the PC GobboNet runs on."
)

func comfySettingsOf(cfg config.Config) comfy.Settings {
	return comfy.Settings{
		Enabled: cfg.ComfyUIEnabled, Mode: cfg.ComfyUIMode, URL: cfg.ComfyUIURL, Checkpoint: cfg.ComfyUICheckpoint,
		Torch: cfg.ComfyUITorch, IdleMinutes: cfg.ComfyUIIdleMinutes, PauseChat: cfg.ComfyUIPauseChat,
		PromptFrom: cfg.ComfyUIPromptFrom,
	}
}

func (s *Server) handleComfy(w http.ResponseWriter, r *http.Request, path string) {
	switch path {
	case "/comfy/status":
		s.comfyStatus(w, r)
	case "/comfy/settings":
		s.comfySettings(w, r)
	case "/comfy/test":
		s.comfyTest(w, r)
	case "/comfy/workflow":
		s.comfyWorkflow(w, r)
	case "/comfy/preset":
		s.comfyPreset(w, r)
	case "/comfy/setup":
		s.comfySetupRoute(w, r)
	case "/comfy/run":
		s.comfyRunRoute(w, r)
	case "/comfy/remove":
		s.comfyRemoveRoute(w, r)
	case "/comfy/picture":
		s.comfyPicture(w, r)
	case "/comfy/picture/image":
		s.comfyPictureImage(w, r)
	default:
		httpx.Error(w, r, http.StatusNotFound, "not found")
	}
}

type comfyStatusView struct {
	comfy.Status
	Editable    bool     `json:"editable"`
	EnvOverride []string `json:"env_override,omitempty"`
	// WorkflowPath is where an uploaded workflow is kept, shown only on
	// this PC.
	WorkflowPath string `json:"workflow_path,omitempty"`
	// Runner is GobboNet's own ComfyUI, when it is set up; Checkpoints the
	// models in its folder, for the model choice without starting it.
	Runner      *supervisor.ComfyStatus `json:"runner,omitempty"`
	Checkpoints []string                `json:"checkpoints,omitempty"`
	// Setup is a setup under way, so a panel opened during one shows it.
	Setup *comfy.SetupStatus `json:"setup,omitempty"`
	// ChatLocal: GobboNet runs the chat model itself, so pause_chat has a
	// chat model to pause.
	ChatLocal bool `json:"chat_local"`
	// Presets (1.8.5): the ready-made workflows, which one is chosen
	// ("builtin", a preset's key, or "uploaded"), the name of a kept
	// uploaded workflow, a preset download under way, and where "More
	// workflows" goes.
	Presets        []comfy.Preset        `json:"presets"`
	Choice         string                `json:"choice"`
	UploadedName   string                `json:"uploaded_name,omitempty"`
	PresetDownload *comfy.PresetDownload `json:"preset_download,omitempty"`
	MoreWorkflows  string                `json:"more_workflows_url"`
}

func (s *Server) comfyStatusView(r *http.Request) comfyStatusView {
	var env []string
	for _, key := range []string{"COMFYUI_ENABLED", "COMFYUI_MODE", "COMFYUI_URL", "COMFYUI_CHECKPOINT", "COMFYUI_TORCH"} {
		for _, prefix := range []string{"GOBBONET_", "GEMMA_"} {
			if key == "COMFYUI_ENABLED" && prefix == "GEMMA_" {
				continue // never read
			}
			if os.Getenv(prefix+key) != "" {
				env = append(env, prefix+key)
				break
			}
		}
	}
	v := comfyStatusView{Status: s.comfy.Status(), Editable: fromThisPC(r), EnvOverride: env, ChatLocal: s.sup != nil}
	if v.Editable {
		v.WorkflowPath = s.comfy.WorkflowPath()
	}
	// The classes are for TEST; the page has no use for them.
	v.Workflow.Classes = nil
	if v.Mode == comfy.ModeGobboNet {
		v.Runner = s.comfyRunnerStatus()
		if v.Installed {
			v.Checkpoints = s.comfy.Checkpoints()
		}
	}
	if st := s.comfy.SetupStatus(); st.State != comfy.SetupIdle {
		v.Setup = &st
	}
	v.Presets = s.comfy.PresetsView()
	v.MoreWorkflows = comfy.MoreWorkflowsURL
	if name, ok := s.comfy.HasUploaded(); ok {
		v.UploadedName = name
	}
	switch c := s.comfy.Choice(); {
	case c != "":
		v.Choice = c
	case v.UploadedName != "":
		v.Choice = comfy.ChoiceUploaded
	default:
		v.Choice = comfy.ChoiceBuiltin
	}
	if st := s.comfy.PresetDownloadStatus(); st.State != comfy.SetupIdle {
		v.PresetDownload = &st
	}
	return v
}

func (s *Server) comfyStatus(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "GET only")
		return
	}
	if !sameOriginStrict(r, false) {
		httpx.Error(w, r, http.StatusForbidden, comfyNotOurPage)
		return
	}
	httpx.WriteJSON(w, r, http.StatusOK, s.comfyStatusView(r))
}

// comfyChange is the check every change makes: our page, on this PC.
func (s *Server) comfyChange(w http.ResponseWriter, r *http.Request) bool {
	if !sameOriginStrict(r, true) {
		httpx.Error(w, r, http.StatusForbidden, "Change ComfyUI from GobboNet's own CONFIG panel.")
		return false
	}
	if !fromThisPC(r) {
		httpx.Error(w, r, http.StatusForbidden, comfyNotThisPC)
		return false
	}
	return true
}

// readComfySettings reads {enabled, mode, url, checkpoint, pause_chat,
// prompt_from}; a key left out keeps what is saved.
func readComfySettings(w http.ResponseWriter, r *http.Request, base comfy.Settings) (comfy.Settings, bool) {
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 4<<10))
	if err != nil {
		httpx.Error(w, r, http.StatusRequestEntityTooLarge, "too large")
		return base, false
	}
	var in struct {
		Enabled    *bool   `json:"enabled"`
		Mode       *string `json:"mode"`
		URL        *string `json:"url"`
		Checkpoint *string `json:"checkpoint"`
		PauseChat  *bool   `json:"pause_chat"`
		PromptFrom *string `json:"prompt_from"`
	}
	if len(strings.TrimSpace(string(raw))) > 0 && json.Unmarshal(raw, &in) != nil {
		httpx.Error(w, r, http.StatusBadRequest, "Send {\"enabled\", \"mode\", \"url\", \"checkpoint\", \"pause_chat\", \"prompt_from\"}.")
		return base, false
	}
	set := base
	if in.Enabled != nil {
		set.Enabled = *in.Enabled
	}
	if in.Mode != nil {
		set.Mode = *in.Mode
	}
	if in.URL != nil {
		set.URL = *in.URL
	}
	if in.Checkpoint != nil {
		set.Checkpoint = *in.Checkpoint
	}
	if in.PauseChat != nil {
		set.PauseChat = *in.PauseChat
	}
	if in.PromptFrom != nil {
		set.PromptFrom = *in.PromptFrom
	}
	set, err = comfy.Normalize(set)
	if err != nil {
		httpx.Error(w, r, http.StatusBadRequest, err.Error())
		return base, false
	}
	return set, true
}

// GET /comfy/settings, POST /comfy/settings {enabled, mode, url, checkpoint, pause_chat, prompt_from}
func (s *Server) comfySettings(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet, http.MethodHead:
		s.comfyStatus(w, r)
		return
	case http.MethodPost:
	default:
		httpx.Error(w, r, http.StatusMethodNotAllowed, "GET or POST only")
		return
	}
	if !s.comfyChange(w, r) {
		return
	}
	set, ok := readComfySettings(w, r, s.comfy.Settings())
	if !ok {
		return
	}
	if s.cfg.Path == "" {
		httpx.Error(w, r, http.StatusConflict, "This server was started without a config file, so there is nowhere to save ComfyUI's settings.")
		return
	}
	// Saved first and used second, as web search is, so this server never
	// connects somewhere the file would not send it after a restart.
	err := config.SetAll(s.cfg.Path, [][2]string{
		{"comfyui_enabled", strconv.FormatBool(set.Enabled)},
		{"comfyui_mode", set.Mode},
		{"comfyui_url", set.URL},
		{"comfyui_checkpoint", set.Checkpoint},
		{"comfyui_pause_chat", strconv.FormatBool(set.PauseChat)},
		{"comfyui_prompt_from", set.PromptFrom},
	})
	if err != nil {
		log.Printf("[comfy] could not save the ComfyUI settings to %s: %v", s.cfg.Path, err)
		httpx.Error(w, r, http.StatusInternalServerError, "config.toml could not be written, so ComfyUI's settings were not changed.")
		return
	}
	before := s.comfy.Settings()
	if _, err := s.comfy.Update(set); err != nil {
		httpx.Error(w, r, http.StatusBadRequest, err.Error())
		return
	}
	if before.Mode == comfy.ModeGobboNet && (set.Mode != comfy.ModeGobboNet || !set.Enabled) {
		// Switched to the user's own, or off: GobboNet's has no work.
		s.dropComfyRunner()
	}
	switch {
	case set.Enabled && set.Mode == comfy.ModeGobboNet:
		log.Printf("[comfy] ComfyUI pictures are on, from GobboNet's own ComfyUI")
	case set.Enabled:
		log.Printf("[comfy] ComfyUI pictures are on, from %s", set.URL)
	default:
		log.Printf("[comfy] ComfyUI pictures are off")
	}
	httpx.WriteJSON(w, r, http.StatusOK, s.comfyStatusView(r))
}

// POST /comfy/test [{url, checkpoint}]
//
// With nothing, it tests what is saved, which any signed-in device may do.
// With an address or model not yet saved, it is this PC's alone: it makes
// this server connect where nobody has saved.
func (s *Server) comfyTest(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "POST only")
		return
	}
	if !sameOriginStrict(r, true) {
		httpx.Error(w, r, http.StatusForbidden, comfyNotOurPage)
		return
	}
	saved := s.comfy.Settings()
	set, ok := readComfySettings(w, r, saved)
	if !ok {
		return
	}
	if (set.URL != saved.URL || set.Checkpoint != saved.Checkpoint || set.Mode != saved.Mode) && !fromThisPC(r) {
		httpx.Error(w, r, http.StatusForbidden, "Settings that are not saved can only be tried on the PC GobboNet runs on.")
		return
	}
	addr, err := s.comfyAddress(r.Context(), set)
	if err != nil {
		if r.Context().Err() != nil {
			return
		}
		log.Printf("[comfy] test: %v", err)
		httpx.WriteJSON(w, r, http.StatusOK, comfy.TestResult{URL: addr, Error: err.Error(), Problem: err.Error()})
		return
	}
	res := s.comfy.Test(r.Context(), addr, set.Checkpoint)
	if r.Context().Err() != nil {
		return // the page went away
	}
	if res.Error != "" {
		log.Printf("[comfy] test of %s: %s", addr, res.Error)
	}
	res.Workflow.Classes = nil
	httpx.WriteJSON(w, r, http.StatusOK, res)
}

// GET/POST/DELETE /comfy/workflow
func (s *Server) comfyWorkflow(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet, http.MethodHead:
		if !sameOriginStrict(r, false) {
			httpx.Error(w, r, http.StatusForbidden, comfyNotOurPage)
			return
		}
		httpx.WriteJSON(w, r, http.StatusOK, s.comfyStatusView(r).Workflow)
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
		if err := s.comfy.ResetWorkflow(); err != nil {
			log.Printf("[comfy] could not remove the uploaded workflow: %v", err)
			httpx.Error(w, r, http.StatusInternalServerError, "The uploaded workflow could not be removed: "+err.Error())
			return
		}
		log.Printf("[comfy] back to the built-in workflow")
		httpx.WriteJSON(w, r, http.StatusOK, s.comfyStatusView(r))
		return
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxComfyWorkflowBody))
	if err != nil {
		httpx.Error(w, r, http.StatusRequestEntityTooLarge, "That workflow is larger than 4 MB, which no ComfyUI workflow should be.")
		return
	}
	var in struct {
		Name string `json:"name"`
		Text string `json:"text"`
	}
	if json.Unmarshal(raw, &in) != nil || strings.TrimSpace(in.Text) == "" {
		httpx.Error(w, r, http.StatusBadRequest, "Send {\"name\", \"text\"}, the workflow file's name and what is in it.")
		return
	}
	sum, err := s.comfy.SaveWorkflow(in.Name, []byte(in.Text))
	if err != nil {
		out := map[string]any{"error": err.Error()}
		if sum.Nodes > 0 {
			// What was found, so the page can say what is missing.
			sum.Classes = nil
			out["workflow"] = sum
		}
		httpx.WriteJSON(w, r, http.StatusBadRequest, out)
		return
	}
	log.Printf("[comfy] using the uploaded workflow %q (%d nodes)", sum.Name, sum.Nodes)
	httpx.WriteJSON(w, r, http.StatusOK, s.comfyStatusView(r))
}

// applyComfyEdit puts ComfyUI settings saved in the config.toml editor in
// force at once, as the CONFIG panel's own SAVE does: they only say where
// this server connects, and nothing has to restart for that.
func (s *Server) applyComfyEdit(res config.EditResult) bool {
	changed := false
	for _, k := range res.Changed {
		if strings.HasPrefix(k, "comfyui_") {
			changed = true
		}
	}
	if !changed {
		return false
	}
	before := s.comfy.Settings()
	after, err := s.comfy.Update(comfySettingsOf(res.New))
	if err != nil {
		log.Printf("[comfy] the ComfyUI settings in config.toml apply at the next start: %v", err)
		return false
	}
	if before.Mode != after.Mode || before.IdleMinutes != after.IdleMinutes || !after.Enabled {
		// The runner carries the stand-down time, and has no work when
		// ComfyUI is the user's own or off.
		s.dropComfyRunner()
	}
	return true
}

// POST /comfy/preset {choice}, DELETE /comfy/preset
//
// Choosing is saved at once, as an upload is; CONFIG's SAVE sends it when
// the list was changed. A preset whose files GobboNet's own ComfyUI lacks
// starts downloading them; the panel polls the status for the progress.
func (s *Server) comfyPreset(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost && r.Method != http.MethodDelete {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "POST or DELETE only")
		return
	}
	if !s.comfyChange(w, r) {
		return
	}
	if r.Method == http.MethodDelete {
		if s.comfy.CancelPresetDownload() {
			log.Printf("[comfy] preset download stopped from the CONFIG panel")
		}
		httpx.WriteJSON(w, r, http.StatusOK, s.comfyStatusView(r))
		return
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<10))
	var in struct {
		Choice string `json:"choice"`
	}
	if err != nil || json.Unmarshal(raw, &in) != nil || strings.TrimSpace(in.Choice) == "" {
		httpx.Error(w, r, http.StatusBadRequest, "Send {\"choice\"}: \"builtin\", \"uploaded\" or a preset's key.")
		return
	}
	choice := strings.TrimSpace(in.Choice)
	if err := s.comfy.Choose(choice); err != nil {
		httpx.Error(w, r, http.StatusBadRequest, err.Error())
		return
	}
	out := struct {
		comfyStatusView
		Downloading bool   `json:"downloading"`
		Note        string `json:"note,omitempty"`
	}{}
	if p, ok := comfy.PresetByKey(choice); ok {
		log.Printf("[comfy] using the %s preset", p.Display)
		set := s.comfy.Settings()
		if _, installed := s.comfy.Installed(); set.Mode == comfy.ModeGobboNet && installed {
			started, err := s.comfy.StartPresetDownload(p.Key, comfyFreeBytes(s.cfg.DataDir))
			switch {
			case err != nil:
				out.Note = err.Error()
			case started:
				out.Downloading = true
			}
		}
	} else {
		log.Printf("[comfy] using the %s workflow", choice)
	}
	out.comfyStatusView = s.comfyStatusView(r)
	httpx.WriteJSON(w, r, http.StatusOK, out)
}
