package state

import (
	"net/http"
	"strings"
	"testing"
)

// #75: a chat written with insignificant whitespace must answer with the
// version token that the next append, replace or delete is checked against.

const spacedThread = `{
  "id": "spaced",
  "name": "Spaced",
  "messages": [
    { "role": "user", "content": "hello  there" }
  ]
}`

func TestSpacedPutReturnsTheTagTheNextAppendNeeds(t *testing.T) {
	sp := seed(t)
	put := send(t, sp, req{method: http.MethodPut, target: "/state/threads/spaced",
		body: spacedThread, headers: map[string]string{"If-None-Match": "*"}})
	if put.Code != http.StatusOK {
		t.Fatalf("PUT: got %d (%s)", put.Code, put.Body)
	}
	tag := put.Header().Get("ETag")
	if got := body(t, put)["etag"]; got != tag {
		t.Fatalf("body etag %v differs from header %q", got, tag)
	}
	if read := etagFor(t, sp, "spaced"); read != tag {
		t.Fatalf("PUT answered %s, a read-back gives %s", tag, read)
	}
	app := send(t, sp, req{method: http.MethodPost, target: "/state/threads/spaced/append",
		body: `[ { "role": "assistant", "content": "hi" } ]`, headers: map[string]string{"If-Match": tag}})
	if app.Code != http.StatusOK {
		t.Fatalf("append with the PUT's tag: got %d, want 200 (%s)", app.Code, app.Body)
	}
	// And the append's own tag is good for the one after it.
	next := app.Header().Get("ETag")
	app2 := send(t, sp, req{method: http.MethodPost, target: "/state/threads/spaced/append",
		body: `[{"role":"user","content":"again"}]`, headers: map[string]string{"If-Match": next}})
	if app2.Code != http.StatusOK {
		t.Fatalf("second append: got %d, want 200 (%s)", app2.Code, app2.Body)
	}
	// The text inside a message is a value, not whitespace: it is kept.
	if got := readDoc(t, sp); got.find("spaced") < 0 {
		t.Fatal("thread missing after appends")
	}
	get := send(t, sp, req{method: http.MethodGet, target: "/state/threads/spaced"})
	if want := `"hello  there"`; !strings.Contains(get.Body.String(), want) {
		t.Fatalf("message text changed: %s", get.Body)
	}
}

func TestSpacedReplaceThenReplaceAgain(t *testing.T) {
	sp := seed(t)
	tag := etagFor(t, sp, "alpha")
	spaced := `{ "id": "alpha", "messages": [ { "role": "user", "content": "x" } ] }`
	put := send(t, sp, req{method: http.MethodPut, target: "/state/threads/alpha",
		body: spaced, headers: map[string]string{"If-Match": tag}})
	if put.Code != http.StatusOK {
		t.Fatalf("PUT: got %d (%s)", put.Code, put.Body)
	}
	again := send(t, sp, req{method: http.MethodPut, target: "/state/threads/alpha",
		body: spaced, headers: map[string]string{"If-Match": put.Header().Get("ETag")}})
	if again.Code != http.StatusOK {
		t.Fatalf("second PUT with the first one's tag: got %d (%s)", again.Code, again.Body)
	}
	del := send(t, sp, req{method: http.MethodDelete, target: "/state/threads/alpha",
		headers: map[string]string{"If-Match": again.Header().Get("ETag")}})
	if del.Code != http.StatusOK {
		t.Fatalf("DELETE with the PUT's tag: got %d (%s)", del.Code, del.Body)
	}
}

// A whole-history upload keeps the client's spacing on disk. The tags a
// device reads for its chats must survive a patch to some other chat.
func TestPatchingOneChatLeavesOtherTagsAlone(t *testing.T) {
	sp := statePath(t)
	doc := `{ "threads": [
	  { "id": "one", "messages": [ { "role": "user", "content": "a" } ] },
	  { "id": "two", "messages": [ { "role": "user", "content": "b" } ] }
	] }`
	if rec := send(t, sp, req{method: http.MethodPost, target: "/state", body: doc}); rec.Code != http.StatusOK {
		t.Fatalf("upload: got %d (%s)", rec.Code, rec.Body)
	}
	one, two := etagFor(t, sp, "one"), etagFor(t, sp, "two")
	if rec := send(t, sp, req{method: http.MethodPost, target: "/state/threads/one/append",
		body: `[{"role":"assistant","content":"c"}]`, headers: map[string]string{"If-Match": one}}); rec.Code != http.StatusOK {
		t.Fatalf("append to one: got %d (%s)", rec.Code, rec.Body)
	}
	if rec := send(t, sp, req{method: http.MethodPost, target: "/state/threads/two/append",
		body: `[{"role":"assistant","content":"d"}]`, headers: map[string]string{"If-Match": two}}); rec.Code != http.StatusOK {
		t.Fatalf("append to two with the tag read before one was patched: got %d (%s)", rec.Code, rec.Body)
	}
}
