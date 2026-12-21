---
name: weekly-verdict
description: Weekly pause/hold/scale verdict using the last 7 days of spend, bookings, and attended meetings against config/guardrails.json thresholds. Proposals only — applied after human approval.
---

# Weekly Verdict

Follow `media-buying/playbooks/weekly-verdict.md` on `config/guardrails.json → schedule.weekly_verdict_day`.

1. Window = last 7 days (`>= min_data_days_for_verdict` days live per ad; otherwise **HOLD**).
2. Run `two-day-performance-review` over the full 7 days.
3. Pull attendance from CRM (`connector-odoo` or equivalent); else estimate `attended = booked × estimated_show_rate` and state the assumption.
4. Apply `config/guardrails.json → performance_thresholds`: `> pause_cpa_above` Pause · `target_cpa`–`hold_cpa_max` Hold · `< target_cpa` `+max_budget_scale_step_pct%` (max 1 step/week).
5. Present a **proposed changes table** and wait for explicit human "yes". After applying, re-read to verify.
6. Update `creatives/trackers/performance.csv`, `creatives/trackers/CHANGELOG.md`, and `media-buying/docs/ad-history-and-learnings.md`.
7. Save `reports/weekly/YYYY-MM-DD_weekly-verdict.md` from `media-buying/templates/weekly-verdict.md`.
