#!/usr/bin/env python3
"""Fail if any colour emoji appears in a round-8 text file (#116 item 20).

    python3 proposals/2026-12-r8/tools/emoji-scan.py

Scans the colour-emoji pictographic blocks (U+1F000..U+1FAFF, where the removed
seedling / apple / garlic / coin / sake / chestnut / herb emoji lived) plus the
emoji variation selector U+FE0F and the misc-symbol / dingbat blocks. Monochrome
typographic glyphs that the design intentionally keeps (stars, checks, ballot
boxes, multiplication/ballot X, trigram) are not emoji and are whitelisted.
"""
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
EMOJI = re.compile('[\U0001F000-\U0001FAFF\U0000FE0F\U00002600-\U000026FF\U00002700-\U000027BF]')
# Monochrome typographic glyphs kept by the design (Unicode Emoji=No, or text-presentation).
KEEP = set('✶❋✦✷✸✓✎☰☐☒✕✗')
EXTS = {'.html', '.css', '.js', '.md', '.py', '.mjs', '.cjs', '.sh', '.svg'}

hits = []
for dp, dn, fn in os.walk(ROOT):
    if 'shots' in dp or 'node_modules' in dp or 'rec' in dp:
        continue
    for f in fn:
        if os.path.splitext(f)[1] not in EXTS:
            continue
        p = os.path.join(dp, f)
        with open(p, encoding='utf-8') as fh:
            for i, line in enumerate(fh, 1):
                for m in EMOJI.finditer(line):
                    ch = m.group()
                    if ch in KEEP:
                        continue
                    hits.append((os.path.relpath(p, ROOT), i, hex(ord(ch)), ch))
if hits:
    print('EMOJI FOUND:')
    for h in hits:
        print('  %s:%d  %s  %s' % h)
    sys.exit(1)
print('NO emoji in any r8 text file (monochrome typographic glyphs excluded).')
