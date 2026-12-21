---
name: connector-ga4
description: Read Google Analytics 4 sessions, traffic sources, landing pages, events, and conversions. Covers setup via Stape MCP or Google's official analytics-mcp and read-only rules.
---

# Google Analytics 4 Connector

**Connect:** Remote MCP `https://mcp-google-analytics.stape.io/mcp` (free, Google OAuth). Run `npm run growth -- connect ga4`; verify with `npm run doctor`.

## First Calls
- Account/property summaries → confirm `connectors/ids.json → ga4.propertyId`
- Report: sessions, users, conversions by `sessionSourceMedium`, `sessionCampaignName`, `landingPage`, date
- Realtime report for live tracking checks

## Rules & Gotchas
- Read-only.
- State the property's timezone alongside reports (standardize on `config/guardrails.json → schedule.timezone`).
- Event mapping lives in `config/tracking_schema.json`.
- Advanced path: Google's local read-only `analytics-mcp` (GCP project + Analytics Admin & Data APIs + `gcloud auth application-default login`).
