# ComfyUI step 3: the 🎨 button, typing ImageGen, and the ImageGen Button mod

Step 2 made pictures and kept them in the chat, but only from the browser's
console. Step 3 gives three ordinary ways to ask for one. All three make the
same picture: the chat model describes the moment, GobboNet has ComfyUI draw
it, and it is kept under the newest message (see CHANGELOG-1.8.4-comfyui-pictures.md).

- **The 🎨 button**, beside 💡 and 🔍. It shows while ComfyUI is switched on in
  CONFIG > Advanced > ComfyUI, and appears or goes as soon as that is saved
  (or when you come back to the page, if it was changed elsewhere). It pulses
  while a picture is being made; more than one can be made at a time.
- **Typing ImageGen.** A message that starts with ImageGen is not sent to the
  model: it asks for a picture instead. `ImageGen` alone draws the moment.
  `ImageGen` followed by words (`ImageGen Grub juggling mugs`) tells the model
  what the picture should show, and it still describes the people by their
  looks from the cards. Files waiting to be attached stay waiting. With
  ComfyUI switched off, the message stays in the box and a note says where to
  switch it on.
- **The community's ImageGen Button mod** (by LiuAnshan) calls
  `window.GobboNetImageGen.run()`, which GobboNet now has, so that mod works
  without the older Comfy UI Image Gen mod and without CORS. With it on, its
  button is the one shown and GobboNet's own 🎨 steps aside, so there is one
  button. Its "Generating…" label follows GobboNet's pictures.

The older **Comfy UI Image Gen** mod (by JoeyHarz) is no longer needed. If it
is still switched on, it takes ImageGen and `GobboNetImageGen` over as before
(it talks to ComfyUI itself, at its own address, and shows ComfyUI's link
rather than keeping the picture in the chat). Switching it off in MODS hands
them back to GobboNet.

For mods: `window.GobboNetImageGen` is `{ native: true, version, config:
{ trigger: "ImageGen" }, run(opts), makePicture(opts) }`. `run()` resolves to
true when a picture was kept. `opts` may hold `prompt` (used as it is, without
asking the model), `focus` (what to show, for the model), and `negative`.
`window.__GobboNetImageGenBusy` is true while a picture is being made.

No server change: the page uses step 2's `/comfy/picture`.
