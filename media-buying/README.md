# Media Buying Playbooks & Operating System

Company-agnostic media-buying cadence powered by `config/guardrails.json`, `config/tracking_schema.json`, and `connectors/ids.json`.

## Cadence
| Frequency | Playbook | Template | Skill |
| :--- | :--- | :--- | :--- |
| Daily | `playbooks/daily-health-check.md` | `templates/daily-health-check.md` | `daily-health-check` |
| Every 2 days | `playbooks/two-day-review.md` | `templates/two-day-review.md` | `two-day-performance-review` |
| Weekly (`schedule.weekly_verdict_day`) | `playbooks/weekly-verdict.md` | `templates/weekly-verdict.md` | `weekly-verdict` |
| Per new creative batch | `playbooks/creative-brief.md` | `templates/creative-brief.md` | `creative-producer` |
| Monthly | `playbooks/monthly-plan.md` | `templates/monthly-plan.md` | `media-buyer` |

## Rules
All budgets, currency, minor-unit multipliers, optimization events, CPA pause/hold/scale thresholds, and review schedule rules live in `config/guardrails.json` — do not duplicate numbers in individual playbooks.
