package main

import (
	"fmt"
	"os"
	"os/exec"
	"strings"
	"sync/atomic"
	"time"

	"github.com/ElodineOfficial/GobboNet/installer-mac/cocoa"
	"github.com/ElodineOfficial/GobboNet/installer-mac/link"
	"github.com/ElodineOfficial/GobboNet/installer-mac/page"
)

func face() {
	w, err := link.Start()
	if err != nil {
		alert("The installer could not start: " + err.Error())
		os.Exit(1)
	}
	var busy, leaving atomic.Bool
	err = cocoa.Run(cocoa.App{
		Name:           "GobboNet Setup",
		QuitWithWindow: true,
		Ready: func() {
			go func() {
				for l := range w.Lines {
					word, rest, _ := strings.Cut(l, " ")
					switch word {
					case "URL":
						if len(os.Args) > 1 && os.Args[1] == "--tour" {
							rest += "#tour"
						}
						cocoa.Main(func() { cocoa.OpenPage("GobboNet Setup", rest, page.Width, page.Height) })
						time.AfterFunc(4*time.Second, func() { cocoa.Main(cocoa.ShowWindow) }) // even if READY never comes
					case "READY":
						cocoa.Main(cocoa.ShowWindow)
					case "BUSY":
						busy.Store(true)
					case "IDLE":
						busy.Store(false)
					case "FAIL":
						alert(rest)
					case "QUIT":
						leaving.Store(true)
						cocoa.Main(cocoa.Quit)
					}
				}
				if !leaving.Load() {
					cocoa.Main(cocoa.Quit)
				}
			}()
		},
		Reopen: cocoa.ShowWindow,
		Quit: func() (bool, bool) {
			if busy.Load() {
				return false, false // files are being put in place
			}
			w.Say("bye")
			return true, false
		},
	})
	// Only when the window could not be made at all. Leaving without "bye" is
	// what tells the worker to use the browser.
	fmt.Fprintln(os.Stderr, "no window:", err)
	w.Leave()
	for range w.Lines {
	}
}

func alert(text string) {
	text = strings.NewReplacer(`\`, `\\`, `"`, `\"`).Replace(text)
	_ = exec.Command("/usr/bin/osascript", "-e", `display alert "GobboNet Setup" message "`+text+`" as critical`).Run()
}
