package comfy

import (
	"encoding/json"
	"errors"
	"fmt"
	"sort"
	"strconv"
	"strings"
)

// Where a workflow came from.
const (
	SourceBuiltin  = "built-in"
	SourceUploaded = "uploaded"
)

const maxNodes = 2000

// Workflow is a workflow in ComfyUI's API format: node id -> node. Kept as
// generic JSON so that whatever a custom node puts in it reaches ComfyUI
// unchanged.
type Workflow map[string]map[string]any

// Slot is one input of one node: where something goes in.
type Slot struct {
	Node  string `json:"node"`
	Input string `json:"input"`
	Class string `json:"class"`
	Title string `json:"title,omitempty"`
}

// Summary says what a workflow is and which nodes GobboNet will use.
type Summary struct {
	Source string `json:"source"`
	Name   string `json:"name,omitempty"`
	// Preset is the preset's key when Source is SourcePreset.
	Preset string `json:"preset,omitempty"`
	Nodes  int    `json:"nodes"`
	// Prompt is where the picture's description goes; Output is the node
	// whose pictures come back. A workflow needs both.
	Prompt   *Slot `json:"prompt,omitempty"`
	Negative *Slot `json:"negative,omitempty"`
	// Seed is changed for each picture, so that the same prompt twice gives
	// two pictures.
	Seed       *Slot  `json:"seed,omitempty"`
	Output     *Slot  `json:"output,omitempty"`
	Checkpoint string `json:"checkpoint,omitempty"`
	// checkpointFromLoader: Checkpoint is a ckpt_name, which ComfyUI lists
	// as a checkpoint (a unet_name is listed elsewhere).
	checkpointFromLoader bool
	Width                int `json:"width,omitempty"`
	Height               int `json:"height,omitempty"`
	// Classes are the node types it uses, for TEST to look for in ComfyUI.
	Classes  []string `json:"classes,omitempty"`
	Warnings []string `json:"warnings,omitempty"`
	// Problem is why it cannot be used, if it cannot.
	Problem string `json:"problem,omitempty"`
}

// ErrEditorFormat is a workflow saved from ComfyUI's editor rather than
// exported for its API.
var ErrEditorFormat = errors.New("This is ComfyUI's editor format, which GobboNet cannot run. " +
	"In ComfyUI, open the workflow and use Workflow > Export (API), then upload that file.")

// parse reads a workflow in API format. It also takes one wrapped as
// {"prompt": {...}}, as ComfyUI's history keeps them.
func parse(raw []byte) (Workflow, error) {
	var top map[string]json.RawMessage
	if err := json.Unmarshal(raw, &top); err != nil {
		return nil, errors.New("This is not a workflow file: it is not JSON that ComfyUI wrote. " +
			"In ComfyUI, use Workflow > Export (API) and upload that file.")
	}
	if _, ok := top["nodes"]; ok {
		if _, ok := top["links"]; ok {
			return nil, ErrEditorFormat
		}
	}
	if inner, ok := top["prompt"]; ok && len(top) <= 3 {
		var nested map[string]json.RawMessage
		if json.Unmarshal(inner, &nested) == nil && len(nested) > 0 {
			top = nested
		}
	}
	if len(top) == 0 {
		return nil, errors.New("This workflow has no nodes.")
	}
	if len(top) > maxNodes {
		return nil, fmt.Errorf("This workflow has more than %d nodes.", maxNodes)
	}
	wf := make(Workflow, len(top))
	for id, rawNode := range top {
		var node map[string]any
		if err := json.Unmarshal(rawNode, &node); err != nil || node == nil {
			return nil, fmt.Errorf("Node %q is not a ComfyUI node. In ComfyUI, use Workflow > Export (API) and upload that file.", id)
		}
		class, _ := node["class_type"].(string)
		if strings.TrimSpace(class) == "" {
			return nil, fmt.Errorf("Node %q has no class_type, so this is not an API workflow. In ComfyUI, use Workflow > Export (API) and upload that file.", id)
		}
		if _, ok := node["inputs"].(map[string]any); !ok {
			if node["inputs"] != nil {
				return nil, fmt.Errorf("Node %q (%s) has inputs that are not a list of settings.", id, class)
			}
			node["inputs"] = map[string]any{}
		}
		wf[id] = node
	}
	return wf, nil
}

func (wf Workflow) class(id string) string {
	c, _ := wf[id]["class_type"].(string)
	return c
}

func (wf Workflow) inputs(id string) map[string]any {
	in, _ := wf[id]["inputs"].(map[string]any)
	return in
}

func (wf Workflow) title(id string) string {
	meta, _ := wf[id]["_meta"].(map[string]any)
	t, _ := meta["title"].(string)
	return t
}

func (wf Workflow) slot(id, input string) *Slot {
	return &Slot{Node: id, Input: input, Class: wf.class(id), Title: wf.title(id)}
}

// ids returns the node ids in a fixed order: numerically where they are
// numbers ("2" before "10"), so "the first" means the same every time.
func (wf Workflow) ids() []string {
	ids := make([]string, 0, len(wf))
	for id := range wf {
		ids = append(ids, id)
	}
	sort.Slice(ids, func(i, j int) bool { return idLess(ids[i], ids[j]) })
	return ids
}

func idLess(a, b string) bool {
	pa, pb := strings.Split(a, ":"), strings.Split(b, ":")
	for k := 0; k < len(pa) && k < len(pb); k++ {
		na, ea := strconv.Atoi(pa[k])
		nb, eb := strconv.Atoi(pb[k])
		switch {
		case ea == nil && eb == nil && na != nb:
			return na < nb
		case (ea == nil) != (eb == nil):
			return ea == nil
		case ea != nil && pa[k] != pb[k]:
			return pa[k] < pb[k]
		}
	}
	return len(pa) < len(pb)
}

// link reads an input that is wired to another node: ["id", output].
func link(v any) (string, bool) {
	arr, ok := v.([]any)
	if !ok || len(arr) != 2 {
		return "", false
	}
	switch id := arr[0].(type) {
	case string:
		return id, true
	case float64:
		return strconv.FormatInt(int64(id), 10), true
	}
	return "", false
}

func number(v any) (float64, bool) {
	n, ok := v.(float64)
	return n, ok
}

// The inputs a prompt's text is typed into, in the order they are tried.
var textInputs = []string{"text", "prompt", "positive", "text_g", "string", "value", "clip_l", "t5xxl"}

// textSlot finds the text box of a node, following one wire back to a
// node that only holds text (a "String" or "Primitive" node).
func (wf Workflow) textSlot(id string) *Slot {
	in := wf.inputs(id)
	for _, name := range textInputs {
		switch v := in[name].(type) {
		case string:
			return wf.slot(id, name)
		case []any:
			if from, ok := link(v); ok {
				if _, exists := wf[from]; exists {
					fin := wf.inputs(from)
					for _, n2 := range textInputs {
						if _, ok := fin[n2].(string); ok {
							return wf.slot(from, n2)
						}
					}
				}
			}
		}
	}
	return nil
}

// follow walks back from a conditioning input to the node that has the
// text, through the nodes that only pass conditioning on (guidance, area,
// combine...). A few steps at most.
func (wf Workflow) follow(v any) *Slot {
	seen := map[string]bool{}
	for step := 0; step < 8; step++ {
		id, ok := link(v)
		if !ok || seen[id] {
			return nil
		}
		seen[id] = true
		if _, exists := wf[id]; !exists {
			return nil
		}
		if s := wf.textSlot(id); s != nil {
			return s
		}
		in := wf.inputs(id)
		v = nil
		for _, name := range sortedKeys(in) {
			if _, isLink := link(in[name]); isLink && strings.Contains(strings.ToLower(name), "cond") {
				v = in[name]
				break
			}
		}
		if v == nil {
			return nil
		}
	}
	return nil
}

func sortedKeys(m map[string]any) []string {
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	return keys
}

// marked reports a node marked as GobboNet's prompt: by its title, or by
// "(Prompt)" in its text, which is how the Comfy UI Image Gen mod marks it.
func (wf Workflow) marked(id string) *Slot {
	t := strings.ToLower(wf.title(id))
	if strings.Contains(t, "gobbonet prompt") || strings.Contains(t, "(prompt)") {
		if s := wf.textSlot(id); s != nil {
			return s
		}
	}
	in := wf.inputs(id)
	for _, name := range textInputs {
		if s, ok := in[name].(string); ok && strings.Contains(strings.ToLower(s), "(prompt)") {
			return wf.slot(id, name)
		}
	}
	return nil
}

// Analyze reads a workflow and finds the nodes GobboNet will use. It
// returns an error when the workflow cannot be used, with the summary of
// what was found.
func Analyze(raw []byte) (Summary, error) {
	wf, err := parse(raw)
	if err != nil {
		return Summary{}, err
	}
	sum := wf.summarize()
	if sum.Problem != "" {
		return sum, errors.New(sum.Problem)
	}
	return sum, nil
}

func (wf Workflow) summarize() Summary {
	ids := wf.ids()
	sum := Summary{Nodes: len(wf)}
	classes := map[string]bool{}
	for _, id := range ids {
		classes[wf.class(id)] = true
	}
	for c := range classes {
		sum.Classes = append(sum.Classes, c)
	}
	sort.Strings(sum.Classes)

	// The sampler-like nodes: anything with a wired "positive", and the
	// guiders of Flux-style workflows, which take one "conditioning".
	var samplers []string
	for _, id := range ids {
		if _, ok := link(wf.inputs(id)["positive"]); ok {
			samplers = append(samplers, id)
		}
	}
	if len(samplers) == 0 {
		for _, id := range ids {
			if _, ok := link(wf.inputs(id)["conditioning"]); ok && strings.Contains(wf.class(id), "Guider") {
				samplers = append(samplers, id)
			}
		}
	}

	// Prompt: a marked node first, then the sampler's positive, then the
	// only text encoder there is.
	var marked []*Slot
	for _, id := range ids {
		if s := wf.marked(id); s != nil {
			marked = append(marked, s)
		}
	}
	if len(marked) > 0 {
		sum.Prompt = marked[0]
		if len(marked) > 1 {
			sum.Warnings = append(sum.Warnings, fmt.Sprintf("%d nodes are marked as the prompt; GobboNet uses node %s.", len(marked), marked[0].Node))
		}
	}
	for _, id := range samplers {
		in := wf.inputs(id)
		if sum.Prompt == nil {
			if key := "positive"; in[key] != nil {
				sum.Prompt = wf.follow(in[key])
			} else {
				sum.Prompt = wf.follow(in["conditioning"])
			}
		}
		if sum.Negative == nil && in["negative"] != nil {
			sum.Negative = wf.follow(in["negative"])
		}
		if sum.Prompt != nil {
			break
		}
	}
	if sum.Prompt == nil {
		var encoders []string
		for _, id := range ids {
			if strings.Contains(wf.class(id), "TextEncode") && wf.textSlot(id) != nil {
				encoders = append(encoders, id)
			}
		}
		if len(encoders) == 1 {
			sum.Prompt = wf.textSlot(encoders[0])
		}
	}
	if sum.Negative != nil && sum.Prompt != nil && sum.Negative.Node == sum.Prompt.Node && sum.Negative.Input == sum.Prompt.Input {
		sum.Negative = nil
	}

	// Seed: the sampler's own, or what it is wired to, or any noise node.
	for _, id := range samplers {
		if sum.Seed = wf.seedSlot(id); sum.Seed != nil {
			break
		}
	}
	if sum.Seed == nil {
		for _, id := range ids {
			if sum.Seed = wf.seedSlot(id); sum.Seed != nil {
				break
			}
		}
	}

	// Output: a SaveImage node; one titled for GobboNet wins.
	var saves, previews []string
	for _, id := range ids {
		c := wf.class(id)
		switch {
		case c == "SaveImage" || strings.Contains(c, "SaveImage") || c == "Image Save":
			saves = append(saves, id)
		case c == "PreviewImage":
			previews = append(previews, id)
		}
	}
	pick := func(list []string) string {
		for _, id := range list {
			if strings.Contains(strings.ToLower(wf.title(id)), "gobbonet") {
				return id
			}
		}
		return list[0]
	}
	switch {
	case len(saves) > 0:
		id := pick(saves)
		sum.Output = wf.slot(id, "images")
		if len(saves) > 1 {
			sum.Warnings = append(sum.Warnings, fmt.Sprintf("It saves pictures in %d places; GobboNet shows the pictures of node %s.", len(saves), id))
		}
	case len(previews) > 0:
		id := pick(previews)
		sum.Output = wf.slot(id, "images")
		sum.Warnings = append(sum.Warnings, "It only previews its pictures; GobboNet keeps them anyway, but ComfyUI clears previews when it restarts.")
	}

	// Facts worth showing.
	for _, id := range ids {
		in := wf.inputs(id)
		if sum.Checkpoint == "" {
			for _, k := range []string{"ckpt_name", "unet_name"} {
				if s, ok := in[k].(string); ok {
					sum.Checkpoint = s
					sum.checkpointFromLoader = k == "ckpt_name"
					break
				}
			}
		}
		if sum.Width == 0 {
			c := wf.class(id)
			if strings.HasPrefix(c, "Empty") && strings.Contains(c, "Latent") {
				w, okw := number(in["width"])
				h, okh := number(in["height"])
				if okw && okh {
					sum.Width, sum.Height = int(w), int(h)
				}
			}
		}
	}

	if sum.Seed == nil && sum.Prompt != nil {
		sum.Warnings = append(sum.Warnings, "GobboNet found no seed to change, so asking twice for the same picture gives the same picture.")
	}
	switch {
	case sum.Prompt == nil && sum.Output == nil:
		sum.Problem = "GobboNet could not find where the prompt goes or where pictures come out. " + markHint
	case sum.Prompt == nil:
		sum.Problem = "GobboNet could not find where the prompt goes. " + markHint
	case sum.Output == nil:
		sum.Problem = "This workflow never saves a picture. Add a Save Image node at its end in ComfyUI, then export it again."
	}
	return sum
}

const markHint = `In ComfyUI, type (Prompt) into the text box the prompt should replace, or rename that node "GobboNet prompt", then use Workflow > Export (API) again.`

// seedSlot is a node's seed: its own number, or the number of the node its
// seed is wired to.
func (wf Workflow) seedSlot(id string) *Slot {
	in := wf.inputs(id)
	for _, name := range []string{"seed", "noise_seed"} {
		v, ok := in[name]
		if !ok {
			continue
		}
		if _, isNum := number(v); isNum {
			return wf.slot(id, name)
		}
		if from, isLink := link(v); isLink {
			fin := wf.inputs(from)
			for _, n2 := range []string{"seed", "noise_seed", "value", "int"} {
				if _, isNum := number(fin[n2]); isNum {
					return wf.slot(from, n2)
				}
			}
		}
	}
	return nil
}

// --- The built-in workflow ---------------------------------------------

// The node ids of the built-in workflow, ComfyUI's own default graph.
const (
	builtinSampler    = "3"
	builtinCheckpoint = "4"
	builtinLatent     = "5"
	builtinPositive   = "6"
	builtinNegative   = "7"
	builtinSave       = "9"
)

// BuiltinNegative is what the built-in workflow asks the picture not to be.
const BuiltinNegative = "blurry, low quality, distorted, watermark, text, signature"

// builtinPreset picks settings that suit a checkpoint by its name: SDXL and
// its children want 1024 pixels, SD 1.5 512, and Flux no guidance to speak
// of. A name says nothing for certain; an uploaded workflow says it all.
func builtinPreset(ckpt string) (size int, cfg float64, scheduler string, negative string) {
	n := strings.ToLower(ckpt)
	switch {
	case strings.Contains(n, "flux"):
		return 1024, 1.0, "simple", ""
	case strings.Contains(n, "xl"), strings.Contains(n, "pony"), strings.Contains(n, "illustrious"),
		strings.Contains(n, "noob"), strings.Contains(n, "sd3"), strings.Contains(n, "1024"):
		return 1024, 6.0, "normal", BuiltinNegative
	}
	return 512, 7.0, "normal", BuiltinNegative
}

// Builtin is the built-in workflow for a checkpoint: ComfyUI's own default
// text-to-image graph, sized for it.
func Builtin(ckpt string) Workflow {
	size, cfg, scheduler, negative := builtinPreset(ckpt)
	return Workflow{
		builtinSampler: {"class_type": "KSampler", "_meta": map[string]any{"title": "KSampler"}, "inputs": map[string]any{
			"seed": float64(0), "steps": float64(25), "cfg": cfg, "sampler_name": "euler", "scheduler": scheduler, "denoise": 1.0,
			"model": []any{builtinCheckpoint, float64(0)}, "positive": []any{builtinPositive, float64(0)},
			"negative": []any{builtinNegative, float64(0)}, "latent_image": []any{builtinLatent, float64(0)},
		}},
		builtinCheckpoint: {"class_type": "CheckpointLoaderSimple", "_meta": map[string]any{"title": "Load Checkpoint"}, "inputs": map[string]any{"ckpt_name": ckpt}},
		builtinLatent: {"class_type": "EmptyLatentImage", "_meta": map[string]any{"title": "Empty Latent Image"}, "inputs": map[string]any{
			"width": float64(size), "height": float64(size), "batch_size": float64(1)}},
		builtinPositive: {"class_type": "CLIPTextEncode", "_meta": map[string]any{"title": "GobboNet prompt"}, "inputs": map[string]any{
			"text": "", "clip": []any{builtinCheckpoint, float64(1)}}},
		builtinNegative: {"class_type": "CLIPTextEncode", "_meta": map[string]any{"title": "Negative"}, "inputs": map[string]any{
			"text": negative, "clip": []any{builtinCheckpoint, float64(1)}}},
		"8": {"class_type": "VAEDecode", "_meta": map[string]any{"title": "VAE Decode"}, "inputs": map[string]any{
			"samples": []any{builtinSampler, float64(0)}, "vae": []any{builtinCheckpoint, float64(2)}}},
		builtinSave: {"class_type": "SaveImage", "_meta": map[string]any{"title": "Save Image"}, "inputs": map[string]any{
			"filename_prefix": "GobboNet", "images": []any{"8", float64(0)}}},
	}
}

// builtinSummary describes the built-in workflow. Its checkpoint is the one
// chosen, or, with none chosen, the first ComfyUI lists, which TEST finds.
func builtinSummary(ckpt string) Summary {
	sum := Builtin(ckpt).summarize()
	sum.Source = SourceBuiltin
	sum.Name = "Built-in: one picture from a checkpoint"
	sum.Checkpoint = ckpt
	sum.Problem = ""
	return sum
}
