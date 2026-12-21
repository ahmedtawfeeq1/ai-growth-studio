---
name: connector-gtm
description: Read and audit Google Tag Manager tags, triggers, variables, and container versions via Stape GTM MCP. Read-only by default.
---

# Google Tag Manager Connector

**Connect:** Remote MCP `https://gtm-mcp.stape.io/mcp` (free, Google OAuth). Run `npm run growth -- connect gtm`; verify with `npm run doctor`.

## First Calls
- List accounts & containers → verify `connectors/ids.json → gtm.containerId`
- Inspect live version tags, triggers, variables, and Conversion Linker cross-domain config
- Cross-check event names against `config/tracking_schema.json`

## Rules
- Read-only by default. Never create, edit, or publish workspaces/versions without an explicit human yes.
- Advanced path: Google Tag Manager API with your own Google OAuth client.
