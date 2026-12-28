#!/usr/bin/env python3
"""Cheap offline JS sanity check (no Node in the build sandbox).

Tokenises each file with Pygments' JavaScript lexer and reports lexer error
tokens and unbalanced (), [], {} outside strings, comments and regexes.
It is not a parser; the real check is opening the pages in a browser
(tools/shoot.mjs and tools/test-review.mjs do that with Playwright).

    python3 proposals/2026-12-r8/tools/jscheck.py
"""
import os
import sys

from pygments.lexers import JavascriptLexer
from pygments.token import Error, Punctuation, Operator

HERE = os.path.dirname(os.path.abspath(__file__))
JS = os.path.join(HERE, "..", "assets", "js")
PAIRS = {")": "(", "]": "[", "}": "{"}


def check(path):
    src = open(path, encoding="utf8").read()
    problems = []
    stack = []
    line = 1
    for tok, val in JavascriptLexer().get_tokens(src):
        if tok in Error:
            problems.append(f"line {line}: lexer error {val!r}")
        if tok in Punctuation or tok in Operator:
            for ch in val:
                if ch in "([{":
                    stack.append((ch, line))
                elif ch in ")]}":
                    if not stack or stack[-1][0] != PAIRS[ch]:
                        problems.append(f"line {line}: unexpected {ch!r}" + (f" (open {stack[-1][0]!r} from line {stack[-1][1]})" if stack else ""))
                        return problems
                    stack.pop()
        line += val.count("\n")
    for ch, ln in stack[-3:]:
        problems.append(f"unclosed {ch!r} from line {ln}")
    return problems


def main():
    bad = 0
    for f in sorted(os.listdir(JS)):
        if not f.endswith(".js"):
            continue
        probs = check(os.path.join(JS, f))
        print(("OK   " if not probs else "FAIL ") + f)
        for p in probs[:8]:
            print("     " + p)
        bad += bool(probs)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
