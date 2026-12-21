# Onboarding Readiness Checklist

Use this checklist in Phase 4 of `onboarding-setup` before declaring a pillar `ready`.

## Pillar 1 — Creatives (`ready` when all checked)
- [ ] `config/brand_brain.yaml → visual_identity` filled (colors, fonts, direction, logos)
- [ ] `creatives/post_templates/_base.css` and HTML templates themed to brand
- [ ] `creatives/brand/` has logos (or user explicitly chose text wordmark)
- [ ] `creatives/product_screens/` contains only pre-redacted or fictional demo screens
- [ ] `sh scripts/render_post.sh creatives/post_templates/stat-card/post.html` verified (if Chrome installed)

## Pillar 2 — Content (`ready` when all checked)
- [ ] `config/brand_brain.yaml → voice_and_content` & `product_truth` filled
- [ ] Signature ending CTA block, hashtags, and banned phrases configured
- [ ] `creatives/scripts_bank/ad_angles.md` generated with 5 distinct angles (`E01`–`E05`)
- [ ] `docs/creative_guides/01-VOICE-AND-CAPTIONS.md` reflects company rules

## Pillar 3 — Videos & Avatars (`ready` when active tracks verified)
- [ ] Desired engines selected (`heygen`, `promoat`, `cinetic`, `hyperframes`, `remotion`, `motion-reel`, `paper-video`)
- [ ] Written consent recorded (`consent_on_file: true`) if cloning any real person's face/voice
- [ ] `video-studio/config/heygen.json` populated (if HeyGen selected) & `status` verified free
- [ ] `video-studio/config/voice.json` populated (if Fish Audio selected) & `--list-voices` verified free
- [ ] `promoat-kit/tools/photo_map.json` / `ids.json` ready (if Promoat selected)
- [ ] `video-studio/templates/*/index.html` updated with brand & presenter defaults
- [ ] Local toolchain checked (`ffmpeg`, `ffprobe`, `whisper-cli`, `hyperframes`, `node >= 20`, `python3 >= 3.10`)

## Pillar 4 — Media Buying & Connectors (`ready` when all checked)
- [ ] `config/guardrails.json` updated (currency, minor units, caps, events, thresholds, schedule)
- [ ] `config/tracking_schema.json` updated with company domains & funnel events
- [ ] `connectors/ids.json` populated with canonical non-secret account IDs
- [ ] `npm run preflight` exits 0 on `campaigns/drafts/`
- [ ] `npm run doctor` verified for every chosen MCP connector (`ok`, or exact remaining login steps documented)
