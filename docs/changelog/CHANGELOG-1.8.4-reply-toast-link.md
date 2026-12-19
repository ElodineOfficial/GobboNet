# Chats — the "reply finished" popup opens that chat

## What was happening

Replies keep running when you move to another chat. When one finished
elsewhere, the only sign was the sidebar preview changing; after a reload, a
toast said "Reply finished while you were away" but clicking it did nothing,
because the header toast let every click pass through to the page under it.

## The change

When a reply finishes in a chat you are not looking at, a green toast says
`Reply finished in "<chat>" — click to open`. Clicking it (or Tab to it and
Enter) opens that chat at the bottom, where the new reply is. It stays up
for 8 seconds.

- It covers every way a reply can finish off-screen: a normal send, a
  regenerate or continue, and a reply that was re-attached after a reload.
- The toasts shown after a reload ("Reply finished while you were away",
  "Still generating in ... re-attached") open their chat too, when it is not
  the one on screen.
- Nothing is shown for the chat you are in, or for a reply that errored or
  was stopped. A reply a smart cap ended on purpose counts as finished.
- It works from the landing page as well. A chat deleted since the toast
  went up is simply not opened.
- Every other toast is unchanged: clicks pass straight through it, as before.
  Only a showing toast that names a chat takes clicks, and it stops as soon
  as it fades or another toast replaces it.

## Tests

`tests/test-reply-toast-link.mjs` runs the real toast and notifier against a
stand-in element and checks the call sites, the CSS and the key handler.
