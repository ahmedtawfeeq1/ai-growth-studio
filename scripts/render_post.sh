#!/bin/sh
# Render a post HTML file to PNG with headless Chrome at 2x scale.
# Usage:
#   sh scripts/render_post.sh creatives/post_templates/stat-card/post.html
#   sh scripts/render_post.sh path/to/story.html 1080x1920
#   sh scripts/render_post.sh path/to/slide-1.html 1080x1080
set -eu

if [ $# -lt 1 ]; then
  echo "Usage: $0 <html_file> [WxH]" >&2
  exit 1
fi

IN="$1"
SIZE="${2:-1080x1350}"
W="${SIZE%x*}"
H="${SIZE#*x}"
ABS="$(cd "$(dirname "$IN")" && pwd)/$(basename "$IN")"
OUT="${ABS%.html}.png"

CHROME=""
for candidate in \
  "${CHROME_BIN:-}" \
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  "$(command -v google-chrome 2>/dev/null || true)" \
  "$(command -v chromium 2>/dev/null || true)" \
  "$(command -v chromium-browser 2>/dev/null || true)"; do
  if [ -n "$candidate" ] && [ -x "$candidate" ]; then
    CHROME="$candidate"
    break
  fi
done

if [ -z "$CHROME" ]; then
  echo "Error: Chrome/Chromium not found. Install Google Chrome or set CHROME_BIN." >&2
  exit 1
fi

"$CHROME" --headless=new --disable-gpu --hide-scrollbars \
  --allow-file-access-from-files --force-device-scale-factor=2 \
  --window-size="$W,$H" --virtual-time-budget=10000 \
  --screenshot="$OUT" "file://$ABS" 2>/dev/null

echo "wrote $OUT ($((W*2))x$((H*2)))"
