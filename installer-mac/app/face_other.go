//go:build !darwin

package main

import (
	"bufio"
	"fmt"
	"os"

	"github.com/ElodineOfficial/GobboNet/installer-mac/link"
)

// Off a Mac: the worker's lines on the terminal, and yours to it, to try it on
// the machine that builds it.
func face(args []string) {
	w, err := link.Start(args...)
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	go func() {
		for s := bufio.NewScanner(os.Stdin); s.Scan(); {
			w.Say(s.Text())
		}
	}()
	for l := range w.Lines {
		fmt.Println(l)
	}
}
