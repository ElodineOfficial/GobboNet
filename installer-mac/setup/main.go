// GobboNet's Mac installer: the Windows installer's pages, in a Mac window.
//
// It is one program in two halves (package link). The face opens a window on
// the page; the worker serves that page on this Mac only and does the
// installing. If the window cannot be opened, the page opens in the browser.
//
//	--worker                     the worker
//	--tour                       turn the pages and install nothing
//	--install [folder] [port]    no window: install and say so (for tests and
//	                             people who like terminals). A password is read
//	                             from GOBBONET_SETUP_PASSWORD if it is set.
package main

import (
	"fmt"
	"os"
	"os/exec"
	"runtime"
	"strconv"
	"time"

	"github.com/ElodineOfficial/GobboNet/installer-mac/link"
)

func main() {
	args := os.Args[1:]
	switch {
	case len(args) > 0 && args[0] == link.WorkerArg:
		worker()
	case len(args) > 0 && args[0] == "--install":
		if err := installNow(args[1:]); err != nil {
			fmt.Fprintln(os.Stderr, "ERROR:", err)
			os.Exit(1)
		}
	default:
		face()
	}
}

func installNow(args []string) error {
	in := install{folder: "/Applications", port: 0, password: os.Getenv("GOBBONET_SETUP_PASSWORD"),
		log: func(l string) { fmt.Println(l) }, step: func(float64) {}}
	if len(args) > 0 {
		in.folder = args[0]
	}
	if len(args) > 1 {
		p, err := strconv.Atoi(args[1])
		if err != nil {
			return fmt.Errorf("%q is not a port", args[1])
		}
		if err := checkPort(p, 0); err != nil {
			return err
		}
		in.port = p
	}
	dir := payloadDir()
	p, err := readPayload(dir)
	if err != nil {
		return err
	}
	return in.do(dir, p)
}

func openInBrowser(url string) {
	if runtime.GOOS == "darwin" {
		_ = exec.Command("/usr/bin/open", url).Run()
		return
	}
	fmt.Fprintln(os.Stderr, "open", url)
}

func worker() {
	f := link.Connect()
	s, err := newServer(f.Say)
	if err != nil {
		f.Say("FAIL " + err.Error())
		os.Exit(1)
	}
	url, err := s.serve()
	if err != nil {
		f.Say("FAIL " + err.Error())
		os.Exit(1)
	}
	f.Say("URL " + url)
	lines := f.Lines
	var tooLong <-chan time.Time
	for {
		select {
		case <-s.done:
			return
		case <-tooLong:
			return
		case l, open := <-lines:
			switch {
			case open && l == "bye":
				return
			case !open:
				// The face is gone without a goodbye: it could not show its
				// window. The page still works; show it in the browser.
				lines = nil
				openInBrowser(url)
				tooLong = time.After(time.Hour)
			}
		}
	}
}
