#!/bin/sh
# Scaffold a company-agnostic paper-video project:
#   sh .agents/skills/paper-video/scripts/init.sh <slug-or-path> [--fmt 9x16,16x9]
set -eu
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
REPO_ROOT="$(cd "$SKILL/../../.." && pwd)"
MR="${MOTION_REEL:-$SKILL/../motion-reel}"
ROOT="${PAPER_VIDEO_ROOT:-$REPO_ROOT/video-studio/projects}"
DEST="${1:-}"
[ -z "$DEST" ] && { echo "usage: sh $0 <slug-or-path> [--fmt 9x16,16x9]" >&2; exit 1; }
case "$DEST" in */*) ;; *) DEST="$ROOT/$DEST";; esac
FMTS="9x16"
[ "${2:-}" = "--fmt" ] && FMTS="${3:-9x16}"
[ -f "$MR/scripts/init.sh" ] || { echo "motion-reel skill not found at $MR (set MOTION_REEL=...)" >&2; exit 1; }
sh "$MR/scripts/init.sh" "$DEST" >/dev/null
K="$SKILL/kit"
cp "$K"/film/index.html "$K"/film/paper.css "$K"/film/paper.js "$K"/film/graphics.js "$K"/film/collage.js "$K"/film/illos.js "$K"/film/film.js "$K"/film/words.js "$DEST"/film/
cp "$K"/scripts/voice.py "$K"/scripts/anchors.mjs "$K"/scripts/music.py "$K"/scripts/sfx.mjs "$K"/scripts/render.mjs "$DEST"/scripts/
rm -f "$DEST"/scripts/beats.py "$DEST"/scripts/vo.py "$DEST"/scripts/capture.mjs "$DEST"/scripts/preset.mjs
cp "$K"/brief.md "$DEST"/brief.md
cp "$K"/docs/storyboard.md "$DEST"/docs/storyboard.md
rm -f "$DEST"/docs/shotlist.md
node -e "const fs=require('fs');const p='$K/timeline.json',t=JSON.parse(fs.readFileSync(p));t.formats='$FMTS'.split(',');fs.writeFileSync('$DEST/timeline.json',JSON.stringify(t,null,2))"
mkdir -p "$DEST/assets/brand"
cp "$REPO_ROOT"/creatives/brand/*.png "$DEST"/assets/brand/ 2>/dev/null || true
cp "$REPO_ROOT"/creatives/presenter/*.png "$DEST"/assets/brand/ 2>/dev/null || true
cd "$DEST" && node scripts/sync.mjs >/dev/null
echo "scaffolded $DEST (formats: $FMTS) — next: python3 scripts/voice.py <recording>"
