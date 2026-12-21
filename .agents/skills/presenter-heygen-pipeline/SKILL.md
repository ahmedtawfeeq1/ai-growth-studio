---
name: presenter-heygen-pipeline
description: End-to-end spend-guarded presenter video pipeline using Fish Audio VO, Whisper/Cohere ASR QA, HeyGen v3 Avatar 6 (Turbo/Pro) with optional Digital Twin motion reference, and hybrid product UI editing.
---

# HeyGen Presenter Video Pipeline

Production workflow for presenter/founder talking-head tutorials (`16:9`) and vertical reels (`9:16`).

## Prerequisites
- `video-studio/config/heygen.json` populated (`avatar_group_id`, `looks`, `defaults`)
- `video-studio/config/voice.json` populated (`default_voice_id`, `default_model`)
- `HEYGEN_API_KEY` and `FISH_API_KEY` set in gitignored `.env` (never pasted in chat)

## Standard Pipeline
1. **Voiceover (`$0`):** Generate VO via `video-studio/scripts/fish_vo.py` (default model `s3-pro-free`). Use phonetic brand spellings from `config/brand_brain.yaml → company.tts_phonetic_spellings`.
2. **Audio Prep & QA (`$0`):**
   - Trim dead leading/trailing silence tightly (every second bills USD).
   - Keep subtle natural pauses (`0.18–0.24 s`) with gentle `-60 dBFS` room tone instead of flat digital zero.
   - Verify verbatim transcription via `video-studio/scripts/transcribe_footage.sh` (or `./video-studio/scripts/cohere-asr`).
3. **Spend Guard & Estimate (`$0`):**
   - Run `python3 video-studio/scripts/heygen_v3.py status` and `python3 video-studio/scripts/heygen_v3.py estimate --audio <file>` FIRST.
   - **Never spend USD without explicit human approval** of the exact dollar cap (`--max-usd <cap> --yes`).
4. **Render via HeyGen v3 (`video-studio/scripts/heygen_v3.py`):**
   - Start with `heygen-avatar-6-turbo` (`$0.05/s` @ `1080p`); upgrade to `heygen-avatar-6` (`$0.10/s`) only for flagship hero hooks after checking Turbo.
   - Pass `--reference-look` (Digital Twin real video motion driver) if configured in `heygen.json` to eliminate photo-avatar stiffness.
   - Keep `motion_expressiveness: "less"` for routine lines; `resolution: "1080p"`; `service_tier: "default"` (`"fast"` doubles price).
5. **Hybrid UI Edit:** Keep presenter on-camera for intro/transition/outro beats and cut to native redacted product screen footage every `5–8 s` to boost pacing and cut avatar spend by ~60%.
6. **Review:** Run `video-review` on the finished MP4 before delivery.

## Companion Official Skills
- `heygen-avatar` (create/configure avatars & looks)
- `heygen-video` (HeyGen v3 Video Agent flows)
- `heygen-translate` (translate & dub existing videos with lip-sync)
