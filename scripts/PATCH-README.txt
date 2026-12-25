GobboNet 1.8.5

1.8.5 is 1.8.4 with the changes below. Coming from 1.8.3 or earlier,
everything under GOBBONET 1.8.4, GOBBONET 1.8.3, GOBBONET 1.8.2,
GOBBONET 1.8.1 and GOBBONET 1.8.0 further down is new to you as well.
Details for each change are in docs/changelog/CHANGELOG-1.8.5-*.md, 1.8.4's
in docs/changelog/CHANGELOG-1.8.4-*.md, 1.8.3's in
docs/changelog/CHANGELOG-1.8.3-*.md, and 1.8.2's in
docs/changelog/CHANGELOG-1.8.2-*.md.

NEW IN 1.8.5
- GobboNet for Mac. GobboNet-1.8.5-mac.dmg is one download for Apple
  silicon and Intel, macOS 13.3 or newer. The installer has the Windows
  installer's look and pages. GobboNet then has a Dock icon: click it for
  the chat, quit it to stop everything. The model list goes by the Mac's
  own memory and says which model suits it, Open at Login is in the
  GobboNet menu, and so is an uninstaller that asks before it touches your
  models. On Apple silicon models run on the Mac's graphics; on an Intel
  Mac they run on the processor, so pick a small one. It is the first
  release for Mac, so please report what you find. MAC-START-HERE.md is
  the guide.
- Replies read aloud. CONFIG > Advanced > Voice: SET UP KOKORO says what
  it downloads (about 200 MB) and the space it needs (about 440 MB), then
  sets up Kokoro, a small voice model that runs on the PC's processor, in
  GobboNet's own folder. It needs no graphics card, takes no memory from
  the chat model or ComfyUI, and sends nothing anywhere. Pick a voice (41,
  in seven languages), a speed, and whether the whole reply is read or only
  the words in quotation marks; CONFIG's SAVE saves these with everything
  else, and they stay after a restart. 🔊 Listen, in the ▾ menu on a character's
  reply, reads that reply; Read replies aloud in the ▲ menu reads each new
  reply as it finishes (off until you switch it on, on that device only).
  Each character card can choose its own voice in the card editor.
- BROWSE CARDS. CAST > BROWSE CARDS shows AI Character Cards or Character
  Tavern, your pick, in a window inside GobboNet, with tabs to switch.
  Download a card with the site's own button, then drop it on the bar
  under the window or press IMPORT CARD; REVIEW IT opens it in the editor.
  It is the site itself, with its own sign-in and rules; GobboNet sends
  nothing to it and loads it only while the window is open.
- Picture presets. CONFIG > Advanced > ComfyUI > Workflow is now a list:
  the built-in workflow and four ready-made presets, each optional. Fast
  SDXL (4 steps) and Fast SD 1.5 (LCM, fine on small cards and the CPU)
  add a small speed-up file to a starter model; FLUX.2 klein 4B (about
  8 GB of graphics memory) draws better pictures and lettering; Z-Image
  Turbo (about 12 GB) is the most lifelike. Pick one and press SAVE:
  GobboNet downloads what it lacks into its own ComfyUI, checking every
  file, with a bar and STOP DOWNLOADING. Each says how much it downloads,
  whether your card is big enough and its licence. With your own ComfyUI
  the list shows which file goes in which models folder. MORE WORKFLOWS
  opens ComfyUI's template library; your own upload stays in the list.
- A picture of any message. While ComfyUI is on, every message, yours too,
  has 🎨 Picture in its ▾ menu. It draws that one message with the
  character card and your persona's description.
- Write a picture's prompt from, in CONFIG > Advanced > ComfyUI: the
  character, your persona and the message (the default, as before), or
  only the message, which leaves the cards out and draws just what the
  message says. SAVE at the bottom of CONFIG saves it.
- Stopping and restarting on Linux and macOS. Closing GobboNet's terminal,
  logging out or kill -QUIT used to end GobboNet and leave the chat model,
  ComfyUI and Kokoro running on the graphics card. Now they stop first, as
  with Ctrl+C. New commands: gobbonet stop and gobbonet restart, from any
  terminal (./gobbonet stop in the ZIP's folder, ./GobboNet-*.AppImage stop
  for the AppImage), for a GobboNet in the background or started from the
  menu. Restart keeps the same window or launcher.
- RESTART in CONFIG > Basics restarts GobboNet the same way from its own
  page, on the PC it runs on; the page reloads when it is back.
- THEMES in MODS: seven looks from GobboNet's theme contest come with
  GobboNet, so they install with one click and no download. They are
  listed in the viewers' ranking: 1st DaeNight (Palette // Rainbow
  Connection with a colour picker, Gobbo Glamour, a theme maker, and Steal
  Your Heart); a three-way tie for 2nd, Larck Drakengold (Game Boy),
  Roguetinkerer (Light Mode) and Cringe (Sidebar Overhaul); 3rd Cyrus
  (Gobbo Nosferatu). Each was checked for anything unsafe and fitted to
  1.8.5 where it needed it (the ▲ menu, CONFIG's new sections, phones).
  None of them loads anything from the internet: Gobbo Glamour's Google
  Fonts were swapped for fonts already on your device. An installed theme
  has its own switch under YOUR MODS; switch one off before trying
  another.
- MODS folds like CONFIG: every section (YOUR MODS, THEMES, ENDORSED MODS,
  STYLESHEETS, SCRIPTS, CUSTOM MACROS, LOADED EXTENSIONS) opens and closes
  from its heading and stays the way you left it on that device. LOADED
  EXTENSIONS starts closed.
- ENDORSED MODS rows no longer each have a "More about it" link: they all
  went to the extras page, which OPEN THE EXTRAS PAGE already opens.
- The character and persona lists fit a phone. The folder button is now a
  small folder ▾ at the end of each row, after Del, and drops down the
  folder list (no folder, each folder, a new one), like a message's ▾. On
  a phone the buttons sit on their own line under the name.
- CREDITS at the bottom of ABOUT: a section that opens and closes like
  CONFIG's, thanking everyone who has helped build GobboNet, by name.
- Gob Ross, a new default character for pictures. He knows how ComfyUI
  works in GobboNet: setting it up, which workflow suits your graphics
  card, sharing the card with the chat model, prompts and the common
  errors, and says so when something is not in his notes. Add him from
  DEFAULT CHARACTERS on the home screen.
- Tidier message buttons. A message's row keeps Edit, Copy, Del (and
  Reroll and ◀ ▶ where they apply); ⑂ Branch, 🎨 Picture and 🔊 Listen
  are in a small ▾ menu at the end of the row. It drops down, or opens up
  when there is no room below, and works from the keyboard.
- One SAVE in CONFIG. SAVE at the bottom of CONFIG now saves the Voice
  and ComfyUI boxes with everything else; SAVE VOICE and SAVE COMFYUI are
  gone. Both are kept in config.toml, so they stay after a restart, and
  only the PC GobboNet runs on can change them. TEST is still beside
  ComfyUI to try it at once. A phone or another device can pick its own
  voice and speed there; SAVE keeps them in that device's browser.
- The buttons beside the message box fold into one menu: ▲ beside SEND
  holds 💡 ideas, 🎨 Make a picture and 🔍 Web search (with ON or OFF).
- The Gobbonet Informant knows 1.8.4 and 1.8.5: ComfyUI, its presets and Gob Ross,
  folders in CAST, 💡, the editor's Standard and Advanced, voice and BROWSE
  CARDS. If you
  added it before, its tile on the home screen says UPDATE.
- CONTRIBUTORS.md adds the people whose reports and pull requests shaped
  1.5.8 through 1.7.9 and who were missing from it.

FIXED IN 1.8.5
- Approved mods never reached MODS. BROWSE ENDORSED MODS asked
  goblincorps.com for a list that was never put up. It now reads
  catalog.json, the list the extras page shows, and INSTALL takes each
  mod's text from it, with nothing else downloaded.
- After CHECK FOR UPDATES and RESTART NOW, the new AppImage ran the old
  one's engine until GobboNet was closed and opened again. It now takes its
  own engine as it starts; gobbonet doctor says when one is left over.
- On Linux, Ctrl+C in GobboNet's terminal left the chat model running on the
  graphics card, and closing the terminal sometimes did, when GobboNet was
  started with the gobbonet command (the packages and the zip) or the
  AppImage. Older releases do this too. If yours did: pkill llama-server.
- Uninstalling left things behind: GobboNet's own ComfyUI with every picture
  it drew from your chats, Kokoro, your mods, and a few small files. The
  Windows uninstaller and gobbonet uninstall remove them now. The question
  about downloaded models covers ComfyUI's picture models too, and No keeps
  both. A ComfyUI you installed yourself is never touched. If you uninstalled
  1.8.4 after setting ComfyUI up, what it left is in the comfyui folder in
  .local/share/gobbonet in your user folder, and you can delete it.
- The version is 1.8.5 everywhere: the page, the program, ABOUT, the
  installer and the packages. The engine is still llama.cpp b12977.
- On a phone, inside a chat, the status words at the top right (for
  example STANDING DOWN), the dot and the lock ran off the right edge. The
  model picker now gives up room first, the MODEL word is hidden there,
  and the status words may take two short lines. The empty message box
  shows "Type your message..." on one line instead of "Type your".

GOBBONET 1.8.4

NEW
- Pictures with ComfyUI. CONFIG > Advanced > ComfyUI: SET UP COMFYUI shows
  what it will download for your graphics card, then downloads and sets up
  ComfyUI, PyTorch and a starter model into GobboNet's own folder, and
  starts and stops it for you. Or point GobboNet at a ComfyUI you already
  run. Then the 🎨 button by the message box, or a message that starts
  with ImageGen, has the chat model describe the moment and ComfyUI draw
  it. Pictures are kept in the chat, under its newest message, and are
  saved, synced and exported with it. The community's ImageGen Button mod
  works with it, and the older Comfy UI Image Gen mod is no longer needed.
  A new setting can pause the chat model while ComfyUI draws, to give it
  the graphics card's memory; the next message reloads it.
- Folders for characters and for personas. CAST has + FOLDER beside
  CHARACTERS and PERSONAS, a Folder button on each card, and dragging into
  and between folders. The home screen's list of your characters shows the
  same folders.
- A character can choose what leaves a chat that is too long: the oldest
  messages first, as before, or the middle, keeping the chat's opening.
  The character editor, under Context & Reply Length.
- 💡 beside the message box asks the model for three ideas for your next
  message, written as your persona; pick one to edit before sending
  (issue #80).
- The character editor folds into Standard, open, and Advanced, folded,
  whose heading says what in it is switched on. CONFIG's sections fold
  from their headings too, and search opens the one with a match.
- Qwen 4 runs: the engine is now llama.cpp b12977 (stable v1.1.1). Qwen 4
  is recognised, thinks by default, and the thinking switch on a card turns
  it off. An install that kept the old engine says it needs a newer one
  and how to get it (see the update steps below).
- Keyboard and screen reader access: chats, folders, characters and
  personas open from the keyboard, focus you can see, a name a screen
  reader can say for every control, panels that behave as dialogs, and
  file buttons you can reach from the keyboard (PRs #77, #78 and #79, from
  Dae).
- The RAG Storybook's "?" note ends with a worked example.

FIXED
- A chat saved with spaced-out JSON was refused its next message, with the
  chat said to have changed elsewhere (issue #75). The PC now reads and
  saves every chat in one compact form, so its version tag stays the same.
- The "reply finished" popup opens the chat that finished. Before, clicking
  it did nothing.
- Standing down no longer looks like a fault. The model being unloaded to
  free memory shows as "Standing down" with a hollow blue dot, reloading as
  "Loading model...", and only a real fault as offline.
- The UNDO popup can be swiped away, or closed with its x, without undoing
  anything; Ctrl+Z still undoes.
- The version is 1.8.4 everywhere: the page, the program, ABOUT, the
  installer and the packages. The Gobbonet Informant says 1.8.4; if you
  added it before, its tile on the home screen says UPDATE.

GOBBONET 1.8.3

NEW
- DATA > RECOVER. The PC keeps every chat deleted from a history for 7
  days, whatever deleted it, and a copy of the whole history from each of
  the last 3 days it changed. PUT BACK returns a chat to the PC and to
  every device; LOOK FOR MISSING CHATS finds what a daily copy has that the
  history lost. A chat you have again comes back beside it, never in its
  place. DELETE FOREVER and EMPTY remove kept chats for good. Kept chats
  are encrypted with your history, and gobbonet uninstall removes them.

FIXED
- Chats could vanish from every device at once. A page left before it had
  read its chats back from the browser -- a big history on a phone takes
  seconds -- told the PC to delete every chat it remembered syncing, and
  each device then dropped its own copy. A page now sends nothing until it
  has loaded; only a chat you delete is ever deleted, never one that is
  merely missing; and a device drops a chat only when the PC says somebody
  deleted it -- any other missing chat it puts back.
- A file an older release left behind can no longer stop GobboNet building.
  Extracting a zip over a folder or checkout cannot delete anything, so the
  five update-signing files 1.8.2 removed stayed in GitHub's tree, and
  go build stopped on them there. They come back as empty files that replace
  an old copy; scripts/removed-files.txt lists every file a release took
  out; the tests pass over a leftover and make-zip.sh leaves it out of the
  zip; and bash scripts/remove-stale-files.sh deletes the ones still around.
- The version is 1.8.3 everywhere: the page, the program, ABOUT, the
  installer and the packages. The Gobbonet Informant knows 1.8.3 and DATA >
  RECOVER; if you added it before, its tile on the home screen says UPDATE.

GOBBONET 1.8.2

NEW
- Web search without Ollama. The magnifier by the message box looks things
  up on Wikipedia, with no key and no account, or on the whole web through
  a SearXNG of your own (docs/SEARXNG.md sets one up in a few minutes).
  CONFIG > Characters & Chat > Web Search chooses which, and TEST tries it.
  What leaves the PC is the search alone: for Wikipedia, the key words of
  the message you just sent, with nothing about you. Whole articles go to
  the model, as much as its context holds, and the results under your
  message show everything it was given. Ollama's search is no longer free:
  a saved Ollama key is deleted the first time 1.8.2 opens, which it says
  once.
- Eight models in Add a Model and in launch.bat's menu, each pinned by
  SHA-256: Gemma 4 E2B and 12B, Ministral 3 14B, Qwen3.8 27B, Muse Glimmer
  30B, GLM-4.7-Flash 30B-A3B MoE, and two roleplay finetunes, Rocinante-X
  12B and Cydonia 24B v4.3.
- OLDER MODELS. Six models from earlier releases (Mistral 7B, DeepSeek-R1
  8B, Command R 7B and 35B, Phi-4 and Qwen3-Coder) are listed apart: under
  OLDER MODELS in Add a Model, after typing O in launch.bat's menu, and in
  a closed Older models group in the Linux setup. They download and run as
  before, and typing one's number in launch.bat works without O. Nothing
  was removed: 24 models in all.
- Recommendations: a 12 GB card is offered Gemma 4 12B, and a PC with no
  GPU Gemma 4 E2B.
- The engine is llama.cpp b12774, its stable v1.1.0, which fixes a request
  that could hang the old one. An engine already installed is kept; see
  the update steps below.
- The OpenSSL 3 that the zips and the AppImage carry for a system without
  one (Fedora 45 and later) is Ubuntu's 3.0.2-0ubuntu1.31, its security
  update of 26 November 2026, in place of 1.8.1's .30, which Ubuntu no
  longer serves.

FIXED
- Lore System stopped when you switched tabs or apps, locked the phone or
  Chrome put the tab to sleep, and the messages it was summarising were
  dropped without a summary. The summary now runs on the PC, as a reply
  does, and carries on while you are away. Its time limit counts from when
  the model is ready, and one that is interrupted loses nothing: the next
  message tries again.
- A message, or a reply as it came in, could be lost when you switched apps
  or locked the phone: each was saved a moment later, and that moment might
  not come. Your message is now saved the instant you send it, whatever is
  unsaved is saved whenever the page goes out of sight, and a reply stays
  on the PC until it is saved on your device. A reply that never got
  started shows REPLY NOW under your message. A scheduled message whose
  time passed while the page was asleep is sent when it wakes, once, and
  not if another device already sent it.
- Gemma 4 E2B, E4B and 12B were shown and run as Gemma 3, because they take
  as much context as Gemma 3. They are named by what the file says now.
- Long chats with Gemma 4 31B or Qwen3.6 35B failed: the page planned them
  at 16K tokens for an engine started at 8K. It now plans for the context
  the engine was started with, for every model.
- gobbonet engine install failed on Linux: it asked GitHub for a .zip, and
  llama.cpp publishes its Linux builds only as .tar.gz.
- Add a Model showed the model list at goblincorps.com, last updated in
  August 2026 with 10 models, instead of the newer list GobboNet ships with.
  The online list now says which version it was made for, and when the
  shipped list is newer, Add a Model shows that one and says so.
- CHECK FOR UPDATES never found anything. 1.8.0 and 1.8.1 installed a
  release only if it carried an update file signed with a key built into
  them, and no release did, so the button always said you had the newest
  GobboNet. From 1.8.2 it takes GobboNet's own releases on GitHub
  (ElodineOfficial/gobbonet) as they are, with nothing signed: the download
  must be the file GitHub lists, matching the SHA-256 GitHub works out for
  it, and the program in it must start and be the version the release says,
  higher than yours. Only a higher version is ever offered; a fix comes as a
  new number. 1.8.0 and 1.8.1 still look for the signed file, so update them
  to 1.8.2 by hand once; from then on the button works.

GOBBONET 1.8.1

FIXED
- On Fedora 45 and later, the AppImage's and the ZIP's engine did not
  start: it needs OpenSSL 3, and those Fedoras ship OpenSSL 4 with 3 as a
  separate package, openssl3-libs, which an AppImage or a ZIP cannot install.
  The launcher blamed the GPU build and fell back to nothing. Both now carry
  OpenSSL 3 (Ubuntu 22.04's, the system the engine is built on, pinned by
  SHA-256 like the engine) and use it only when the system has none, so there
  is nothing to install first; installing openssl3-libs makes them use the
  system's again. gobbonet doctor and CONFIG > Performance say which.
- Web search (the magnifier by the message box) switched on for every
  device once one device switched it on: it was stored with the chats and
  synced, so a phone that never touched it searched the web with each
  message, its button lit only after a reload. The switch now belongs to
  each browser, like the search key: off until it is switched on there.
  After updating it is off everywhere; switch it on again where you want it.
- The Files button (the page icon in the top bar) showed on every screen,
  even with nothing to open. It shows only in a chat that has files, with
  how many, and stays while the Files panel is open until you close it.
- Lore System could store an entry of a word or two ("He left.", "Battle
  continues"), which said nothing and was fed back as fact on every later
  turn. An entry of three words or fewer is now thrown away and written
  again, up to twice more; if it is still that short, nothing is stored and
  the Lore notice in the chat says why. SKIP, the model's way of saying
  nothing happened, is not affected.
- On Linux, setup run again within about a minute of closing GobboNet said
  its port was in use ("[Errno 98] Address already in use") when it was
  free: the connections a closed GobboNet leaves behind for a minute were
  enough to fail setup's check, though not GobboNet itself. Setup now checks
  the port the way GobboNet listens on it, so only a program really using
  the port is refused, and it says so in words. Since 1.7.9.
- The AppImage's and the ZIP's setup said "The Debian package manages
  program files in /usr/lib/gobbonet" on its Install location step. It
  says where their program files really are now: inside the AppImage
  file, or in the folder the ZIP was unpacked into. Since 1.7.9.

GOBBONET 1.8.0

NEW
- Group chats. + GROUP in the sidebar starts a chat with several
  characters. A group is made in // CHARS under GROUPS, like a character:
  its members, their turn order, and a place in it for you or not. Who
  speaks next: in turn, whoever you name (natural, with a talkativeness
  slider per member), shuffled, by hand, or a DM -- a short extra request
  that asks the model who is best to respond. The bar above the message box
  shows whose turn it is; click a member to have them reply, mute one,
  press NEXT (or Enter on an empty box) for the next, or AUTO to let them
  carry on by themselves. A group can carry a scene, choose how much the
  members know about each other and what a new chat opens with. One model
  plays everyone, one reply at a time, so a round of four is four replies.
- The Files panel. The new button in the top bar, there once a chat has a
  file, opens a panel beside the chat with every file in the conversation:
  what characters write as files, text files you attach, and web pages or
  pictures written as code. Writing the same file again makes a new version,
  with arrows to step through them. Markdown and CSV show rendered; a web
  page previews in a frame that cannot reach the internet or GobboNet, with
  its scripts off until RUN SCRIPTS. EDIT a file, then USE IN MY NEXT
  MESSAGE hands your version back; ASK ABOUT THE SELECTION asks about part
  of it.
- Auto Reroll. Give a character Off-limits words, and a reply that uses
  one is stopped and written again, up to the number of tries you choose.
  It reads the reply, never the thinking. Banned Phrases and Auto Reroll
  work best together.
- The update button. ABOUT > CHECK FOR UPDATES asks GitHub for a newer
  GobboNet, only when you press it. UPDATE NOW asks, downloads the release,
  checks the maintainer's signature and the checksums, runs the new program
  once to be sure it starts, and puts it in place; RESTART NOW starts it.
  It never installs an older version; a later build of the same version
  (a hotfix) is offered. Only the program file is replaced: chats, models,
  settings and your password stay. A .deb or .rpm is updated with the new
  package, so for those the button links the release page. docs/UPDATES.md
  has the details, and update_releases_url = "" in config.toml switches it
  off.
- Model links (issue #52). A chat remembers the model that wrote it, and a
  character can name the model it was made for (Model for this character,
  in the character editor). Opening the chat, or starting one with that
  character, offers to switch. CONFIG > Characters & Chat > Model Switching
  can make it switch on its own, or never. A group chat keeps to the model
  it last used.
- Tools from a character's code (issue #70, PR #71). A character's custom
  code can offer the model functions to call, with gobbo.tool(...). The
  model calls them only while "Let the model call this card's tools" is
  ticked on that card; imported cards arrive with it off. CONFIG >
  Characters & Chat > Card Tools sets the limits per reply.
- MCP servers (issue #42). CONFIG > Advanced > MCP Servers sets up MCP
  servers, small programs on this PC that offer tools: + ADD SERVER, or
  PASTE A SETUP (JSON) from the block most servers document. CHECK TOOLS
  starts one and lists what it offers. Servers are added and switched on
  only on the PC; any signed-in device can switch one off. This release
  sets them up and checks them; characters calling their tools in a chat
  comes later.
- The GPU menu (issue #72). CONFIG > Model & Performance > Performance >
  GPU chooses the graphics card the engine uses, from the list the engine
  itself sees. On Linux, a laptop whose engine sees only the integrated GPU
  is offered the NVIDIA one through PRIME offload. gobbonet doctor says
  which card and which engine build are in use, and why.
- Why a model failed to load (issue #67). The chat, the home screen and
  gobbonet doctor say why in plain words -- not enough memory, an
  incomplete or damaged download, a model this engine cannot read, a
  missing file -- with what to try, instead of "EXITING DUE TO MODEL
  LOADING ERROR" and a 503. CHECK FILE in Add a Model tests a download
  against its checksum.
- Every model in the catalogue has a pinned checksum, so none is marked
  Unverified.
- Setup asks for a data folder and a models folder (issue #68, Linux). A
  folder that already holds GGUF models says how many, and the models
  folder can be the one your models are already in. CONFIG > Model &
  Performance > Model Folders changes it later, on the PC. Uninstalling
  never empties a models folder you chose: asked to delete models, it takes
  only the .gguf files directly in it.
- open_browser (PR #58). CONFIG > Basics > When GobboNet Starts, or
  open_browser = false in config.toml, starts GobboNet without opening a
  new browser tab.
- The embedding server (PR #56). GobboNet starts the small second engine
  that lets the RAG Storybook and memory files match by meaning, and
  restarts it if it stops. CONFIG > Privacy Status says whether matching by
  meaning is on, and why not.
- My extensions has a switch for each stylesheet and script in it (from
  Larck Drakengold's commit 4db2469), so one that misbehaves can be turned
  off without the rest.

FIXED
- Macro names typed with braces (issue #69, PR #73). {{skip}} or skip: in
  Trigger name saves as skip, and the note under the field says so.
- A model name is a file in the models folder and nothing else (security).
  Switching models used to accept a path, so any signed-in device could
  make the engine load a file from anywhere. Only a plain .gguf name is
  accepted now.
- gobbonet uninstall left the folder the update button downloads into, so
  the data folder stayed behind after an uninstall. It removes it now, and
  the Linux launcher's engine-choice note with it. On Linux it also left
  behind the embedding model that setup downloads (in the data folder's
  embeddings folder); that goes now too, even when you keep your models,
  and anything else in that folder stays. The Windows uninstaller runs the
  same command, and also removes what an update leaves beside the program
  (gobbonet.exe.old and an unfinished gobbonet.new.exe).
- On Linux, a first run stopped before setup finished left a setup.XXXXXX
  file in ~/.local/share/gobbonet, which kept that folder after gobbonet
  uninstall, and could leave the setup page running. The launcher now stops
  the page and removes the file however the first run ends, and gobbonet
  uninstall removes the ones older versions left.
- The AppImage's Start at login named the launcher inside the AppImage's
  temporary mount, so it did nothing at the next login. It starts the
  AppImage file itself now; if you move the file, run its
  autostart --enable again.

CHANGED
- The legacy PowerShell server, fileserver.ps1, is gone. launch.bat asks
  the first-run questions and hands over to gobbonet.exe; without
  gobbonet.exe it stops at the start and says how to get it back.
  setup-lan.bat makes no URL reservation (gobbonet.exe never needed one)
  and removes the ones older versions left.
- Classifier-free guidance (issue #51) was checked against this release's
  engine: it still cannot be done, so Banned Phrases and Auto Reroll remain
  the way to keep words out.
- Privacy: besides web search (when on) and downloads you start, GobboNet
  goes online for the model list and the endorsed mod list, as before, and
  for update checks, only when you press CHECK FOR UPDATES. None of them
  carries anything about you. No telemetry.
- The Windows installer's header says v1.8.
- For contributors: issue forms and a pull request template (issue #62),
  and every documented build command works without the executable bit.

WINDOWS UPDATE
With the installer: close GobboNet and run GobboNetSetup-1_8_5.exe. It
installs over your current copy (1.8.4 or older), keeps your models,
conversations and password, and deletes 1.7's old fileserver.ps1.
With the zip: close GobboNet first (Windows cannot replace gobbonet.exe
while it runs), then extract this complete update over the GobboNet
folder, replacing every file, and keep your configuration, engine, models
and history.
A zip cannot delete files, so fileserver.ps1 and fileserver.log stay in
the folder; nothing runs them now, and you can delete them (gobbonet
doctor lists them under LEFTOVERS FROM 1.7).
If you use GobboNet from your phone, run setup-lan.bat as Administrator
once: it removes the URL reservation older versions made. From 1.8.2 on,
ABOUT > CHECK FOR UPDATES does the update for you (1.8.0 and 1.8.1 cannot:
update those by hand, once).
The engine you have is kept either way. 1.8.5 pins b12977, as 1.8.4 did,
which Qwen 4 needs; every other model runs on the old one too. To take b12977, close
GobboNet, rename or delete the llama-cpp folder in the GobboNet folder, and
start GobboNet: launch.bat downloads b12977 (about 300 MB) and checks it
against engine.sha256.

LINUX UPDATE
With the .deb or the .rpm: close GobboNet (pkill -x gobbonet; from 1.8.5
on, gobbonet stop) and install the new package over the old one,
sudo apt install ./gobbonet_1.8.5*_amd64.deb or
sudo dnf install ./gobbonet-1.8.5-*.fedora.x86_64.rpm, from the folder you
downloaded it to. Your settings, models and conversations are not part of the
package, and stay. The packages and the AppImage carry b12977 themselves.
With the zip: close GobboNet, replace the linux-amd64 folder with the one
from this zip, and keep your configuration, models and data. The full zip
carries the llama.cpp engine (linux-amd64/llama-cpp, b12977 since 1.8.4);
the -update zip leaves it out (see NO-ENGINE-IN-THIS-ZIP.txt), so a zip
install keeps the engine it has: to take b12977, delete
linux-amd64/llama-cpp and run ./gobbonet engine install. Both zips
carry linux-amd64/openssl3, OpenSSL 3 for a system without it. From 1.8.2
on, ABOUT > CHECK FOR UPDATES updates the zip and the AppImage (1.8.0 and
1.8.1 cannot: update those by hand, once). For the zip
it replaces only the program, so on Fedora 45 or later extract a zip once to
get openssl3 (the AppImage is replaced whole and has it).

MAC UPDATE
Open the new .dmg and run the installer in it over the old GobboNet. It
closes GobboNet first and keeps your chats, models, settings and password.
CHECK FOR UPDATES in ABOUT tells you when there is a new one and links the
release page; it does not replace the app by itself, because a Mac will not
open a signed app that was changed.

FOR THE GIT REPOSITORY
Extracting a zip cannot delete files, so a checkout updated that way keeps
every file a release took out. None of them can stop GobboNet building or
its tests passing any more: the ones that could, 1.8.2's five
update-signing files, are in this zip as empty files that replace the old
ones, and the rest are only clutter. To clear it, extract this zip over the
checkout, then run this before committing:
  bash scripts/remove-stale-files.sh
It deletes exactly the files scripts/removed-files.txt lists as gone, with
git rm where git tracks them, names each one, and touches nothing else
(--dry-run only lists them). Check git status, then commit.

CHECKING IT
With the chat page open and signed in, paste these into the browser console
(F12 -> Console). None of them changes your data unless it says so at the
top; the ones that make throwaway chats or characters remove them.
  tests/console/1.8.0-round-1.js     (macro names with braces)
  tests/console/1.8.0-round-2.js     (the model name check)
  tests/console/1.8.0-round-3.js     (open_browser, and the two folders)
  tests/console/1.8.0-round-4.js     (card tools, model links)
  tests/console/1.8.0-round-5.js     (why a model failed to load, CHECK FILE,
                                      the GPU menu)
  tests/console/1.8.0-round-6.js     (the legacy server is gone)
  tests/console/1.8.0-round-7.js     (entry switches in My extensions)
  tests/console/1.8.0-round-8.js     (the embedding server)
  tests/console/1.8.0-round-9.js     (MCP servers; run it on the PC)
  tests/console/1.8.0-auto-reroll.js
  tests/console/1.8.0-files-panel.js
  tests/console/1.8.1-files-button.js (the 📄 button only when a chat has
                                      a file; goes home and back)
  tests/console/1.8.1-setup-port.js  (Linux: on the SETUP page, not the
                                      chat, just after closing GobboNet)
  tests/console/1.8.1-search-and-lore.js  (web search per device, short
                                      lore entries; on the PC and the phone)
  tests/console/1.8.1-linux-setup-openssl.js  (Linux: on the setup page,
                                      the Install location sentence; on the
                                      chat page, whose OpenSSL 3 the engine uses)
  tests/console/1.8.0-update-button.js
  tests/console/1.8.0-group-chats.js
  tests/console/1.8.1-version.js     (page, server and ABOUT say 1.8.1, the
                                      Informant, the 1.8.1 fixes a page shows,
                                      and with GN_UPDATE_CHECK the update
                                      key; asks GitHub only then)
1.8.5's checks are separate files, not in this zip: 1.8.5-version.js (the
number on the page, the server and ABOUT, the Informant, the engine, and
1.8.5's changes in the page), and one for each change, named after it:
credits-check.js, informant-check.js, appimage-engine-check.js,
mods-check.js, input-menu-check.js, comfy-pictures-check.js,
kokoro-check.js, browse-cards-check.js and msg-menu-check.js.
1.8.4's checks are separate files, not in this zip: 1.8.4-version.js (the
number on the page, the server and ABOUT, the Informant, the engine, and
1.8.4's changes in the page), and one for each change, named after it:
test-75.js, test-80-77.js, test-78-79.js, test-truncate-from.js,
test-reply-toast.js, test-cast-folders.js, test-cast-folders-2.js,
test-llama-b12977.js, test-qwen4.js, test-rag-example.js,
test-undo-swipe.js, test-card-split.js, test-standdown-indicator.js,
test-comfyui-1.js, test-comfyui-setup.js, test-comfyui-pictures.js,
test-comfyui-imagegen.js and test-comfyui-pause-chat.js.
1.8.3's checks are separate files, not in this zip: 1.8.3-stale-files.js
(the program built from this tree, and its update code), 1.8.3-chat-rescue.js
(a replay of the chat wipe against the page code the PC serves, and
RECOVER's routes on a throwaway sync profile) and 1.8.3-version.js.
1.8.2's are too: 1.8.2-search.js,
1.8.2-lore.js, 1.8.2-messages.js, 1.8.2-models.js, 1.8.2-updates.js and
1.8.2-version.js, and for the installer and the packages
1.8.2-windows-setup.js, 1.8.2-linux-packages.js (the .deb and the .rpm)
and 1.8.2-appimage.js. On 1.8.2, 1.8.2-updates.js takes the place of the
update parts of 1.8.0-update-button.js and 1.8.1-version.js: those expect
1.8.0's signed updates, and fail there.

VALIDATION
For 1.8.5 (run on Linux x64, Go 1.25.0, engine b12977):
- Go: every package with tests passes, also under -race for voice, the
  config and the server; internal/version's check against the release tag
  passes once v1.8.5 is tagged (docs/BUILDING.md). go vet clean for linux
  and windows; the program builds for Windows, both Macs and Linux on ARM.
- JavaScript: 97 of 97 suites. Python: 44 of 45; test-linux-onboarding.py
  needs linux-amd64/gobbonet-launch to be executable, as for 1.8.4.
- Kokoro was set up for real by this program on Linux x64 (11 seconds,
  about 440 MB) and four voices, in English, Spanish and French, each made
  a reply's sound in under a second on the processor.
- The eight 1.8.5 zips, extracted in order over 1.8.4, give exactly this
  tree. Each change's own checks are in its changelog, and 1.8.5-version.js
  ran in a scripted page against this program built as 1.8.5.
- Go: every package with tests passes, also under -race for ComfyUI, the
  server and the engine's supervisor; internal/version's check against the
  release tag passes once v1.8.4 is tagged (docs/BUILDING.md). go vet clean
  for linux and windows; the program builds for Windows, both Macs and
  Linux on ARM.
- JavaScript: 94 of 94 suites. Python: 44 of 45; the one left,
  test-linux-onboarding.py, needs linux-amd64/gobbonet-launch to be
  executable, which a copy made from zips loses, and passes once it is.
- Each change's console check ran when it was built, in a scripted page
  (jsdom) against this tree's program. The pictures ran end to end against
  stand-ins for ComfyUI and llama-server: with the pause on, a picture
  unloaded the chat model, a message sent meanwhile waited, ComfyUI was
  asked to free its memory, and the model reloaded and answered; with it
  off, nothing paused.
For 1.8.3 (run on Linux x64, Go 1.27.4, engine b12774):
- Go: the 26 packages with tests pass; internal/version's check against the
  release tag passes once v1.8.3 is tagged (docs/BUILDING.md). go vet clean
  for linux and windows.
- JavaScript: 80 of 80 suites. Python: 45 of 45 (the PowerShell parts run
  only where PowerShell is installed, which it is not here). The same on a
  copy of GitHub's 1.8.2 commit with this zip extracted over it, every file
  1.8.2 left there still there.
- 1.8.3's console checks and browser runs, each in its changelog: the chat
  wipe reproduced in Chromium against the 1.8.2 server (the server and the
  PC went from three chats to none) and not happening on this zip's
  program; RECOVER putting chats back on a PC and a phone; an update from
  1.8.2 keeping two devices' synced chats, with the same browser profiles.
For 1.8.2, whose changes are all in this zip too:
- Each change's console check and live browser checks ran when it was built
  (each changelog has them): web search against stand-ins that answer as
  Wikipedia and SearXNG document; lore and messages in Chromium against the
  real server and a stand-in engine, with the page frozen and its renderer
  crashed mid-turn, and two devices sharing a schedule; the catalogue
  against this zip's program on the real b12774 engine, with the online
  list from August 2026 cached, with a list made for this release, and
  with the online list switched off.
- The eight new models' pins and sizes are from HuggingFace's own LFS
  pointers, read twice.
- The update button, in Chromium, with a stand-in for GitHub's release
  list: 1.8.2 updated itself to a 1.8.3 built from this tree, and this code
  built as 1.8.0 updated itself to the real 1.8.1 (GitHub's listing for
  v1.8.1 and its update ZIP). After RESTART NOW the server and the page
  said 1.8.3, and 1.8.1. Through the update client, the v1.8.1 update ZIP
  downloaded from github.com matched the SHA-256 GitHub lists for it and
  the program in it said 1.8.1-go-f212b3c; a wrong SHA-256, and the same
  version again, were refused.
1.8.5's Windows installer and Linux packages, built from this zip's files and
checked beside the official 1.8.3's, are in
CHANGELOG-1.8.5-windows-installer.md, -linux-installer.md, -appimage.md and
-fedora-installer.md. 1.8.4's are
in CHANGELOG-1.8.4-windows-installer.md, -linux-installer.md,
-fedora-installer.md and -appimage.md. Before them,
1.8.2's Windows installer and Linux packages, built from 1.8.2's zip one at
a time, with the engine pinned now (b12774); the programs in them were that
zip's, stamped 1.8.2-go-nogit.20261204:
- The Windows installer, GobboNetSetup-1_8_2.exe (NSIS 3.12, large strings,
  built from the v312 source with MinGW-w64 GCC):
  - The same toolchain rebuilds the official GobboNetSetup-1_8_1-f212b3c.exe
    from the 1.8.1 script and its own payload byte for byte. 1.8.2's
    installer program and plugins are 1.8.1's very files; only its version
    resource differs.
  - Its 67 files are byte-for-byte this zip's, and its file list is 1.8.1's.
  - The script is 1.8.1's but for the version (APPVER 1.8.2, the file name
    and the file version).
  - Under Wine 9.0, page by page beside 1.8.1: only the version marks and
    the install's size differ. A fresh install, an upgrade over 1.8.1
    (models, engine and password kept), an uninstall after an update, which
    left only the models it was told to keep, and UPDATE NOW on the
    installed copy, from 1.8.2 to a 1.8.3 test build.
- The Linux .deb, gobbonet_1.8.2+go.nogit.20261204-1_amd64.deb:
  - The same way of building rebuilds the official 1.8.1 .deb byte for byte
    from its sources and program.
  - Against the official 1.8.1: outside the engine, the same 24 entries,
    modes, owners and links, four of them 1.8.2's files (the program, the
    catalogue, the setup page and the README); the engine is b12774. The
    same scripts and dependencies, and lintian finds the same but for the
    engine's tools.
  - Installed with apt on Ubuntu 24.04 and used as an ordinary user: an
    upgrade over 1.8.1 (conversation, password, config and model kept); a
    first run whose pages match 1.8.1's but for the model page; chats
    answered by the bundled engine; apt remove and purge, which left the
    home folder untouched.
- The Fedora .rpm, gobbonet-1.8.2-1.go.nogit.20261204.fedora.x86_64.rpm,
  built with rpm 4.19.1, as 1.8.1's was:
  - The same toolchain rebuilds the official 1.8.1 .rpm byte for byte.
  - Against the official 1.8.1: the same scriptlets, recommends and paths
    outside the engine, four files 1.8.2's (the program, the catalogue, the
    setup page and FEDORA.md), and one requirement more, from b12774.
    check-rpm.sh passes, and rpmlint finds the same but for the engine's
    tools.
  - test-in-fedora.sh on Fedora 43, 44, 45 and Rawhide, upgrading from the
    official 1.8.1: 20/20, 20/20, 21/21, 21/21.
  - On Fedora 45, as an ordinary user in a browser: an upgrade from 1.8.1
    keeping the conversation, password, config and model; first runs;
    chats; dnf remove; gobbonet uninstall.
- The AppImage, GobboNet-1.8.2go.nogit.20261204-1-x86_64.AppImage, made from
  that .deb with the pinned type 2 runtime:
  - The same way rebuilds the official 1.8.1 AppImage byte for byte.
  - Against the official 1.8.1: the same runtime and, outside the engine,
    the same entries, modes and links. Every file under usr/ is the .deb's
    but openssl3/, OpenSSL 3 for a system without it, now Ubuntu's
    3.0.2-0ubuntu1.31.
  - Run by an ordinary user through FUSE: from the 1.8.1 AppImage to this
    one (conversation, password and model kept, the engine path healed);
    first runs; chats; Start at login; gobbonet uninstall;
    tests/test-linux-onboarding.py through it; without FUSE,
    --appimage-extract-and-run.
  - The update button replacing it: a stand-in release list offered a 1.8.3
    test AppImage. UPDATE NOW put it in place of the old file, RESTART NOW
    came back on it, and Start at login still started it.
  - On a system with no OpenSSL 3 at all, its engine used the AppImage's
    own and answered.

NOT RUN HERE
Windows itself: the installer ran under Wine, which draws the pages without
the Windows visual style and has no PowerShell (so the password store and
part of stop-gobbonet.bat did not run there), SmartScreen or Defender. The
installer is unsigned, as before, so SmartScreen will ask. Launch GobboNet
from the finish page and the shortcuts were read, not started. A GPU. A real
chat model answering in a group chat or through card tools. On Linux: a
desktop (the .deb, .rpm and AppImage were installed and run in a container
and in Fedora root filesystems, with the browser driven headless), and
SELinux.
For 1.8.5: a real Mac. The Mac installer and app were built on Linux; their
pages, installing, updating, first run and uninstalling ran there against a
stand-in app, and the disk image, programs and signatures were checked file
by file, but the windows, the Dock, Metal and macOS's own warnings were not
(CHANGELOG-1.8.5-mac.md). Windows itself (the program was built for it, and
the installer ran under Wine). So Kokoro on both (its setup is tested with
stand-in downloads); BROWSE
CARDS in a real browser (Node tests with a stand-in page here, and the two
sites were read to see that they allow being shown in a window;
browse-cards-check.js opens it on your PC); the AppImage's engine switch
through a real update (stand-in mounts here); the program fetching
catalog.json from goblincorps.com itself (its format was read from the site,
and the tests use a copy); each message's ▾ menu in a real browser (Node
tests and a scripted page here, which draw no layout, so whether it opens
up or down was tested with stand-in sizes; msg-menu-check.js opens it on
your PC).
For 1.8.4: Windows and macOS (the program was built for them, not run); a
real ComfyUI, a real graphics card and a real chat model (stand-ins for
ComfyUI and llama-server here, so how long a picture takes and how much
memory pausing the chat model frees are not measured); ComfyUI's own
downloads, which the setup checks against their pins; the b12977 engine
and a Qwen 4 model (the pin, recognising Qwen 4 and the old-engine message
are tested; no model was run); a screen reader itself (the keyboard and
naming PRs were checked headless in Chromium, Firefox and WebKit).
For 1.8.3: Windows and a real phone (Chromium with its storage slowed stood
in for one), and an encrypted install through a browser (Go's tests seal and
open every file RECOVER keeps).
For 1.8.2: the real Wikipedia and a real SearXNG (stand-ins here; the
1.8.2-search.js check runs against the real ones); Android, iOS and
chrome://discards itself (a renderer crash and a frozen page stood in);
and the new models on a GPU: HuggingFace cannot be reached from the build
machine, so their memory and context figures are worked out from each
file's layout, not measured. Gemma 4 E2B has not been run on a PC without a
GPU. The update button on Windows itself (it ran under Wine), and against
GitHub's release list itself: the build machine cannot reach
api.github.com, so a copy of GitHub's listing for v1.8.1 stood in for it
(the files themselves came from github.com), and for the installer and the
AppImage a stand-in list offered 1.8.3 test builds. The 1.8.2 AppImage on
Fedora itself: its engine was run without OpenSSL 3 in an Ubuntu root with
OpenSSL 3 taken out.
