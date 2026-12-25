#!/usr/bin/env python3
"""Ctrl+C in the terminal GobboNet runs in, and closing it, stop it cleanly.

gobbonet-launch pipes GobboNet's output through tee in a terminal. Both ways of
stopping ended tee too, and the next line written then went to a broken pipe,
which ends the writer: GobboNet went before it had stopped the chat model, and
the model kept the graphics card (1.8.5, found testing the .deb).

A stand-in for the program writes a line when it is told to stop, as GobboNet
does, and only then notes that it stopped cleanly. Its line reaching launch.log
is what shows that tee was still there. cmd/gobbonet/signals_unix_test.go holds
the program to stopping cleanly when it is not.
"""
import os
import pathlib
import pty
import select
import shutil
import signal
import socket
import sys
import tempfile
import time

ROOT = pathlib.Path(__file__).resolve().parents[1]
STANDIN = r'''#!/usr/bin/env bash
case "${1:-}" in
  config) case "${3:-}" in listen_port) echo "$TEST_PORT";; open_browser) echo false;; esac; exit 0 ;;
  setup) exit 0 ;;
  serve) ;;
  *) exit 0 ;;
esac
stop() { trap '' HUP INT TERM; sleep 1; echo " [..] shutting down"; echo "a second line"; echo ok > "$TEST_DONE"; exit 0; }
trap stop HUP INT TERM
echo "STANDIN READY"
while :; do sleep 0.2; done
'''


def free_port():
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        return s.getsockname()[1]


def read_until(fd, seconds, needle=None):
    seen, end = b'', time.time() + seconds
    while time.time() < end:
        if select.select([fd], [], [], 0.2)[0]:
            try:
                seen += os.read(fd, 4096)
            except OSError:
                break
            if needle and needle in seen:
                break
    return seen


def run(launcher, how):
    with tempfile.TemporaryDirectory() as t:
        t = pathlib.Path(t)
        prefix = t / 'prefix'
        (prefix / 'llama-cpp').mkdir(parents=True)
        shutil.copy(launcher, prefix / 'gobbonet-launch')
        for name, text in (('gobbonet', STANDIN), ('llama-cpp/llama-server', '#!/bin/sh\nexit 0\n')):
            (prefix / name).write_text(text)
            (prefix / name).chmod(0o755)
        config = t / 'config' / 'gobbonet'
        config.mkdir(parents=True)
        (config / 'config.toml').write_text('listen_port = 1\n')
        done = t / 'done'
        env = dict(os.environ, HOME=str(t), XDG_CONFIG_HOME=str(t / 'config'), XDG_DATA_HOME=str(t / 'data'),
                   TEST_PORT=str(free_port()), TEST_DONE=str(done), DISPLAY='')
        pid, fd = pty.fork()
        if pid == 0:
            os.execvpe('bash', ['bash', str(prefix / 'gobbonet-launch'), '--no-browser'], env)
        try:
            seen = read_until(fd, 20, b'STANDIN READY')
            assert b'STANDIN READY' in seen, 'the stand-in never started: %r' % seen[-400:]
            time.sleep(0.5)
            if how == 'Ctrl+C':
                os.write(fd, b'\x03')
                read_until(fd, 6)
            else:
                os.close(fd)
                fd = -1
            end = time.time() + 8
            while time.time() < end and not done.exists():
                time.sleep(0.2)
            time.sleep(0.5)
            log = (t / 'data' / 'gobbonet' / 'launch.log').read_text()
            return done.exists(), 'shutting down' in log
        finally:
            if fd >= 0:
                os.close(fd)
            try:
                os.killpg(pid, signal.SIGKILL)
            except (ProcessLookupError, PermissionError):
                pass
            os.waitpid(pid, 0)


def main():
    failed = 0
    for launcher in ('installer-linux/gobbonet-launch', 'linux-amd64/gobbonet-launch'):
        for how in ('Ctrl+C', 'closing the terminal'):
            clean, logged = run(ROOT / launcher, how)
            for what, ok in (('stops cleanly', clean), ('and launch.log says so', logged)):
                print('  %s  %s, %s: %s' % ('PASS' if ok else 'FAIL', launcher, how, what))
                failed += not ok
    print('\n%s' % ('%d FAILED' % failed if failed else 'all passed'))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
