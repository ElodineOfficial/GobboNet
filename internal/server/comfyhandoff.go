package server

// Handing the graphics card to ComfyUI (1.8.4, step 4).
//
// With comfyui_pause_chat on, a picture first unloads the chat model that
// GobboNet runs (supervisor.PauseForPicture), so ComfyUI has all of the
// graphics card's memory. Nothing reloads the chat model when the picture
// is done: the next message does, as after an idle stand-down. If that
// message comes while a picture is still being made, the reload waits for
// the picture (comfyBeforeWake), then asks ComfyUI to unload its own models
// (POST /free) so the chat model gets the memory back.
//
// The pause never waits on the chat model: one answering a message, loading
// or swapping keeps running, and the picture is made beside it as it would
// be with the setting off.

import (
	"context"
	"log"
	"sync"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/comfy"
	"github.com/ElodineOfficial/GobboNet/internal/supervisor"
)

// The longest a message waits for a picture before the chat model loads
// anyway: a picture this slow is most likely on the CPU, where the two do
// not fight over the graphics card.
var handoffWaitLimit = 10 * time.Minute

// How often the wait looks again; a var so the tests can shorten it.
var handoffPoll = 250 * time.Millisecond

// How long ComfyUI gets to answer POST /free.
var handoffFreeTimeout = 15 * time.Second

type comfyHandoff struct {
	mu sync.Mutex
	// active counts pictures being made while the chat model is paused.
	active int
	// free: a picture had the graphics card since the chat model last
	// loaded, so ComfyUI is asked to give its memory back first.
	free bool
}

// comfyMakeRoom is the picture's MakeRoom: nil when the setting is off or
// the chat model is not GobboNet's to pause.
func (s *Server) comfyMakeRoom(set comfy.Settings) func() (bool, func()) {
	if !set.PauseChat || s.sup == nil {
		return nil
	}
	return func() (bool, func()) {
		paused, err := s.sup.PauseForPicture()
		if err != nil {
			log.Printf("[comfy] could not pause the chat model for a picture: %v", err)
			return false, nil
		}
		if !paused {
			log.Printf("[comfy] the chat model is busy, so it keeps running while the picture is made")
			return false, nil
		}
		log.Printf("[comfy] chat model paused while ComfyUI makes a picture")
		s.handoff.mu.Lock()
		s.handoff.active++
		s.handoff.free = true
		s.handoff.mu.Unlock()
		var once sync.Once
		return true, func() {
			once.Do(func() {
				s.handoff.mu.Lock()
				s.handoff.active--
				s.handoff.mu.Unlock()
			})
		}
	}
}

func (s *Server) handoffState() (active int, free bool) {
	s.handoff.mu.Lock()
	defer s.handoff.mu.Unlock()
	return s.handoff.active, s.handoff.free
}

// comfyBeforeWake runs before the chat model loads again after standing
// down (supervisor.BeforeWake): it waits for pictures that paused it, then
// has ComfyUI unload its models.
func (s *Server) comfyBeforeWake(status func(string)) {
	active, free := s.handoffState()
	if active > 0 {
		log.Printf("[comfy] a message is waiting for %d picture(s) to finish before the chat model loads", active)
		status("Waiting for ComfyUI to finish the picture, then reloading the model")
		deadline := time.Now().Add(handoffWaitLimit)
		for active > 0 && time.Now().Before(deadline) {
			time.Sleep(handoffPoll)
			active, free = s.handoffState()
		}
		if active > 0 {
			log.Printf("[comfy] the picture is still being made after %s; loading the chat model anyway", handoffWaitLimit)
		}
	}
	if !free {
		return
	}
	s.handoff.mu.Lock()
	s.handoff.free = false
	s.handoff.mu.Unlock()
	if base := s.comfyRunningAddress(); base != "" {
		status("Asking ComfyUI to give the graphics card back, then reloading the model")
		ctx, cancel := context.WithTimeout(context.Background(), handoffFreeTimeout)
		err := s.comfy.FreeMemory(ctx, base)
		cancel()
		if err != nil {
			log.Printf("[comfy] ComfyUI did not unload its models (%v); the chat model loads anyway", err)
		} else {
			log.Printf("[comfy] ComfyUI unloaded its models for the chat model")
		}
	}
}

// comfyRunningAddress is where ComfyUI answers now, without starting it:
// GobboNet's own only while it runs, the user's own at its address.
func (s *Server) comfyRunningAddress() string {
	set := s.comfy.Settings()
	if !set.Enabled {
		return ""
	}
	if set.Mode == comfy.ModeOwn {
		return set.URL
	}
	s.comfyRunMu.Lock()
	r := s.comfyRun
	s.comfyRunMu.Unlock()
	if r == nil || r.Status().State != supervisor.ComfyRunning {
		return ""
	}
	return r.URL()
}
