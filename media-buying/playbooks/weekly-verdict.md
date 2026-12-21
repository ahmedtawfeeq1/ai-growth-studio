# Playbook — Weekly Verdict (Pause / Hold / Scale)

Run on `schedule.weekly_verdict_day` in `config/guardrails.json`. **Proposals only — never apply changes without explicit human approval.**

1. **Window**: last 7 days. Require `>= min_data_days_for_verdict` days per ad; otherwise mark **HOLD (insufficient data)**.
2. **Funnel Data**: run `two-day-performance-review` for the full 7-day window.
3. **Attendance**: pull attended/no-show counts from CRM (`connector-odoo` or equivalent). If missing, estimate `attended = booked × estimated_show_rate` and label the assumption.
4. **Apply Thresholds** from `config/guardrails.json`:
   - `> pause_cpa_above` → **Pause**
   - `target_cpa` to `hold_cpa_max` → **Hold**
   - `< target_cpa` → **+`max_budget_scale_step_pct`%** (max one step per week)
5. **Propose Changes Table**: entity name, ID, current → proposed value, evidence, expected impact. Wait for explicit human "yes". After applying, re-read to verify.
6. **Log Learnings**: update `creatives/trackers/performance.csv`, mark retired creatives in `creatives/trackers/creatives.csv`, append takeaways to `media-buying/docs/ad-history-and-learnings.md`, and add a `CHANGELOG.md` line.
7. **Save Report**: `reports/weekly/YYYY-MM-DD_weekly-verdict.md` using `media-buying/templates/weekly-verdict.md`.
