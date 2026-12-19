package server

// Pausing the chat model for a picture (comfyui_pause_chat, 1.8.4 step 4).
// The supervisor's side is internal/supervisor/pause_test.go.

import (
	"encoding/json"
	"strings"
	"testing"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/config"
	"github.com/ElodineOfficial/GobboNet/internal/supervisor"
)

func TestComfyPauseChatIsSavedAndShown(t *testing.T) {
	s, cfg := comfyServer(t, nil)
	w := comfyReq(s, "GET", "/comfy/status", "", nil)
	var st struct {
		PauseChat bool  `json:"pause_chat"`
		ChatLocal *bool `json:"chat_local"`
	}
	json.Unmarshal(w.Body.Bytes(), &st)
	if st.PauseChat || st.ChatLocal == nil || *st.ChatLocal {
		t.Errorf("off by default, and a remote chat model has nothing to pause: %s", w.Body)
	}
	if w := comfyReq(s, "POST", "/comfy/settings", `{"pause_chat":true}`, nil); w.Code != 200 || !strings.Contains(w.Body.String(), `"pause_chat":true`) {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
	saved, err := config.Load(cfg.Path)
	if err != nil || !saved.ComfyUIPauseChat {
		t.Errorf("config.toml: %v %v", saved.ComfyUIPauseChat, err)
	}
	// Left out, it keeps what is saved.
	if w := comfyReq(s, "POST", "/comfy/settings", `{"enabled":false}`, nil); !strings.Contains(w.Body.String(), `"pause_chat":true`) {
		t.Errorf("a save without it: %s", w.Body)
	}
	// Remote mode: no chat model of GobboNet's to pause, so no MakeRoom.
	if s.comfyMakeRoom(s.comfy.Settings()) != nil {
		t.Error("a picture would try to pause a chat model GobboNet does not run")
	}
}

func TestComfyMakeRoomOnlyWhenSwitchedOn(t *testing.T) {
	s, _ := comfyServer(t, nil)
	set := s.comfy.Settings()
	s.sup = &supervisor.Supervisor{} // stands in for a local chat model
	set.PauseChat = false
	if s.comfyMakeRoom(set) != nil {
		t.Error("switched off, yet a picture would pause the chat model")
	}
	set.PauseChat = true
	if s.comfyMakeRoom(set) == nil {
		t.Error("switched on, yet nothing pauses the chat model")
	}
	s.sup = nil
}

// The reload waits for a picture that paused the chat model, then has
// ComfyUI unload its models, once.
func TestComfyBeforeWakeWaitsThenFrees(t *testing.T) {
	poll := handoffPoll
	handoffPoll = time.Millisecond
	t.Cleanup(func() { handoffPoll = poll })
	f := newFakeComfyUI(t)
	s, _ := comfyServer(t, f)
	if w := comfyReq(s, "POST", "/comfy/settings", `{"enabled":true,"pause_chat":true}`, nil); w.Code != 200 {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
	s.handoff.mu.Lock()
	s.handoff.active, s.handoff.free = 1, true
	s.handoff.mu.Unlock()
	go func() {
		time.Sleep(30 * time.Millisecond)
		s.handoff.mu.Lock()
		s.handoff.active--
		s.handoff.mu.Unlock()
	}()
	var said []string
	began := time.Now()
	s.comfyBeforeWake(func(d string) { said = append(said, d) })
	if time.Since(began) < 25*time.Millisecond {
		t.Error("the reload did not wait for the picture")
	}
	if len(said) == 0 || !strings.Contains(said[0], "picture") {
		t.Errorf("the page was told %v", said)
	}
	frees := func() int {
		f.mu.Lock()
		defer f.mu.Unlock()
		n := 0
		for _, p := range f.paths {
			if p == "/free" {
				n++
			}
		}
		return n
	}
	if frees() != 1 {
		t.Errorf("ComfyUI was asked to free its memory %d times", frees())
	}
	// Nothing paused since: no wait, no /free.
	s.comfyBeforeWake(func(string) { t.Error("waited with nothing to wait for") })
	if frees() != 1 {
		t.Error("asked ComfyUI again with no picture since")
	}
}
