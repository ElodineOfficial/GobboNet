# 1.8.6 — Kokoro no longer sends telemetry to Microsoft

## What was wrong

Kokoro runs on `onnxruntime`, Microsoft's library, which has telemetry on by
default.

- **Linux and macOS:** the library sends a report to
  `mobile.events.data.microsoft.com`. On Linux it held a lasting ID for the
  install, the kernel version, the CPU, the memory size, the kind of network,
  and the full path of Kokoro's Python, which can include the user's name. The
  text read aloud was not in it.
- **Windows:** the library writes events to Windows' own event tracing (ETW),
  which Windows may forward to Microsoft.

## What changed

- **`internal/tts/setup.go`:** Kokoro starts with `ORT_DISABLE_TELEMETRY=1`,
  which stops the report and the ID on Linux and macOS.
- **`internal/tts/speak.py`:** calls `onnxruntime.disable_telemetry_events()`,
  because the Windows build ignores the variable. An event written while the
  library loads may still get out.

An ID file made by 1.8.5 stays in
`~/.cache/Microsoft/DeveloperTools/.onnxruntime` on Linux and
`~/Library/Application Support/Microsoft/DeveloperTools/.onnxruntime` on a
Mac. It can be deleted unless another program uses onnxruntime.

## Tests

- `TestWorkerTelemetryOff` in `internal/tts`: the worker gets the variable,
  also when the user's environment sets it to 0.
- On Linux x64, one sentence read aloud in a sandbox that logs connection
  attempts: one report to Microsoft before the change, no attempt and no ID
  file after it.
- On macOS 27 (Apple silicon), one sentence read aloud with uploads logged and
  blocked: one attempt to reach Microsoft before the change, no attempt and no
  ID file after it.
- Not run on Windows.
