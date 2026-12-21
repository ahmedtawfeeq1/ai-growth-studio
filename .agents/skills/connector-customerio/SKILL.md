---
name: connector-customerio
description: Audit and manage Customer.io lifecycle emails, journeys, segments, broadcasts, and delivery metrics via the official remote MCP. Read-only by default.
---

# Customer.io Connector

**Connect:** Remote MCP `https://mcp.customer.io/mcp` (US) or `https://mcp-eu.customer.io/mcp` (EU) via `claude.ai → Settings → Connectors`.

## First Calls
- `cio_prime` (workspace check)
- `cio_read_api` to inspect campaigns, segments, broadcasts, and delivery stats

## Rules
- Read-only by default (`cio_read_api`).
- Never call `cio_write_api` or `cio_delete_api` without an explicit human yes.
