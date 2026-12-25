# The Go server

`gobbonet` is a single binary that serves the chat UI, proxies to llama.cpp, syncs
chat state across devices, and — when you ask it to — starts and supervises
llama.cpp itself.

It replaced the runtime half of the 1.7 PowerShell server (`fileserver.ps1`)
and `launch.bat`'s monitor loop; 1.8.0 removed both, so it is the only server.
The setup half (hardware probe, model download) still lives in the launcher
scripts.

## Build

```sh
go build -o gobbonet ./cmd/gobbonet
```

Go 1.25+. No cgo, no runtime dependencies — the result is one file, with the
chat page compiled in (run `bash ./scripts/stage-web.sh` first; see below).

## Releases

```sh
bash ./scripts/build-release.sh
```

Cross-compiles for linux/amd64, linux/arm64, windows/amd64, darwin/arm64 and
darwin/amd64, and bundles each binary with the fallback model catalogue
(`models.ini`) into an archive under `dist/<version>/` with a `SHA256SUMS`.
There is no `web/` beside it any more: the page is inside the binary.
Static, `-trimpath`, no cgo — a tester unpacks it and runs it.

Builds are stamped `<VERSION>-go-<short sha>` at link time — the release half
read from the `VERSION` file at the repo root, the sha from `git rev-parse`, so
`1.5.8-go-afb7e0d`. `installer/build-installer.sh` reads the same file and
stamps the same string, which is why the two cannot drift apart again. Every
build reports it from `gobbonet version`, the startup banner, and
`/health-fileserver` — the last so a tester can copy a build identity out of a
browser without a terminal.

The release half is **upstream's number, not ours**. This port tracks a
GobboNet release; a build stamped `1.5.1-go-<sha>` on a tree carrying 1.5.8's
frontend names a release it is not built from, and says so everywhere the
version is reported. `VERSION` therefore holds the upstream release, and
`internal/version/version_test.go` fails the suite when it disagrees with the
nearest upstream release tag reachable from `HEAD`:

```
VERSION is "1.5.1" but the nearest upstream release tag is v1.5.8.
Every build stamped from this tree reports 1.5.1-go-<sha>, which names a
release it is not built from. Set VERSION to 1.5.8, or explain the gap here.
```

The tag is the check and not the source, because a release build cannot assume
a clone with tags fetched. Where there are none — a shallow clone, an export —
the test skips and names what it could not verify.

So: after merging an upstream release, set `VERSION` to that release, commit,
and run the build. Nothing else carries a version literal.

The script refuses to build from a dirty tree. A stamped sha that does not
describe the code inside the binary is worse than no stamp: a bug gets reported
against a commit that does not contain it and cannot be reproduced.
`--allow-dirty` overrides, and marks the version `-dirty` so it stays obvious.

The frontend is compiled into the binary. `stage-web.sh` copies the repo-root
frontend (`chat.html` plus `js/` and `css/`) into `internal/webui/assets` and
derives `favicon.ico` from `gobbonet.ico`; `go:embed` takes it from there.
`build-release.sh` and `make-zip.sh` run it for you, and a build that skips it
produces a binary with no page in it, which the server reports rather than
serving 404s.

It used to be staged into `./web` and shipped beside the executable. Keeping a
second *committed* copy of 40 upstream files was how the fork drifted without
anything reporting it — and staging solved that only inside the repo. In a
user's install the same two-copy problem remained, and the copy beside the
binary won: dropping a new release over a folder replaced the root frontend and
left `web/` alone, so the server went on serving the old page and every
server-side feature of the release looked missing. One artifact cannot drift
from itself.

A disk directory is still served if `web_root` names one, layered over the
built-in copy so a partial override is a modified page rather than a broken one.
It is never discovered — see `internal/server/webroot.go`.

## Run

```sh
./gobbonet                       # serve, using the discovered config
./gobbonet serve --config PATH   # serve, using a specific config
./gobbonet set-password          # set or change the access password
./gobbonet check                 # probe the upstream and report what it says
./gobbonet config get llm_url    # read one setting (for launcher scripts)
./gobbonet config set llm_url http://192.168.1.100:8080
./gobbonet config keys           # list every settable key
```

A list key takes words (`config set allowed_hosts "a.example b.example"`) or,
for items with spaces in them, a JSON array:
`config set model_dirs '["/home/me/My Models", "/mnt/models"]'`.
`config get --json KEY` prints a value as JSON, so a script reading a list
gets the items back whole (1.8.0).

Every subcommand takes `--config PATH`, `config get`/`set` included — a launcher
that pins an explicit config must be able to read and write that same file
rather than whichever one discovery happens to find.

The first run writes a fully commented `config.toml`, tells you where, and exits.
Read it, adjust `llm_url` and `server_exe`, and run again.

The UI is on **9066** and llama.cpp on **11437**. Neither is the number it used
to be. 8080 is the most contended port on a developer machine — and on Windows
the dynamic ranges Hyper-V, WSL2 and Docker Desktop reserve can swallow it, so
the bind fails in a way `netstat` cannot explain. 11434 is Ollama's default,
which was worse than a collision: the launcher saw *something* answering there,
concluded llama-server was already up, skipped starting its own, then found
nothing healthy and restarted. Upstream moved both in 1.5.8 and this follows.

An existing install does not move. `config.toml` is written with explicit values
on first run, so only a fresh one sees the new defaults.

## When the LAN bind is refused

`listen_host` defaults to `0.0.0.0` so a phone on the same network can reach the
UI. When the machine refuses that bind, the server takes loopback instead and
keeps running rather than exiting.

That is deliberate: this process serves the chat page. Failing outright meant a
user whose machine would not allow a wide bind lost desktop chat entirely while
llama.cpp stayed healthy on its own port — which reads as a front-end bug. Phone
access needs the wide bind; chat on this machine never did.

The fallback only ever **narrows** what is exposed. There is no path from
loopback out to the network, so a server configured to stay local cannot be
widened by a failure. A machine that can bind the network still does.

It applies to permission failures (`EACCES`, `WSAEACCES`), addresses this machine
does not have (`EADDRNOTAVAIL` — a `listen_host` pinned to a LAN address DHCP
later moved), and unsupported families (`::` with IPv6 off). It deliberately does
**not** apply to `EADDRINUSE`: the port is occupied, and moving somewhere quieter
would hide the most common startup failure there is.

The banner reports the address actually bound, never the configured one, and
`/health-fileserver` carries the same fact for anyone who cannot read a terminal:

```json
{ "lan_access": false, "listen_host": "127.0.0.1", "listen_port": 9066,
  "lan_bind_denied": "listen tcp 0.0.0.0:9066: bind: permission denied" }
```

On Windows, a bind refused on *every* address usually means the port sits in a
range reserved by Hyper-V, WSL or Docker Desktop. `netstat` shows nothing
listening because nothing is — the range is reserved, not occupied. Check with
`netsh interface ipv4 show excludedportrange protocol=tcp` and pick a port
outside every listed range.

## Choosing the address and port from CONFIG

Since 1.7.7, CONFIG's *Phone & Other Devices* box shows the addresses phones
can use and saves `listen_host` / `listen_port` through `GET`/`POST /lan`
(`internal/server/lan.go`). A save applies on the next start. Nothing rebinds
under the page that asked.

**A `listen_host` naming one specific network address is served on loopback
too** (`127.0.0.1`, or `::1` for an IPv6 address). Pinning narrows what the
network can reach, never what this machine can: the launchers open and probe
`127.0.0.1`.

**`POST /lan` refuses a save that would not start:**

- an address this machine doesn't have;
- a port outside 1024–32767 on Windows (`launch.bat`'s bounds) or 1024–65535
  elsewhere;
- the engine's ports;
- a port that is taken right now.

It also refuses a request whose `Origin` is not this server.

**On Windows it also writes `.gobbonet-port`.** `launch.bat` takes the port from
there, and would otherwise put the old one back.

## Orphaned llama-server processes

Stopping llama-server is handled in-process: Ctrl+C, SIGTERM, a model swap and an
unexpected child exit all run the same group cleanup, which signals the whole
process group so llama.cpp's helpers cannot survive holding VRAM and the port.

None of that runs if `gobbonet` itself is killed without warning — `taskkill /F`,
Task Manager's "End task", a panic, an OOM kill, or closing the console window a
shortcut opened. On Windows the child is therefore also assigned to a **job
object** with `JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE`, so the kernel terminates the
whole tree when this process dies for any reason at all. Job membership is
inherited, so llama-server's own helpers are covered too.

There is no equivalent on Unix and none is faked. `PR_SET_PDEATHSIG` fires on the
death of the creating *thread*, and Go does not guarantee the runtime thread that
forked the child outlives it — a retired thread would kill a healthy
llama-server mid-generation. A rare leak after an abnormal exit is the better
trade. On Unix only a `SIGKILL` of `gobbonet` leaks, and that is a deliberate act
rather than the routine "close the window" gesture it is on Windows.

Unlike the launcher scripts there is no `.gobbonet-port` file and no silent
clamp to 1024–32767. The port is already a config key the installer writes and
`config set listen_port` edits; a second file saying the same thing is a second
thing to disagree. A port outside 1–65535 is an error, not a substitution — the
reasoning for staying under 32768 is in the generated file's comments, where
someone choosing a port will actually read it.

## Config discovery

First hit wins:

1. `--config PATH`
2. `$GOBBONET_CONFIG` (`$GEMMA_CONFIG` still works, with a deprecation warning)
3. `$XDG_CONFIG_HOME/gobbonet/config.toml`
4. `~/.config/gobbonet/config.toml`
5. `./config.toml` — matches the Windows layout, next to `launch.bat`

The chat page can edit the file in use: CONFIG > **Config File**, from a browser
on the PC GobboNet runs on (never from another device, since the file decides
which programs GobboNet starts). It hides `access_secret` and `llm_api_key`,
refuses a save that would stop the next start, and keeps the previous version
as `config.toml.bak`. Changes apply on the next start.

Config and data are deliberately separate: config in `~/.config/gobbonet`, data
(state backup, models, logs) in `~/.local/share/gobbonet`. Nothing large is ever
written next to the config file — `model_dir` defaults to `<data_dir>/models`,
not to a directory beside `config.toml`.

`perf.toml` is the one other file in the config directory, and it is config
rather than data: see **Runtime tuning** below.

Relative paths inside the config resolve against the config file's own directory,
so a portable install that keeps everything in one folder behaves the way the
Windows tree always did. That is what `model_dir = "./models"` opts into.

`gobbonet config get` / `set` exist so the launcher scripts never have to parse
TOML — Go stays the only TOML parser in the tree. `set` edits the file line by
line, so every comment survives.

## Runtime tuning

`ctx_size`, `gpu_layers` and `kv_cache_type` are llama-server launch arguments,
and the settings panel can change them without anyone editing a file. It reads
and writes `/perf`, then posts the model it already has to `/swap-model` to
apply — deliberately reusing the hot-swap path, so there is one restart
mechanism with one lock and one status feed rather than two that can race.

The override lives in a **`perf.toml` beside `config.toml`**, not in it.
`config.toml` is the auto baseline: `installer/gobbonet.nsi` writes `ctx_size`
and `kv_cache_type` into it from the hardware probe, and off Windows a human
writes them by hand. Reset deletes `perf.toml` and the baseline is simply there
again.

Writing into `config.toml` instead would be simpler and wrong. The first save
destroys the probe's numbers, after which "reset to auto" can only mean the
compiled-in 16384/99/q8_0 — which is exactly backwards on the machines that
need reset most. A 6GB card probed down to `ctx_size = 8192` would be reset *up*
to 16384 and stop loading, by the button labelled "put it back how it was".

Two things follow from that split:

`config get ctx_size` reports `config.toml`, because that is the file `config
set ctx_size` writes. Only the serve path overlays `perf.toml`. A getter and a
setter that disagreed about which file they meant would be worse than either
layer alone.

A `perf.toml` that is unparseable or out of range **stops the server**, naming
the file and the value. The PowerShell server warned and fell back to its auto
values; this does not. The file is only ever written by code that validates
first, so a bad one means a hand edit — and running settings the user did not
choose, having noticed they did not choose them, is the quiet substitution this
port keeps removing. Deleting the file is always the way out, and the error says
so.

Startup reports an override when one is in force. A model that fails to load
because of a context size set weeks ago is otherwise a mystery with no visible
cause.

## Local mode and remote mode

Set `server_exe` to a llama-server binary for **local mode**: this process starts
llama.cpp, restarts it if it crashes (exponential backoff), and hot-swaps models
on request.

Leave `server_exe` empty for **remote mode**: `llm_url` points at a server
something else manages.

Both modes have full feature parity except hot-swap. Auth, state sync, generation
jobs, web search, RAG, characters, personas, lore, and everything else behave
identically. `/health-fileserver` reports which mode is active and whether
hot-swap is available, and the frontend adapts.

A non-empty `server_exe` pointing at a file that doesn't exist is a **fatal
error**, not a quiet fall back to remote mode. Non-empty is a statement of
intent; the old behaviour turned one typo into a server that proxied into a void
while reporting `"status":"ok"`.

## Platform coverage, and what is missing off Windows

The **server** is fully cross-platform. `build-release.sh` cross-compiles
linux/amd64, linux/arm64, windows/amd64, darwin/arm64 and darwin/amd64, and every
runtime feature above works identically on all five: auth, state sync, generation
jobs, proxying, hot-swap, GGUF identification, process supervision.

**First-run setup does not.** Hardware detection (`hardware-probe.ps1`) and the
guided model download (`launch.bat`, wrapped by the NSIS wizard) are PowerShell
and batch, and they are what turn a bare binary into a working install. On
Windows the installer runs them for you. On Linux and macOS there is currently no
equivalent: you write `config.toml` yourself and fetch a GGUF yourself.

That is a deliberate scope line, not an oversight. Bringing the two into line
means one of:

1. **Leave it.** Cheapest. Non-Windows first run stays manual.
2. **Port detection to Go** as `gobbonet probe`, emitting the same JSON and INI
   (`nvidia-smi`, `/sys/class/drm`, `sysctl` on Darwin). NSIS would then call the
   Go binary, `hardware-probe.ps1` retires, and all three platforms share one
   flow — at the cost of owning hardware-detection edge cases that upstream's
   probe spent ~2,000 lines learning, on platforms it never targeted.
3. **Port only the catalogue.** It is already machine-readable as
   `catalog/models.ini`; a `gobbonet setup` CLI could drive the download while
   probing stays behind a platform-specific interface.

Current state is (1). (2) is the one that actually retires `launch.bat` and gets
Unix-philosophy parity rather than a Windows installer with two second-class
ports hanging off it, and is the recommended next step — as its own piece of
work, not folded into a release.

## Passwords

`access_secret` holds an Argon2id hash. A legacy `salt:hash` SHA-256 secret from
a Windows install still verifies and is **rewritten as Argon2id on the next
successful login** — users migrate by logging in once, with no forced reset.

`POST /login` is rate limited per source IP (burst of 10, refilling one every six
seconds). Constant-time comparison stops an attacker learning the password a byte
at a time; it does nothing about simply trying a lot of passwords.

## Host header

The server binds `0.0.0.0` by default, which puts DNS rebinding in scope. IP
literals, `localhost` and any `*.local` name are always accepted — that covers
normal LAN use, where you type an address rather than a name. Any other hostname
must be listed in `allowed_hosts`.

For DuckDNS, Tailscale MagicDNS (short names or full `.ts.net` names), or your
own domain, first open GobboNet by IP address or `localhost` and sign in. In
**CONFIG > Network access**, add the exact names you control, one per line,
then choose **SAVE NETWORK NAMES**. A pasted HTTP(S) address is accepted; only
its hostname is saved. Changes apply immediately and survive restart. These
are server settings, separate from the other CONFIG settings and their Cancel
button. To remove the name you are currently using, connect by IP first.

An `unrecognised Host header` response means the request reached GobboNet but
its hostname is not trusted. Pointing DuckDNS at the same IP does not make its
Host header the same as a request to the IP. Do not disable the check or allow
all DuckDNS/Tailscale domains: an unrelated hostname can resolve to your IP too.

For existing versions without the panel, add the names at the **top level** of
the active `config.toml` (before any `[table]` headings), then restart GobboNet:

```toml
allowed_hosts = ["my-goblin.duckdns.org", "desktop.your-tailnet.ts.net", "desktop"]
```

The CLI alternative is `gobbonet config set allowed_hosts "my-goblin.duckdns.org desktop.your-tailnet.ts.net desktop"`.
Use your own names. This setting does not configure DNS, port forwarding, TLS,
or Tailscale routing. Password authentication still applies; a new hostname
may ask you to sign in again. Use a private VPN for remote access.

## Generation jobs

`/llm/jobs*` holds the upstream connection so a reply survives the browser
navigating away, the tab closing, or a phone locking. Since 1.8.2 lore passes
go through it too (`?kind=lore`, below).

Jobs are held **in memory** — no disk spooling, no cancel flag files. Cancellation
is a `context.Context` that propagates into the upstream request, so a cancel
frees the llama.cpp slot immediately.

### A job always reaches a terminal status

The frontend polls until a job stops being `running`, so anything that leaves it
there is a spinner that never ends with nothing logged to explain it.

`http.Client.Timeout` cannot be used to prevent that: it covers the whole request
*including* the streaming body, so any value large enough for a real generation is
far too large to catch a wedged upstream. The bounds are staged instead, the same
way `internal/proxy` does it:

| Stage | Window | Catches |
|---|---|---|
| Dial | 10s | upstream not listening |
| First byte | 5 min, `reply_start_timeout_seconds` | socket accepted, nothing sent — a deadlocked llama.cpp, a GPU hang, a firewall that DROPs |
| Gap between chunks | 10 min | a stream that stalls mid-generation with no EOF |
| Total runtime | none, unless the user sets one | only the limit the user chose in CONFIG |

The first-byte window is generous on purpose — a 40K-context prefill can run well
past thirty seconds before the first token — and since 1.7.8 it is
`reply_start_timeout_seconds` in `config.toml` (default 300, 10 to 86400), for a
long prompt read on the CPU. It applies to the jobs every reply and, since
1.8.2, every lore pass goes through, and to the `/llm` route a page without
jobs (file://) still streams from; `/embed` keeps 5 minutes, and web search has
its own 10-second limit (below).
A model load has its own bound, `model_load_timeout_seconds` (default 180, 10 to
7200): start-up, a swap, the reload after idle stand-down, and a restart from
CONFIG > Performance. `/swap-status` reports it as `load_timeout_seconds`, and the
page waits that long plus 30 seconds, so the server's reason always arrives
before the page gives up. Both messages name the setting.

`/swap-model` takes `{"file": "<name>.gguf"}`, a plain file name in the models
folder. Since 1.8.0 it also takes `"auto": true` for a switch the page makes on
its own (model links, #52): that one is refused with 409 and `"busy": true`
while any reply is being written for any device, and `/swap-status` carries
`"busy": true` for as long as that lasts. A swap picked from the model menu
has no `auto` and is not held.

When a load fails, `/swap-status` also carries `cause` (`engine_too_old`,
`incomplete_file`, `out_of_memory`, `file_not_found`), `advice` (one plain
sentence for it) and `log` (`llama-server.log`, the file's name only), beside
the engine's own line in `message` (1.8.0, #67). The cause is read from the
whole of the engine's output, so llama.cpp's sign-off line no longer hides it;
see `internal/supervisor/cause.go`. Every engine run starts a marked section of
`llama-server.log`, which `gobbonet doctor` reads for LAST MODEL LOAD.

`/model-check` is CHECK FILE: POST `{"index": N, "source": "catalogue"}`
re-hashes an installed catalogue model against the catalogue's pinned SHA-256
with no network; `"source": "huggingface"` first asks huggingface.co for the
checksum it records, and is sent only from the "Ask HuggingFace" button. GET
polls. `/gpu` lists the devices the engine itself sees (`llama-server
--list-devices`, run once and cached) and saves `gpu_device` and
`gpu_prime_offload` (1.8.0, #72). The between-chunks watchdog
bounds the **gap**, never the total, so a long healthy generation is never cut off.

**There is no fixed total cap** (since 1.7.7). There used to be one — thirty
minutes — and it stopped replies that were still streaming. How long a reply may
run is now the user's call: CONFIG → *Infinite Runtime Bug Fix* sets a limit,
and the page sends it with each job as `POST /llm/jobs?max_runtime_s=N`, so the
server enforces it too and it still holds with the tab closed. The server allows
15 seconds past it (`pageCapGrace`) so that while the page is open, the page's
own stop — which carries a note explaining it — lands first. No parameter, or
`0`, means no limit; anything else that is not a whole number of seconds is
refused with 400 before the running generation is touched. Memory stays bounded
regardless: one job's buffer is capped at 128 MiB.

Why a job stopped travels as a context *cause*, because a watchdog trip and a
user pressing Stop are the same cancellation at the socket. Only the cause
separates them, and reporting a generation that died on its own as `cancelled`
tells someone their own click stopped a reply they were waiting for. A watchdog
trip and a runtime-cap expiry both report `error` with a message naming which
bound was hit; a real cancellation still reports `cancelled`.

Bytes that arrived before a stall stay readable — a half-written reply on screen
is not replaced by an error.

A POST past `job_max_concurrent` (default **1**) **supersedes** rather than
queues or refuses. It used to answer 429, and both halves of that were wrong.
llama-server runs one slot, so a cap of four only bought a queue it could not
serve: press Stop, send again, and the new generation sat behind a request still
running because llama-server had not noticed the disconnect yet. And a 429 to
someone who just pressed Send is a refusal, when what they want is plainly the
new generation and not the old one.

The wait is the part that matters. The oldest live work is cancelled and then
**waited out** — up to five seconds — before the new request is dispatched.
Dispatching the moment the context is cancelled would queue the new request
behind a connection llama.cpp has not finished tearing down, which is precisely
the stall this removes. The signal is the worker goroutine returning, which
happens strictly after the upstream response body is closed.

Only enough work is shed to get under the cap, oldest first. At the default of 1
that is upstream's behaviour exactly; above it, shedding every live worker would
throw away generations that had room to run. And shedding happens *after* the
request body is validated, so a malformed request from a buggy client cannot
kill a generation the user is reading.

Poll responses carry the SSE bytes base64-encoded in `chunk_b64`, and the window
is a plain byte range with no character alignment — byte-for-byte the framing
the PowerShell server defined. `js/03-generation.js` reads `chunk_b64` and nothing
else, and it does not error on an unrecognised payload: it leaves the offset
where it was and polls a healthy job forever with nothing to show. Character
splits are the client's problem to solve and it already does, decoding with
`TextDecoder(..., {stream: true})`.

An earlier revision sent raw UTF-8 in a `chunk` string to save the 33% base64
overhead. That is why the alignment logic existed — Go's JSON encoder turns a
split character into U+FFFD — and it is why both are gone.

### Keys, lookups, lore passes and the model wake (1.8.2)

What a page needs when it may be frozen or thrown away while it waits:

| Request | What it does |
|---|---|
| `POST /llm/jobs?key=K` | The same key is the same job: a second POST with `K` answers `200 {"id", "status", "existing": true}` and starts nothing, supersedes nothing. A key is 8 to 64 letters, digits, `-` or `_`; anything else is 400 before any running job is touched. |
| `GET /llm/jobs?key=K` | The job `K` started, as a poll with no bytes would describe it, or 404. Without `key` the route is still POST-only (405). |
| `POST /llm/jobs?kind=lore` | A lore pass. It is logged as one (`[jobs] started lore <id>`), and its `max_runtime_s` — the page's lore timeout — gets no `pageCapGrace`: no page timer runs against it. Any other short lowercase word is accepted and only logged. |

**The POST answers at once.** Waking a stood-down model, and waiting out a model
load, used to happen inside the POST, which then took as long as the reload to
answer — and a phone that slept through it lost the job id. Now the job is
published first, the wake is its own wait, and polls report `"phase":
"loading"` until the request goes upstream (`"generating"` after). The runtime
limit starts when the model is ready, so a reload never counts against it, and
`started_at` is stamped then too (it measured the same span before 1.8.2, when
the job was only created after the reload). A model that cannot be woken fails
the job — `error`, `cause: "not_ready"`, the reason in `error` — where it used
to fail the POST with 503. A job superseded, stopped or shut down while it
waits never reaches the model.

**Why a job ended** is a field of its own, `cause`, beside the status:
`superseded` (a newer generation took the model), `cancelled` (the page asked:
Stop, or an acknowledgement of a live job), `expired` (its runtime limit),
`stalled` (silent mid-stream), `reply_start` (never started answering),
`not_ready`, `upstream` (refused; `upstream_status` carries llama.cpp's status
code), `connection` (refused, reset or dropped) and `shutdown`. A lore pass is
retried on the next turn when it was interrupted rather than failed, and a 400
is re-fitted where a 503 is waited out, so these are fields rather than
wording to parse. The first ending recorded is the one that stands: a shutdown
marks its jobs `interrupted`, and the worker noticing its cancelled context a
moment later no longer rewrites that as `cancelled`.

A lore job takes the model as any new generation does: past
`job_max_concurrent` it supersedes the oldest, so a reply still being written
for another device is stopped by the lore pass of a newer turn, where before
it was stopped a few seconds later by that turn's reply.

Replies use keys too (1.8.2, `docs/changelog/CHANGELOG-1.8.2-message-safety.md`).
The page commits a reply's key with the conversation before the POST, finds
the job by it when the POST's answer is lost, and acknowledges a finished job
(`DELETE`) only once its reply is saved in the browser. A page frozen or thrown
away at any point of a reply either collects it or knows it never started.
Nothing changed on the server for this.

## Model identification

`model_dir` is scanned on demand and every GGUF's header is read for ground
truth — architecture, embedded chat template, context length. The same
classifier runs against a remote server's `/props`, so a model is identified by
one set of rules whether it is local or not.

Two things the scan deliberately does:

**Context length always comes from the metadata.** The filename hard overrides
(llama3, mistral-small, mistral-nemo, granite, command-r) decide which chat
template to use and nothing else. Advertising a model's theoretical window when
the server was launched with `--ctx-size 8192` makes the UI offer a context
llama.cpp rejects on every request past the real limit.

**Multimodal projectors are excluded.** Vision models ship `mmproj-*.gguf` next
to the weights, so a plain scan finds them. llama-server takes a projector via
`--mmproj` alongside a real `--model`; handed one as `--model` it refuses to
load. The header is authoritative (projectors declare architecture `clip`); the
filename convention only decides files whose header cannot be read.

The `family` a model reports is a key `chat.html` looks up in its stop-string
table, by exact match. Architecture-derived families are normalised to that
vocabulary — `qwen2`, `qwen3moe` and `phi3` all report `qwen`/`phi` — because a
miss means the model's turn markers get rendered to the user as content.

## Web search

Since 1.8.2 this server makes the searches itself (`internal/search`), behind
fixed routes in `internal/server/search.go`. Nothing under `/search` is
forwarded anywhere.

| Route | Who | Does |
|---|---|---|
| `GET /search/status` | any signed-in device | where searches go, and whether that is ready; worked out from the settings, no network |
| `POST /search/query` | any signed-in device | `{query, max_results, max_chars}` to `{provider, label, query, results:[{title, url, content, source, extent, total}]}` |
| `GET /search/settings` | any signed-in device | the three settings, and whether this device may change them |
| `POST /search/settings` | this PC only | saves them to `config.toml` and uses them at once |
| `POST /search/test` | any device for the saved settings; this PC for unsaved ones | one search for "goblin", for CONFIG's TEST |
| `GET /search/health`, `POST /search/web_search` | any signed-in device | 1.8.1's probe and search, so a page left open across the update keeps working; its key is ignored |

Anything else under `/search` is 404. Every route refuses a page on another
site (`sameOriginStrict`): responses are CORS `*`, and an install without a
password must not become a search relay for whatever website is open.

The settings are `config.toml` keys:

- `search_provider`: `"wikipedia"` (the default), `"searxng"` or `"off"`.
- `search_wikipedia_lang`: which Wikipedia, `"en"` by default. It becomes part
  of a host name, `<lang>.wikipedia.org`, so it is held to what a language code
  can be.
- `search_searxng_url`: the user's own SearXNG, such as
  `"http://127.0.0.1:8888"`; [SEARXNG.md](SEARXNG.md) sets one up.

**Wikipedia** is the MediaWiki Action API: one `generator=search` request with
`prop=extracts|info`, so the pages and their opening paragraphs come back
together; then, one request each (the API gives a whole article's text only
one page at a time), whole articles, as far as `max_chars` has room for them.
What is sent is the message's key words, not the message: question
words, pronouns and politeness are dropped (English only), because Wikipedia
wants every word in a page, and so that less of what was said leaves the PC. If
the key words together find nothing, a second request asks for pages with any
of them. Wikipedia's search syntax (quotes, wildcards, `insource:` regular
expressions, `NOT`) is turned into plain words first. The User-Agent names
GobboNet and its release, as Wikimedia asks of every tool, and nothing else.

**SearXNG** is `GET {address}/search?q=...&format=json`. Its results are the
search engines' snippets, a line or two each; nothing fetches the pages. Its
403 (JSON not switched on) and 429 (its limiter) are answered with what to
change in its `settings.yml`.

**How much text comes back** is the page's to say: `max_chars` is how many
characters of search text its model can take, worked out from the model's
context (`searchCharBudget` in `js/11-search.js`: 40% of what the model reads,
less the room kept for its reply, about four characters a token). Within it
(`fill`, `internal/search/wikipedia.go`), every result first gets its opening
paragraphs, an even share each if they do not all fit; then, in search order,
the best matches are fetched whole and given as much of what is left as they
need, cut at a paragraph when they do not fit. A disambiguation page is never
fetched, and an article that cannot be fetched (or the 15 seconds for articles
running out) leaves it and the rest at their openings. Each result says which
it is (`extent`: `whole`, `part` with the article's `total` length, or
`opening`). Articles keep their paragraphs and their `== Section ==` headings;
sections that come out empty (References, External links) are dropped.
Without `max_chars`, as from a 1.8.1 page, each result is its opening on one
line, up to 1,200 characters, as before.

The page saves the results on the message as the text the model is sent and
shows exactly that under it: each result's first paragraph, and the rest of
what went in when it is opened (`searchResultsCard`, `js/18-utils.js`).

**Limits, both ways.** A search is cut at a word to 400 characters (300 for
Wikipedia, its own limit) and asks for 1 to 8 results, 5 by default; it brings
back at most 500,000 characters. Finding the results has 10 seconds, fetching
whole articles 15 more. Requests to one service go one at a time: to Wikipedia
a quarter second apart and no more than 120 a minute (its etiquette asks for
requests in series, which this keeps well inside), to SearXNG, which asks
several engines each time, a second apart and no more than 30 a minute. An
answer over 4 MiB is refused; titles and text are stripped of control and
invisible formatting characters, titles cut to 200 characters and snippets to
1,200; a result's address must be `http` or `https`. Redirects are followed
only to the same host, never from `https` to `http`, and no cookie a service
sets is ever sent back.

**Nothing about a search is logged.** Failures are logged by service and status.
Go's `url.Error` begins with the whole request URL, search included, so only
the error inside it is ever printed.

**Up to 1.8.1**, `/search/*` went straight to `search_url`, `https://ollama.com/api`
by default, carrying the browser's own `Authorization` header: any path, to a
third party, with the user's Ollama key. Ollama's search stopped being free.
`search_url` is retired: a config that still has it keeps its choice (the
Ollama default becomes Wikipedia, an emptied one stays off, and a relay of the
user's own is switched off and said so on the console), and the page deletes a
saved key the first time it opens.

Before that, upstream ran a relay until 1.6.0: a hidden-window PowerShell
started from `launch.bat` with `-EncodedCommand` and 4,656 characters of base64,
binding 11435 and forwarding authenticated traffic to that same host. 1.6.0
deleted it because the shape -- encoded PowerShell, hidden window, listener,
external relay -- is what antivirus scores as command-and-control largely
regardless of payload. (GobboNet itself also fetches two static lists when
asked: the model catalogue and, from 1.7.9, the endorsed mod list when BROWSE
is clicked; see docs/ENDORSED-MODS.md.)

## ComfyUI pictures (1.8.4)

Pictures in a chat, made by a ComfyUI that GobboNet sets up and runs itself
(`comfyui_mode = "gobbonet"`, the default), or by one the user already runs
(`"own"`). Off by default. This
server talks to ComfyUI (`internal/comfy`, `internal/server/comfy.go`); the
page only talks to this server. So a phone gets pictures the same way the PC
does, ComfyUI needs no CORS or `--listen` setting when it runs on this PC, and
ComfyUI's address is never given to a browser to connect to.

| Route | Who | Does |
|---|---|---|
| `GET /comfy/status`, `GET /comfy/settings` | any signed-in device | switched on or off, the address, the model, the workflow in use, and whether this device may change them; no network |
| `POST /comfy/settings` | this PC only | `{enabled, mode, url, checkpoint, pause_chat}` (a key left out keeps what is saved); saved to `config.toml`, then used at once |
| `POST /comfy/test` | any device for the saved settings; this PC for unsaved ones | asks ComfyUI's `/system_stats` and `/object_info` for its version, graphics cards, checkpoints, and every node type the workflow uses |
| `GET /comfy/workflow` | any signed-in device | the workflow in use, summarised |
| `POST /comfy/workflow` | this PC only | `{name, text}`: keeps the user's own workflow, if it can be used |
| `DELETE /comfy/workflow` | this PC only | back to the built-in workflow |
| `GET /comfy/setup` | any signed-in device | the plan (ComfyUI's version, the card, the PyTorch build, the starter models, the download and disk sizes, free space, what is installed), a setup's progress and the runner's state; `?progress=1` skips the card probe, for the poll; the folder and log path only on this PC |
| `POST /comfy/setup` | this PC only | `{starter}` (`""` for the one that suits the card, a key, or `"none"`): set ComfyUI up, or again; 202 while it runs |
| `DELETE /comfy/setup` | this PC only | cancel a setup under way; what was downloaded is kept |
| `POST /comfy/run` | this PC only | `{action: "start" \| "stop"}` GobboNet's ComfyUI |
| `POST /comfy/remove` | this PC only | `{everything}`: delete what setup made; `base/` (models, custom nodes, pictures) only with `everything` |
| `POST /comfy/picture` | any signed-in device | `{prompt, negative}`: make one picture with the workflow in use (prompt and seed filled in), starting GobboNet's ComfyUI if needed; 202 with the job; 409 when ComfyUI is off or not set up, 429 with 3 already under way |
| `GET /comfy/picture?id=` | any signed-in device | the job: `starting`, `queued` (with `ahead`), `making`, `done` (seed, model, size, seconds) or `error` (a sentence saying what went wrong); `chat_paused` when `comfyui_pause_chat` unloaded the chat model for it |
| `DELETE /comfy/picture?id=` | any signed-in device | stop a picture under way (it is taken out of ComfyUI's queue, or interrupted), or let a finished one go |
| `GET /comfy/picture/image?id=` | any signed-in device | a finished picture's bytes, `no-store`, `nosniff`, sandboxed |

A finished picture is kept by the server for 30 minutes at most (12 at most),
or until the page takes it and lets it go: the page keeps it in the chat. The
original also stays in ComfyUI's own output folder. While a picture is being
made, GobboNet's ComfyUI does not stand down, for idleness or with the chat
model.

Anything else under `/comfy` is 404, and every route refuses a page on another
site (`sameOriginStrict`). A ComfyUI redirect is followed only on the same
host, and never from https to http.

The settings are `config.toml` keys, also changed live from the config.toml
editor:

- `comfyui_enabled`: `false` by default.
- `comfyui_url`: `"http://127.0.0.1:8188"` by default, ComfyUI's own. A LAN
  address is fine. `127.0.0.1:8188`, as ComfyUI prints it, is read as
  `http://127.0.0.1:8188`.
- `comfyui_checkpoint`: the model the built-in workflow loads, as ComfyUI
  lists it. Empty means the first one ComfyUI has.
- `comfyui_mode`: `"gobbonet"` (default) or `"own"`. In `own`, `comfyui_url`
  is used and nothing is set up or started.
- `comfyui_torch`: `"auto"` (default) lets uv pick the PyTorch build from the
  driver; `cpu`, `xpu`, `cuNNN` or `rocmN.N` force one, for the next setup.
- `comfyui_idle_minutes`: `10` by default; GobboNet's ComfyUI stands down
  after this long without a picture. `0` never; at most 1440.
- `comfyui_pause_chat`: `false` by default. `true` unloads the chat model
  GobboNet runs while a picture is made, so ComfyUI has the whole graphics
  card (see *Pausing the chat model* below). `/comfy/status` says
  `chat_local: false` in remote mode, where there is nothing to pause.

**Setting it up** (`internal/comfy/setup.go`, `pins.go`, `fetch.go`) is the
llama.cpp engine's rule applied to ComfyUI: everything GobboNet fetches itself
is pinned, and a mismatch is fatal and deletes the file. All of it lives in
`<data_dir>/comfyui/`: `bin/` (uv), `py/` (the Python uv installs), `app/`
(ComfyUI), `env/` (its packages), `base/` (`--base-directory`: models, custom
nodes, input and output), `install.json`, `setup.log` and `comfyui.log`.
Nothing outside it is touched, and no system Python is used.

1. Free space is checked against the plan, with 1 GB to spare.
2. uv 0.13.15, by the SHA-256 of each platform's release asset. Windows x64,
   Linux x64 and arm64, Apple silicon. An Intel Mac (no PyTorch 2.7 for it) and
   Windows on ARM are refused, pointing to the own mode.
3. ComfyUI v0.48.2, from GitHub's zip of the tagged commit. GitHub does not
   promise the zip's bytes, so what is pinned is `TreeDigest`: SHA-256 over
   `path NUL sha256(content) NL` for every file, in path order (1,387 files).
   It is unpacked beside `app/`, checked, then swapped in, so a bad download
   never replaces a working ComfyUI.
4. Python 3.13 (`uv venv`), in a fresh `env/`.
5. PyTorch: `--torch-backend=auto` for NVIDIA, AMD on Linux, Intel and an
   unknown card; the ordinary build on a Mac (Metal); AMD's own index for an
   AMD card on Windows, falling back to the CPU build with a note; the CPU
   build with no card.
6. ComfyUI's `requirements.txt` and `manager_requirements.txt`, with the same
   backend so PyTorch is not swapped. ComfyUI-Manager is on (`--enable-manager`)
   so a workflow's missing custom nodes can be installed from ComfyUI's page.
7. A starter model by SHA-256: SDXL base 1.0 for 8 GB of graphics memory or
   more (Apple silicon: what Metal may use), SD 1.5 below that and on the CPU,
   or none. A model already there is checked, not downloaded again. A `.part`
   carries on with `Range` after a dropped connection.
8. PyTorch is asked which device it uses (`install.json`), and ComfyUI is
   started once. `comfyui_checkpoint` is set to the starter if it was empty.

uv's environment is cut off from the user's: `VIRTUAL_ENV`, `CONDA_*`,
`PYTHONPATH`, `UV_INDEX*` and similar are dropped, `UV_NO_CONFIG=1`, managed
Python only, and the cache is inside `comfyui/` and deleted afterwards. The
Python packages are checked by uv against their index's hashes, as ComfyUI's
own desktop app installs them.

**Running it** (`internal/supervisor/comfy.go`): GobboNet's ComfyUI is a
managed child like llama-server (process group, Windows job, port checks). It
listens on 127.0.0.1:8189, or the next free port, and adopts a ComfyUI already
answering there. It starts when TEST, START or a picture needs it, never at
GobboNet's start; it stands down after `comfyui_idle_minutes` and with the
chat model's stand-down, and does not wake with the chat model. A crash is
reported, not retried in a loop.

**Pausing the chat model** (`comfyui_pause_chat`, `internal/server/comfyhandoff.go`)
is the stand-down the other way round. A picture first holds GobboNet's
ComfyUI up, then calls `Supervisor.PauseForPicture`, which stands the chat
model (and the embedding server with it) down with the line "Paused while
ComfyUI makes a picture". It never waits: a model answering a message,
loading or swapping is left running and the picture is made beside it, as
with the setting off. Nothing reloads the chat model when the picture is
done; the next message does. If that message comes while a picture that
paused it is still being made, `Supervisor.BeforeWake` holds the reload until
the picture is over (at most 10 minutes), with "Waiting for ComfyUI to finish
the picture, then reloading the model" as the status the page shows, then
asks ComfyUI to `POST /free` (`unload_models`, `free_memory`) so the chat
model gets the memory back. ComfyUI is asked only if it is running; GobboNet's
own is not started for it.

**The workflow** is a file, not a setting: `<data_dir>/comfyui/workflow.json`,
in ComfyUI's API format (*Workflow > Export (API)*), kept as uploaded. A file
saved from ComfyUI's editor instead (it has `nodes` and `links`) is refused
with how to export it. GobboNet finds, in order: a node marked as the prompt
(`(Prompt)` in its text, as JoeyHarz's Comfy UI Image Gen mod marks it, or a
title containing "GobboNet prompt"), else the text the sampler's `positive`
input leads back to, through guidance and other conditioning nodes, else the
only text encoder. Then the sampler's negative, the seed (the sampler's own,
or the node it is wired to), and the Save Image node the pictures come from.
A workflow with no prompt or no Save Image is refused, saying how to mark one.
TEST names any node type ComfyUI lacks: custom nodes not installed there.

**The built-in workflow** is ComfyUI's own default text-to-image graph. It
needs only a checkpoint, and picks its size from the model's name: 1024 pixels
for SDXL, Pony, Illustrious and Flux, 512 otherwise.

## Voice: Kokoro (1.8.5)

Replies read aloud by Kokoro (kokoro-onnx 0.6.1, MIT; the model is Apache
2.0), on the PC's processor. The server runs it (`internal/tts`,
`internal/server/tts.go`); the page only asks this server for a WAV, so a
phone hears the same voices and nothing is sent anywhere.

| Route | Who | Does |
|---|---|---|
| `GET /tts/status` | any signed-in device | `enabled`, `voice`, `speed`, `read`, `installed`, `usable` (both), `running`, `editable` (this PC), `voices`, the setup's progress and `max_text`; `?plan=1` adds the plan (versions, download and disk sizes, free space; the folder only on this PC); the log path only on this PC |
| `POST /tts/settings` | this PC only | `{enabled, voice, speed, read}`: saved to `config.toml`, then used at once; switching off stops Kokoro |
| `GET /tts/setup` | any signed-in device | the same view, with the plan unless `?progress=1` |
| `POST /tts/setup` | this PC only | set Kokoro up, or again (a repair: files that check out are kept) |
| `DELETE /tts/setup` | this PC only | cancel a setup under way |
| `POST /tts/remove` | this PC only | stop Kokoro and delete `<data_dir>/kokoro/` |
| `POST /tts/speak` | any signed-in device, same origin with an Origin header | `{text, voice, speed}`: a 16-bit mono 24 kHz WAV, `no-store`, `nosniff`; text up to 2000 characters; a voice that is not one is replaced by the default; 409 while switched off or not set up |

Anything else under `/tts` is 404, and every route refuses a page on another
site (`sameOriginStrict`).

The settings are `config.toml` keys, also changed live from the config.toml
editor:

- `tts_enabled`: `false` by default.
- `tts_voice`: `"af_heart"` by default. A Kokoro voice id: a language letter
  (`a` American English, `b` British English, `e` Spanish, `f` French, `h`
  Hindi, `i` Italian, `p` Brazilian Portuguese), `f` or `m`, `_`, a name.
  Japanese and Mandarin are left out: they need extra dictionaries.
- `tts_speed`: `1.0` by default, `0.5` to `2.0`.
- `tts_read`: `"all"` (default) or `"quotes"`, only the words in quotation
  marks. A character card's own voice (`extensions.gobbonet.voice`) wins over
  `tts_voice`.

**Setting it up** follows ComfyUI's rules and shares its uv
(`internal/comfy/shared.go`). All of it lives in `<data_dir>/kokoro/`: `bin/`
(uv), `py/` (Python 3.13), `env/`, `models/`, `install.json`, `setup.log`,
`kokoro.log`. Nothing outside it is touched, and no system Python is used.

1. Free space: the plan's disk size (about 440 MB) and 256 MB to spare.
2. uv 0.13.15, by SHA-256, as for ComfyUI.
3. Python 3.13 into `py/`, and a fresh `env/`.
4. `internal/tts/requirements.txt`: every package pinned by version and
   SHA-256, wheels only (`--require-hashes --only-binary :all:`). Windows x64,
   Linux x64 and arm64, and Apple silicon on macOS 14 or newer; an Intel Mac
   is refused.
5. `kokoro-v1.0.int8.onnx` (88 MB) and `voices-v1.0.bin` (27 MB) from the
   kokoro-onnx release on GitHub, by size and SHA-256; a mismatch deletes the
   file.
6. Kokoro says "Hello." before `install.json` is written, so a setup that
   ends `done` is one that speaks.

**Running it.** `internal/tts/speak.py` is one Python process, started with
`-I -u` the first time something is read and stopped after 10 minutes with
nothing to say, or when the voice is switched off or removed. It reads one
JSON request a line on stdin and answers with a JSON line and the WAV's
bytes; anything it prints itself goes to `kokoro.log`. One request at a time.
A request cancelled by the page, or taking over 2 minutes, stops the process;
the next request starts it again.

## Verifying a downloaded model

A model download is checked against a SHA-256 before it is moved into place.
There are two possible sources for that hash and they are **not** equal in
weight:

- **the catalogue's `sha256`** — does not come from the host serving the
  weights, so it establishes authenticity. HuggingFace and the catalogue
  publisher would both have to lie, in agreement.
- **HuggingFace's LFS pointer** — comes from the same host as the file. It
  proves the transfer was not corrupted and nothing more. A compromised host, or
  a TLS-intercepting proxy, supplies both the file and the hash it is checked
  against.

The catalogue pin wins where both exist. Where they **disagree** the download is
refused before a byte transfers: one of the two is wrong, fetching gigabytes to
compare against a disputed hash achieves nothing, and quietly preferring the pin
would hide a catalogue that has drifted from the file it describes. The message
prints both values and names the file.

Where neither source has a hash, the size floor in `modelfetch` is the backstop —
HuggingFace serves an LFS pointer of a few hundred bytes instead of the weights
when something goes wrong upstream, and it arrives as a clean 200.

`models.ini` entries may carry a pin, which is the useful case for a bundled,
private or air-gapped catalogue that the operator controls:

```ini
[1]
display=Llama 3.2 3B Instruct
repo=bartowski/Llama-3.2-3B-Instruct-GGUF
file=Llama-3.2-3B-Instruct-Q8_0.gguf
sha256=3e24342164b3d94991ba9692fdc0dd08e3fd7362e0aacc396a9a5c54a544c3b7
```

Optional everywhere. Case and surrounding whitespace are normalised, so a pasted
digest is not read as a mismatch. A malformed value is dropped **and logged**,
because silently ignoring a broken security control leaves an operator believing
a download is pinned when it is not.

`require_checksum = true` in `config.toml` turns an unverifiable download into an
error rather than falling back to the size floor. It is **off by default**, which
is compatibility rather than preference: the shipped `models.ini` carries no
hashes and the published catalogue still sends `null` for every entry, so turning
it on by default would refuse every download on a stock install. Turn it on when
every entry in your catalogue has a pin — at that point a missing hash means the
catalogue is wrong and you want to hear about it.

## Sanitising values from a downloaded file

1.6.0 added three scrubbers to the PowerShell — `ConvertTo-BatchSafe`,
`ConvertTo-CmdArgSafe`, `ConvertTo-CmdPathSafe` — because model ids, families,
template names and KV cache types are lifted out of a GGUF the user downloaded
and then written into a `.cmd` that `launch.bat` CALLs. A quote or an ampersand
in `general.architecture` is arbitrary code before the chat window opens.

None of that machinery is ported, because the sink does not exist here:
llama-server is started with an argv slice through `os/exec`, so there is no
shell, no quoting, and no generated script. `kv_cache_type` is checked against an
allowlist (`f16`, `q8_0`, `q4_0`) rather than scrubbed, which is stricter than
stripping metacharacters out of it.

The one clamp that is ported is `general.architecture` itself
(`models.sanitiseArch`), at the same point upstream clamps it. It becomes the
`id` and `family` for every model that reaches the generic branches, and both go
to the browser in `active-model.json`; clamping at the source means a consumer
added later cannot reopen the hole by forgetting.

## Process supervision

In local mode llama-server runs in its own process group, and the group id is
captured at launch rather than derived later. Once the child has been reaped its
PID is gone from the process table, so `Getpgid` fails — while the rest of the
group is still running. Stopping therefore sweeps the group by id and confirms
it is empty (`kill(-pgid, 0)`) rather than trusting the leader's exit, which
says nothing about its helpers.

This matters because the failure is silent and expensive: an orphaned helper is
reparented to init, disappears from any walk of our own descendants, and keeps
holding GPU memory. The next model then fails to allocate a backend buffer, and
nothing in that error points at the real cause.

### The embedding server (1.8.0)

The embedding server that lets the RAG Storybook match by meaning is a second
managed child, through the same code (`internal/supervisor/managed.go`): its own
process group, the Windows kill-on-close job, the same sweep on stop and the
same restart loop, one second doubling to two minutes. Up to 1.7.9 a launcher
script started it and nothing watched it.

`embed_mode` in `config.toml` says who runs it. `managed` (the default) starts
it after the chat model has loaded, on `embed_url`'s port, with
`EmbedArgs` (`--embeddings --pooling mean`, batch sizes raised to `embed_ctx`,
`embed_gpu_layers` on the GPU, 0 by default). It needs a local engine and an
`embed_url` on this PC; otherwise it acts as `external`, which uses `embed_url`
as it is. `off` starts nothing.

GobboNet's own model, `nomic-embed-text-v1.5.Q8_0.gguf`, is looked for in
`<data_dir>/embeddings` (where the Linux setup wizard puts it) and then in
`model_dir` (where `launch.bat` downloads it), and is checked against its SHA-256
pin before every start. A missing or mismatched model is reported, never retried.
A server GobboNet did not start, already answering on the port, is used as it is
and looked at again every 30 seconds; GobboNet starts its own when it goes.
Idle stand-down stops it after the chat model and brings it back after the chat
model has reloaded, and an `/embed` request wakes it on its own.

`/health-fileserver` reports it as `embed` (`running`, `starting`, `restarting`,
`standby`, `failed`, `external` or `off`) with `embed_detail` saying why; Privacy
Status and the line under the RAG Storybook show it, and `gobbonet doctor` has
an EMBEDDING SERVER section. Its log is `embed-server.log` beside
`llama-server.log`.

### MCP servers (1.8.0)

An MCP server is a program that offers tools a character can call. Each is an
`[[mcp_server]]` table in `config.toml` (`name`, `command`, `args`, `env`,
`enabled`, which starts `false`), added in CONFIG > Advanced > MCP Servers or by
hand. `internal/mcp` runs them, through the third managed-process path in the
supervisor package (`supervisor.Child`): its own process group, the Windows
kill-on-close job, the same sweep on stop. A server is started by direct exec
of its argument list, never through a shell, the first time a tool list or a
call needs it, and runs until it is switched off, changed, or GobboNet stops.
One that exits is started again on the next use, after a wait that doubles from
one second to two minutes. Its error output goes to `mcp-<name>.log` beside
`llama-server.log`, with GobboNet's own lines about it; neither ever holds a
tool's arguments or results.

It inherits only `PATH`, `HOME` and their like (the official MCP SDKs' list,
plus the locale and temp-folder names, and the proxy and certificate settings
`npx -y` and `uvx` need to fetch a server behind a company proxy) from
GobboNet's environment, never a `GOBBONET_` variable, plus its own `env`
table.

The client is small and our own: newline-delimited JSON-RPC 2.0 over stdio,
`initialize`, `tools/list` (paged) and `tools/call`, answering the server's
`ping`. Resources, prompts, sampling, roots, elicitation and the remote HTTP
transport are not offered. It asks for MCP `2025-06-18` and accepts
`2024-11-05` to `2025-11-25`. A call that runs past `mcp_call_timeout_seconds`
(30 by default) is cancelled at the server. Text results reach the character as
they are; an image, audio or a binary file is named in a line saying it was not
shown. A result is cut to the chat page's `toolResultMaxChars`.

| Route | Who | What |
|---|---|---|
| `GET /mcp/tools[?refresh=1]` | any signed-in device, GobboNet's own page | every server, its state and, once running, its tools; starts enabled servers |
| `POST /mcp/call` | any signed-in device, with an `Origin` that is this server | `{server, tool, arguments, max_chars}`: the server must be on and list the tool |
| `GET /mcp/servers` | any signed-in device, GobboNet's own page | the tables and their state; `env` values only to this PC |
| `POST /mcp/servers` | `disable`: any signed-in device; `save`, `enable`, `remove`: a browser on this PC | `{action, name, server}`; the file is checked as `Load` reads it before it is written |

"This PC" is the Config File editor's test (`fromThisPC`): loopback, a
loopback `Host`, no forwarding headers. A browser sends `Origin` on every POST,
so requiring it on `/mcp/call` keeps every other website from making a call,
even on an install with no password. Saving MCP settings in the Config File
editor applies them at once, as the box does. `gobbonet doctor` has an MCP
SERVERS section.

On Windows, a command such as `npx` is `npx.cmd`, which Windows runs through
`cmd.exe` however it is started. Name `node.exe` and the script instead where
a server's arguments hold `&`, `|`, `%` or quotes.

### The update button (1.8.0)

ABOUT > CHECK FOR UPDATES. `internal/update` reads GobboNet's release list on
GitHub (`update_releases_url`, which accepts nothing else), only when the
button is pressed, and offers only a published release whose tag is a higher
version than this one (1.8.5). The download is a file attached to that release
-- the update ZIP, or the AppImage -- and must match the size and the SHA-256
GitHub lists for it; the program from it is run once and must report the
release's version before it is moved into place, and the old one waits beside
it as `.old` until the next start. Up to 1.8.1 a release also needed a signed
`gobbonet-update.json`. docs/UPDATES.md has the maintainer's side.

| Route | Who | What |
|---|---|---|
| `GET /update/check` | any signed-in device, GobboNet's own page | `status` (`available`, `current`, `manual`, `off`, `dev`, `error`), the offer (`version`, `tag`, `title`, `asset`, `size`, `page_url`, `installable`), and whether this install can take it; asks GitHub, at most once a minute |
| `GET /update/status` | any signed-in device, GobboNet's own page | the install: `state`, `done`, `total`, `error`, `can_restart` |
| `POST /update/install` | a browser on this PC, with an `Origin` that is this server | `{version, tag}`: the offer the person confirmed; anything else is 409 |
| `POST /update/restart` | the same | after an install: stop, and start the new program (exec on Linux; a new process in the same console on Windows) |

## Tests

```sh
go test ./...
go test -race ./...
```

`internal/server/conformance_test.go` is the important one. It pins the wire
contract `chat.html` depends on — exact field names, exact headers, exact status
codes — because the `/state/info` regression that motivated this migration was
invisible to every other kind of check: the wildcard route swallowed the request,
the client parsed the body without error, and boot-time conflict detection just
silently stopped firing.

## Layout

```
cmd/gobbonet/          CLI entry point
internal/config/       TOML config, discovery, mode detection, get/set,
                       the perf.toml tuning overlay
internal/auth/         sessions, Argon2id + legacy migration, rate limit
internal/server/       routing, auth gate, health endpoint, /perf, /lan
internal/state/        /state and /state/info
internal/models/       GGUF parsing, classifier, model metadata endpoints
internal/jobs/         in-memory detached generation
internal/proxy/        streaming reverse proxy
internal/supervisor/   llama-server lifecycle, hot-swap, rollback; the
                       embedding server; supervisor.Child for MCP servers
internal/mcp/          MCP servers: the stdio client, their programs, tool calls
internal/update/       the update button: the release list, signatures, the swap
internal/static/       static file serving (over an fs.FS)
internal/httpx/        response helpers, CORS, MIME
internal/webui/        the frontend, compiled in; assets/ is staged, not committed
```

## Upgrading older history

The hostname/history patch automatically imports the older PowerShell
`.gobbonet-state.json` from known installation directories after sign-in. If
there is no current shared history, it becomes `state.json`; if current history
already exists, the older copy becomes a separate recovery profile. Open
**DATA > Upgrade recovery** to access it. Original files remain untouched.

The browser also migrates merged localStorage history into split IndexedDB
records atomically. Interrupted older migrations are detected where possible;
ambiguous older copies are offered in Upgrade recovery. Restoring browser
history keeps sync off until you choose a target, so it cannot overwrite
another device's history. The panel can download the browser snapshot retained
before recovery.

Keep `legacy-import.json` in the data directory. It prevents intentional history
deletions from being undone by reimporting a retained old file. New imported
history is encrypted if the install is encrypted; retained old plaintext
originals are not rewritten. Files moved elsewhere and browser data belonging
to another origin can still be recovered with the normal DATA import workflow.
