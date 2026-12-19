//go:build !windows

package comfy

import "os/exec"

func hideWindow(*exec.Cmd) {}
