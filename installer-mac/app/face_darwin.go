package main

import (
	"fmt"
	"os"
	"os/exec"
	"os/signal"
	"strings"
	"sync/atomic"
	"syscall"
	"time"

	"github.com/ElodineOfficial/GobboNet/installer-mac/cocoa"
	"github.com/ElodineOfficial/GobboNet/installer-mac/link"
	"github.com/ElodineOfficial/GobboNet/installer-mac/page"
)

const atLogin = "Open at Login"

func face(args []string) {
	w, err := link.Start(args...)
	if err != nil {
		alert("GobboNet could not start: " + err.Error())
		os.Exit(1)
	}
	var over, quitting, busy atomic.Bool
	ended := make(chan os.Signal, 1)
	signal.Notify(ended, syscall.SIGTERM, syscall.SIGINT)
	err = cocoa.Run(cocoa.App{
		Name:       "GobboNet",
		StaysAwake: "GobboNet is serving your chat",
		Menu: []cocoa.Item{
			{Title: "Open Chat", Key: "o", Do: func() { w.Say("open") }},
			{Title: "Restart GobboNet", Do: func() { w.Say("restart") }},
			{Title: atLogin, Do: func() { w.Say("login") }},
			{},
			{Title: "Show Log in Finder", Do: func() { w.Say("logs") }},
			{Title: "Uninstall GobboNet…", Do: func() { w.Say("uninstall") }},
		},
		Ready: func() {
			go func() { <-ended; cocoa.Main(cocoa.Quit) }()
			go func() {
				for l := range w.Lines {
					switch word, rest, _ := strings.Cut(l, " "); word {
					case "LOGIN":
						cocoa.Main(func() { cocoa.Check(atLogin, rest == "on") })
					case "PAGE":
						cocoa.Main(func() { cocoa.OpenPage("GobboNet Uninstall", rest, page.Width, page.Height) })
						time.AfterFunc(4*time.Second, func() { cocoa.Main(cocoa.ShowWindow) }) // even if SHOW never comes
					case "SHOW":
						cocoa.Main(cocoa.ShowWindow)
					case "HIDE":
						cocoa.Main(cocoa.CloseWindow)
					case "BUSY":
						busy.Store(true)
					case "IDLE":
						busy.Store(false)
					case "FAIL":
						alert(rest + "\n\nThe details are in launch.log, in .local/share/gobbonet in your home folder.")
					}
				}
				// The worker is gone, so GobboNet has stopped.
				over.Store(true)
				if quitting.Load() {
					cocoa.Main(cocoa.ReallyQuit)
				} else {
					cocoa.Main(cocoa.Quit)
				}
			}()
		},
		Reopen: func() { w.Say("open") },
		Quit: func() (bool, bool) {
			if over.Load() {
				return true, false
			}
			if busy.Load() {
				return false, false // it is being removed
			}
			quitting.Store(true)
			w.Say("quit")
			return false, true // when the chat model and the rest have stopped
		},
	})
	fmt.Fprintln(os.Stderr, "no application:", err)
	w.Leave()
	for range w.Lines {
	}
}

func alert(text string) {
	text = strings.NewReplacer(`\`, `\\`, `"`, `\"`, "\n", `\n`).Replace(text)
	_ = exec.Command("/usr/bin/osascript", "-e", `display alert "GobboNet" message "`+text+`" as critical`).Run()
}
