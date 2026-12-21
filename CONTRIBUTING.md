# Contributing to AI Growth Studio

Thanks for contributing! AI Growth Studio is designed to stay **100% company-agnostic**, **self-contained**, and **safe by default**.

## Core Contribution Rules

1. **Stay Company-Agnostic**
   - Never hardcode company names, personal names, local home directory paths (`/Users/...`, `/home/...`), real account/pixel/avatar/voice IDs, or proprietary brand assets.
   - Read company-specific context from `config/brand_brain.yaml`, `config/guardrails.json`, `config/tracking_schema.json`, and `connectors/ids.json`.
   - Use fictional placeholder names (e.g., `Your Brand`, `Acme Studio`, `yourdomain.com`) in examples and templates.

2. **Never Commit Secrets or Unredacted Data**
   - Never commit `.env`, API keys, OAuth tokens, client certificates, real customer screenshots, phone numbers, or rendered media outputs.
   - Keep MCP credentials inside the OS keychain via `npm run setup` / `npm run growth -- secret set <id>`.

3. **Respect the Agent Skills Standard**
   - Every skill lives under `.agents/skills/<skill-name>/SKILL.md` (Claude Code reads it via `.claude/skills`).
   - YAML frontmatter must include `name` matching the folder name and a clear `description`.
   - Keep third-party upstream skills cleanly separated from company-specific overrides.

4. **Adding or Updating an MCP Connector**
   - Edit `connectors/registry.json` with pinned package versions (`pkg@x.y.z` for `npx`/`uvx`).
   - Add or update `.agents/skills/connector-<id>/SKILL.md`.
   - Regenerate the matrix table: `npm run growth -- docs`.

## Local Checks (Run Before Opening a PR)

```bash
npm test
npm run preflight
python3 -m py_compile video-studio/scripts/*.py promoat-kit/tools/*.py .agents/skills/video-review/scripts/review.py
bash -n video-studio/scripts/*.sh scripts/render_post.sh .agents/skills/paper-video/scripts/init.sh
```

## Pull Requests

- Keep PRs focused and well-scoped.
- Fill out the PR checklist completely.
- Update `README.md` or `CHANGELOG.md` if adding a new skill, connector, or workflow.
