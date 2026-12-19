package comfy

// Downloads and unpacking for the one-click setup.

import (
	"archive/tar"
	"archive/zip"
	"compress/gzip"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"time"
)

// fetchClient is for the setup's downloads. Unlike the client that talks to
// ComfyUI, it follows redirects to other hosts, because GitHub and Hugging
// Face both hand a download to their file servers. It never follows one
// from https to http: the hash would catch a changed file, but nothing about
// the request should travel in the clear.
var fetchClient = &http.Client{
	Transport: &http.Transport{
		Proxy:                 http.ProxyFromEnvironment,
		DialContext:           (&net.Dialer{Timeout: 30 * time.Second, KeepAlive: 30 * time.Second}).DialContext,
		TLSHandshakeTimeout:   30 * time.Second,
		ResponseHeaderTimeout: 60 * time.Second,
		ForceAttemptHTTP2:     true,
		IdleConnTimeout:       90 * time.Second,
	},
	CheckRedirect: func(req *http.Request, via []*http.Request) error {
		if len(via) >= 10 {
			return errors.New("too many redirects")
		}
		if via[0].URL.Scheme == "https" && req.URL.Scheme != "https" {
			return errors.New("refused a redirect from https to http")
		}
		return nil
	},
}

// stallTimeout ends a download that has sent nothing for this long. The
// whole transfer has no limit: 7 GB on a slow line is meant to be long.
var stallTimeout = 90 * time.Second

// errHashMismatch is a download that arrived whole but is not the pinned
// file.
type errHashMismatch struct {
	name, want, got string
}

func (e *errHashMismatch) Error() string {
	return fmt.Sprintf("%s did not match its pinned SHA-256 (expected %s…, got %s…), so it was deleted. "+
		"The download was damaged or changed on the way; try again", e.name, e.want[:12], e.got[:12])
}

// fetchFile downloads url to dest, checked against sha (lower-case hex).
// An empty sha is only for a file checked another way afterwards
// (fetchUnpinned).
//
// A dest+".part" left by an earlier try is carried on from where it stopped
// when the server allows it (a 7 GB model should not start again because the
// Wi-Fi dropped); otherwise it starts afresh. The hash is always taken over
// the whole file, so a resumed one is checked as strictly as any other.
// progress gets bytes so far and the total, -1 when unknown.
func fetchFile(ctx context.Context, url, dest, sha string, progress func(done, total int64)) error {
	part := dest + ".part"
	var have int64
	if st, err := os.Stat(part); err == nil && st.Mode().IsRegular() {
		have = st.Size()
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return err
	}
	req.Header.Set("User-Agent", "GobboNet")
	if have > 0 {
		req.Header.Set("Range", "bytes="+strconv.FormatInt(have, 10)+"-")
	}
	resp, err := fetchClient.Do(req)
	if err != nil {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		return fmt.Errorf("could not reach %s: %w", hostOf(url), err)
	}
	defer resp.Body.Close()

	flags := os.O_CREATE | os.O_WRONLY
	total := int64(-1)
	switch {
	case have > 0 && resp.StatusCode == http.StatusPartialContent:
		flags |= os.O_APPEND
		if resp.ContentLength >= 0 {
			total = have + resp.ContentLength
		}
	case have > 0 && resp.StatusCode == http.StatusRequestedRangeNotSatisfiable:
		// The .part is already whole (or longer than the file); check it as
		// it is, and start afresh if it is not the file.
		if err := checkHash(part, sha, filepath.Base(dest)); err == nil {
			return os.Rename(part, dest)
		}
		_ = os.Remove(part)
		return fetchFile(ctx, url, dest, sha, progress)
	case resp.StatusCode == http.StatusOK:
		flags |= os.O_TRUNC
		have = 0
		total = resp.ContentLength
	default:
		return fmt.Errorf("%s answered HTTP %d for %s", hostOf(url), resp.StatusCode, path.Base(url))
	}

	f, err := os.OpenFile(part, flags, 0o600)
	if err != nil {
		return err
	}
	done := have
	if progress != nil {
		progress(done, total)
	}
	body := &stallGuard{r: resp.Body, timeout: stallTimeout}
	buf := make([]byte, 1<<20)
	last := time.Now()
	for {
		n, rerr := body.Read(buf)
		if n > 0 {
			if _, werr := f.Write(buf[:n]); werr != nil {
				f.Close()
				return fmt.Errorf("could not write %s: %w", filepath.Base(part), werr)
			}
			done += int64(n)
			if progress != nil && time.Since(last) > 250*time.Millisecond {
				progress(done, total)
				last = time.Now()
			}
		}
		if rerr == io.EOF {
			break
		}
		if rerr != nil {
			f.Close()
			if ctx.Err() != nil {
				return ctx.Err()
			}
			return fmt.Errorf("the download of %s stopped: %w (what arrived is kept, and the next try carries on from there)", filepath.Base(dest), rerr)
		}
	}
	if err := f.Close(); err != nil {
		return err
	}
	if progress != nil {
		progress(done, total)
	}
	if total >= 0 && done != total {
		return fmt.Errorf("the download of %s ended early: %d of %d bytes", filepath.Base(dest), done, total)
	}
	if err := checkHash(part, sha, filepath.Base(dest)); err != nil {
		_ = os.Remove(part)
		return err
	}
	return os.Rename(part, dest)
}

func checkHash(file, want, name string) error {
	if want == "" {
		return nil
	}
	got, err := sha256File(file)
	if err != nil {
		return err
	}
	if !strings.EqualFold(got, want) {
		return &errHashMismatch{name: name, want: want, got: got}
	}
	return nil
}

func sha256File(p string) (string, error) {
	f, err := os.Open(p)
	if err != nil {
		return "", err
	}
	defer f.Close()
	h := sha256.New()
	if _, err := io.Copy(h, f); err != nil {
		return "", err
	}
	return hex.EncodeToString(h.Sum(nil)), nil
}

func hostOf(raw string) string {
	s := raw
	if i := strings.Index(s, "://"); i >= 0 {
		s = s[i+3:]
	}
	if i := strings.IndexAny(s, "/?#"); i >= 0 {
		s = s[:i]
	}
	return s
}

// stallGuard fails a read that waits longer than timeout for a byte.
type stallGuard struct {
	r       io.ReadCloser
	timeout time.Duration
}

func (s *stallGuard) Read(p []byte) (int, error) {
	type result struct {
		n   int
		err error
	}
	ch := make(chan result, 1)
	go func() {
		n, err := s.r.Read(p)
		ch <- result{n, err}
	}()
	select {
	case r := <-ch:
		return r.n, r.err
	case <-time.After(s.timeout):
		s.r.Close()
		<-ch
		return 0, fmt.Errorf("nothing arrived for %s", s.timeout)
	}
}

// safeRel turns an archive entry name into a relative path inside the
// destination, with the archive's own top folder taken off, or "" for an
// entry to skip. The name comes out of a downloaded file, so a path that
// climbs out (../) or starts at the root is skipped even though the archive
// was checked first.
func safeRel(name string, stripTop bool) string {
	name = strings.ReplaceAll(name, "\\", "/")
	if strings.HasPrefix(name, "/") || (len(name) > 1 && name[1] == ':') {
		return ""
	}
	parts := strings.Split(name, "/")
	if stripTop {
		if len(parts) < 2 {
			return ""
		}
		parts = parts[1:]
	}
	var keep []string
	for _, p := range parts {
		switch p {
		case "", ".":
			continue
		case "..":
			return ""
		}
		keep = append(keep, p)
	}
	return strings.Join(keep, "/")
}

// unzipTree unpacks a GitHub source zip into dir, without its top folder.
func unzipTree(archive, dir string) error {
	zr, err := zip.OpenReader(archive)
	if err != nil {
		return fmt.Errorf("%s is not a zip: %w", filepath.Base(archive), err)
	}
	defer zr.Close()
	for _, f := range zr.File {
		rel := safeRel(f.Name, true)
		if rel == "" || f.FileInfo().IsDir() {
			continue
		}
		if f.Mode()&os.ModeSymlink != 0 {
			continue // ComfyUI's tree has none; a link could point outside dir
		}
		target := filepath.Join(dir, filepath.FromSlash(rel))
		if err := os.MkdirAll(filepath.Dir(target), 0o755); err != nil {
			return err
		}
		rc, err := f.Open()
		if err != nil {
			return err
		}
		mode := os.FileMode(0o644)
		if f.Mode()&0o111 != 0 {
			mode = 0o755
		}
		out, err := os.OpenFile(target, os.O_CREATE|os.O_TRUNC|os.O_WRONLY, mode)
		if err != nil {
			rc.Close()
			return err
		}
		_, cerr := io.Copy(out, rc)
		rc.Close()
		if err := out.Close(); cerr == nil {
			cerr = err
		}
		if cerr != nil {
			return cerr
		}
	}
	return nil
}

// TreeDigest is the fingerprint of an unpacked tree: SHA-256 over each
// file's slash path and the SHA-256 of its contents, in path order. Folders
// are not counted, so it is the same whatever made them.
func TreeDigest(dir string) (string, int, error) {
	var files []string
	err := filepath.WalkDir(dir, func(p string, d os.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if d.Type().IsRegular() {
			rel, err := filepath.Rel(dir, p)
			if err != nil {
				return err
			}
			files = append(files, filepath.ToSlash(rel))
		}
		return nil
	})
	if err != nil {
		return "", 0, err
	}
	sort.Strings(files)
	h := sha256.New()
	for _, rel := range files {
		sum, err := sha256File(filepath.Join(dir, filepath.FromSlash(rel)))
		if err != nil {
			return "", 0, err
		}
		fmt.Fprintf(h, "%s\x00%s\n", rel, sum)
	}
	return hex.EncodeToString(h.Sum(nil)), len(files), nil
}

// extractUV takes the uv program out of its release archive into dir, and
// nothing else (uvx is not needed).
func extractUV(archive, dir string) (string, error) {
	name := "uv"
	if strings.HasSuffix(archive, ".zip") {
		name = "uv.exe"
	}
	target := filepath.Join(dir, name)
	write := func(r io.Reader) error {
		_ = os.Remove(target)
		out, err := os.OpenFile(target, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0o755)
		if err != nil {
			return err
		}
		_, cerr := io.Copy(out, r)
		if err := out.Close(); cerr == nil {
			cerr = err
		}
		return cerr
	}
	if strings.HasSuffix(archive, ".zip") {
		zr, err := zip.OpenReader(archive)
		if err != nil {
			return "", err
		}
		defer zr.Close()
		for _, f := range zr.File {
			if path.Base(strings.ReplaceAll(f.Name, "\\", "/")) != name || f.FileInfo().IsDir() {
				continue
			}
			rc, err := f.Open()
			if err != nil {
				return "", err
			}
			err = write(rc)
			rc.Close()
			if err != nil {
				return "", err
			}
			return target, nil
		}
		return "", fmt.Errorf("%s has no %s in it", filepath.Base(archive), name)
	}
	f, err := os.Open(archive)
	if err != nil {
		return "", err
	}
	defer f.Close()
	gz, err := gzip.NewReader(f)
	if err != nil {
		return "", err
	}
	defer gz.Close()
	tr := tar.NewReader(gz)
	for {
		h, err := tr.Next()
		if err == io.EOF {
			return "", fmt.Errorf("%s has no %s in it", filepath.Base(archive), name)
		}
		if err != nil {
			return "", err
		}
		if h.Typeflag == tar.TypeReg && path.Base(h.Name) == name {
			if err := write(tr); err != nil {
				return "", err
			}
			return target, nil
		}
	}
}
