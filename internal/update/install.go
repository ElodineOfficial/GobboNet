package update

import (
	"archive/zip"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"hash"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync/atomic"
	"time"
)

// Install stages, as /update/status reports them.
const (
	StageDownloading = "downloading"
	StageChecking    = "checking"
	StageInstalling  = "installing"
)

// stallTimeout is how long a download may receive nothing before it is given
// up on. A var so a test can shorten it.
var stallTimeout = 2 * time.Minute

// smokeTimeout bounds `<new program> version --json`. An AppImage has to be
// mounted first, which is the slow part.
const smokeTimeout = 90 * time.Second

// Stamp is what `gobbonet version --json` prints.
type Stamp struct {
	Build   string `json:"build"`
	Version string `json:"version"`
	Serial  int64  `json:"serial"`
	GOOS    string `json:"goos"`
	GOARCH  string `json:"goarch"`
}

// Of is the stamp as a Build.
func (s Stamp) Of() Build { return Build{Version: s.Version, Build: s.Build, Serial: s.Serial} }

// Installer downloads an offer, checks it and puts it in place.
type Installer struct {
	Client *http.Client
	// WorkDir holds a downloaded archive while the program is taken out of
	// it. The program itself is always written beside the file it replaces,
	// so that the last step is a rename on one filesystem.
	WorkDir string
	// Progress is told each stage, and bytes as they arrive. May be nil.
	Progress func(stage string, done, total int64)
	// Smoke runs the new program and reads its stamp. nil means RunStamp.
	Smoke func(ctx context.Context, path string) (Stamp, error)
}

// Installed is a finished install.
type Installed struct {
	Build Build
	// Old is where the replaced file was moved. It is removed the next time
	// GobboNet starts (CleanupOld), by which time the new one has run.
	Old string
}

func (in *Installer) progress(stage string, done, total int64) {
	if in.Progress != nil {
		in.Progress(stage, done, total)
	}
}

// Install puts offer in place of place.Path. Nothing is replaced unless every
// check passes (prepare): the download is the size and SHA-256 GitHub lists
// for the file, and the program from it starts here and reports the release
// number the release's tag names, which is newer than cur. A failure at the
// last step moves the old file back.
func (in *Installer) Install(ctx context.Context, cur Build, offer *Offer, place Place) (*Installed, error) {
	if offer == nil || offer.TargetKey == "" {
		return nil, errors.New("this release has no download for this platform")
	}
	if !place.CanInstall() {
		return nil, errors.New(place.Reason)
	}
	if offer.TargetKey != place.Target {
		return nil, fmt.Errorf("the download is for %s, and this is %s", offer.TargetKey, place.Target)
	}
	newPath := NewPathFor(place.Path)
	os.Remove(newPath)
	stamp, err := in.prepare(ctx, cur, offer, newPath)
	if err != nil {
		os.Remove(newPath)
		return nil, err
	}

	// Swap. A running program can be renamed on Windows (not deleted), and on
	// Linux the running one keeps its file open whatever its name.
	in.progress(StageInstalling, offer.Asset.Size, offer.Asset.Size)
	old, err := swap(place.Path, newPath)
	if err != nil {
		os.Remove(newPath)
		return nil, err
	}
	return &Installed{Build: stamp.Of(), Old: old}, nil
}

// Try does everything Install does but the swap: the download, its checks and
// a run of the program from it, in WorkDir, which is left as it was. For
// `gobbonet update check --download`, which shows what UPDATE NOW would
// install without installing it.
func (in *Installer) Try(ctx context.Context, cur Build, offer *Offer) (Stamp, error) {
	if offer == nil || offer.TargetKey == "" {
		return Stamp{}, errors.New("this release has no download for this platform")
	}
	if err := os.MkdirAll(in.WorkDir, 0o700); err != nil {
		return Stamp{}, fmt.Errorf("could not make %s: %v", in.WorkDir, err)
	}
	newPath := filepath.Join(in.WorkDir, "gobbonet-try")
	if strings.HasPrefix(offer.TargetKey, "windows-") {
		newPath += ".exe"
	}
	defer os.Remove(newPath)
	return in.prepare(ctx, cur, offer, newPath)
}

// prepare downloads offer, checks it, and writes the program from it to
// newPath, then runs it. An archive goes to WorkDir and is removed after; a
// program that is the asset itself (an AppImage) goes straight to newPath.
func (in *Installer) prepare(ctx context.Context, cur Build, offer *Offer, newPath string) (Stamp, error) {
	a := offer.Asset
	want := a.SHA256()
	if want == "" {
		return Stamp{}, fmt.Errorf("GitHub lists no SHA-256 for %s, so it was not downloaded", a.Name)
	}
	if a.Size <= 0 || a.Size > maxAssetBytes {
		return Stamp{}, fmt.Errorf("%s is %d bytes, which is not a size a GobboNet release file has", a.Name, a.Size)
	}
	// 1. Download.
	dest := newPath
	if offer.Member != "" {
		if err := os.MkdirAll(in.WorkDir, 0o700); err != nil {
			return Stamp{}, fmt.Errorf("could not make %s: %v", in.WorkDir, err)
		}
		dest = filepath.Join(in.WorkDir, "download.part")
		defer os.Remove(dest)
	}
	sum, err := in.download(ctx, a.URL, dest, a.Size)
	if err != nil {
		return Stamp{}, err
	}
	in.progress(StageChecking, a.Size, a.Size)
	if sum != want {
		return Stamp{}, fmt.Errorf("the download does not match the SHA-256 GitHub lists for %s (%s, expected %s), so it was thrown away", a.Name, short(sum), short(want))
	}

	// 2. Take the program out of the archive.
	if offer.Member != "" {
		if err := extract(dest, offer.Member, newPath); err != nil {
			return Stamp{}, err
		}
	}
	if err := os.Chmod(newPath, 0o755); err != nil {
		return Stamp{}, err
	}

	// 3. Run it. A program that will not start here, or that is not the
	// release the tag names, or not newer than this one, is not put in place.
	smoke := in.Smoke
	if smoke == nil {
		smoke = RunStamp
	}
	sctx, cancel := context.WithTimeout(ctx, smokeTimeout)
	stamp, err := smoke(sctx, newPath)
	cancel()
	if err != nil {
		return Stamp{}, fmt.Errorf("the new program would not start here: %v", err)
	}
	if stamp.GOOS != runtime.GOOS || stamp.GOARCH != runtime.GOARCH {
		return Stamp{}, fmt.Errorf("the new program is for %s/%s, and this is %s/%s", stamp.GOOS, stamp.GOARCH, runtime.GOOS, runtime.GOARCH)
	}
	got, ok1 := ParseBase(stamp.Version)
	tag, ok2 := ParseBase(offer.Version)
	if !ok1 || !ok2 || CompareBase(got, tag) != 0 || !strings.HasPrefix(stamp.Build, stamp.Version) {
		return Stamp{}, fmt.Errorf("release %s holds GobboNet %s, not %s, so it was not installed", offer.Tag, stamp.Build, offer.Version)
	}
	if !Newer(cur, stamp.Of()) {
		return Stamp{}, fmt.Errorf("the program in release %s is %s, which is not newer than this one (%s)", offer.Tag, stamp.Build, cur.Build)
	}
	return stamp, nil
}

// NewPathFor is where the new program is written before it is swapped in:
// beside the old one, so the swap is a rename on one filesystem. On Windows
// it keeps .exe last -- gobbonet.new.exe -- so that it can be run for the
// check before the swap like any program.
func NewPathFor(target string) string {
	if strings.EqualFold(filepath.Ext(target), ".exe") {
		return strings.TrimSuffix(target, filepath.Ext(target)) + ".new" + filepath.Ext(target)
	}
	return target + ".new"
}

// renameRetry is os.Rename, tried again for a few seconds when it fails for a
// reason other than a missing file: on Windows a virus scanner opens a new
// program file to look at it, and the file cannot be moved until it is done.
func renameRetry(from, to string) error {
	var err error
	for i := 0; i < 15; i++ {
		if err = os.Rename(from, to); err == nil || errors.Is(err, os.ErrNotExist) {
			return err
		}
		time.Sleep(200 * time.Millisecond)
	}
	return err
}

func short(sum string) string {
	if len(sum) > 12 {
		return sum[:12] + "..."
	}
	return sum
}

// swap moves path aside to path.old and newPath into its place, and moves it
// back if the second rename fails.
func swap(target, newPath string) (string, error) {
	old := target + ".old"
	if err := os.Remove(old); err != nil && !errors.Is(err, os.ErrNotExist) {
		// A .old still in use (Windows) cannot be removed; take another name.
		old = fmt.Sprintf("%s.old-%d", target, time.Now().UnixNano())
	}
	if err := renameRetry(target, old); err != nil {
		return "", fmt.Errorf("could not move the current program aside: %v", err)
	}
	if err := renameRetry(newPath, target); err != nil {
		if berr := renameRetry(old, target); berr != nil {
			return "", fmt.Errorf("could not put the new program in place (%v), and could not move the old one back (%v): it is at %s", err, berr, old)
		}
		return "", fmt.Errorf("could not put the new program in place: %v", err)
	}
	return old, nil
}

// CleanupOld removes what an earlier update left beside path: the program it
// replaced, and a download that never finished. It reports what it removed
// and what it could not; on Windows the replaced program may still be
// exiting.
func CleanupOld(target string) (removed, left []string) {
	if target == "" {
		return nil, nil
	}
	// Listed rather than globbed: a folder named "GobboNet [2]" is a pattern.
	var matches []string
	dir, base := filepath.Split(target)
	newBase := filepath.Base(NewPathFor(target))
	if entries, err := os.ReadDir(filepath.Clean(dir)); err == nil {
		for _, e := range entries {
			if n := e.Name(); n == newBase || n == base+".old" || strings.HasPrefix(n, base+".old-") {
				matches = append(matches, filepath.Join(dir, n))
			}
		}
	}
	for _, m := range matches {
		err := os.Remove(m)
		switch {
		case err == nil:
			removed = append(removed, m)
		case !errors.Is(err, os.ErrNotExist):
			left = append(left, m)
		}
	}
	return removed, left
}

// download fetches u into dest, refusing anything that is not exactly size
// bytes, and returns its SHA-256.
func (in *Installer) download(ctx context.Context, u, dest string, size int64) (string, error) {
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, u, nil)
	if err != nil {
		return "", err
	}
	setHeaders(req, "application/octet-stream")
	resp, err := in.Client.Do(req)
	if err != nil {
		return "", fmt.Errorf("the download could not start: %v", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("the download answered HTTP %d", resp.StatusCode)
	}
	if resp.ContentLength > 0 && resp.ContentLength != size {
		return "", fmt.Errorf("the download is %d bytes; GitHub lists %d", resp.ContentLength, size)
	}
	f, err := os.OpenFile(dest, os.O_CREATE|os.O_TRUNC|os.O_WRONLY, 0o600)
	if err != nil {
		return "", fmt.Errorf("could not write the download: %v", err)
	}
	h := sha256.New()
	var stalled atomic.Bool
	timer := time.AfterFunc(stallTimeout, func() { stalled.Store(true); cancel() })
	defer timer.Stop()
	pr := &progressReader{r: resp.Body, h: h, timer: timer, total: size, report: func(done int64) {
		in.progress(StageDownloading, done, size)
	}}
	n, err := io.Copy(f, io.LimitReader(pr, size+1))
	cerr := f.Close()
	if err != nil {
		if stalled.Load() {
			return "", errors.New("the download stalled: nothing arrived for two minutes")
		}
		return "", fmt.Errorf("the download failed: %v", err)
	}
	if cerr != nil {
		return "", fmt.Errorf("could not write the download: %v", cerr)
	}
	if n != size {
		return "", fmt.Errorf("the download is %d bytes; GitHub lists %d", n, size)
	}
	return hex.EncodeToString(h.Sum(nil)), nil
}

type progressReader struct {
	r      io.Reader
	h      hash.Hash
	timer  *time.Timer
	done   int64
	total  int64
	last   time.Time
	report func(int64)
}

func (p *progressReader) Read(b []byte) (int, error) {
	n, err := p.r.Read(b)
	if n > 0 {
		p.h.Write(b[:n])
		p.timer.Reset(stallTimeout)
		p.done += int64(n)
		if time.Since(p.last) > 200*time.Millisecond || p.done >= p.total {
			p.last = time.Now()
			p.report(p.done)
		}
	}
	return n, err
}

// extract copies member out of the ZIP at src into dest. The member must be a
// regular file no larger than a program file can be.
func extract(src, member, dest string) error {
	zr, err := zip.OpenReader(src)
	if err != nil {
		return fmt.Errorf("the download is not a readable ZIP: %v", err)
	}
	defer zr.Close()
	var found *zip.File
	for _, f := range zr.File {
		if f.Name == member {
			found = f
			break
		}
	}
	if found == nil {
		return fmt.Errorf("the download has no %s in it", member)
	}
	size := found.UncompressedSize64
	if !found.Mode().IsRegular() || size == 0 || size > maxMemberBytes {
		return fmt.Errorf("%s in the download is not a program file", member)
	}
	rc, err := found.Open()
	if err != nil {
		return err
	}
	defer rc.Close()
	out, err := os.OpenFile(dest, os.O_CREATE|os.O_TRUNC|os.O_WRONLY, 0o700)
	if err != nil {
		return fmt.Errorf("could not write the new program beside the old one: %v", err)
	}
	n, err := io.Copy(out, io.LimitReader(rc, int64(size)+1))
	cerr := out.Close()
	if err != nil {
		return fmt.Errorf("could not take the program out of the download: %v", err)
	}
	if cerr != nil {
		return cerr
	}
	if n != int64(size) {
		return fmt.Errorf("%s in the download is %d bytes, not %d", member, n, size)
	}
	return nil
}

// RunStamp runs `<program> version --json` and reads what it prints.
func RunStamp(ctx context.Context, program string) (Stamp, error) {
	return runStamp(ctx, program, nil)
}

func runStamp(ctx context.Context, program string, extraEnv []string) (Stamp, error) {
	cmd := exec.CommandContext(ctx, program, "version", "--json")
	cmd.Env = append(append(os.Environ(), "GOBBONET_BANNER_SHOWN=1"), extraEnv...)
	hideWindow(cmd)
	out, err := cmd.Output()
	if ctx.Err() != nil {
		return Stamp{}, errors.New("it did not answer in time")
	}
	if err != nil {
		var ee *exec.ExitError
		if errors.As(err, &ee) && len(ee.Stderr) > 0 {
			return Stamp{}, fmt.Errorf("%v: %s", err, strings.TrimSpace(string(ee.Stderr)))
		}
		return Stamp{}, err
	}
	// The last line: an AppImage's runtime may print before the program does.
	lines := strings.Split(strings.TrimSpace(string(out)), "\n")
	var s Stamp
	if err := json.Unmarshal([]byte(strings.TrimSpace(lines[len(lines)-1])), &s); err != nil || s.Build == "" {
		return Stamp{}, errors.New("it does not report its version (is it a GobboNet older than 1.8.0?)")
	}
	return s, nil
}
