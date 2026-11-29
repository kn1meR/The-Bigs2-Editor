//go:build !windows

package main

import (
	"fmt"
	"os"
	"os/exec"
)

func message(title, text string) { fmt.Fprintln(os.Stderr, title+": "+text) }

func hideConsole(cmd *exec.Cmd) {}
