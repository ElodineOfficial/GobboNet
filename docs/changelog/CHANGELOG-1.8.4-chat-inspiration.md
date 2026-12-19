# Chat inspiration: ideas for your next message (issue #80)

## What was asked

@erik1083, in issue #80: "An inspiration system based on {{user}}'s persona
and the current chat", that allows "edits before sending", "maybe 3 short
actions and replies", on by default for everyone, and sending nothing off the
PC.

## What was happening

Nothing helped with a blank message box. The only way to get the model to
suggest a next line was to ask it in the chat, which adds the question and
its answer to the conversation.

## The change

- A 💡 button sits beside the message box (`#inspire-btn`, `chat.html`). It
  asks the loaded model for three ideas for the next message, written as the
  active persona: something to say, something to do, or both, in the style
  the chat has been written in. They appear in a tray above the message box
  (`#inspire-tray`).
- Picking an idea puts it in the message box, or after what is already
  there, to edit. Nothing is sent until Send is pressed. MORE IDEAS asks
  again; the × or Escape closes the tray.
- What the model reads: the persona's name and description, the chat's lore,
  and the last 12 messages (archived ones left out), cut to fit the engine's
  context. In a group chat the members are named. It is its own short prompt
  (`inspireBuildMessages`), not `buildContextMessages()`, so asking for ideas
  never starts a lore pass or archives a message.
- The request goes to this PC's engine only (`LLAMA_URL`), with thinking
  switched off as the group DM does, and is never searched on the web or
  stored. It never runs beside a reply: the button is refused while one is
  being written, sending a message closes the tray and cancels an unfinished
  request, and the tray closes when a reply starts or another chat is shown.
- The tray is real buttons in a labelled group, with a status line a screen
  reader reads out. The ideas are the model's text, so they pass through
  `escapeHtml()` and are never put into an inline handler.

Files: `js/30-inspire.js` (new, loaded last), `chat.html`, `js/10-chat.js`
(`sendMessage` closes the tray), `js/13-dashboard.js` (`updateInputState`
calls `inspireSync`), `css/04-chat.css`, `css/10-responsive.css`,
`css/11-panels.css`, AGENTS.md, docs/INDEX.md, CONTRIBUTORS.md.

There is no setting to hide the button; the issue asked for it on for
everyone.

## Tests

`tests/test-inspire.mjs` (52 checks): reading the model's answer (numbered,
bulleted, labelled, quoted, repeated, runaway and empty answers); what the
model is asked; one request end to end against a fake engine (three ideas,
picking fills the box and sends nothing, closes on a chat change and on a
reply, refused while a reply is written, engine errors, escaping, closing
mid-request); and the wiring.

Not run against a real model in a browser here; the console snippet that
came with this change does that.
