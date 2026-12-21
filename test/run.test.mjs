import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRegistry, getConnector } from '../lib/registry.mjs';
import { buildLaunch, run } from '../lib/run.mjs';

const reg = loadRegistry();
const here = path.dirname(fileURLToPath(import.meta.url));

test('local secret goes to env, never argv', () => {
  const l = buildLaunch(getConnector(reg, 'clarity'), { CLARITY_API_TOKEN: 'tok' }, { repo: '/r', state: {} });
  assert.equal(l.env.CLARITY_API_TOKEN, 'tok');
  assert.ok(!l.args.join(' ').includes('tok'));
  assert.equal(l.cmd, 'npx');
});

test('meta-ads token goes through mcp-remote header env, never argv', () => {
  const l = buildLaunch(getConnector(reg, 'meta-ads'), { META_SYSTEM_USER_TOKEN: 'tok' }, { repo: '/r', state: {} });
  assert.ok(l.args.includes('Authorization:${AUTH_HEADER}'), l.args.join(' '));
  assert.ok(l.args.includes('https://mcp.facebook.com/ads'));
  assert.ok(l.args.some(a => a.startsWith('mcp-remote@')));
  assert.equal(l.env.AUTH_HEADER, 'Bearer tok');
  assert.ok(!l.args.join(' ').includes('tok'));
});

test('secret keys in local connectors never leak into argv', () => {
  const l = buildLaunch(getConnector(reg, 'odoo'),
    { ODOO_URL: 'https://example.odoo.com', ODOO_DB: 'db', ODOO_USER: 'user@example.com', ODOO_API_KEY: 'TOKVAL' },
    { repo: '/r', state: {}, home: '/h' });
  assert.ok(!l.args.join(' ').includes('TOKVAL'));
  assert.equal(l.env.ODOO_API_KEY, 'TOKVAL');
});

test('recorded PATH is prepended so GUI clients find npx/uvx', () => {
  const l = buildLaunch(getConnector(reg, 'n8n'), { N8N_API_URL: 'u', N8N_API_KEY: 'k' }, { repo: '/r', state: { path: '/opt/x/bin' } });
  assert.ok(l.env.PATH.startsWith('/opt/x/bin:'));
  assert.equal(l.env.MCP_MODE, 'stdio');
});

test('missing secret exits 2 with the fix', async () => {
  let err = '';
  const code = await run('clarity', { reg, keychain: { get: () => null }, state: {}, stderr: { write: s => { err += s; } } });
  assert.equal(code, 2);
  assert.match(err, /missing CLARITY_API_TOKEN\. Run: growth-studio secret set clarity/);
});

test('stdio passthrough to the real server', async () => {
  const child = spawn(process.execPath, [path.join(here, 'fixtures', 'run-fake.mjs')], { stdio: ['pipe', 'pipe', 'inherit'] });
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }) + '\n');
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'echo_env', arguments: { name: 'FAKE_SECRET' } } }) + '\n');
  let out = '';
  for await (const chunk of child.stdout) { out += chunk; if (out.split('\n').length > 2) break; }
  child.stdin.end(); child.kill();
  const [a, b] = out.trim().split('\n').map(l => JSON.parse(l));
  assert.equal(a.result.serverInfo.name, 'fake');
  assert.equal(b.result.content[0].text, 's3cr3t');
});
