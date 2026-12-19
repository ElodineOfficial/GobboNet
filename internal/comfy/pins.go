package comfy

// What the one-click setup downloads, pinned (1.8.4).
//
// Every file GobboNet fetches itself is checked against a hash written
// here, the same rule as the llama.cpp engine (engine.sha256): a mismatch is
// fatal and the file is removed, because a download nobody can vouch for is
// the one a user would then run. Moving any of these is a deliberate change
// in one commit, never a fetch of whatever was published this morning.
//
// What GobboNet does NOT pin itself is Python and the Python packages
// (PyTorch and ComfyUI's requirements). uv fetches those: Python from its
// own list of builds, which carries their hashes, and each package checked
// against the hash its index publishes. That is how ComfyUI's own desktop
// app installs them.

import (
	"fmt"
	"strings"
)

// ComfyUI itself: release v0.48.2 of 10 December 2026.
//
// GitHub makes the zip of a commit on request, and does not promise that
// its bytes stay the same, so the zip is not what is pinned. What is pinned
// is what comes out of it: TreeDigest over every file, which only changes
// when a file does. The value below was taken from `git archive` of the
// tagged commit (1,387 files), which is what GitHub serves.
const (
	ComfyVersion = "0.48.2"
	comfyCommit  = "d17e3b67206f516a278a7b4b22bd312cdb0ec2ca"
	// About what the zip weighs, for the size shown before setup.
	comfySourceBytes = 14 << 20
)

// The pin and where the zip comes from are vars only so that a test can
// serve its own small ComfyUI; nothing else changes them.
var (
	comfyTreeSHA256 = "205e64da7d77c46d4d992e5833c6dbb7d0c648900cf5300bd93f46014ef07152"
	comfySourceURL  = "https://github.com/Comfy-Org/ComfyUI/archive/" + comfyCommit + ".zip"
)

// PythonVersion is the Python uv sets up for ComfyUI. 3.13 is inside
// ComfyUI's recommended 3.12 to 3.14, and AMD's PyTorch for Windows needs
// exactly it.
const PythonVersion = "3.13"

// uv, the installer that sets up Python and the packages: release 0.13.15.
// Hashes from the .sha256 files published beside each asset; the Linux x64
// one was downloaded and checked against it on 13 December 2026.
const uvVersion = "0.13.15"

var uvBase = "https://github.com/astral-sh/uv/releases/download/" + uvVersion

type uvAsset struct {
	Name   string
	SHA256 string
	Bytes  int64
}

var uvAssets = map[string]uvAsset{
	"windows/amd64": {"uv-x86_64-pc-windows-msvc.zip", "acd56d3aa1f34368c52f7f5d3230abdf3e17f43247c396c0096821f5219b5c6c", 16060919},
	"linux/amd64":   {"uv-x86_64-unknown-linux-gnu.tar.gz", "0bfe1e1319fcf977189b2cae1e39de6525f9412714a580b5c6d209d03e7dceab", 17665243},
	"linux/arm64":   {"uv-aarch64-unknown-linux-gnu.tar.gz", "9c7ffc5ef480251577f6388ef1c09b5d717a61df5b23bdbd03ebf63ee9102767", 16705348},
	"darwin/arm64":  {"uv-aarch64-apple-darwin.tar.gz", "fd5de59c5e2bb987ee79ecfc4176973a0ad0befa8a8833e2dbf09a17678a6c21", 14977747},
}

// uvFor is the uv build for a platform, or why there is none. An Intel Mac
// is left out on purpose: PyTorch stopped making builds for it at 2.2, and
// ComfyUI needs 2.7 or later.
func uvFor(goos, goarch string) (uvAsset, error) {
	if a, ok := uvAssets[goos+"/"+goarch]; ok {
		return a, nil
	}
	switch {
	case goos == "darwin" && goarch == "amd64":
		return uvAsset{}, fmt.Errorf("ComfyUI needs an Apple silicon Mac (M1 or later): PyTorch no longer makes builds for Intel Macs")
	case goos == "windows" && goarch == "arm64":
		return uvAsset{}, fmt.Errorf("GobboNet cannot set ComfyUI up on Windows on ARM yet. If you run ComfyUI yourself, choose \"I already run ComfyUI\"")
	}
	return uvAsset{}, fmt.Errorf("GobboNet cannot set ComfyUI up on %s/%s. If you run ComfyUI yourself, choose \"I already run ComfyUI\"", goos, goarch)
}

// StarterModel is the picture model setup downloads so the built-in
// workflow works straight away. Both are single files that
// CheckpointLoaderSimple loads, which is all the built-in workflow uses.
type StarterModel struct {
	Key        string `json:"key"`
	Display    string `json:"display"`
	File       string `json:"file"`
	Bytes      int64  `json:"bytes"`
	License    string `json:"license"`
	LicenseURL string `json:"license_url"`
	// MinVRAMGB is the card memory it is picked for.
	MinVRAMGB int    `json:"min_vram_gb"`
	URL       string `json:"-"`
	SHA256    string `json:"-"`
}

// The two starters. Hashes and sizes from each repository's file list on
// Hugging Face (the LFS pointers), which match the hashes these widely used
// files have always had. Neither repository is gated.
var starterModels = []StarterModel{
	{
		Key:        "sdxl",
		Display:    "Stable Diffusion XL 1.0 (base)",
		File:       "sd_xl_base_1.0.safetensors",
		Bytes:      6938078334,
		License:    "CreativeML Open RAIL++-M",
		LicenseURL: "https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/blob/main/LICENSE.md",
		MinVRAMGB:  8,
		URL:        "https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/resolve/main/sd_xl_base_1.0.safetensors",
		SHA256:     "31e35c80fc4829d14f90153f4c74cd59c90b779f6afe05a74cd6120b893f7e5b",
	},
	{
		Key:        "sd15",
		Display:    "Stable Diffusion 1.5",
		File:       "v1-5-pruned-emaonly.safetensors",
		Bytes:      4265146304,
		License:    "CreativeML Open RAIL-M",
		LicenseURL: "https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5/blob/main/README.md",
		MinVRAMGB:  0,
		URL:        "https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5/resolve/main/v1-5-pruned-emaonly.safetensors",
		SHA256:     "6ce0161689b3853acaa03779ec93eafe75a02f4ced659bee03f50797806fa2fa",
	},
}

// starterURLBase, when set, replaces the start of every starter URL; tests
// only.
var starterURLBase = ""

func (m StarterModel) downloadURL() string {
	if starterURLBase != "" {
		return starterURLBase + "/" + m.File
	}
	return m.URL
}

// PickStarter chooses by the memory the pictures will be made in: the
// card's own, or on an Apple silicon Mac what Metal says the GPU may use of
// the shared memory. SDXL wants 8 GB; below that, and on the CPU, SD 1.5,
// which is also about four times quicker where every second counts.
func PickStarter(g GPU) StarterModel {
	mem := g.VRAMGB
	if g.Kind == GPUNone || g.Kind == GPUUnknown {
		mem = 0
	}
	for _, m := range starterModels {
		if mem >= m.MinVRAMGB {
			return m
		}
	}
	return starterModels[len(starterModels)-1]
}

// StarterByKey finds a starter by its key, for a user who picked the other.
func StarterByKey(key string) (StarterModel, bool) {
	for _, m := range starterModels {
		if m.Key == key {
			return m, true
		}
	}
	return StarterModel{}, false
}

// Starters lists both, for the panel's choice.
func Starters() []StarterModel {
	return append([]StarterModel(nil), starterModels...)
}

// AMD's PyTorch for Windows (ROCm 10), from ComfyUI's install guide for
// v0.48.2: uv cannot find it by itself, because AMD publishes it on its own
// index rather than PyTorch's.
var amdWindowsTorch = struct {
	Index    string
	Packages []string
}{
	Index: "https://stable.repo.amd.com/rocm/whl-next/",
	Packages: []string{
		"torch[device-all]==2.13.0+rocm10.0.0",
		"torchvision[device-all]==0.28.0+rocm10.0.0",
		"torchaudio==2.11.0.2+rocm10.0.0",
	},
}

// TorchBackend values: "auto", or one uv's --torch-backend takes.
const TorchAuto = "auto"

// NormalizeTorch checks comfyui_torch. Empty is auto. Otherwise the shapes
// uv's --torch-backend takes: cpu, xpu, cuNNN, rocmN.N.
func NormalizeTorch(raw string) (string, error) {
	v := strings.ToLower(strings.TrimSpace(raw))
	if v == "" || v == TorchAuto {
		return TorchAuto, nil
	}
	if v == "cpu" || v == "xpu" {
		return v, nil
	}
	if rest, ok := strings.CutPrefix(v, "cu"); ok && len(rest) == 3 && allDigits(rest) {
		return v, nil
	}
	if rest, ok := strings.CutPrefix(v, "rocm"); ok && rest != "" {
		good := true
		for _, part := range strings.Split(rest, ".") {
			if part == "" || !allDigits(part) {
				good = false
			}
		}
		if good {
			return v, nil
		}
	}
	return "", fmt.Errorf(`comfyui_torch must be "auto", "cpu", "xpu", a CUDA build like "cu130" or a ROCm build like "rocm7.2", not %q`, raw)
}

func allDigits(s string) bool {
	for _, r := range s {
		if r < '0' || r > '9' {
			return false
		}
	}
	return s != ""
}
