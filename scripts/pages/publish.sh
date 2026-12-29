#!/usr/bin/env bash
# Publishes an exported folder (scripts/pages/export.sh) as the new content of the gh-pages branch.
#   scripts/pages/publish.sh <export folder> "<commit message>"
set -euo pipefail
OUT="$(cd "${1:?export folder}" && pwd)"; MSG="${2:?commit message}"
[ -f "$OUT/index.html" ] && [ -f "$OUT/404.html" ] && [ -f "$OUT/.nojekyll" ] || { echo "not an export: $OUT"; exit 1; }
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; TREE="$(mktemp -d)"
cd "$ROOT"; git fetch -q origin gh-pages
git worktree add -q --detach "$TREE" origin/gh-pages
trap 'cd "$ROOT"; git worktree remove --force "$TREE"' EXIT
find "$TREE" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -a "$OUT/." "$TREE/"; cd "$TREE"; git add -A
git diff --cached --quiet && { echo "nothing to publish"; exit 0; }
git diff --cached --shortstat; git commit -q -m "$MSG"; git push -q origin HEAD:gh-pages; git log --oneline -1
