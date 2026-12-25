package tts

import (
	"strconv"
	"strings"
	"syscall"
)

// macOSMajor is the macOS version's first number, 0 if it cannot be read.
func macOSMajor() int {
	v, err := syscall.Sysctl("kern.osproductversion")
	if err != nil {
		return 0
	}
	major, _, _ := strings.Cut(v, ".")
	n, _ := strconv.Atoi(major)
	return n
}
