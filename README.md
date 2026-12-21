# AI Growth Studio

**Company-agnostic, self-contained AI studio for Creatives, Text Content, Videos & Avatars, and Media Buying with MCP Connectors.**

Works in **Claude Code, Claude Desktop, Antigravity, Codex, Gemini CLI, and Cursor**. Drop it into any business, run the **`onboarding-setup`** skill once, and your entire growth engine is wired to your brand, voice, presenters, ad accounts, and analytics.

---

## Quick Start (3 Steps)

### 1. Clone & install nothing (Node 20+ stdlib CLI)
```bash
git clone <your-repo-url> ai-growth-studio
cd ai-growth-studio
cp .env.example .env   # add only the API keys you use (video/voice/scripts)
```

### 2. Onboard your company (AI-guided)
Open this folder in your AI agent tool (Claude Code, Antigravity, Codex, Gemini CLI, or Cursor) and say:

> **Onboard my company** (or invoke the `onboarding-setup` skill)

The skill audits what's missing, asks for your brand/content/video/media-buying context, and wires:
- `config/brand_brain.yaml` — brand identity, product truth, voice, ICPs, privacy rules
- `config/guardrails.json` — currency, minor units, spend caps, optimization events, review schedule
- `config/tracking_schema.json` — funnel & CAPI/Events API mapping
- `connectors/ids.json` — your Meta, TikTok, GA4, GTM, and CRM IDs
- `creatives/post_templates/` & `video-studio/templates/` — themed to your brand & presenter
- `video-studio/config/` & `promoat-kit/` — HeyGen, Fish Audio & Promoat settings
- `campaigns/drafts/` — paused-first starter campaign drafts

### 3. Connect MCP servers & verify
```bash
npm run setup      # choose your AI tool + profile (ads, analytics, lifecycle, revenue, all)
npm run doctor     # check every connector ✔ or see the exact fix
npm run preflight  # verify staged campaign drafts against config/guardrails.json
npm test           # run CLI & registry tests
```

---

## What's Inside

```text
ai-growth-studio/
├── AGENTS.md / CLAUDE.md / GEMINI.md   # Master rules & universal guardrails
├── config/
│   ├── brand_brain.yaml                # Brand, voice, product truth, ICPs & privacy rules
│   ├── guardrails.json                 # Machine-readable budget, safety & KPI guardrails
│   ├── tracking_schema.json            # Cross-domain & CAPI/Events API event mapping
│   └── onboarding_status.json          # Tracks readiness across all 4 pillars
├── connectors/
│   ├── registry.json                   # Universal MCP connectors (Meta, TikTok, GA4, GTM, Clarity, Calendar, Customer.io, n8n, Odoo)
│   ├── ids.json                        # Your canonical account/pixel/container IDs
│   └── README.md                       # Auto-generated connector matrix (`npm run growth -- docs`)
├── bin/growth-studio.mjs & lib/        # Zero-dependency Node CLI for setup/connect/doctor/keychain
├── .agents/skills/                     # 100% self-contained skills (symlinked at .claude/skills)
│   ├── onboarding-setup/               # Master onboarding skill for all 4 pillars
│   ├── creative-producer/, social-post-designer/, content-creation-engine/
│   ├── presenter-heygen-pipeline/, presenter-promoat-pipeline/, heygen-*, promoat/, video-review/
│   ├── cinetic-studio/, hyperframes*, media-use/, reverse-any-video/, style-sampling/
│   ├── remotion-*/, motion-reel/, paper-video/
│   ├── media-buyer/, daily-health-check/, two-day-performance-review/, weekly-verdict/
│   ├── official-meta-ads-connectors/, official-tiktok-ads-and-social-mcp/
│   └── connector-*/                    # One skill per MCP connector
├── creatives/                          # Post HTML/CSS templates, brand/presenter/screen slots, scripts bank, CSV trackers
├── video-studio/                       # HeyGen v3, Fish Audio VO, Whisper/Cohere ASR, HyperFrames templates
├── promoat-kit/                        # Promoat starter kit for 9:16 talking-head & scene videos
├── media-buying/                       # Daily / 2-day / weekly playbooks & report templates
├── campaigns/drafts/                   # Paused-first example Meta & TikTok campaign JSON drafts
├── docs/                               # Creative guides, video production playbook & official MCP connector docs
├── scripts/                            # Preflight safety check & Chrome HTML->PNG post renderer
└── test/                               # Node test suite for CLI, registry, doctor & setup
```

---

## Core Safety Rules
- All connectors are **read-only by default**.
- All campaign drafts default to **`PAUSED`** (Meta) / **`DISABLE`** (TikTok).
- Every paid video/voice/image API call requires a **free estimate + explicit approval** first.
- Secrets never live in chat or git — MCP tokens are stored in your macOS keychain.
