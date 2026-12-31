# GobboNet — guide for developers and coding agents

GobboNet is a private, offline chat app for local GGUF models. One Go binary,
`gobbonet`, serves the chat page, proxies to llama.cpp and supervises it. The
Windows and Linux launchers and installers around it handle first-run setup.

This file describes the tree as of 1.8.5. Where it and the code disagree, the
code is right, and this file should be fixed in the same change. It names files
and functions rather than line numbers, because line numbers go stale.

---

## Rules that apply to every change

- **Privacy first.** No telemetry, analytics, crash reporting or update checks.
  Nothing leaves the machine unless the user asked for it: engine and model
  downloads happen when the user picks them, and web search only when it is
  switched on -- on that device: the 🔍 switch is the browser's own
  (`localStorage`, `js/11-search.js`) and never rides in `/state`, so a
  switch flipped at the PC cannot send a phone's messages to the web (1.8.1).
  The server makes the searches itself (`internal/search`, 1.8.2), to
  Wikipedia or the user's own SearXNG, and never logs one. Every download is
  pinned by SHA-256. See [CONTRIBUTING.md](CONTRIBUTING.md).
- **Never edit `internal/webui/assets/`.** `scripts/stage-web.sh` copies `chat.html`,
  `js/`, `css/`, `manifest.webmanifest` and `icons/` there, and `go:embed` compiles them into the binary. Edit the
  originals and re-run `scripts/stage-web.sh`.
- **Batch files are CRLF.** Inside a `( )` block, escape parentheses in `echo`
  text (`^(`, `^)`) and read variables as `!VAR!`, never `%VAR%`.
  `tests/test-launch-cmd-flow.py` and `tests/test-setup-lan.py` check this.
- **The Informant describes the UI as shipped.** The Gobbonet Informant in
  `default-characters.json` quotes button and section names; renaming one means
  updating it, and `tests/test-informant.mjs` fails on any name it quotes that
  the page no longer has. It stays under 2,500 tokens (by `estimateTokens`;
  1,500 until 1.8.5, when the floor became the 8,192 context the installer
  gives a 6 GB card) and
  answers "I don't know, check TROUBLESHOOTING.md" rather than guessing. A user
  who added an older copy is offered UPDATE on the home screen
  (`defaultCharState`, `updateDefaultChar` in `js/14-scroll.js`).
- **Keep copies in sync.** `installer-linux/wizard.html` and
  `linux-amd64/wizard.html` must be identical.
- **Taking a file out is not a delete.** Updates extract a ZIP over a folder
  or checkout, which deletes nothing, so a removed file stays behind there.
  Go code, or anything the build or a program reads, is emptied and listed as
  `stub` in `scripts/removed-files.txt`; anything else is deleted and listed as
  `gone`, which the tests and `make-zip.sh` pass over and
  `scripts/remove-stale-files.sh` deletes. `tests/test-removed-files.py`
  checks the list (1.8.3; docs/BUILDING.md has the details).
- **A chat missing is not a chat deleted.** Sync deletes on the server only
  what the page says was deleted: code that removes a chat from
  `state.threads` because the person deleted it calls `noteChatsDeleted`
  (and its UNDO `forgetChatsDeleted`); anything else that removes one is not
  a delete. Nothing is pushed before boot's `settleSyncBoot()`. A device
  drops a chat the server lacks only when the server's index lists it as
  deleted. `tests/test-sync-no-loss.mjs` holds all three (1.8.3; DELETES ARE
  SAID, NOT INFERRED in `js/06-state-sync.js`).
- **One changelog note per change**, as
  `docs/changelog/CHANGELOG-<version>-<topic>.md`: what was happening, the
  change, and the tests.
- **Say what was not run.** Much of this project only runs on Windows or needs
  a GPU. The Windows batch and PowerShell files are tested statically from
  Linux, so "not run in a Windows console" belongs in the PR.

---

## Where things are

| Path | What it is |
| --- | --- |
| `cmd/gobbonet/` | The binary: `serve` (the default), `launch`, `setup`, `set-password`, `config`, `doctor`, `check`, `engine`, `keyring`, `decrypt`, `autostart`, `uninstall`, `update`, `version`. Run `gobbonet --help`. |
| `internal/` | Go packages, listed below. |
| `chat.html`, `js/`, `css/` | The chat page: 30 JS modules (`01-config.js` to `30-inspire.js`) and 21 stylesheets, as plain `<script>` and `<link>` tags. There is no bundler. `manifest.webmanifest` and `icons/` are its phone home-screen name and icons. |
| `default-characters.json` | The built-in character presets offered on the landing page. |
| `launch.bat` | Windows first run and "Setup or add a model": password, hardware probe, engine download, model menu. It then writes the settings into `gobbonet.exe`'s config and starts it. |
| `setup-lan.bat`, `teardown-lan.bat` | Windows LAN access: subnet-scoped firewall rules (`GobboNet-Web`, `GobboNet-mDNS`, program rule `GobboNet`), and their removal. Both remove the URL reservations versions up to 1.7.9 made; neither adds one. |
| `stop-gobbonet.bat`, `Repair Windows shortcuts.bat` | Stop everything; re-point Start menu and desktop shortcuts at `gobbonet.exe launch`. |
| `hardware-probe.ps1`, `hw-recommend.ps1`, `identify-model.ps1` | Windows hardware detection, model recommendation, and GGUF identification for the launcher. |
| `installer-win/` | **The Windows installer that ships** (NSIS). |
| `catalog/` | `models.ini`, the model catalogue every platform reads, and `gen-catalog.py`, which generates it from `launch.bat`. A model moved to OLDER MODELS (1.8.2) sets `MODEL_LEGACY=1` in its download block and is listed between `:menu_older` and `:menu_older_done` in the menu; the generator checks the two agree, writes `legacy=1`, and refuses a recommendation that is an older model. `pin-hashes.py` pins each model's SHA-256 into `launch.bat` from HuggingFace's LFS pointers and then regenerates `models.ini` and `gobbonet_model_list.json`, the live list to upload to goblincorps.com (`--check --require-all` before a release; `--save-pointers FILE` on a machine that can reach HuggingFace, then that file as `GOBBONET_PIN_FIXTURE` where the catalogue is edited); `gen-remote-catalog.py` writes the live list on its own, stamped `release` from `VERSION` (1.8.5). A GobboNet newer than the live list's `release` uses its bundled `models.ini` instead, so re-run it when `VERSION` moves and upload the result with the release (docs/BUILDING.md). (Was `installer/` until 1.7.9.) |
| `installer-linux/` | The `.deb`, the Linux launcher `gobbonet-launch`, and its first-run wizard (`gobbonet-setup.py` + `wizard.html`). |
| `installer-fedora/` | The `.rpm`. Install with `sudo dnf install`. |
| `linux-amd64/` | The ZIP's Linux runtime: launcher, wizard copy and, once built, the binary and engine. |
| `engine.sha256` | The pinned llama.cpp build and its hashes, read by every builder; since 1.8.1 also the OpenSSL 3 the AppImage and ZIP carry for systems without it (`scripts/fetch-openssl3.sh`, `openssl3/`). |
| `scripts/` | Build and packaging: `stage-web.sh`, `make-zip.sh`, `build-release.sh`, `verify-payload.sh`, `payload.manifest`, and `PATCH-README.txt`, the release notes `make-zip.sh` puts at the archive's root. Each runs from the repo root whatever directory you call it from. See [docs/BUILDING.md](docs/BUILDING.md). |
| `tests/` | Node and Python suites. See [tests/README.md](tests/README.md). |
| `docs/` | `GO_SERVER.md`, `BUILDING.md`, `state-integration.md`, `INDEX.md`, `changelog/`, investigations and roadmaps. |
| `.github/` | The bug and feature issue forms, the security contact link, and the PR template with the privacy checklist (1.8.0). `tests/test-docs-current.py` holds them to `CONTRIBUTING.md`. |

### Go packages

| Package | Does |
| --- | --- |
| `server` | Wires every route together (list below). |
| `supervisor` | Owns the local llama-server process: builds its command line, starts it, restarts it, swaps models, idle stand-down. Since 1.8.0 also the embedding server (`embed.go`), through the same process half (`managed.go`). |
| `proxy` | Streaming reverse proxy for `/llm` and `/embed`. |
| `search` | Web search (1.8.2): Wikipedia's API or the user's own SearXNG, with the limits on what goes out and comes back. Behind the fixed `/search/*` routes in `server/search.go`. |
| `jobs` | Detached generation (`/llm/jobs`), so a reply or a lore pass survives the page closing. |
| `state` | Cross-device chat state (`/state`). |
| `auth` | Password hashing, login, rate limiting, sessions. |
| `keyring` | Optional encryption of the state files at rest. |
| `config` | `config.toml` discovery, defaults and writes. |
| `models` | Identifies a GGUF from its header: family, context, template, expert count. |
| `catalog`, `modelfetch`, `engine` | The model catalogue (tiers, pins), verified model downloads, and the pinned engine download. |
| `mods` | Mods: folders of CSS/JS under `<data_dir>/mods`, each with a `mod.json` and a switch; served to the page at `/mods` (1.7.9, F1). `endorsed.go`: the endorsed list from goblincorps.com and pinned installs, `/mod-list.json` and `/mod-list/install` (F6, `docs/ENDORSED-MODS.md`). |
| `localmodels` | Finds GGUFs already on the machine (HuggingFace cache, `model_dirs`) and links one into `model_dir`; never copies (1.7.9, issue #12). |
| `setup` | `gobbonet setup`, the Go first-run web wizard for platforms whose installer asks nothing. |
| `webui`, `static` | The embedded chat page, and static file serving. |
| `autostart`, `atomicfile`, `storelock`, `httpx`, `version` | Start at login, atomic file writes, maintenance locking, response helpers, the build stamp. |
| `mcp` | MCP servers (1.8.0, #16): the `[[mcp_server]]` programs, started on first use through `supervisor.Child`, and a small stdio client of our own (`initialize`, `tools/list`, `tools/call`). Routes in `internal/server/mcp.go`; adding, changing or switching one on needs a browser on this PC. `mcptest` is a fake server for tests, never linked into the binary. |
| `update` | The update button (1.8.0, ABOUT > CHECK FOR UPDATES): GobboNet's own release list on GitHub and nothing else (`AllowedReleasesURL`, `allowedAsset`), which file a copy takes (`PickAsset`: the update ZIP, the AppImage), the download checked against the SHA-256 GitHub lists for it, the program run once and held to the release's version, the never-backwards rule (`Newer`: a higher release number only), and the swap. No signing since 1.8.2. Routes in `internal/server/update.go`; installing needs a browser on this PC. `updatetest` is a fake GitHub for tests. docs/UPDATES.md. |
| `procjob` | Windows: ties `launch.bat`'s whole process tree to the launcher with a kill-on-close job, and starts the browser outside it. No-ops elsewhere. |

---

## How it runs

```text
 browser (chat.html + js/ + css/)
        |  http://<host>:9066   (listen_port; LAN only if listen_host allows it)
        v
 gobbonet serve ── /login, /state, /perf, /swap-model, /llm/jobs, /catalog.json, ...
        |
        +── /llm/*    ──> llama-server   127.0.0.1:11437  (started and watched by supervisor)
        +── /embed/*  ──> embedding server 127.0.0.1:11436 (optional, for retrieval; started and watched by supervisor)
        +── /search/* ──> internal/search ──> Wikipedia, or the user's SearXNG
        |                 (fixed routes, nothing forwarded; only for a device with 🔍 on)
        +── /mcp/*    ──> MCP servers, programs on this PC over stdio (only those switched on)
```

- **Routes:** listed, in matching order, in the comment at the top of
  `internal/server/server.go`. Everything except `/login`, `/logout`, the
  favicon and the home-screen manifest and icons is behind the password.
  `publicAssets` names those last four files one by one, and
  `tests/test-home-screen.py` keeps the list equal to what the pages name.
- **Engine:** `Supervisor.BuildArgs` makes the llama-server command line.
  Automatic GPU placement passes `--fit on --fit-target <gpu_reserve_mib>`, at
  least 2048 for Mixture-of-Experts models (#65). llama-server always binds to
  loopback. It is the only chat-model command line, and `EmbedArgs` the only
  embedding one: since 1.8.0 `launch.bat` starts no llama-server at all
  (`tests/test-engine-args.py`, `tests/test-embed-supervisor.py`). Jinja is always stated, `--jinja` or
  `--no-jinja`, and a built-in `--chat-template` NAME always goes with
  `--no-jinja`: the pinned engine has Jinja on by default and would render the
  name itself as the prompt (1.7.9, the Tekken bug). A Muse model (family
  `muse`) also gets `--chat-template-kwargs {"reasoning_strength":"low"}`
  (`MuseTemplateKwargs`, 1.8.2): the engine's default for every request, which
  a request's own `chat_template_kwargs` is merged over key by key.
- **Qwen 4** (architecture `qwen4exp`) needs llama.cpp b12969 or later. The
  classifiers (`classify.go`, `identify-model.ps1`) give it id `qwen4`, which
  chat.html's `MODEL_REGISTRY` names; family `qwen`, its own Jinja template,
  `<think>` reasoning that the server splits out. The thinking switch's
  `enable_thinking: false` is what its template turns into reasoning effort
  "off"; never send `reasoning_effort` beside `enable_thinking`, which its
  template refuses as conflicting. On an older engine it fails with "unknown
  pre-tokenizer type", which `cause.go` reads as `engine_too_old`.
  `tests/test-qwen4.mjs` and `internal/models/qwen4_test.go` hold this.
- **The engine's log** (pinned b12977 from 1.8.4; b12774 in 1.8.2 and 1.8.3)
  is read in three places:
  `listeningMarkers` (`cause.go`, for `gobbonet doctor`), the console filter
  (`enginefilter.go`) and the load summary (`loadsummary.go`). Its wording is
  internal to llama.cpp and changed with b12774 ("server_run_i: model
  loaded", "server_on_li: listening on http://..."), so match what follows the
  function name, which it truncates to a column, and check a real log of the
  new build whenever `engine.sha256` moves (`b12774_lines_test.go` is one;
  b12977's server source logs these lines with the same wording).
  `internal/supervisor/template_args_test.go` holds this.
- **Config:** `config.toml` is found in this order: `--config`,
  `$GOBBONET_CONFIG`, `$XDG_CONFIG_HOME/gobbonet/`, `~/.config/gobbonet/`, then
  `./config.toml`. On Windows that is usually `%USERPROFILE%\.config\gobbonet\`.
  Data (state, models, logs) lives under `$XDG_DATA_HOME/gobbonet`. Run
  `gobbonet config keys` to list every setting. CONFIG > Config File edits the
  file from a browser on this PC only (`internal/server/configfile.go`,
  `internal/config/editfile.go`): secrets show as `(hidden)`, every save is
  checked as startup would check it, and the replaced file is kept as
  `config.toml.bak`. How long a model may load (`model_load_timeout_seconds`)
  and a reply may take to start (`reply_start_timeout_seconds`) are settings
  here, not constants; the page reads the load limit from `/swap-status`.
- **Password:** stored as Argon2id (`internal/auth/secret.go`). The salt:hash
  form `launch.bat` writes to `.gobbonet-secret` is still accepted and
  upgraded to Argon2id on first login. Sessions are cookies bound to the
  client's IP and User-Agent, so a phone that changes either signs in again;
  from loopback (this PC, any address family) they are bound to neither
  (`auth.ClientFingerprint`). The server logs why it refused a session, once
  per token (`internal/server/authlog.go`). The page re-checks a 401 before it
  asks for the password (`noteLocked`, `js/06-state-sync.js`).
- **Entry points:**
  - **Windows first run:** `launch.bat`, which then starts `gobbonet.exe`.
  - **Windows afterwards:** the shortcuts run `gobbonet.exe launch`, which
    serves the saved config and asks nothing. "Setup or add a model" runs
    `gobbonet.exe launch --setup`. Whenever `launch` runs `launch.bat`, it puts
    it in a kill-on-close job (`internal/procjob`), so closing the window ends
    everything it started (1.7.9, PR #15). A first run that stopped early
    leaves `.gobbonet-setup-pending` beside `launch.bat` and a config with no
    engine; `launch` runs setup again for that (`cmd/gobbonet/launch.go`).
  - **Linux packages and ZIP:** `gobbonet-launch` runs the Python wizard on
    first run, then `gobbonet serve`.
  - **The embedding server** is started by `gobbonet serve` itself on every
    platform since 1.8.0 (`internal/supervisor/embed.go`, `embed_mode` in
    `config.toml`); the launchers only download its model.

### The chat page

- **Load order is the contract.** Modules share globals, so `chat.html`'s
  `<script>` order is load-bearing: `01-config.js` first, then `24-boot.js`,
  then only `25-tutorial.js`, which waits on `window.GobboNet.ready`, and
  `26-mcp.js` (MCP servers, 1.8.0), `27-files-panel.js` (the Files panel,
  1.8.0) and `28-update.js` (the update button, 1.8.0), which nothing calls
  before the page is in use. `29-groups.js` (group chats, 1.8.0) comes next and
  is the exception: the reply paths, the prompt builder and the renderers
  call into it, always behind `typeof fn === 'function'`, because the test
  harnesses load modules singly; it re-renders once after boot in case the
  first render ran before it had loaded. `30-inspire.js` (chat inspiration,
  #80) comes after it; `sendMessage()` and `updateInputState()` call into it
  behind `typeof`.
  The module headers point to a `REFACTOR-PLAN.md` that is no longer in the
  tree; the order in `chat.html` is what counts.
- **State:** one `state` object (`js/04-state.js`, versioned by
  `STATE_SCHEMA_VERSION`). It is kept in the browser and synced through
  `/state` (`js/06-state-sync.js`); `docs/state-integration.md` covers reading
  it. Don't copy field lists into docs; read `04-state.js`.
- **Saving** (1.8.2): `saveState()` is the everyday save; its full write waits
  250 ms and its push to the PC two seconds, and a frozen page runs neither.
  A write that must already be on disk if the page is frozen or thrown away
  the next moment (a message just added, a job key before its POST, a lore
  breadcrumb, a settled reply) goes through `saveNow(thread, { record, meta })`
  (COMMITTED WRITES, `js/05-persistence.js`): one conversation, committed.
  Code that changes a conversation while a reply streams marks it with
  `markThreadDirty`, which the hide flush (`flushNow`) writes. Acknowledge a
  finished job with `ackJobAfterSave`, never a bare `DELETE`. A device-local
  note that must never sync is a record (`readLocalRecord`, `local:<name>`).
  `tests/test-messages-survive.mjs` holds this.
- **Rendering:** `render()` repaints the sidebar and messages. Streaming tokens
  update the DOM in place rather than re-rendering.
- **CONFIG** is grouped into Basics, Characters & Chat, Model & Performance,
  Devices & Network and a closed Advanced section (1.7.9), with a search box
  (CONFIG SECTIONS & SEARCH, `js/15-cards.js`). A new setting goes in the
  section a user would look in; `tests/test-config-sections.mjs` holds the
  inventory, so add its id there too.
- **Deleting** one thing never asks "are you sure". It happens at once and
  offers UNDO for 10 seconds (1.7.9; UNDO in `js/18-utils.js`): snapshot what
  you remove, call `undoable({ label, undo, commit })`, and put anything that
  cannot be taken back (an IndexedDB delete, a server request) in `commit`.
  Bulk deletes and PURGE keep their confirm. Add a new delete to the list in
  `tests/test-undo.mjs`.
- **Mods** (1.7.9): page code lives in mods on the PC (`internal/mods`, `js/19-extensions.js`), never in `/state`. Anything that can make code run -- writing a mod, switching one on, reordering, removing -- is `fromThisPC` only on the server; any signed-in device may read the list and switch a mod off. `redactedStateMeta()` always sends an empty `extensions`. Keep it that way. Installing from the endorsed list (F6) is `fromThisPC` too, and every file must match its SHA-256 pin or nothing is installed; an update never changes the user's switch. A mod file that fails to load or throws while it first runs switches its mod off (`modFailed`); `?nomods` loads none.
- **What mods keep** (#87) is `state.modData`, one JSON value per mod id, through `window.GobboNet.modData` (`js/19-extensions.js`; for authors, `docs/MOD-DATA.md`). It is data and rides in `/state` and backups; never run anything out of it. `tests/test-mod-data.mjs` holds this.
- **The tour** (`js/25-tutorial.js`, 1.7.9) finds controls by `data-tour="..."`
  only. Moving a control is safe; renaming or removing its `data-tour` is not,
  and `tests/test-tutorial.mjs` will say so. A main control a newcomer needs
  can get a stop: one sentence, a `data-tour` target, and a fallback target if
  it can be hidden.
- **Feature notes:** one visible sentence; anything longer goes in a "?"
  tooltip (`.tip-btn` naming a hidden `.tip-body` by `aria-describedby`; see
  HINT TOOLTIPS in `js/18-utils.js`). Keep warnings in the visible sentence.
- **User content:** goes through `escapeHtml()` before it reaches the DOM.
  Text interpolated into inline handlers goes through `escapeJsAttr()`.
  Synced numbers are coerced with `Number()` before markup, and ids in URL
  paths go through `encodeURIComponent()`. `tests/test-render-escaping.mjs`
  lints the handlers.
- **Code from outside** (restores, backups, card files) always goes through
  `neutralizeUntrustedCode()` or `applyImportedCardCode()`, called directly,
  never behind a `typeof` guard: a missing quarantine must fail the restore.
  `tests/test-untrusted-code-paths.mjs` holds the list of ways in.
- **Mods:** user CSS and JS in the MODS panel, and per-character custom code,
  run with full page access. Imported cards arrive with custom code switched
  off.
- **Memory:** older messages are compressed into lore, one line per pass
  (`summarizeForLore`, `js/07-prompt.js`). The instructions are
  `LORE_DEFAULT_PROMPT`, or the card's own (`loreCustomPrompt`, `lorePrompt`,
  the editor's "Edit the lore summary prompt" box). Keep the default free of
  names and stories: small models copy examples, and lore is fed back as fact.
  An entry of three words or fewer is culled and written again, warmer, up to
  `LORE_SHORT_REROLLS` more times, then the pass fails rather than store it
  (`loreEntryWords`, which counts each character of scripts without spaces).
  The prompt itself is assembled in `buildContextMessages` (`js/08-rag.js`).
  llama-server reuses the last prompt up to its first difference, so anything
  that changes every message belongs near the end. The retrieved snippets go
  with the character unless `settings.retrievalNearEnd` (CONFIG > Prompt
  Order) puts them just before the newest message. The storybook field
  feeds retrieval through the local embedding model (`js/08-rag.js`,
  `docs/RAG_INFO.md`). A card's memory files (`memoryFiles`, issue #41) join
  the same pool, split at their headings; read them through
  `cardMemoryFiles()` and add them through `memoryPutFile()`, which enforce
  the names and limits.
- **Banned phrases:** a card's list becomes `logit_bias` in
  `buildLogitBias()` (`js/06-state-sync.js`, issue #51). It is per token: a
  word is banned at its own token or a safe leading piece, a phrase at its
  rarest word, and common words and short fragments never. Bans are picked
  from `/tokenize` with pieces, cached per model. There is no real CFG: the
  pinned llama-server (b12977 from 1.8.4; b12774 in 1.8.2 and 1.8.3) takes no negative prompt or guidance
  scale for chat models, and `n_probs` returns only the top N tokens, not the
  logits CFG would mix (checked against the b10456 source for 1.8.0, and for
  1.8.2 against b12910's, newer than the pin: its only cfg_scale is for
  diffusion and speech). Look again when `engine.sha256` moves; patching the
  engine would break its pin.
- **The Files panel** (1.8.0, `js/27-files-panel.js`): the conversation's
  files beside it, read from the messages as they stand -- nothing new is
  stored. `scanConversationFiles()` finds ```file:name blocks, text
  attachments and html/svg code blocks through `mdListFences()`, the same
  scanner `parseMarkdown()` renders with (`mdScanFences()` in
  `js/18-utils.js`), so a block's `data-fence` number matches. Same name,
  new version. HTML and SVG preview in an iframe sandboxed without
  allow-same-origin, under a CSP put first in the document that loads
  nothing from anywhere; scripts start off. EDIT attaches the user's version
  to the next message, which then counts as a version. The header button
  (`#files-toggle`) shows only while the chat on screen has a file or the
  panel is open (`_filesShowToggle()`, called from `filesPanelSync()` and
  `toggleFilesPanel()`); `chat.html` starts it `hidden`.
- **Group chats** (1.8.0, `js/29-groups.js`): a group is a record in
  `state.groups` (`normalizeGroup()` in `js/04-state.js`: every group from
  saved state, sync or an import goes through it) and a chat started from
  one carries `thread.groupId`. Generation is unchanged: `sendMessage()` and
  `regenerateFromThread()` ask `groupTurnCard()` which member replies, build
  the prompt with that member's card, and call `groupAfterReply()` when the
  reply is done, which starts the next member or ends the round. Whose turn
  it is is never stored; it is derived from the conversation, so deleting,
  rerolling, branching and sync cannot leave it wrong. A round's progress
  (`_groupRound`) and AUTO are memory only. `groupPromptContext()` decides
  what a member reads: its own messages as the assistant's, everyone else's
  as the user's with the speaker's name in front. Anything that needs "the
  character of this chat" in a group uses `replyCardForThread()` or
  `makeCastResolver(thread).cardFor(msg)`, not `getActiveCard()`.
- **Chat inspiration** (#80, `js/30-inspire.js`): the 💡 button beside the
  message box asks the loaded model for three ideas for the user's next
  message, written as the active persona, from the persona's description,
  the chat's lore and its last 12 messages. Picking one only fills the
  message box. It builds its own short prompt (`inspireBuildMessages`), never
  through `buildContextMessages()`, which can start a lore pass and archive
  messages; it stores nothing; and it never runs beside a reply:
  `sendMessage()` closes its tray (`inspireClose`) and `updateInputState()`
  closes it when a reply starts or the chat changes (`inspireSync`). The
  model's text reaches the tray only through `escapeHtml()`, and its buttons
  use one delegated listener, never inline handlers.
  `tests/test-inspire.mjs` holds this.
- **Which messages leave first** (`card.truncateFrom`, `js/08-rag.js`): when
  a chat outgrows its context, `buildContextMessages()` takes messages oldest
  first, or, for a card set to `'middle'`, keeps the chat's first two messages
  word for word (while they use at most 15% of the input budget) and takes
  from just after them. Both places messages leave go through the same
  helpers (`truncateOpeningCount`, `truncateArchiveOrder`,
  `truncateLastResortOrder`, `truncateTrimIndex`): the lore pass's batch and
  the send-time trim when lore is off. Read the field through
  `cardTruncateFrom()`, so a card without it is `'oldest'`. Folded messages
  are then not always a prefix of the chat, so anything that looks for "where
  the folded messages end" finds the last folded one, as the lore divider in
  `js/13-dashboard.js` does. `tests/test-truncate-from.mjs` holds this.
- **A toast that opens a chat** (`showModelSwitchToast(msg, kind, ms,
  { threadId })`, `js/02-model.js`): with a chat id the header toast becomes
  a button (`t-link`, `role="button"`, `tabindex="0"`) that opens that chat
  on click, or on Enter through the `role="button"` key handler in
  `js/18-utils.js`. Only a showing linked toast takes clicks
  (`#model-switch-toast.visible.t-link`); every other toast keeps
  `pointer-events: none`, and the link is cleared when the toast times out or
  another toast replaces it. A reply that finishes in a chat other than the
  one on screen goes through `notifyReplyFinishedElsewhere()`
  (`js/10-chat.js`), from each place a reply can settle off-screen.
  `tests/test-reply-toast-link.mjs` holds this.
- **Folders for characters and personas** (CAST FOLDERS, `js/15-cards.js`):
  `state.cardFolders` and `state.personaFolders` (`{ id, name, collapsed }`,
  read through `normalizeCastFolders()` in `js/04-state.js`), named by
  `card.folderId` / `persona.folderId`. A folderId that names no folder here
  is "no folder" at paint time (`castFolderKeyFn`), as for chats (#61); the
  stored value is left alone. `renderCastGrid()` draws both grids: flat, as
  before, with no folders; otherwise a section per folder with its rows in a
  `.cast-folder-body` (id from `castSectionId`), then NO FOLDER. Array
  position is still the order, and `moveCastEntry(..., keyOf)` moves an entry
  past the next member of its own folder. The Characters, Personas and
  one-character exports carry the folders in use; imports place them with
  `_placeImportedCast()` (`js/21-data.js`), by the chats' rules.
  Rows drag (`castDragAttrs`): onto a folder header or NO FOLDER to file or
  unfile, onto another row of the same kind to sit beside it in its folder
  (`castPlaceBeside`). NO FOLDER is always drawn once folders exist, as a
  drop target. The home screen's "Your characters" uses the same folders
  (`landingCharsHtml()` in `js/13-dashboard.js`) and shares `collapsed` with
  CAST; the card kind's render also redraws the home screen when it shows
  (`castRefreshLanding`). `tests/test-cast-folders.mjs` holds this.
- **Keyboard access** (PR #77): a row that holds buttons of its own (a chat,
  a folder, a character or persona, a home-page card) can't be a `<button>`,
  so the part that opens it is `role="button" tabindex="0"`, and one keydown
  listener in `js/18-utils.js` clicks it on Enter or Space. Repaints of the
  sidebar, the messages, the home page and the character and persona grids
  go through `keepFocusAcross()` (`js/12-render.js`), which puts focus back
  on the same control in the new copy, and the sidebar and home page skip a
  repaint that would change nothing (`sameMarkup()`). Focus that came from a
  click is marked `data-pointer-focus` on `<html>`, so a row's hidden buttons
  also open for a screen reader's focus. A new clickable row keeps to this;
  `tests/test-accessibility.mjs` holds it.
- **Control names** (PR #78): a button that shows only a symbol carries
  an `aria-label` (built ones too: a chat's buttons sit in a group named
  after the chat, each button its one word), every number box and checkbox
  has a label or an `aria-label`, and the web search button is "Web search"
  whatever its tooltip says. A new control keeps to this;
  `tests/test-accessibility-names.mjs` holds it.
- **Panels are dialogs** (PR #79, `wireDialogs` in `js/18-utils.js`): one
  MutationObserver on each `.modal-backdrop`'s `open` class makes every panel
  a named `role="dialog"`, moves focus into it, keeps Tab inside, hides what
  is behind it from screen readers (`aria-hidden`, not `inert`) and returns
  focus to the opener on close, so no open or close function knows about it.
  A new panel needs only to be a `.modal-backdrop` in `chat.html` with an
  `<h2>`. Escape in ADD A MODEL closes just the catalogue. A file button
  (a `<label>` around a hidden file input) is `tabindex="0" role="button"`
  and opens on Enter or Space. `tests/test-accessibility-dialogs.mjs` holds
  it.
- **The update button** (1.8.0, `js/28-update.js`, `internal/update`):
  the page only ever asks this server; the server asks GitHub, and only when
  CHECK FOR UPDATES is pressed. Never add an automatic check: PRIVATE BY
  DESIGN promises the network is touched only when asked. What is installed
  is decided server-side (GobboNet's own releases only, GitHub's SHA-256,
  the program's own version, `update.Newer`), not by the page. Whatever it writes has to be removable: `<data_dir>/update` (its
  downloads) is in `gobbonet uninstall`'s list, and the Windows uninstaller
  deletes `gobbonet.exe.old*` and `gobbonet.new.exe` (`swap`, `NewPathFor`).
  A new file there needs both, or uninstalling leaves a folder behind.
  That goes for everything in the data folder: 1.8.4 and 1.8.5 added
  `comfyui` and `kokoro` without it, and uninstalling left gigabytes and the
  pictures drawn from chats. Each has its own `Uninstall` now
  (`internal/comfy`, `internal/tts`, `internal/mods`), which deletes only the
  names GobboNet makes: a chosen `data_dir` can hold the user's own ComfyUI.
  Nothing is signed since 1.8.2: a release is its files on GitHub, so the
  GitHub account is what guards updates (docs/UPDATES.md).
- **Auto Reroll** (1.8.0): a card's off-limits words (`autoRerollWords`,
  switched on by `autoRerollEnabled === true`) are checked against the
  visible reply as it streams, never the reasoning; a hit stops the try and
  `runGenerationWithReroll()` (`js/03-generation.js`) generates it again, up
  to `autoRerollMax` more times, the last try running to its end. It wraps
  `runGenerationWithTools()` and is where `sendMessage()` and
  `regenerateFromThread()` start a reply. A reply that ran a tool, one the
  user stopped, and one finished while the page was closed are never
  rerolled. Banned Phrases in the card editor points to it.
- **Model links:** a chat remembers the model that wrote its last reply
  (`thread.model`) and a character can name one (`card.preferredModel`, the
  editor's "Model for this character"). Opening a chat, or starting one,
  follows them as CONFIG > Model Switching says (`modelFollow`: ask, auto,
  off), through `followModelForThread()` in `js/02-model.js`. Both are file
  names only, checked by `isPlainModelFile()` (the server's
  `models.CheckFileName`), and only ever match an installed model. The page's
  switches go as `/swap-model {"auto": true}`, which the server refuses with
  409 busy while any reply is being written (`Supervisor.SwapAuto`).
- **Tools:** a card's custom code can offer the model functions with
  `gobbo.tool(name, { description, parameters }, fn)` (`js/23-card-code.js`).
  They are sent as the OpenAI `tools` array only while the card's "Let the
  model call this card's tools" box is ticked (`toolsEnabled === true`, off
  by default and cleared on import). `runGenerationWithTools`
  (`js/03-generation.js`) wraps the transport: the stream feeder collects
  `tool_calls` deltas, the page runs each call (`runCardTool`; errors go back
  to the model as text), appends the assistant turn and one `tool` message per
  call after the built context, and asks again, for up to `toolMaxRounds`
  rounds, then once more without `tools` for the answer. The four limits
  (rounds, time per call, result size, argument size) are settings in CONFIG
  > Characters & Chat > Card Tools, read through `cardToolLimit()` with a
  floor and ceiling each (1.8.0). Each tool records `source: 'card'`; MCP adds
  `'mcp'` to the same loop.
  The engine must run with `--jinja`; a refusal is retried once without tools
  and noted in the reply. Consent is re-checked before every request and
  before calls run, and a call is refused if another card owns the registry
  by then. Arguments are the model's, parsed but not schema-checked: card
  authors validate them. Calls are stored on the message as `toolCalls`,
  kept per variant, and shown as a collapsed block; completed rounds' text
  rides along as `toolPrefix` so a reload mid-round replays onto it. There
  are no built-in tools. `tests/test-card-tools.mjs` pins all of it.

---

## Testing

```sh
for f in tests/*.mjs; do node "$f" || echo "FAILED: $f"; done   # frontend, no install step
for f in tests/*.py;  do python3 "$f" || echo "FAILED: $f"; done # launcher, installers, wizards
bash ./scripts/stage-web.sh && go test ./...                            # Go 1.25+
```

- **Frontend suites** load the real files out of `js/` and run them in Node's
  `vm`, so they test what ships.
- **Batch and PowerShell files** are checked statically.
  `tests/test-model-menu-input.py` also runs one `launch.bat` block through a
  small cmd interpreter.
- **`tests/test-linux-onboarding.py`** needs a built `linux-amd64/gobbonet`
  and an engine. `bash ./scripts/make-zip.sh` produces both.
- **Logs:**
  - **Diagnostics:** `gobbonet doctor` checks the config, engine, storage,
    port, LAN addresses and firewall.
  - **Server:** writes to its console, or to `launch.log` under the data
    directory when started from the Linux launcher.

## Building

- **Go:** 1.25 or newer, no cgo. Run `scripts/stage-web.sh` before `go build`, or the
  binary has no chat page.
- **ZIP:** `bash ./scripts/make-zip.sh` builds both servers and refuses to produce an
  archive with a platform missing or a stale version stamp. It needs the pinned
  OpenSSL 3 in `linux-amd64/openssl3` first (`bash ./scripts/fetch-openssl3.sh
  linux-amd64/openssl3`), for the update archive too. `gobbonet-launch` puts that
  folder on the library path only when the system's loader cannot find OpenSSL 3
  (Fedora 45 and later), and writes `openssl=` into `engine-choice`
  (`tests/test-openssl3.py`). The `.deb` and `.rpm` never carry it.
- **Installers:** `installer-win/` (NSIS), `installer-linux/build-deb.sh`,
  `installer-fedora/build-rpm.sh`. All of them read `engine.sha256`.
  `installer-linux/build-appimage.sh` makes the AppImage from the `.deb`, so it
  carries the same engine; its own download, the AppImage runtime, is pinned
  in the script.

Details: [docs/BUILDING.md](docs/BUILDING.md).

## Docs that describe the past

#63's docs batch (1.7.8) brought `README.md`, `TROUBLESHOOTING.md`,
`docs/PURGE.md` and `docs/GO_SERVER.md` up to the Go server. What is still
historical on purpose:

- `docs/archive/` holds investigations, roadmaps and design notes from past
  releases (moved there in 1.7.9). `GO_CONFIG_SPLIT.md` is the design note from before the config was
  built. Its status block says what changed; the code wins.
- `docs/changelog/` records each change as it was made. Old entries name files
  and behaviour that later changed.
- Anything about `fileserver.ps1` or `GOBBONET_LEGACY_SERVER` describes the
  PowerShell server that 1.8.0 removed. `stop-gobbonet.bat`, the installer and
  `gobbonet doctor` still name it, to deal with a copy left behind by an
  update (`tests/test-legacy-removal.py` lists every place allowed to).

The website is not in this repository, so its download sizes and browser
notes (#63) have to be fixed there.

---

*Brought to you by the GoblinCorps. No corpo money, no venture capital, no
masters.*
