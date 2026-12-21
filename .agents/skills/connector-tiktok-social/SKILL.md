---
name: connector-tiktok-social
description: Read organic TikTok videos, comments, mentions, trends/hashtags, and Spark Ads authorization status. Covers connection, first calls, IDs, and read-only rules.
---

# TikTok Social Connector (Organic)

**Connect:** Remote MCP `https://business-api.tiktok.com/open_mcp/tt-ads-mcp-organic-social`. Run `npm run growth -- connect tiktok-social`; verify with `npm run doctor`. Sign-in lasts 1 year.

## First Calls
- Account/video list & insights (`account_user_post_list_get`, `account_user_benchmark_get`)
- Comments & mentions (`account_user_comment_list_get`, `account_user_mention_post_list_get`)
- Trend/hashtag/CML audio discovery (`discovery_search_recommend_get`, `discovery_cml_list_get`)

## IDs & Rules
- Read `connectors/ids.json → tiktok.identity`.
- Read-only by default. Never post, reply, hide comments, or authorize Spark Ads without a human yes.
- Cite connector name + query window for every number reported.
