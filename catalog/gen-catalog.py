#!/usr/bin/env python3
"""
Generate catalog/models.ini from launch.bat.

launch.bat is the single source of truth for the model catalogue. It holds
that catalogue in three separate places:

  1. the menu text          (echo lines: display name, quant, approximate size)
  2. the recommendation map ($min table plus the vram -> pick ladder, in
                             hw-recommend.ps1 beside launch.bat -- upstream
                             1.6.0 moved these out of an inline PowerShell
                             one-liner, because a kilobyte of semicolon-chained
                             -Command reads to antivirus like payload staging)
  3. the download ladder    (if "!MODEL_CHOICE!"=="N" blocks: repo, file,
                             context size, kv cache type)

The installer needs all three. Hand-copying them into NSIS would fork the
catalogue the first time a quant is bumped, so we parse them out instead and
emit one INI that NSIS reads natively with ReadINIStr -- no JSON plugin, no
second copy to keep in sync.

If launch.bat's shape changes enough that a field stops parsing, this script
fails loudly rather than emitting a catalogue with holes in it. A silently
half-parsed catalogue would mean an installer that offers a model it cannot
download.

Usage:  ./gen-catalog.py ../launch.bat models.ini
        (hw-recommend.ps1 is read from launch.bat's own directory)
"""

import os
import re
import sys
from collections import OrderedDict


# The Add a Model window's buckets. internal/catalog/buckets.go holds the same
# list; tests/test-catalog-buckets.py keeps the two equal.
BUCKETS = ("coding", "roleplay", "jack-of-all-trades")


def die(msg):
    sys.stderr.write("gen-catalog: ERROR: %s\n" % msg)
    sys.exit(1)


def parse_ladder(text):
    """Extract the per-choice download blocks keyed by menu number."""
    entries = OrderedDict()
    pattern = re.compile(
        r'if\s+"!MODEL_CHOICE!"=="(\d+)"\s*\((.*?)^\)',
        re.DOTALL | re.MULTILINE,
    )
    for match in pattern.finditer(text):
        idx = int(match.group(1))
        body = match.group(2)
        fields = dict(re.findall(r'set\s+"([A-Z0-9_]+)=([^"]*)"', body))
        missing = [k for k in ("DL_REPO", "DL_FILE", "MODEL_DISPLAY") if k not in fields]
        if missing:
            die("choice %d is missing %s in its download block" % (idx, ", ".join(missing)))
        entries[idx] = fields
    if not entries:
        die("found no `if \"!MODEL_CHOICE!\"==\"N\" (` download blocks -- "
            "launch.bat's ladder shape has changed")
    return entries


def parse_sizes(text):
    """Approximate on-disk size per menu number, from the catalogue echo lines."""
    sizes = {}
    for idx, size in re.findall(r'echo\s+\[\s*(\d+)\]\s+.*?~\s*([0-9.]+)\s*GB', text):
        if int(idx) in sizes:
            die("choice %s has two menu lines; each model is listed once" % idx)
        sizes[int(idx)] = size
    return sizes


def parse_older_menu(text):
    """
    The menu numbers listed in launch.bat's OLDER MODELS section (1.8.2): the
    echo lines between the `:menu_older` and `:menu_older_done` labels, which
    print only after O is typed. Returns a set, empty when there is no such
    section.
    """
    m = re.search(r'^:menu_older\s*$(.*?)^:menu_older_done\s*$', text, re.S | re.M)
    if not m:
        return set()
    return {int(i) for i in re.findall(r'^echo\s+\[\s*(\d+)\]', m.group(1), re.M)}


def ps_table(body):
    """
    The `N = V` rows of a PowerShell @{ } table, comments left out. A row
    commented out with # is not in the table PowerShell builds, so it must
    not be in the one checked against launch.bat either.
    """
    rows = {}
    for line in body.splitlines():
        m = re.match(r'\s*(\d+)\s*=\s*(\d+)\s*$', line.split('#', 1)[0])
        if m:
            rows[int(m.group(1))] = int(m.group(2))
    return rows


def bat_choice_sets(var, text):
    """
    launch.bat's `if "!MODEL_CHOICE!"=="N" set "VAR=V"` lines, as {N: V}.
    Anchored at the start of a line so a :: comment quoting one is not read
    as the real thing.
    """
    return {int(idx): int(v) for idx, v in re.findall(
        r'^if\s+"!MODEL_CHOICE!"=="(\d+)"\s+set\s+"' + var + r'=(\d+)"', text, re.M)}


def parse_min_vram(text):
    """The $min hashtable in hw-recommend.ps1."""
    match = re.search(r'\$min\s*=\s*@\{([^}]*)\}', text)
    if not match:
        die("could not find the $min=@{...} VRAM table in hw-recommend.ps1")
    return ps_table(match.group(1))


def parse_pick_min(text):
    """
    launch.bat's own copy of the VRAM gate: `if "!MODEL_CHOICE!"=="N" set
    "PICK_MIN=V"`. It exists separately from $min because one is read by batch
    and the other by PowerShell, and hw-recommend.ps1 says in as many words
    that the two must agree.

    Cross-checking them here costs one regex and catches the failure the split
    invites: a catalogue change edited in one place, so the menu warns about a
    threshold the download does not enforce -- or the reverse. The installer
    replays $min, so a drift is a warning our wizard shows that the launcher
    disagrees with.
    """
    return bat_choice_sets('PICK_MIN', text)


def parse_moe(rec_text, launch_text):
    """
    The Mixture-of-Experts allowance (issue #65): a smaller card plus enough
    system RAM. Like the VRAM gate it lives twice -- $moeVram / $moeRam in
    hw-recommend.ps1 for the menu, MOE_MIN_VRAM / PICK_MOE_RAM in launch.bat
    for the download warning -- and the two must agree, or the menu would call
    a model a fit that the download then warns about.

    Returns (min_vram, {slot: min_ram}).
    """
    vram_ps = re.search(r'^\$moeVram\s*=\s*(\d+)', rec_text, re.M)
    table = re.search(r'\$moeRam\s*=\s*@\{([^}]*)\}', rec_text)
    vram_bat = re.search(r'^set\s+"MOE_MIN_VRAM=(\d+)"', launch_text, re.M)
    if not (vram_ps and table and vram_bat):
        die("could not find the MoE allowance: $moeVram and $moeRam in "
            "hw-recommend.ps1, MOE_MIN_VRAM in launch.bat")
    ram_ps = ps_table(table.group(1))
    ram_bat = bat_choice_sets('PICK_MOE_RAM', launch_text)
    if int(vram_ps.group(1)) != int(vram_bat.group(1)):
        die("hw-recommend.ps1 ($moeVram=%s) and launch.bat (MOE_MIN_VRAM=%s) disagree "
            "about the smallest card a MoE model fits" % (vram_ps.group(1), vram_bat.group(1)))
    if ram_ps != ram_bat:
        die("hw-recommend.ps1 ($moeRam) and launch.bat (PICK_MOE_RAM) disagree about "
            "the MoE RAM figures: %r vs %r" % (ram_ps, ram_bat))
    return int(vram_ps.group(1)), ram_ps


def parse_recommend(text):
    """
    The vram -> menu-number ladder, e.g.
      if($t -eq 'cpu_only'){ $rec=2 } elseif($v -ge 16){ $rec=5 } ... else { $rec=2 }
    Returned in evaluation order; NSIS replays it with integer compares.
    """
    rungs = [(int(v), int(r)) for v, r in
             re.findall(r'\$v\s+-ge\s+(\d+)\s*\)\s*\{\s*\$rec\s*=\s*(\d+)', text)]
    if not rungs:
        die("could not parse the VRAM recommendation ladder")

    cpu_match = re.search(r"\$t\s+-eq\s+'cpu_only'\s*\)\s*\{\s*\$rec\s*=\s*(\d+)", text)
    if not cpu_match:
        die("could not find the cpu_only recommendation")

    else_match = re.search(r'else\s*\{\s*\$rec\s*=\s*(\d+)\s*\}', text)
    if not else_match:
        die("could not find the fallback (else) recommendation")

    return rungs, int(cpu_match.group(1)), int(else_match.group(1))


def main():
    if len(sys.argv) != 3:
        sys.stderr.write(__doc__)
        sys.exit(2)
    src, dst = sys.argv[1], sys.argv[2]

    with open(src, "r", encoding="utf-8", errors="replace") as handle:
        text = handle.read()

    # The recommendation half of the catalogue lives beside launch.bat rather
    # than inside it since 1.6.0. Resolve it from launch.bat's directory so the
    # command line stays what build-installer.sh already passes.
    rec_src = os.path.join(os.path.dirname(os.path.abspath(src)), "hw-recommend.ps1")
    if not os.path.exists(rec_src):
        die("hw-recommend.ps1 is not next to %s. It holds the $min VRAM table "
            "and the recommendation ladder; without it this catalogue would "
            "ship with no VRAM warnings at all." % src)
    with open(rec_src, "r", encoding="utf-8", errors="replace") as handle:
        rec_text = handle.read()

    entries = parse_ladder(text)
    sizes = parse_sizes(text)
    older_menu = parse_older_menu(text)
    min_vram = parse_min_vram(rec_text)
    moe_vram, moe_ram = parse_moe(rec_text, text)
    rungs, cpu_only_pick, default_pick = parse_recommend(rec_text)

    # Two hand-maintained copies of the same gate, in two languages. Upstream
    # says they must agree; nothing enforced it, and slots 9 and 10 sat with no
    # PICK_MIN at all until 1.6.0 -- so the launcher downloaded a 19 GB model to
    # an 8 GB card without a word while the menu marked it as too big.
    pick_min = parse_pick_min(text)
    drift = sorted(idx for idx in set(min_vram) & set(pick_min)
                   if min_vram[idx] != pick_min[idx])
    if drift:
        die("hw-recommend.ps1 and launch.bat disagree about the VRAM gate for "
            "slot(s) %s: %s. The menu would warn at one threshold and the "
            "download refuse at another." % (
                ", ".join(str(i) for i in drift),
                "; ".join("%d: $min=%d PICK_MIN=%d" % (i, min_vram[i], pick_min[i])
                          for i in drift)))
    ungated = sorted(set(min_vram) - set(pick_min))
    if ungated:
        die("slot(s) %s are in the $min table but have no PICK_MIN line in "
            "launch.bat, so nothing warns before the download starts."
            % ", ".join(str(i) for i in ungated))

    # OLDER MODELS (1.8.2). A slot sets MODEL_LEGACY=1 in its download block
    # and is listed in the menu's OLDER MODELS section; the two are written by
    # hand in different places, so they are checked against each other here.
    # A model in one and not the other would be hidden in CONFIG > Add a Model
    # and offered first in the menu, or the reverse.
    legacy = set()
    for idx, fields in entries.items():
        flag = (fields.get("MODEL_LEGACY") or "").strip()
        if flag not in ("", "1"):
            die("choice %d has MODEL_LEGACY=%s; it is 1 or absent" % (idx, flag))
        if flag == "1":
            legacy.add(idx)
    if legacy != older_menu:
        die("the menu's OLDER MODELS section lists %s, but MODEL_LEGACY=1 is set "
            "for %s; they must be the same slots" % (
                ", ".join(str(i) for i in sorted(older_menu)) or "nothing",
                ", ".join(str(i) for i in sorted(legacy)) or "nothing"))

    # A recommendation is something the menu offers first. It must name a
    # model that has a download block, and never one the menu has moved to
    # OLDER MODELS -- that section does not even print until O is typed.
    for label, pick in ([("the %d GB rung" % v, p) for v, p in rungs] +
                        [("the no-GPU pick", cpu_only_pick), ("the fallback pick", default_pick)]):
        if pick not in entries:
            die("%s is slot %d, which has no download block" % (label, pick))
        if pick in legacy:
            die("%s is slot %d, which is in OLDER MODELS; recommend a current model"
                % (label, pick))

    out = []
    out.append("; GENERATED by catalog/gen-catalog.py -- do not edit by hand.")
    out.append("; Source of truth: launch.bat. Re-run the generator after changing it.")
    out.append("")
    out.append("[catalog]")
    out.append("count=%d" % len(entries))
    # NSIS iterates 1..max and skips gaps, because launch.bat's menu numbering
    # is display-ordered rather than contiguous.
    out.append("max_index=%d" % max(entries))
    out.append("")

    out.append("[recommend]")
    out.append("rungs=%d" % len(rungs))
    for n, (vram, pick) in enumerate(rungs, start=1):
        out.append("rung%d_vram=%d" % (n, vram))
        out.append("rung%d_pick=%d" % (n, pick))
    out.append("cpu_only=%d" % cpu_only_pick)
    out.append("default=%d" % default_pick)
    out.append("")

    for idx, fields in sorted(entries.items()):
        if idx not in sizes:
            die("choice %d has a download block but no menu line to read its "
                "size from" % idx)
        if idx not in min_vram:
            die("choice %d is absent from the $min VRAM table" % idx)
        out.append("[%d]" % idx)
        out.append("display=%s" % fields["MODEL_DISPLAY"])
        out.append("repo=%s" % fields["DL_REPO"])
        out.append("file=%s" % fields["DL_FILE"])
        out.append("size_gb=%s" % sizes[idx])
        # NSIS compares integers only: it would read "4.7" as 4 and under-book
        # the disk check by most of a gigabyte. Round up here so the wizard has
        # a whole number that errs toward asking for more space, not less.
        out.append("size_gb_int=%d" % -(-float(sizes[idx]) // 1))
        out.append("min_vram=%d" % min_vram[idx])
        # The MoE allowance: also fits a card of moe_min_vram when the machine
        # has min_ram of system RAM. Absent for dense models.
        if idx in moe_ram:
            out.append("moe_min_vram=%d" % moe_vram)
            out.append("min_ram=%d" % moe_ram[idx])
        out.append("ctx=%s" % fields.get("CTX_SIZE", "16384"))
        out.append("kv=%s" % fields.get("KV_CACHE_TYPE", "q8_0"))
        # Optional SHA-256 pin, carried through from launch.bat when a
        # DL_SHA256 is set beside the repo and file.
        #
        # This is the hash that does NOT come from HuggingFace, which is the
        # whole of its value: the weights and their LFS pointer both come from
        # there, so checking one against the other proves the transfer was not
        # corrupted but says nothing about authenticity. A hash recorded here
        # means two parties would have to agree in order to lie.
        #
        # Absent is normal. The downloader falls back to the LFS pointer, which
        # is what shipped before the field existed.
        sha = (fields.get("DL_SHA256") or "").strip().lower()
        if sha:
            if len(sha) != 64 or any(c not in "0123456789abcdef" for c in sha):
                die("choice %d has a DL_SHA256 that is not 64 hex characters: %r"
                    % (idx, sha))
            out.append("sha256=%s" % sha)
        # The Add a Model window's buckets (roadmap 1.7.7), from MODEL_TAGS
        # beside the repo and file. A misspelled bucket would quietly drop the
        # model from it, so an unknown one stops the build; a model with none
        # still shows under ALL MODELS, so that only earns a warning.
        tags = [t.strip().lower() for t in (fields.get("MODEL_TAGS") or "").split(",") if t.strip()]
        unknown = [t for t in tags if t not in BUCKETS]
        if unknown:
            die("choice %d has MODEL_TAGS %s, which is not a bucket; use %s"
                % (idx, ", ".join(unknown), ", ".join(BUCKETS)))
        if tags:
            out.append("tags=%s" % ",".join(tags))
        else:
            sys.stderr.write("gen-catalog: warning: choice %d (%s) has no MODEL_TAGS, so it "
                             "only shows under ALL MODELS\n" % (idx, fields["MODEL_DISPLAY"]))
        # Listed under OLDER MODELS (1.8.2): downloadable, not offered first.
        # Absent means current, which is what every older reader assumes.
        if idx in legacy:
            out.append("legacy=1")
        out.append("")

    with open(dst, "w", encoding="utf-8", newline="\r\n") as handle:
        handle.write("\n".join(out))

    sys.stderr.write("gen-catalog: wrote %s (%d models, %d of them older)\n"
                     % (dst, len(entries), len(legacy)))


if __name__ == "__main__":
    main()
