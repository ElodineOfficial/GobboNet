package engine

import (
	"archive/tar"
	"archive/zip"
	"bytes"
	"compress/gzip"
	"crypto/sha256"
	"encoding/hex"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

/*
The engine downloader launch.bat had and this program did not.

The hash policy is the thing to hold: a mismatch must be fatal and must leave
nothing behind, because an unverifiable engine is precisely the one a user would
then run. launch.bat refused; so does this.

Everything here serves the archive from a local httptest server. A test that
reaches GitHub is a test that fails on a train.
*/

// fakeArchive builds the archive this platform downloads, shaped like
// upstream's: a zip on Windows, a .tar.gz on Linux.
func fakeArchive(t *testing.T) []byte {
	t.Helper()
	if runtime.GOOS != "windows" {
		return fakeTarGz(t, "llama-b12774/", nil)
	}
	return fakeZip(t)
}

// fakeTarGz is upstream's Linux layout: everything under llama-<build>/, each
// shared library as the file and two soname links. extra entries are added
// after, to test what must be refused.
func fakeTarGz(t *testing.T, top string, extra []tar.Header) []byte {
	t.Helper()
	var buf bytes.Buffer
	gz := gzip.NewWriter(&buf)
	tw := tar.NewWriter(gz)
	add := func(h tar.Header, body string) {
		h.Size = int64(len(body))
		if err := tw.WriteHeader(&h); err != nil {
			t.Fatal(err)
		}
		if body != "" {
			if _, err := tw.Write([]byte(body)); err != nil {
				t.Fatal(err)
			}
		}
	}
	add(tar.Header{Name: top, Typeflag: tar.TypeDir, Mode: 0o755}, "")
	add(tar.Header{Name: top + "llama-server", Typeflag: tar.TypeReg, Mode: 0o755}, "#!/bin/sh\necho llama\n")
	add(tar.Header{Name: top + "libllama.so.1.1.0", Typeflag: tar.TypeReg, Mode: 0o755}, "ELF")
	add(tar.Header{Name: top + "libllama.so.1", Typeflag: tar.TypeSymlink, Linkname: "libllama.so.1.1.0"}, "")
	add(tar.Header{Name: top + "libllama.so", Typeflag: tar.TypeSymlink, Linkname: "libllama.so.1"}, "")
	add(tar.Header{Name: top + "LICENSE", Typeflag: tar.TypeReg, Mode: 0o644}, "MIT")
	for _, h := range extra {
		body := ""
		if h.Typeflag == tar.TypeReg {
			body = "x"
		}
		add(h, body)
	}
	if err := tw.Close(); err != nil {
		t.Fatal(err)
	}
	if err := gz.Close(); err != nil {
		t.Fatal(err)
	}
	return buf.Bytes()
}

// fakeZip is upstream's Windows layout as it was: everything under build/bin/.
func fakeZip(t *testing.T) []byte {
	t.Helper()
	var buf bytes.Buffer
	zw := zip.NewWriter(&buf)
	name := "llama-server"
	if runtime.GOOS == "windows" {
		name += ".exe"
	}
	for path, body := range map[string]string{
		"build/bin/" + name:      "#!/bin/sh\necho llama\n",
		"build/bin/libggml.so":   "ELF",
		"build/bin/LICENSE":      "MIT",
		"build/bin/ggml-base.so": "ELF",
	} {
		w, err := zw.Create(path)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := w.Write([]byte(body)); err != nil {
			t.Fatal(err)
		}
	}
	if err := zw.Close(); err != nil {
		t.Fatal(err)
	}
	return buf.Bytes()
}

func serve(t *testing.T, body []byte) string {
	t.Helper()
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Length", itoa(len(body)))
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write(body)
	}))
	t.Cleanup(srv.Close)
	old := releaseBase
	releaseBase = srv.URL
	t.Cleanup(func() { releaseBase = old })
	return srv.URL
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	var b []byte
	for n > 0 {
		b = append([]byte{byte('0' + n%10)}, b...)
		n /= 10
	}
	return string(b)
}

func sum(b []byte) string {
	h := sha256.Sum256(b)
	return hex.EncodeToString(h[:])
}

func writePin(t *testing.T, dir, body string) string {
	t.Helper()
	p := filepath.Join(dir, "engine.sha256")
	if err := os.WriteFile(p, []byte(body), 0o644); err != nil {
		t.Fatal(err)
	}
	return p
}

func pinFor(t *testing.T, dir string, archive []byte) Pin {
	t.Helper()
	s := sum(archive)
	// Every hash key, so the pin parses on whichever platform the test runs on.
	writePin(t, dir, "LLAMA_BUILD=b10456\nGPU_SHA256="+s+"\nWIN_GPU_SHA256="+s+"\nCPU_SHA256="+s+"\n")
	pin, err := ParsePin(filepath.Join(dir, "engine.sha256"))
	if err != nil {
		t.Fatalf("ParsePin: %v", err)
	}
	return pin
}

func TestParsePinReadsTheSharedFile(t *testing.T) {
	dir := t.TempDir()
	writePin(t, dir, `# a comment
LLAMA_BUILD=b10456
GPU_SHA256=AABBCC
WIN_GPU_SHA256=DDEEFF
`)
	pin, err := ParsePin(filepath.Join(dir, "engine.sha256"))
	if err != nil {
		t.Fatalf("ParsePin: %v", err)
	}
	if pin.Build != "b10456" {
		t.Errorf("build = %q", pin.Build)
	}
	if !strings.Contains(pin.Asset, "b10456") {
		t.Errorf("asset %q does not name the build", pin.Asset)
	}
	// Lower-cased, because the comparison later is against a hex digest.
	if pin.SHA256 != strings.ToLower(pin.SHA256) {
		t.Errorf("hash not normalised: %q", pin.SHA256)
	}
	if !strings.HasPrefix(pin.URL, releaseBase) {
		t.Errorf("url %q is not on the release base", pin.URL)
	}
}

// A pin with no hash for this platform must refuse, not download something it
// cannot check. That refusal is the whole reason the file exists.
func TestParsePinRefusesWithoutAHashForThisPlatform(t *testing.T) {
	dir := t.TempDir()
	writePin(t, dir, "LLAMA_BUILD=b10456\n")
	if _, err := ParsePin(filepath.Join(dir, "engine.sha256")); err == nil {
		t.Error("a pin with no checksum was accepted")
	}
}

func TestParsePinRefusesWithoutABuild(t *testing.T) {
	dir := t.TempDir()
	writePin(t, dir, "GPU_SHA256=abc\nWIN_GPU_SHA256=abc\n")
	if _, err := ParsePin(filepath.Join(dir, "engine.sha256")); err == nil {
		t.Error("a pin with no LLAMA_BUILD was accepted")
	}
}

func TestInstallVerifiesAndFlattens(t *testing.T) {
	archive := fakeArchive(t)
	serve(t, archive)
	pinDir := t.TempDir()
	pin := pinFor(t, pinDir, archive)

	dest := filepath.Join(t.TempDir(), "llama-cpp")
	exe, err := Install(pin, dest, nil)
	if err != nil {
		t.Fatalf("Install: %v", err)
	}

	// Flattened out of build/bin/, which is where every server_exe points.
	if filepath.Dir(exe) != dest {
		t.Errorf("llama-server landed at %s, want directly in %s", exe, dest)
	}
	for _, name := range []string{"LICENSE"} {
		if _, err := os.Stat(filepath.Join(dest, name)); err != nil {
			t.Errorf("%s was not extracted: %v", name, err)
		}
	}
	// The archive is a build artifact, not something to leave lying around.
	if _, err := os.Stat(filepath.Join(dest, pin.Asset)); err == nil {
		t.Error("the downloaded archive was left behind")
	}
	// Which build this is, recorded, or it is anonymous once installed.
	note, err := os.ReadFile(filepath.Join(dest, "ENGINE.txt"))
	if err != nil {
		t.Fatalf("ENGINE.txt missing: %v", err)
	}
	if !strings.Contains(string(note), pin.Build) {
		t.Error("ENGINE.txt does not name the build")
	}
}

// The policy that matters most.
func TestInstallRefusesATamperedDownload(t *testing.T) {
	archive := fakeArchive(t)
	serve(t, archive)
	pinDir := t.TempDir()
	pin := pinFor(t, pinDir, archive)
	// The pin now describes something other than what the server will send.
	pin.SHA256 = sum([]byte("a different archive entirely"))

	dest := filepath.Join(t.TempDir(), "llama-cpp")
	_, err := Install(pin, dest, nil)
	if err == nil {
		t.Fatal("a download that did not match the pin was accepted")
	}
	if !strings.Contains(err.Error(), "SHA-256 mismatch") {
		t.Errorf("the error should name the mismatch: %v", err)
	}
	// Nothing installed, and no half-downloaded file left to be picked up by a
	// later run that might trust it.
	if Installed(dest) != "" {
		t.Error("an engine was installed from an archive that failed its checksum")
	}
	entries, _ := os.ReadDir(dest)
	for _, e := range entries {
		if strings.HasSuffix(e.Name(), ".part") {
			t.Errorf("a partial download was left behind: %s", e.Name())
		}
	}
}

func TestInstallReportsAnHTTPFailure(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "nope", http.StatusNotFound)
	}))
	t.Cleanup(srv.Close)
	old := releaseBase
	releaseBase = srv.URL
	t.Cleanup(func() { releaseBase = old })

	pin := Pin{Build: "b1", Asset: "a.zip", SHA256: "00", URL: srv.URL + "/a.zip"}
	dest := filepath.Join(t.TempDir(), "llama-cpp")
	if _, err := Install(pin, dest, nil); err == nil {
		t.Error("a 404 was treated as a successful download")
	}
}

func TestInstalledFindsOnlyARealFile(t *testing.T) {
	dir := t.TempDir()
	if Installed(dir) != "" {
		t.Error("reported an engine in an empty directory")
	}
	name := "llama-server"
	if runtime.GOOS == "windows" {
		name += ".exe"
	}
	// A directory of that name is not an engine.
	if err := os.MkdirAll(filepath.Join(dir, name), 0o755); err != nil {
		t.Fatal(err)
	}
	if Installed(dir) != "" {
		t.Error("a directory was mistaken for the engine binary")
	}
}

// An entry named ../../x must not escape the destination, even though the
// archive's hash was checked first: the name is still data from a file fetched
// over the network.
func TestUnzipRefusesToEscapeTheDestination(t *testing.T) {
	var buf bytes.Buffer
	zw := zip.NewWriter(&buf)
	w, err := zw.Create("../escaped.txt")
	if err != nil {
		t.Fatal(err)
	}
	_, _ = w.Write([]byte("nope"))
	if err := zw.Close(); err != nil {
		t.Fatal(err)
	}

	parent := t.TempDir()
	dest := filepath.Join(parent, "llama-cpp")
	if err := os.MkdirAll(dest, 0o755); err != nil {
		t.Fatal(err)
	}
	archive := filepath.Join(parent, "evil.zip")
	if err := os.WriteFile(archive, buf.Bytes(), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := unzip(archive, dest); err != nil {
		t.Fatalf("unzip: %v", err)
	}
	if _, err := os.Stat(filepath.Join(parent, "escaped.txt")); err == nil {
		t.Fatal("a zip entry wrote outside the destination directory")
	}
}

// 1.8.2: the Linux asset is a .tar.gz -- upstream has never published a Linux
// zip, so the old name 404'd -- and it unpacks to a working engine folder:
// flattened, executable, with the soname links llama-server is linked against.
func TestLinuxAssetIsTheTarball(t *testing.T) {
	if runtime.GOOS != "linux" {
		t.Skip("the Linux asset name")
	}
	dir := t.TempDir()
	writePin(t, dir, "LLAMA_BUILD=b12774\nGPU_SHA256=ab\n")
	pin, err := ParsePin(filepath.Join(dir, "engine.sha256"))
	if err != nil {
		t.Fatal(err)
	}
	if pin.Asset != "llama-b12774-bin-ubuntu-vulkan-x64.tar.gz" {
		t.Errorf("asset = %q", pin.Asset)
	}
	if !strings.HasSuffix(pin.URL, "/b12774/llama-b12774-bin-ubuntu-vulkan-x64.tar.gz") {
		t.Errorf("url = %q", pin.URL)
	}
}

func TestUntarFlattensAndKeepsTheSonameLinks(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("symlinks")
	}
	parent := t.TempDir()
	archive := filepath.Join(parent, "e.tar.gz")
	if err := os.WriteFile(archive, fakeTarGz(t, "llama-b12774/", nil), 0o644); err != nil {
		t.Fatal(err)
	}
	dest := filepath.Join(parent, "llama-cpp")
	if err := os.MkdirAll(dest, 0o755); err != nil {
		t.Fatal(err)
	}
	if err := extract(archive, dest); err != nil {
		t.Fatalf("extract: %v", err)
	}
	if Installed(dest) == "" {
		t.Fatal("no llama-server directly in the engine folder")
	}
	if st, _ := os.Stat(filepath.Join(dest, "llama-server")); st == nil || st.Mode()&0o111 == 0 {
		t.Error("llama-server is not executable")
	}
	for name, want := range map[string]string{"libllama.so.1": "libllama.so.1.1.0", "libllama.so": "libllama.so.1"} {
		got, err := os.Readlink(filepath.Join(dest, name))
		if err != nil || got != want {
			t.Errorf("%s -> %q (%v), want -> %q", name, got, err, want)
		}
	}
	// And the chain resolves to the library itself.
	if b, err := os.ReadFile(filepath.Join(dest, "libllama.so")); err != nil || string(b) != "ELF" {
		t.Errorf("libllama.so does not resolve to the library: %q %v", b, err)
	}
	if _, err := os.Stat(filepath.Join(dest, "llama-b12774")); err == nil {
		t.Error("the archive's own folder was kept instead of flattened")
	}
}

// Nothing in a downloaded archive may reach outside the engine folder: not an
// entry name with "..", and not a symlink pointing anywhere but a plain name
// beside it.
func TestUntarRefusesToEscapeTheDestination(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("symlinks")
	}
	parent := t.TempDir()
	evil := []tar.Header{
		{Name: "llama-b12774/../../escaped", Typeflag: tar.TypeReg, Mode: 0o644},
		{Name: "/abs-escaped", Typeflag: tar.TypeReg, Mode: 0o644},
		{Name: "llama-b12774/passwd-link", Typeflag: tar.TypeSymlink, Linkname: "/etc/passwd"},
		{Name: "llama-b12774/up-link", Typeflag: tar.TypeSymlink, Linkname: "../outside"},
		{Name: "llama-b12774/dot-link", Typeflag: tar.TypeSymlink, Linkname: ".."},
		{Name: "llama-b12774/hard", Typeflag: tar.TypeLink, Linkname: "llama-b12774/LICENSE"},
	}
	archive := filepath.Join(parent, "evil.tar.gz")
	if err := os.WriteFile(archive, fakeTarGz(t, "llama-b12774/", evil), 0o644); err != nil {
		t.Fatal(err)
	}
	dest := filepath.Join(parent, "deep", "llama-cpp")
	if err := os.MkdirAll(dest, 0o755); err != nil {
		t.Fatal(err)
	}
	// A link left by something else must be replaced, not written through.
	outside := filepath.Join(parent, "outside-target")
	if err := os.WriteFile(outside, []byte("keep"), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(outside, filepath.Join(dest, "LICENSE")); err != nil {
		t.Fatal(err)
	}
	if err := extract(archive, dest); err != nil {
		t.Fatalf("extract: %v", err)
	}
	for _, p := range []string{filepath.Join(parent, "escaped"), filepath.Join(parent, "deep", "escaped"), "/abs-escaped"} {
		if _, err := os.Lstat(p); err == nil {
			t.Errorf("%s was written outside the engine folder", p)
		}
	}
	for _, name := range []string{"passwd-link", "up-link", "dot-link", "hard"} {
		if _, err := os.Lstat(filepath.Join(dest, name)); err == nil {
			t.Errorf("%s was created", name)
		}
	}
	if b, _ := os.ReadFile(outside); string(b) != "keep" {
		t.Error("extracting wrote through a symlink that was already there")
	}
}

func TestExtractRefusesAnUnknownKind(t *testing.T) {
	if err := extract(filepath.Join(t.TempDir(), "x.7z"), t.TempDir()); err == nil {
		t.Error("an archive of unknown kind was accepted")
	}
}

func TestDiscoverPinLooksBesideTheProgramThenTheWorkingDirectory(t *testing.T) {
	exe, wd := t.TempDir(), t.TempDir()
	if _, err := DiscoverPin(exe, wd); err == nil {
		t.Error("found a pin where there is none")
	}
	writePin(t, wd, "LLAMA_BUILD=b1\nGPU_SHA256=aa\nWIN_GPU_SHA256=aa\n")
	pin, err := DiscoverPin(exe, wd)
	if err != nil {
		t.Fatalf("DiscoverPin: %v", err)
	}
	if pin.Build != "b1" {
		t.Errorf("build = %q", pin.Build)
	}
}

// The shipped pin must parse on the platforms the project builds for. This is
// the one test that reads the real file, because a pin that this code cannot
// read is a downloader that cannot run.
func TestTheShippedPinParses(t *testing.T) {
	pin, err := ParsePin(filepath.Join("..", "..", "engine.sha256"))
	if err != nil {
		t.Fatalf("the repo's own engine.sha256 does not parse: %v", err)
	}
	if pin.Build == "" || pin.SHA256 == "" {
		t.Errorf("incomplete pin: %+v", pin)
	}
	if len(pin.SHA256) != 64 {
		t.Errorf("hash is not a sha256 digest: %q", pin.SHA256)
	}
}
