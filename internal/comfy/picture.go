package comfy

// Pictures (1.8.4, step 2): one picture made by ComfyUI for the chat.
//
// The page asks for a picture with a prompt; this fills the prompt and a new
// seed into the workflow in use (the uploaded one, or the built-in one with
// the chosen model), hands it to ComfyUI's queue, waits for ComfyUI to
// finish by asking its history once a second, and fetches the picture. The
// page then takes the picture and keeps it in the chat, so a finished
// picture is held here only until the page has it, and for half an hour at
// most: the chat is where pictures are kept, and ComfyUI keeps its own copy
// in its output folder.
//
// ComfyUI is reached only from here, never from the page: the page talks to
// GobboNet alone, so a phone works as well as the PC, and ComfyUI needs no
// CORS setting.

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"image"
	_ "image/gif"
	_ "image/jpeg"
	_ "image/png"
	"io"
	"log"
	"net/http"
	"net/url"
	"sort"
	"strings"
	"sync"
	"time"
)

// Picture states, as GET /comfy/picture reports them.
const (
	PictureStarting  = "starting"  // reaching ComfyUI, starting GobboNet's own first
	PictureQueued    = "queued"    // in ComfyUI's queue behind other pictures
	PictureMaking    = "making"    // ComfyUI is making it
	PictureDone      = "done"      // ready for the page to take
	PictureFailed    = "error"     // Error says why
	PictureCancelled = "cancelled" // the page stopped it
)

const (
	maxPromptChars   = 4000
	maxNegativeChars = 2000
	// At most this many pictures are being made at once; ComfyUI makes them
	// one after another anyway.
	maxActivePictures = 3
	// Finished pictures waiting for the page.
	maxKeptPictures = 12
	// A picture is several MB at most; a 4K PNG is about 25.
	maxPictureBytes = 64 << 20
)

// Timings, variables so that tests can shorten them.
var (
	picturePoll    = time.Second
	pictureTimeout = 30 * time.Minute // a big model on a CPU is slow
	pictureKeep    = 30 * time.Minute
)

// PictureRequest is what the page asks for.
type PictureRequest struct {
	Prompt   string `json:"prompt"`
	Negative string `json:"negative,omitempty"`
}

// PictureJob is one picture, as the page is told about it.
type PictureJob struct {
	ID    string `json:"id"`
	State string `json:"state"`
	// Detail is what is happening, for a person.
	Detail string `json:"detail,omitempty"`
	// Ahead is how many pictures ComfyUI will make before this one.
	Ahead      int       `json:"ahead,omitempty"`
	Prompt     string    `json:"prompt"`
	Negative   string    `json:"negative,omitempty"`
	Seed       int64     `json:"seed,omitempty"`
	Checkpoint string    `json:"checkpoint,omitempty"`
	Workflow   string    `json:"workflow,omitempty"`
	Mime       string    `json:"mime,omitempty"`
	Bytes      int       `json:"bytes,omitempty"`
	Width      int       `json:"width,omitempty"`
	Height     int       `json:"height,omitempty"`
	File       string    `json:"file,omitempty"` // ComfyUI's own name for it
	Error      string    `json:"error,omitempty"`
	Started    time.Time `json:"started"`
	Seconds    float64   `json:"seconds"`
	// ChatPaused: the chat model was unloaded for this picture
	// (comfyui_pause_chat), and the next message loads it again.
	ChatPaused bool `json:"chat_paused,omitempty"`
}

// PictureHost is what the server lends a picture: where ComfyUI is, and a
// hold that keeps GobboNet's own ComfyUI from standing down meanwhile.
type PictureHost struct {
	Address func(ctx context.Context) (string, error)
	Hold    func() (release func())
	// Starts: Address may have to start ComfyUI, which the page is told.
	Starts bool
	// MakeRoom, when set, runs before ComfyUI is asked for anything: it
	// pauses the chat model so the picture has the graphics card
	// (comfyui_pause_chat). paused says it did, and release runs when the
	// picture is over, however it ends.
	MakeRoom func() (paused bool, release func())
}

type pictureJob struct {
	mu       sync.Mutex
	view     PictureJob
	data     []byte
	cancel   context.CancelFunc
	finished time.Time
}

func (j *pictureJob) snapshot() PictureJob {
	j.mu.Lock()
	defer j.mu.Unlock()
	v := j.view
	end := j.finished
	if end.IsZero() {
		end = time.Now()
	}
	v.Seconds = float64(end.Sub(v.Started).Milliseconds()) / 1000
	return v
}

func (j *pictureJob) set(state, detail string, ahead int) {
	j.mu.Lock()
	j.view.State, j.view.Detail, j.view.Ahead = state, detail, ahead
	j.mu.Unlock()
}

func (j *pictureJob) end(state, msg string) {
	j.mu.Lock()
	defer j.mu.Unlock()
	if j.finished.IsZero() {
		j.view.State, j.view.Detail, j.view.Ahead = state, "", 0
		if state == PictureFailed {
			j.view.Error = msg
		}
		j.finished = time.Now()
	}
}

func (j *pictureJob) isFinished() bool {
	j.mu.Lock()
	defer j.mu.Unlock()
	return !j.finished.IsZero()
}

type pictures struct {
	mu   sync.Mutex
	jobs map[string]*pictureJob
}

func newID() string {
	var b [8]byte
	_, _ = rand.Read(b[:])
	return hex.EncodeToString(b[:])
}

// newSeed is a seed ComfyUI and JSON both carry exactly.
func newSeed() int64 {
	var b [8]byte
	_, _ = rand.Read(b[:])
	return int64(binary.BigEndian.Uint64(b[:]) >> 14) // below 2^50
}

// prune forgets finished pictures that waited too long, and the oldest
// finished ones past maxKeptPictures. Caller holds p.mu.
func (p *pictures) prune() {
	type kept struct {
		id  string
		fin time.Time
	}
	var done []kept
	for id, j := range p.jobs {
		j.mu.Lock()
		fin := j.finished
		j.mu.Unlock()
		if fin.IsZero() {
			continue
		}
		if time.Since(fin) > pictureKeep {
			delete(p.jobs, id)
			continue
		}
		done = append(done, kept{id, fin})
	}
	if len(done) <= maxKeptPictures {
		return
	}
	sort.Slice(done, func(a, b int) bool { return done[a].fin.Before(done[b].fin) })
	for _, k := range done[:len(done)-maxKeptPictures] {
		delete(p.jobs, k.id)
	}
}

func (s *Service) pics() *pictures {
	s.picOnce.Do(func() { s.pictures = &pictures{jobs: map[string]*pictureJob{}} })
	return s.pictures
}

// ErrTooManyPictures is a fourth picture asked for while three are made.
var ErrTooManyPictures = fmt.Errorf("%d pictures are already being made. Wait for one to finish.", maxActivePictures)

// StartPicture starts making one picture and returns at once.
func (s *Service) StartPicture(req PictureRequest, host PictureHost) (PictureJob, error) {
	req.Prompt = strings.TrimSpace(req.Prompt)
	req.Negative = strings.TrimSpace(req.Negative)
	switch {
	case req.Prompt == "":
		return PictureJob{}, errors.New("Say what the picture should show.")
	case len([]rune(req.Prompt)) > maxPromptChars:
		return PictureJob{}, fmt.Errorf("The picture's description is too long: %d characters at most.", maxPromptChars)
	case len([]rune(req.Negative)) > maxNegativeChars:
		return PictureJob{}, fmt.Errorf("What the picture should not show is too long: %d characters at most.", maxNegativeChars)
	}
	if st := s.Status(); !st.Usable {
		return PictureJob{}, errors.New(st.Detail)
	}
	p := s.pics()
	p.mu.Lock()
	p.prune()
	active := 0
	for _, j := range p.jobs {
		if !j.isFinished() {
			active++
		}
	}
	if active >= maxActivePictures {
		p.mu.Unlock()
		return PictureJob{}, ErrTooManyPictures
	}
	ctx, cancel := context.WithTimeout(context.Background(), pictureTimeout)
	detail := "Asking ComfyUI…"
	if host.Starts {
		detail = "Starting ComfyUI…"
	}
	j := &pictureJob{cancel: cancel, view: PictureJob{
		ID: newID(), State: PictureStarting, Detail: detail,
		Prompt: req.Prompt, Negative: req.Negative, Started: time.Now(),
	}}
	p.jobs[j.view.ID] = j
	p.mu.Unlock()
	go s.runPicture(ctx, j, req, host)
	return j.snapshot(), nil
}

// Picture reports one picture.
func (s *Service) Picture(id string) (PictureJob, bool) {
	p := s.pics()
	p.mu.Lock()
	p.prune()
	j := p.jobs[id]
	p.mu.Unlock()
	if j == nil {
		return PictureJob{}, false
	}
	return j.snapshot(), true
}

// PictureData is a finished picture's bytes and type.
func (s *Service) PictureData(id string) ([]byte, string, bool) {
	p := s.pics()
	p.mu.Lock()
	j := p.jobs[id]
	p.mu.Unlock()
	if j == nil {
		return nil, "", false
	}
	j.mu.Lock()
	defer j.mu.Unlock()
	if j.view.State != PictureDone || j.data == nil {
		return nil, "", false
	}
	return j.data, j.view.Mime, true
}

// CancelPicture stops a picture being made, or forgets a finished one
// once the page has it. It reports whether there was such a picture.
func (s *Service) CancelPicture(id string) bool {
	p := s.pics()
	p.mu.Lock()
	j := p.jobs[id]
	if j != nil && j.isFinished() {
		delete(p.jobs, id)
	}
	p.mu.Unlock()
	if j == nil {
		return false
	}
	j.cancel()
	return true
}

// StopPictures stops every picture being made, when GobboNet closes.
func (s *Service) StopPictures() {
	p := s.pics()
	p.mu.Lock()
	jobs := make([]*pictureJob, 0, len(p.jobs))
	for _, j := range p.jobs {
		jobs = append(jobs, j)
	}
	p.mu.Unlock()
	for _, j := range jobs {
		j.cancel()
	}
}

func (s *Service) runPicture(ctx context.Context, j *pictureJob, req PictureRequest, host PictureHost) {
	defer j.cancel()
	fail := func(err error) {
		if ctx.Err() == context.Canceled {
			j.end(PictureCancelled, "")
			return
		}
		if errors.Is(ctx.Err(), context.DeadlineExceeded) {
			err = fmt.Errorf("The picture was not ready after %d minutes, so GobboNet stopped waiting.", int(pictureTimeout/time.Minute))
		}
		log.Printf("[comfy] picture %s: %v", j.view.ID, err)
		j.end(PictureFailed, err.Error())
	}
	if host.Hold != nil {
		release := host.Hold()
		defer release()
	}
	if host.MakeRoom != nil {
		// After the hold: the chat model standing down takes GobboNet's
		// own ComfyUI with it unless a picture holds it up.
		j.mu.Lock()
		before := j.view.Detail
		j.mu.Unlock()
		j.set(PictureStarting, "Pausing the chat model so ComfyUI has the graphics card…", 0)
		paused, release := host.MakeRoom()
		if release != nil {
			defer release()
		}
		j.mu.Lock()
		j.view.ChatPaused = paused
		if j.view.State == PictureStarting {
			j.view.Detail = before
		}
		j.mu.Unlock()
	}
	base, err := host.Address(ctx)
	if err != nil {
		fail(err)
		return
	}
	j.set(PictureQueued, "Handing the picture to ComfyUI…", 0)
	wf, sum, err := s.preparePicture(ctx, base, req)
	if err != nil {
		fail(err)
		return
	}
	seed := newSeed()
	if sum.Seed == nil {
		seed = 0
	}
	if err := wf.fill(sum, req, seed); err != nil {
		fail(err)
		return
	}
	j.mu.Lock()
	j.view.Seed, j.view.Checkpoint, j.view.Workflow = seed, sum.Checkpoint, sum.Name
	j.view.Width, j.view.Height = sum.Width, sum.Height
	j.mu.Unlock()

	clientID := "gobbonet-" + j.view.ID
	promptID, err := s.client.queuePrompt(ctx, base, wf, clientID)
	if err != nil {
		fail(err)
		return
	}
	// From here a stop takes the picture out of ComfyUI's queue too.
	defer func() {
		if ctx.Err() != nil {
			c, cancel := context.WithTimeout(context.Background(), 5*time.Second)
			s.client.dropPrompt(c, base, promptID)
			cancel()
		}
	}()

	for {
		entry, found, err := s.client.history(ctx, base, promptID)
		if err != nil && ctx.Err() == nil {
			fail(err)
			return
		}
		if found {
			if msg := entry.failure(); msg != "" {
				fail(errors.New(msg))
				return
			}
			if entry.done() {
				img, ok := entry.picture(sum.Output)
				if !ok {
					fail(errors.New("ComfyUI finished, but the workflow made no picture. Check that its Save Image node is connected."))
					return
				}
				j.set(PictureMaking, "Fetching the picture…", 0)
				data, mime, err := s.client.view(ctx, base, img)
				if err != nil {
					fail(err)
					return
				}
				j.mu.Lock()
				j.data, j.view.Mime, j.view.Bytes, j.view.File = data, mime, len(data), img.Filename
				if cfg, _, err := image.DecodeConfig(bytes.NewReader(data)); err == nil {
					j.view.Width, j.view.Height = cfg.Width, cfg.Height
				}
				j.mu.Unlock()
				j.end(PictureDone, "")
				return
			}
		}
		if !found {
			running, ahead, err := s.client.queuePlace(ctx, base, promptID)
			switch {
			case err != nil:
				// Asked again next time round.
			case running:
				j.set(PictureMaking, "ComfyUI is making the picture…", 0)
			case ahead > 0:
				j.set(PictureQueued, fmt.Sprintf("Waiting for ComfyUI: %d picture%s before this one.", ahead, plural(ahead)), ahead)
			default:
				j.set(PictureMaking, "ComfyUI is making the picture…", 0)
			}
		}
		select {
		case <-ctx.Done():
			fail(ctx.Err())
			return
		case <-time.After(picturePoll):
		}
	}
}

func plural(n int) string {
	if n == 1 {
		return ""
	}
	return "s"
}

// preparePicture is the workflow to run: the uploaded one, or the built-in
// one with the chosen model, or the first ComfyUI has.
func (s *Service) preparePicture(ctx context.Context, base string, req PictureRequest) (Workflow, Summary, error) {
	wf, err := s.LoadWorkflow()
	if err != nil {
		return nil, Summary{}, fmt.Errorf("The workflow could not be read: %v", err)
	}
	if wf != nil {
		sum := wf.summarize()
		in := s.Workflow()
		sum.Source, sum.Name, sum.Preset = in.Source, in.Name, in.Preset
		if in.Source == SourcePreset && in.Problem != "" {
			// Its files are not all here yet.
			return nil, sum, errors.New(in.Problem)
		}
		if sum.Problem != "" {
			return nil, sum, errors.New(sum.Problem)
		}
		return wf, sum, nil
	}
	ckpt := s.Settings().Checkpoint
	if ckpt == "" {
		c, cancel := context.WithTimeout(ctx, testTimeout)
		list, err := s.client.checkpoints(c, base)
		cancel()
		if err != nil {
			return nil, Summary{}, err
		}
		if len(list) == 0 {
			return nil, Summary{}, errors.New("ComfyUI has no model to make pictures with. Put a model (a .safetensors file) in ComfyUI's models/checkpoints folder, or press SET UP AGAIN in CONFIG > Advanced > ComfyUI with a starter model chosen.")
		}
		ckpt = list[0]
	}
	wf = Builtin(ckpt)
	return wf, builtinSummary(ckpt), nil
}

// fill puts the prompt, the negative and the seed into the workflow. Where
// the prompt's text box holds the marker (Prompt), only the marker is
// replaced, so words around it in the workflow stay.
func (wf Workflow) fill(sum Summary, req PictureRequest, seed int64) error {
	if sum.Prompt == nil {
		return errors.New("GobboNet could not find where the prompt goes. " + markHint)
	}
	in := wf.inputs(sum.Prompt.Node)
	if in == nil {
		return errors.New("The workflow's prompt node is missing.")
	}
	old, _ := in[sum.Prompt.Input].(string)
	in[sum.Prompt.Input] = withPrompt(old, req.Prompt)
	if req.Negative != "" && sum.Negative != nil {
		if nin := wf.inputs(sum.Negative.Node); nin != nil {
			nin[sum.Negative.Input] = req.Negative
		}
	}
	if sum.Seed != nil {
		if sin := wf.inputs(sum.Seed.Node); sin != nil {
			sin[sum.Seed.Input] = float64(seed)
		}
	}
	return nil
}

func withPrompt(old, prompt string) string {
	low := strings.ToLower(old)
	if i := strings.Index(low, "(prompt)"); i >= 0 {
		return old[:i] + prompt + old[i+len("(prompt)"):]
	}
	return prompt
}

// --- ComfyUI's queue, history and pictures -----------------------------

// postJSON sends body to ComfyUI and reads its answer into into.
func (c *client) postJSON(ctx context.Context, base, path string, body any, into any) (int, error) {
	raw, err := json.Marshal(body)
	if err != nil {
		return 0, err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, base+path, bytes.NewReader(raw))
	if err != nil {
		return 0, err
	}
	req.Header.Set("Content-Type", "application/json")
	resp, err := c.http.Do(req)
	if err != nil {
		return 0, &UnreachableError{URL: base, Err: err}
	}
	defer resp.Body.Close()
	ans, err := io.ReadAll(io.LimitReader(resp.Body, maxAnswer))
	if err != nil {
		return resp.StatusCode, &UnreachableError{URL: base, Err: err}
	}
	if into != nil && len(bytes.TrimSpace(ans)) > 0 {
		_ = json.Unmarshal(ans, into)
	}
	return resp.StatusCode, nil
}

// queuePrompt hands ComfyUI the workflow and returns its prompt id.
func (c *client) queuePrompt(ctx context.Context, base string, wf Workflow, clientID string) (string, error) {
	var ans struct {
		PromptID   string                     `json:"prompt_id"`
		Error      json.RawMessage            `json:"error"`
		NodeErrors map[string]json.RawMessage `json:"node_errors"`
	}
	code, err := c.postJSON(ctx, base, "/prompt", map[string]any{"prompt": wf, "client_id": clientID}, &ans)
	if err != nil {
		return "", err
	}
	if code == http.StatusOK && ans.PromptID != "" {
		return ans.PromptID, nil
	}
	if msg := promptError(ans.Error, ans.NodeErrors); msg != "" {
		return "", errors.New("ComfyUI would not make the picture: " + msg)
	}
	return "", fmt.Errorf("ComfyUI would not make the picture (it answered with error %d).", code)
}

// promptError puts ComfyUI's refusal of a workflow in a sentence or two:
// its own message, then what it said about each node.
func promptError(top json.RawMessage, nodes map[string]json.RawMessage) string {
	var parts []string
	var e struct {
		Message string `json:"message"`
		Details string `json:"details"`
	}
	var s string
	switch {
	case json.Unmarshal(top, &e) == nil && e.Message != "":
		m := strings.TrimSuffix(strings.TrimSpace(e.Message), ".")
		if e.Details != "" && !strings.Contains(m, e.Details) {
			m += " (" + clip(e.Details, 200) + ")"
		}
		parts = append(parts, m)
	case json.Unmarshal(top, &s) == nil && s != "":
		parts = append(parts, strings.TrimSuffix(s, "."))
	}
	ids := make([]string, 0, len(nodes))
	for id := range nodes {
		ids = append(ids, id)
	}
	sort.Slice(ids, func(a, b int) bool { return idLess(ids[a], ids[b]) })
	for _, id := range ids {
		var n struct {
			ClassType string `json:"class_type"`
			Errors    []struct {
				Message string `json:"message"`
				Details string `json:"details"`
			} `json:"errors"`
		}
		if json.Unmarshal(nodes[id], &n) != nil {
			continue
		}
		for _, ne := range n.Errors {
			m := "node " + id
			if n.ClassType != "" {
				m += " (" + n.ClassType + ")"
			}
			m += ": " + strings.TrimSuffix(ne.Message, ".")
			if ne.Details != "" {
				m += ", " + clip(ne.Details, 200)
			}
			parts = append(parts, m)
			if len(parts) >= 4 {
				break
			}
		}
	}
	if len(parts) == 0 {
		return ""
	}
	return clip(strings.Join(parts, "; "), 600) + "."
}

func clip(s string, n int) string {
	s = strings.TrimSpace(s)
	r := []rune(s)
	if len(r) <= n {
		return s
	}
	return string(r[:n]) + "…"
}

type historyImage struct {
	Filename  string `json:"filename"`
	Subfolder string `json:"subfolder"`
	Type      string `json:"type"`
}

type historyEntry struct {
	Outputs map[string]struct {
		Images []historyImage `json:"images"`
	} `json:"outputs"`
	Status struct {
		StatusStr string              `json:"status_str"`
		Completed bool                `json:"completed"`
		Messages  [][]json.RawMessage `json:"messages"`
	} `json:"status"`
}

// failure is ComfyUI's report of a run that went wrong, or "".
func (h historyEntry) failure() string {
	if h.Status.StatusStr != "error" {
		return ""
	}
	for _, m := range h.Status.Messages {
		if len(m) != 2 {
			continue
		}
		var kind string
		if json.Unmarshal(m[0], &kind) != nil || kind != "execution_error" {
			continue
		}
		var e struct {
			NodeID    string `json:"node_id"`
			NodeType  string `json:"node_type"`
			Exception string `json:"exception_message"`
		}
		if json.Unmarshal(m[1], &e) != nil {
			continue
		}
		msg := strings.TrimSpace(e.Exception)
		low := strings.ToLower(msg)
		if strings.Contains(low, "out of memory") || strings.Contains(low, "outofmemory") {
			return "The graphics card ran out of memory making this picture. Close other programs that use it, or use a smaller model or picture size."
		}
		where := ""
		if e.NodeType != "" {
			where = " in " + e.NodeType
		}
		return "ComfyUI hit an error" + where + ": " + clip(msg, 400)
	}
	return "ComfyUI hit an error making the picture. Its own window or log says more."
}

func (h historyEntry) done() bool {
	return h.Status.Completed || h.Status.StatusStr == "success" || len(h.Outputs) > 0
}

// picture is the picture to show: from the output node, or the first node
// that made any.
func (h historyEntry) picture(out *Slot) (historyImage, bool) {
	if out != nil {
		if o, ok := h.Outputs[out.Node]; ok && len(o.Images) > 0 {
			return o.Images[0], true
		}
	}
	ids := make([]string, 0, len(h.Outputs))
	for id := range h.Outputs {
		ids = append(ids, id)
	}
	sort.Slice(ids, func(a, b int) bool { return idLess(ids[a], ids[b]) })
	for _, id := range ids {
		if imgs := h.Outputs[id].Images; len(imgs) > 0 {
			return imgs[0], true
		}
	}
	return historyImage{}, false
}

// history is ComfyUI's record of one prompt: found once it has finished.
func (c *client) history(ctx context.Context, base, promptID string) (historyEntry, bool, error) {
	var all map[string]historyEntry
	if err := c.getJSON(ctx, base, "/history/"+url.PathEscape(promptID), &all); err != nil {
		return historyEntry{}, false, err
	}
	h, ok := all[promptID]
	return h, ok, nil
}

// queuePlace says whether ComfyUI is making this prompt now, or how many
// are ahead of it.
func (c *client) queuePlace(ctx context.Context, base, promptID string) (running bool, ahead int, err error) {
	var q struct {
		Running [][]json.RawMessage `json:"queue_running"`
		Pending [][]json.RawMessage `json:"queue_pending"`
	}
	if err := c.getJSON(ctx, base, "/queue", &q); err != nil {
		return false, 0, err
	}
	id := func(item []json.RawMessage) (string, float64) {
		if len(item) < 2 {
			return "", 0
		}
		var n float64
		var s string
		_ = json.Unmarshal(item[0], &n)
		_ = json.Unmarshal(item[1], &s)
		return s, n
	}
	for _, it := range q.Running {
		if s, _ := id(it); s == promptID {
			return true, 0, nil
		}
	}
	mine := -1.0
	for _, it := range q.Pending {
		if s, n := id(it); s == promptID {
			mine = n
		}
	}
	if mine < 0 {
		return false, 0, nil
	}
	ahead = len(q.Running)
	for _, it := range q.Pending {
		if s, n := id(it); s != promptID && n < mine {
			ahead++
		}
	}
	return false, ahead, nil
}

// dropPrompt takes a prompt out of ComfyUI's queue, and stops it if
// ComfyUI is making it now.
func (c *client) dropPrompt(ctx context.Context, base, promptID string) {
	// Looked at first: the one being made stays in queue_running, and an
	// interrupt with nothing of ours running would stop someone else's.
	if running, _, err := c.queuePlace(ctx, base, promptID); err == nil && running {
		_, _ = c.postJSON(ctx, base, "/interrupt", map[string]any{"prompt_id": promptID}, nil)
	}
	_, _ = c.postJSON(ctx, base, "/queue", map[string]any{"delete": []string{promptID}}, nil)
}

// view fetches one picture ComfyUI made.
func (c *client) view(ctx context.Context, base string, img historyImage) ([]byte, string, error) {
	q := url.Values{"filename": {img.Filename}, "subfolder": {img.Subfolder}, "type": {img.Type}}
	if img.Type == "" {
		q.Set("type", "output")
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, base+"/view?"+q.Encode(), nil)
	if err != nil {
		return nil, "", err
	}
	resp, err := c.http.Do(req)
	if err != nil {
		return nil, "", &UnreachableError{URL: base, Err: err}
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, "", fmt.Errorf("ComfyUI made the picture but would not hand it over (error %d).", resp.StatusCode)
	}
	data, err := io.ReadAll(io.LimitReader(resp.Body, maxPictureBytes+1))
	if err != nil {
		return nil, "", &UnreachableError{URL: base, Err: err}
	}
	if len(data) > maxPictureBytes {
		return nil, "", fmt.Errorf("The picture is larger than %d MB.", maxPictureBytes>>20)
	}
	mime := pictureType(data)
	if mime == "" {
		return nil, "", errors.New("ComfyUI handed back something that is not a picture GobboNet can show (PNG, JPEG, WebP or GIF).")
	}
	return data, mime, nil
}

// pictureType is the picture's type from its first bytes, or "".
func pictureType(b []byte) string {
	switch {
	case len(b) >= 8 && bytes.Equal(b[:8], []byte{0x89, 'P', 'N', 'G', '\r', '\n', 0x1a, '\n'}):
		return "image/png"
	case len(b) >= 3 && b[0] == 0xff && b[1] == 0xd8 && b[2] == 0xff:
		return "image/jpeg"
	case len(b) >= 12 && string(b[:4]) == "RIFF" && string(b[8:12]) == "WEBP":
		return "image/webp"
	case len(b) >= 6 && (string(b[:6]) == "GIF87a" || string(b[:6]) == "GIF89a"):
		return "image/gif"
	}
	return ""
}

// FreeMemory asks ComfyUI to unload its models and free their memory, as
// its own "Unload Models" button does, so the chat model can load into it
// again (comfyui_pause_chat, step 4).
func (s *Service) FreeMemory(ctx context.Context, base string) error {
	code, err := s.client.postJSON(ctx, strings.TrimRight(base, "/"), "/free",
		map[string]any{"unload_models": true, "free_memory": true}, nil)
	if err != nil {
		return err
	}
	if code < 200 || code >= 300 {
		return fmt.Errorf("ComfyUI answered %d to /free", code)
	}
	return nil
}
