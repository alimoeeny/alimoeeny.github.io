#!/usr/bin/env bash
# Round 7 vs round 5: everything round 7 changed, and nothing else.
#
#   proposals/2026-12-r7/tools/diff-vs-r5.sh          # summary: files touched, lines +/-
#   proposals/2026-12-r7/tools/diff-vs-r5.sh --full   # the full diff
#
# Run from anywhere inside the repo. Same thing via history:
#   git diff <copy-commit> <edits-commit> -- proposals/2026-12-r7
set -euo pipefail
root="$(git rev-parse --show-toplevel)"
cd "$root/proposals"
if [ "${1:-}" = "--full" ]; then
  git --no-pager diff --no-index 2026-12-r5 2026-12-r7 || true
else
  git --no-pager diff --no-index --stat=120 2026-12-r5 2026-12-r7 || true
  echo
  git --no-pager diff --no-index --numstat 2026-12-r5 2026-12-r7 | awk '{a+=$1; d+=$2; n++} END {printf "%d files touched, %d lines added, %d lines removed\n", n, a, d}' || true
fi
