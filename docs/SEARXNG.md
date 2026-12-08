# Your own SearXNG, for web search on the whole web

GobboNet's web search looks things up on Wikipedia out of the box, with no key
or account. Wikipedia knows people, places, history and science, but not the
news or the rest of the web. For those, run **SearXNG**: a free, open-source
search engine (AGPL-3.0) that runs on your own PC and asks the big search
engines for you.

- **Free.** Nothing to sign up for or pay.
- **Yours.** It runs on your PC. GobboNet sends it each search, it asks
  several search engines and hands the results back. No cookies or accounts go
  to those engines; they see a search from your PC's internet address, as they
  would if you searched yourself.
- **About ten minutes**, once Docker is installed.

SearXNG has no Windows program of its own, so on Windows it runs in Docker. The
same files work on Linux and macOS.

---

## 1. Install Docker

- **Windows or macOS:** [Docker Desktop](https://www.docker.com/products/docker-desktop/)
  (free for personal use), or [Podman Desktop](https://podman-desktop.io/)
  (free for everyone). Start it once and leave it running.
- **Linux:** Docker Engine with its compose plugin, from your distribution or
  [Docker's own instructions](https://docs.docker.com/engine/install/), or
  Podman with `podman-compose`. It is ready when `docker compose version`
  answers. For Docker without `sudo`, `sudo usermod -aG docker $USER`, then log
  out and back in.

With Podman, type `podman compose` wherever this page says `docker compose`.

## 2. Make a folder with two files

Make a folder called `searxng` anywhere you like, with a folder called
`core-config` inside it. The GobboNet ZIP has both files ready in
[`docs/searxng/`](searxng/): copy that folder, or create the files below.

`searxng/docker-compose.yml`:

```yaml
# SearXNG for GobboNet's web search, on this PC only. See docs/SEARXNG.md.
#
# 127.0.0.1 keeps it off the network: only programs on this PC, GobboNet among
# them, can reach it. To run it on another machine (a NAS, say), put that
# machine's LAN address there instead and give GobboNet the same address.
services:
  searxng:
    image: docker.io/searxng/searxng:latest
    container_name: searxng
    restart: unless-stopped
    ports:
      - "127.0.0.1:8888:8080"
    volumes:
      - ./core-config/:/etc/searxng/
      - searxng-data:/var/cache/searxng/

volumes:
  searxng-data:
```

`searxng/core-config/settings.yml`:

```yaml
# SearXNG settings for GobboNet's web search. See docs/SEARXNG.md.
# Anything not set here keeps SearXNG's own default.
use_default_settings: true

server:
  # Replace with your own random text (docs/SEARXNG.md, step 3).
  secret_key: "paste-your-own-random-key-here"
  # The limiter turns away programs that do not look like a browser, which
  # includes GobboNet (HTTP 429). It is for instances open to the public;
  # this one answers only this PC.
  limiter: false
  image_proxy: false

search:
  # GobboNet reads JSON. html keeps SearXNG's own page working in a browser.
  formats:
    - html
    - json
```

The two lines that matter to GobboNet are `json` under `formats` (without it
SearXNG answers 403) and `limiter: false` (with it, 429).

## 3. Give it a secret key

Make a random key and paste it in place of `paste-your-own-random-key-here`.

- **Linux or macOS:** `openssl rand -hex 32`
- **Windows (PowerShell):**
  ```powershell
  $b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); -join ($b | ForEach-Object { $_.ToString('x2') })
  ```

## 4. Start it

In the `searxng` folder:

```sh
docker compose up -d
```

The first start downloads SearXNG, which takes a minute or two. Then open
<http://127.0.0.1:8888> in a browser: SearXNG's search page means it is
running, and <http://127.0.0.1:8888/search?q=goblin&format=json> should show a
page of JSON. It starts with Docker from now on.

## 5. Point GobboNet at it

On the PC GobboNet runs on, open **CONFIG → Characters & Chat → Web Search**:

1. Choose **SearXNG**.
2. Type `http://127.0.0.1:8888` as its address.
3. **TEST** looks up "goblin" through it and says what came back.
4. **SAVE WEB SEARCH**. Every device now searches through it when its 🔍 is on.

---

## Keeping it working

Search engines change their pages, and SearXNG keeps up with releases. Update
it now and then, in the `searxng` folder:

```sh
docker compose pull
docker compose up -d
```

To stay on one version instead, replace `latest` with a tag from
[its Docker Hub page](https://hub.docker.com/r/searxng/searxng/tags), such as
`2026.3.25-541c6c3cb`; updating is then changing the tag. Docker Hub limits
anonymous downloads: `ghcr.io/searxng/searxng` is the same image.

To stop it, `docker compose down`. To remove it, also delete the folder and run
`docker volume rm searxng_searxng-data`.

## When TEST says it is not working

- **"Is SearXNG running at ...?"** Docker is not running, the container
  stopped (`docker compose ps` shows it), or the address in GobboNet does not
  match the port in `docker-compose.yml`.
- **"refused to answer in JSON (HTTP 403)".** `json` is missing under
  `formats` in `settings.yml`. Add it and `docker compose restart`.
- **"limiter turned GobboNet away (HTTP 429)".** Set `limiter: false` under
  `server:` and `docker compose restart`.
- **"These engines did not answer SearXNG: ..."** SearXNG works, but the search
  engines it asked turned it away or timed out, which happens now and then.
  Try again later; updating SearXNG often fixes an engine that keeps failing.
  The Preferences on its own page show which engines it uses.

SearXNG's own documentation, including installing it without containers on
Linux: <https://docs.searxng.org/admin/installation.html>. GobboNet needs the
same two settings there, in `/etc/searxng/settings.yml`.
