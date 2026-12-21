---
name: paper-video
description: Make tactile paper-collage explainer videos synced word-by-word to a voiceover recording. Torn/cut paper sheets, presenter cutout sticker, original code-drawn infographics and illustrations, sticky notes, hand-drawn arrows, soft music bed and paper SFX, in 9:16, 16:9, 4:5 or 1:1.
---

# Paper Video

Turn a recorded voiceover into a word-synced paper-collage explainer video rendered locally with headless Chromium (`motion-reel` seek(t) engine) + ffmpeg.

> **Frames first.** Review stills and contact sheets (`render.mjs --at …` / `--sheet`) and get written human approval before starting a full video render.

## Engine & Paths
- Engine: `.agents/skills/motion-reel` (located next to this skill).
- Default output root: `video-studio/projects/` inside this repo (override with `PAPER_VIDEO_ROOT`).
- Brand/presenter cutouts: copied from `creatives/brand/` and `creatives/presenter/` if present.
- Python: uses active `python3` (requires `mlx_whisper` or Whisper, `numpy`, `scipy`, `soundfile`).
- Node: uses active `node` (Node 20+; Playwright Chromium).

## 0. Intake (one round, only for missing inputs)
- Voiceover file (required)
- Topic / key takeaway
- Formats (`9x16`, `16x9`, `4x5`, `1x1`; first is primary)
- On-screen language (default: match the voiceover's language)
- Brand palette override (default: `config/brand_brain.yaml`)
- CTA / end card line & handle

## 1. Scaffold
```bash
sh .agents/skills/paper-video/scripts/init.sh <YYYY-MM-DD>_<slug> --fmt 9x16,16x9
```
Copies the `motion-reel` engine, overlays the paper kit (`film/index.html`, `paper.css`, `paper.js`, `graphics.js`, `collage.js`, `illos.js`, `film.js`, `words.js`), voice/anchor/audio scripts, and copies any presenter/brand assets into `assets/brand/`.

## 2. Voice Timing
```bash
cp <recording> video-studio/projects/<slug>/audio/vo/source.<ext>
cd video-studio/projects/<slug> && python3 scripts/voice.py audio/vo/source.<ext> [--lang auto|en|ar]
```
Produces `audio/vo.wav`, `audio/words.json`, `film/words.js`, and `docs/transcript.md`, and updates `timeline.duration`. If a word is mis-transcribed, fix `audio/words.json` and run `python3 scripts/voice.py --rebuild`.

## 3. Storyboard (STOP for approval)
Write `docs/storyboard.md`:
- One row per idea: spoken anchor phrase, exact short on-screen text (title ≤ 5 words, labels ≤ 4 words), visual type (`I.add` illustration / `G.*` infographic / real redacted screen / presenter cutout), motion, and SFX.
- Vary layout every scene. Never repeat the same graphic type back-to-back.
- **Face guard**: every `K.sticker` tracks a face zone and logs `[page] FACE: ...` if any element overlaps it. Fix every hit before presenting frames.
- Get explicit human OK before building scenes.

## 4. Anchors → Marks
Add spoken anchor phrases to `timeline.json → anchors`, then run:
```bash
node scripts/anchors.mjs && node scripts/sync.mjs
```

## 5. Build & Frame Critique (at least 2 rounds)
- Build one `scene()` per storyboard row in `film/film.js`, calling `P.captions()` once before `C.start()`.
- Check stills and contact sheets:
  ```bash
  node scripts/render.mjs --at <t1>,<t2> --fmt 9x16
  node scripts/render.mjs --sheet --all
  ```
- Verify: phone-legible scale, clear 9:16 caption zone, zero overlaps, clean RTL/LTR bidi, and zero `FACE:` warnings.
- Run a visual critique using `.agents/skills/motion-reel/reference/CRITIQUE.md`.

## 6. Final Render (only after human approval)
```bash
node scripts/sfx.mjs && python3 scripts/music.py && python3 scripts/mix.py
node scripts/render.mjs --all
python3 scripts/review.py final
```
Verify mix reaches `-14 LUFS` and true peak `<= -1 dBTP` with no warnings.

## Rules
- Never expose real customer names, emails, or unredacted screenshots.
- Match all brand voice, colors, and CTA rules from `config/brand_brain.yaml`.
- Never run `beats.py` — the voiceover is the clock here.
