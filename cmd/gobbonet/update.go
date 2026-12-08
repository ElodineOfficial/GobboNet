package main

// The update button's command-line half (1.8.0):
//
//   - `gobbonet update check` asks the release list what the page would.
//     With --as it answers for another version, and with --download it also
//     downloads and checks what UPDATE NOW would install, without installing
//     it (1.8.2): how a maintainer sees a new release work before anyone
//     presses the button.
//   - The restart into an installed update, and clearing what the update
//     left behind on the next start.
//
// Up to 1.8.1 there were also keygen, manifest, sign and verify, for the
// signed update file releases needed. 1.8.2 needs none (internal/update).

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/update"
	"github.com/ElodineOfficial/GobboNet/internal/version"
)

// errRestart is cmdServe's way out when RESTART NOW was pressed: returned
// rather than acted on there, so that every deferred clean-up -- the engine,
// the history lock, the console -- has run before the new program starts.
// main acts on it.
type errRestart struct {
	path string
	args []string
}

func (e errRestart) Error() string { return "restarting into " + e.path }

// exitRestarted is this process's exit code when it has started the updated
// program in its place (Windows). launch.bat looks for it.
const exitRestarted = 3

// restartArgs is how the new program is started: as this one was, without
// what only made sense the first time. A browser tab is already open on the
// page, which reloads itself, so --open goes, and `launch` gets --no-browser;
// --setup would run first-time setup again.
func restartArgs(argv []string) []string {
	var out []string
	launch := false
	for i, a := range argv {
		switch strings.TrimLeft(a, "-") {
		case "open", "open=true", "setup", "setup=true":
			if strings.HasPrefix(a, "-") {
				continue
			}
		}
		if i == 0 && a == "launch" {
			launch = true
		}
		out = append(out, a)
	}
	if launch {
		has := false
		for _, a := range out {
			if strings.TrimLeft(a, "-") == "no-browser" {
				has = true
			}
		}
		if !has {
			out = append(out, "--no-browser")
		}
	}
	return out
}

// restartEnv is this environment without the marker launch.bat sets to say
// it printed the banner: the new program should say what it is.
func restartEnv() []string {
	var out []string
	for _, kv := range os.Environ() {
		if strings.HasPrefix(kv, "GOBBONET_BANNER_SHOWN=") {
			continue
		}
		out = append(out, kv)
	}
	return out
}

// finishUpdate removes what an earlier update left beside the program, once
// this one is serving: the program it replaced, which was kept until the new
// one had started. On Windows that program may still be exiting for a moment,
// so whatever cannot be removed yet is tried again for a minute.
func finishUpdate(w io.Writer, place update.Place) {
	if !place.CanInstall() {
		return
	}
	removed, left := update.CleanupOld(place.Path)
	for _, r := range removed {
		if strings.Contains(filepath.Base(r), ".old") {
			fmt.Fprintf(w, " [OK] update finished (version %s); the program it replaced has been removed\n", version.String())
			break
		}
	}
	if len(left) == 0 {
		return
	}
	go func() {
		for i := 0; i < 30 && len(left) > 0; i++ {
			time.Sleep(2 * time.Second)
			_, left = update.CleanupOld(place.Path)
		}
	}()
}

// --- gobbonet version --json ----------------------------------------------

// printVersionJSON is what the updater runs a new program with before it is
// put in place: proof that it starts, and which build it is.
func printVersionJSON(w io.Writer) {
	out, _ := json.Marshal(update.Stamp{
		Build:   version.String(),
		Version: version.Release(),
		Serial:  version.SerialNumber(),
		GOOS:    runtime.GOOS,
		GOARCH:  runtime.GOARCH,
	})
	fmt.Fprintln(w, string(out))
}

// --- gobbonet update ... ---------------------------------------------------

func cmdUpdate(argv []string) error {
	if len(argv) == 0 {
		return errors.New("usage: gobbonet update check [--as VERSION] [--download] (see docs/UPDATES.md)")
	}
	switch argv[0] {
	case "check":
		return cmdUpdateCheck(argv[1:])
	case "keygen", "manifest", "sign", "verify":
		return fmt.Errorf("gobbonet update %s is gone: since 1.8.2 a release needs no signing, only its files uploaded to GitHub (docs/UPDATES.md)", argv[0])
	}
	return fmt.Errorf("unknown update command %q: use check", argv[0])
}

func cmdUpdateCheck(argv []string) error {
	fs := flag.NewFlagSet("gobbonet update check", flag.ContinueOnError)
	configPath := stringFlag(fs, "config", "path to config.toml")
	as := fs.String("as", "", "answer as if this were another version, such as 1.8.1 (nothing is installed)")
	download := fs.Bool("download", false, "also download and check what UPDATE NOW would install, without installing it")
	if err := fs.Parse(argv); err != nil {
		return err
	}
	cfg, err := loadConfig(*configPath)
	if err != nil {
		return err
	}
	cur := update.Current()
	if *as != "" {
		if _, ok := update.ParseBase(*as); !ok {
			return fmt.Errorf("--as %q is not a release number like 1.8.1", *as)
		}
		v := strings.TrimPrefix(strings.TrimPrefix(*as, "v"), "V")
		cur = update.Build{Version: v, Build: v + "-go-as"}
	}
	place := update.Locate()
	fmt.Printf("this build:   %s (serial %d)\n", cur.Build, cur.Serial)
	if *as != "" {
		fmt.Printf("              (answering as %s; this program is %s)\n", cur.Version, update.Current().Build)
	}
	fmt.Printf("this install: %s, %s\n", place.Kind, place.Target)
	if place.Reason != "" {
		fmt.Printf("              %s\n", place.Reason)
	}
	if !cur.Updatable() {
		fmt.Println("an unstamped build (dev) is never updated; try --as 1.8.1")
		return nil
	}
	checker := &update.Checker{ReleasesURL: cfg.UpdateReleasesURL}
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Minute)
	defer cancel()
	res, err := checker.Check(ctx, cur, place.Target)
	if err != nil {
		return err
	}
	for _, n := range res.Notes {
		fmt.Printf("note:         %s\n", n)
	}
	o := res.Offer
	if o == nil {
		fmt.Println("up to date")
		return nil
	}
	fmt.Printf("update:       GobboNet %s, release %s (%s)\n", o.Version, o.Tag, o.PageURL)
	if o.TargetKey == "" {
		fmt.Printf("              nothing in it for %s\n", place.Target)
		return nil
	}
	fmt.Printf("              %s, %d bytes, SHA-256 %s (as GitHub lists it)\n", o.Asset.Name, o.Asset.Size, o.Asset.SHA256())
	if !*download {
		return nil
	}
	work, err := os.MkdirTemp("", "gobbonet-update-check-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(work)
	client, err := update.NewClient(cfg.UpdateReleasesURL)
	if err != nil {
		return err
	}
	in := &update.Installer{Client: client, WorkDir: work}
	stamp, err := in.Try(ctx, cur, o)
	if err != nil {
		return fmt.Errorf("UPDATE NOW would not install it: %v", err)
	}
	fmt.Printf("downloaded:   matches GitHub's SHA-256; the program in it starts here and is %s (serial %d)\n", stamp.Build, stamp.Serial)
	fmt.Println("              UPDATE NOW would install it. Nothing was installed.")
	return nil
}
