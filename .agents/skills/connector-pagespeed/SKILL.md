---
name: connector-pagespeed
description: Audit Core Web Vitals (LCP, INP, CLS) and Lighthouse scores for ad landing pages using the Google PageSpeed Insights API. Read-only, no MCP server required.
---

# PageSpeed Insights (Skill Connector)

No MCP server needed. Call the PageSpeed Insights v5 REST endpoint via `curl` or `fetch`:

```bash
KEY_ARG="${PSI_API_KEY:+&key=$PSI_API_KEY}"
curl -s "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https://yourdomain.com&strategy=mobile${KEY_ARG}"
```

## Rules & Tips
- Read-only.
- Set a free `PSI_API_KEY` in `.env` (or export in shell) to avoid anonymous HTTP 429 quota limits.
- Test **mobile** first for paid social traffic; flag LCP > 2.5s or poor LPV/Link Click ratios (`< 75%`).
