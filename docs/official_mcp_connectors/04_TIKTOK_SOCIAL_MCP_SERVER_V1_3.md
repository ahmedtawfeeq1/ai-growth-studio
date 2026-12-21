# Official TikTok Social MCP Server v1.3 (`tiktok-social`)

- **Official Documentation URL**: `https://business-api.tiktok.com/portal/docs/tiktok-social-mcp-server/v1.3`
- **Available Tools Reference**: `https://business-api.tiktok.com/portal/docs/available-tools-in-tiktok-social-mcp-server/v1.3`
- **Connection Guide**: `https://business-api.tiktok.com/portal/docs/how-to-connect-a-ready-made-agent-to-tiktok-social-mcp-server-as-an-advertiser/v1.3`
- **Remote MCP Endpoint**: `https://business-api.tiktok.com/open_mcp/tt-ads-mcp-organic-social`
- **Authentication Protocol**: OAuth 2.0 browser login (Authorization valid for **1 year**; Rate limit: **6 QPS per tool per user**)

---

## 1. What Is the TikTok Social MCP Server?

The **TikTok Social MCP Server** (`tt-ads-mcp-organic-social`) is TikTok's official Model Context Protocol connector wrapping the **TikTok Organic API v1.3**. It enables AI agents (Claude Code, Antigravity, Cursor) to manage your company's **organic TikTok Business Account**, publish videos and photo carousels, moderate and reply to comments, track brand mentions and trending hashtags, discover Commercial Music Library tracks, and **authorize top-performing organic posts as Spark Ads** for paid amplification via the sibling [TikTok Ads MCP Server](../../docs/official_mcp_connectors/03_TIKTOK_ADS_MCP_SERVER_V1_3.md).

---

## 2. How to Connect via Browser Login

Both `.mcp.json` and `~/.gemini/config/mcp_config.json` are pre-configured with the `tiktok-social` server:

```json
{
  "mcpServers": {
    "tiktok-social": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://business-api.tiktok.com/open_mcp/tt-ads-mcp-organic-social"
      ]
    }
  }
}
```

### Triggering the Browser OAuth Popup
Run from the repo root:
```bash
npm run mcp:login:tiktok-social
# or:
bash scripts/login_ads_mcp.sh tiktok-social
```
1. Your browser opens TikTok's Business Account authorization screen.
2. Log in with the TikTok account linked to your **TikTok Business Account** (e.g., your company's official account or `@founderhandle`).
3. Review permissions (Profile, Posts, Comments, Mentions, Discovery, Spark Ads Authorization) and click **Confirm**.
4. Your authorization remains valid for **1 year** (and can be revoked anytime from `https://www.tiktok.com/setting` under **Manage app permissions**).

---

## 3. Complete Tool Reference (All 38 Official Tools in v1.3)

All tools wrap TikTok Organic API v1.3 endpoints and are grouped into **4 core domains**:

### Domain 1: Accounts, Publishing, Comments & Spark Ads Authorization (19 Tools)

| Tool Name | Underlying API Endpoint | What It Achieves |
| :--- | :--- | :--- |
| `account_user_get` | `GET /v1.3/business/get/` | Get comprehensive profile metrics for the TikTok Business Account (followers, profile views, video views, bio, engagement rates). |
| `account_user_post_list_get` | `GET /v1.3/business/video/list/` | List public posts published by the TikTok Business Account with per-video performance metrics (views, watch time, completion rate, likes, shares, comments). |
| `account_user_benchmark_get` | `GET /v1.3/business/benchmark/` | Compare your company's organic performance metrics against **same-category business accounts** (peer benchmark percentiles). |
| `account_user_post_setting_get` | `GET /v1.3/business/video/settings/` | Check publish readiness, privacy options, duet/stitch permissions, and max video duration for the account. |
| `account_user_post_publish` | `POST /v1.3/business/video/publish/` | **Publish a public video post** (`9:16` MP4) directly to the TikTok Business Account with caption and hashtags. |
| `account_user_photo_publish` | `POST /v1.3/business/photo/publish/` | **Publish a photo post / carousel** (up to multiple slides from `creatives/rendered_ads_staging/social_posts/`) to the TikTok Business Account. |
| `account_user_publish_status_get` | `GET /v1.3/business/publish/status/` | Poll the processing/publishing status of an uploaded video or photo carousel post. |
| `account_user_hashtag_suggestion_get` | `GET /v1.3/business/hashtag/suggestion/` | Retrieve AI-recommended hashtags in Arabic/English based on a seed keyword (e.g., `ذكاء_اصطناعي`, `مبيعات`, `واتساب_بيزنس`). |
| `account_user_comment_list_get` | `GET /v1.3/business/comment/list/` | List all comments on an organic video post or a **Spark Ad** post, including commenter info, likes, and status. |
| `account_user_comment_reply_list_get` | `GET /v1.3/business/comment/reply/list/` | Retrieve all threaded replies to a specific first-level comment on an owned post or Spark Ad. |
| `account_user_comment_create` | `POST /v1.3/business/comment/create/` | Post a new top-level comment on an owned organic video post (e.g., pinned CTA comment with bio link instructions). |
| `account_user_comment_reply_create` | `POST /v1.3/business/comment/reply/create/` | Reply directly to an existing comment or reply on an owned organic video post (e.g., answering pricing/feature questions in Arabic). |
| `account_user_comment_like_update` | `POST /v1.3/business/comment/like/` | Like or unlike an existing comment on a video post owned by the TikTok Business Account. |
| `account_user_comment_visibility_update` | `POST /v1.3/business/comment/hide/` | Hide or unhide spam, competitor, or inappropriate comments on an organic video post or **Spark Ad**. |
| `account_user_comment_delete` | `POST /v1.3/business/comment/delete/` | Delete a comment that the Business Account itself created. |
| `account_user_post_authorize_setting_update` | `POST /v1.3/business/property/AuthorizeSetting/` | Enable or disable **Ad Promotional Post Settings** on the TikTok account (prerequisite for Spark Ads). |
| `account_user_post_authorize_update` | `POST /v1.3/business/post/authorize/` | **Generate / extend Spark Ads authorization** for a specific organic TikTok post so it can be boosted in TikTok Ads Manager. |
| `account_user_post_authorize_status_get` | `GET /v1.3/business/post/authorize/status/` | Retrieve the Spark Ads authorization code, status, and expiration window for a TikTok post. |
| `account_user_post_authorize_delete` | `POST /v1.3/business/post/authorize/delete/` | Revoke promotional Spark Ads use for a TikTok post. |

### Domain 2: Trend, Hashtag & Music Discovery (4 Tools)

| Tool Name | Underlying API Endpoint | What It Achieves |
| :--- | :--- | :--- |
| `discovery_search` | `GET /v1.3/business/discovery/search/` | Search trending content and top videos for up to 20 keywords to see what hooks and formats are winning in your target markets. |
| `discovery_search_recommend_get` | `GET /v1.3/business/discovery/ trending_search/` | Get the **top 20 trending search keywords** on TikTok to align Your Company hooks (`E01`–`E05`) with current search demand. |
| `discovery_cml_list_get` | `GET /v1.3/business/cml/trending/` | Discover trending **Commercial Music Library (CML)** audio tracks cleared for business and paid ad use. |
| `discovery_cml_post_list_get` | `GET /v1.3/business/cml/video/list/` | Inspect top-performing videos using a specific Commercial Music Library track. |

### Domain 3: Brand Mentions & Social Listening (14 Tools)

| Tool Name | Underlying API Endpoint | What It Achieves |
| :--- | :--- | :--- |
| `account_user_mention_post_list_get` | `GET /v1.3/business/mention/video/list/` | Retrieve up to 1,000 TikTok videos over the last 60 days that **mention the Business Account** (`@yourhandle` / `@founderhandle`). |
| `account_user_mention_post_get` | `GET /v1.3/business/mention/video/get/` | Get detailed performance metrics for a specific video that mentions your account. |
| `account_user_mention_top_word_list_get` | `GET /v1.3/business/mention/word/list/` | Get the **top 20 words** frequently used in captions of videos mentioning the Business Account. |
| `account_user_mention_top_hashtag_list_get` | `GET /v1.3/business/mention/hashtag/list/` | Get the **top 10 hashtags** co-occurring with mentions of the Business Account. |
| `account_user_mention_hashtag_video_list_get` | `GET /v1.3/business/hashtag/video/list/` | Retrieve up to 1,000 videos over the last 30 days using a tracked hashtag (e.g., `#founderhashtag`, `#yourbrand`). |
| `account_user_mention_comment_list_get` | `GET /v1.3/business/mention/comment/list/` | List up to 1,000 comments over the last 60 days across TikTok that tag/mention the Business Account. |
| `account_user_mention_comment_get` | `GET /v1.3/business/mention/comment/get/` | Get full details and parent video context for a specific comment mentioning the Business Account. |
| `account_user_mention_hashtag_verify_list_get` | `GET /v1.3/business/mention/hashtag/check/` | Verify whether hashtags exist on TikTok before adding them to your social listening tracker. |
| `account_user_mention_hashtag_add` | `POST /v1.3/business/mention/hashtag/create/` | Add hashtags (e.g., `#yourbrand`, `#founderhashtag`) to your account's active hashtag monitoring list. |
| `account_user_mention_hashtag_manage_list_get` | `GET /v1.3/business/mention/hashtag/StatusList/` | List all hashtags currently being monitored by your Business Account. |
| `account_user_mention_hashtag_delete` | `POST /v1.3/business/mention/hashtag/delete/` | Remove hashtags from your active monitoring list. |

### Domain 4: AI Spark Ads Recommendation (1 Tool)

| Tool Name | Underlying API Endpoint | What It Achieves |
| :--- | :--- | :--- |
| `account_user_post_recommend_get` | `GET /v1.3/business/post/recommend/` | **AI Spark Ads Picker**: Automatically identifies which of your organic TikTok videos have the highest paid-amplification potential to convert as **Spark Ads**. |

---

## 4. High-Leverage Your Company Workflows (`tiktok-social` + `tiktok-ads`)

### Workflow 1: The Organic-to-Spark-Ad Flywheel (`#founderhashtag` & `@yourhandle`)
Instead of guessing which video creative will convert cold paid traffic, run the **Organic -> Spark Ad Pipeline**:
1. **Publish Organic Reels (`account_user_post_publish` / `account_user_photo_publish`)**:
   - Publish 9:16 vertical deliverables (`hero-9x16.mp4`, `demo-reel-9x16.mp4`, `feature-reel-9x16.mp4`) and photo carousels (`post-01` through `post-07`).
2. **Benchmark & Identify Winners (`account_user_post_list_get` + `account_user_post_recommend_get`)**:
   - After 24–48 hours of organic distribution, call `account_user_post_recommend_get` and `account_user_benchmark_get` to find posts beating category completion-rate benchmarks.
3. **Authorize as Spark Ad (`account_user_post_authorize_setting_update` -> `account_user_post_authorize_update`)**:
   - Enable promotional settings and generate the Spark Ad authorization code via `account_user_post_authorize_status_get`.
4. **Stage Paused Spark Ad in `tiktok-ads` MCP**:
   - Pass the authorized post into the **TikTok Ads MCP Server** (`smart_plus_ad_create` in `DISABLE` status) under `BRAND_TIKTOK_VIDEO_LEADS_V1` (`your secondary campaign daily budget`), optimizing for Events API `Lead` (`Interested` stage) or `Schedule` (`Booking Meeting`).

### Workflow 2: Automated Spark Ad & Organic Comment Mining + Moderation
1. **Mine Buyer Objections (`account_user_comment_list_get`)**:
   - Pull all comments on active Spark Ads and organic reels. Cluster questions (e.g., *"بكام الاشتراك؟"*, *"بيشتغل مع واتساب العادي ولا البيزنس؟"*, *"بيرد على الفويس نوت؟"*).
2. **Hide Spam & Reply to High-Intent Leads (`account_user_comment_visibility_update` + `account_user_comment_reply_create`)**:
   - Hide spam/competitor links on Spark Ads so paid social proof stays clean.
   - Reply to genuine business owners in your configured brand voice directing them to message your sales team / CTA on WhatsApp (`yourdomain.com/contact`) or try `yourdomain.com`.

### Workflow 3: MENA B2B Trend & Hashtag Intelligence
1. Call `discovery_search_recommend_get`, `discovery_search`, and `account_user_hashtag_suggestion_get` before scripting new Remotion reels to see what Arabic business/AI topics and Commercial Music Library (`discovery_cml_list_get`) tracks are surging.
2. Track `#yourbrand` and `#founderhashtag` via `account_user_mention_hashtag_add` and `account_user_mention_post_list_get` to capture UGC and creator mentions immediately.

