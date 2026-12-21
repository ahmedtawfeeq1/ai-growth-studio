# Rules & Thresholds

All numeric thresholds are maintained in **`config/guardrails.json`** (single source of truth). Read it before every health check, review, or verdict.

## Decision Framework (Weekly Verdict)
Require at least `performance_thresholds.min_data_days_for_verdict` days of data per ad (default `5`); otherwise **HOLD**.

| Primary KPI (CPA / Cost per Attended Meeting / Cost per Qualified Lead) | Action (propose only, never auto-execute) |
| :--- | :--- |
| `> pause_cpa_above` | Propose **Pause** |
| `target_cpa` to `hold_cpa_max` | **Hold** (no change) |
| `< target_cpa` | Propose **+`max_budget_scale_step_pct`%** (max one step per week) |

If meeting attendance data is unavailable, estimate attended meetings = `booked × estimated_show_rate` (default `0.42`, i.e., cost per attended ≈ cost per booked × `2.4`) and state the assumption explicitly.

## Daily Health-Check Alerts
- Any active campaign/ad not `ACTIVE` or showing delivery issues (`spend limit`, `learning limited`, `rejected`).
- Errors reported on any live ad set/group.
- Remaining account balance `< 2 × budget_guardrails.target_daily_spend`.
- Unexpected changes in the 24-hour activity log (who / what / old → new).
- Conversion dataset / Pixel events stopped arriving (`Lead`, `Schedule`, `CompleteRegistration`, `Purchase`).

## Guardrails
- Connectors are **read-only by default**. Propose changes in a table and wait for explicit human approval. Verify with a second read after applying.
- Never rank creatives on raw click cost or unqualified chat/conversation cost.
- Run `npm run preflight` before any ad API write.
- Create new campaigns, ad sets/groups, and ads in `PAUSED` (Meta) / `DISABLE` (TikTok) status.
- Scale winners slowly (`<= max_budget_scale_step_pct` per step).
- Avoid tiny test cells that cannot reach statistical signal.
- Respect `schedule.no_human_prompt_days` in `config/guardrails.json`.
- Update `creatives/trackers/` (`creatives.csv`, `ads-map.csv`, `performance.csv`, `CHANGELOG.md`) after every launch, edit, or verdict.
