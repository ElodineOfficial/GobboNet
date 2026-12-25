# GobboNet 1.8.5 — Linux

Install the Debian package with `sudo apt install ./gobbonet_1.8.5*_amd64.deb`, then run `gobbonet` as your normal user or select GobboNet in the application menu. On Fedora, install the RPM instead: `sudo dnf install ./gobbonet-1.8.5-*.fedora.x86_64.rpm` (see `installer-fedora/FEDORA.md`).

For the AppImage, make it executable and run it: `chmod +x GobboNet-*-x86_64.AppImage`, then `./GobboNet-*-x86_64.AppImage`, or double-click it in your file manager. It is the Debian package's files in one file, with nothing to install. It needs x86_64 Linux with glibc 2.34 or newer, Bash, Python 3 for the first-run setup, and `fusermount`, which almost every desktop already has. Its engine uses the system's OpenSSL 3, as the packages' does. Fedora 45 and later ship OpenSSL 4 and keep 3 as a separate package, `openssl3-libs`; where the system has no OpenSSL 3, the AppImage and the ZIP use their own copy (`openssl3/`, from Ubuntu 22.04's package, pinned like the engine), so there is nothing to install first. Installing `openssl3-libs` makes them use the system's instead, which dnf keeps up to date; `gobbonet doctor` says which one the engine uses. Without FUSE, run it with `--appimage-extract-and-run`. Your settings, models and conversations go to the same folders the packages use, so you can switch between the AppImage and a package without losing anything. It looks for updates only when you press CHECK FOR UPDATES in ABOUT, which can replace the AppImage with the new one; or download the new AppImage and delete the old one. Start at login, the setup's last question, starts the AppImage file itself; if you move or rename the file, run `./GobboNet-*-x86_64.AppImage autostart --enable` from its new place.

For the ZIP, extract it, open a terminal in GobboNet and run `./gobbonet`. The ZIP includes a Linux amd64 runtime and the editable source. It needs Python 3.8+, Bash, coreutils, xdg-utils and the same engine libraries listed in the Debian package, except OpenSSL 3: like the AppImage, it carries its own in `linux-amd64/openssl3` for a system without one. Keep the extracted folder in place while using it. Do not run the application with sudo.

## Updating

Replace the `linux-amd64` folder with the one from the new ZIP, or install the new package over the old one. From 1.8.0, ABOUT > CHECK FOR UPDATES does it for the ZIP and the AppImage when you press it: it downloads the new program from GobboNet's own releases on GitHub, checks it against the SHA-256 GitHub lists for it, and restarts into it. A `.deb` or `.rpm` is updated with the new package, so for those the button links the release page. The chat page is compiled into `linux-amd64/gobbonet`, so that single binary carries both halves of the app and they cannot go out of step.

Editing `chat.html`, `js/` or `css/` at the root of the ZIP changes nothing by itself — they are the *source* of the page, and it is built in at compile time. To run your own copy, put the files you want to change in a folder of your own and `gobbonet config set web_root /path/to/that/folder`; files you do not include still come from the binary. Older versions of the launcher wrote a `web_root` line into your config automatically, pointing at the packaged `web/` folder; this release clears that line and says so, because leaving it would serve you the previous version's page forever.

## First launch

Welcome → data/model location → password → web port → firewall explanation → local or LAN launch → bundled llama.cpp engine → model picker and download → optional Nomic embeddings → LAUNCH.

New in 1.7.7: picking a model that needs more GPU memory than the graphics card has asks before downloading it, as `launch.bat` does on Windows. If the card cannot be read, nothing is asked.

New in 1.7.8: pressing Enter in a field moves to the next step. Mixture-of-Experts models say they also suit an 8 GB card with enough system RAM, and on such a machine the GPU-memory question is not asked. If Python 3 is missing, the first run says so instead of failing.

New in 1.7.9: the model picker lists sixteen models, and the password step asks for the minimum set by `min_password_length` in `config.toml` (8 characters by default, as low as 4). Models you already have in the HuggingFace cache, or in folders listed as `model_dirs`, show up in the chat under CONFIG > Model & Performance > Add a Model > FOUND ON THIS COMPUTER.

New in 1.8.0: the location screen asks for two folders, a data folder (chats and GobboNet's own files) and a models folder, which starts as `<data folder>/models` and can be any folder, such as the one your models are already in. A folder that already holds GGUF models says how many it found, and a data folder that holds them offers to use it for models instead of making an empty `models` folder inside it. Both are write-tested; nothing already in them is changed. Later, CONFIG > Model & Performance > Model Folders changes the models folder and the extra folders to look in, on this PC. GobboNet starts the optional embedding server itself and restarts it if it stops, so the RAG Storybook keeps matching by meaning; CONFIG > Privacy Status says whether it is on. CONFIG > Model & Performance > Performance has a GPU menu that chooses the card the engine uses, and on a laptop whose engine sees only the integrated GPU, a switch to use the NVIDIA one through PRIME offload. `gobbonet doctor` says which build of the engine the launcher picked, and why. `open_browser = false` in `config.toml` (or CONFIG > Basics > When GobboNet Starts) starts GobboNet without opening a new browser tab.

New in 1.8.1: the location screen says where this install's program files are -- inside the AppImage, or in the folder the ZIP was unpacked into -- instead of naming the Debian package's folder. Running setup again just after closing GobboNet no longer says the port is in use. On Fedora 45 and later the AppImage and the ZIP start with nothing to install first: they bring their own OpenSSL 3.

New in 1.8.2: the model picker lists eighteen models, with six from earlier releases in a closed **Older models** group below them, still there to download. The packages and the AppImage carry llama.cpp b12774. On a ZIP install, `./gobbonet engine install` now works: it used to ask for a `.zip` that llama.cpp does not publish for Linux. An update ZIP keeps the engine you have; delete `linux-amd64/llama-cpp` and run `./gobbonet engine install` to take b12774.

New in 1.8.4: the packages and the AppImage carry llama.cpp b12977, which runs Qwen 4. An update ZIP keeps the engine you have; delete `linux-amd64/llama-cpp` and run `./gobbonet engine install` to take b12977. CONFIG > Advanced > ComfyUI can set up ComfyUI for pictures in the chat; it downloads into GobboNet's data folder and needs nothing installed first.

New in 1.8.5: CONFIG > Advanced > Voice can set up Kokoro to read replies aloud: one reply with 🔊 Listen in its ▾ menu, or every new one with Read replies aloud in the ▲ menu. It runs on the processor, downloads about 200 MB into GobboNet's data folder and needs nothing installed first. The AppImage now switches to its own engine right after an update with the button. The engine is still b12977.

The wizard opens in your default browser. The chat opens automatically after the server starts listening. Large models can take several minutes to load. Reopening GobboNet opens the existing chat instead of starting a second server. The terminal remains attached to the server; Ctrl+C stops it and the optional embedding engine.

New in 1.8.5: stopping and restarting. Ctrl+C in GobboNet's terminal, closing that terminal, logging out, `kill` (SIGTERM) or `kill -QUIT` now all stop GobboNet the same way: the chat model, ComfyUI, Kokoro and the embedding server first, then GobboNet. Before 1.8.5, closing the terminal or SIGQUIT ended GobboNet on the spot and left those running on the graphics card. For a GobboNet started from the menu, in the background or at login, run `gobbonet stop` to stop it and `gobbonet restart` to restart it in place, from any terminal: `./gobbonet stop` in the ZIP's folder, `./GobboNet-*.AppImage stop` for the AppImage, and plain `gobbonet stop` for the `.deb` or `.rpm`. Add `--config PATH` if GobboNet was started with one. Each command waits until it is done and says so. CONFIG > Basics > RESTART does the same restart from GobboNet's page on this PC. A GobboNet started with `nohup` keeps running when its terminal closes, as `nohup` asks; stop it with `gobbonet stop`.

Debian owns the program installation under `/usr/lib/gobbonet`; the location screen chooses where chats and the potentially much larger models are stored (`data_dir` and `model_dir` in `config.toml`). Password/configuration remains under `$XDG_CONFIG_HOME/gobbonet` (normally `~/.config/gobbonet`). This revision does not migrate existing conversations between data folders.

The engine is already bundled, so there is no redundant llama.cpp download. Model downloads use the existing Go catalogue downloader and its checksum policy. Nomic is optional, is checked against the SHA-256 pin in launch.bat, and lives in a separate embeddings folder so it cannot become the chat model. A second CPU engine serves embeddings on loopback port 11436.

Linux has no Windows Defender prompt. The wizard explains the firewall equivalent and shows a UFW command for the selected port. LAN selection changes GobboNet's listening address; it does not silently elevate privileges or edit the firewall. Both choices continue through the browser setup and open the chat. If a firewall is active, allow the selected TCP port only on your trusted network.

## Commands

- `gobbonet`: normal setup/launch/browser flow.
- `gobbonet --no-browser`: same flow with URLs printed to the terminal/log instead of opening a browser. To make that the default, untick CONFIG > Basics > Open the browser when GobboNet starts (`open_browser = false` in config.toml).
- `gobbonet setup` or `gobbonet setup --force`: rerun the guided flow, then launch.
- `gobbonet setup --status`: completion status, without opening anything.
- `gobbonet serve ...`: explicit server command; preserves advanced server flags and does not run the setup shell.
- `gobbonet doctor`, `gobbonet config ...`: existing administration commands. Since 1.8.0 doctor has a **GPU** section (the engine build in use and why, every GPU the engine sees, which one `gpu_device` picks, and whether PRIME offload would help) and a **LAST MODEL LOAD** section (why the last load failed, from `llama-server.log`). If the GPU build of the engine will not start, the launcher notes why in `~/.local/share/gobbonet/engine-choice`, and doctor and CONFIG > Performance say it.

For the ZIP, substitute `./gobbonet` in those commands, and for the AppImage the AppImage file (`./GobboNet-*-x86_64.AppImage doctor`). To remove the AppImage, run `gobbonet uninstall` from it to clear your data, then delete the file. Launch errors and URLs are in `$XDG_DATA_HOME/gobbonet/launch.log`, normally `~/.local/share/gobbonet/launch.log`.

## Changes and validation

1.7.5 rebuilds the Go server binary: the frontend is now compiled into it, and there is no packaged `web/` directory any more. The pinned llama.cpp b10456 engine is retained and was not recompiled. The Windows side gains `gobbonet.exe` in the ZIP, which it never carried before. The Linux Python setup shell uses the existing Go wizard APIs for password hashing and model downloads, with added screens and completion checks.

Fixed: command bypassing setup/browser launch; engine shared-library discovery; stale setup URL on retries; suppressed terminal output; premature 30-second startup timeout; accepting a missing/failed model at Finish; optional Nomic download and launch; child cleanup on interruption.

Validated using the packaged executable and isolated temporary user directories: local and LAN setup, folder paths containing spaces, password configuration, invalid/custom ports, engine discovery, missing-model rejection, local-to-remote switching, setup completion, login page serving, automatic browser-opener invocation, and reopening an existing server. Browser calls were recorded with a test opener. Python and JavaScript syntax and shell syntax were checked. The Debian build's payload and permission checks passed.

Not validated here: native desktop rendering, a full multi-GB model download, actual model inference, GPU driver combinations, or access from a second physical device. These require a Linux desktop and model download access.

## Rebuild the Debian package from this ZIP

From the GobboNet folder:

```sh
GOBBONET_RUNTIME_DIR="$PWD/linux-amd64" bash installer-linux/build-deb.sh
python3 tests/test-linux-onboarding.py
```

This explicitly reuses the included runtime. For a newly compiled Go server and freshly fetched pinned engine, use the scripts/build-release.sh / installer-linux/build-deb.sh path instead.

A ZIP without `linux-amd64/llama-cpp` (an update ZIP) has no runtime engine to reuse. Point the builder at the included server instead; it fetches the pinned engine and refuses it unless the hash matches `engine.sha256`:

```sh
GOBBONET_BIN="$PWD/linux-amd64/gobbonet" bash installer-linux/build-deb.sh
```

To run the onboarding test against an installed package rather than this folder, as your normal user: `GOBBONET_TEST_PREFIX=/usr/lib/gobbonet python3 tests/test-linux-onboarding.py`. Linux setup source lives in installer-linux/gobbonet-launch, gobbonet-setup.py and wizard.html. internal/setup remains the underlying Go setup API and standalone minimal wizard.
