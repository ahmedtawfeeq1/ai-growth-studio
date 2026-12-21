# Official Ads & Social AI Connectors (`Meta` + `TikTok`)

This folder contains the complete architecture, tool catalogs, authentication guides, and Your Company operational playbooks for the **4 official Meta & TikTok AI connectors** wired into `ai-growth-studio`:

| # | Connector | Official Docs Source | Remote MCP URL / Interface | Auth Lifespan | Local Doc |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Meta Ads MCP Server** (`meta-ads`) | [Overview](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-overview) · [Get Started](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-get-started) | `https://mcp.facebook.com/ads` | Auto-refresh via OAuth 2.0 + PKCE | [01_META_ADS_MCP_SERVER.md](../../docs/official_mcp_connectors/01_META_ADS_MCP_SERVER.md) |
| **2** | **Meta Ads CLI** (`ads-cli`) | [Overview](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-cli/ads-cli-overview) · [Get Started](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-cli/ads-cli-get-started) | Terminal CLI (`ads-cli` / `meta ads`) | OAuth Session / System User Token | [02_META_ADS_CLI.md](../../docs/official_mcp_connectors/02_META_ADS_CLI.md) |
| **3** | **TikTok Ads MCP Server v1.3** (`tiktok-ads`) | [Overview](https://business-api.tiktok.com/portal/docs/tiktok-ads-mcp-server/v1.3) · [Tools (~400)](https://business-api.tiktok.com/portal/docs/available-tools-in-tiktok-for-business-mcp-server/v1.3) | `https://business-api.tiktok.com/open_mcp/tt-ads-mcp-layer` | **30 Days** (6 QPS/tool/user) | [03_TIKTOK_ADS_MCP_SERVER_V1_3.md](../../docs/official_mcp_connectors/03_TIKTOK_ADS_MCP_SERVER_V1_3.md) |
| **4** | **TikTok Social MCP Server v1.3** (`tiktok-social`) | [Overview](https://business-api.tiktok.com/portal/docs/tiktok-social-mcp-server/v1.3) · [Tools (38)](https://business-api.tiktok.com/portal/docs/available-tools-in-tiktok-social-mcp-server/v1.3) | `https://business-api.tiktok.com/open_mcp/tt-ads-mcp-organic-social` | **1 Year** (6 QPS/tool/user) | [04_TIKTOK_SOCIAL_MCP_SERVER_V1_3.md](../../docs/official_mcp_connectors/04_TIKTOK_SOCIAL_MCP_SERVER_V1_3.md) |

---

## One-Command Browser OAuth Login

All remote MCP servers are written into your own AI tool by `npm run growth -- setup` (see [connectors/README.md](../../connectors/README.md)); each person signs in with their own account.

```bash
# Authenticate all 3 MCP servers sequentially (Meta Ads -> TikTok Ads -> TikTok Social)
npm run mcp:login

# Or authenticate individually:
npm run mcp:login:meta           # Opens Facebook / Meta Business Suite OAuth
npm run mcp:login:tiktok-ads     # Opens TikTok Ads Manager OAuth (30-day session)
npm run mcp:login:tiktok-social  # Opens TikTok Business Account Organic OAuth (1-year session)
```

---

## Associated Agent Skills (`skills/`)

To ensure every AI agent session follows the exact API schemas, concurrency rules, and Your Company financial/privacy guardrails, two dedicated skills are bundled in this repository:

1. [`skills/official-meta-ads-connectors/SKILL.md`](../../skills/official-meta-ads-connectors/SKILL.md) — Playbook for combining the **Meta Ads MCP Server** (`https://mcp.facebook.com/ads`) and **Meta Ads CLI** (`ads-cli`) with your company's account currency minor-unit preflight check (`scripts/preflight_safety_check.mjs`), CAPI `Lead`/`Schedule` optimization, and 5 Andromeda creative angles.
2. [`skills/official-tiktok-ads-and-social-mcp/SKILL.md`](../../skills/official-tiktok-ads-and-social-mcp/SKILL.md) — Playbook for chaining the **TikTok Social MCP Server** (`tt-ads-mcp-organic-social`) with the **TikTok Ads MCP Server** (`tt-ads-mcp-layer`) for organic publishing, comment mining, trend discovery, Spark Ads authorization, and Upgraded Smart+ campaign execution.

