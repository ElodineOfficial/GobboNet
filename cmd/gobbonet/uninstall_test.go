package main

import (
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/ElodineOfficial/GobboNet/internal/config"
)

// The Windows uninstaller runs `gobbonet uninstall --yes --keep-models` so the
// Go server's user data goes with the program, as the PowerShell server's chat
// file always did. Everything that holds conversations -- including device-sync
// profile backups and the key to an encrypted backup -- must go; models are the
// installer's own question and must stay; nothing unrelated may be touched.
func TestUninstallRemovesEveryConversationFileAndKeepsModels(t *testing.T) {
	home := t.TempDir()
	t.Setenv("HOME", home)
	t.Setenv("XDG_CONFIG_HOME", filepath.Join(home, "config"))
	t.Setenv("XDG_DATA_HOME", filepath.Join(home, "data"))
	t.Setenv("GOBBONET_CONFIG", "")
	dataDir := filepath.Join(home, "data", "gobbonet")
	configDir := filepath.Join(home, "config", "gobbonet")

	write := func(path string) {
		t.Helper()
		if err := os.MkdirAll(filepath.Dir(path), 0o700); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte("x"), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	gone := []string{
		"state.json", "state.json.bak", "state.keyring", ".state.lock",
		"llama-server.log", "embed-server.log", "setup-complete.json", ".jobs/job.json",
		"state-phone.json", "state-phone.json.bak", "state-work.json",
		"mcp-files.log",
		// 1.8.0: the update button's download folder, and the Linux
		// launcher's files, which are written to this default folder.
		"update/GobboNet-1_8_1-update.zip.part", "launch.log", "engine-choice",
		// The setup log a first run that never finished left (mktemp's shape).
		"setup.a1B2c3",
		// 1.8.3: recently deleted chats and the daily copies.
		"recovery/state.trash/index.json", "recovery/state.trash/1796746259126-0badc0de.json",
		"recovery/state.2026-12-08.json", "recovery/state-phone.2026-12-08.json",
	}
	for _, name := range gone {
		write(filepath.Join(dataDir, name))
	}
	// A real config: since 1.7.9 the command reads the one it finds, and "x"
	// is not TOML.
	write(filepath.Join(configDir, "config.toml"))
	if err := os.WriteFile(filepath.Join(configDir, "config.toml"), []byte("listen_port = 9066\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	write(filepath.Join(configDir, "startup-error.log"))
	// setup.notes.txt is not mktemp's shape, so it is not the launcher's.
	kept := []string{"models/model.gguf", "notes-the-user-made.txt", "setup.notes.txt"}
	for _, name := range kept {
		write(filepath.Join(dataDir, name))
	}

	if err := cmdUninstall([]string{"--yes", "--keep-models"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}

	for _, name := range append(gone, ".jobs", "update", "recovery") {
		if _, err := os.Stat(filepath.Join(dataDir, name)); err == nil {
			t.Errorf("left behind: %s", name)
		}
	}
	if _, err := os.Stat(configDir); err == nil {
		t.Error("config folder (settings, stored password, startup log) left behind")
	}
	for _, name := range kept {
		if _, err := os.Stat(filepath.Join(dataDir, name)); err != nil {
			t.Errorf("removed something it must keep: %s", name)
		}
	}
}

// The closing line names whatever removes the program files: dnf for the
// .rpm, apt for the .deb, Windows' own uninstaller there, and the folder itself
// for a ZIP. It named apt on every non-Windows system until 1.7.7, Fedora
// included (CHANGELOG-1.7.6-fedora-rpm.md, "Still outstanding").
func TestRemoveHintFollowsTheInstall(t *testing.T) {
	cases := []struct {
		goos, exe, want, wantNot string
	}{
		{"linux", "/usr/lib64/gobbonet/gobbonet", "sudo dnf remove gobbonet", "apt"},
		{"linux", "/usr/lib/gobbonet/gobbonet", "sudo apt remove gobbonet", "dnf"},
		{"windows", `C:\Users\a\AppData\Local\GobboNet\gobbonet.exe`, "Settings > Apps > GobboNet > Uninstall", "sudo"},
		{"linux", "/home/a/Downloads/GobboNet/linux-amd64/gobbonet", "/home/a/Downloads/GobboNet/linux-amd64", "sudo"},
		{"linux", "", "delete the folder you unpacked GobboNet into", "sudo"},
		// Prefixes, not substrings: a ZIP unpacked somewhere whose path merely
		// contains the packaged directory's name is still a ZIP.
		{"linux", "/home/a/usr/lib64/gobbonet/gobbonet", "delete the folder", "sudo"},
	}
	for _, c := range cases {
		got := strings.Join(removeHint(c.goos, c.exe, ""), "\n")
		if !strings.Contains(got, c.want) || strings.Contains(got, c.wantNot) {
			t.Errorf("removeHint(%q, %q) =\n%s\nwant it to contain %q and not %q", c.goos, c.exe, got, c.want, c.wantNot)
		}
	}
}

// Issue #53: from an AppImage the binary is in a temporary read-only mount,
// and the thing to delete is the .AppImage file.
func TestRemoveHintNamesTheAppImage(t *testing.T) {
	const file = "/home/a/Applications/GobboNet-1.7.7-x86_64.AppImage"
	const mount = "/tmp/.mount_GobboNaB3dEf"
	exe := mount + "/usr/lib/gobbonet/gobbonet"

	got := strings.Join(removeHint("linux", exe, appImageOf(exe, file, mount)), "\n")
	if !strings.Contains(got, "delete "+file) || strings.Contains(got, ".mount_") || strings.Contains(got, "sudo") {
		t.Errorf("from the AppImage:\n%s", got)
	}

	// APPIMAGE and APPDIR are inherited by every child of an AppImage. A
	// GobboNet started from a terminal that is itself an AppImage is not
	// running from that terminal's file.
	for name, c := range map[string]struct{ exe, appImage, appDir string }{
		"a .deb run from an AppImage terminal": {"/usr/lib/gobbonet/gobbonet", "/opt/Term.AppImage", "/tmp/.mount_TermXyZ"},
		"a ZIP run from an AppImage terminal":  {"/home/a/GobboNet/linux-amd64/gobbonet", "/opt/Term.AppImage", "/tmp/.mount_TermXyZ"},
		"a sibling mount with a shared prefix": {"/tmp/.mount_TermXyZ2/usr/lib/gobbonet/gobbonet", "/opt/Term.AppImage", "/tmp/.mount_TermXyZ"},
		"APPDIR without APPIMAGE":              {exe, "", mount},
		"APPIMAGE without APPDIR":              {exe, file, ""},
		"the mount itself":                     {mount, file, mount},
	} {
		if got := appImageOf(c.exe, c.appImage, c.appDir); got != "" {
			t.Errorf("%s: appImageOf = %q, want \"\"", name, got)
		}
	}
	got = strings.Join(removeHint("linux", "/usr/lib/gobbonet/gobbonet",
		appImageOf("/usr/lib/gobbonet/gobbonet", "/opt/Term.AppImage", "/tmp/.mount_TermXyZ")), "\n")
	if !strings.Contains(got, "sudo apt remove gobbonet") {
		t.Errorf("a .deb under an AppImage terminal:\n%s", got)
	}
}

// uninstallEnv points HOME and the XDG dirs into a temp tree and returns a
// helper that writes a file (creating its folder).
func uninstallEnv(t *testing.T) (home string, write func(path, body string)) {
	t.Helper()
	home = t.TempDir()
	t.Setenv("HOME", home)
	t.Setenv("XDG_CONFIG_HOME", filepath.Join(home, "config"))
	t.Setenv("XDG_DATA_HOME", filepath.Join(home, "data"))
	t.Setenv("GOBBONET_CONFIG", "")
	write = func(path, body string) {
		t.Helper()
		if err := os.MkdirAll(filepath.Dir(path), 0o700); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(body), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	return home, write
}

func exists(path string) bool { _, err := os.Stat(path); return err == nil }

// Issue #63: --config pointing into a shared folder used to RemoveAll that
// folder. Only GobboNet's files may go.
func TestUninstallLeavesASharedConfigFolderAlone(t *testing.T) {
	home, write := uninstallEnv(t)
	shared := filepath.Join(home, "Dropbox", "settings")
	cfg := filepath.Join(shared, "config.toml")
	write(cfg, "listen_port = 9066\n")
	write(filepath.Join(shared, "perf.toml"), "# Runtime tuning overrides, written by the settings panel.\n#\nctx_size = 8192\n")
	write(filepath.Join(shared, ".config.toml.123456.tmp"), "half-written")
	// The copy CONFIG's config.toml editor keeps; it holds the password hash.
	write(filepath.Join(shared, "config.toml.bak"), "listen_port = 9066\naccess_secret = \"x\"\n")
	write(filepath.Join(shared, "tax-return-2025.pdf"), "the user's")
	write(filepath.Join(shared, "other-app.toml"), "the user's")

	if err := cmdUninstall([]string{"--config", cfg, "--yes", "--keep-models"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}
	for _, gone := range []string{"config.toml", "config.toml.bak", "perf.toml", ".config.toml.123456.tmp"} {
		if exists(filepath.Join(shared, gone)) {
			t.Errorf("GobboNet's %s was left behind", gone)
		}
	}
	for _, kept := range []string{"tax-return-2025.pdf", "other-app.toml"} {
		if !exists(filepath.Join(shared, kept)) {
			t.Errorf("deleted the user's %s from a folder GobboNet does not own", kept)
		}
	}
}

// perf.toml is a generic name. One GobboNet did not write survives.
func TestUninstallKeepsAForeignPerfToml(t *testing.T) {
	home, write := uninstallEnv(t)
	shared := filepath.Join(home, "projects")
	cfg := filepath.Join(shared, "config.toml")
	write(cfg, "listen_port = 9066\n")
	write(filepath.Join(shared, "perf.toml"), "[benchmark]\nruns = 3\n")
	if err := cmdUninstall([]string{"--config", cfg, "--yes", "--keep-models"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}
	if exists(cfg) {
		t.Error("config.toml left behind")
	}
	if !exists(filepath.Join(shared, "perf.toml")) {
		t.Error("deleted a perf.toml GobboNet did not write")
	}
}

// The last place config discovery looks is ./config.toml beside launch.bat:
// the install folder, where a relative model_dir puts the models. RemoveAll
// there used to take the program and the models before the models question
// was asked; --keep-models could not save them.
func TestUninstallInInstallFolderKeepsModelsAndProgram(t *testing.T) {
	home, write := uninstallEnv(t)
	install := filepath.Join(home, "AppData", "Local", "GobboNet")
	cfg := filepath.Join(install, "config.toml")
	write(cfg, "model_dir = \"./models\"\n")
	write(filepath.Join(install, "models", "Qwen3.5-9B.gguf"), "weights")
	write(filepath.Join(install, "launch.bat"), "@echo off")
	write(filepath.Join(install, "gobbonet.exe"), "MZ")

	if err := cmdUninstall([]string{"--config", cfg, "--yes", "--keep-models"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}
	if exists(cfg) {
		t.Error("config.toml left behind")
	}
	for _, kept := range []string{"models/Qwen3.5-9B.gguf", "launch.bat", "gobbonet.exe"} {
		if !exists(filepath.Join(install, kept)) {
			t.Errorf("--keep-models uninstall deleted %s from the install folder", kept)
		}
	}
}

// A pointed-at folder that only held GobboNet's files is tidied away.
func TestUninstallRemovesAPointedAtFolderLeftEmpty(t *testing.T) {
	home, write := uninstallEnv(t)
	dir := filepath.Join(home, "gn-config")
	cfg := filepath.Join(dir, "my-gobbonet.toml")
	write(cfg, "listen_port = 9066\n")
	if err := cmdUninstall([]string{"--config", cfg, "--yes", "--keep-models"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}
	if exists(dir) {
		t.Error("an emptied config folder was left behind")
	}
}

// 1.7.9: with no --config the command never read the user's config. The Linux
// setup wizard always asks where data goes and writes data_dir; the command
// looked in the default folder instead, removed the config, left every
// conversation in the chosen folder, and said they were gone. Found by
// installing the .deb and uninstalling as a user (CHANGELOG-1.7.9-linux-installer.md).
func TestUninstallFindsTheConfigAndItsDataDir(t *testing.T) {
	home, write := uninstallEnv(t)
	chosen := filepath.Join(home, "Gobbo Data") // a space, as the test user had
	configDir := filepath.Join(home, "config", "gobbonet")
	write(filepath.Join(configDir, "config.toml"),
		"listen_port = 9066\ndata_dir = \""+filepath.ToSlash(chosen)+"\"\n")
	for _, name := range []string{"state.json", ".state.lock", "setup-complete.json", "llama-server.log", "state-phone.json"} {
		write(filepath.Join(chosen, name), "x")
	}
	write(filepath.Join(chosen, "models", "model.gguf"), "x")
	defaultData := filepath.Join(home, "data", "gobbonet")
	write(filepath.Join(defaultData, "launch.log"), "x")              // the Linux launcher's log stays in the default folder
	write(filepath.Join(defaultData, "engine-choice"), "build=cpu\n") // and its engine note (1.8.0)
	write(filepath.Join(chosen, "update", "GobboNet-1_8_1-update.zip.part"), "x")

	if err := cmdUninstall([]string{"--yes", "--keep-models"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}
	for _, name := range []string{"state.json", ".state.lock", "setup-complete.json", "llama-server.log", "state-phone.json"} {
		if exists(filepath.Join(chosen, name)) {
			t.Errorf("left behind in the chosen data folder: %s", name)
		}
	}
	if !exists(filepath.Join(chosen, "models", "model.gguf")) {
		t.Error("--keep-models removed the model")
	}
	if exists(configDir) {
		t.Error("config folder left behind")
	}
	if exists(defaultData) {
		t.Error("the launcher's log folder was left behind")
	}
	if exists(filepath.Join(chosen, "update")) {
		t.Error("the update button's download folder was left behind")
	}
}

// 1.8.0: an uninstall after the update button has been used, with nothing of
// the user's own in the data folder, leaves no data folder. The button's
// download folder stays once it is made, and with the Linux launcher's log
// and engine-choice note in the default folder, that folder survived.
func TestUninstallRemovesTheDataFolderAfterAnUpdate(t *testing.T) {
	home, write := uninstallEnv(t)
	write(filepath.Join(home, "config", "gobbonet", "config.toml"), "listen_port = 9066\n")
	data := filepath.Join(home, "data", "gobbonet")
	write(filepath.Join(data, "state.json"), "x")
	write(filepath.Join(data, "launch.log"), "x")
	write(filepath.Join(data, "engine-choice"), "build=vulkan\n")
	if err := os.MkdirAll(filepath.Join(data, "update"), 0o700); err != nil {
		t.Fatal(err)
	}
	if err := cmdUninstall([]string{"--yes", "--keep-models"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}
	if exists(data) {
		entries, _ := os.ReadDir(data)
		var left []string
		for _, e := range entries {
			left = append(left, e.Name())
		}
		t.Errorf("the data folder was left behind, holding %v", left)
	}
}

func TestUninstallRemovesTheChosenFolderWhenItEmpties(t *testing.T) {
	home, write := uninstallEnv(t)
	chosen := filepath.Join(home, "Gobbo Data")
	write(filepath.Join(home, "config", "gobbonet", "config.toml"),
		"data_dir = \""+filepath.ToSlash(chosen)+"\"\n")
	write(filepath.Join(chosen, "state.json"), "x")
	write(filepath.Join(chosen, "models", "model.gguf"), "x")
	if err := cmdUninstall([]string{"--yes", "--remove-models"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}
	if exists(chosen) {
		t.Error("the chosen data folder, emptied, was left behind")
	}
}

// A config that is there but cannot be read could name a data_dir the command
// cannot see. It stops and says so, and removes nothing, rather than clearing
// the default folders and reporting the conversations gone.
func TestUninstallStopsOnAnUnreadableConfig(t *testing.T) {
	home, write := uninstallEnv(t)
	configDir := filepath.Join(home, "config", "gobbonet")
	write(filepath.Join(configDir, "config.toml"), "data_dir = [this is not toml\n")
	write(filepath.Join(home, "data", "gobbonet", "state.json"), "x")
	err := cmdUninstall([]string{"--yes", "--keep-models"})
	if err == nil || !strings.Contains(err.Error(), "conversations are in is unknown") {
		t.Fatalf("want a refusal naming the problem, got %v", err)
	}
	if !exists(filepath.Join(configDir, "config.toml")) || !exists(filepath.Join(home, "data", "gobbonet", "state.json")) {
		t.Error("removed files after refusing")
	}
}

// 1.8.0 (#68): the Linux setup can point model_dir at a collection the user
// already had. "Delete the downloaded models" used to RemoveAll model_dir, which
// for such a folder -- or a home folder -- takes everything in it. Now a chosen
// folder only ever loses the .gguf files directly in it.
func chosenModelsFixture(t *testing.T, modelDir func(home string) string) (home, models string) {
	t.Helper()
	home, write := uninstallEnv(t)
	models = modelDir(home)
	data := filepath.Join(home, "gobbonet-data")
	write(filepath.Join(home, "config", "gobbonet", "config.toml"),
		"data_dir = "+strconvQuote(data)+"\nmodel_dir = "+strconvQuote(models)+"\n")
	write(filepath.Join(data, "state.json"), `{"threads":[]}`)
	for _, f := range []string{"a.gguf", "B.GGUF", "c.gguf.part", "notes.txt", "other-app.bin", filepath.Join("sub", "d.gguf")} {
		write(filepath.Join(models, f), "x")
	}
	write(filepath.Join(home, "elsewhere", "target.gguf"), "x")
	if err := os.Symlink(filepath.Join(home, "elsewhere", "target.gguf"), filepath.Join(models, "linked.gguf")); err != nil {
		t.Logf("no symlink here (%v); the link case is skipped", err)
	}
	return home, models
}

func strconvQuote(s string) string {
	return `"` + strings.ReplaceAll(strings.ReplaceAll(s, `\`, `\\`), `"`, `\"`) + `"`
}

func TestUninstallTakesOnlyGGUFFilesFromAChosenModelsFolder(t *testing.T) {
	home, models := chosenModelsFixture(t, func(h string) string { return filepath.Join(h, "My Models") })
	if err := cmdUninstall([]string{"--yes", "--remove-models"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}
	for _, gone := range []string{"a.gguf", "B.GGUF", "c.gguf.part", "linked.gguf"} {
		if p := filepath.Join(models, gone); exists(p) {
			t.Errorf("%s was left in the chosen folder", gone)
		}
	}
	for _, kept := range []string{"notes.txt", "other-app.bin", filepath.Join("sub", "d.gguf")} {
		if !exists(filepath.Join(models, kept)) {
			t.Errorf("deleted %s: only .gguf files directly in a chosen folder may go", kept)
		}
	}
	if !exists(filepath.Join(home, "elsewhere", "target.gguf")) {
		t.Error("deleted the file a link pointed at, outside the models folder")
	}
}

func TestUninstallKeepsAChosenModelsFolderUnlessAsked(t *testing.T) {
	_, models := chosenModelsFixture(t, func(h string) string { return filepath.Join(h, "My Models") })
	if err := cmdUninstall([]string{"--yes"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}
	for _, kept := range []string{"a.gguf", "B.GGUF", "notes.txt", filepath.Join("sub", "d.gguf")} {
		if !exists(filepath.Join(models, kept)) {
			t.Errorf("--yes without --remove-models deleted %s", kept)
		}
	}
}

// The worst case the new setup makes possible: a home folder full of GGUFs
// chosen as the models folder. Only those GGUFs can go.
func TestUninstallNeverEmptiesAHomeFolderChosenForModels(t *testing.T) {
	home, models := chosenModelsFixture(t, func(h string) string { return h })
	if err := cmdUninstall([]string{"--yes", "--remove-models"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}
	if !exists(filepath.Join(models, "notes.txt")) || !exists(filepath.Join(home, "elsewhere", "target.gguf")) || !exists(filepath.Join(home, "sub", "d.gguf")) {
		t.Error("uninstall deleted files from the home folder that were not top-level .gguf models")
	}
	if exists(filepath.Join(home, "a.gguf")) {
		t.Error("the top-level .gguf the user asked to remove is still there")
	}
}

// Its own models folder still goes whole when asked, as before.
func TestUninstallStillRemovesItsOwnModelsFolder(t *testing.T) {
	home, write := uninstallEnv(t)
	data := filepath.Join(home, "data", "gobbonet")
	write(filepath.Join(data, "models", "a.gguf"), "x")
	write(filepath.Join(data, "models", "a.jinja"), "x")
	if err := cmdUninstall([]string{"--yes", "--remove-models"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}
	if exists(filepath.Join(data, "models")) {
		t.Error("GobboNet's own models folder was not removed with --remove-models")
	}
}

func TestOwnModelsFolder(t *testing.T) {
	for _, c := range []struct {
		dir, data, cfg, exe string
		want                bool
	}{
		{"/d/gobbonet/models", "/d/gobbonet", "/c/gobbonet", "/usr/lib/gobbonet", true},
		{"/c/gobbonet/models", "/d/gobbonet", "/c/gobbonet", "", true},
		{"/opt/GobboNet/models", "/d/gobbonet", "/c/gobbonet", "/opt/GobboNet", true},
		{"/home/me/My Models", "/d/gobbonet", "/c/gobbonet", "/usr/lib/gobbonet", false},
		{"/d/gobbonet", "/d/gobbonet", "/c/gobbonet", "", false},
		{"/home/me", "/d/gobbonet", "/c/gobbonet", "", false},
		{"/d/gobbonet/models/sub", "/d/gobbonet", "", "", false},
	} {
		if got := ownModelsFolder(c.dir, c.data, c.cfg, c.exe); got != c.want {
			t.Errorf("ownModelsFolder(%q) = %v, want %v", c.dir, got, c.want)
		}
	}
}

// The Linux setup downloads GobboNet's embedding model into
// <data_dir>/embeddings when asked (since 1.7). Up to 1.8.0 uninstall left it,
// 146 MB, and the data folder with it. It goes with the data whatever is said
// about models: it is part of GobboNet, not one of the user's models.
func TestUninstallRemovesGobboNetsEmbeddingModel(t *testing.T) {
	home, write := uninstallEnv(t)
	write(filepath.Join(home, "config", "gobbonet", "config.toml"), "listen_port = 9066\n")
	data := filepath.Join(home, "data", "gobbonet")
	write(filepath.Join(data, "state.json"), "x")
	write(filepath.Join(data, "embeddings", config.EmbedModelFile), "gguf")
	write(filepath.Join(data, "embeddings", "nomic-embed-text-v1.5.Q8_0.part"), "half") // gobbonet-setup.py's name for it
	if err := cmdUninstall([]string{"--yes", "--keep-models"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}
	if exists(filepath.Join(data, "embeddings")) {
		t.Error("GobboNet's embedding model was left behind")
	}
	if exists(data) {
		t.Error("the data folder was left behind")
	}
}

// Only GobboNet's own file goes: a data_dir the user chose may already hold a
// folder called embeddings with files of their own in it.
func TestUninstallKeepsTheUsersOwnFilesInEmbeddings(t *testing.T) {
	home, write := uninstallEnv(t)
	write(filepath.Join(home, "config", "gobbonet", "config.toml"), "listen_port = 9066\n")
	data := filepath.Join(home, "data", "gobbonet")
	write(filepath.Join(data, "embeddings", config.EmbedModelFile), "gguf")
	write(filepath.Join(data, "embeddings", "my-own-vectors.bin"), "theirs")
	if err := cmdUninstall([]string{"--yes", "--remove-models"}); err != nil {
		t.Fatalf("uninstall: %v", err)
	}
	if exists(filepath.Join(data, "embeddings", config.EmbedModelFile)) {
		t.Error("GobboNet's embedding model was left behind")
	}
	if !exists(filepath.Join(data, "embeddings", "my-own-vectors.bin")) {
		t.Error("removed a file of the user's from the embeddings folder")
	}
}

// 1.8.4 and 1.8.5 added folders to the data folder that this command did not
// know: ComfyUI with the pictures it drew from chats, Kokoro, and (older) mods
// and the lists it fetched. "No leftovers" has to be true: with the models
// deleted nothing of GobboNet's stays, and with them kept only models do.
var since184 = []string{
	"state.json", ".gobbonet-control.json", "model-catalog-cache.json", "mod-list-cache.json",
	"mods/mods-state.json", "mods/game-boy/mod.json", "mods/game-boy/gameboy-theme.css",
	"kokoro/install.json", "kokoro/env/python", "kokoro/models/kokoro.onnx",
	"comfyui/install.json", "comfyui/app/main.py", "comfyui/workflow.json", "comfyui/base/output/GobboNet_00001_.png",
	"comfyui/base/models/checkpoints/starter.safetensors",
}

func dataWithEverything(t *testing.T) (data string) {
	home, write := uninstallEnv(t)
	write(filepath.Join(home, "config", "gobbonet", "config.toml"), "listen_port = 9066\n")
	data = filepath.Join(home, "data", "gobbonet")
	for _, n := range append([]string{"models/chat.gguf"}, since184...) {
		write(filepath.Join(data, filepath.FromSlash(n)), "x")
	}
	return data
}

func filesIn(t *testing.T, dir string) (out []string) {
	t.Helper()
	_ = filepath.WalkDir(dir, func(p string, d os.DirEntry, err error) error {
		if err == nil && !d.IsDir() {
			rel, _ := filepath.Rel(dir, p)
			out = append(out, filepath.ToSlash(rel))
		}
		return nil
	})
	return out
}

func TestUninstallLeavesNothingWhenModelsGo(t *testing.T) {
	data := dataWithEverything(t)
	if err := cmdUninstall([]string{"--yes", "--remove-models"}); err != nil {
		t.Fatal(err)
	}
	if exists(data) {
		t.Errorf("left behind: %v", filesIn(t, data))
	}
}

func TestUninstallKeepsOnlyModels(t *testing.T) {
	for _, args := range [][]string{{"--yes"}, {"--yes", "--keep-models"}} {
		data := dataWithEverything(t)
		if err := cmdUninstall(args); err != nil {
			t.Fatal(err)
		}
		got := strings.Join(filesIn(t, data), " ")
		if want := "comfyui/base/models/checkpoints/starter.safetensors models/chat.gguf"; got != want {
			t.Errorf("%v: left %q, want %q", args, got, want)
		}
	}
}

// What installer-win/gobbonet.nsi runs: it asks with --list-picture-models,
// which must change nothing, and deletes its own models folder itself.
func TestUninstallForTheWindowsUninstaller(t *testing.T) {
	data := dataWithEverything(t)
	before := len(filesIn(t, data))
	if err := cmdUninstall([]string{"--list-picture-models"}); err != nil || len(filesIn(t, data)) != before {
		t.Fatalf("--list-picture-models changed something (%v)", err)
	}
	if err := cmdUninstall([]string{"--yes", "--keep-models", "--remove-picture-models"}); err != nil {
		t.Fatal(err)
	}
	if got := strings.Join(filesIn(t, data), " "); got != "models/chat.gguf" {
		t.Errorf("left %q", got)
	}
}

// A data_dir the user chose may hold a ComfyUI, a mods folder or a Kokoro of
// their own. GobboNet's files go, and none of theirs.
func TestUninstallKnowsAChosenDataFolderIsNotAllItsOwn(t *testing.T) {
	home, write := uninstallEnv(t)
	data := filepath.Join(home, "AI")
	write(filepath.Join(home, "config", "gobbonet", "config.toml"), "data_dir = "+strconvQuote(data)+"\n")
	theirs := []string{"comfyui/main.py", "comfyui/models/checkpoints/mine.safetensors", "comfyui/output/mine.png",
		"mods/Skyrim/readme.txt", "kokoro/README.md", "kokoro/models/mine.onnx"}
	for _, n := range append([]string{"state.json", "mods/light-mode/mod.json"}, theirs...) {
		write(filepath.Join(data, filepath.FromSlash(n)), "x")
	}
	if err := cmdUninstall([]string{"--yes", "--remove-models"}); err != nil {
		t.Fatal(err)
	}
	if got := filesIn(t, data); len(got) != len(theirs) {
		t.Errorf("left %v, want exactly %v", got, theirs)
	}
}
