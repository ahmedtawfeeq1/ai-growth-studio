---
name: presenter-promoat-pipeline
description: Make branded vertical 9:16 talking-head, multi-scene, podcast, or freeform AI marketing videos with the Promoat Partner API — brief, storyboard-first stills, credit quote, human approval, queue/poll, and draft handoff. Requires the `promoat` skill for full endpoint details.
---

# Promoat Video Production Pipeline

Use alongside the `promoat` skill (API endpoints, prices, limits). This skill enforces brand, privacy, and spend-safety guardrails from `AGENTS.md` and `config/brand_brain.yaml`.

## Hard Rules
1. **Quote before every paid call.** Run `POST /videos/estimate` (or `dry_run: true` for edits) first, show `credits_required` vs. `credits_balance`, get an explicit human yes, and pass `expected_credits` + a fresh `Idempotency-Key`.
2. **Secret stays in env.** Read `PROMOAT_KEY` from environment or gitignored `.env`. Never ask for it in chat, never print or commit it.
3. **Consent & privacy gate.** Use description-mode presenters unless written consent is recorded (`config/brand_brain.yaml → consent_on_file: true`). Use only redacted screens or your fictional demo brand in `scene_photos`.
4. **Storyboard before render (scene videos).** Generate free `POST /videos/scene-plan`, create low-quality storyboard stills (4 credits each), get human sign-off, pass approved stills as `scene_photos` / `first_frame_asset_id`, and render once.
5. **Respect review schedule.** Check `config/guardrails.json → schedule.no_human_prompt_days` before queuing review batches.
6. **Human sign-off before publishing.** Save every job's `video_url`, `poster_url`, quote, script, and IDs to `campaigns/drafts/promoat/YYYY-MM-DD-<angle>.json` (never write the API key).

## Workflow
1. **Brief**: Angle ID (from `creatives/scripts_bank/`), language, length (default `15 s`), fictional demo brand confirmation.
2. **Character**: Reuse `promoat-kit/tools/ids.json` or create via `POST /characters` (free). Inspect `sheet_image_url` before rendering video.
3. **Voice**: Prefer a free studio voice (`GET /voices/presets`) or a consented clone (first clone per account is free; confirm exact brand phonetic spellings).
4. **Script**: Spoken language matched to target length (`~35 words ≈ 15s`, `~60 words ≈ 25s`, `~95 words ≈ 40s`; stay under `~100 words` for non-Latin scripts). Hook in first 3 s; one CTA at the end.
5. **First frame (optional, cheaper)**: `POST /images/first-frame` (4 credits) locks the opening look and drops the 12-credit frame line.
6. **Quote → Confirm → Queue → Poll**: Use `promoat-kit/tools/render.py` or raw HTTP calls with `expected_credits` and `Idempotency-Key`.
7. **Review**: Run `video-review` on the downloaded MP4.
8. **Iterate cheaply**: Use `fix-scene` or `edit-script` (with `dry_run: true` quote first) instead of regenerating the entire video.
