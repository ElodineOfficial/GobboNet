package setup

import _ "embed"

// A Mac's first-run page: wizard.html's steps and calls, in terms of a Mac's
// one memory, and going on to the chat by itself.
//
//go:embed wizard_mac.html
var wizardHTML []byte
