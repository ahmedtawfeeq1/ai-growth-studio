---
name: two-day-performance-review
description: Join Meta/TikTok spend by ad with CRM opportunities and calendar bookings every 2 days to report cost per qualified lead and cost per booking by ad and ad set.
---

# Two-Day Performance Review

Follow `media-buying/playbooks/two-day-review.md` using timezone and currency from `config/guardrails.json`.

1. Pull ad-level spend, impressions, 3-sec views, ThruPlays, outbound clicks, and landing page views (`connector-meta-ads`, `connector-tiktok-ads`).
2. Pull CRM opportunities/leads for the window and group by ad ID / `utm_content`. Report unattributed leads separately.
3. Summarize stage mix per ad (New, Qualified, Proposal, Meeting Booked, Out of Scope, Lost).
4. Pull calendar bookings (`connector-calendar`), normalize phone/email, dedupe across calendars, and join to ad ID / `CR-xxx` (`creatives/trackers/ads-map.csv`).
5. Compute Cost per Qualified Lead and Cost per Booked Meeting (+ estimated Cost per Attended using `estimated_show_rate` when attendance is unknown — clearly labeled).
6. Output using `media-buying/templates/two-day-review.md`.
