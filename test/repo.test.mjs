import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO } from '../lib/registry.mjs';

const TEXT = /\.(md|json|ya?ml|mjs|js|py|sh|txt|toml|html|csv|css|env\.example)$|^\.env\.example$/;
const SKIP = [/^connectors\/ids\.json$/, /^test\//];
const files = () => execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: REPO, encoding: 'utf8' })
  .split('\n').filter(f => f && TEXT.test(path.basename(f)) && !SKIP.some(r => r.test(f)) && fs.existsSync(path.join(REPO, f)) && fs.statSync(path.join(REPO, f)).isFile());
const grep = re => files().filter(f => re.test(fs.readFileSync(path.join(REPO, f), 'utf8')));

test('no hard-coded personal paths', () => assert.deepEqual(grep(/\/Users\/[a-z]/), []));
test('no token-looking strings', () => assert.deepEqual(grep(/EAA[A-Za-z0-9]{20}|glsa_[A-Za-z0-9]{10}|sk_[a-f0-9]{20}/), []));
test('CLAUDE.md and GEMINI.md point at AGENTS.md', () => {
  for (const f of ['CLAUDE.md', 'GEMINI.md']) assert.equal(fs.readFileSync(path.join(REPO, f), 'utf8'), '@AGENTS.md\n');
});
test('AGENTS.md documents setup and onboarding', () => {
  const s = fs.readFileSync(path.join(REPO, 'AGENTS.md'), 'utf8');
  for (const t of ['npm run setup', 'connectors/ids.json', 'onboarding-setup', 'read-only']) assert.ok(s.toLowerCase().includes(t.toLowerCase()), t);
});

const SKILLS = path.join(REPO, '.agents', 'skills');
const skillDirs = () => fs.readdirSync(SKILLS).filter(d => fs.existsSync(path.join(SKILLS, d, 'SKILL.md')));

test('every skill has name + description frontmatter matching its folder', () => {
  for (const d of skillDirs()) {
    const fm = fs.readFileSync(path.join(SKILLS, d, 'SKILL.md'), 'utf8').match(/^---\n([\s\S]*?)\n---/);
    assert.ok(fm, `${d}: no frontmatter`);
    assert.match(fm[1], new RegExp(`^name: ${d}$`, 'm'), d);
    assert.match(fm[1], /^description:\s*(\|?\s*\n\s+\S|\S.{10,})/m, d);
  }
});

test('.claude/skills is a symlink to .agents/skills', () => {
  assert.ok(fs.lstatSync(path.join(REPO, '.claude', 'skills')).isSymbolicLink());
  assert.equal(fs.realpathSync(path.join(REPO, '.claude', 'skills')), fs.realpathSync(SKILLS));
});

test('each connector has a connector skill; core pillar skills exist', async () => {
  const { loadRegistry } = await import('../lib/registry.mjs');
  const have = new Set(skillDirs());
  for (const c of loadRegistry().connectors) assert.ok(have.has(`connector-${c.id}`), `connector-${c.id}`);
  for (const s of [
    'onboarding-setup',
    'creative-producer',
    'social-post-designer',
    'content-creation-engine',
    'presenter-heygen-pipeline',
    'presenter-promoat-pipeline',
    'media-buyer',
    'daily-health-check',
    'two-day-performance-review',
    'weekly-verdict',
    'official-meta-ads-connectors',
    'official-tiktok-ads-and-social-mcp',
  ]) assert.ok(have.has(s), s);
});

test('no project .mcp.json (setup is the single source)', () => assert.ok(!fs.existsSync(path.join(REPO, '.mcp.json'))));
