#!/usr/bin/env bash
# Builds the requirements PDF from its HTML source with headless Chrome.
#
#   scripts/build-requirements-pdf.sh            # builds v3.2
#   scripts/build-requirements-pdf.sh 3.3        # builds a later version
#
# Source: requirements/v<version>/Koham_Website_Requirements_v<version>.html
# Output: requirements/Koham_Website_Requirements_v<version>.pdf
set -euo pipefail

VERSION="${1:-3.2}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/requirements/v$VERSION/Koham_Website_Requirements_v$VERSION.html"
OUT="$ROOT/requirements/Koham_Website_Requirements_v$VERSION.pdf"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

[[ -f "$SRC" ]] || { echo "Source not found: $SRC" >&2; exit 1; }
[[ -x "$CHROME" ]] || { echo "Chrome not found. Set CHROME to its binary path." >&2; exit 1; }

PROFILE="$(mktemp -d)"
trap 'rm -rf "$PROFILE"' EXIT

"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
  --user-data-dir="$PROFILE" \
  --print-to-pdf="$OUT" "file://$SRC" 2>/dev/null

echo "Built $OUT"
