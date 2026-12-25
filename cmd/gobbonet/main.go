// Command gobbonet serves the chat UI, proxies to llama.cpp, and — in local
// mode — supervises the llama-server process.
//
// This replaces launch.bat's runtime half. The setup half (hardware probe, model
// download) stays in the launcher scripts for now; those are one-time
// interactive flows, not drift-prone hot paths.
//
//	gobbonet                          serve using the discovered config
//	gobbonet serve --config PATH      serve using a specific config
//	gobbonet serve --open             serve, and open a browser once listening
//	gobbonet set-password             set or change the access password
//	gobbonet check                    probe the upstream and report what it says
//	gobbonet doctor                   report paths, ports and who owns them
//	gobbonet config get KEY           read one setting (for launcher scripts)
//	gobbonet config set KEY VALUE     write one setting, comments preserved
//	gobbonet keyring init             encrypt the stored history
//	gobbonet keyring recover          forgot the password: phrase in, new one out
//	gobbonet decrypt                  go back to storing history in plaintext
package main

import (
	"errors"
	"flag"
	"fmt"
	"io"
	"os"
	"os/signal"
	"path/filepath"
	"runtime"
	"strings"
	"syscall"
	"time"

	"github.com/ElodineOfficial/GobboNet/internal/auth"
	"github.com/ElodineOfficial/GobboNet/internal/config"
	"github.com/ElodineOfficial/GobboNet/internal/engine"
	"github.com/ElodineOfficial/GobboNet/internal/keyring"
	"github.com/ElodineOfficial/GobboNet/internal/models"
	"github.com/ElodineOfficial/GobboNet/internal/server"
	"github.com/ElodineOfficial/GobboNet/internal/setup"
	"github.com/ElodineOfficial/GobboNet/internal/supervisor"
	"github.com/ElodineOfficial/GobboNet/internal/version"
	"golang.org/x/term"
)

const banner = `
 ====================================================
      GOBBONET - LOCAL AI CHAT
      Powered by llama.cpp
      PRIVACY: FULLY OFFLINE - ZERO TELEMETRY
 ====================================================
`

const passwordIntro = `
 ====================================================
  SET YOUR ACCESS PASSWORD  (first-time setup)

  This password protects the chat from anyone else on
  your network. You'll enter it once here, then type
  it in your browser the first time you connect.

  It is stored only as an Argon2id hash -- not as
  plain text -- and never leaves this machine.
 ====================================================
`

// minPasswordLength is min_password_length from config.toml: 8 unless the
// user set it, never below config.MinPasswordFloor (1.7.9). It applies where a
// password is chosen. Sign-in never checks length, so an existing shorter
// password keeps working.
func minPasswordLength(cfg *config.Config) int {
	if cfg == nil || cfg.MinPasswordLen < config.MinPasswordFloor {
		return config.DefaultMinPasswordLength
	}
	return cfg.MinPasswordLen
}

func main() {
	err := run(os.Args[1:])
	// RESTART NOW (the update button, 1.8.0). Here, after cmdServe has
	// returned, because its deferred clean-up -- the engine, the history
	// lock -- has to be finished before the new program starts.
	var restart errRestart
	if errors.As(err, &restart) {
		if rerr := restartInto(restart); rerr != nil {
			fmt.Fprintf(os.Stderr, "\n [ERROR] the update is installed, but it could not be started: %v\n", rerr)
			fmt.Fprintf(os.Stderr, "         Start GobboNet again as you usually do; the new version will run.\n")
			os.Exit(1)
		}
		// Windows only: elsewhere restartInto does not return. 3 tells
		// launch.bat, which ran this process and waits on it, that the new
		// one has taken over the window rather than that GobboNet stopped.
		fmt.Println(" [OK] the updated GobboNet is starting in this window")
		os.Exit(exitRestarted)
	}
	if err != nil {
		// A silent error is a status answer, not a failure to report: the
		// caller wants the exit code and nothing on the terminal.
		if _, quiet := err.(errSilent); quiet {
			os.Exit(1)
		}
		// A notice is expected-and-halting, not a fault. Same exit code, but
		// it should not look like something broke, and it does not belong in
		// the startup-error log below.
		if n, notice := err.(errNotice); notice {
			fmt.Fprintf(os.Stderr, "\n [..] %v\n", n.Error())
			os.Exit(1)
		}
		fmt.Fprintf(os.Stderr, "\n [ERROR] %v\n", err)
		// On Windows this process is usually a console window launched from a
		// shortcut, and that window closes the instant we exit -- so the only
		// copy of the message above is gone before it can be read. That is how
		// a fatal server_exe became "it just doesn't start". Leave a copy
		// somewhere findable, and say where.
		if logged := recordStartupError(err); logged != "" {
			fmt.Fprintf(os.Stderr, "\n This was also written to:\n   %s\n", logged)
			fmt.Fprintf(os.Stderr, "\n For a full report of paths and ports, run:\n   gobbonet doctor\n")
		}
		os.Exit(1)
	}
}

// recordStartupError appends a fatal error to a log beside the config, and
// returns where it wrote it (or "" if it could not).
//
// Append rather than truncate: someone debugging a start that fails
// intermittently needs the previous attempts, and this file only ever grows by
// a few lines per failed launch.
//
// Every failure here is swallowed. This runs while reporting another error, and
// a diagnostic that panics on the way out is worse than no diagnostic.
func recordStartupError(cause error) string {
	dir := config.ConfigDir()
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return ""
	}
	path := filepath.Join(dir, "startup-error.log")
	f, err := os.OpenFile(path, os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0o600)
	if err != nil {
		return ""
	}
	defer f.Close()
	fmt.Fprintf(f, "%s  gobbonet %s\n  %v\n\n",
		time.Now().Format(time.RFC3339), version.Full(), cause)
	return path
}

func run(argv []string) error {
	// The global aliases have to be recognised before the serve default is
	// applied. The switch below lists "-v", "--version", "-h" and "--help" as
	// commands, but a bare "if it starts with a dash it is a flag" rule meant
	// they never reached it: `gobbonet --version` was parsed as `serve
	// --version` and died on an undefined flag, and `gobbonet --help` printed
	// flag's "Usage of serve:" rather than this program's own usage. Only the
	// undashed spellings ever worked.
	if len(argv) == 1 {
		switch argv[0] {
		case "-v", "--version":
			fmt.Println(version.Full())
			return nil
		case "-h", "--help":
			usage()
			return nil
		}
	}

	command := "serve"
	if len(argv) > 0 && !strings.HasPrefix(argv[0], "-") {
		command = argv[0]
		argv = argv[1:]
	}

	switch command {
	case "launch":
		return cmdLaunch(argv)
	case "serve":
		return cmdServe(argv)
	case "set-password":
		return cmdSetPassword(argv)
	case "setup":
		return cmdSetup(argv)
	case "uninstall":
		return cmdUninstall(argv)
	case "autostart":
		return cmdAutostart(argv)
	case "check":
		return cmdCheck(argv)
	case "doctor":
		return cmdDoctor(argv)
	case "engine":
		return cmdEngine(argv)
	case "config":
		return cmdConfig(argv)
	case "keyring":
		return cmdKeyring(argv)
	case "decrypt":
		return cmdDecrypt(argv)
	case "version", "-v", "--version":
		// --json is what the updater runs a new program with before it puts
		// it in place (cmd/gobbonet/update.go).
		if len(argv) == 1 && argv[0] == "--json" {
			printVersionJSON(os.Stdout)
			return nil
		}
		fmt.Println(version.Full())
		return nil
	case "update":
		return cmdUpdate(argv)
	case "stop":
		return cmdStop(argv)
	case "restart":
		return cmdRestart(argv)
	case "help", "-h", "--help":
		usage()
		return nil
	default:
		usage()
		return fmt.Errorf("unknown command %q", command)
	}
}

func usage() {
	fmt.Print(`gobbonet - local AI chat server

  gobbonet [serve] [--config PATH] [--no-auth] [--host H] [--port N] [--open]
                   [--model FILE.gguf]
  gobbonet stop [--config PATH] [--wait SECONDS]
                   (stops the running GobboNet as Ctrl+C does: the chat model,
                   ComfyUI, Kokoro and the embedding server first)
  gobbonet restart [--config PATH] [--wait SECONDS]
                   (restarts it in place, in the same terminal or launcher)
  gobbonet set-password [--config PATH] [--stdin]
  gobbonet launch [--config PATH] [--setup] [--no-browser]  (desktop launch;
                   opens the browser unless open_browser = false.
                   --setup: Windows engine and model setup)
  gobbonet setup [--config PATH] [--catalog PATH] [--server-exe PATH]
                 [--no-browser] [--force]
  gobbonet autostart [--enable] [--disable]
  gobbonet uninstall [--keep-models] [--remove-models] [--yes]
                     (chats, settings, mods, Kokoro and ComfyUI; asks about models)
  gobbonet check [--config PATH]
  gobbonet doctor [--config PATH]
  gobbonet engine install|status [--config PATH] [--dir PATH]
  gobbonet config get [--config PATH] [--json] <key>
  gobbonet config set [--config PATH] <key> <value>   (a list: words, or a JSON array)
  gobbonet config keys
  gobbonet keyring init|list|set-recovery|recover [--config PATH]
  gobbonet decrypt [--config PATH] [--yes]
  gobbonet update check [--config PATH] [--as VERSION] [--download]
                                           (what ABOUT > CHECK FOR UPDATES finds; docs/UPDATES.md)
  gobbonet version [--json]
`)
}

// loadConfig runs the discovery and parse steps shared by every subcommand.
//
// A missing config is not an error to work around: the file is written with its
// documentation, the user is told where it is, and we stop. Carrying on with
// in-memory defaults would leave nothing to edit and no record of what the
// server actually did.
func loadConfig(flagPath string) (config.Config, error) {
	path, explicit := config.Discover(flagPath)

	cfg, err := config.Load(path)
	if errors.Is(err, config.ErrNotFound) {
		if explicit {
			return cfg, fmt.Errorf("no config file at %s", path)
		}
		if writeErr := config.WriteDefault(path); writeErr != nil {
			return cfg, fmt.Errorf("could not write a default config to %s: %w", path, writeErr)
		}
		return cfg, errNotice{msg: fmt.Sprintf(
			"First run: no config existed, so a commented default was written to:\n"+
				"      %s\n\n"+
				"    Review it -- in particular llm_url and server_exe -- then run gobbonet again.", path)}
	}
	return cfg, err
}

func stringFlag(fs *flag.FlagSet, name, usage string) *string {
	return fs.String(name, "", usage)
}

// --- serve -----------------------------------------------------------------

func cmdServe(argv []string) error {
	restoreConsole := setupConsolePresentation()
	defer restoreConsole()
	fs := flag.NewFlagSet("gobbonet serve", flag.ContinueOnError)
	configPath := stringFlag(fs, "config", "path to config.toml")
	host := stringFlag(fs, "host", "override listen_host")
	llmURL := stringFlag(fs, "llm-url", "override llm_url")
	port := fs.Int("port", 0, "override listen_port")
	noAuth := fs.Bool("no-auth", false, "disable the password gate (only sensible on loopback)")

	// --model names the .gguf to load, rather than letting the supervisor pick
	// the first one it scans.
	//
	// It exists for launch.bat. The Windows launcher asks the user to choose a
	// model from a hardware-aware menu, downloads it and checks it -- and then
	// handing over to a server that boots whichever file sorts first would make
	// that entire conversation decorative. The launcher knows the answer; this
	// is how it says so.
	modelFile := stringFlag(fs, "model", "the .gguf to load (default: pick one from model_dir)")

	// NEW-5. `gobbonet` does not open a browser, and that is the intended
	// behaviour rather than a missing feature — the report asked for a
	// decision, and this is it.
	//
	// The route an ordinary user takes is the applications menu, which runs
	// installer-linux/gobbonet-launch. That waits for the server to answer and
	// *then* opens the browser (gobbonet-launch:350), deliberately in that
	// order, so a tab never lands on a connection error. Opening one here too
	// would give that user two tabs.
	//
	// Every other caller is a server operator: autostart, a systemd unit, an
	// SSH session, a headless box. Seizing a browser on each of those is
	// wrong, and on the headless ones impossible. `gobbonet setup` opens one
	// because a wizard has nowhere else to happen; a long-running server does.
	//
	// What was actually missing was a way to say yes. This is it, mirroring
	// `setup --no-browser` in the other direction.
	openTab := fs.Bool("open", false, "open a browser once the server is listening")
	if err := fs.Parse(argv); err != nil {
		return err
	}

	cfg, err := loadConfig(*configPath)
	if err != nil {
		return err
	}
	guard, err := lockHistory(&cfg)
	if err != nil {
		return err
	}
	defer guard.Close()

	if err := cfg.Runnable(); err != nil {
		return err
	}
	if *host != "" {
		cfg.ListenHost = *host
	}
	if *port != 0 {
		cfg.ListenPort = *port
	}
	if *llmURL != "" {
		cfg.LLMURL = *llmURL
	}
	cfg.RequireAuth = !*noAuth

	// --no-auth cannot be honoured on an encrypted install. The password is the
	// only thing that unwraps the data key, so the flag would not produce a
	// server with no password -- it would produce one whose history nobody can
	// read, with every other route wide open. Say which of the two the user
	// meant rather than starting something that is neither.
	if *noAuth && keyring.Exists(cfg.KeyringPath()) {
		return fmt.Errorf("--no-auth cannot be used on an encrypted install: the password is what unwraps the data key.\n"+
			"      Either start without --no-auth, or run `gobbonet decrypt` first to go back to plaintext storage.\n"+
			"      Keyring: %s", cfg.KeyringPath())
	}

	// A server_exe that names a file which is gone is fatal below -- correctly,
	// because silently demoting to remote mode proxies into a void. But it is
	// fatal about a path the user never typed: the installer writes an absolute
	// one, so reinstalling to a different folder strands it. If the real binary
	// is sitting next to us, adopt it and write that back, rather than refusing
	// to start over a value we chose ourselves.
	//
	// The AppImage check goes first. After RESTART NOW the older image is still
	// mounted, so its engine is not missing and the heal below would leave it
	// running under the new program. It also keeps the same build the launcher
	// chose (llama-cpp-cpu/ stays llama-cpp-cpu/) where the heal would take the
	// first engine it finds.
	if from, adopted := cfg.AdoptAppImageEngine(); adopted {
		fmt.Printf(" [*]  server_exe is the engine inside an older GobboNet AppImage:\n        %s\n", from)
		fmt.Printf("      using this AppImage's own engine instead:\n        %s\n", cfg.ServerExe)
		if err := config.Set(cfg.Path, "server_exe", cfg.ServerExe); err != nil {
			fmt.Printf(" [!]  could not save the new path to %s: %v\n", cfg.Path, err)
		} else {
			fmt.Printf(" [OK] config updated: %s\n", cfg.Path)
		}
	}
	if from, healed := cfg.HealServerExe(); healed {
		fmt.Printf(" [*]  server_exe pointed at a file that is gone:\n        %s\n", from)
		fmt.Printf("      using the one next to this binary instead:\n        %s\n", cfg.ServerExe)
		if err := config.Set(cfg.Path, "server_exe", cfg.ServerExe); err != nil {
			// Not fatal: we can still serve this run with the healed value.
			// Only the persistence failed, so say so and carry on.
			fmt.Printf(" [!]  could not save the corrected path to %s: %v\n", cfg.Path, err)
		} else {
			fmt.Printf(" [OK] config updated: %s\n", cfg.Path)
		}
	}

	// Mode is resolved before anything else starts, because a misconfigured
	// server_exe must stop the launch rather than silently demote us to remote
	// mode and proxy into a void.
	mode, err := cfg.Mode()
	if err != nil {
		return err
	}

	// perf.toml overlays the config file's tuning. Serving is the only command
	// that cares: `config get ctx_size` must keep reporting the file that
	// `config set ctx_size` writes.
	if err := cfg.ApplyPerf(); err != nil {
		return err
	}

	if os.Getenv("GOBBONET_BANNER_SHOWN") != "1" {
		fmt.Print(banner)
	}
	fmt.Printf(" [OK] version: %s\n", version.Full())

	if cfg.RequireAuth {
		if err := ensurePassword(&cfg); err != nil {
			return err
		}
	} else {
		fmt.Println(" [*] WARNING: --no-auth is set. Anyone who can reach this port has full access.")
	}

	if err := os.MkdirAll(cfg.DataDir, 0o700); err != nil {
		return fmt.Errorf("could not create data directory %s: %w", cfg.DataDir, err)
	}

	var sup *supervisor.Supervisor
	if mode == config.ModeLocal {
		device := startupDevice(cfg)
		sup, err = supervisor.New(supervisor.Options{
			Device:        device,
			PrimeOffload:  cfg.GPUPrimeOffload && runtime.GOOS == "linux",
			ServerExe:     cfg.ServerExe,
			GPUReserveMiB: cfg.GPUReserveMiB,
			ModelDir:      cfg.ModelDir,
			LLMURL:        cfg.LLMURL,
			APIKey:        cfg.LLMAPIKey,
			Tuning: supervisor.Tuning{
				CtxSize:     cfg.CtxSize,
				GPULayers:   cfg.GPULayers,
				KVCacheType: cfg.KVCacheType,
			},
			LogFile:     cfg.LogFile(),
			LoadTimeout: cfg.ModelLoadTimeout(),
			// The engine's output, mirrored into this window as it arrives.
			//
			// Until 1.7.5 this was nil in effect: llama.cpp's stdout went to the
			// log file and its stderr to the log file plus an in-memory error
			// ring, so a model taking a minute to load printed nothing and the
			// window looked frozen. launch.bat gave llama-server its own titled
			// console; moving to one window was deliberate, losing the output
			// was not.
			ConsoleOut:       engineConsole(cfg),
			EngineOutputFull: cfg.EngineOutputFull,
			ChatTemplateName: cfg.ChatTemplateName,
			ChatTemplateFile: cfg.ChatTemplateFile,
		})
		if err != nil {
			return err
		}
	}

	srv, err := server.New(cfg, mode, sup)
	if err != nil {
		return err
	}
	defer srv.Shutdown()

	// Serving is the one command that genuinely needs the frontend, so this is
	// where its absence becomes an error. See internal/server/webroot.go.
	if srv.WebMissing() {
		return server.ErrNoWebAssets
	}

	fmt.Printf(" [OK] mode: %s\n", mode)
	fmt.Printf(" [OK] chat interface: %s\n", srv.WebSource())
	for _, note := range srv.WebNotes() {
		// Wrapped rather than one long line: these are read by someone who has
		// just had something not work, in a console window they did not choose
		// the width of.
		fmt.Printf(" [*]  %s\n", wrapNote(note, 72, "      "))
	}
	fmt.Printf(" [OK] llama.cpp upstream: %s\n", cfg.LLMURL)
	fmt.Printf(" [OK] config: %s\n", cfg.Path)
	if sup != nil {
		// Said here rather than only in `gobbonet doctor`, which is where it
		// used to live. When the engine will not start or is behaving oddly,
		// this is the file to read, and the moment someone needs it is the
		// moment they are least likely to go looking for a subcommand.
		fmt.Printf(" [OK] engine log: %s\n", cfg.LogFile())
	}
	if cfg.PerfOverridden {
		// Say it at startup, not only in the settings panel. A model that fails
		// to load because of a context size someone set weeks ago is otherwise
		// a mystery with no visible cause.
		fmt.Printf(" [OK] tuning override: ctx=%d gpu_layers=%d kv=%s (%s; delete it for %d/%d/%s)\n",
			cfg.CtxSize, cfg.GPULayers, cfg.KVCacheType, config.PerfPath(cfg.Path),
			cfg.AutoCtxSize, cfg.AutoGPULayers, cfg.AutoKVCacheType)
	}

	if sup != nil {
		fmt.Printf(" [..] starting llama-server from %s\n", cfg.ServerExe)
		// launch.bat explained this wait; the Go path left it blank, and a
		// blank minute reads as a hang. The shader note is its wording, kept
		// because it is the single most common "is it broken?" on a new PC.
		fmt.Println("      The first launch on a NEW PC can take several minutes while your")
		fmt.Println("      GPU compiles its shaders. Later starts are much faster.")
		if cfg.ShowEngineOutput {
			fmt.Println("      The engine's own output follows, marked [llama].")
		}
		if err := sup.Boot(*modelFile); err != nil {
			// Not fatal. The UI still loads and reports the problem, and the
			// user can pick a different model from the dropdown — which is more
			// useful than exiting and making them read a log.
			fmt.Printf(" [!]  llama-server did not start: %v\n", err)
			// The plain sentence for a known cause (1.8.0, #67), and where the
			// engine's whole account is.
			var le *supervisor.LoadError
			if errors.As(err, &le) && supervisor.CauseAdvice(le.Cause) != "" {
				fmt.Printf("      %s\n", supervisor.CauseAdvice(le.Cause))
			}
			fmt.Printf("      The engine's full log: %s\n", cfg.LogFile())
		} else {
			fmt.Printf(" [OK] model loaded: %s\n", sup.CurrentFile())
		}
		reportAcceleration(os.Stdout, sup, cfg)
	} else {
		// No supervisor means no server_exe. If this machine has no engine at
		// all, say how to get one rather than leaving "upstream is not
		// answering" as the only clue -- that message describes a symptom, and
		// the cause here has a one-line fix.
		if cfg.ServerExe == "" && mode == config.ModeRemote {
			if exe, wd := exeDirOf(), workDirOf(); engine.Installed(filepath.Join(exe, "llama-cpp")) == "" &&
				engine.Installed(filepath.Join(wd, "llama-cpp")) == "" {
				fmt.Println(" [*]  No llama.cpp engine is installed, and no remote one is configured.")
				fmt.Println("      Install the pinned build with:  gobbonet engine install")
			}
		}
		if props, err := srv.Info().FetchProps(); err != nil {
			fmt.Println(" [*]  upstream is not answering yet -- the UI will report it until it does.")
		} else {
			rec := models.IdentifyProps(props)
			fmt.Printf(" [OK] model: %s (family=%s, thinking=%s)\n", rec.Name, rec.Family, rec.ThinkingFormat)
		}
	}

	// After the chat model, so it is fitted to the GPU first (embed.go).
	startEmbedding(os.Stdout, cfg, srv, sup)
	reportMCPStartup(os.Stdout, cfg)
	reportWebSearch(os.Stdout, cfg)

	// Bind before the banner. A port that is already taken is the single most
	// common startup failure and it used to print underneath "[OK] serving on
	// ...", which reads as a server that started and then broke.
	bind, err := srv.Listen()
	if err != nil {
		return bindError(cfg, err)
	}
	srv.SetBind(bind)

	// Record the port we actually bound, beside this binary, where
	// setup-lan.bat and launch.bat already look for it (%~dp0.gobbonet-port).
	//
	// Written AFTER the bind succeeds, so the file always describes a port that
	// really was served rather than one we hoped for. Nothing used to write it,
	// so setup-lan.bat fell back to its own default and could open the firewall
	// and reserve a URL on a port the server never bound -- which shows up as a
	// 503 on the address the user was told to visit, from HTTP.SYS answering
	// for an empty reservation, while the server runs fine elsewhere.
	//
	// Windows only. The sidecar's only readers are setup-lan.bat and
	// launch.bat, so WritePortFile is a no-op everywhere else and returns nil
	// — there is nothing to warn about on a platform that has no reader.
	//
	// It used to attempt the write regardless, and on Linux the binary sits in
	// root-owned /usr/lib/gobbonet, so every launch by every normal user
	// printed a permission warning naming a Windows batch file (NEW-1, NEW-3).
	//
	// Still best effort where it does apply: a read-only install folder must
	// not stop a server that is already bound and serving.
	if err := config.WritePortFile(cfg.ListenPort); err != nil {
		fmt.Printf(" [*]  could not write .gobbonet-port (%v)\n", err)
		fmt.Println("      Harmless unless you use setup-lan.bat, which reads it.")
	}

	// Keep technical paths above the ready panel, so the addresses are the
	// last prominent thing printed before the browser opens.
	fmt.Printf(" [OK] data dir: %s\n", cfg.DataDir)
	printReadyPanel(os.Stdout, cfg, bind, server.LANAddrsFor(bind.Host))

	// After the bind, so the tab never lands on a connection error: the socket
	// is already accepting and anything that arrives before Serve starts waits
	// in the backlog rather than being refused.
	//
	// Loopback rather than the LAN address even when one is bound. The browser
	// opening is on this machine by definition, and the LAN address is the one
	// that fails first behind a Host-header check or a split-horizon DNS
	// setup.
	if *openTab {
		// LocalURL is 127.0.0.1 in every ordinary case. It differs only when
		// a pinned address could not get its loopback companion (see
		// Bind.Loopback), where 127.0.0.1 would land on a connection error.
		setup.OpenBrowser(bind.LocalURL())
	}

	// Stop the managed llama-server however this function ends, not only on
	// Ctrl+C. Serve returns on a listener error too, and that path used to
	// leave the child running: gobbonet exits, llama-server keeps the GPU and
	// the port, and the next launch cannot bind.
	defer srv.Shutdown()

	// Stop the managed llama-server on Ctrl+C. Without this the child keeps the
	// GPU allocated after we exit. os.Exit skips the defer above, so the
	// handler does its own shutdown rather than relying on it.
	//
	// 1.8.5: every signal that ends GobboNet comes here (shutdownSignals):
	// closing the terminal (SIGHUP) and SIGQUIT used to end it without this,
	// leaving the chat model, ComfyUI and Kokoro running in their own process
	// groups. `gobbonet stop` arrives here too, through the control file.
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, shutdownSignals()...)
	ctlToken, err := newControlToken()
	if err != nil {
		ctlToken = ""
	}
	go func() {
		<-stop
		fmt.Println("\n [..] shutting down")
		if ctlToken != "" {
			removeControlFile(cfg.DataDir, ctlToken)
		}
		srv.Shutdown()
		os.Exit(0)
	}()

	// The update button (1.8.0). An earlier update kept the program it
	// replaced until this one was serving; it can go now. RESTART NOW stops
	// serving and returns errRestart, which main acts on once every defer
	// above has run.
	finishUpdate(os.Stdout, srv.UpdatePlace())
	restartWanted := make(chan string, 1)
	want := func(why string) func() {
		return func() {
			select {
			case restartWanted <- why:
			default:
			}
		}
	}
	srv.SetRestart(want("update"))

	// `gobbonet stop` and `gobbonet restart` (control.go). Without the file
	// they cannot find this server, which then still stops with Ctrl+C or a
	// signal as before.
	cliToken := ctlToken
	if cliToken != "" {
		if err := writeControlFile(cfg.DataDir, bind.LocalURL(), cliToken); err != nil {
			fmt.Printf(" [*]  gobbonet stop and gobbonet restart will not find this server: %v\n", err)
			cliToken = ""
		} else {
			defer removeControlFile(cfg.DataDir, cliToken)
		}
	}
	// CONFIG's RESTART uses the same restart, with or without the file.
	srv.SetControl(cliToken, func() {
		select {
		case stop <- syscall.SIGTERM:
		default:
		}
	}, want("restart"))

	served := make(chan error, 1)
	go func() { served <- srv.Serve(bind.Listener) }()
	var why string
	select {
	case err := <-served:
		return err
	case why = <-restartWanted:
	}
	if why == "update" {
		fmt.Println("\n [..] restarting into the update")
	} else {
		fmt.Println("\n [..] restarting")
	}
	signal.Stop(stop)
	// A reply still streaming gets a few seconds; the page that pressed the
	// button has already had its answer.
	srv.StopServing(5 * time.Second)
	<-served
	// The program to start again: the AppImage or the program file an update
	// would replace, which RESTART NOW already starts this way; else this one.
	path := srv.UpdatePlace().Path
	if path == "" {
		if exe, err := os.Executable(); err == nil {
			path = exe
		}
	}
	return errRestart{path: path, args: restartArgs(os.Args[1:])}
}

// lanAddrNote is the parenthetical after an address: which adapter it belongs
// to, and a warning when that adapter is one a phone rarely arrives on.
//
// The warning matters more than the name for the two cases that generated
// reports. A Tailscale or corporate-VPN address looks exactly like a LAN
// address to anyone who has not met CGNAT, and a Hyper-V 172.x address looks
// exactly like a LAN address to everyone. Saying which is which costs one line
// and removes the guesswork the old single-address banner forced.
func lanAddrNote(a server.LANAddr) string {
	switch a.Kind {
	case server.LANVirtual:
		return "(" + a.Iface + " -- virtual adapter, unlikely)"
	case server.LANTunnel:
		return "(" + a.Iface + " -- VPN or tunnel, unlikely)"
	}
	if a.Iface == "" {
		return ""
	}
	return "(" + a.Iface + ")"
}

// lanBindHelp is what to do about a denied LAN bind, in the order a user should
// try it. Shared by the banner and the fatal path so the advice cannot drift.
//
// Windows is listed first because it is where this happens: Hyper-V, WSL and
// Docker Desktop RESERVE port ranges, and a bind inside one fails with
// "forbidden by its access permissions" while netstat shows nothing listening —
// because nothing is. The range is reserved, not occupied. That distinction is
// the whole reason the failure is hard to diagnose, so the check that reveals
// it goes in the output rather than in a wiki page nobody reaches.
func lanBindHelp(cfg config.Config) []string { return lanBindHelpFor(runtime.GOOS, cfg) }

// lanBindHelpFor is lanBindHelp for a named platform. Each platform gets only
// its own steps (issue #63): Linux users used to be sent to netsh and
// setup-lan.bat, neither of which exists there.
func lanBindHelpFor(goos string, cfg config.Config) []string {
	setPort := fmt.Sprintf("       gobbonet config set listen_port 9067   (writes %s)", cfg.Path)
	if goos == "windows" {
		return []string{
			"To reach this from your phone, try, in order:",
			"",
			"  1. Check whether the port sits in a reserved range --",
			"       netsh interface ipv4 show excludedportrange protocol=tcp",
			"     If it does, pick a port outside every listed range:",
			setPort,
			"",
			"  2. Run setup-lan.bat as Administrator to open the firewall.",
		}
	}
	// Loopback bound and the wide address did not: on Linux and macOS that is
	// a port below 1024, or another program holding the port on one of this
	// machine's addresses.
	holder := fmt.Sprintf("       ss -ltnp | grep :%d", cfg.ListenPort)
	if goos == "darwin" {
		holder = fmt.Sprintf("       lsof -nP -iTCP:%d -sTCP:LISTEN", cfg.ListenPort)
	}
	return []string{
		"To reach this from your phone, try, in order:",
		"",
		"  1. Ports below 1024 need root. Use a higher one:",
		setPort,
		"",
		"  2. See whether another program holds the port on another address:",
		holder,
		"",
		"  3. Run gobbonet doctor: it checks the bind and the firewall.",
	}
}

// portInUseError explains a bind failure in the terms the two support reports
// it actually generates are phrased in.
//
// "Custom ports do not work" and "I rebooted and it fixed itself" are the same
// event: something already held the port. Usually it is a gobbonet from an
// earlier run — closing a terminal window does not always stop it, and a reboot
// clears it, which is why rebooting appears to fix a configuration that was
// never wrong. launch.bat learned to say this in 1.6.0 (and names the holding
// PID, which needs Get-NetTCPConnection and has no portable equivalent here).
//
// Anything that is not an in-use error is returned unchanged: inventing an
// explanation for a permission or bad-address failure would send the reader
// after the wrong thing.
func bindError(cfg config.Config, err error) error {
	switch {
	case isAddrInUse(err):
		return fmt.Errorf(`port %d is already in use, so nothing was started.

  If you were already running GobboNet, that copy still holds the port --
  closing its window does not always stop it. End it (or reboot) and try
  again; it is also still serving, so the browser tab you have open works.

  If something else owns the port, give this one a different number:
      gobbonet config set listen_port 9067      (writes %s)
      GOBBONET_LISTEN_PORT=9067 gobbonet serve  (just this run)

  Original error: %w`, cfg.ListenPort, cfg.Path, err)

	case isPermissionDenied(err):
		// Reaching here means loopback was refused too — Listen falls back on
		// its own and only surfaces an error when both addresses failed. A
		// refusal that follows the port across every address is the signature
		// of a reserved range, so that check leads.
		return fmt.Errorf(`port %d was refused on every address, so nothing was started.

  This is a permission failure, not a busy port -- netstat will show nothing
  listening, because nothing is. On Windows the usual cause is a RESERVED
  port range claimed by Hyper-V, WSL or Docker Desktop. Check with:

      netsh interface ipv4 show excludedportrange protocol=tcp

  Then pick a port outside every listed range:
      gobbonet config set listen_port 9067      (writes %s)
      GOBBONET_LISTEN_PORT=9067 gobbonet serve  (just this run)

  On Linux and macOS, ports below 1024 need root; use a higher one.

  Original error: %w`, cfg.ListenPort, cfg.Path, err)
	}
	return err
}

// isAddrInUse reports whether err is "that port is taken".
//
// syscall.EADDRINUSE alone is not enough: on Windows the failure arrives as
// WSAEADDRINUSE (10048), a different Errno that does not compare equal to it.
//
// WSAEACCES (10013) used to be treated as in-use here, on the grounds that an
// exclusive-use binding produces it. It does — but so does a reserved port
// range, and so does firewall policy, and those are the common cases. Reporting
// them as "already in use" sent the reader looking for a process to kill that
// does not exist, past the one command that would have shown the real cause.
// It is classified as a permission failure below instead.
func isAddrInUse(err error) bool {
	if errors.Is(err, syscall.EADDRINUSE) {
		return true
	}
	var errno syscall.Errno
	if errors.As(err, &errno) {
		return uintptr(errno) == 10048 // WSAEADDRINUSE
	}
	return false
}

// isPermissionDenied reports whether err is "you may not have that port".
func isPermissionDenied(err error) bool {
	if errors.Is(err, syscall.EACCES) || errors.Is(err, syscall.EPERM) {
		return true
	}
	var errno syscall.Errno
	if errors.As(err, &errno) {
		return uintptr(errno) == 10013 // WSAEACCES
	}
	return false
}

// --- set-password ----------------------------------------------------------

func cmdSetPassword(argv []string) error {
	fs := flag.NewFlagSet("gobbonet set-password", flag.ContinueOnError)
	configPath := stringFlag(fs, "config", "path to config.toml")
	fromStdin := fs.Bool("stdin", false, "read the password from standard input")
	if err := fs.Parse(argv); err != nil {
		return err
	}

	cfg, err := loadConfig(*configPath)
	if err != nil {
		return err
	}
	guard, err := lockHistory(&cfg)
	if err != nil {
		return err
	}
	defer guard.Close()

	// On an encrypted install the password is not a hash to overwrite, it is a
	// keyslot to reseal -- and a data key you cannot unwrap is one you cannot
	// reseal, so this is the day changing the password starts needing the old
	// one. That is the feature working, not a restriction we chose.
	if keyring.Exists(cfg.KeyringPath()) {
		return resealPassword(&cfg, *fromStdin)
	}
	if *fromStdin {
		return storePasswordFromStdin(&cfg)
	}
	return promptAndStorePassword(&cfg)
}

// resealPassword rewrites the password keyslot on an encrypted install.
//
// Nothing but the keyring file is touched: the history is encrypted under a
// data key that does not change, so this costs a kilobyte of writing whether
// there are ten conversations or ten thousand.
func resealPassword(cfg *config.Config, fromStdin bool) error {
	var current, next string

	if fromStdin {
		// Two lines: the current password, then the new one. The alternative is
		// taking one on the command line, where any process on the machine can
		// read it out of /proc for as long as the call runs.
		raw, err := io.ReadAll(io.LimitReader(os.Stdin, 8192))
		if err != nil {
			return fmt.Errorf("could not read passwords from standard input: %w", err)
		}
		lines := strings.SplitN(strings.ReplaceAll(string(raw), "\r\n", "\n"), "\n", 3)
		if len(lines) < 2 {
			return errors.New("this install is encrypted, so --stdin expects two lines: the current password, then the new one")
		}
		current, next = lines[0], lines[1]
	} else {
		var err error
		if current, err = readPassword("  Current password: "); err != nil {
			return err
		}
		fmt.Println()
		if next, err = confirmedPassword(cfg); err != nil {
			return err
		}
	}

	if len(next) < minPasswordLength(cfg) {
		return fmt.Errorf("the password must be at least %d characters", minPasswordLength(cfg))
	}

	k, err := keyring.UnlockPassword(cfg.KeyringPath(), current)
	if err != nil {
		return err
	}
	if err := k.SetPassword(next); err != nil {
		return err
	}

	// An install encrypted before this marker existed still carries an Argon2id
	// hash of the old password in the config. Leaving it there would be a
	// cheaper verifier for a password that no longer opens anything -- and a
	// standing invitation to grind it. Clear it on the way past.
	if cfg.AccessSecret != keyringMarker {
		if err := config.Set(cfg.Path, "access_secret", keyringMarker); err != nil {
			return fmt.Errorf("the password was changed, but %s could not be updated: %w", cfg.Path, err)
		}
		cfg.AccessSecret = keyringMarker
	}

	fmt.Println("  [OK] Password changed. The old one no longer works.")
	fmt.Println("       Your recovery phrase is unaffected.")
	return nil
}

// storePasswordFromStdin is the headless door onto the same hashing the
// interactive prompt uses.
//
// The password is read from standard input rather than taken as an argument on
// purpose. On Linux any process can read any other process's command line out
// of /proc, so a password passed as a flag is readable machine-wide for as long
// as the call runs — and lands in the shell history besides. The Windows
// installer avoids the command line for exactly this reason.
func storePasswordFromStdin(cfg *config.Config) error {
	raw, err := io.ReadAll(io.LimitReader(os.Stdin, 4096))
	if err != nil {
		return fmt.Errorf("could not read the password from standard input: %w", err)
	}
	// One trailing newline is what `echo` and a here-string both add; anything
	// else the caller typed is theirs to keep.
	password := strings.TrimRight(string(raw), "\r\n")
	if len(password) < minPasswordLength(cfg) {
		return fmt.Errorf("the password must be at least %d characters", minPasswordLength(cfg))
	}

	secret, err := auth.NewSecret(password)
	if err != nil {
		return err
	}
	if err := config.Set(cfg.Path, "access_secret", secret); err != nil {
		return fmt.Errorf("could not save the password to %s: %w", cfg.Path, err)
	}
	cfg.AccessSecret = secret
	fmt.Println("  [OK] Password set.")
	return nil
}

// ensurePassword makes sure a usable password exists before the server starts.
func ensurePassword(cfg *config.Config) error {
	// On an encrypted install the keyslot is the verifier and access_secret
	// holds a marker instead of a hash, so there is nothing here to check. That
	// the marker fails SecretConfigured is the point: a build that predates the
	// keyring reads it, calls it malformed, and refuses to start rather than
	// serving a history it cannot read.
	if keyring.Exists(cfg.KeyringPath()) {
		return nil
	}
	if auth.SecretConfigured(cfg.AccessSecret) {
		return nil
	}
	if cfg.AccessSecret != "" {
		return fmt.Errorf("access_secret in %s is malformed. Run: gobbonet set-password", cfg.Path)
	}
	// No TTY means systemd, cron or a container: there is nobody to prompt, and
	// starting without a password would silently expose the server.
	if !term.IsTerminal(int(os.Stdin.Fd())) {
		return fmt.Errorf("no password is set and there is no terminal to prompt on.\n"+
			"    Run 'gobbonet set-password' interactively, or start with --no-auth if\n"+
			"    this server is bound to loopback only. Config: %s", cfg.Path)
	}
	return promptAndStorePassword(cfg)
}

func promptAndStorePassword(cfg *config.Config) error {
	fmt.Print(passwordIntro)

	for {
		first, err := readPassword("  Enter a password: ")
		if err != nil {
			return err
		}
		if len(first) < minPasswordLength(cfg) {
			fmt.Printf("  Too short -- use at least %d characters.\n", minPasswordLength(cfg))
			continue
		}
		second, err := readPassword("  Confirm password: ")
		if err != nil {
			return err
		}
		if first != second {
			fmt.Println("  Passwords did not match -- try again.")
			continue
		}

		secret, err := auth.NewSecret(first)
		if err != nil {
			return err
		}
		if err := config.Set(cfg.Path, "access_secret", secret); err != nil {
			return fmt.Errorf("could not save the password to %s: %w", cfg.Path, err)
		}
		cfg.AccessSecret = secret
		fmt.Println("  [OK] Password set.")
		fmt.Println()
		return nil
	}
}

func readPassword(prompt string) (string, error) {
	fmt.Print(prompt)
	raw, err := term.ReadPassword(int(os.Stdin.Fd()))
	fmt.Println()
	if err != nil {
		return "", fmt.Errorf("could not read password: %w", err)
	}
	return string(raw), nil
}

// --- check -----------------------------------------------------------------

func cmdCheck(argv []string) error {
	fs := flag.NewFlagSet("gobbonet check", flag.ContinueOnError)
	configPath := stringFlag(fs, "config", "path to config.toml")
	if err := fs.Parse(argv); err != nil {
		return err
	}

	cfg, err := loadConfig(*configPath)
	if err != nil {
		return err
	}
	if err := cfg.Runnable(); err != nil {
		return err
	}
	mode, err := cfg.Mode()
	if err != nil {
		return err
	}

	fmt.Printf(" [..] mode:   %s\n", mode)
	fmt.Printf(" [..] config: %s\n", cfg.Path)
	fmt.Printf(" [..] probing %s ...\n", cfg.LLMURL)

	info := models.NewInfo(cfg.LLMURL, cfg.LLMAPIKey, cfg.ModelDir, mode == config.ModeLocal)
	props, err := info.FetchProps()
	if err != nil {
		fmt.Printf(" [ERROR] no response from %s: %v\n", cfg.LLMURL, err)
		fmt.Println("         Start llama-server there, or fix llm_url in the config.")
		return fmt.Errorf("upstream unreachable")
	}

	rec := info.Current(true)
	fmt.Printf(" [OK]  build:     %s\n", props.BuildInfo)
	fmt.Printf(" [OK]  model:     %s\n", rec.Name)
	fmt.Printf("       file:      %s\n", rec.File)
	fmt.Printf("       family:    %s   id: %s\n", rec.Family, rec.ID)
	fmt.Printf("       thinking:  %s\n", rec.ThinkingFormat)
	fmt.Printf("       max ctx:   %d\n", rec.MaxCtx)

	if cfg.ModelDirUsable() {
		local := models.ScanDir(cfg.ModelDir)
		fmt.Printf(" [OK]  %d local GGUF(s) in %s\n", len(local), cfg.ModelDir)
	}
	return nil
}

// --- config ----------------------------------------------------------------

func cmdConfig(argv []string) error {
	if len(argv) == 0 {
		return errors.New("usage: gobbonet config get|set|keys ...")
	}

	// --config is accepted here for the same reason serve, check and
	// set-password accept it: a launcher that pins an explicit config path must
	// be able to read and write that same file. Without it, `config set` would
	// silently edit the *discovered* config instead — a different file from the
	// one the very next `serve --config` is about to read.
	sub := argv[0]
	rest, configPath, err := extractConfigFlag(argv[1:])
	if err != nil {
		return err
	}

	switch sub {
	case "keys":
		for _, key := range config.Keys() {
			fmt.Println(key)
		}
		return nil

	case "get":
		asJSON := false
		keys := rest[:0:0]
		for _, a := range rest {
			if a == "--json" || a == "-json" {
				asJSON = true
				continue
			}
			keys = append(keys, a)
		}
		if len(keys) < 1 {
			return errors.New("usage: gobbonet config get [--config PATH] [--json] <key>")
		}
		cfg, err := loadConfig(configPath)
		if err != nil {
			return err
		}
		if asJSON {
			// Lists as a JSON array, so an item with a space in it survives.
			raw, err := cfg.GetJSON(keys[0])
			if err != nil {
				return err
			}
			fmt.Println(string(raw))
			return nil
		}
		value, err := cfg.Get(keys[0])
		if err != nil {
			return err
		}
		fmt.Println(value)
		return nil

	case "set":
		if len(rest) < 2 {
			return errors.New("usage: gobbonet config set [--config PATH] <key> <value>")
		}
		path := configPath
		if path == "" {
			path, _ = config.Discover("")
		}
		if _, err := os.Stat(path); err != nil {
			if err := config.WriteDefault(path); err != nil {
				return fmt.Errorf("could not create %s: %w", path, err)
			}
		}
		if err := config.Set(path, rest[0], strings.Join(rest[1:], " ")); err != nil {
			return err
		}
		return nil

	default:
		return fmt.Errorf("unknown config subcommand %q", sub)
	}
}

// extractConfigFlag pulls --config/-config (in both "--config PATH" and
// "--config=PATH" forms) out of the argument list, leaving the positional
// key/value arguments behind. Hand-rolled rather than flag.FlagSet because the
// positionals come *after* the subcommand name, which FlagSet will not parse.
func extractConfigFlag(argv []string) (rest []string, path string, err error) {
	for i := 0; i < len(argv); i++ {
		arg := argv[i]
		switch {
		case arg == "--config" || arg == "-config":
			if i+1 >= len(argv) {
				return nil, "", errors.New("--config needs a path")
			}
			path = argv[i+1]
			i++
		case strings.HasPrefix(arg, "--config="):
			path = strings.TrimPrefix(arg, "--config=")
		case strings.HasPrefix(arg, "-config="):
			path = strings.TrimPrefix(arg, "-config=")
		default:
			rest = append(rest, arg)
		}
	}
	return rest, path, nil
}

// wrapNote soft-wraps a startup note to width, indenting continuation lines.
//
// The notes it formats explain why something a user just did had no effect, so
// they are necessarily a few sentences long. A console window is whatever width
// it is, and an unwrapped paragraph in one is a wall the reader skips.
func wrapNote(text string, width int, indent string) string {
	words := strings.Fields(text)
	if len(words) == 0 {
		return ""
	}
	var b strings.Builder
	line := 0
	for i, w := range words {
		switch {
		case i == 0:
			b.WriteString(w)
			line = len(w)
		case line+1+len(w) > width:
			b.WriteString("\n")
			b.WriteString(indent)
			b.WriteString(w)
			line = len(w)
		default:
			b.WriteString(" ")
			b.WriteString(w)
			line += 1 + len(w)
		}
	}
	return b.String()
}

// engineConsole decides where llama.cpp's output goes on screen.
//
// os.Stdout, not os.Stderr: this is the narration of a normal startup sitting
// among the banner's other [OK] lines, not a fault. Errors still reach the
// stderr ring and the log file, and a failed launch is reported by the [!] line
// above regardless.
func engineConsole(cfg config.Config) io.Writer {
	if !cfg.ShowEngineOutput {
		return nil
	}
	return os.Stdout
}

// reportAcceleration answers "is this running on my GPU", on screen.
//
// This is a port of launch.bat's STEP 3b, which the Go path never had. Its
// absence is why the console could not answer the FIRST troubleshooting entry
// in README.md -- "it's very slow", whose cause is usually a model that landed
// on the CPU.
//
// Two differences from the batch original, both deliberate:
//
//   - It reads the engine's output as it streams past rather than grepping the
//     log afterwards, so it cannot race a file that is still being written.
//   - It does NOT stop to ask "Continue anyway?". gobbonet is frequently
//     started from a shortcut with nobody watching, and a server that waits
//     forever for an unanswered question is worse than a slow one. It warns and
//     carries on.
func reportAcceleration(w io.Writer, sup *supervisor.Supervisor, cfg config.Config) {
	if sup == nil || sup.CurrentFile() == "" {
		return
	}
	// Let the pipe drain before judging. See Supervisor.AwaitGPUVerdict: the
	// engine prints the offload lines before it starts listening, but reading
	// the verdict the instant Boot() returns races the goroutine that scans
	// them -- and losing that race prints a CPU-fallback warning on a machine
	// with a working GPU, which is worse than printing nothing.
	sup.AwaitGPUVerdict(3 * time.Second)

	// The load sentence, assembled from the engine's output on the way past.
	// One line carrying the device, the layer split and the VRAM, in place of
	// the four padded columns llama.cpp says it in -- see
	// internal/supervisor/loadsummary.go for why that matters here.
	summary := sup.LoadSummaryLine()

	switch {
	case sup.GPUConfirmed() && summary != "":
		fmt.Fprintf(w, " [OK] GPU acceleration confirmed: %s\n", summary)
	case sup.GPUConfirmed():
		fmt.Fprintln(w, " [OK] GPU acceleration confirmed -- layers reached the graphics card.")
	case !sup.EngineSpoke():
		// Nothing was heard at all, so "not confirmed" would be a guess about
		// the GPU when the real news is that the engine said nothing.
		fmt.Fprintln(w, " [*]  The engine produced no output, so GPU use could not be confirmed.")
		fmt.Fprintf(w, "      Check %s\n", cfg.LogFile())
	default:
		fmt.Fprintln(w, "")
		fmt.Fprintln(w, " [*]  WARNING: could not confirm GPU acceleration.")
		fmt.Fprintln(w, "      The model may be running on your processor, which is VERY slow.")
		fmt.Fprintln(w, "")
		fmt.Fprintln(w, "      Usual causes, in order of likelihood:")
		fmt.Fprintln(w, "        1. Graphics drivers out of date or not installed.")
		fmt.Fprintln(w, "           AMD:    amd.com/en/support")
		fmt.Fprintln(w, "           NVIDIA: nvidia.com/Download/index.aspx")
		fmt.Fprintln(w, "        2. The wrong llama.cpp build for your card. The bundled Vulkan")
		fmt.Fprintln(w, "           build covers AMD, Intel and most NVIDIA; a CUDA build is")
		fmt.Fprintln(w, "           faster on NVIDIA if you have one.")
		fmt.Fprintln(w, "        3. Not enough VRAM for this model. Try a smaller one, or lower")
		fmt.Fprintln(w, "           gpu_layers in the config.")
		fmt.Fprintln(w, "        4. A newer llama.cpp that has reworded its own log lines. It has")
		fmt.Fprintln(w, "           moved them before, and then the GPU is fine and only this")
		fmt.Fprintln(w, "           check is wrong -- which is why this is a warning and not a")
		fmt.Fprintln(w, "           refusal to start.")
		fmt.Fprintln(w, "")
		fmt.Fprintf(w, "      The full engine log is at:\n        %s\n", cfg.LogFile())
		if !cfg.ShowEngineOutput {
			fmt.Fprintln(w, "      show_engine_output = true in the config puts it on screen as it happens.")
		}
		fmt.Fprintln(w, "")
	}

	// Notes are GobboNet's own words for something llama.cpp mentioned in
	// passing and in jargon. The context mismatch that made an embedding model
	// produce eleven minutes of nonsense is the reason these exist.
	for _, n := range sup.LoadNotes() {
		fmt.Fprintf(w, " [*]  note: %s\n", wrapNote(n, 66, "       "))
	}

	if sup.VRAMPressure() {
		fmt.Fprintln(w, " [*]  VRAM WARNING: the engine said this model is tight on graphics memory.")
		fmt.Fprintln(w, "      If chat replies start failing, lower ctx_size or use a smaller model.")
		fmt.Fprintf(w, "      Current ctx_size = %d\n", cfg.CtxSize)
	}
}

// exeDirOf and workDirOf are the two directories this program looks in for
// things that sit beside it. "" when unavailable, which every caller treats as
// "nothing there".
func exeDirOf() string {
	exe, err := os.Executable()
	if err != nil {
		return ""
	}
	return filepath.Dir(exe)
}

func workDirOf() string {
	wd, err := os.Getwd()
	if err != nil {
		return ""
	}
	return wd
}

// startupDevice resolves gpu_device for this start (1.8.0, #72). "auto" -- the
// default -- needs no probe at all; a named device is checked against the
// engine's own list first, and one that is not there falls back to automatic
// with a warning, so a card that was removed never stops GobboNet starting.
func startupDevice(cfg config.Config) string {
	want := strings.TrimSpace(cfg.GPUDevice)
	if want == "" || strings.EqualFold(want, "auto") || strings.EqualFold(want, "none") {
		arg, _ := engine.ResolveDevice(want, nil, nil)
		if arg == "none" {
			fmt.Println(" [OK] gpu_device = none: the model runs on the CPU only")
		}
		return arg
	}
	devs, perr := engine.ProbeDevices(cfg.ServerExe)
	arg, warning := engine.ResolveDevice(want, devs, perr)
	if warning != "" {
		fmt.Printf(" [!]  %s\n", warning)
	} else {
		fmt.Printf(" [OK] gpu_device = %s\n", arg)
	}
	return arg
}
