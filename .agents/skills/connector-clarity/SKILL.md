---
name: connector-clarity
description: Read Microsoft Clarity behavior analytics (sessions, scroll depth, rage/dead clicks, quick-backs, device/browser breakdowns). Strictly read-only with 10 calls/day quota.
---

# Microsoft Clarity Connector

**Connect:** Local MCP `@microsoft/clarity-mcp-server@3.0.0`. Generate a Data Export API token in Clarity → Settings → Data export, then run `npm run growth -- connect clarity` (stored in keychain).

## First Calls
- Query top landing pages for rage clicks, dead clicks, quick-backs, and scroll depth by device/browser.

## Rules & Gotchas
- Read-only.
- **10 API calls/day per project** — batch requests and cache results locally.
