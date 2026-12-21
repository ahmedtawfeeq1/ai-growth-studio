import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { tempHome } from './helpers.mjs';
import { loadRegistry, getConnector } from '../lib/registry.mjs';
import { configPath, entryFor, upsert, remove, listEntries, ConfigParseError, ClientSkip } from '../lib/clients.mjs';

const reg = loadRegistry();
const ctx = { repo: '/My Repos/growth studio', nodePath: '/opt/node/bin/node', pins: reg.pins };
const ef = (id, client, extra = {}) => entryFor(getConnector(reg, id), client, reg.clients[client], { ...ctx, ...extra });
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };

test('json upsert keeps other servers, drops alias, writes a backup', () => {
  tempHome();
  const p = configPath('claude-desktop');
  write(p, JSON.stringify({ globalShortcut: 'x', mcpServers: { other: { command: 'o' }, 'n8n-mcp': { command: 'old' } } }));
  upsert('claude-desktop', 'n8n', { command: 'n', args: [] }, ['n8n-mcp']);
  const cfg = JSON.parse(fs.readFileSync(p, 'utf8'));
  assert.deepEqual(Object.keys(cfg.mcpServers).sort(), ['n8n', 'other']);
  assert.equal(cfg.globalShortcut, 'x');
  assert.ok(fs.readdirSync(path.dirname(p)).some(f => f.startsWith('claude_desktop_config.json.growth-studio-')));
});

test('upsert twice gives one entry', () => {
  tempHome();
  upsert('antigravity', 'gtm', { serverUrl: 'u1' });
  upsert('antigravity', 'gtm', { serverUrl: 'u2' });
  assert.deepEqual(listEntries('antigravity'), { gtm: { serverUrl: 'u2' } });
});

test('malformed json aborts and leaves the file unchanged', () => {
  tempHome();
  const p = configPath('gemini');
  write(p, '{ "theme": "x", // comment\n }');
  assert.throws(() => upsert('gemini', 'gtm', { httpUrl: 'u' }), ConfigParseError);
  assert.equal(fs.readFileSync(p, 'utf8'), '{ "theme": "x", // comment\n }');
});

test('codex toml: one section per server, others untouched, aliases removed', () => {
  tempHome();
  const p = configPath('codex');
  write(p, 'model = "x"\n\n[mcp_servers.n8n-mcp]\ncommand = "old"\n\n[profile.x]\nmodel = "y"\n');
  upsert('codex', 'tiktok-ads', { url: 'https://t' });
  upsert('codex', 'tiktok-ads', { url: 'https://t2' });
  upsert('codex', 'n8n', { command: '/n', args: ['/a b/x.mjs', 'serve'] }, ['n8n-mcp']);
  const s = fs.readFileSync(p, 'utf8');
  assert.equal(s.match(/\[mcp_servers\.tiktok-ads\]/g).length, 1);
  assert.match(s, /url = "https:\/\/t2"/);
  assert.doesNotMatch(s, /n8n-mcp/);
  assert.match(s, /\[profile\.x\]\nmodel = "y"/);
  assert.match(s, /^model = "x"/);
  assert.match(s, /args = \["\/a b\/x.mjs", "serve"\]/);
  remove('codex', 'tiktok-ads');
  assert.doesNotMatch(fs.readFileSync(p, 'utf8'), /tiktok-ads/);
});

test('meta-ads: token launcher + EMPLOYEE notice outside Claude apps', () => {
  const r = ef('meta-ads', 'antigravity');
  assert.deepEqual(r.entry, { command: ctx.nodePath, args: ['/My Repos/growth studio/bin/growth-studio.mjs', 'run', 'meta-ads'] });
  assert.match(r.notice, /EMPLOYEE/);
});

test('meta-ads in Claude Code with claude.ai connectors is skipped', () => {
  assert.equal(ef('meta-ads', 'claude-code', { useClaudeAi: true }).skip, 'claude-ai');
});

test('remote oauth shapes per client', () => {
  const url = 'https://business-api.tiktok.com/open_mcp/tt-ads-mcp-layer';
  assert.deepEqual(ef('tiktok-ads', 'claude-desktop').entry, { command: '/opt/node/bin/npx', args: ['-y', 'mcp-remote@0.18.1', url], env: { PATH: '/opt/node/bin:/usr/bin:/bin' } });
  assert.deepEqual(ef('tiktok-ads', 'claude-code').entry, { type: 'http', url });
  assert.deepEqual(ef('tiktok-ads', 'antigravity').entry, { serverUrl: url });
  assert.deepEqual(ef('tiktok-ads', 'gemini').entry, { httpUrl: url });
  assert.deepEqual(ef('tiktok-ads', 'codex').entry, { url });
});

test('local shapes: launcher, skill, unsupported', () => {
  assert.deepEqual(ef('clarity', 'claude-code').entry, { type: 'stdio', command: ctx.nodePath, args: ['/My Repos/growth studio/bin/growth-studio.mjs', 'run', 'clarity'] });
  assert.equal(ef('pagespeed', 'codex').skip, 'skill');
  assert.equal(ef('calendar', 'codex').skip, 'unsupported');
  assert.equal(ef('calendar', 'claude-code').skip, 'claude-ai');
});

test('claude code goes through the claude CLI, aliases removed first', () => {
  tempHome();
  const calls = [];
  const exec = (cmd, args) => { calls.push([cmd, ...args]); return ''; };
  upsert('claude-code', 'gtm', { type: 'http', url: 'u' }, ['google-tag-manager'], { exec });
  assert.deepEqual(calls, [
    ['claude', 'mcp', 'remove', 'google-tag-manager', '-s', 'user'],
    ['claude', 'mcp', 'remove', 'gtm', '-s', 'user'],
    ['claude', 'mcp', 'add-json', 'gtm', '{"type":"http","url":"u"}', '-s', 'user'],
  ]);
});

test('rewrite keeps the original file mode (configs can hold other secrets)', () => {
  tempHome();
  const p = configPath('gemini');
  write(p, '{}');
  fs.chmodSync(p, 0o600);
  upsert('gemini', 'gtm', { httpUrl: 'u' });
  assert.equal(fs.statSync(p).mode & 0o777, 0o600);
});

test('codex listEntries tolerates non-JSON TOML values', () => {
  tempHome();
  write(configPath('codex'), '[mcp_servers.x]\nurl = "u"\nenv = { A = "b" }\n');
  assert.equal(listEntries('codex').x.url, 'u');
});

test('one backup per file per run, never overwrites the user own .bak', () => {
  tempHome();
  const p = configPath('antigravity');
  write(p, JSON.stringify({ mcpServers: { mine: { serverUrl: 'm' } } }));
  write(p + '.bak', 'user backup');
  upsert('antigravity', 'gtm', { serverUrl: 'u1' });
  upsert('antigravity', 'ga4', { serverUrl: 'u2' });
  assert.equal(fs.readFileSync(p + '.bak', 'utf8'), 'user backup');
  const baks = fs.readdirSync(path.dirname(p)).filter(f => /^mcp_config\.json\.growth-studio-.*\.bak$/.test(f));
  assert.equal(baks.length, 1);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(path.dirname(p), baks[0]), 'utf8')), { mcpServers: { mine: { serverUrl: 'm' } } });
});

test('missing claude CLI gives a one-line fix', () => {
  tempHome();
  const exec = () => { const e = new Error('spawnSync claude ENOENT'); e.code = 'ENOENT'; throw e; };
  assert.throws(() => upsert('claude-code', 'gtm', { type: 'http', url: 'u' }, [], { exec }), (e) => e instanceof ClientSkip && /Claude Code CLI not found/.test(e.message));
});

test('Claude Desktop mcp-remote entry carries node dir on PATH', () => {
  assert.equal(ef('tiktok-ads', 'claude-desktop').entry.env.PATH, '/opt/node/bin:/usr/bin:/bin');
});

test('remove with nothing to remove writes nothing', () => {
  tempHome();
  remove('codex', 'gtm');
  assert.ok(!fs.existsSync(configPath('codex')));
});
