# ComfyUI step 4: pause the chat model while a picture is made

A new setting in CONFIG > Advanced > ComfyUI: **Pause the chat model while a
picture is made**. It is off unless you tick it (`comfyui_pause_chat` in
`config.toml`).

With it on, GobboNet unloads the chat model just before ComfyUI starts on a
picture, so ComfyUI has all of the graphics card's memory. That helps with
bigger picture models (SDXL, Flux) or a card that cannot hold both at once.

- The picture waiting in the chat says "chat model paused" while it is made.
- Nothing reloads the chat model when the picture is done. Your next message
  does, as after an idle stand-down.
- A message sent while a picture is still being made waits for the picture.
  The status at the top says "Waiting for ComfyUI to finish the picture,
  then reloading the model". Then GobboNet asks ComfyUI to unload its own
  models, so the chat model gets the memory back, and loads it.
- A chat model that is busy (writing a reply, loading, or switching models)
  is never stopped for a picture. The picture is made beside it, as with the
  setting off.
- The 🎨 button and ImageGen ask the chat model to describe the picture
  first, so with the setting on, each picture after the first reloads the
  chat model for that description, then pauses it again. That is the price
  of giving ComfyUI the whole card.
- It does nothing when GobboNet is not running the chat model itself (remote
  mode). The setting's note says so there.

For the server's side, see *Pausing the chat model* in docs/GO_SERVER.md.
