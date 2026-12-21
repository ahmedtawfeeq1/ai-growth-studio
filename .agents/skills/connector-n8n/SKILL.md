---
name: connector-n8n
description: Inspect n8n automation workflows and executions (e.g., CAPI webhook bridges, lead routing, alerts). Read-only by default.
---

# n8n Connector

**Connect:** Local MCP `n8n-mcp@2.96.1`. Run `npm run growth -- connect n8n` and save `N8N_API_URL` + `N8N_API_KEY` in keychain.

## First Calls
- List workflows and recent executions
- Filter failed executions in the last 24h for CAPI / CRM / notification bridges

## Rules
- Read-only by default. Never activate, edit, or delete workflows without an explicit human yes.
