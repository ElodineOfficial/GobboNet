# 1.8.5: a picture of any message, yours too

## What changed

While ComfyUI is switched on (CONFIG > Advanced > ComfyUI), every message
in the chat has **🎨 Picture** among its buttons, beside Branch, Edit, Copy
and Del. It is on your own messages as much as the character's.

- **What it draws.** That one message, with the character card: the model
  reads the card's Personality (up to 2000 characters), your persona's
  description (up to 600) and the message itself (up to 2400), and writes
  the picture's prompt from those alone. The rest of the chat stays out, so
  the picture shows what that message says, with everyone looking as their
  descriptions say.
- **Your messages.** A message of yours is drawn as yours: the model is
  told you wrote it, with your persona's looks, and {{user}} and {{char}}
  are filled in.
- **Group chats.** A character's message is drawn with that character's own
  card, and a message of yours with the persona you wrote it as.
- **Where it goes.** Under that message, not the newest one, with Prompt,
  SAVE and REMOVE, and STOP while it is made, as before. It is marked as
  drawn from its message (`basis: "message"` on the attachment).
- **Unchanged.** 🎨 Make a picture in the ▲ menu, a message starting
  ImageGen, and the ImageGen Button mod still draw the moment from the
  story so far and put it under the newest message. Pictures are never sent
  to the model.

The buttons come and go when ComfyUI is switched on or off, without a
reload. They are hidden while a reply is written, like the others.

The Informant's notes say where the new button is; press UPDATE on its tile
in DEFAULT CHARACTERS to get them.

## Files

- js/32-pictures.js: `pictureCanMake`, `pictureOfMessage(i)`; a message to
  draw (`only`) in `pictureBuildPromptMessages` and
  `pictureAskModelForPrompt`; `basis: 'message'` in `comfyMakePicture`;
  `pictureShowButton` redraws the chat when ComfyUI is switched on or off.
- js/13-dashboard.js: the 🎨 Picture action on user and AI messages.
- default-characters.json (Informant), README.md: the new button.
- tests/test-pictures.mjs: section H.
