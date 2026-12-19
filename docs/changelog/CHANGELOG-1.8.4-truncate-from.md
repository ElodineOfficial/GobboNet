# Characters — choose which messages leave a chat that is too long

## What was happening

When a chat outgrows a character's context, some messages have to leave it:
compressed into lore, or, with lore off, simply not sent. It was always the
oldest that went first, so the opening scene, the greeting and the first
answer that set everything up, was the first thing summarised away.

## The change

The character editor, under Context & Reply Length, has a new choice:
"When the chat is too long, take messages from":

- **The oldest first** (the default, and what every existing card keeps):
  nothing changes.
- **The middle, keeping the opening**: the chat's first two messages stay word
  for word, and messages are taken from just after them instead. The most
  recent turns are kept as before.

It applies in both places messages leave: the lore pass folds the stretch
after the opening (and the next pass carries on from where the last one
stopped), and with lore off the send-time trim drops from after the opening.
The opening is kept only while the two messages together use at most 15% of
the input budget; a bigger opening is treated like any other message, so it
cannot crowd out the rest of the chat. Messages already folded into lore stay
folded.

When the opening is kept, the lore block above the conversation is headed
"summary of the messages between the opening below and the most recent ones",
so the model reads it in the right place in the story. The "folded into lore"
divider now sits after the folded messages rather than above the kept
opening.

The lore pass's failure notes now say "older messages" rather than "oldest
messages", which is true either way.

Stored on the card as `truncateFrom` (`'oldest'` or `'middle'`). It is not
written into exported character card files, like the context budget fields
beside it; full backups carry it.

## Tests

`tests/test-truncate-from.mjs` runs the real `buildContextMessages` both ways,
with lore on and off, and checks the editor and default card wiring.
