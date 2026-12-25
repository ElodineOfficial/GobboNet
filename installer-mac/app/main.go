// GobboNet.app's own program: a Dock icon and a menu for the server.
//
// GobboNet is a server with a browser for a window. This starts it, opens the
// chat, opens it again when the Dock icon is clicked, and stops everything it
// runs when the application quits. Like the Installer it is two halves
// (package link): if Cocoa fails, GobboNet still runs.
package main

import (
	"os"

	"github.com/ElodineOfficial/GobboNet/installer-mac/link"
)

func main() {
	if len(os.Args) > 1 && os.Args[1] == link.WorkerArg {
		runWorker(os.Args[2:])
		return
	}
	face(os.Args[1:])
}
