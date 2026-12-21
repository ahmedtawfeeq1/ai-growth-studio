#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: $0 <video_path>" >&2
  exit 1
fi

VIDEO_PATH="$1"
if [ ! -f "$VIDEO_PATH" ]; then
  echo "Error: file not found: $VIDEO_PATH" >&2
  exit 1
fi

ffprobe -v quiet -print_format json -show_format -show_streams "$VIDEO_PATH" | python3 -c '
import json, sys

data = json.load(sys.stdin)
fmt = data.get("format", {})
streams = data.get("streams", [])

v = next((s for s in streams if s.get("codec_type") == "video"), {})
a = next((s for s in streams if s.get("codec_type") == "audio"), None)

def parse_fps(raw):
    if not raw or raw == "0/0":
        return None
    if "/" in raw:
        n, d = raw.split("/", 1)
        return round(float(n) / float(d), 3) if float(d) else None
    return round(float(raw), 3)

rotation = 0
for sd in v.get("side_data_list", []):
    if "rotation" in sd:
        rotation = sd["rotation"]
if not rotation and v.get("tags", {}).get("rotate"):
    rotation = int(v["tags"]["rotate"])

out = {
    "path": fmt.get("filename"),
    "width": v.get("width"),
    "height": v.get("height"),
    "fps": parse_fps(v.get("avg_frame_rate") or v.get("r_frame_rate")),
    "duration": round(float(fmt["duration"]), 3) if fmt.get("duration") else None,
    "size_bytes": int(fmt["size"]) if fmt.get("size") else None,
    "video_codec": v.get("codec_name"),
    "pix_fmt": v.get("pix_fmt"),
    "rotation": rotation,
    "has_audio": a is not None,
    "audio_codec": a.get("codec_name") if a else None,
    "sample_rate": int(a["sample_rate"]) if a and a.get("sample_rate") else None,
    "channels": a.get("channels") if a else None,
}
print(json.dumps(out, indent=2))
'
