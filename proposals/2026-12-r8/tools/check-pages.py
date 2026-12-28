#!/usr/bin/env python3
"""Static checks for the round-5 pages (no browser needed).

- every local href/src resolves to a file (the optional headshot is allowed to be missing)
- every page loads review.js with the repo + feedback label configured
- ids and data-review-ids are unique per page
- in-page #anchors point at an id that exists

    python3 proposals/2026-12-r8/tools/check-pages.py
"""
import os
import sys
from html.parser import HTMLParser
from urllib.parse import urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
OPTIONAL = {"assets/img/ali-2026.jpg"}


class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.ids, self.rids, self.scripts = [], [], [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for k in ("href", "src"):
            if a.get(k):
                self.refs.append(a[k])
        if a.get("id"):
            self.ids.append(a["id"])
        if a.get("data-review-id"):
            self.rids.append(a["data-review-id"])
        if tag == "script":
            self.scripts.append(a)


def main():
    bad = 0
    pages = sorted(f for f in os.listdir(ROOT) if f.endswith(".html"))
    for page in pages:
        p = P()
        p.feed(open(os.path.join(ROOT, page), encoding="utf8").read())
        probs = []
        for r in p.refs:
            u = urlparse(r)
            if u.scheme in ("http", "https", "mailto", "data"):
                continue
            path = u.path
            if not path:
                if u.fragment and u.fragment not in p.ids:
                    probs.append("missing in-page anchor #" + u.fragment)
                continue
            if path in OPTIONAL:
                continue
            if not os.path.exists(os.path.normpath(os.path.join(ROOT, path))):
                probs.append("missing file " + path)
        rv = [s for s in p.scripts if (s.get("src") or "").endswith("review.js")]
        if not rv:
            probs.append("no review.js")
        elif "feedback" not in (rv[0].get("data-labels") or "") or not rv[0].get("data-repo"):
            probs.append("review.js not configured")
        for name, vals in (("id", p.ids), ("data-review-id", p.rids)):
            dup = sorted({v for v in vals if vals.count(v) > 1})
            if dup:
                probs.append("duplicate " + name + ": " + ", ".join(dup))
        print(("OK   " if not probs else "FAIL ") + page + "  (" + str(len(p.rids)) + " review anchors)")
        for x in probs:
            print("     " + x)
        bad += bool(probs)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
