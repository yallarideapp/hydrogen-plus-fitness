#!/usr/bin/env bash
# Turns the built site (npm run build) into plain files for GitHub Pages: starts the built server, saves every route in
# routes.txt as <route>/index.html, then adds the /hydrogen-plus-fitness prefix (rewrite.py) and the share cards (og.py).
#   scripts/pages/export.sh <output folder>
set -euo pipefail
OUT="${1:?output folder}"; HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$HERE/../.." && pwd)"; PORT="${PORT:-8791}"
cd "$ROOT"
rm -rf "$OUT"; mkdir -p "$OUT"; cp -a dist/client/. "$OUT/"; rm -f "$OUT/_headers" "$OUT/vinext-client-entry-manifest.json"
cp "$HERE/404.html" "$OUT/404.html"; touch "$OUT/.nojekyll"
setsid npm start -- --port "$PORT" > /tmp/hp-export-server.txt 2>&1 & SERVER=$!
trap 'kill -- -"$SERVER" 2>/dev/null || true' EXIT
for i in $(seq 60); do curl -fs -o /dev/null "http://127.0.0.1:$PORT/" && break; sleep 1; done
while read -r r; do
  [ -z "$r" ] && continue
  mkdir -p "$OUT$r"
  code=$(curl -s -o "$OUT${r%/}/index.html" -w '%{http_code}' "http://127.0.0.1:$PORT$r")
  [ "$code" = 200 ] || { echo "FAIL $code $r"; exit 1; }
done < "$HERE/routes.txt"
code=$(curl -s -o "$OUT/sitemap.xml" -w '%{http_code}' "http://127.0.0.1:$PORT/sitemap.xml"); [ "$code" = 200 ] || { echo "FAIL sitemap $code"; exit 1; }
python3 "$HERE/rewrite.py" "$OUT"
python3 "$HERE/og.py" "$OUT" "$ROOT/public"
echo "exported $(find "$OUT" -name index.html | wc -l) pages"
