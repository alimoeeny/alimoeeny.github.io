#!/usr/bin/env bash
# Round 8 vs round 7: everything round 8 changed, and nothing else (#118).
#
#   proposals/2026-12-r8/tools/diff-vs-r7.sh          # summary: files touched, lines +/-
#   proposals/2026-12-r8/tools/diff-vs-r7.sh --full   # the full diff
#
# Run from anywhere inside the repo. The new shots/r8/*.png and tools/*-r8.cjs are
# expected additions; the HTML/CSS/JS edits are only Ali's #116 items.
set -euo pipefail
root="$(git rev-parse --show-toplevel)"
cd "$root/proposals"
if [ "${1:-}" = "--full" ]; then
  git --no-pager diff --no-index 2026-12-r7 2026-12-r8 || true
else
  git --no-pager diff --no-index --stat=120 2026-12-r7 2026-12-r8 || true
  echo
  git --no-pager diff --no-index --numstat 2026-12-r7 2026-12-r8 | awk '{a+=$1; d+=$2; n++} END {printf "%d files touched, %d lines added, %d lines removed\n", n, a, d}' || true
fi
