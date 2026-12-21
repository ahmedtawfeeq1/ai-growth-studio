# Playbook — Two-Day Performance Review

Join ad spend by ad with CRM opportunities and booked meetings to calculate real cost per qualified lead and cost per booking.

1. **Ad Spend by Ad**: pull spend, impressions, 3-sec views, ThruPlays, clicks, and landing page views for the 2-day window (in `config/guardrails.json → schedule.timezone`).
2. **CRM Opportunities**: pull opportunities/leads created in the window from your CRM/analytics connector. Group by ad ID / `utm_content`. Count unattributed leads separately — never drop them.
3. **Stage Mix per Ad**: count Qualified, Proposal, Meeting Booked, Out of Scope, and Lost. Flag misrouted prospects.
4. **Bookings**: pull calendar bookings (`connector-calendar` or CRM) in the window. Normalize phone/email before deduping across calendars.
5. **Join**: map bookings → CRM opportunity → ad ID / creative ID (`creatives/trackers/ads-map.csv`).
6. **Output**: compute Cost per Qualified Lead and Cost per Booked Meeting (+ estimated Cost per Attended = `× (1 / estimated_show_rate)` if attendance is unknown, clearly labeled). Save using `media-buying/templates/two-day-review.md`.
