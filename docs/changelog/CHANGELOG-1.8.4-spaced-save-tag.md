# Sync — a chat saved with spaced JSON is no longer refused its next message

Issue #75, reported by @Anke-Dragonsong.

## What was happening

Every chat on the server has a version tag, a hash of its bytes. A change to a
chat has to name the tag it is changing, and the server refuses it (412) if
the tag is out of date. The server stores chats compact, with no spaces
between JSON tokens, but two places hashed the bytes as they arrived instead:

- `PUT /state/threads/<id>` answered with the tag of the body as sent. A body
  with spaces or line breaks got a tag that no later read, append, replace or
  delete would ever compute, so the next message to that chat came back 412.
  A read-back, or a compact body, worked, which is what the report found.
- A whole-history upload (`PUT /state`) is stored exactly as sent. The first
  change to any one chat re-wrote the file compact, which moved the tag of
  every other chat too, so a device's next message to a chat nobody had
  touched could also come back 412.

No chat was lost either way: the client reconciles after a 412. It cost a
round trip and, in the worst case, a conflict prompt that had no reason to
appear.

## The change

`internal/state`: a chat's bytes are made compact when the file is read and
when a chat is saved, before any tag is computed (`compactJSON` in
`document.go`, used by `parseDocument` and `putThread`). The tag a save
answers with is now the tag the server checks next, and untouched chats keep
their tags when another chat changes. Text inside messages is a value and is
not touched; only the spacing between JSON tokens goes, which the file
already lost on its first patch.

## Tests

`internal/state/spacing_test.go`: a spaced new chat takes two appends with
the tags it was handed; a spaced replace takes a second replace and a delete
the same way; after a spaced whole upload, a message to one chat leaves the
other chat's tag good. All three failed before the change.
