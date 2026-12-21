# AI Growth Studio

**A self-contained, company-agnostic AI studio for Creatives, Text Content, Videos & Avatars, and MCP-Powered Media Buying.**

[![CI](https://github.com/ahmedtawfeeq1/ai-growth-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/ahmedtawfeeq1/ai-growth-studio/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-4F46E5.svg)](LICENSE)
[![Node >=20](https://img.shields.io/badge/Node-%3E%3D20-339933.svg)](package.json)
[![Agent Skills: 43](https://img.shields.io/badge/Agent%20Skills-43-0EA5E9.svg)](.agents/skills/README.md)
[![MCP Connectors: 11](https://img.shields.io/badge/MCP%20Connectors-11-F59E0B.svg)](connectors/README.md)
[![Use This Template](https://img.shields.io/badge/GitHub-Template%20Repo-181717.svg?logo=github)](https://github.com/ahmedtawfeeq1/ai-growth-studio/generate)

Works out of the box in **Claude Code**, **Claude Desktop**, **Antigravity**, **Codex**, **Gemini CLI**, and **Cursor**. Fork or use this template for any company, run the built-in **`onboarding-setup`** skill once, and your AI agent wires your brand, voice, presenter avatars, ad accounts, analytics, and safety guardrails automatically.

---

## Architecture

```mermaid
flowchart LR
    U["New Company"] --> OB["onboarding-setup skill"]
    OB --> CFG["config/ + connectors/ids.json"]
    CFG --> P1["1. Creatives<br/>HTML→PNG · Briefs · CR-ID Trackers"]
    CFG --> P2["2. Content (Text)<br/>Voice Engine · Angles · Captions"]
    CFG --> P3["3. Videos & Avatars<br/>HeyGen · Promoat · Fish Audio<br/>Cinetic · HyperFrames · Remotion<br/>Motion-Reel · Paper-Video"]
    CFG --> P4["4. Media Buying & MCP<br/>Meta · TikTok · GA4 · GTM<br/>Clarity · Calendar · Customer.io · n8n · Odoo"]
```

---

## Quick Start (3 Steps)

### 1. Create your copy from this template
Click **Use this template** on GitHub, or clone directly:

```bash
git clone https://github.com/ahmedtawfeeq1/ai-growth-studio.git
cd ai-growth-studio
cp .env.example .env   # add only the API keys you use (video/voice/scripts)
```

### 2. Run the guided onboarding skill
Open this folder in your AI tool (**Claude Code**, **Antigravity**, **Codex**, **Gemini CLI**, or **Cursor**) and say:

> **Onboard my company** (or invoke the `onboarding-setup` skill)

The agent silently audits what's missing, asks for your brand/content/video/media-buying context, and wires:
- `config/brand_brain.yaml` — positioning, visual identity, voice, product facts, ICPs, privacy rules
- `config/guardrails.json` — currency, minor units, spend caps, optimization events, CPA thresholds, review schedule
- `config/tracking_schema.json` — cross-domain & CAPI/Events API event mapping
- `connectors/ids.json` — canonical non-secret account, pixel, container & CRM IDs
- `creatives/post_templates/` & `video-studio/templates/` — themed to your brand & presenter
- `video-studio/config/` & `promoat-kit/` — HeyGen v3, Fish Audio & Promoat settings
- `campaigns/drafts/` — paused-first starter campaign drafts

### 3. Wire MCP connectors & verify
```bash
npm run setup      # interactive setup: pick your AI tool + connector profile
npm run doctor     # check every connector (✔ ok or exact fix command)
npm run preflight  # validate campaign drafts against config/guardrails.json
npm test           # run CLI, registry, skill-hygiene & safety test suite
```

---

## The Four Pillars

| Pillar | What You Can Build | Core Tooling & Workflows |
| :--- | :--- | :--- |
| **1. Creatives** | Branded static posts (`4:5`, `1:1`), stories (`9:16`), carousels, ad briefs, creative trackers | CSS-variable HTML templates (`stat-card`, `screen-showcase`, `notification-on-screen`, `feature-spotlight`), 2× headless Chrome renderer (`scripts/render_post.sh`), `creatives/trackers/*.csv` |
| **2. Content (Text)** | High-converting social posts, captions, use-case stories, launches, checklists, ad scripts | Evidence-based `content-creation-engine` skill reading voice, register, POV, banned phrases, and CTA blocks from `config/brand_brain.yaml` + 5-angle ad matrix |
| **3. Videos & Avatars** | AI presenter talking-heads, multi-scene & freeform AI clips, cloned VO, motion graphics, overlays, paper-collage explainers | **Paid APIs (spend-guarded):** HeyGen v3 (`heygen_v3.py`), Promoat (`promoat-kit/`), Fish Audio (`fish_vo.py`) · **Local `$0`:** Cinetic v3, HyperFrames, Remotion, Motion-Reel, Paper-Video, Whisper/Cohere ASR, `video-review` |
| **4. Media Buying & Connectors** | Daily health checks, 2-day attribution reviews, weekly pause/hold/scale verdicts, paused campaign staging | Zero-dependency Node CLI (`bin/growth-studio.mjs`), macOS keychain secrets, config-driven `preflight_safety_check.mjs`, official Meta & TikTok MCP docs, 11 `connector-*` skills |

See [docs/video_guides/VIDEO_PRODUCTION_PLAYBOOK.md](docs/video_guides/VIDEO_PRODUCTION_PLAYBOOK.md) to pick the right video engine for each project.

---

## Supported AI Clients & Connector Profiles

| AI Client | Config Format | Recommended Profiles | Notes |
| :--- | :--- | :--- | :--- |
| **Claude Code** | `claude mcp` + `claude.ai` connectors | `all` | Loads tools on demand; best client for connecting all 11 servers |
| **Claude Desktop** | `claude_desktop_config.json` (`mcp-remote`) | `all` / focused | Uses `claude.ai` connectors for OAuth where supported |
| **Antigravity** | `~/.gemini/config/mcp_config.json` | `ads`, `analytics`, `lifecycle`, `revenue` | ~100 tool limit (`tiktok-ads` alone exposes ~400 tools); Meta requires an `EMPLOYEE` System User token |
| **Codex** | `~/.codex/config.toml` | Focused profiles | ~128 tool limit; Meta requires an `EMPLOYEE` System User token |
| **Gemini CLI** | `~/.gemini/settings.json` | Focused profiles | Automatic HTTP OAuth for remote MCP servers; Meta requires an `EMPLOYEE` System User token |

**Profiles** (defined in [connectors/registry.json](connectors/registry.json)):
- `ads` — `meta-ads`, `tiktok-ads`, `tiktok-social`
- `analytics` — `gtm`, `ga4`, `clarity`, `pagespeed`
- `lifecycle` — `customerio`, `n8n`
- `revenue` — `odoo`, `calendar`

Full matrix (auto-generated by `npm run growth -- docs`): [connectors/README.md](connectors/README.md).

---

## Complete Skills Index (43 Skills)

All skills follow the Agent Skills standard under [`.agents/skills/`](.agents/skills/README.md) (symlinked at `.claude/skills` for Claude Code).

| Category | Skills |
| :--- | :--- |
| **Onboarding (1)** | `onboarding-setup` |
| **Creatives (2)** | `creative-producer`, `social-post-designer` |
| **Content / Text (1)** | `content-creation-engine` |
| **Presenter, Avatar & Voice (7)** | `presenter-heygen-pipeline`, `presenter-promoat-pipeline`, `heygen-avatar`, `heygen-video`, `heygen-translate`, `promoat`, `video-review` |
| **Motion Graphics & Local Video (15)** | `cinetic-studio`, `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `reverse-any-video`, `style-sampling`, `remotion-best-practices`, `remotion-captions`, `remotion-elements`, `remotion-markup`, `remotion-multimedia`, `remotion-render`, `motion-reel`, `paper-video` |
| **Media Buying & Playbooks (6)** | `media-buyer`, `daily-health-check`, `two-day-performance-review`, `weekly-verdict`, `official-meta-ads-connectors`, `official-tiktok-ads-and-social-mcp` |
| **MCP Connectors (11)** | `connector-meta-ads`, `connector-tiktok-ads`, `connector-tiktok-social`, `connector-ga4`, `connector-gtm`, `connector-clarity`, `connector-pagespeed`, `connector-calendar`, `connector-customerio`, `connector-n8n`, `connector-odoo` |

---

## Prerequisites

- **Core (required):** Node.js `>= 20`, Python `>= 3.10`, Git
- **Local MCP connectors using `uvx` (optional, e.g., Odoo):** [`uv`](https://docs.astral.sh/uv/) (`brew install uv`)
- **Static post rendering (`scripts/render_post.sh`):** Google Chrome or Chromium
- **Local video & audio stack (optional):** `ffmpeg` / `ffprobe`, `whisper-cli` (`whisper.cpp`), [`hyperframes`](https://hyperframes.studio/) CLI (Node `>= 22`), Playwright Chromium (for `motion-reel` & `paper-video`), Python packages for `cinetic-studio` (`skia-python`, `uharfbuzz`, `opencv-python`, `numpy`, `scipy`, `pillow`, `soundfile`)

---

## Universal Safety, Privacy & Spend Guardrails

1. **Read-Only Connectors by Default** — No agent writes to live ad accounts, GTM, n8n, Customer.io, Odoo, or public social channels without an explicit human yes.
2. **Paused-First Campaign Staging** — Every draft must use `PAUSED` (Meta) or `DISABLE` (TikTok) and pass `npm run preflight` against `config/guardrails.json`.
3. **Minor-Unit Currency Protection** — Enforces integer minor-unit multipliers (e.g., `100` cents/piastres = `1.00`) to prevent 100× overspend bugs.
4. **No Vanity Optimization** — Blocks optimizing sales/lead campaigns for raw `CONTACT`, `MESSAGING_CONVERSATIONS_STARTED`, or `LINK_CLICKS`.
5. **Spend-Guarded Video & Voice APIs** — Always runs a free estimate/dry-run first (`heygen_v3.py estimate`, Promoat `POST /videos/estimate` or `dry_run: true`), requires explicit human approval of the exact cap, and passes an `Idempotency-Key`.
6. **Secret Hygiene** — MCP credentials live in the macOS keychain (`ai-growth-studio` service); `.env` is gitignored; agents never ask you to paste keys in chat.
7. **Privacy Gate** — Strictly redacted screenshots and fictional demo brands in all templates, mockups, and prompts.

Read [SECURITY.md](SECURITY.md) for the full policy.

---

## Repository Structure

```text
ai-growth-studio/
├── AGENTS.md / CLAUDE.md / GEMINI.md   # Master rules & universal guardrails
├── config/                             # brand_brain.yaml, guardrails.json, tracking_schema.json, onboarding_status.json
├── connectors/                         # registry.json, ids.json, auto-generated README.md
├── bin/growth-studio.mjs & lib/        # Zero-dependency Node CLI (setup, connect, secret, doctor, docs)
├── .agents/skills/                     # 43 self-contained skills (symlinked at .claude/skills)
├── creatives/                          # Post HTML/CSS templates, brand/presenter/screen slots, scripts_bank, CSV trackers
├── video-studio/                       # HeyGen v3, Fish Audio VO, Whisper/Cohere ASR, HyperFrames templates
├── promoat-kit/                        # Promoat starter kit (9:16 talking-head & scene videos)
├── media-buying/                       # Daily / 2-day / weekly playbooks, creative brief & monthly plan templates
├── campaigns/drafts/                   # Paused-first example Meta & TikTok campaign drafts
├── docs/                               # Creative guides, video production playbook & official MCP connector docs
├── scripts/                            # preflight_safety_check.mjs & render_post.sh
├── test/                               # 79-test Node test suite
└── .github/                            # CI workflow, issue templates & PR template
```

---

## Contributing, Security & License

- Contributions welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).
- Release history — see [CHANGELOG.md](CHANGELOG.md).
- Security & secret handling — see [SECURITY.md](SECURITY.md).
- Released under the [MIT License](LICENSE).
