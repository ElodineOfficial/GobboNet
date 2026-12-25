package setup

import "golang.org/x/sys/unix"

// systemRAMGB is this Mac's memory in GB. The number macOS gives is the number
// on the box, so there is nothing to round.
func systemRAMGB() int {
	n, err := unix.SysctlUint64("hw.memsize")
	if err != nil {
		return 0
	}
	return int(n >> 30)
}
