//go:build !windows

package main

import (
	"fmt"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"syscall"
	"testing"
)

func TestShutdownSignals(t *testing.T) {
	has := func(sigs []os.Signal, s os.Signal) bool {
		for _, x := range sigs {
			if x == s {
				return true
			}
		}
		return false
	}
	sigs := shutdownSignals()
	for _, s := range []os.Signal{os.Interrupt, syscall.SIGTERM, syscall.SIGQUIT, syscall.SIGHUP} {
		if !has(sigs, s) {
			t.Errorf("%v does not stop GobboNet cleanly", s)
		}
	}
	// Started under nohup: SIGHUP stays ignored.
	signal.Ignore(syscall.SIGHUP)
	defer signal.Reset(syscall.SIGHUP)
	if has(shutdownSignals(), syscall.SIGHUP) {
		t.Error("an ignored SIGHUP would be caught, undoing nohup")
	}
}

// Ctrl+C in a terminal ends gobbonet-launch's tee with everything else, so the
// clean stop's first line goes to a pipe nobody reads. Go ends a program for
// that, before it has stopped the chat model. This runs itself with such a
// stdout and stderr and has to get past the write.
func TestStoppingSurvivesOutputNobodyReads(t *testing.T) {
	if done := os.Getenv("GOBBONET_TEST_BROKEN_PIPE"); done != "" {
		shutdownSignals()
		fmt.Println(" [..] shutting down")
		fmt.Fprintln(os.Stderr, "and a log line")
		if err := os.WriteFile(done, []byte("stopped cleanly"), 0o600); err != nil {
			os.Exit(1)
		}
		os.Exit(0)
	}
	r, w, err := os.Pipe()
	if err != nil {
		t.Fatal(err)
	}
	r.Close()
	defer w.Close()
	done := filepath.Join(t.TempDir(), "done")
	cmd := exec.Command(os.Args[0], "-test.run=^TestStoppingSurvivesOutputNobodyReads$")
	cmd.Env = append(os.Environ(), "GOBBONET_TEST_BROKEN_PIPE="+done)
	cmd.Stdout, cmd.Stderr = w, w
	if err := cmd.Run(); err != nil {
		t.Errorf("ended by its own output: %v", err)
	}
	if _, err := os.Stat(done); err != nil {
		t.Error("it never got to stopping the chat model")
	}
}
