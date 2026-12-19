//go:build !windows

package supervisor

// Pausing the chat model for a picture (comfyui_pause_chat, 1.8.4 step 4).

import (
	"strings"
	"testing"
)

func TestPauseForPictureUnloadsAndSaysWhy(t *testing.T) {
	s, _ := recoverySupervisor(t)
	if err := s.Boot("model.gguf"); err != nil {
		t.Fatal(err)
	}
	downs := 0
	s.OnStandDown = func() { downs++ }
	paused, err := s.PauseForPicture()
	if err != nil || !paused {
		t.Fatalf("paused=%v err=%v", paused, err)
	}
	st := s.Status()
	if st.Phase != PhaseStoodDown || !strings.Contains(st.Message, "picture") {
		t.Errorf("status after the pause: %+v", st)
	}
	if downs != 1 {
		t.Errorf("OnStandDown ran %d times; its companions stand down with it", downs)
	}
	// Already down counts as paused, without standing down twice.
	if paused, err := s.PauseForPicture(); err != nil || !paused || downs != 1 {
		t.Errorf("second pause: paused=%v err=%v downs=%d", paused, err, downs)
	}
}

func TestPauseForPictureLeavesABusyModelAlone(t *testing.T) {
	s, _ := recoverySupervisor(t)
	if err := s.Boot("model.gguf"); err != nil {
		t.Fatal(err)
	}
	done := s.BeginRequest()
	if paused, err := s.PauseForPicture(); paused || err != nil {
		t.Errorf("paused a model answering a message: %v %v", paused, err)
	}
	done()
	// A load, swap or wake holds the transition lock: the picture does not
	// wait for it.
	s.opMu.Lock()
	paused, err := s.PauseForPicture()
	s.opMu.Unlock()
	if paused || err != nil {
		t.Errorf("paused during a transition: %v %v", paused, err)
	}
	if s.Status().Phase != PhaseReady {
		t.Errorf("phase %s, want it left ready", s.Status().Phase)
	}
}

// The wake runs BeforeWake first, whose status line reaches the page, and
// the model loads after it.
func TestBeforeWakeRunsBeforeTheReload(t *testing.T) {
	s, _ := recoverySupervisor(t)
	if err := s.Boot("model.gguf"); err != nil {
		t.Fatal(err)
	}
	var seen []string
	s.BeforeWake = func(status func(string)) {
		status("Waiting for ComfyUI to finish the picture")
		st := s.Status()
		seen = append(seen, st.Phase+":"+st.Message)
	}
	s.OnWake = func() { seen = append(seen, "wake:"+s.Status().Phase) }
	if paused, err := s.PauseForPicture(); !paused || err != nil {
		t.Fatal(paused, err)
	}
	if err := s.EnsureAwake(); err != nil {
		t.Fatal(err)
	}
	want := PhaseStarting + ":Waiting for ComfyUI to finish the picture,wake:" + PhaseReady
	if got := strings.Join(seen, ","); got != want {
		t.Errorf("got %q, want %q", got, want)
	}
	// A wake with nothing stood down does not run it.
	seen = nil
	if err := s.EnsureAwake(); err != nil || len(seen) != 0 {
		t.Errorf("an awake model ran BeforeWake: %v %v", seen, err)
	}
}
