package main

import (
	_ "embed"
	"fmt"
	"io/fs"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"time"

	"github.com/ElodineOfficial/GobboNet/installer-mac/page"
)

//go:embed uninstall.html
var uninstallHTML []byte

// uninstall opens the Windows uninstaller's pages in this application's window.
// `gobbonet uninstall` removes the chats, the settings and, if asked, the
// models; what is left for this is GobboNet.app itself.
func (w *worker) uninstall() {
	w.mu.Lock()
	url := w.uninstaller
	w.mu.Unlock()
	if url == "" {
		var err error
		url, err = page.Serve(uninstallHTML, page.API{
			"state": w.uninstallState, "ready": func(map[string]any) (any, error) { w.say("SHOW"); return page.OK, nil },
			"remove": w.uninstallRun, "progress": w.removal.Progress,
			"finish": w.uninstallDone, "cancel": w.uninstallDone,
		})
		if err != nil {
			w.logf("uninstall page: %v", err)
			return
		}
		w.mu.Lock()
		w.uninstaller = url
		w.mu.Unlock()
	}
	w.say("PAGE " + url)
}

// bundle is GobboNet.app, or "" when this does not run from one.
func (w *worker) bundle() string {
	b := filepath.Clean(filepath.Join(w.home, "..", "..", ".."))
	if filepath.Ext(b) != ".app" {
		return ""
	}
	return b
}

func (w *worker) uninstallState(map[string]any) (any, error) {
	app := w.bundle()
	if app == "" {
		return nil, fmt.Errorf("This GobboNet is not in an app, so there is nothing here to uninstall.")
	}
	version, _, _ := strings.Cut(strings.TrimSpace(w.out("version")), "-go-")
	data := w.get("data_dir")
	models := w.get("model_dir")
	if models == "" {
		models = filepath.Join(data, "models")
	}
	own := models == filepath.Join(data, "models")
	pictures := strings.TrimSpace(w.out("uninstall", "--list-picture-models"))
	return map[string]any{
		"version": version, "app": app, "url": strings.TrimSuffix(w.address(), "/"),
		"models_dir": models, "models": weigh(models, !own), "own": own,
		"pictures_dir": pictures, "pictures": weigh(pictures, false),
	}, nil
}

func (w *worker) out(args ...string) string {
	b, _ := w.cli(args...).Output()
	return string(b)
}

// weigh is the size of what deleting a models folder would delete: all of
// GobboNet's own, and only the models directly in one somebody chose.
func weigh(dir string, chosen bool) (n int64) {
	if dir == "" {
		return 0
	}
	_ = filepath.WalkDir(dir, func(p string, d fs.DirEntry, err error) error {
		switch {
		case err != nil:
			return nil
		case d.IsDir():
			if chosen && p != dir {
				return fs.SkipDir
			}
			return nil
		}
		name := strings.ToLower(d.Name())
		if chosen && !strings.HasSuffix(name, ".gguf") && !strings.HasSuffix(name, ".gguf.part") {
			return nil
		}
		if i, err := d.Info(); err == nil {
			n += i.Size()
		}
		return nil
	})
	return n
}

func (w *worker) uninstallRun(in map[string]any) (any, error) {
	models, _ := in["models"].(bool)
	w.say("BUSY")
	w.removal.Start(func() error { return w.remove(models) }, func() { w.say("IDLE") })
	return page.OK, nil
}

func (w *worker) remove(models bool) error {
	app, job := w.bundle(), &w.removal
	if app == "" {
		return fmt.Errorf("there is no GobboNet.app to remove")
	}
	job.Log("Stopping GobboNet...")
	w.stop()
	job.Step(0.2)

	job.Log("Removing GobboNet's conversations and settings, and ComfyUI and Kokoro if they were set up. This can take a minute...")
	keep := "--keep-models"
	if models {
		keep = "--remove-models"
	}
	c := w.cli("uninstall", "--yes", keep)
	r, wr, err := os.Pipe()
	if err != nil {
		return err
	}
	c.Stdout, c.Stderr = wr, wr
	err = c.Start()
	wr.Close()
	if err != nil {
		r.Close()
		return err
	}
	t, over := &tail{}, false
	t.follow(r, w.log, func(l string) {
		// From there on it is for a terminal; the last page says it.
		if over = over || strings.Contains(l, "One copy remains"); !over && strings.TrimSpace(l) != "" {
			job.Log(strings.TrimRight(l, " "))
		}
	})
	r.Close()
	if err := c.Wait(); err != nil {
		return fmt.Errorf("Your chats and settings could not be removed, so GobboNet was left in place. %s", t.why())
	}
	job.Step(0.8)

	job.Log("Removing " + app)
	if err := removeApp(app); err != nil {
		w.logf("removing %s: %v", app, err)
		if runtime.GOOS == "darwin" {
			_ = exec.Command("/usr/bin/open", "-R", app).Run()
		}
		return fmt.Errorf("Your chats and settings are gone, but macOS did not let GobboNet remove itself. Drag GobboNet to the Trash to finish.")
	}
	job.Step(1)
	job.Log("Completed")
	return nil
}

// removeApp moves the app aside first. Where macOS will not have it removed
// that fails at once, and leaves a whole app rather than half of one.
func removeApp(app string) error {
	aside := filepath.Join(filepath.Dir(app), fmt.Sprintf(".gobbonet-removing-%d", os.Getpid()))
	if err := os.Rename(app, aside); err != nil {
		return err
	}
	return os.RemoveAll(aside)
}

// uninstallDone closes the window, and GobboNet with it once it has been
// stopped.
func (w *worker) uninstallDone(map[string]any) (any, error) {
	time.AfterFunc(200*time.Millisecond, func() { // after the answer
		if w.removal.State() == "" {
			w.say("HIDE")
		} else {
			w.gone <- struct{}{}
		}
	})
	return page.OK, nil
}
