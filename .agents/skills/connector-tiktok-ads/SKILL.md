---
name: connector-tiktok-ads
description: Read TikTok Ads spend, delivery, campaign/ad group/ad status, balance, reports, and pixel/events. Covers connection, first calls, IDs, and read-only rules.
---

# TikTok Ads Connector

**Connect:** Remote MCP `https://business-api.tiktok.com/open_mcp/tt-ads-mcp-layer`. Run `npm run growth -- connect tiktok-ads`; verify with `npm run doctor`. Sign-in lasts 30 days.

## First Calls
- Search the tool list first (~400 tools).
- `advertiser_info_get` (balance, status)
- `smart_plus_campaign_get` / campaign & ad group getters
- `report_integrated_get` (spend, impressions, clicks, conversions by day/ad)

## IDs & Rules
- Read `connectors/ids.json → tiktok.advertiserId` and `pixelId`.
- Read-only by default. Never create/update/delete campaigns without a human yes.
- Respect 6 QPS per tool per user and >= 5s between writes on the same Upgraded Smart+ ad.
- Cite connector name + query window for every number reported.
