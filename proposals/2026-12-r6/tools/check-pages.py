#!/usr/bin/env python3
"""Static checks for the round 6 proposal (no browser needed).

  python3 proposals/2026-12-r6/tools/check-pages.py

Checks, per Ali's review (#110):
  #5   every page shows "Ali Moeeny, MD, PhD" in the header, no calligraphic name
  #12  no Arabic-script text and no Nastaliq font anywhere (HTML, CSS, JS)
  #12  no EN/FA toggle
  #17  no "Salaam"
  #8   WCAG contrast of every text colour pair the CSS uses for body text
  #9   arches.html exists and arch.js knows every requested shape
  review mode is loaded on every page; local href/src targets exist;
  JS files have balanced brackets (a cheap syntax smoke test).
"""
import pathlib
import re
import sys

R6 = pathlib.Path(__file__).resolve().parent.parent
PAGES = sorted(R6.glob("*.html"))
ASSETS = sorted((R6 / "assets").rglob("*.*"))
fails = []


def fail(msg):
    fails.append(msg)
    print("FAIL", msg)


def ok(msg):
    print("ok  ", msg)


ARABIC = re.compile("[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]")
PERSIAN_DIGITS = re.compile("[\u06F0-\u06F9\u0660-\u0669]")

# ---- per page
for p in PAGES:
    html = p.read_text(encoding="utf-8")
    name = p.name
    if 'class="brand-name">Ali Moeeny,</span> <span class="brand-cred">MD, PhD</span>' not in html:
        fail(f"{name}: header name is not 'Ali Moeeny, MD, PhD'")
    if "brand-fa" in html or "brand-calli" in html:
        fail(f"{name}: calligraphic name still in header")
    if "assets/js/review.js" not in html:
        fail(f"{name}: review mode not loaded")
    if re.search(r"salaam", html, re.I):
        fail(f"{name}: 'Salaam' still present")
    if re.search(r"lang-toggle|data-lang|EN\s*/\s*FA|hero-fa", html):
        fail(f"{name}: EN/FA toggle or FA text present")
    if 'lang="fa"' in html or "dir=\"rtl\"" in html:
        fail(f"{name}: Farsi/RTL content present")
    for m in re.finditer(r'(?:href|src)="([^"#?]+)(?:[?#][^"]*)?"', html):
        t = m.group(1)
        if re.match(r"^(https?:|mailto:|data:)", t) or not t:
            continue
        if t == "assets/img/ali-2026.jpg":
            continue  # the headshot slot: empty until the new photo lands (falls back to a placeholder)
        if not (p.parent / t).resolve().exists():
            fail(f"{name}: missing local target {t}")
    ok(f"{name}")

# ---- no Arabic script / Nastaliq anywhere
for f in PAGES + [a for a in ASSETS if a.suffix in (".js", ".css", ".html", ".svg")]:
    text = f.read_text(encoding="utf-8")
    if ARABIC.search(text) or PERSIAN_DIGITS.search(text):
        fail(f"{f.relative_to(R6)}: Arabic-script characters found")
    if re.search(r"nastaliq", text, re.I) and f.suffix != ".md":
        # allowed only inside comments that say there is none
        for line in text.splitlines():
            if re.search(r"nastaliq", line, re.I) and not re.search(r"no live nastaliq|no nastaliq", line, re.I):
                fail(f"{f.relative_to(R6)}: mentions a Nastaliq font: {line.strip()[:80]}")
ok("no Arabic-script text, no Nastaliq font")

# ---- contrast (#8)
def lum(hexc):
    hexc = hexc.lstrip("#")
    rgb = [int(hexc[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


css = (R6 / "assets/css/r6.css").read_text(encoding="utf-8")
tok = dict(re.findall(r"--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})", css))
PAIRS = [  # (text, ground, minimum, where)
    ("text", "night", 7, "body text"),
    ("text-2", "night", 7, "secondary text"),
    ("text", "night-2", 7, "captions / panels (magi #8)"),
    ("text-2", "night-2", 4.5, "secondary text on panels"),
    ("khaki", "night", 4.5, "links, nav, kickers"),
    ("khaki", "night-2", 4.5, "links on panels"),
    ("firoozeh", "night", 4.5, "titles, current nav"),
    ("firoozeh", "night-2", 4.5, "titles on panels"),
    ("ink", "sand", 7, "essay body"),
    ("firoozeh-deep", "sand", 4.5, "essay title, links on sand"),
    ("khaki-deep", "sand", 4.5, "kickers on sand"),
    ("ink", "khaki", 7, "text on the khaki band"),
    ("khaki-deep", "khaki", 3, "kicker on khaki band (large, bold)"),
]
for a, b, need, where in PAIRS:
    r = ratio(tok[a], tok[b])
    line = f"contrast {a} on {b} = {r:.2f}:1 (need {need}) - {where}"
    (ok if r >= need else fail)(line)

# body size: base font must be >= 1.125rem
m = re.search(r"body\s*{[^}]*font:\s*400\s*([\d.]+)rem", css)
if not m or float(m.group(1)) < 1.125:
    fail("body font-size below 1.125rem")
else:
    ok(f"body font-size {m.group(1)}rem")

# ---- arches (#9)
arch = (R6 / "assets/js/arch.js").read_text(encoding="utf-8")
for shape in ["pointed", "four-centred", "ogee", "horseshoe", "iwan", "mihrab"]:
    if f"'{shape}'" not in arch:
        fail(f"arch.js lacks shape {shape}")
if not (R6 / "arches.html").exists():
    fail("arches.html missing")
ok("arch shapes present")

# ---- JS bracket balance
def balanced(src):
    stack, i, n = [], 0, len(src)
    pairs = {")": "(", "]": "[", "}": "{"}
    prev = ""
    while i < n:
        c = src[i]
        if src.startswith("//", i):
            i = src.find("\n", i); i = n if i < 0 else i; continue
        if src.startswith("/*", i):
            i = src.find("*/", i + 2) + 2; continue
        if c in "'\"`":
            q = c; i += 1
            while i < n and src[i] != q:
                if src[i] == "\\": i += 1
                i += 1
            i += 1; prev = "a"; continue
        if c == "/" and prev in "(,=:[!&|?{};+-*%<>~^" :
            # regex literal
            i += 1; cls = False
            while i < n and (src[i] != "/" or cls):
                if src[i] == "\\": i += 1
                elif src[i] == "[": cls = True
                elif src[i] == "]": cls = False
                i += 1
            i += 1; prev = "a"; continue
        if c in "([{": stack.append(c)
        elif c in ")]}":
            if not stack or stack.pop() != pairs[c]:
                return f"unbalanced {c} at offset {i}"
        if not c.isspace(): prev = c if not c.isalnum() and c not in "_$" else "a"
        i += 1
    return None if not stack else f"unclosed {stack[-1]}"

for js in sorted((R6 / "assets/js").glob("*.js")):
    err = balanced(js.read_text(encoding="utf-8"))
    (fail if err else ok)(f"{js.name}: {'brackets ' + err if err else 'brackets balanced'}")
for p in PAGES:
    for k, block in enumerate(re.findall(r"<script>(.*?)</script>", p.read_text(encoding="utf-8"), re.S)):
        err = balanced(block)
        (fail if err else ok)(f"{p.name} inline script {k + 1}: {'brackets ' + err if err else 'brackets balanced'}")

print()
print(f"{len(fails)} failure(s)" if fails else "all checks passed")
sys.exit(1 if fails else 0)
