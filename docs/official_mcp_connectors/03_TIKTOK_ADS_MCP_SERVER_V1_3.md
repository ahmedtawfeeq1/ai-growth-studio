# Official TikTok for Business Ads MCP Server v1.3 (`tiktok-ads`)

- **Official Overview URL**: `https://business-api.tiktok.com/portal/docs/tiktok-ads-mcp-server/v1.3`
- **Connection Guide**: `https://business-api.tiktok.com/portal/docs/how-to-connect-to-tiktok-for-business-mcp-server/v1.3`
- **Available Tools Reference (~400 Tools)**: `https://business-api.tiktok.com/portal/docs/available-tools-in-tiktok-for-business-mcp-server/v1.3`
- **Progressive Disclosure Endpoint (Recommended Default — ~40 core tools + on-demand discovery)**: `https://business-api.tiktok.com/open_mcp/tt-ads-mcp-layer`
- **Full Disclosure Endpoint (~400 tools loaded upfront)**: `https://business-api.tiktok.com/open_mcp/tt-ads-mcp-flat`
- **Authentication Protocol**: OAuth 2.0 browser login via TikTok Ads Manager (Authorization valid for **30 days**; Rate limit: **6 QPS per tool per user**)

---

## 1. What Is the TikTok for Business Ads MCP Server?

The **TikTok for Business MCP Server** is TikTok's official remote Model Context Protocol connector wrapping the **TikTok Marketing API v1.3** (~400 tools). It allows AI agents (Claude Code, Antigravity, Cursor, ChatGPT) to inspect ad accounts, build and manage **Upgraded Smart+ Campaigns** and standard campaigns, manage **Business Center** assets and **Pixels / Events API**, configure **DMP Custom & Lookalike Audiences**, upload creatives, moderate ad comments/blocked words, and pull multi-dimensional performance reports — **without registering a developer account or creating a developer app**.

### Why Your Company Uses Progressive Disclosure (`tt-ads-mcp-layer`)
TikTok provides two official remote MCP endpoints:

| Server Type | Endpoint URL | How It Works & When to Use |
| :--- | :--- | :--- |
| **Progressive Disclosure (Configured in `.mcp.json`)** | `https://business-api.tiktok.com/open_mcp/tt-ads-mcp-layer` | Loads **~40 high-frequency core tools** at startup and dynamically discovers additional tools on demand. Prevents context-window bloat and guarantees compatibility across Claude Code, Antigravity, and Cursor. |
| **Full Disclosure** | `https://business-api.tiktok.com/open_mcp/tt-ads-mcp-flat` | Loads all **~400 tools** immediately at connection time. Useful only when inspecting the entire tool catalog at once on ultra-large context windows. |

---

## 2. How to Connect via Browser Login (Zero API Tokens Required)

Both `.mcp.json` and `~/.gemini/config/mcp_config.json` are pre-configured with `tiktok-ads`:

```json
{
  "mcpServers": {
    "tiktok-ads": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://business-api.tiktok.com/open_mcp/tt-ads-mcp-layer"
      ]
    }
  }
}
```

### Triggering the Browser OAuth Popup
Run from the repo root:
```bash
npm run mcp:login:tiktok-ads
# or:
bash scripts/login_ads_mcp.sh tiktok-ads
```
1. Your browser opens the **TikTok Ads Manager** authorization dialog.
2. Sign in with the TikTok for Business account managing your company's advertiser account (using your `config/guardrails.json` currency).
3. Review permissions and click **Authorize**.
4. Your authorization remains active for **30 days** (after 30 days, re-run `npm run mcp:login:tiktok-ads` to refresh).

---

## 3. Complete Tool Categories & Key Tools (~400 Official Tools in v1.3)

The ~400 tools wrap TikTok API for Business v1.3 endpoints across the following major operational domains:

### A. Advertiser & Business Center (`Advertiser` & `Business Center`)
- **Advertiser Tools**:
  - `auth_advertiser_get` (`/v1.3/oauth2/advertiser/get/`) — List all authorized Advertiser IDs linked to your TikTok for Business login.
  - `advertiser_info_get` (`/v1.3/advertiser/info/`) — Verify advertiser currency (your account currency), timezone (`Africa/Cairo`), status, and company info.
  - `advertiser_balance_get` & `advertiser_transaction_get` — Check wallet balance, credit line, and billing transactions.
- **Business Center (`bc_*`) Tools**:
  - `bc_get`, `bc_balance_get`, `bc_account_cost_get`, `bc_account_budget_changelog_get`, `bc_invoice_get`, `bc_invoice_unpaid_get`.
  - `bc_asset_get`, `bc_asset_assign`, `bc_asset_advertiser_assign`, `bc_member_get`, `bc_partner_get`.
  - **Pixel Binding**: `bc_pixel_link_get` (`/v1.3/bc/pixel/link/get/`) and `bc_pixel_link_update` (`/v1.3/bc/pixel/link/update/`) to verify your company's TikTok Pixel (`TIKTOK_PIXEL_ID`) is properly linked to the Advertiser account.

### B. Campaign, Ad Group, Ad & Upgraded Smart+ Management
- **Upgraded Smart+ Tools (AI-Driven Consolidated Campaigns)**:
  - `smart_plus_campaign_create`, `smart_plus_campaign_get`, `smart_plus_campaign_update`, `smart_plus_campaign_status_update`.
  - `smart_plus_adgroup_create`, `smart_plus_adgroup_get`, `smart_plus_adgroup_update`, `smart_plus_adgroup_status_update`.
  - `smart_plus_ad_create`, `smart_plus_ad_get`, `smart_plus_ad_update`, `smart_plus_ad_status_update`.
  - **Crucial Concurrency Rule**: Restrict `smart_plus_ad_create`, `smart_plus_ad_update`, and `smart_plus_ad_status_update` calls for a single Upgraded Smart+ Ad to **no more than 1 operation per 5 seconds** to avoid concurrency errors.
- **Standard Campaign, Ad Group & Ad Tools**:
  - `campaign_create`, `campaign_get`, `campaign_update`, `campaign_status_update`.
  - `adgroup_create`, `adgroup_get`, `adgroup_update`, `adgroup_budget_update`, `adgroup_status_update`, `adgroup_quota_get`, `adgroup_review_info_get`, `adgroup_appeal`.
  - `ad_create`, `ad_get`, `ad_update`, `ad_status_update`, `ad_review_info_get`, `ad_audience_size_estimate`.
  - **Reach & Frequency (`rf_*`)**: `adgroup_rf_create`, `adgroup_rf_update`, `adgroup_rf_estimated_info_get`, `rf_inventory_estimate`, `rf_delivery_timezone_get`.

### C. Creative Assets, Video/Image Uploads & Spark Ads Integration
- Upload and manage `9:16` vertical video assets (`creatives/rendered_ads_staging/video_deliverables/`) and image assets.
- Bind **Spark Ads authorization codes** generated by the sibling [TikTok Social MCP Server](../../docs/official_mcp_connectors/04_TIKTOK_SOCIAL_MCP_SERVER_V1_3.md) (`account_user_post_authorize_update`) so paid ads run directly from your company's or `@founderhandle`'s organic TikTok identity (`identity_type: "AUTH_CODE"` / `"BC_AUTH_TT"`).

### D. Audience & DMP Management (`Audience`)
- **Custom & Lookalike Audiences (`dmp_*`)**:
  - `dmp_custom_audience_list_get`, `dmp_custom_audience_get`, `dmp_custom_audience_create`, `dmp_custom_audience_rule_create`, `dmp_custom_audience_update`, `dmp_custom_audience_delete`, `dmp_custom_audience_apply`.
  - `dmp_custom_audience_lookalike_create`, `dmp_custom_audience_lookalike_update`.
  - `dmp_saved_audience_create`, `dmp_saved_audience_list_get`, `dmp_saved_audience_delete`.
- **Audience Insights & Overlap**:
  - `audience_insight_info_get` (`/v1.3/audience/insight/info/`) — Demographic, device, and interest breakdown of engaged audiences in your target markets.
  - `audience_insight_overlap_get` (`/v1.3/audience/insight/overlap/`) — Diagnose audience overlap between ad groups so Your Company never bids against itself.

### E. Pixel, Events API & App Optimization (`Pixel` / `Events` / `App`)
- Inspect TikTok Pixel and Events API health, verify `ViewContent`, `CompleteRegistration`, `StartTrial`, `SubmitForm`/`Lead`, `Schedule`, and `CompletePayment`/`Subscribe` event counts, and check deduplication (`event_id`).
- `app_list_get`, `app_info_get`, `app_optimization_event_get`, `app_optimization_event_retargeting_get` for your company's iOS and Android companion apps.

### F. Reporting & Multi-Dimensional Analytics (`Report`)
- Pull synchronous and asynchronous integrated performance reports (`spend`, `impressions`, `clicks`, `ctr`, `cpc`, `cpm`, `conversion`, `cost_per_conversion`, `conversion_rate`, `video_play_actions`, `video_watched_2s`, `video_watched_6s`, `average_video_play`, `video_views_p25`, `video_views_p50`, `video_views_p75`, `video_views_p100`) broken down by campaign, ad group, ad, creative, placement, country (`EG`, `SA`), or day.

### G. Ad Comments & Brand Safety (`Ad Comments - Blocked Words`)
- `blockedword_list_get`, `blockedword_create`, `blockedword_update`, `blockedword_delete`, `blockedword_check`, `blockedword_task_create`, `blockedword_task_download` — Automatically filter spam and competitor links on paid TikTok ads.

---

## 4. Your Company Best Practices & Guardrails for TikTok Ads MCP

1. **Enforce `DISABLE` (Paused) Staging on Every Create Call**:
   - All new TikTok campaigns, ad groups, and ads must be created with `operation_status: "DISABLE"`, logged in `campaigns/drafts/tiktok_campaign_staged.json`, and verified with `npm run preflight` before human launch.
2. **Respect TikTok's `your secondary campaign daily budget` Consolidated Allocation**:
   - Out of your company's `your daily target` (`your monthly cap`) total budget, allocate **`your secondary campaign daily budget`** to **1 consolidated TikTok Video Campaign** (`BRAND_TIKTOK_VIDEO_LEADS_V1`) testing our 9:16 vertical reels (`your-hero-video`, `your-demo-reel`, `your-feature-reel`).
3. **Use 9:16 Native Arabic Vertical Videos & Spark Ads Only**:
   - Never run horizontal `16:9` or static corporate banners on TikTok. Pair `tiktok-social` MCP (`account_user_post_recommend_get` -> `account_user_post_authorize_update`) with `tiktok-ads` MCP to boost proven organic videos as **Spark Ads**.
4. **Optimize for Qualified Events (`Lead` / `Schedule` / `StartTrial`), Never Raw Clicks**:
   - Use TikTok Events API signals (`Lead` fired when your sales team / CTA moves a prospect to `Interested`, `Schedule` when a demo is booked, or `StartTrial` when a user creates a pipeline on `app.yourdomain.com`).
5. **Respect Rate & Concurrency Limits**:
   - Rate limit is **6 QPS per tool per user**.
   - Wait **>= 5 seconds** between consecutive `smart_plus_ad_create` / `smart_plus_ad_update` / `smart_plus_ad_status_update` calls on the same Smart+ Ad.

