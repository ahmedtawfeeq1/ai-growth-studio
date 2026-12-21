---
name: daily-health-check
description: Daily ads health check — spend vs budget, active status, delivery errors, balance, 24h activity log, TikTok delivery, and conversion dataset/pixel health. Health only, no performance verdicts.
---

# Daily Health Check

Health only. **No performance verdicts on 1 day of data.** Follow `media-buying/playbooks/daily-health-check.md` and thresholds in `config/guardrails.json`.

1. **Meta Ads** (`connector-meta-ads`): check yesterday + today spend vs. budget, live status, and delivery sub-status (`connectors/ids.json → meta.adAccountId` without `act_`).
2. **Errors**: check errors on every live ad set.
3. **Balance**: alert if `< 2 × budget_guardrails.target_daily_spend`.
4. **Activity log**: last 24 hours → who / what / old → new.
5. **TikTok Ads** (`connector-tiktok-ads`): status, `BUDGET_EXCEED`, rejections, zero spend, balance, unintended reactivations.
6. **Dataset / Pixel health**: verify key events from `config/tracking_schema.json` are still arriving.
7. Write `reports/daily/YYYY-MM-DD_health-check.md` from `media-buying/templates/daily-health-check.md`, noting any connectors that didn't respond.
