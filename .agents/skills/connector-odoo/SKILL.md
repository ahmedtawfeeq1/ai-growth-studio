---
name: connector-odoo
description: Read Odoo CRM meetings (attended / no-show) and paid invoices (revenue) to close the attribution loop from ad spend to revenue. Strictly read-only.
---

# Odoo Connector

**Connect:** Local MCP `mcp-server-odoo@0.9.0` in read-only mode (`ODOO_YOLO=read`). Run `npm run growth -- connect odoo` with a dedicated read-only Odoo user (`ODOO_URL`, `ODOO_DB`, `ODOO_USER`, `ODOO_API_KEY`).

## First Calls
- Query meetings/events for attended vs. no-show status in the verdict window
- Query posted/paid invoices for closed revenue in `config/guardrails.json → budget_guardrails.account_currency`

## Rules
- Strictly read-only.
- Use a dedicated read-only Sales/Invoicing user (never an admin key).
- Odoo alone is channel-level — always join with ad/CRM IDs for creative attribution.
