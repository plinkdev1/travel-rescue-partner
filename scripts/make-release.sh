#!/usr/bin/env bash
# Produce a versioned source ZIP of this repo for the reviewer's local archive.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

SLUG="travel-rescue-partner"
VERSION="$(node -p "require('./package.json').version")"
OUT_DIR="$ROOT/releases"
OUT="$OUT_DIR/${SLUG}-v${VERSION}.zip"

mkdir -p "$OUT_DIR"
rm -f "$OUT"

if ! command -v zip >/dev/null 2>&1; then
  echo "error: 'zip' not found" >&2
  exit 1
fi

zip -r -q "$OUT" . \
  -x '*/node_modules/*' 'node_modules/*' \
  -x '*/.git/*' '.git/*' \
  -x '*/.expo/*' '.expo/*' '*/dist/*' 'dist/*' '*/.turbo/*' \
  -x 'releases/*' \
  -x '*.log' '.env' '.env.local' '.env.*.local'

echo "Created $OUT ($(du -h "$OUT" | cut -f1))"
