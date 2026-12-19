//go:build windows

package comfy

import (
	"os/exec"
	"syscall"
)

// hideWindow keeps uv and ComfyUI's Python from opening a console window of
// their own when GobboNet runs without one.
func hideWindow(cmd *exec.Cmd) {
	if cmd.SysProcAttr == nil {
		cmd.SysProcAttr = &syscall.SysProcAttr{}
	}
	cmd.SysProcAttr.HideWindow = true
	cmd.SysProcAttr.CreationFlags |= 0x08000000 // CREATE_NO_WINDOW
}
