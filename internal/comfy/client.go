package comfy

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"sort"
	"strings"
	"sync"
	"syscall"
	"time"
)

const (
	// One answer from ComfyUI is read up to this size. /object_info for one
	// node is a few KB; for CheckpointLoaderSimple it lists every checkpoint.
	maxAnswer = 8 << 20
	// TEST gives up after this long, whatever ComfyUI is doing.
	testTimeout = 20 * time.Second
	// At most this many node types are looked up in one TEST.
	maxClassChecks = 200
)

type client struct {
	http *http.Client
}

func newClient() *client {
	return &client{http: &http.Client{
		// No overall Timeout: every call carries a context deadline. A
		// picture can take minutes; that waiting is done in step 2 by
		// polling, never by one long request.
		Transport: &http.Transport{
			Proxy:                 http.ProxyFromEnvironment,
			DialContext:           (&net.Dialer{Timeout: 5 * time.Second, KeepAlive: 30 * time.Second}).DialContext,
			TLSHandshakeTimeout:   5 * time.Second,
			ResponseHeaderTimeout: 15 * time.Second,
			MaxIdleConns:          4,
			IdleConnTimeout:       60 * time.Second,
		},
		CheckRedirect: checkRedirect,
	}}
}

// checkRedirect follows a redirect only on the same host, and never from
// https down to http: ComfyUI has no reason to send this server elsewhere.
func checkRedirect(req *http.Request, via []*http.Request) error {
	if len(via) >= 3 {
		return errors.New("too many redirects")
	}
	first := via[0].URL
	if !strings.EqualFold(req.URL.Host, first.Host) {
		return errors.New("refused a redirect to another address")
	}
	if first.Scheme == "https" && req.URL.Scheme != "https" {
		return errors.New("refused a redirect from https to http")
	}
	return nil
}

// UnreachableError is ComfyUI not answering, said so that the user knows
// what to do about it.
type UnreachableError struct {
	URL string
	Err error
}

func (e *UnreachableError) Error() string {
	var ne net.Error
	switch {
	case errors.Is(e.Err, syscall.ECONNREFUSED):
		return "Nothing is answering at " + e.URL + ". Is ComfyUI running? Start it, then try again. " +
			"If it runs on another PC, start it there with --listen and use that PC's address."
	case errors.Is(e.Err, context.DeadlineExceeded), errors.As(e.Err, &ne) && ne.Timeout():
		return "ComfyUI at " + e.URL + " did not answer in time."
	}
	var dns *net.DNSError
	if errors.As(e.Err, &dns) {
		return "The address " + e.URL + " could not be found. Check its spelling."
	}
	return "Could not reach ComfyUI at " + e.URL + ": " + rootCause(e.Err)
}

func (e *UnreachableError) Unwrap() error { return e.Err }

func rootCause(err error) string {
	for {
		next := errors.Unwrap(err)
		if next == nil {
			return err.Error()
		}
		err = next
	}
}

// getJSON asks ComfyUI for one thing and reads its JSON answer.
func (c *client) getJSON(ctx context.Context, base, path string, into any) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, base+path, nil)
	if err != nil {
		return err
	}
	req.Header.Set("Accept", "application/json")
	resp, err := c.http.Do(req)
	if err != nil {
		return &UnreachableError{URL: base, Err: err}
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		io.Copy(io.Discard, io.LimitReader(resp.Body, 64<<10))
		return fmt.Errorf("%s answered %s with error %d. Is this ComfyUI's address? ComfyUI's is usually %s.",
			base, path, resp.StatusCode, DefaultURL)
	}
	body, err := io.ReadAll(io.LimitReader(resp.Body, maxAnswer+1))
	if err != nil {
		return &UnreachableError{URL: base, Err: err}
	}
	if len(body) > maxAnswer {
		return fmt.Errorf("ComfyUI's answer to %s was too large", path)
	}
	if err := json.Unmarshal(body, into); err != nil {
		return fmt.Errorf("%s answered, but not the way ComfyUI does. Check the address and port; ComfyUI's is usually %s.", base, DefaultURL)
	}
	return nil
}

// Device is one of ComfyUI's graphics cards (or its CPU).
type Device struct {
	Name      string `json:"name"`
	Type      string `json:"type,omitempty"`
	VRAMTotal int64  `json:"vram_total"`
	VRAMFree  int64  `json:"vram_free"`
}

// SystemStats is the part of ComfyUI's /system_stats that TEST shows.
type SystemStats struct {
	Version string   `json:"version,omitempty"`
	Devices []Device `json:"devices"`
}

func (c *client) systemStats(ctx context.Context, base string) (SystemStats, error) {
	var raw struct {
		System struct {
			ComfyUIVersion string `json:"comfyui_version"`
		} `json:"system"`
		Devices []struct {
			Name      string `json:"name"`
			Type      string `json:"type"`
			VRAMTotal int64  `json:"vram_total"`
			VRAMFree  int64  `json:"vram_free"`
		} `json:"devices"`
	}
	if err := c.getJSON(ctx, base, "/system_stats", &raw); err != nil {
		return SystemStats{}, err
	}
	// Every ComfyUI since 2023 answers with "system" and "devices"; a
	// server that answers JSON without them is something else.
	if raw.Devices == nil {
		return SystemStats{}, fmt.Errorf("%s answered, but not the way ComfyUI does. Check the address and port; ComfyUI's is usually %s.", base, DefaultURL)
	}
	st := SystemStats{Version: raw.System.ComfyUIVersion, Devices: []Device{}}
	for _, d := range raw.Devices {
		st.Devices = append(st.Devices, Device{Name: d.Name, Type: d.Type, VRAMTotal: d.VRAMTotal, VRAMFree: d.VRAMFree})
	}
	return st, nil
}

// objectInfo asks for one node type. ComfyUI answers {} for a type it does
// not have.
func (c *client) objectInfo(ctx context.Context, base, class string) (map[string]json.RawMessage, error) {
	var out map[string]json.RawMessage
	err := c.getJSON(ctx, base, "/object_info/"+url.PathEscape(class), &out)
	return out, err
}

// checkpoints lists the checkpoints ComfyUI can load, from the choices of
// CheckpointLoaderSimple's ckpt_name: [["a", "b"], {...}] up to 2024,
// ["COMBO", {"options": ["a", "b"]}] since.
func (c *client) checkpoints(ctx context.Context, base string) ([]string, error) {
	list, err := c.choices(ctx, base, "CheckpointLoaderSimple", "ckpt_name")
	if err != nil && !errors.Is(err, errNoChoices) {
		return nil, err
	}
	if err != nil {
		return nil, errors.New("ComfyUI did not say which checkpoints it has")
	}
	return list, nil
}

var errNoChoices = errors.New("no such node")

// choices lists what one input of a node type may be: the files a loader
// can load.
func (c *client) choices(ctx context.Context, base, class, input string) ([]string, error) {
	info, err := c.objectInfo(ctx, base, class)
	if err != nil {
		return nil, err
	}
	var node struct {
		Input struct {
			Required map[string][]json.RawMessage `json:"required"`
		} `json:"input"`
	}
	if raw, ok := info[class]; !ok || json.Unmarshal(raw, &node) != nil {
		return nil, errNoChoices
	}
	spec := node.Input.Required[input]
	if len(spec) == 0 {
		return []string{}, nil
	}
	var names []string
	if json.Unmarshal(spec[0], &names) == nil {
		return names, nil
	}
	if len(spec) > 1 {
		var opts struct {
			Options []string `json:"options"`
		}
		if json.Unmarshal(spec[1], &opts) == nil && opts.Options != nil {
			return opts.Options, nil
		}
	}
	return []string{}, nil
}

// missingClasses returns the node types ComfyUI does not have.
func (c *client) missingClasses(ctx context.Context, base string, classes []string) ([]string, error) {
	if len(classes) > maxClassChecks {
		classes = classes[:maxClassChecks]
	}
	var (
		mu       sync.Mutex
		missing  []string
		firstErr error
		wg       sync.WaitGroup
		gate     = make(chan struct{}, 6)
	)
	for _, class := range classes {
		wg.Add(1)
		go func(class string) {
			defer wg.Done()
			gate <- struct{}{}
			defer func() { <-gate }()
			info, err := c.objectInfo(ctx, base, class)
			mu.Lock()
			defer mu.Unlock()
			if err != nil {
				if firstErr == nil {
					firstErr = err
				}
				return
			}
			if _, ok := info[class]; !ok {
				missing = append(missing, class)
			}
		}(class)
	}
	wg.Wait()
	sort.Strings(missing)
	return missing, firstErr
}

// TestResult is what TEST found.
type TestResult struct {
	OK      bool     `json:"ok"`
	URL     string   `json:"url"`
	Version string   `json:"version,omitempty"`
	Devices []Device `json:"devices"`
	// Checkpoints are those ComfyUI can load, for the built-in workflow's
	// choice of model.
	Checkpoints []string `json:"checkpoints"`
	// MissingFiles are a preset's model files ComfyUI cannot load, as
	// folder/name.
	MissingFiles []string `json:"missing_files,omitempty"`
	Workflow     Summary  `json:"workflow"`
	// MissingNodes are node types the workflow uses that ComfyUI lacks:
	// custom nodes not installed there.
	MissingNodes []string `json:"missing_nodes,omitempty"`
	// Ready: pictures can be made with what is saved, as far as TEST can
	// tell without making one. Problem says why not.
	Ready   bool   `json:"ready"`
	Problem string `json:"problem,omitempty"`
	Error   string `json:"error,omitempty"`
	Millis  int64  `json:"ms"`
}

// Test asks the ComfyUI at base who it is and whether the workflow in use
// can run on it, with checkpoint as the built-in workflow's model.
func (s *Service) Test(ctx context.Context, base, checkpoint string) TestResult {
	start := time.Now()
	ctx, cancel := context.WithTimeout(ctx, testTimeout)
	defer cancel()
	res := TestResult{URL: base, Devices: []Device{}, Checkpoints: []string{}}
	defer func() { res.Millis = time.Since(start).Milliseconds() }()

	wf := s.Workflow()
	if wf.Source == SourceBuiltin {
		wf = builtinSummary(checkpoint)
	}
	res.Workflow = wf

	stats, err := s.client.systemStats(ctx, base)
	if err != nil {
		res.Error = err.Error()
		return res
	}
	res.OK = true
	res.Version, res.Devices = stats.Version, stats.Devices

	ckpts, err := s.client.checkpoints(ctx, base)
	if err != nil {
		res.Problem = err.Error()
		return res
	}
	res.Checkpoints = ckpts

	switch {
	case wf.Problem != "":
		res.Problem = wf.Problem
	case wf.Source == SourceBuiltin:
		switch {
		case len(ckpts) == 0:
			res.Problem = "ComfyUI has no checkpoints. Put a model (a .safetensors file) in ComfyUI's models/checkpoints folder, " +
				"restart ComfyUI, and press TEST again. Or upload a workflow of your own."
		case checkpoint == "":
			// Sized for the model that will be used, as step 2 will.
			res.Workflow = builtinSummary(ckpts[0])
			res.Workflow.Warnings = append(res.Workflow.Warnings, "No model is chosen, so the first ComfyUI lists is used: "+ckpts[0]+".")
			res.Ready = true
		case !contains(ckpts, checkpoint):
			res.Problem = "ComfyUI does not have the chosen model, " + checkpoint + ". Choose one it has."
		default:
			res.Ready = true
		}
	default:
		missing, err := s.client.missingClasses(ctx, base, wf.Classes)
		res.MissingNodes = missing
		switch {
		case err != nil && len(missing) == 0:
			res.Problem = "Could not check the workflow's nodes: " + err.Error()
		case len(missing) > 0:
			res.Problem = "ComfyUI lacks nodes this workflow uses: " + strings.Join(missing, ", ") +
				". Install them in ComfyUI (ComfyUI-Manager's Install Missing Custom Nodes finds them), restart it, and press TEST again."
		case wf.Source == SourcePreset:
			if missing := s.presetFilesMissing(ctx, base, wf.Preset); len(missing) > 0 {
				res.MissingFiles = missing
				res.Problem = "ComfyUI does not have every file the " + wf.Name + " preset needs: " + strings.Join(missing, ", ") + ". " +
					presetFilesHint(s.Settings().Mode)
			} else {
				res.Ready = true
			}
		case wf.checkpointFromLoader && wf.Checkpoint != "" && !contains(ckpts, wf.Checkpoint):
			res.Problem = "The workflow loads the checkpoint " + wf.Checkpoint + ", which ComfyUI does not have. " +
				"Choose one ComfyUI has in the workflow, export it again and upload it."
		default:
			res.Ready = true
		}
	}
	return res
}

func contains(list []string, s string) bool {
	for _, x := range list {
		if x == s {
			return true
		}
	}
	return false
}

// The loader, and its input, that lists each models folder.
var folderLoaders = map[string][2]string{
	"checkpoints":      {"CheckpointLoaderSimple", "ckpt_name"},
	"loras":            {"LoraLoaderModelOnly", "lora_name"},
	"diffusion_models": {"UNETLoader", "unet_name"},
	"text_encoders":    {"CLIPLoader", "clip_name"},
	"vae":              {"VAELoader", "vae_name"},
}

// presetFilesMissing asks ComfyUI's loaders whether it can load each of the
// preset's files, and returns those it cannot.
func (s *Service) presetFilesMissing(ctx context.Context, base, key string) []string {
	p, ok := PresetByKey(key)
	if !ok {
		return nil
	}
	lists := map[string][]string{}
	var missing []string
	for _, f := range p.Files {
		ld, ok := folderLoaders[f.Folder]
		if !ok {
			continue
		}
		list, seen := lists[f.Folder]
		if !seen {
			var err error
			list, err = s.client.choices(ctx, base, ld[0], ld[1])
			if err != nil {
				list = nil
			}
			lists[f.Folder] = list
		}
		if !contains(list, f.Name) {
			missing = append(missing, f.Folder+"/"+f.Name)
		}
	}
	return missing
}

func presetFilesHint(mode string) string {
	if mode == ModeGobboNet {
		return "Choose the preset again in CONFIG > Advanced > ComfyUI and press SAVE to download them."
	}
	return "Put them in those folders under your ComfyUI's models folder (CONFIG lists where each comes from), then press TEST again."
}
