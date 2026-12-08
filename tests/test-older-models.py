#!/usr/bin/env python3
"""1.8.2, item 4: eight models added, six moved to OLDER MODELS, two new picks.

Agreed with the maintainer on 2026-12-02: no optional models, both roleplay
finetunes in, and the recommendation changes -- 12 GB cards get Gemma 4 12B,
machines without a GPU get Gemma 4 E2B.

launch.bat stays the source of truth. A slot that moves to OLDER MODELS is
written in two places there -- `set "MODEL_LEGACY=1"` in its download block,
and its menu lines between the `:menu_older` and `:menu_older_done` labels --
and catalog/gen-catalog.py carries the mark into models.ini as legacy=1, from
where gen-remote-catalog.py writes "legacy" into the live list.

Held here:
  A. the committed catalogues mark exactly the six agreed models, and the live
     list states the field for every entry;
  B. the generator refuses a catalogue whose two lists of older slots differ,
     a MODEL_LEGACY that is not 1, and any recommendation -- a VRAM rung, the
     no-GPU pick or the fallback -- that points at an older model or at a slot
     with nothing to download;
  C. the recommendation is the agreed one, in hw-recommend.ps1 and therefore
     in models.ini and the live list;
  D. the eight new slots carry the repository, file and SHA-256 that were
     checked against HuggingFace when they were pinned, and every list that
     counts slots (the menu markers, the prompt's check) reaches 25.

Run:  python3 tests/test-older-models.py
"""
from pathlib import Path
import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
GEN = ROOT / 'catalog' / 'gen-catalog.py'
OLDER = {3, 7, 9, 10, 14, 17}

# Pinned on 2026-12-02 from each file's LFS pointer, read twice (the model
# API and the raw pointer). A change here is a change to what users download.
NEW = {
    18: ('bartowski/google_gemma-4-E2B-it-GGUF', 'google_gemma-4-E2B-it-Q4_K_M.gguf',
         '923c4c86177d2ee173a7f5b4fa3d0ac65f5962ab15e6d6a5bc250aec4fd7bf7e'),
    19: ('bartowski/gemma-4-12B-it-GGUF', 'gemma-4-12B-it-Q4_K_M.gguf',
         '3962624dcd25b947d889dc9ae1bf275b61db6cd4dbe694057f34fffef1671509'),
    20: ('mistralai/Ministral-3-14B-Instruct-2512-GGUF', 'Ministral-3-14B-Instruct-2512-Q4_K_M.gguf',
         '824e0f3373e69b84f2cae46fdcb9bd1ebc6ab3bfc7acc125d818b7b8178cc613'),
    21: ('bartowski/Qwen3.8-27B-GGUF', 'Qwen3.8-27B-Q4_K_M.gguf',
         '880a52af8317974f7b4b064a6bc29ff49e188b91aa218e08eea3078b6b1cc673'),
    22: ('meta-models/Muse-Glimmer-30B-GGUF', 'Muse-Glimmer-30B-KQuant-17GB-Q4_K_M.gguf',
         '4cc57c0f51040a226e5a72cc47b7613f7772950e460a665f7083de89f183f60e'),
    23: ('bartowski/zai-org_GLM-4.7-Flash-GGUF', 'zai-org_GLM-4.7-Flash-Q4_K_M.gguf',
         '42c0c1a30fe2f30097ffedd554a94c2d6abc5f95b8a35ce99cd523f78ef6711b'),
    24: ('TheDrummer/Rocinante-X-12B-v1-GGUF', 'Rocinante-X-12B-v1b-Q4_K_M.gguf',
         'ab75c5bc0da7c7d447a8385af86c7499a13aac30882ec7a47e4e01d9d8730ef7'),
    25: ('TheDrummer/Cydonia-24B-v4.3-GGUF', 'Cydonia-24B-v4zg-Q4_K_M.gguf',
         '1df364399168f94e32af74a5794617b922b1db7590658a6823c65286c49812d6'),
}
# The pointer sizes, in bytes: the menu's "~N GB" must round from these.
SIZES = {18: 3462680032, 19: 7662533088, 20: 8239593024, 21: 17442399968,
         22: 16756683904, 23: 18474983296, 24: 7477207328, 25: 14333910144}


def ini_sections(text):
    out, cur = {}, None
    for line in text.splitlines():
        line = line.strip()
        m = re.match(r'\[(\w+)\]$', line)
        if m:
            cur = out.setdefault(m.group(1), {})
        elif cur is not None and '=' in line and not line.startswith(';'):
            k, v = line.split('=', 1)
            cur[k] = v
    return out


def generate(tree):
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / 'models.ini'
        p = subprocess.run([sys.executable, str(GEN), str(Path(tree) / 'launch.bat'), str(out)],
                           capture_output=True, text=True)
        return p, (out.read_text(encoding='ascii') if out.exists() else '')


class Edited:
    """A copy of launch.bat and hw-recommend.ps1 with one edit applied."""

    def __init__(self, name, old, new):
        self.dir = tempfile.TemporaryDirectory()
        for f in ('launch.bat', 'hw-recommend.ps1'):
            shutil.copy(ROOT / f, Path(self.dir.name) / f)
        path = Path(self.dir.name) / name
        raw = path.read_bytes()
        old_b, new_b = old.encode('ascii'), new.encode('ascii')
        if name == 'launch.bat':
            old_b, new_b = old_b.replace(b'\n', b'\r\n'), new_b.replace(b'\n', b'\r\n')
        assert raw.count(old_b) == 1, 'edit target not found once: %r' % old
        path.write_bytes(raw.replace(old_b, new_b))

    def __enter__(self):
        return self.dir.name

    def __exit__(self, *a):
        self.dir.cleanup()


class Committed(unittest.TestCase):
    def test_a_models_ini_marks_exactly_the_six(self):
        secs = ini_sections((ROOT / 'catalog' / 'models.ini').read_text(encoding='ascii'))
        marked = {int(k) for k, v in secs.items() if k.isdigit() and v.get('legacy') == '1'}
        self.assertEqual(marked, OLDER)
        self.assertTrue(all(v.get('legacy') in (None, '1') for k, v in secs.items() if k.isdigit()),
                        'legacy is written as 1 or not at all')
        self.assertEqual(int(secs['catalog']['count']), 24)
        self.assertEqual(int(secs['catalog']['max_index']), 25)

    def test_a_live_list_states_it_for_every_entry(self):
        doc = json.loads((ROOT / 'catalog' / 'gobbonet_model_list.json').read_text())
        self.assertEqual(doc['schema_version'], 1, 'an older client must still read the list')
        self.assertTrue(all(isinstance(m.get('legacy'), bool) for m in doc['models']),
                        'every entry says true or false, so nothing is left to borrow')
        self.assertEqual({m['index'] for m in doc['models'] if m['legacy']}, OLDER)
        self.assertEqual(len(doc['models']), 24)


class Generator(unittest.TestCase):
    def test_b_marked_but_not_in_the_older_section(self):
        with Edited('launch.bat', 'if "!MODEL_CHOICE!"=="18" (\n',
                    'if "!MODEL_CHOICE!"=="18" (\n    set "MODEL_LEGACY=1"\n') as d:
            p, _ = generate(d)
        self.assertNotEqual(p.returncode, 0)
        self.assertIn('MODEL_LEGACY=1 is set for 3, 7, 9, 10, 14, 17, 18', p.stderr)

    def test_b_in_the_older_section_but_not_marked(self):
        with Edited('launch.bat', 'if "!MODEL_CHOICE!"=="3" (\n    set "MODEL_LEGACY=1"\n',
                    'if "!MODEL_CHOICE!"=="3" (\n') as d:
            p, _ = generate(d)
        self.assertNotEqual(p.returncode, 0)
        self.assertIn('must be the same slots', p.stderr)

    def test_b_a_mark_is_1_or_nothing(self):
        with Edited('launch.bat', 'if "!MODEL_CHOICE!"=="3" (\n    set "MODEL_LEGACY=1"\n',
                    'if "!MODEL_CHOICE!"=="3" (\n    set "MODEL_LEGACY=yes"\n') as d:
            p, _ = generate(d)
        self.assertNotEqual(p.returncode, 0)
        self.assertIn('MODEL_LEGACY=yes', p.stderr)

    def test_b_no_rung_may_offer_an_older_model(self):
        with Edited('hw-recommend.ps1', "elseif ($v -ge 12)         { $rec = 19 }",
                    "elseif ($v -ge 12)         { $rec = 14 }") as d:
            p, _ = generate(d)
        self.assertNotEqual(p.returncode, 0)
        self.assertIn('the 12 GB rung is slot 14, which is in OLDER MODELS', p.stderr)

    def test_b_nor_the_no_gpu_pick(self):
        with Edited('hw-recommend.ps1', "if     ($t -eq 'cpu_only') { $rec = 18 }",
                    "if     ($t -eq 'cpu_only') { $rec = 3 }") as d:
            p, _ = generate(d)
        self.assertNotEqual(p.returncode, 0)
        self.assertIn('the no-GPU pick is slot 3', p.stderr)

    def test_b_nor_a_slot_with_nothing_to_download(self):
        with Edited('hw-recommend.ps1', "elseif ($v -ge 20)         { $rec = 5 }",
                    "elseif ($v -ge 20)         { $rec = 11 }") as d:
            p, _ = generate(d)
        self.assertNotEqual(p.returncode, 0)
        self.assertIn('slot 11, which has no download block', p.stderr)

    def test_b_a_model_listed_twice_in_the_menu(self):
        with Edited('launch.bat', 'echo   -- MANUAL ---',
                    'echo    [21] Qwen3.8 27B again       Q4_K_M  ~17.4 GB !MK_21!\necho   -- MANUAL ---') as d:
            p, _ = generate(d)
        self.assertNotEqual(p.returncode, 0)
        self.assertIn('choice 21 has two menu lines', p.stderr)


class Recommendation(unittest.TestCase):
    def test_c_the_agreed_ladder(self):
        rec = ini_sections((ROOT / 'catalog' / 'models.ini').read_text(encoding='ascii'))['recommend']
        rungs = [(int(rec['rung%d_vram' % i]), int(rec['rung%d_pick' % i])) for i in range(1, int(rec['rungs']) + 1)]
        self.assertEqual(rungs, [(20, 5), (16, 8), (12, 19), (8, 1)], '12 GB: Gemma 4 12B (was Qwen3.5 9B)')
        self.assertEqual(int(rec['cpu_only']), 18, 'no GPU: Gemma 4 E2B (was Llama 3.2 3B)')
        self.assertEqual(int(rec['default']), 2, 'smaller cards keep Llama 3.2 3B')
        doc = json.loads((ROOT / 'catalog' / 'gobbonet_model_list.json').read_text())
        self.assertEqual([(r['vram_gb'], r['pick']) for r in doc['recommend']['rungs']], rungs)
        self.assertEqual(doc['recommend']['cpu_only'], 18)

    def test_c_launch_bat_describes_the_same_ladder(self):
        text = (ROOT / 'launch.bat').read_text(encoding='ascii')
        self.assertIn('>=12 GB -> 19 (Gemma 4 12B)', text)
        self.assertIn('no GPU  -> 18 (Gemma 4 E2B)', text)


class NewSlots(unittest.TestCase):
    TEXT = (ROOT / 'launch.bat').read_text(encoding='ascii')

    def block(self, n):
        m = re.search(r'^if "!MODEL_CHOICE!"=="%d" \((.*?)^\)' % n, self.TEXT, re.S | re.M)
        self.assertIsNotNone(m, 'slot %d has no download block' % n)
        return dict(re.findall(r'set "([A-Z0-9_]+)=([^"]*)"', m.group(1)))

    def test_d_pins_as_checked(self):
        for n, (repo, file, sha) in NEW.items():
            f = self.block(n)
            self.assertEqual((f['DL_REPO'], f['DL_FILE'], f['DL_SHA256']), (repo, file, sha), 'slot %d' % n)
            self.assertNotIn('MODEL_LEGACY', f, 'slot %d is current' % n)

    def test_d_menu_sizes_round_from_the_pointers(self):
        for n, size in SIZES.items():
            m = re.search(r'^echo\s+\[%d\][^\r\n]*~\s*([0-9.]+)\s*GB' % n, self.TEXT, re.M)
            self.assertIsNotNone(m, 'slot %d has no menu line' % n)
            self.assertEqual(m.group(1), '%.1f' % (size / 1e9), 'slot %d' % n)

    def test_d_every_count_reaches_25(self):
        rec = (ROOT / 'hw-recommend.ps1').read_text()
        loops = re.findall(r'foreach \(\$i in \(1\.\.10 \+ 12\.\.(\d+)\)\)', rec)
        self.assertEqual(loops, ['25', '25'], 'both MK_ loops in hw-recommend.ps1')
        table = re.search(r'\$min\s*=\s*@\{([^}]*)\}', rec).group(1)
        rows = {int(a) for a, _ in re.findall(r'^\s*(\d+)\s*=\s*(\d+)', table, re.M)}
        self.assertEqual(rows, set(range(1, 11)) | set(range(12, 26)))
        self.assertIn('for %%N in (1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25) do', self.TEXT)
        self.assertIn(':: markers (MK_1..MK_25)', self.TEXT)

    def test_d_the_two_community_finetunes_are_said_to_be_so(self):
        for n in (24, 25):
            m = re.search(r'^echo\s+\[%d\][^\r\n]*\r?\necho\s+(TheDrummer - [^\r\n]*finetune of [^\r\n]*)' % n,
                          self.TEXT, re.M)
            self.assertIsNotNone(m, 'slot %d: the menu says whose finetune it is, and of what' % n)


if __name__ == '__main__':
    unittest.main(verbosity=2)
