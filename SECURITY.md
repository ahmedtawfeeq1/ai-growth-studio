# Security Policy

## Secret Hygiene & Safety Architecture

AI Growth Studio is built with strict defense-in-depth defaults because it interacts with live advertising budgets, analytics properties, and paid AI video/voice APIs:

1. **No Secrets in Git or Chat**
   - `.env`, `*.pem`, `*.key`, `*.crt`, and generated ID files are gitignored.
   - MCP connector secrets are stored exclusively in the user's macOS keychain (`ai-growth-studio` service) via `npm run setup` / `npm run growth -- secret set <id>` and injected only into subprocess environment variables — never written into client JSON/TOML configs or `argv`.
   - All agent skills forbid asking users to paste API keys into chat.

2. **Read-Only Connectors by Default**
   - Every MCP connector skill defaults to read-only inspection. Live mutations (ad budgets, statuses, GTM publishes, n8n workflow edits, social posts, CRM writes) require explicit human confirmation.

3. **Paused-First Ad Staging & Minor-Unit Guard**
   - Campaign drafts in `campaigns/drafts/` must use `PAUSED` (Meta) or `DISABLE` (TikTok).
   - `npm run preflight` (`scripts/preflight_safety_check.mjs`) enforces currency, integer minor-unit multipliers, daily/monthly spend caps, consolidation limits, forbidden optimization events, 9:16 safe zones, and required UTMs from `config/guardrails.json`.

4. **Spend-Guarded Paid Video / Voice APIs**
   - `video-studio/scripts/heygen_v3.py` and `promoat-kit/tools/render.py` require a free estimate/dry-run check, explicit human approval of the exact cost cap, and an `Idempotency-Key` before any paid generation.

5. **Privacy Gate**
   - Creative templates and AI prompts use only pre-redacted screens (`creatives/product_screens/`) or fictional demo brands. Never feed real customer PII, live QR codes, or unredacted account footers into generation tools.

## Reporting a Vulnerability

If you discover a security issue (e.g., accidental secret leakage, unsafe command handling, or spend-guard bypass), please do **not** open a public issue with sensitive details. Contact the repository maintainer directly via GitHub Security Advisories (`Security` tab → **Report a vulnerability**).
