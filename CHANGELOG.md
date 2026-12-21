# Changelog

All notable changes to **AI Growth Studio** are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-21

### Added
- **Master Onboarding Skill (`onboarding-setup`)**: 5-phase guided setup auditing gaps, capturing brand/content/video/media-buying context, wiring configs and templates, checking local tools, guiding secrets & MCP connector setup, and verifying readiness across all 4 pillars.
- **Pillar 1 — Creatives**: `creative-producer` and `social-post-designer` skills, 4 customizable CSS-variable HTML post templates (`stat-card`, `screen-showcase`, `notification-on-screen`, `feature-spotlight`), portable 2x headless Chrome renderer (`scripts/render_post.sh`), CSV trackers (`creatives.csv`, `ads-map.csv`, `performance.csv`), and creative production guides.
- **Pillar 2 — Content (Text)**: `content-creation-engine` skill with evidence-based storytelling rules, post-type library, voice calibration template, and 5-angle ad matrix template (`creatives/scripts_bank/ad_angles_template.md`).
- **Pillar 3 — Videos, Motion Graphics & Avatars**:
  - Spend-guarded HeyGen v3 runner (`video-studio/scripts/heygen_v3.py`) + `presenter-heygen-pipeline` + official `heygen-avatar`, `heygen-video`, and `heygen-translate` skills.
  - Promoat starter kit (`promoat-kit/`) with CLI-parameterized `setup.py` and `photo_map.json`-driven `render.py` + `presenter-promoat-pipeline` + `promoat` skill.
  - Fish Audio voiceover CLI (`video-studio/scripts/fish_vo.py`), local footage probe/transcription (`probe_footage.sh`, `transcribe_footage.sh`, `cohere-asr`), and `video-review` QA skill.
  - Local `$0` video & motion-graphics engines: `cinetic-studio`, `hyperframes` (+ `hyperframes-cli`, `hyperframes-registry`, `media-use`, `reverse-any-video`, `style-sampling`, clean starter templates), `remotion-*` suite, `motion-reel`, and decoupled `paper-video`.
- **Pillar 4 — Media Buying & MCP Connectors**:
  - Universal MCP registry (`connectors/registry.json`) for 11 connectors across `ads`, `analytics`, `lifecycle`, and `revenue` profiles (`meta-ads`, `tiktok-ads`, `tiktok-social`, `gtm`, `ga4`, `clarity`, `pagespeed`, `calendar`, `customerio`, `n8n`, `odoo`).
  - Zero-dependency Node CLI (`bin/growth-studio.mjs`) with keychain-backed secret storage, multi-client setup (`claude-code`, `claude-desktop`, `antigravity`, `gemini`, `codex`), `doctor`, and doc generator.
  - Config-driven `scripts/preflight_safety_check.mjs` reading all guardrails from `config/guardrails.json`, plus example `PAUSED`/`DISABLE` Meta and TikTok drafts.
  - Decoupled media-buying playbooks, templates, official Meta/TikTok connector docs, and `connector-*` skills.
- **Repository Health & CI**: MIT `LICENSE`, `CONTRIBUTING.md`, `SECURITY.md`, GitHub Actions CI workflow (`.github/workflows/ci.yml`), issue/PR templates, and complete `README.md`.
