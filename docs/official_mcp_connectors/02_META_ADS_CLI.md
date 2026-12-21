# Official Meta Ads CLI (`ads-cli`)

- **Official Overview URL**: `https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-cli/ads-cli-overview`
- **Official Get Started URL**: `https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-cli/ads-cli-get-started`
- **Ecosystem**: Meta Ads AI Connectors (Sibling to the [Meta Ads MCP Server](../../docs/official_mcp_connectors/01_META_ADS_MCP_SERVER.md))

---

## 1. What Is the Meta Ads CLI?

The **Meta Ads CLI** is Meta's official command-line interface under the **Ads AI Connectors** suite. While the **Meta Ads MCP Server** (`https://mcp.facebook.com/ads`) provides conversational tool calls over HTTP/SSE, the **Meta Ads CLI** gives developers, growth engineers, and AI coding agents (Claude Code, Antigravity, bash scripts, GitHub Actions) a deterministic terminal interface to the Meta Marketing API.

### Why Use Meta Ads CLI Alongside Meta Ads MCP Server?
| Capability | Meta Ads MCP Server (`https://mcp.facebook.com/ads`) | Meta Ads CLI (`ads-cli`) |
| :--- | :--- | :--- |
| **Primary Interface** | Natural-language MCP tool calls inside Claude / Antigravity | Terminal commands, shell scripts, Python/Node subprocesses, CI/CD |
| **Local File Uploads** | Remote HTTP endpoint (best for URLs or uploaded asset IDs) | **Direct local file uploads** (`creatives/rendered_ads_staging/video_deliverables/*.mp4`) |
| **Deterministic Batching** | Conversational turn-by-turn | Pipeable JSON output (`jq`) + batch manifest execution (`campaigns/drafts/*.json`) |
| **Pre-Execution Validation** | Guardrails at portfolio level | Easy to chain directly after `node scripts/preflight_safety_check.mjs` in a single shell pipeline |

---

## 2. Authentication & Setup

1. **Same Business Suite Guardrails**: Like the Ads MCP Server, the Meta Ads CLI respects the Business Portfolio permissions and spend limits configured in **Meta Business Suite > Settings > Integrations > Ads AI Connectors**.
2. **Browser OAuth Login or Token Auth**:
   - Authenticate interactively via browser OAuth login (`ads-cli auth login` / `meta ads auth login`), which opens Facebook's OAuth flow in your default browser and stores a local session token.
   - Or pass `META_SYSTEM_USER_TOKEN` and `META_AD_ACCOUNT_ID` from `.env` for headless CI/CD pipelines and automated kill-switch scripts.

---

## 3. Core Capabilities & Command Patterns

### A. Account, Pixel & Dataset Inspection
Inspect your ad accounts, Business Portfolios, and conversion datasets directly from the terminal:
```bash
# List accessible ad accounts and check account status & currency (account currency)
ads-cli account list --output json

# Inspect Meta Pixel & CAPI Dataset event match quality (EMQ) and recent server events
ads-cli dataset list --account-id $META_AD_ACCOUNT_ID --output json
ads-cli pixel stats --pixel-id $META_PIXEL_ID --output json
```

### B. Bulk Local Creative Uploads (Videos & Social Post Packs)
Upload rendered Remotion MP4s (`9:16`, `4:5`, `16:9`, `1:1`) and static carousel PNGs directly from `creatives/rendered_ads_staging/` and capture `video_id` / `image_hash`:
```bash
# Upload Your Company Arabic 9:16 Hero Reel for Angle 1 (E01_CORE_PAIN)
ads-cli creative upload-video \
  --account-id $META_AD_ACCOUNT_ID \
  --file creatives/rendered_staging/hero-9x16.mp4 \
  --title "Your Company_E01_2AM_Hero_9x16_AR" \
  --output json

# Upload static 4:5 carousel slide from 04-ads-revenue (Angle 2: High Ads Zero Sales)
ads-cli creative upload-image \
  --account-id $META_AD_ACCOUNT_ID \
  --file creatives/rendered_ads_staging/social_posts/04-ads-revenue/ar/slide-01.png \
  --output json
```

### C. Paused-First Campaign, Ad Set & Ad Staging
Create campaigns, ad sets, and ads deterministically from the staged JSON drafts in `campaigns/drafts/` **only after** `preflight_safety_check.mjs` succeeds:
```bash
# Chain preflight safety check -> CLI dry-run / paused creation
node scripts/preflight_safety_check.mjs && \
ads-cli campaign create \
  --account-id $META_AD_ACCOUNT_ID \
  --name "BRAND_ODAX_LEADS_CAPI_V1" \
  --objective OUTCOME_LEADS \
  --status PAUSED \
  --special-ad-categories "[]" \
  --output json
```

### D. Automated Reporting, Funnel Diagnostics & Kill-Switch Scripting
Query granular insights in JSON format and pipe into Python or `jq` for automated CPA/ROAS checks:
```bash
# Fetch last 7 days ad-level insights with video engagement and conversion breakdowns
ads-cli insights get \
  --account-id $META_AD_ACCOUNT_ID \
  --level ad \
  --date-preset last_7d \
  --fields "campaign_name,adset_name,ad_name,spend,impressions,inline_link_clicks,ctr,cpc,actions,action_values,video_p25_watched_actions,video_thruplay_watched_actions" \
  --output json > audits/latest_meta_ad_insights.json
```

---

## 4. Best Practices for Using Meta Ads CLI in AI Growth Studio

1. **Always Gate CLI Write Commands Behind `preflight_safety_check.mjs`**:
   - Never run `ads-cli campaign create`, `ads-cli adset create`, or `ads-cli adset update` without chaining `node scripts/preflight_safety_check.mjs && ...` first.
   - Verify that `daily_budget` is passed in your account currency minor units (`200000` = `your Lead campaign daily budget`, `65000` = `your secondary campaign daily budget`) and never exceeds `330000` (`your daily target`).
2. **Use `--status PAUSED` on Every Create Operation**:
   - Enforce `--status PAUSED` on all campaigns, ad sets, and ads. Store the returned IDs and preview URLs inside `campaigns/drafts/` for human review Sunday–Thursday.
3. **Use CLI for Local Asset Uploads, Then MCP or CLI for Insights & Iteration**:
   - Because all Your Company video deliverables (`creatives/rendered_ads_staging/video_deliverables/`) and social posts (`creatives/rendered_ads_staging/social_posts/`) live locally in this repository, use the CLI (or local file upload scripts) to push binary `.mp4` and `.png` files and record their `video_id` / `image_hash` in `creatives/rendered_ads_staging/staged_creatives_manifest.json`.
4. **Automate Emergency 24/7 Kill-Switches**:
   - While human ad launches are paused on `schedule.no_human_prompt_days` (`config/guardrails.json`), you can schedule a read + pause CLI job that automatically pauses any ad set spending `> your `pause_cpa_above` threshold` with `0` CAPI `Lead` (`Interested`) or `Schedule` (`Booking Meeting`) events.

