#!/usr/bin/env bash
# upload-media.sh — resize, compress → WebP, upload to terra-media R2 bucket
#
# Usage:
#   ./docs/upload-media.sh <track> <episode-slug> <image-file> [output-name]
#
# Examples:
#   ./docs/upload-media.sh rust ep01-setup ~/Desktop/board.jpg
#   ./docs/upload-media.sh rust ep01-setup ~/Desktop/board.jpg wiring-diagram
#   ./docs/upload-media.sh log cloudflare-workers-vue3-iot-dashboard ~/Photos/deploy.png
#
# Result path in R2:
#   terra-media/{track}/{episode-slug}/{output-name}.webp
# Public URL (after custom domain):
#   https://media.bs4u-tech.com/{track}/{episode-slug}/{output-name}.webp

set -euo pipefail

BUCKET="terra-media"
MAX_WIDTH=1600

# ── args ──────────────────────────────────────────────────────────────────────
if [[ $# -lt 3 ]]; then
  echo "Usage: $0 <track> <episode-slug> <image-file> [output-name]"
  echo "Track values: rust | rpi | log"
  exit 1
fi

TRACK="$1"
SLUG="$2"
INPUT="$3"
BASENAME="$(basename "${INPUT%.*}")"
OUTNAME="${4:-$BASENAME}"

if [[ ! -f "$INPUT" ]]; then
  echo "Error: file not found: $INPUT"
  exit 1
fi

TMP_DIR="$(mktemp -d)"
TMP_RESIZED="$TMP_DIR/resized.jpg"
TMP_WEBP="$TMP_DIR/${OUTNAME}.webp"
R2_KEY="${TRACK}/${SLUG}/${OUTNAME}.webp"

# ── resize ────────────────────────────────────────────────────────────────────
echo "▶ Resizing to max ${MAX_WIDTH}px wide..."
sips -Z "$MAX_WIDTH" "$INPUT" --out "$TMP_RESIZED" --resampleHeightWidthMax "$MAX_WIDTH" "$MAX_WIDTH" > /dev/null 2>&1 || cp "$INPUT" "$TMP_RESIZED"

# ── convert to WebP ───────────────────────────────────────────────────────────
echo "▶ Converting to WebP..."
if command -v cwebp &>/dev/null; then
  # Best: cwebp (brew install webp)
  cwebp -q 80 "$TMP_RESIZED" -o "$TMP_WEBP" -quiet
elif command -v ffmpeg &>/dev/null; then
  # Good: ffmpeg (brew install ffmpeg)
  ffmpeg -i "$TMP_RESIZED" -vf "scale='min(${MAX_WIDTH},iw)':-2" -quality 80 "$TMP_WEBP" -y -loglevel error
else
  # Fallback: sips (macOS built-in, no quality control)
  sips -s format webp "$TMP_RESIZED" --out "$TMP_WEBP" > /dev/null 2>&1
fi

FILESIZE=$(du -sh "$TMP_WEBP" | cut -f1)
echo "   Output: ${OUTNAME}.webp (${FILESIZE})"

# ── upload to R2 ──────────────────────────────────────────────────────────────
echo "▶ Uploading to R2: ${BUCKET}/${R2_KEY}"
npx wrangler r2 object put "${BUCKET}/${R2_KEY}" \
  --file "$TMP_WEBP" \
  --content-type "image/webp" \
  --remote

echo "✅ Done."
echo "   R2 key  : ${R2_KEY}"
echo "   URL     : https://media.bs4u-tech.com/${R2_KEY}"

# ── cleanup ───────────────────────────────────────────────────────────────────
rm -rf "$TMP_DIR"
