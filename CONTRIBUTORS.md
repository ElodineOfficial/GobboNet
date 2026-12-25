# Contributors

GobboNet is built with help from people who filed reports, dug into problems,
tested fixes, and wrote code. Many contributions arrived as pull requests that
were reimplemented rather than merged directly, because the codebase moved
underneath them. That does not make the work any less theirs.

This file is the fuller record. GitHub's contributor sidebar is built from
commit data, so anyone who found a bug without submitting code will never
appear there no matter how much they helped. They are listed here instead.

## Code contributions

People who opened pull requests.

- John McCardle - The Linux and Go side of this project. Linux compatibility
  groundwork, the Wine detection path, and the roadmap that got GobboNet off
  Windows-only. PRs #2 and #30. GobboNet would not run on Linux without him.
- neoliminal - Security review and hardening: rate limiting, GGUF metadata sanitization
  before it reaches generated command files, pinned SHA-256 checksums for the
  engine and embedding model, run-flag stripping on transferred state, and a
  sturdier escapeHtml fallback. PRs #3, #4, #5, #6, #7, and #8.
- Dawid Korach - Windows port handling, service-health checks, and the
  investigation and fixes for orphaned processes. Issue #14 and PR #15.
- James Sesler (@TheAmericanMaker) - Excluded generation spools from version
  control and corrected the privacy documentation. PR #16.
- Sam Henry (@sam-henry-dev) - Compatibility with newer llama.cpp sampler and
  logging behavior, and embedded Jinja template handling for Cydonia and
  Mistral Small models. PRs #28, #32, #34, and #40. Asked, with iiiCpu, for
  GobboNet to use models already on the computer, which 1.7.9 does. Issue #12.
- ken00H - Safer model recommendations and GPU memory headroom, particularly
  for gpt-oss on 12 GB cards. PR #39.
- wizzense - LAN bind fallback, so local chat stays available when a
  network-facing bind is denied. PR #10.
- Aaron K. Clark (@CryptoJones) - Clearer macro trigger guidance in the editor,
  the wording 1.8.0 keeps. PR #73. Tool calling for card-code tools, its
  review and its 127-check suite, which 1.8.0 ships. Issue #70 and PR #71.
- orcmaul - Asked for a way to start GobboNet without opening a browser tab,
  which became the open_browser setting in 1.8.0. PR #58. Restarted the
  embedding server when it died, which became GobboNet supervising it in
  1.8.0. PR #56. Stopped the launch.bat windows along with the engine, which
  1.7.8 reworked into a stop script that ends only its own install's
  processes. PR #59.
- Larck Drakengold - A switch for each stylesheet and script in My extensions,
  so one can be turned off without the rest, which 1.8.0 ships. Commit 4db2469.
- Dae (@DaeNight) - Found that Mixture-of-Experts models ran short on 8-12 GB
  cards, and measured all three on an 8 GB laptop card with a headroom rule,
  which is how 1.7.8 offers them to those cards. Issue #65 and PR #66.
  Keyboard access: chats, folders, characters and personas
  open from the keyboard, focus you can see (in forced colours too), and a
  repaint that keeps focus where it was. PR #77. A name a screen reader can
  say for every control, PR #78, and panels that behave as dialogs, with
  file buttons reachable from the keyboard, PR #79.
- Chris (@Escher2112) - A Mac port of GobboNet, run on a real M1 Max, with what
  that turned up: a slow first start of the engine, a retrieval model nothing
  downloaded, and an engine left running after a Force Quit. PR #76.

## Themes

Entries from GobboNet's theme contest that come with GobboNet, under MODS >
THEMES (1.8.5).

- Larck Drakengold - Game Boy, a four-shade green LCD look with a pixel font.
- Dae (@DaeNight) - Gobbo Glamour, a theme maker on a GLAMOUR tab; Palette //
  Rainbow Connection with Palette Picker; and Steal Your Heart, a red, black
  and white theme with hand-painted pictures.
- Roguetinkerer - Light Mode (entered as Gobbonet Theme Override), a parchment
  theme whose whole palette is a dozen colours at the top of its file.
- Cringelord (@Cringe) - Sidebar Overhaul: characters, groups, scheduled tasks
  and personas in the sidebar, each with its own chats and folders.
- Cyrus649 - Gobbo Nosferatu, a vampire-goblin crypt with coffin avatars and
  tombstone headers.

## Mods

People whose mods shaped what GobboNet does itself.

- JoeyHarz - The Comfy UI Image Gen mod, whose approach GobboNet's own ComfyUI
  pictures follow: the (Prompt) marker, and how finished pictures are fetched
  (1.8.4).
- LiuAnshan - The ImageGen Button mod, which GobboNet's pictures were made to
  work with (1.8.4).

## Security

- Solveig - Elodine's primary security consultant for close to five years.
  Not a GitHub user, and so absent from every automated credit list this
  project generates, which is exactly why the name belongs here. The security
  posture of this project owes a great deal to that ongoing counsel.

## Reports, findings, and testing

People who identified problems, traced causes, shared working fixes, or
clarified what the software actually needed to do. Several of these reports
saved considerably more time than the patch that followed them.

- @Hammerchief - Reported the file server that never started, with a careful
  list of what was tried, which helped pin down the connection problems fixed
  in 1.5.8 and the move off port 8080. Issue #9.
- @EmilyTempest - Reported web search failing with an Ollama key, and the
  "cannot find the drive" messages at launch. Issue #17.
- @iiiCpu - Asked, with Sam Henry, for GobboNet to use models already on the
  computer, which 1.7.9 does. Issue #12.
- @Clydefrosch22 - Reported a model load that timed out on a 6 GB laptop, and
  tested every fix offered until one worked. Issue #37.
- @VeroomTershel - Found that imported chats in folders never showed up, which
  1.7.8 fixed. Issue #61.
- @AdamBv1 - Identified the llama.cpp logging and DRY sampler compatibility
  changes. Issue #33.
- @gobbo-guy-1234 - Found and shared the working Cydonia Jinja/template
  correction. Issue #20.
- @norflic and @aexiel - Character identity and avatar behavior across
  conversations. Issue #19.
- @nephitejnf - Missing remote model lists on Linux. Issue #47. Asked for a
  model per character and per chat, which became model links in 1.8.0.
  Issue #52.
- @KMaheshBhat - Connecting GobboNet to an independently managed llama.cpp
  server. Issue #48.
- @joeypent69 - Ollama integration feedback and clarification of
  model-selection requirements. Issue #27.
- @BadLuckCharm - Unsafe model recommendations on 12 GB GPUs. Issue #23.
- @SharkBeard - Reported the DRY sampler HTTP 400 failure. Issue #38.
- @FlashyUnphased - Reported the Linux startup failure and misleading
  launch.bat guidance. Issue #43.
- @Alunatopia - Reported the Windows "drive specified" startup messages.
  Issue #36.
- @Deven-Eve - Built the first GobboNet AppImage from the Debian package,
  scripted it, and tested it on CachyOS with KDE Plasma. Issue #53.
- larckdrakengold - Found the home-screen character list snapping back to the
  top on its own, traced it to the five-second re-render, and shared the
  working fix. 1.7.7.
- @EternalBlueFlame - Asked for classifier-free guidance and described the
  two-sequence method; the request led to Banned Phrases (1.7.8). Issue #51.
- @5Kwords - Macro trigger names typed with braces were refused with a message
  that never mentioned braces. Issue #69. Pointed setup at an existing model
  collection and got an empty models folder inside it, which led to separate
  data and models folders (1.8.0). Issue #68. Helped triage #67.
- @Solteris-Dev - Tested a first install of 1.7.6 on Windows and Linux and
  wrote up everything that went wrong, which became most of 1.7.8: the docs
  pass, the first-run fixes, and a stop script that ends only its own
  processes. Issue #63. Asked for issue and PR templates, with an opt-in
  section for saying how an AI assistant helped. Issue #62.
- @Metallonality - Reported a model load that showed only llama.cpp's
  sign-off line, which led to GobboNet saying why a load failed, and CHECK
  FILE (1.8.0). Issue #67.
- @NeoArte - Reported a hybrid laptop whose NVIDIA card went unused, which led
  to the GPU menu, the GPU section in gobbonet doctor and PRIME offload
  (1.8.0). Issue #72.
- Zindaar - Asked for characters that read the Markdown memory files they
  write, which became memory files in 1.7.8. Issue #41. Asked for MCP servers
  as tools a character can use, which became MCP servers in 1.8.0. Issue #42.
- @erik1083 - Asked for ideas for the next message, drawn from the persona and
  the chat and editable before sending, which became the 💡 button. Issue #80.
- @Anke-Dragonsong - Found that a chat saved with spaced JSON got a version
  tag its next message was refused with (412), and narrowed it to the tag,
  not lost data. Issue #75.
- Omio [TETR] - Tested on Ubuntu and asked how GobboNet is meant to be
  restarted, which led to gobbonet stop, gobbonet restart and a clean stop on
  every usual signal (1.8.5).
- slippyIceHero - Shared how they stop the AppImage on NixOS, in the same
  Discord thread (1.8.5).

Thanks also to the GobboNet Discord community, whose testing and reports
shaped fixes across the 1.5 and 1.6 releases.

## How credit works here

Pull requests are frequently reimplemented rather than merged. When that
happens the original author is recorded with a Co-authored-by trailer on the
commit that lands the work, so the contribution stays attached to them in the
repository history.

If you contributed and are not listed, or are listed in a way you would like
changed, open an issue and it will be corrected.
