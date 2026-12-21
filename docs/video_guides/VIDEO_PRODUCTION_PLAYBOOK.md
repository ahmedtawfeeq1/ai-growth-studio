# Video Production Playbook — Choosing the Right Engine

AI Growth Studio bundles multiple video & motion-graphics pipelines. Pick the right one by output type and budget:

| Goal / Format | Recommended Engine & Skills | Output Formats | Cost Profile |
| :--- | :--- | :--- | :--- |
| **Founder / Presenter talking-head tutorial + UI cutaways** | **HeyGen v3** (`presenter-heygen-pipeline`, `heygen-avatar`, `heygen-video`, `video-studio/scripts/heygen_v3.py`) + **Fish Audio VO** | `16:9`, `9:16`, `1:1`, `4:5` | Free VO (`s3-pro-free`); Avatar 6 Turbo ~$0.05/s @ 1080p (hybrid UI edits cut cost ~60%) |
| **UGC-style vertical talking-head, multi-scene, 2–3 person podcast, or freeform AI clip** | **Promoat Partner API** (`presenter-promoat-pipeline`, `promoat`, `promoat-kit/`) | `9:16` (freeform: any ratio) | Prepaid credits (estimate required before every spend) |
| **Translate & dub an existing video with lip-sync** | **HeyGen Video Translation** (`heygen-translate`) | Matches source | Paid per minute |
| **Motion-graphics launch video, kinetic type, VFX, sound design, pace QA** | **Cinetic v3** (`cinetic-studio`) | Any | `$0` local render (includes offline music + SFX catalog) |
| **HTML/CSS/GSAP/SVG/Canvas promos & overlays on real footage** | **HyperFrames** (`hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `video-studio/templates/`) | Any | `$0` local render |
| **Remake or sample an existing reference video's style** | `reverse-any-video`, `style-sampling` | Any | `$0` local analysis & rebuild |
| **React / Tailwind / TypeScript programmatic videos & captions** | **Remotion** (`remotion-best-practices`, `remotion-captions`, `remotion-elements`, `remotion-markup`, `remotion-multimedia`, `remotion-render`) | Any | `$0` local render |
| **Beat-synced product launch reel (headless Chromium `seek(t)` + critic loop)** | **Motion-Reel** (`motion-reel`) | `16:9`, `9:16`, `4:5`, `1:1` | `$0` local render |
| **Paper-collage voiceover explainer (synced word-by-word to a recording)** | **Paper-Video** (`paper-video`) | `9:16`, `16:9`, `4:5`, `1:1` | `$0` local render |
| **Review/QA any MP4 before shipping** | **Video Review** (`video-review`) | Contact sheets + transcript + LUFS report | `$0` local |

## Universal Audio & Mastering Standards
- **Loudness target**: `-14 LUFS` integrated, true peak `<= -1.5 dBTP`.
- **Voiceover prep before avatar render**: trim dead leading/trailing silence tightly (every second bills USD); keep natural `0.18–0.24 s` pauses with subtle room tone (`-60 dBFS`) rather than harsh digital zero.
- **ASR QA**: verify generated or recorded speech with `video-studio/scripts/transcribe_footage.sh` (local Whisper or Cohere ASR) before rendering paid avatars.
- **9:16 safe zones**: keep burned-in captions and text clear of the top 14% and bottom 20%.
- **Spend guard**: NEVER call a paid render without first showing the free estimate and getting an explicit human yes.
