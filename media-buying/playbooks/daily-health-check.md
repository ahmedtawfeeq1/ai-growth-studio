# Playbook — Daily Health Check

Health only. **No performance verdicts on 1 day of data.** Alert only on anomalies. Thresholds: `config/guardrails.json`.

1. **Meta Ads** (`connector-meta-ads`): list active ads for yesterday + today (`connectors/ids.json → meta.adAccountId`, passed **without** `act_`). Check spend vs. budget, status, and delivery sub-status.
2. **Errors**: check ad set/ad errors on every live entity.
3. **Balance**: alert if remaining balance `< 2 × target_daily_spend`.
4. **Activity log**: pull last 24 hours → report who / what / old → new (budgets & statuses first).
5. **TikTok Ads** (`connector-tiktok-ads`): check campaign status, `BUDGET_EXCEED`, rejections, zero spend, balance, and unintended reactivations.
6. **Tracking / Dataset Health**: verify key events from `config/tracking_schema.json` are still arriving on Meta dataset (`connectors/ids.json → meta.datasetId`) and TikTok pixel (`tiktok.pixelId`).
7. **Save report**: `reports/daily/YYYY-MM-DD_health-check.md` using `media-buying/templates/daily-health-check.md`. List any connectors that did not respond.
