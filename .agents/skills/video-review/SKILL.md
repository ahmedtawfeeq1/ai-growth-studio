---
name: video-review
description: Use when you must watch and listen to a video file (a Promoat render, a reference video, a tutorial) before judging it - extracts timestamped frame contact sheets, loudness, a word-timed transcript and long pauses, locally with ffmpeg and mlx_whisper. Claude cannot play MP4s; run this, then Read the sheets.
---

# video-review

Local, no uploads, no downloads. Replaces third-party "video-frames" / "claude-video-vision" skills (we do not run unvetted code from the internet).

```bash
python3 .agents/skills/video-review/scripts/review.py PATH/video.mp4 [--out DIR] [--every 2] [--lang ar] [--no-transcript]
```

Output in `<video>-review/`: `sheet-NN.jpg` (24 tiles each, timestamp on every tile), `frames/`, `transcript.txt`, `words.json`, `report.json` (size, fps, duration, LUFS, true peak, pauses >= 0.35 s).

## Then
1. `Read` each `sheet-NN.jpg`; for a closer look use `ffmpeg -ss T -i video -frames:v 1 out.jpg` at a flagged time.
2. Compare `transcript.txt` with the script: dropped, repeated or wrong words (Whisper mishears English terms and drops fast phrases: re-check a tail before blaming the voice).
3. Check pauses (target 0.3 to 0.5 s between sentences, no 1 s gaps), loudness (target -16 to -14 LUFS, peak <= -1.5 dBFS).
4. Face and hair drift: compare sheet tiles with the approved first frame.

Limits: judges visuals, timing and text only. Voice timbre, emotion and lip-sync feel are the human's call. Say so in the verdict.
