//go:build windows

package main

import (
	"os"
	"syscall"
)

// shutdownSignals are the signals that stop GobboNet cleanly (1.8.5; see
// signals_unix.go). On Windows Go delivers Ctrl+C, Ctrl+Break and the console
// window closing as os.Interrupt or SIGTERM; the job object stops the
// children whatever happens.
func shutdownSignals() []os.Signal {
	return []os.Signal{os.Interrupt, syscall.SIGTERM}
}
