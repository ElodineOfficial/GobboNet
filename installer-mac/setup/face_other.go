//go:build !darwin

package main

import (
	"fmt"
	"os"
	"strings"

	"github.com/ElodineOfficial/GobboNet/installer-mac/link"
)

// Off a Mac there is no window: this prints the page's address, to try the
// pages and the installing on the machine that builds them.
func face() {
	w, err := link.Start()
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	for l := range w.Lines {
		fmt.Println(l)
		if strings.HasPrefix(l, "FAIL") {
			os.Exit(1)
		}
	}
}
