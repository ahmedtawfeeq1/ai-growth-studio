---
name: official-tiktok-ads-and-social-mcp
description: Operate TikTok's official Ads MCP Server v1.3 (tiktok-ads) and TikTok Social MCP Server v1.3 (tiktok-social) for organic publishing, trend discovery, comment moderation, Spark Ads authorization, and Smart+ campaign management.
---

# Official TikTok Ads & Social MCP Skill (v1.3)

Reference docs: `docs/official_mcp_connectors/03_TIKTOK_ADS_MCP_SERVER_V1_3.md` and `docs/official_mcp_connectors/04_TIKTOK_SOCIAL_MCP_SERVER_V1_3.md`.

## 1. Auth & Rate Limits
- Connect: `npm run growth -- connect tiktok-ads` (30-day OAuth) and `npm run growth -- connect tiktok-social` (1-year OAuth).
- Global rate limit: **6 QPS per tool per user**.
- Upgraded Smart+ writes: wait **>= 5 seconds** between edits on the same ad.
- Always search the tool list first (`tiktok-ads` has ~400 tools).

## 2. Core Workflows
- **Trend Discovery & Organic Publishing (`tiktok-social`)**: Use `discovery_search_recommend_get`, `discovery_search`, `account_user_hashtag_suggestion_get`, and `discovery_cml_list_get` (cleared Commercial Music Library tracks). Require human yes before calling `account_user_post_publish`, `account_user_photo_publish`, or commenting.
- **Spark Ads Flywheel (`tiktok-social` → `tiktok-ads`)**: Identify winning organic posts via `account_user_post_recommend_get`, authorize with explicit human approval, verify Pixel binding (`bc_pixel_link_get`), run `npm run preflight`, and stage in `DISABLE` (paused) status.
- **Moderation & Listening**: Monitor comments and mentions, hide spam only with approval, and feed recurring buyer questions into `creatives/scripts_bank/`.
