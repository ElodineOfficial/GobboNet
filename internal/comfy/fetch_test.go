package comfy

import (
	"archive/tar"
	"archive/zip"
	"bytes"
	"compress/gzip"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

func hexSHA(b []byte) string {
	sum := sha256.Sum256(b)
	return hex.EncodeToString(sum[:])
}

// makeZip writes a zip of name -> content.
func makeZip(t *testing.T, path string, files map[string]string) {
	t.Helper()
	var buf bytes.Buffer
	zw := zip.NewWriter(&buf)
	for name, body := range files {
		w, err := zw.Create(name)
		if err != nil {
			t.Fatal(err)
		}
		w.Write([]byte(body))
	}
	if err := zw.Close(); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(path, buf.Bytes(), 0o644); err != nil {
		t.Fatal(err)
	}
}

// makeTarGz writes a tar.gz of name -> (content, mode).
func makeTarGz(t *testing.T, path string, files map[string]string, mode int64) {
	t.Helper()
	var buf bytes.Buffer
	gz := gzip.NewWriter(&buf)
	tw := tar.NewWriter(gz)
	for name, body := range files {
		tw.WriteHeader(&tar.Header{Name: name, Mode: mode, Size: int64(len(body)), Typeflag: tar.TypeReg})
		tw.Write([]byte(body))
	}
	tw.Close()
	gz.Close()
	if err := os.WriteFile(path, buf.Bytes(), 0o644); err != nil {
		t.Fatal(err)
	}
}

func TestSafeRel(t *testing.T) {
	cases := []struct {
		name  string
		strip bool
		want  string
	}{
		{"ComfyUI-abc/main.py", true, "main.py"},
		{"ComfyUI-abc/comfy/sd.py", true, "comfy/sd.py"},
		{"ComfyUI-abc/", true, ""},
		{"main.py", true, ""},
		{"ComfyUI-abc/../evil", true, ""},
		{"ComfyUI-abc/a/../../evil", true, ""},
		{"/etc/passwd", false, ""},
		{"C:/Windows/x", false, ""},
		{`ComfyUI-abc\comfy\sd.py`, true, "comfy/sd.py"},
		{"uv-x/./uv", true, "uv"},
	}
	for _, c := range cases {
		if got := safeRel(c.name, c.strip); got != c.want {
			t.Errorf("safeRel(%q, %v) = %q, want %q", c.name, c.strip, got, c.want)
		}
	}
}

func TestUnzipTreeAndDigest(t *testing.T) {
	dir := t.TempDir()
	zp := filepath.Join(dir, "src.zip")
	makeZip(t, zp, map[string]string{
		"ComfyUI-abc/main.py":      "print('hi')\n",
		"ComfyUI-abc/comfy/sd.py":  "x = 1\n",
		"ComfyUI-abc/../../escape": "nope",
	})
	out := filepath.Join(dir, "out")
	os.MkdirAll(out, 0o755)
	if err := unzipTree(zp, out); err != nil {
		t.Fatal(err)
	}
	if b, err := os.ReadFile(filepath.Join(out, "comfy", "sd.py")); err != nil || string(b) != "x = 1\n" {
		t.Fatalf("comfy/sd.py: %q %v", b, err)
	}
	if _, err := os.Stat(filepath.Join(dir, "escape")); err == nil {
		t.Fatal("an entry that climbs out of the folder was written")
	}
	sum, n, err := TreeDigest(out)
	if err != nil || n != 2 {
		t.Fatalf("TreeDigest: %d files, %v", n, err)
	}
	// The digest is over sorted "path\x00sha256\n" lines.
	want := hexSHA([]byte("comfy/sd.py\x00" + hexSHA([]byte("x = 1\n")) + "\n" +
		"main.py\x00" + hexSHA([]byte("print('hi')\n")) + "\n"))
	if sum != want {
		t.Fatalf("TreeDigest = %s, want %s", sum, want)
	}
	// A changed file changes it.
	os.WriteFile(filepath.Join(out, "main.py"), []byte("print('ho')\n"), 0o644)
	if sum2, _, _ := TreeDigest(out); sum2 == sum {
		t.Fatal("a changed file did not change the digest")
	}
}

// TestTreeDigestMatchesThePin checks the pin against the real v0.48.2 zip,
// when one is at hand (GOBBONET_COMFY_ZIP): the pin was first worked out in
// Python, and this is the Go code that checks it.
func TestTreeDigestMatchesThePin(t *testing.T) {
	zp := os.Getenv("GOBBONET_COMFY_ZIP")
	if zp == "" {
		t.Skip("set GOBBONET_COMFY_ZIP to a zip of ComfyUI " + ComfyVersion + " to check the pin")
	}
	out := t.TempDir()
	if err := unzipTree(zp, out); err != nil {
		t.Fatal(err)
	}
	sum, n, err := TreeDigest(out)
	if err != nil {
		t.Fatal(err)
	}
	if sum != comfyTreeSHA256 {
		t.Fatalf("ComfyUI %s: %d files, digest %s, but the pin is %s", ComfyVersion, n, sum, comfyTreeSHA256)
	}
	t.Logf("ComfyUI %s: %d files match the pin", ComfyVersion, n)
}

func TestExtractUV(t *testing.T) {
	dir := t.TempDir()
	tgz := filepath.Join(dir, "uv.tar.gz")
	makeTarGz(t, tgz, map[string]string{
		"uv-x86_64-unknown-linux-gnu/uv":  "UV",
		"uv-x86_64-unknown-linux-gnu/uvx": "UVX",
	}, 0o755)
	out := filepath.Join(dir, "bin")
	os.MkdirAll(out, 0o755)
	got, err := extractUV(tgz, out)
	if err != nil {
		t.Fatal(err)
	}
	if filepath.Base(got) != "uv" {
		t.Fatalf("extracted %s", got)
	}
	if b, _ := os.ReadFile(got); string(b) != "UV" {
		t.Fatalf("uv holds %q", b)
	}
	if _, err := os.Stat(filepath.Join(out, "uvx")); err == nil {
		t.Fatal("only uv is taken out of the archive")
	}

	zp := filepath.Join(dir, "uv.zip")
	makeZip(t, zp, map[string]string{"uv.exe": "UVEXE", "uvw.exe": "W"})
	out2 := filepath.Join(dir, "bin2")
	os.MkdirAll(out2, 0o755)
	got, err = extractUV(zp, out2)
	if err != nil || filepath.Base(got) != "uv.exe" {
		t.Fatalf("zip: %s %v", got, err)
	}

	empty := filepath.Join(dir, "empty.tar.gz")
	makeTarGz(t, empty, map[string]string{"README": "x"}, 0o644)
	if _, err := extractUV(empty, t.TempDir()); err == nil {
		t.Fatal("an archive with no uv in it should fail")
	}
}

// rangeServer serves body, honouring Range, and counts the requests.
func rangeServer(t *testing.T, body []byte) (*httptest.Server, *int32) {
	var hits int32
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		atomic.AddInt32(&hits, 1)
		http.ServeContent(w, r, "f", time.Time{}, bytes.NewReader(body))
	}))
	t.Cleanup(srv.Close)
	return srv, &hits
}

func TestFetchFileChecksTheHash(t *testing.T) {
	body := bytes.Repeat([]byte("gobbo"), 20000)
	srv, _ := rangeServer(t, body)
	dir := t.TempDir()
	dest := filepath.Join(dir, "model.safetensors")
	var lastDone, lastTotal int64
	if err := fetchFile(context.Background(), srv.URL+"/m", dest, hexSHA(body), func(d, tot int64) { lastDone, lastTotal = d, tot }); err != nil {
		t.Fatal(err)
	}
	if b, _ := os.ReadFile(dest); !bytes.Equal(b, body) {
		t.Fatal("the file is not what was served")
	}
	if lastDone != int64(len(body)) || lastTotal != int64(len(body)) {
		t.Fatalf("progress ended at %d of %d", lastDone, lastTotal)
	}
	if _, err := os.Stat(dest + ".part"); err == nil {
		t.Fatal(".part left behind")
	}

	// A file that is not the pinned one is removed, .part and all.
	bad := filepath.Join(dir, "bad.safetensors")
	err := fetchFile(context.Background(), srv.URL+"/m", bad, strings.Repeat("0", 64), nil)
	var mm *errHashMismatch
	if !errors.As(err, &mm) {
		t.Fatalf("want a hash mismatch, got %v", err)
	}
	for _, p := range []string{bad, bad + ".part"} {
		if _, err := os.Stat(p); err == nil {
			t.Fatalf("%s kept after a hash mismatch", p)
		}
	}
}

func TestFetchFileCarriesOnFromAPart(t *testing.T) {
	body := bytes.Repeat([]byte("0123456789"), 10000)
	var ranges []string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ranges = append(ranges, r.Header.Get("Range"))
		http.ServeContent(w, r, "f", time.Time{}, bytes.NewReader(body))
	}))
	defer srv.Close()
	dest := filepath.Join(t.TempDir(), "model.safetensors")
	os.WriteFile(dest+".part", body[:40000], 0o644)
	if err := fetchFile(context.Background(), srv.URL, dest, hexSHA(body), nil); err != nil {
		t.Fatal(err)
	}
	if len(ranges) != 1 || ranges[0] != "bytes=40000-" {
		t.Fatalf("asked for %q, want the rest from byte 40000", ranges)
	}
	if b, _ := os.ReadFile(dest); !bytes.Equal(b, body) {
		t.Fatal("the resumed file is not whole")
	}

	// A .part that is already whole: the server says 416, and it is checked as it is.
	dest2 := filepath.Join(t.TempDir(), "whole.safetensors")
	os.WriteFile(dest2+".part", body, 0o644)
	if err := fetchFile(context.Background(), srv.URL, dest2, hexSHA(body), nil); err != nil {
		t.Fatalf("a whole .part: %v", err)
	}

	// A server that ignores Range sends it all again; the .part starts afresh.
	plain := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Length", "100000")
		w.Write(body)
	}))
	defer plain.Close()
	dest3 := filepath.Join(t.TempDir(), "plain.safetensors")
	os.WriteFile(dest3+".part", []byte("rubbish that is not the start"), 0o644)
	if err := fetchFile(context.Background(), plain.URL, dest3, hexSHA(body), nil); err != nil {
		t.Fatalf("a server without Range: %v", err)
	}
}

func TestFetchFileRefusesHTTPSToHTTP(t *testing.T) {
	plain := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.Write([]byte("x")) }))
	defer plain.Close()
	req, _ := http.NewRequest("GET", plain.URL, nil)
	via, _ := http.NewRequest("GET", "https://github.com/x", nil)
	if err := fetchClient.CheckRedirect(req, []*http.Request{via}); err == nil {
		t.Fatal("a redirect from https to http was followed")
	}
	req2, _ := http.NewRequest("GET", "https://objects.githubusercontent.com/x", nil)
	if err := fetchClient.CheckRedirect(req2, []*http.Request{via}); err != nil {
		t.Fatalf("a redirect to another https host was refused: %v", err)
	}
}

func TestFetchFileGivesUpOnAStall(t *testing.T) {
	old := stallTimeout
	stallTimeout = 200 * time.Millisecond
	defer func() { stallTimeout = old }()
	release := make(chan struct{})
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Length", "1000")
		w.Write([]byte("abc"))
		w.(http.Flusher).Flush()
		select {
		case <-release:
		case <-r.Context().Done():
		}
	}))
	defer srv.Close()
	defer close(release)
	start := time.Now()
	err := fetchFile(context.Background(), srv.URL, filepath.Join(t.TempDir(), "x"), strings.Repeat("0", 64), nil)
	if err == nil || time.Since(start) > 10*time.Second {
		t.Fatalf("a stalled download: %v after %v", err, time.Since(start))
	}
}
