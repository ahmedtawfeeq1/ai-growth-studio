# Official Meta Ads MCP Server (`https://mcp.facebook.com/ads`)

- **Official Overview URL**: `https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-overview`
- **Official Get Started URL**: `https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-get-started`
- **Remote MCP Endpoint**: `https://mcp.facebook.com/ads`
- **OAuth Discovery Metadata**: `https://www.facebook.com/.well-known/oauth-authorization-server/ads`
- **Dynamic Client Registration**: `https://mcp.facebook.com/.well-known/register/ads`
- **Authentication Protocol**: OAuth 2.0 + PKCE (`S256`) browser popup login (`https://www.facebook.com/v27.0/dialog/oauth`) — **Zero manual access tokens required**.

---

## 1. What Is the Meta Ads MCP Server?

The **Meta Ads MCP Server** is Meta's official remote Model Context Protocol (MCP) connector under **Ads AI Connectors**. It allows AI coding and marketing agents (Claude Code, Antigravity, Cursor) to interact directly with the **Meta Marketing API v27.0+** using natural language and structured tool calls, authenticated via your normal Facebook / Meta Business Suite login in the browser.

### Why Your Company Uses This Over Manual Tokens
1. **Zero System-User Token Setup**: No need to create a Meta Developer App, configure system users, or paste `EAAB...` tokens into `.env` files just to connect your agent.
2. **Portfolio-Level Business Suite Guardrails**: Business Portfolio admins can restrict which ad accounts AI connectors can read/write and set spending caps directly inside **Meta Business Suite > Settings > Integrations > Ads MCP server**.
3. **Safe-by-Default Ad Creation**: Ads and campaigns created through the official Meta Ads MCP Server default to `PAUSED` (`ACTIVE` requires explicit confirmation or manual toggle), aligning with your company's **Paused-First Staging** rule.

---

## 2. Your Company Meta Business Portfolio & Enabled Ad Accounts

In [Meta Business Suite -> Settings -> Integrations -> Ads MCP server](https://business.facebook.com/latest/settings/ads_mcp_server), your Business Portfolio (ID in `connectors/ids.json → meta.businessId`) has **Ads MCP server** enabled with **7 of 7 Actions allowed** on both ad accounts:

| Ad Account Name | Ad Account ID | Graph API ID | MCP Actions Allowed | Primary Role |
| :--- | :--- | :--- | :--- | :--- |
| **Primary Ad Account** | `<META_AD_ACCOUNT_ID>` | `act_<META_AD_ACCOUNT_ID>` | `7 of 7` | Primary ad account (`config/guardrails.json`) |
| **Secondary Ad Account** | `<SECONDARY_AD_ACCOUNT_ID>` | `act_<SECONDARY_AD_ACCOUNT_ID>` | `7 of 7` | Optional secondary account |

---

## 3. How to Connect (Why `mcp-remote` DCR Fails & The 2 Official Paths)

### Why `npx mcp-remote https://mcp.facebook.com/ads` Fails Without a Header
When `mcp-remote` attempts unauthenticated Dynamic Client Registration against `https://mcp.facebook.com/.well-known/register/ads`, it sends `client_name: "MCP CLI Proxy"` and `redirect_uris: ["http://localhost:<port>/oauth/callback"]`. Meta's registration server rejects unwhitelisted CLI proxies with:
```json
{"error":"invalid_client_metadata","error_description":"Dynamic registration is not available for this client."}
```
because Meta's OAuth registration endpoint only whitelists web connectors (such as `claude.ai/api/mcp/auth_callback` and ChatGPT web) while supporting `Authorization: Bearer <TOKEN>` headers (`"bearer_methods_supported": ["header"]` in `https://mcp.facebook.com/.well-known/oauth-protected-resource/ads`) for local IDE/CLI connections.

### Path A: Local IDEs (Antigravity / Cursor / Claude Code) via Bearer Header to `https://mcp.facebook.com/ads`
1. Open [Meta Business Suite -> System Users (your Business Portfolio)](https://business.facebook.com/latest/settings/system_users) (right in the left sidebar under **Users -> System users**).
2. Select or create a System User, click **Assign assets**, and enable your assigned ad account(s).
3. Click **Generate new token** and select scopes:
   - `ads_management`, `ads_read`, `business_management`, `catalog_management`, `pages_show_list`, `pages_manage_ads`
4. Save the token in `.env` as `META_SYSTEM_USER_TOKEN="EAAB..."` and run:
   ```bash
   npm run login:meta
   ```
   Or configure `.mcp.json` / `~/.gemini/config/mcp_config.json` with the Bearer header:
   ```json
   {
     "mcpServers": {
       "meta-ads": {
         "command": "npx",
         "args": [
           "-y",
           "mcp-remote",
           "https://mcp.facebook.com/ads",
           "--header",
           "Authorization: Bearer ${META_SYSTEM_USER_TOKEN}"
         ]
       }
     }
   }
   ```

### Path B: 1-Click Browser OAuth in Claude.ai Web / Desktop
1. Open [Claude Connectors (`https://claude.ai/settings/connectors`)](https://claude.ai/settings/connectors).
2. Click **Add custom connector** and enter `https://mcp.facebook.com/ads`.
3. Click **Connect** — because `https://claude.ai/api/mcp/auth_callback` is whitelisted on Meta's OAuth server, Facebook's login popup opens immediately and connects your your ad account account in one click.

### Granted OAuth Scopes
- `ads_management` & `ads_read` — Read insights and create/update campaigns, ad sets, ads, and creatives.
- `business_management` — Discover Business Portfolios, pixels, datasets, and ad accounts.
- `catalog_management` — Inspect and manage product catalogs.
- `pages_show_list` & `pages_manage_ads` — Bind your Facebook Page and messaging number (if used) to ads.
- `instagram_basic` & `instagram_branded_content_ads_brand` — Bind your Instagram actor ID for Reels/Stories placements.
- `ads_mcp_management` — Official MCP session & guardrail enforcement scope.

---

## 4. What Can Be Achieved (Capabilities & ~29 Official Tools)

The official Meta Ads MCP Server exposes **~29 native tools** across 6 operational domains:

### A. Account Discovery & Signals / Dataset Diagnostics
- **What you can do**:
  - List accessible Business Portfolios, Ad Accounts (`act_...`), Pages, Instagram actors, and WhatsApp Business numbers.
  - Inspect **Datasets & Pixels** (`Meta Pixel + Conversions API`), verify whether server-side CAPI events (`Lead`, `Schedule`, `StartTrial`, `Purchase`) are being received, check Event Match Quality (EMQ), and diagnose browser/server deduplication (`event_id`).
- **Your Company Use Case**: Verify that `your CAPI webhook bridge` webhooks from `api.yourdomain.com` are registering `Lead` (when a lead moves to a qualified CRM stage) and `Schedule` (when a demo is booked) with EMQ >= 7.5 before turning on ad spend.

### B. Campaign, Ad Set & Ad Management (ODAX)
- **What you can do**:
  - Create, inspect, duplicate, pause, or update **ODAX (Outcome-Driven Ad Experiences)** campaigns (`OUTCOME_LEADS`, `OUTCOME_SALES`, `OUTCOME_ENGAGEMENT`, `OUTCOME_AWARENESS`, `OUTCOME_TRAFFIC`, `OUTCOME_APP_PROMOTION`).
  - Configure Ad Sets with **Advantage+ Audience**, custom/lookalike audiences, geo-targeting (`EG`, `SA`, `AE`, `KW`, `QA`), placement controls, optimization goals (`OFFSITE_CONVERSIONS`, `LEAD_GENERATION`, `CONVERSATIONS`), and budgets.
  - Upload images/videos, build Ad Creatives (`object_story_spec`, `asset_feed_spec`), and assemble Ads in `PAUSED` status.
- **Your Company Use Case**: Stage your company's 2 consolidated ODAX campaigns (`BRAND_ODAX_LEADS_CAPI_V1` at `your Lead campaign daily budget` and `BRAND_ODAX_TRIAL_RETARGET_V1` at `your secondary campaign daily budget`) mapped to the 5 **Meta Andromeda Entity IDs** (`E01`–`E05`).

### C. Granular Performance Reporting & Creative Fatigue Insights
- **What you can do**:
  - Query multi-dimensional performance metrics (`spend`, `impressions`, `reach`, `frequency`, `cpm`, `clicks`, `inline_link_clicks`, `ctr`, `cpc`, `actions`, `action_values`, `purchase_roas`, `video_p25_watched_actions`, `video_thruplay_watched_actions`, `quality_ranking`, `engagement_rate_ranking`, `conversion_rate_ranking`).
  - Break down results by `age`, `gender`, `country`, `region`, `publisher_platform`, `platform_position` (Reels vs. Feed vs. Stories), `device_platform`, or hourly/daily time increments.
- **Your Company Use Case**: Calculate **Hook Rate** (`3-sec video views / impressions >= 30%`), **Hold Rate** (`ThruPlay / 3-sec views >= 25%`), **LPV Connectivity Rate** (`landing_page_views / inline_link_clicks >= 75%`), and **Cost per Qualified Lead (`Interested`)**.

### D. Audience & Catalog Management
- **What you can do**:
  - Create and inspect Website Custom Audiences (`yourdomain.com` 30-day visitors, `/pricing` viewers), Video View Engagement Audiences (50%+ watchers of `your-hero-video`), Customer List Audiences, and Lookalike Audiences (1%–3% in your target markets).
  - Manage catalogs and product sets for dynamic retargeting.

### E. Experiments & A/B Testing
- **What you can do**:
  - Set up and read results from **A/B Split Tests** and **Conversion Lift Studies** to compare creative angles (e.g., `E01_CORE_PAIN` vs. `E04_VISIBILITY_CONTROL`) or optimization events (`Lead` vs. `Schedule`) with statistical confidence.

### F. Activity Logs & Delivery Troubleshooting
- **What you can do**:
  - Pull account change history (who changed budgets, paused ads, or edited targeting and when) to audit past media-buyer errors.
  - Diagnose ad rejections, `Learning Limited` status, audience overlap, and auction competition issues.

---

## 5. Best Practices & Your Company Guardrails for Meta Ads MCP

1. **Always Run the Preflight Minor-Unit Check First**:
   - The Meta Marketing API expresses your account currency budgets in **minor units (piastres)** where `1,000 account currency = 100000`.
   - Before instructing the agent to push any campaign/ad set payload via `meta-ads` MCP, run:
     ```bash
     npm run preflight
     ```
2. **Never Optimize Sales/Lead Campaigns for Raw WhatsApp `Contact`**:
   - Optimizing Click-to-WhatsApp (`yourdomain.com/contact`) for `Conversations` or `Link Clicks` trains Meta to find cheap clickers who never buy.
   - Always set `optimization_goal: "OFFSITE_CONVERSIONS"` targeting CAPI `Lead` (`Interested` stage in Your Company pipeline) or `Schedule` (`Booking Meeting` stage).
3. **Feed Meta Andromeda Distinct Creative Concepts, Not Micro-Targets**:
   - Keep targeting broad (`Advantage+ Audience` in your target markets from `config/brand_brain.yaml`) and supply distinct video/static angles from `creatives/rendered_staging/` (`E01` to `E05`).
4. **Consolidate Budget Into <= 2 Meta Campaigns**:
   - Do not split `2,your secondary campaign daily budget` across 6+ ad sets. Maintain **1 B2B Direct Demo/Qualified-Lead Campaign** and **1 Self-Serve/Retargeting Campaign** so each exits the learning phase (>= 50 optimization events/week).
5. **Respect Paused-First Staging & Sacred Schedule**:
   - Every campaign/ad set/ad created via MCP must start `PAUSED`, save its payload to `campaigns/drafts/`, and wait for human approval **Sunday–Thursday** (never prompt for manual ad launches on Fridays or Saturdays, `Africa/Cairo` time).
