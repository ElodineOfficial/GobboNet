package tts

// What SET UP KOKORO downloads, pinned (1.8.5), the same rule as ComfyUI's
// setup (internal/comfy/pins.go): every file GobboNet fetches itself is
// checked against a hash written here, and a mismatch is fatal. The
// Python packages are pinned by version and hash in requirements.txt, and
// uv refuses any file whose hash is not listed there.

import (
	_ "embed"
)

// KokoroVersion is the kokoro-onnx package that runs the model.
const KokoroVersion = "0.6.1"

// PythonVersion is the Python uv sets up for Kokoro: kokoro-onnx 0.6.1
// wants 3.10 to 3.13, and 3.13 is the one ComfyUI's setup uses too.
const PythonVersion = "3.13"

// requirementsTxt is every Python package, by version and hash.
//
//go:embed requirements.txt
var requirementsTxt []byte

// speakPy is the worker GobboNet starts (speaker.go).
//
//go:embed speak.py
var speakPy []byte

// ModelFile is one file of the voice model.
type ModelFile struct {
	File   string
	Bytes  int64
	SHA256 string
	URL    string
}

// The model: Kokoro-82M v1.0 (Apache 2.0, hexgrad), in the int8 ONNX export
// kokoro-onnx publishes, the smallest (88 MB) and fine on a CPU, and its
// 54 voices. Sizes and hashes were taken from the files downloaded from
// these addresses on 14 December 2026, and match the copies others keep
// of the same files.
var modelFiles = []ModelFile{
	{
		File:   "kokoro-v1.0.int8.onnx",
		Bytes:  92361271,
		SHA256: "6e742170d309016e5891a994e1ce1559c702a2ccd0075e67ef7157974f6406cb",
		URL:    "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx",
	},
	{
		File:   "voices-v1.0.bin",
		Bytes:  28214398,
		SHA256: "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
		URL:    "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin",
	},
}

// modelURLBase, when set, replaces the start of every model address; tests
// only.
var modelURLBase = ""

func (m ModelFile) downloadURL() string {
	if modelURLBase != "" {
		return modelURLBase + "/" + m.File
	}
	return m.URL
}

// About what Python and the packages weigh, for the size shown before
// setup: Python 3.13 from uv is about 30 MB, the packages (onnxruntime,
// numpy, espeak-ng and the rest) about 45 MB to download and 150 MB
// installed.
const (
	pythonDownloadBytes   = 32 << 20
	packageDownloadBytes  = 45 << 20
	installedPythonBytes  = 110 << 20
	installedPackageBytes = 155 << 20
)
