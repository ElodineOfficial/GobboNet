#!/usr/bin/env python3
"""1.8.3: a file a release took out of the source can no longer break anything.

GobboNet is updated by extracting a ZIP over the folder or checkout it was in,
and an extraction adds and replaces files but deletes none. 1.8.2 removed five
files; an old copy of them stayed in GitHub's tree and stopped GobboNet
building there. scripts/removed-files.txt lists every file a release took out:

- stub: the path stays, emptied -- Go code, anything the build or a program
  reads, a script someone may still run. The ZIP's empty copy replaces an old
  one, so an old one can never be left to break the build.
- gone: anything else. A leftover is clutter: the tests pass over it, make-zip
  keeps it out of every ZIP, and scripts/remove-stale-files.sh deletes it.

Checked here: the list itself; every stub is empty and harmless; make-zip.sh
handles both kinds; and the cleanup script, run in a scratch folder (plain,
then a git checkout, Windows line endings, a bad line, another directory).
"""
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
LIST = ROOT / 'scripts' / 'removed-files.txt'
CLEAN = ROOT / 'scripts' / 'remove-stale-files.sh'
SAFE = re.compile(r'^[A-Za-z0-9._+-]+(/[A-Za-z0-9._+-]+)*$')
failures = 0


def check(name, ok, detail=''):
    global failures
    print(('  PASS    ' if ok else '  FAIL    ') + name)
    if not ok:
        failures += 1
        if detail:
            print('        ' + str(detail)[:600])


def entries():
    out, bad = [], []
    for n, line in enumerate(LIST.read_text().splitlines(), 1):
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        f = line.split()
        if (len(f) != 3 or f[0] not in ('stub', 'gone') or not re.fullmatch(r'\d+\.\d+\.\d+', f[1])
                or not SAFE.match(f[2]) or '..' in f[2].split('/') or '.' in f[2].split('/')):
            bad.append(f'{n}: {line}')
            continue
        out.append((f[0], f[1], f[2]))
    return out, bad


print('scripts/removed-files.txt')
ENTRIES, BAD = entries()
check('every line is "stub|gone  X.Y.Z  path", the path relative and inside the tree', not BAD, BAD)
paths = [p for _, _, p in ENTRIES]
check('no path is listed twice', len(paths) == len(set(paths)),
      sorted({p for p in paths if paths.count(p) > 1}))
STUBS = [p for k, _, p in ENTRIES if k == 'stub']
GONE = [p for k, _, p in ENTRIES if k == 'gone']
check("1.8.2's five removals are stubs", set(STUBS) >= {
    'internal/update/manifest.go', 'internal/update/stamp.go', 'internal/update/stamp_test.go',
    'internal/update/trusted-keys.txt', 'scripts/make-update-manifest.sh'}, STUBS)
check('the files the 1.8.2 commit on GitHub brought back are listed as gone',
      {'docs/ROADMAP-1.7.7.md', 'payload.manifest', 'docs/changelog/CHANGELOG-1.8.0-openssl3.md',
       'tests/console/1.8.0-setup-port.js'} <= set(GONE))

print('the stubs: empty, harmless, in the source')


def go_package(dirpath, test):
    """The package the directory's other Go files declare."""
    names = set()
    for f in dirpath.glob('*.go'):
        if f.name.endswith('_test.go') or str(f.relative_to(ROOT)).replace(os.sep, '/') in STUBS:
            continue
        m = re.search(r'^package (\w+)', f.read_text(), re.M)
        if m:
            names.add(m.group(1))
    if len(names) != 1:
        return None
    base = names.pop()
    return {base, base + '_test'} if test else {base}


for rel in STUBS:
    p = ROOT / rel
    if not p.is_file():
        check(f'{rel} is in the tree', False, 'missing: the ZIP must carry it, to replace an old copy')
        continue
    text = p.read_text()
    check(f'{rel} says why it is empty', 'Empty on purpose' in text and 'removed-files.txt' in text)
    if rel.endswith('.go'):
        code = [l for l in text.splitlines() if l.strip() and not l.strip().startswith('//')]
        want = go_package(p.parent, rel.endswith('_test.go'))
        check(f'{rel} is a package clause and comments, nothing else',
              len(code) == 1 and want is not None and code[0].split() in (['package', w] for w in want), code)
        check(f'{rel} is not a package doc comment (a blank line before the clause)',
              re.search(r'\n\npackage \w+\n?$', text) is not None)
    elif rel.endswith('.sh'):
        r = subprocess.run(['bash', str(p)], capture_output=True, text=True, cwd=tempfile.gettempdir())
        check(f'{rel} does nothing but say it was removed', r.returncode != 0 and 'removed' in r.stderr and not r.stdout,
              (r.returncode, r.stdout, r.stderr))
        code = [l for l in text.splitlines()[1:] if l.strip() and not l.strip().startswith('#')]
        check(f'{rel} runs nothing but echo and exit', all(l.startswith(('echo ', 'exit ')) for l in code), code)
    else:
        lines = [l for l in text.splitlines() if l.strip() and not l.startswith('#')]
        check(f'{rel} holds comments only', not lines, lines)
embeds = []
for go in ROOT.rglob('*.go'):
    rel = str(go.relative_to(ROOT)).replace(os.sep, '/')
    if rel.startswith(('internal/webui/assets/', 'dist/')):
        continue
    for line in go.read_text(errors='replace').splitlines():
        if line.startswith('//go:embed') and any(pathlib.PurePosixPath(s).name in line.split()[1:] for s in STUBS):
            embeds.append(f'{rel}: {line}')
check('nothing embeds a stub', not embeds, embeds)

print('the gone files')
present = [rel for rel in GONE if (ROOT / rel).exists() or (ROOT / rel).is_symlink()]
manifest = (ROOT / 'scripts' / 'payload.manifest').read_text().split()
check('none is part of an installer payload (scripts/payload.manifest)', not set(GONE) & set(manifest),
      sorted(set(GONE) & set(manifest)))
if present:
    print('  NOTE    leftovers from older releases in this folder (kept out of every ZIP; '
          'bash scripts/remove-stale-files.sh deletes them):')
    for rel in present:
        print('            ' + rel)

print('make-zip.sh')
mz = (ROOT / 'scripts' / 'make-zip.sh').read_text()
check('reads scripts/removed-files.txt', 'REMOVED=scripts/removed-files.txt' in mz and 'done < "$REMOVED"' in mz)
check('leaves a gone leftover out of the ZIP, and says so', 'gone)' in mz and 'left out of the ZIP' in mz
      and 'rm -f -- "$TOP/$path"' in mz)
check('refuses to build a ZIP without a stub', 'stub)' in mz and 'the ZIP must carry its emptied stand-in' in mz)
check('checks a path before removing anything with it', mz.count('[[ "/$path/" == */../* ]]') == 1)
check('does this before the archive is checked and zipped',
      mz.index('REMOVED=scripts/removed-files.txt') < mz.index('missing=()'))

print('scripts/remove-stale-files.sh, in a scratch folder')


def scratch(git=False):
    d = pathlib.Path(tempfile.mkdtemp(prefix='gobbonet-stale-'))
    (d / 'scripts').mkdir()
    shutil.copy(CLEAN, d / 'scripts' / CLEAN.name)
    shutil.copy(LIST, d / 'scripts' / LIST.name)
    for rel in STUBS:
        (d / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(ROOT / rel, d / rel)
    for rel in ('docs/patches/0001-item-1-in-house-LaTeX-rendering-scoped-to-fenced-blo.patch',
                'docs/ROADMAP-1.7.7.md', 'fileserver.ps1', 'installer/art/gobbonet.ico', 'installer/gobbonet.nsi'):
        (d / rel).parent.mkdir(parents=True, exist_ok=True)
        (d / rel).write_text('old\n')
    (d / 'docs' / 'keep.md').write_text('not listed\n')
    (d / 'installer' / 'mine.txt').write_text('not listed\n')
    if git:
        env = dict(os.environ, GIT_AUTHOR_NAME='t', GIT_AUTHOR_EMAIL='t@t', GIT_COMMITTER_NAME='t',
                   GIT_COMMITTER_EMAIL='t@t')
        for cmd in (['git', 'init', '-q'], ['git', 'add', '-A'], ['git', 'commit', '-qm', 'old']):
            subprocess.run(cmd, cwd=d, check=True, env=env, capture_output=True)
    return d


def run(d, *args, cwd=None):
    return subprocess.run(['bash', str(d / 'scripts' / CLEAN.name), *args], capture_output=True, text=True,
                          cwd=cwd or d)


d = scratch()
r = run(d, '--dry-run')
check('--dry-run lists the leftovers and removes nothing',
      r.returncode == 0 and r.stdout.count('would remove') == 5 and (d / 'fileserver.ps1').exists(), r.stdout + r.stderr)
r = run(d, cwd='/')
check('run from another directory, it removes exactly the listed leftovers',
      r.returncode == 0 and not (d / 'fileserver.ps1').exists() and not (d / 'docs' / 'ROADMAP-1.7.7.md').exists()
      and not (d / 'installer' / 'gobbonet.nsi').exists() and r.stdout.count('removed') >= 5, r.stdout + r.stderr)
check('and leaves every stub and every unlisted file', all((d / s).is_file() for s in STUBS)
      and (d / 'docs' / 'keep.md').is_file() and (d / 'installer' / 'mine.txt').is_file())
check('a folder it empties goes, one with something else in it stays',
      not (d / 'docs' / 'patches').exists() and not (d / 'installer' / 'art').exists() and (d / 'installer').is_dir())
r = run(d)
check('a second run finds nothing', r.returncode == 0 and 'No leftovers' in r.stdout, r.stdout)
shutil.rmtree(d)

d = scratch(git=True)
r = run(d)
st = subprocess.run(['git', 'status', '--porcelain'], cwd=d, capture_output=True, text=True).stdout.splitlines()
staged = sorted(l[3:] for l in st if l.startswith('D  '))
check('in a git checkout, a tracked leftover is removed with git rm, ready to commit',
      r.returncode == 0 and len(staged) == 5 and 'fileserver.ps1' in staged and 'git rm' in r.stdout, (st, r.stdout))
shutil.rmtree(d)

d = scratch()
lst = d / 'scripts' / LIST.name
lst.write_bytes(lst.read_bytes().replace(b'\n', b'\r\n'))
r = run(d)
check('a list with Windows line endings works the same', r.returncode == 0 and not (d / 'fileserver.ps1').exists(),
      r.stdout + r.stderr)
shutil.rmtree(d)

d = scratch()
outside = d.parent / (d.name + '-outside.txt')
outside.write_text('must survive\n')
with open(d / 'scripts' / LIST.name, 'a') as f:
    f.write('gone    1.0.0   ../' + outside.name + '\n')
r = run(d)
check('a line that points outside the folder stops it, and nothing outside is touched',
      r.returncode != 0 and outside.exists() and 'not' in r.stderr, (r.returncode, r.stderr))
outside.unlink()
shutil.rmtree(d)

print('\n%s' % ('all passed' if not failures else '%d FAILED' % failures))
sys.exit(1 if failures else 0)
