package page

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"testing"
	"time"
)

// The page asks before there is anything to say. It once got null for the
// lines, and called a good installation stopped.
func TestProgressBeforeTheFirstLine(t *testing.T) {
	var j Job
	out, _ := j.Progress(map[string]any{"from": 0.0})
	if b, _ := json.Marshal(out); !strings.Contains(string(b), `"lines":[]`) {
		t.Errorf("got %s", b)
	}
}

func TestJob(t *testing.T) {
	var j Job
	wait, ended := make(chan bool), make(chan bool, 1)
	if !j.Start(func() error { j.Log("one"); <-wait; return errors.New("no") }, func() { ended <- true }) || j.Start(nil, nil) {
		t.Fatal("it runs once at a time")
	}
	wait <- true
	<-ended
	out, _ := j.Progress(map[string]any{"from": 1.0})
	if m := out.(map[string]any); j.State() != "failed" || m["error"] != "no" || len(m["lines"].([]string)) != 1 {
		t.Errorf("got %v", m)
	}
}

func TestOnlyItsOwnPageMayAsk(t *testing.T) {
	asked := 0
	url, err := Serve([]byte("<p>hi"), API{"x": func(map[string]any) (any, error) { asked++; return OK, nil }})
	if err != nil {
		t.Fatal(err)
	}
	c := http.Client{Timeout: 5 * time.Second, Transport: &http.Transport{}}
	do := func(method, u, host, body string) int {
		r, _ := http.NewRequest(method, u, strings.NewReader(body))
		if host != "" {
			r.Host = host
		}
		resp, err := c.Do(r)
		if err != nil {
			t.Fatal(err)
		}
		defer resp.Body.Close()
		_, _ = io.Copy(io.Discard, resp.Body)
		return resp.StatusCode
	}
	root := url[:strings.Index(url[7:], "/")+7]
	for _, c := range []struct {
		method, url, host, body string
		want                    int
	}{
		{"GET", url, "", "", 200}, {"GET", url + "look.css", "", "", 200}, {"POST", url + "api/x", "", "{}", 200},
		{"GET", url + "api/x", "", "", 400}, {"POST", url + "api/y", "", "{}", 400}, {"GET", url + "page.go", "", "", 404},
		{"GET", root + "/", "", "", 404}, {"POST", root + "/api/x", "", "{}", 404}, {"POST", url + "api/x", "evil.example", "{}", 404},
	} {
		if got := do(c.method, c.url, c.host, c.body); got != c.want {
			t.Errorf("%s %s (%s): %d, want %d", c.method, strings.TrimPrefix(c.url, root), c.host, got, c.want)
		}
	}
	if asked != 1 {
		t.Errorf("asked %d times", asked)
	}
}
