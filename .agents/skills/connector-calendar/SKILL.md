---
name: connector-calendar
description: Read booked sales/demo meetings from Google Calendar to join ad spend and CRM leads to real bookings. Read-only.
---

# Google Calendar Connector

**Connect:** Remote MCP `https://calendarmcp.googleapis.com/mcp/v1` via `claude.ai → Settings → Connectors → Google Calendar` (Claude Code / Claude Desktop).

## First Calls
- List available sales/booking calendars
- Fetch events created in the target review window (`schedule.timezone`)

## Rules
- Read-only.
- Normalize phones (E.164 digits) and lowercase emails to dedupe bookings across calendars before joining to ad IDs.
