import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tempHome } from './helpers.mjs';
import { loadRegistry } from '../lib/registry.mjs';
import { doctor, secretState, exitCode } from '../lib/doctor.mjs';
import { configPath, upsert } from '../lib/clients.mjs';
import { makeKeychain } from '../lib/keychain.mjs';

const reg = loadRegistry();
const kc = { get: () => null };
const pick = ids => reg.connectors.filter(c => ids.includes(c.id));
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const cli = (args, input = '', home = tempHome()) => spawnSync(process.execPath, ['bin/growth-studio.mjs', ...args], { encoding: 'utf8', input, env: { ...process.env, HOME: home } });

test('old alias entry is reported as legacy, not "not-configured"', async () => {
  tempHome();
  upsert('gemini', 'n8n-mcp', { command: 'npx', args: ['n8n-mcp'] });
  const rows = await doctor({ clients: ['gemini'], connectors: pick(['n8n']), reg, keychain: kc, state: {} });
  const r = rows.find(x => x.id === 'n8n');
  assert.equal(r.status, 'legacy');
  assert.match(r.detail, /n8n-mcp/);
});

test('alias next to the canonical entry is flagged as a duplicate', async () => {
  tempHome();
  upsert('gemini', 'n8n-mcp', { command: 'npx', args: ['n8n-mcp'] });
  const fs2 = JSON.parse(fs.readFileSync(configPath('gemini'), 'utf8'));
  fs2.mcpServers.n8n = { command: 'x', args: [] };
  write(configPath('gemini'), JSON.stringify(fs2));
  const rows = await doctor({ clients: ['gemini'], connectors: pick(['n8n']), reg, keychain: kc, state: {} });
  assert.ok(rows.some(x => x.id === 'n8n' && x.status === 'legacy' && /duplicate/.test(x.detail)));
});

const LIST = `claude.ai Google Calendar: https://calendarmcp.googleapis.com/mcp/v1 - ✔ Connected
claude.ai TikTok Ads: https://business-api.tiktok.com/open_mcp/tt-ads-mcp-layer - ! Needs authentication
gtm: https://gtm-mcp.stape.io/mcp (HTTP) - ! Needs authentication`;

test('claude code + claude.ai: real status from `claude mcp list`', async () => {
  tempHome();
  const rows = await doctor({ clients: ['claude-code'], connectors: pick(['calendar', 'tiktok-ads', 'ga4']), reg, keychain: kc, state: { useClaudeAi: { 'claude-code': true } }, claudeList: LIST });
  const s = id => rows.find(x => x.id === id);
  assert.equal(s('calendar').status, 'ok');
  assert.equal(s('tiktok-ads').status, 'needs-sign-in');
  assert.equal(s('ga4').status, 'not-configured');
  assert.match(s('ga4').fix, /claude\.ai.*mcp-google-analytics\.stape\.io/);
});

test('claude.ai route with a leftover local entry is flagged', async () => {
  tempHome();
  write(configPath('claude-code'), JSON.stringify({ mcpServers: { gtm: { type: 'http', url: 'https://gtm-mcp.stape.io/mcp' } } }));
  const rows = await doctor({ clients: ['claude-code'], connectors: pick(['gtm']), reg, keychain: kc, state: { useClaudeAi: { 'claude-code': true } }, claudeList: LIST });
  assert.ok(rows.some(x => x.id === 'gtm' && x.status === 'legacy' && /also configured locally/.test(x.detail)));
});

test('expiring token warns a day before it expires', () => {
  const c = { id: 'toktest', transport: 'local', auth: 'secret', secrets: [{ key: 'API_TOKEN' }] };
  const keychain = { get: () => 'v' };
  const soon = new Date(Date.now() + 12 * 3600e3).toISOString();
  const s = secretState(c, keychain, { secrets: { 'toktest.API_TOKEN': { expiresAt: soon } } });
  assert.equal(s.result, undefined);
  assert.match(s.warn, /expires/);
});

test('doctor exit code: offline fails, sign-in and warn do not', () => {
  assert.equal(exitCode([{ status: 'offline' }]), 1);
  assert.equal(exitCode([{ status: 'needs-sign-in' }, { status: 'warn' }, { status: 'legacy' }]), 0);
});

test('unknown --client gives a clear error', () => {
  const r = cli(['connect', 'gtm', '--client', 'cursor']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /unknown tool "cursor"/);
});

test('connect without --client asks before writing', () => {
  const home = tempHome();
  fs.mkdirSync(path.join(home, '.gemini', 'config'), { recursive: true });
  const r = cli(['connect', 'gtm'], 'n\n', home);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Write Google Tag Manager .* to/);
  assert.ok(!fs.existsSync(configPath('antigravity').replace(process.env.HOME, home)));
});

test('very long secret is refused without echoing it', () => {
  let called = false;
  const k = makeKeychain({ exec: () => { called = true; return ''; }, platform: 'darwin' });
  const v = 'x'.repeat(3500);
  assert.throws(() => k.set('a', 'B', v), e => /too long/.test(e.message) && !e.message.includes(v.slice(0, 50)));
  assert.equal(called, false);
});

test('symlinked config stays a symlink', () => {
  const home = tempHome();
  const real = path.join(home, 'dotfiles', 'settings.json');
  write(real, '{}');
  fs.mkdirSync(path.dirname(configPath('gemini')), { recursive: true });
  fs.symlinkSync(real, configPath('gemini'));
  upsert('gemini', 'gtm', { httpUrl: 'u' });
  assert.ok(fs.lstatSync(configPath('gemini')).isSymbolicLink());
  assert.ok(JSON.parse(fs.readFileSync(real, 'utf8')).mcpServers.gtm);
});

test('codex edit keeps blank lines inside multi-line strings', () => {
  tempHome();
  write(configPath('codex'), 'model = "x"\nnotes = """a\n\n\n\nb"""\n');
  upsert('codex', 'gtm', { url: 'u' });
  assert.match(fs.readFileSync(configPath('codex'), 'utf8'), /a\n\n\n\nb/);
});

test('claude code: a failed add puts the old entry back', () => {
  tempHome();
  write(configPath('claude-code'), JSON.stringify({ mcpServers: { gtm: { type: 'http', url: 'old' } } }));
  const calls = [];
  const exec = (cmd, args) => { calls.push(args.join(' ')); if (args[1] === 'add-json' && args[3].includes('"new"')) { const e = new Error('boom'); e.status = 1; throw e; } return ''; };
  assert.throws(() => upsert('claude-code', 'gtm', { type: 'http', url: 'new' }, [], { exec }));
  assert.ok(calls.includes('mcp add-json gtm {"type":"http","url":"old"} -s user'));
});

test('pagespeed advanced text names a real step', () => {
  assert.doesNotMatch(reg.connectors.find(c => c.id === 'pagespeed').advanced, /secret set/);
});

test('n8n pin runs on Node 20; odoo works without the Odoo MCP module', () => {
  const c = id => reg.connectors.find(x => x.id === id);
  assert.deepEqual(c('n8n').args, ['-y', 'n8n-mcp@2.96.1']);
  assert.equal(c('odoo').env.ODOO_YOLO, 'read');
});

test('enter on a secret with a default saves the default', async () => {
  const { askSecrets } = await import('../lib/setup.mjs');
  tempHome();
  const saved = {};
  const keychain = { get: () => null, set: (id, k, v) => { saved[k] = v; } };
  const c = { id: 'svc', secrets: [{ key: 'SVC_URL', default: 'https://svc.example.com' }] };
  await askSecrets(c, ['SVC_URL'], { ask: async () => '', out: () => {}, keychain });
  assert.equal(saved.SVC_URL, 'https://svc.example.com');
});

test('npx/uvx servers get time to download on first start', async () => {
  const { startTimeout } = await import('../lib/doctor.mjs');
  assert.equal(startTimeout({ command: 'uvx' }), 90000);
  assert.equal(startTimeout({ command: 'node' }), 15000);
});

test('setup closing check uses the real claude.ai status', async () => {
  const { PassThrough } = await import('node:stream');
  const { setup } = await import('../lib/setup.mjs');
  tempHome();
  const input = new PassThrough(); input.end(['claude-code', 'Y', 'analytics', 'gtm'].join('\n') + '\n');
  const output = new PassThrough(); output.resume();
  let got;
  await setup({ input, output }, { keychain: { get: () => null }, exec: () => '', detect: () => [], claudeMcpList: () => 'LIST', doctor: async a => { got = a.claudeList; return []; } });
  assert.equal(got, 'LIST');
});

test('claude code direct remote entry: real status from `claude mcp list`, not a bare URL probe', async () => {
  tempHome();
  const gtm = reg.connectors.find(c => c.id === 'gtm');
  write(configPath('claude-code'), JSON.stringify({ mcpServers: { gtm: { type: 'http', url: gtm.url } } }));
  const run = list => doctor({ clients: ['claude-code'], connectors: [gtm], reg, keychain: kc, state: { useClaudeAi: { 'claude-code': false } }, claudeList: list });
  const ok = (await run(`gtm: ${gtm.url} (HTTP) - ✔ Connected`)).find(x => x.id === 'gtm');
  assert.equal(ok.status, 'ok');
  assert.match(ok.detail, /connected/i);
  const pending = (await run(`gtm: ${gtm.url} (HTTP) - ! Needs authentication`)).find(x => x.id === 'gtm');
  assert.equal(pending.status, 'needs-sign-in');
  assert.match(pending.fix, /\/mcp/);
});
