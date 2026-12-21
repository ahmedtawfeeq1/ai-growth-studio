---
name: onboarding-setup
description: Onboard any company into AI Growth Studio — audit missing gaps, collect brand/content/video/media-buying context, wire configs and templates, guide secret/API/MCP connector setup (Meta, TikTok, GA4, GTM, Clarity, Calendar, Customer.io, n8n, Odoo), and verify readiness across all 4 pillars.
---

# Onboarding Setup (`onboarding-setup`)

Use this skill whenever a user says *"onboard my company"*, *"set up this studio"*, *"configure for my brand"*, *"wire the missing gaps"*, or when `config/onboarding_status.json` shows `"onboarded": false`.

Your job is to take a blank clone of this repo and wire every gap so all 4 pillars are ready to produce:
1. **Creatives** (static posts, carousels, stories, briefs, trackers)
2. **Content (Text)** (posts, captions, ad copy, scripts in the brand's exact voice)
3. **Videos & Avatars** (talking-head presenters via HeyGen/Promoat, cloned VO, motion graphics, overlays, paper-collage explainers, freeform AI video)
4. **Media Buying & Connectors** (Meta Ads MCP/CLI, TikTok Ads/Social MCP, GA4, GTM, Clarity, PageSpeed, Calendar, Customer.io, n8n, Odoo)

> **Security Rule:** Never ask the user to paste API keys, tokens, or passwords into chat. Always tell them to put keys in `.env` or enter them into the macOS keychain via `npm run setup` / `npm run growth -- secret set <id>`. Check only for **presence** (never print values).

---

## Phase 0 — Silent Gap Audit (Before Asking Questions)

Inspect the workspace silently:
1. Read `config/onboarding_status.json`, `config/brand_brain.yaml`, `config/guardrails.json`, `config/tracking_schema.json`, and `connectors/ids.json`.
2. Read `video-studio/config/heygen.json` and `video-studio/config/voice.json`.
3. Check local binaries (exit status / version only): `node`, `python3`, `ffmpeg`, `ffprobe`, `whisper-cli`, `hyperframes`, `uvx`, Chrome/Chromium.
4. Check which key names are **non-empty** in `.env` (e.g., `grep -E '^[A-Z0-9_]+="?.+"?' .env | cut -d= -f1` — **never** print values).
5. Check which assets already exist in `creatives/brand/`, `creatives/presenter/`, `creatives/product_screens/`, `promoat-kit/01-selfies/`, and `promoat-kit/02-voice/`.

Present a concise **Gap Summary Table** (Ready / Missing / Skipped) across all 4 pillars, and ask whether the user wants to onboard **all 4 pillars** or start with a specific subset.

---

## Phase 1 — Structured Context Intake

Keep intake fast and painless: if the user gives a website URL, brand doc, or sample posts, extract what you can first and ask only for what is missing or needs confirmation. Group questions cleanly into short passes (don't dump 30 questions at once).

### Pass A — Core Brand & Product Truth
- Company name, localized name(s), and exact **TTS phonetic spellings** (critical for non-English brands so voice engines pronounce the name right)
- Website / web app / API URLs & primary/secondary CTAs
- One-line positioning, differentiators, core features/offers, and verified proof stats
- Primary ICP segments (verticals, pain points, hooks)
- Pricing policy & `never_claim` rules (claims/terms never allowed in public copy)
- Fictional demo brand name for privacy-safe mockups (default: `"Acme Studio"`)

### Pass B — Pillar 1: Creatives
- Theme mode (`dark` / `light`), primary & secondary hex colors, semantic ok/error colors
- Fonts (`display`, `body`, optional `rtl_display`) and text direction (`ltr` / `rtl`)
- File paths for transparent logos (`logo-white.png`, `logo-color.png`) and pre-redacted product screenshots
- Preferred aspect ratios (`4:5`, `1:1`, `9:16`, `16:9`) and creative ID prefix (default `CR-`)

### Pass C — Pillar 2: Content (Text)
- Operating language(s) & dialect/register (e.g., US B2B English, Egyptian business Arabic, Gulf Arabic)
- Speaker POV (`we` vs `I`) & reader address style
- Formatting preferences, emoji allowlist/denylist, and **banned phrases**
- Signature closing CTA block & required hashtags
- 1–3 sample reference posts (optional — used to calibrate rhythm & vocabulary)

### Pass D — Pillar 3: Videos & Avatars
- Which engines they want active:
  - **HeyGen v3** (talking-head presenter + optional Digital Twin motion driver + hybrid UI edits)
  - **Promoat** (vertical `9:16` talking-head, multi-scene, 2–3 person podcast, freeform clips)
  - **Fish Audio** (cloned or studio VO)
  - **Local `$0` engines** (`cinetic-studio`, `hyperframes`, `remotion-*`, `motion-reel`, `paper-video`)
- Presenter name, role, handle, and confirmation of **written consent** (`consent_on_file: true`) before any photo avatar or voice clone
- Local paths to presenter photos/selfies, clean voice clips (25s+), room/setting photo, or real reference footage
- Default aspect ratio, resolution (`1080p` / `768P`), and per-render USD spend cap

### Pass E — Pillar 4: Media Buying & MCP Connectors
- Active AI client tool(s): `claude-code`, `claude-desktop`, `antigravity`, `gemini`, `codex`
- Desired MCP connectors & profile(s):
  - `ads`: `meta-ads`, `tiktok-ads`, `tiktok-social`
  - `analytics`: `gtm`, `ga4`, `clarity`, `pagespeed`
  - `lifecycle`: `customerio`, `n8n`
  - `revenue`: `odoo`, `calendar`
- Canonical non-secret IDs: Meta ad account ID (without `act_`), dataset/pixel ID, Business Portfolio ID, Page/IG IDs; TikTok advertiser ID, identity handle, pixel ID; GTM container ID; GA4 property & measurement ID; CRM system & primary pipeline ID
- Currency & minor-unit multiplier (e.g., `USD` × `100`, `EUR` × `100`, `EGP` × `100`, `JPY` × `1`)
- Monthly cap, daily target, hard daily ceiling, max active Meta/TikTok campaigns
- Primary & secondary conversion optimization events (never raw `CONTACT` / `LINK_CLICKS`)
- CPA thresholds (`target_cpa`, `hold_cpa_max`, `pause_cpa_above`), `estimated_show_rate`, `max_budget_scale_step_pct`
- Timezone, weekly verdict day, and `no_human_prompt_days`

---

## Phase 2 — Automated Gap-Wiring

Write all confirmed values into the repository:
1. Update **`config/brand_brain.yaml`** (replace every `TODO:` placeholder with real brand context).
2. Update **`config/guardrails.json`** (currency, minor units, budgets, consolidation, events, thresholds, schedule, video cap).
3. Update **`config/tracking_schema.json`** (domains, cookies/prefixes, funnel event values, CRM stage names).
4. Update **`connectors/ids.json`** (all canonical non-secret account/pixel/container IDs, timezone, currency).
5. Update **`docs/creative_guides/01-VOICE-AND-CAPTIONS.md`** and **`02-BRAND-AND-VISUAL-STYLE.md`** with brand-specific rules (and copy sample reference posts to `creatives/scripts_bank/voice_references.md` if supplied).
6. Theme **`creatives/post_templates/_base.css`** (CSS custom properties + font imports) and update `YOUR BRAND` / `yourdomain.com` / `dir="ltr|rtl"` in all 4 HTML templates (`stat-card`, `screen-showcase`, `notification-on-screen`, `feature-spotlight`).
7. Update **`video-studio/templates/promo-ui/index.html`** and **`footage-overlay/index.html`** with brand name, presenter name, and role defaults.
8. Generate **`creatives/scripts_bank/ad_angles.md`** tailored to the company's real ICPs and hooks (5 distinct angles `E01`–`E05`).
9. Create starter `PAUSED` / `DISABLE` campaign drafts in **`campaigns/drafts/`** matching the user's currency, minor units, optimization events, and domains (remove or archive the `example_*.json` drafts once real drafts pass `npm run preflight`).
10. Copy any supplied logo/presenter/redacted-screen assets into `creatives/brand/`, `creatives/presenter/`, `creatives/product_screens/` (and `promoat-kit/` folders + `promoat-kit/tools/photo_map.json` + `01-selfies/EDIT-NOTE.txt` if Promoat is active).

---

## Phase 3 — Live Tooling, Secrets & MCP Connector Wiring

1. **`.env` for scripts & video APIs**: If `.env` does not exist, copy `.env.example` → `.env` and tell the user exactly which keys to fill in themselves (e.g., `HEYGEN_API_KEY`, `FISH_API_KEY`, `PROMOAT_KEY`, `PSI_API_KEY`).
2. **Read-only Video/Voice Auto-Discovery (FREE — `$0` spent)**:
   - If `HEYGEN_API_KEY` is present: run `python3 video-studio/scripts/heygen_v3.py status` and `looks` (after user provides `avatar_group_id` if blank) and populate `video-studio/config/heygen.json`.
   - If `FISH_API_KEY` is present: run `python3 video-studio/scripts/fish_vo.py --list-voices` and populate `video-studio/config/voice.json`.
   - If `PROMOAT_KEY` is present: run a read-only `GET /usage/summary`, `GET /characters`, and `GET /voices` (or guide `python3 promoat-kit/tools/setup.py --name ... --lang ...` once selfies + voice clips are in place).
3. **MCP Connector Wiring**:
   - Guide the user to run `npm run setup` (or `npm run growth -- connect <id> --client <tool>` for individual connectors).
   - Call out tool-specific notes:
     - **Meta Ads**: In Claude apps, add `https://mcp.facebook.com/ads` via `claude.ai → Settings → Connectors`. In Antigravity / Codex / Gemini CLI, generate an **EMPLOYEE-role** System User token (Admin-role tokens are rejected). Ensure **Ads MCP server** is enabled in Meta Business Suite → Settings → Integrations.
     - **TikTok Ads & Social**: Authenticate via browser OAuth (`tiktok-ads` lasts 30 days, `tiktok-social` lasts 1 year).
     - **GA4 / GTM**: Authenticate via Google OAuth (free Stape MCP servers).
     - **Clarity / n8n / Odoo**: Keys stored in macOS keychain via `npm run growth -- secret set <id>`.
     - **Tool limits**: Warn Antigravity (~100) and Codex (~128) users to pick focused profiles (`ads`, `analytics`, `lifecycle`, `revenue`) instead of `all` (TikTok Ads alone exposes ~400 tools).
4. **Local Toolchain Check**: For any missing binary (`ffmpeg`, `whisper-cli`, `hyperframes`, `uvx`, Chrome), print the exact single-line install command.

---

## Phase 4 — Verification & Handoff

Run all verification checks (see `references/readiness-checklist.md`):
1. `npm run preflight` — confirm **0 failures** on the company's draft payloads.
2. `npm run doctor` — confirm connected MCP servers are `ok` (or list exact remaining user sign-ins).
3. If Chrome is available, smoke-test rendering one themed template: `sh scripts/render_post.sh creatives/post_templates/stat-card/post.html` (and delete or keep the preview PNG as requested).
4. Update **`config/onboarding_status.json`**: set `"onboarded": true` when core configs are wired, set `"updated_at"` to today's ISO date, and record exact `status` (`ready` | `needs_action` | `skipped`) + remaining `gaps` per pillar.
5. Present a crisp **4-Pillar Readiness Table** plus **4 copy-paste starter prompts** — one for Creatives, one for Content, one for Videos/Avatars, and one for Media Buying!
