#!/usr/bin/env bash
# Builds a requirements PDF from its HTML source with headless Chrome.
#
#   scripts/build-requirements-pdf.sh            # builds the latest version (3.3)
#   scripts/build-requirements-pdf.sh 3.2        # rebuilds an earlier version
#
# Source: the single .html file in requirements/v<version>/
#         (e.g. requirements/v3.3/Kohum_Website_Requirements_v3.3.html)
# Output: requirements/<same name>.pdf
#
# Versions up to 3.2 are named Koham_*; from 3.3 the practice is spelled Kohum.
set -euo pipefail

VERSION="${1:-3.3}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIR="$ROOT/requirements/v$VERSION"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

shopt -s nullglob
SOURCES=("$DIR"/*.html)
[[ ${#SOURCES[@]} -eq 1 ]] || { echo "Expected exactly one .html in $DIR, found ${#SOURCES[@]}" >&2; exit 1; }
SRC="${SOURCES[0]}"
OUT="$ROOT/requirements/$(basename "${SRC%.html}").pdf"
[[ -x "$CHROME" ]] || { echo "Chrome not found. Set CHROME to its binary path." >&2; exit 1; }

PROFILE="$(mktemp -d)"
trap 'rm -rf "$PROFILE"' EXIT

"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
  --user-data-dir="$PROFILE" \
  --print-to-pdf="$OUT" "file://$SRC" 2>/dev/null

echo "Built $OUT"
