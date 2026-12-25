# GobboNet 1.8.5 — Mac

New in 1.8.5, and the first release for Mac, so tell us what you find.

You need **macOS 13.3 or newer**. One download works on both kinds of Mac:

- **Apple silicon (M1 and newer):** models run on the Mac's graphics, which is what you want.
- **Intel:** models run on the processor. It works, slowly. Pick one of the small models.

## Install it

1. Download `GobboNet-1.8.5-mac.dmg` from the [Releases page](https://github.com/ElodineOfficial/GobboNet/releases) and open it.
2. Double-click **Install GobboNet**. The first time, macOS says it cannot check it. Click **Done** (not Move to Trash).
3. Open **System Settings > Privacy & Security**, scroll down to the line about Install GobboNet, and click **Open Anyway**.
4. Follow the installer: where it goes, a password, the port. Leave the port alone unless you know you need another.

macOS asks because the installer isn't signed with a paid Apple certificate, not because anything is wrong with it. It asks for the installer only, and only once.

If the installer cannot write to Applications, choose **Just me**. That needs no administrator.

## The first start

GobboNet opens a page in your browser: where models run, which model, whether your phone may open the chat, and whether GobboNet starts when you log in. The model list knows how much memory your Mac has. It puts the one it recommends first and folds away the ones that are too big. Models are large downloads, so give it time. The page then turns into the chat.

## Every day

- **Open the chat:** click GobboNet in the Dock.
- **Closing the browser tab does not stop GobboNet.** Quit it from the Dock, or with Command-Q, to stop it and free the memory.
- **The GobboNet menu** at the top of the screen has Open Chat, Restart GobboNet, Open at Login, Show Log in Finder and Uninstall GobboNet.
- **Your phone:** say yes on the first-start page. Or later: CONFIG > Devices & Network, set *Answer on* to Automatic, press SAVE FOR NEXT START, then choose Restart GobboNet in the menu. The address to type on the phone is there too. If macOS asks whether GobboNet may accept incoming connections, or find devices on your local network, allow it.
- **Read aloud (Kokoro)** needs Apple silicon and macOS 14 or newer. **Pictures (ComfyUI)** need Apple silicon.

## Updating

Open the new `.dmg` and run the installer over the old GobboNet. It closes GobboNet first and keeps your chats, models, settings and password. CHECK FOR UPDATES in ABOUT tells you when there is a new version and links to it.

## Removing it

**GobboNet menu > Uninstall GobboNet…** removes the app, your chats, settings and password, and asks before it deletes any models.

To keep your chats for later, drag GobboNet to the Trash instead. The next install finds everything where you left it.

## Where things are

| | |
|---|---|
| The app | `/Applications/GobboNet.app`, or `Applications` in your home folder |
| Chats and models | `~/.local/share/gobbonet` |
| Settings | `~/.config/gobbonet/config.toml` |
| The log | GobboNet menu > Show Log in Finder |

Those two folders are hidden. In the Finder, choose Go > Go to Folder and paste the path. Models are big: if you use Time Machine, you may want to leave `~/.local/share/gobbonet/models` out of it.

The commands in the other guides work too, with the program's full path:

```sh
/Applications/GobboNet.app/Contents/Resources/gobbonet/gobbonet doctor
```

## If something goes wrong

- **"GobboNet Setup" is damaged, or macOS only offers to trash it:** download the `.dmg` again, and open the installer once before you look in Privacy & Security.
- **The installer says macOS did not let it replace GobboNet:** drag the old GobboNet to the Trash and try again. Your chats are not in it.
- **The whole Mac gets slow while a model answers:** the model is too big for its memory. Pick a smaller one in CONFIG > Model & Performance.
- **Anything else:** run `doctor` as above and put what it prints in a [GitHub issue](https://github.com/ElodineOfficial/GobboNet/issues), with your Mac's model and macOS version.

Building it yourself: `installer-mac/README.md`.
