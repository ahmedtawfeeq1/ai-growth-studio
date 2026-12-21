---
name: connector-meta-ads
description: Read Meta (Facebook/Instagram) Ads data — spend, delivery, status, errors, activity logs, insights, and Pixel/dataset health — or connect the Meta Ads MCP. Read-only by default.
---

# Meta Ads Connector

**Connect:** Remote MCP `https://mcp.facebook.com/ads`. Claude apps: `claude.ai → Settings → Connectors`. Antigravity / Codex / Gemini CLI: **EMPLOYEE-role** System User token via `npm run growth -- connect meta-ads` (verify with `npm run doctor`).

## First Calls
- `ads_get_ad_entities` (ad level, date window) for spend & status
- `ads_get_errors` on live ad sets
- `ads_account_get_activity_logs` (last 24h: who / what / old → new)
- Insights tool (check MCP tool list), `level=ad`, window in `config/guardrails.json → schedule.timezone`

## IDs & Rules
- Read IDs from `connectors/ids.json → meta` (pass `adAccountId` **without** `act_`).
- Read-only by default. Never change budgets, status, or creatives without a human yes.
- Budgets/bids are in **minor units** (`config/guardrails.json → budget_guardrails.minor_unit_multiplier`). Run `npm run preflight` before any write.
- Cite connector name + query window for every number reported.
