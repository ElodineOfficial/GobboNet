# ComfyUI step 2: pictures made from the chat, kept in the chat

Asked for on 13 December 2026: "We need to start making images save in chat."

A picture is made for the chat on screen in three moves:

1. The chat model writes a short picture prompt from the character's and
   persona's descriptions and the last six messages. It describes how people
   and places look rather than naming them, since the picture model knows no
   one by name. A prompt can also be given directly, and then the model is not
   asked.
2. GobboNet hands the prompt to ComfyUI with the workflow in use (the built-in
   one, or the user's own from step 1) and a new seed, starting its own
   ComfyUI first if it is not running. The page never talks to ComfyUI
   itself, so phones work and nothing needs CORS.
3. The finished picture is compressed in the browser (WebP, at most 2048 px
   on its long side, JPEG where WebP is missing, the original if that is
   smaller) and kept as an attachment under the newest message of that chat.
   It is saved, synced and exported with the chat like any attachment, and it
   is never sent to the model, so the chat's context does not change.

While it is made, a placeholder under the message says where it stands
(starting ComfyUI, waiting in ComfyUI's queue, making it, seconds taken) with a
STOP button. A picture finished while you are in another chat shows a toast
that opens that chat. If something goes wrong, a toast says what, in a
sentence: out of graphics memory, a node missing from the workflow, no model
installed, and so on.

Under each picture: click it to open it full size, **Prompt** shows the
prompt, seed, model, size and time taken, **SAVE** downloads it and
**REMOVE** takes it out of the chat (after asking). The original stays in
ComfyUI's output folder.

A picture can't be started while a reply is being written in that chat, or in
a chat with no messages yet. Up to three can be under way at once.

In this step a picture is started with `comfyMakePicture()` from the browser's
console. The 🎨 button, typing ImageGen, and `window.GobboNetImageGen.run` for
the ImageGen Button mod come in step 3.

Server: `POST/GET/DELETE /comfy/picture` and `GET /comfy/picture/image` (see
docs/GO_SERVER.md). A picture in progress keeps GobboNet's ComfyUI from
standing down. Pictures still being made are stopped when GobboNet stops.
