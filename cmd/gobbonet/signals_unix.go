//go:build !windows

package main

import (
	"os"
	"os/signal"
	"syscall"
)

// shutdownSignals are the signals that stop GobboNet cleanly: the managed
// llama-server, ComfyUI, Kokoro and the embedding server are stopped first,
// then GobboNet exits (1.8.5).
//
// Those children run in process groups of their own (supervisor's
// process_unix.go), so a signal aimed at GobboNet or at its terminal never
// reaches them. Every signal that ends GobboNet therefore has to come through
// here, or the children outlive it holding the graphics card and the port:
//
//   - SIGINT: Ctrl+C.
//   - SIGTERM: kill, pkill, systemd, a logout, the launcher's own cleanup.
//   - SIGHUP: the terminal it runs in was closed. Its default ended GobboNet
//     on the spot and left the children running.
//   - SIGQUIT: Ctrl+\ or kill -QUIT. Go's default printed every goroutine
//     and exited the same way.
//
// SIGHUP is left alone when GobboNet was started with it ignored (nohup, or a
// launcher that does the same), because catching it would undo that choice:
// signal.Notify takes an ignored SIGHUP back from SIG_IGN.
func shutdownSignals() []os.Signal {
	outliveOutput()
	sigs := []os.Signal{os.Interrupt, syscall.SIGTERM, syscall.SIGQUIT}
	if !signal.Ignored(syscall.SIGHUP) {
		sigs = append(sigs, syscall.SIGHUP)
	}
	return sigs
}

// outliveOutput keeps GobboNet alive when what reads its output is gone.
//
// A Go program that writes to a broken pipe on stdout or stderr is ended by
// SIGPIPE on the spot. gobbonet-launch, which the packages, the AppImage and
// the ZIP all start GobboNet with, pipes both through tee when it runs in a
// terminal, and Ctrl+C or closing that terminal ends tee in the same moment.
// The first line of the clean stop, "shutting down", was then the last thing
// GobboNet did, with the chat model still running. Asking for the signal is
// what makes such a write fail like any other; nobody has to read it. It is
// not ignored outright, because an ignored signal is handed on to llama-server
// and the rest, and a caught one is not.
func outliveOutput() {
	signal.Notify(make(chan os.Signal, 1), syscall.SIGPIPE)
}
