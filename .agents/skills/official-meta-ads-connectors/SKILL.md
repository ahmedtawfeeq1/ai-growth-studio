---
name: official-meta-ads-connectors
description: Operate Meta's official Ads MCP Server (https://mcp.facebook.com/ads) and Meta Ads CLI (ads-cli) with minor-unit safety validation, CAPI optimization, and paused-first creative staging.
---

# Official Meta Ads Connectors Skill

Reference docs: `docs/official_mcp_connectors/01_META_ADS_MCP_SERVER.md` and `docs/official_mcp_connectors/02_META_ADS_CLI.md`.

## 1. Auth & Setup
- Claude apps: add `https://mcp.facebook.com/ads` via `claude.ai → Settings → Connectors`.
- Antigravity / Codex / Gemini CLI: run `npm run growth -- connect meta-ads` (requires an **EMPLOYEE-role** System User token — Admin-role tokens are rejected).
- Ensure **Ads MCP server** is enabled in Meta Business Suite → Settings → Integrations for your Business Portfolio (`connectors/ids.json → meta.businessId`).

## 2. Mandatory Pre-Write Safety Check
Before creating or updating any campaign, ad set, budget, or ad:
1. Stage payload JSON inside `campaigns/drafts/`.
2. Run `npm run preflight` (`node scripts/preflight_safety_check.mjs`) and verify **0 failures**:
   - Currency & minor-unit multiplier match `config/guardrails.json`
   - `status === "PAUSED"` on every campaign, ad set, and ad
   - Forbidden optimization events blocked (`CONTACT`, `MESSAGING_CONVERSATIONS_STARTED`, `LINK_CLICKS`)
   - 9:16 safe-zone margins & UTMs verified

## 3. Core Workflows
- **CAPI / Dataset Diagnostics**: Check `connectors/ids.json → meta.datasetId` for arriving `Lead`, `Schedule`, `CompleteRegistration`, `StartTrial`, and `Purchase` events (EMQ >= `7.5`).
- **Consolidated ODAX Staging**: Upload local assets from `creatives/rendered_staging/`, map each to an angle ID (`creatives/scripts_bank/`), stage in `PAUSED`, and share preview links for human review on working days.
- **Performance Audit**: Check Hook Rate (`>= 28%`), Hold Rate (`>= 12%`), Outbound CTR (`>= 1.2%`), LPV/Click (`>= 75%`), and CPA against `config/guardrails.json`.
