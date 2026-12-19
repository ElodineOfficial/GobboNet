package comfy

import "strings"

// GPU is what setup needs to know about the graphics card: which kind, for
// the PyTorch build and the size shown, and its memory, for the starter
// model. The server fills it in from the devices llama.cpp lists.
type GPU struct {
	Kind   string `json:"kind"`
	Name   string `json:"name,omitempty"`
	VRAMGB int    `json:"vram_gb"`
}

// GPU kinds.
const (
	GPUNvidia = "nvidia"
	GPUAMD    = "amd"
	GPUIntel  = "intel"
	GPUApple  = "apple"
	GPUNone   = "none"
	// GPUUnknown: this GobboNet could not look (its chat model runs
	// elsewhere). The installer still looks at the driver itself.
	GPUUnknown = "unknown"
)

// GPUKind says which kind of card a device name is, from the names llama.cpp
// prints ("NVIDIA GeForce RTX 3060", "AMD Radeon RX 7800 XT", "Intel(R) Arc(TM)
// A770 Graphics", "Apple M2 Pro"). Anything else is none: the CPU.
func GPUKind(name string) string {
	n := strings.ToLower(name)
	switch {
	case strings.Contains(n, "nvidia"), strings.Contains(n, "geforce"),
		strings.Contains(n, "quadro"), strings.Contains(n, "tesla"),
		strings.Contains(n, "rtx "), strings.Contains(n, "gtx "):
		return GPUNvidia
	case strings.Contains(n, "amd"), strings.Contains(n, "radeon"):
		return GPUAMD
	case strings.Contains(n, "intel"), strings.Contains(n, " arc"):
		return GPUIntel
	case strings.Contains(n, "apple"):
		return GPUApple
	}
	return GPUNone
}

// Label is the card as the panel names it.
func (g GPU) Label() string {
	switch g.Kind {
	case GPUNone:
		return "the CPU (no graphics card found)"
	case GPUUnknown:
		return "your graphics card"
	case GPUApple:
		if g.Name != "" {
			return g.Name
		}
		return "Apple silicon"
	}
	if g.Name != "" {
		return g.Name
	}
	return strings.ToUpper(g.Kind[:1]) + g.Kind[1:] + " graphics card"
}
