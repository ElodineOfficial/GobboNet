package comfy

// What the Kokoro voice setup (1.8.5, internal/tts) borrows from the
// ComfyUI setup: the pinned download, uv, and a clean environment for the
// programs uv sets up. Kept here so there is one copy of each, with one set
// of pins.

import (
	"context"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
)

// UVVersion is the uv EnsureUV puts in place.
const UVVersion = uvVersion

// UVAvailable reports whether there is a pinned uv for this PC.
func UVAvailable(goos, goarch string) bool {
	_, ok := uvAssets[goos+"/"+goarch]
	return ok
}

// UVDownloadBytes is about what EnsureUV downloads on this PC, 0 when
// there is no uv for it.
func UVDownloadBytes(goos, goarch string) int64 {
	return uvAssets[goos+"/"+goarch].Bytes
}

// EnsureUV puts the pinned uv in dir, unless it is already there, and
// returns its path. The download is checked against its pin.
func EnsureUV(ctx context.Context, dir string, progress func(done, total int64), logLine func(string, ...any)) (string, error) {
	asset, err := uvFor(runtime.GOOS, runtime.GOARCH)
	if err != nil {
		return "", err
	}
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return "", err
	}
	exe := filepath.Join(dir, "uv")
	if runtime.GOOS == "windows" {
		exe += ".exe"
	}
	stamp := filepath.Join(dir, "uv-version.txt")
	if b, err := os.ReadFile(stamp); err == nil && strings.TrimSpace(string(b)) == uvVersion+" "+asset.SHA256 {
		if _, err := os.Stat(exe); err == nil {
			logLine("uv %s already here", uvVersion)
			return exe, nil
		}
	}
	archive := filepath.Join(dir, asset.Name)
	logLine("downloading uv %s (%s)", uvVersion, asset.Name)
	if err := fetchFile(ctx, uvBase+"/"+asset.Name, archive, asset.SHA256, progress); err != nil {
		return "", DownloadFailed(ctx, "the installer (uv "+uvVersion+") from "+hostOf(uvBase), err)
	}
	defer os.Remove(archive)
	got, err := extractUV(archive, dir)
	if err != nil {
		return "", fmt.Errorf("could not unpack uv: %w", err)
	}
	_ = os.WriteFile(stamp, []byte(uvVersion+" "+asset.SHA256+"\n"), 0o644)
	return got, nil
}

// FetchPinned downloads url to dest, checked against sha (lower-case hex).
// A .part left by an earlier try is carried on from where it stopped.
func FetchPinned(ctx context.Context, url, dest, sha string, progress func(done, total int64)) error {
	return fetchFile(ctx, url, dest, sha, progress)
}

// CheckHash checks a file already on disk against its pin.
func CheckHash(file, want, name string) error { return checkHash(file, want, name) }

// HostOf is the host of an address, for messages.
func HostOf(raw string) string { return hostOf(raw) }

// DownloadFailed says what could not be downloaded in a person's words. A
// file that arrived but was not the pinned one already says so, and a
// cancel is not a failure.
func DownloadFailed(ctx context.Context, what string, err error) error {
	return downloadFailed(ctx, what, err)
}

// HideWindow keeps a console window from opening for cmd on Windows.
func HideWindow(cmd *exec.Cmd) { hideWindow(cmd) }

// CleanEnviron is the user's environment less what would point uv or
// Python at another Python or another package index.
func CleanEnviron() []string {
	drop := map[string]bool{
		"VIRTUAL_ENV": true, "CONDA_PREFIX": true, "CONDA_DEFAULT_ENV": true,
		"PYTHONPATH": true, "PYTHONHOME": true, "PYTHONSTARTUP": true, "PIP_REQUIRE_VIRTUALENV": true,
		"UV_PYTHON": true, "UV_INDEX_URL": true, "UV_EXTRA_INDEX_URL": true, "UV_INDEX": true, "UV_DEFAULT_INDEX": true,
		"UV_TORCH_BACKEND": true, "UV_SYSTEM_PYTHON": true, "UV_PROJECT_ENVIRONMENT": true,
	}
	var env []string
	for _, kv := range os.Environ() {
		k, _, _ := strings.Cut(kv, "=")
		if drop[strings.ToUpper(k)] {
			continue
		}
		env = append(env, kv)
	}
	return env
}
