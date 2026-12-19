# The engine: llama.cpp b12977 (stable v1.1.1)

## Why

Discord asked for Qwen 4. GobboNet pinned llama.cpp b12774 (stable v1.1.0),
and Qwen 4 needs b12969 or later: that build is "model: qwen4"
(ggml-org/llama.cpp#33626, 3 December 2026), which adds Qwen 4's tokenizer
("qwen4" pre-tokenizer), its chat template and its reasoning parser. On b12774
a Qwen 4 GGUF stops while loading with "unknown pre-tokenizer type: 'qwen4'".

## The change

`engine.sha256` pins **b12977**, the build llama.cpp's stable release v1.1.1
(4 December 2026) points at: the first stable release with Qwen 4. The three
hashes (Linux Vulkan, Linux CPU, Windows Vulkan) were taken from the release's
own downloads; the same download of b12774 reproduced its three pinned hashes
exactly. launch.bat's fallback pin (for an install without `engine.sha256`)
moves with it, as `tests/test-engine-pin.py` requires.

Everything that builds or fetches the engine reads `engine.sha256`: launch.bat,
`gobbonet engine install`, the .deb, the .rpm and the AppImage. None of them
needed a change.

## Checked between b12774 and b12977

- The server's flags: `llama-server --help` lists the same options, and every
  flag GobboNet passes is there.
- The server's log lines that GobboNet reads (load, listening, slots, the
  failure causes, the device list): same wording in b12977's source.
- The 54 built-in chat template names: unchanged.
- The archives: the same files; only the shared libraries' version suffixes
  moved (libllama.so.1.1.0 to .1.1.1, libggml.so.1.1.1 to .1.2.0). They need
  the same system libraries (OpenSSL 3, glibc 2.34), so the OpenSSL 3 pin
  stands.
- Request handling: `reasoning_effort: "off"` now also turns thinking off, and
  a request may no longer combine `response_format` with tools (GobboNet sends
  neither). CORS with the default settings answers as before.
- Other fixes in the 203 commits between them include a crash in grammars with
  invalid minItems/maxItems, Jinja's negative string indexing and `replace`
  with count 0, and Windows' Vulkan driver misreading RDNA1 cards.

## An engine already installed is kept

As in 1.8.2, an update does not replace an engine that is already there.
Deleting the `llama-cpp` folder (Windows, or a Linux ZIP install, then
`./gobbonet engine install`) takes the new one; the packages carry their own.
The release's notes and TROUBLESHOOTING.md's "The engine is still the old
version" section name the build, and change with the version string.

## Tests

`tests/test-engine-pin.py` checks the pin is b12969 or later (24 checks).
