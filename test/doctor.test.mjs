import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tempHome } from './helpers.mjs';
import { checkLocal, checkRemote, toolLimitRows, formatRows, doctor, envRows } from '../lib/doctor.mjs';
import { upsert } from '../lib/clients.mjs';

const fake = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'fake-mcp.mjs');
const conn = (env = {}) => ({ id: 'fake', name: 'Fake', transport: 'local', auth: 'secret', command: process.execPath, args: [fake], env, secrets: [{ key: 'FAKE_SECRET' }] });
const kc = v => ({ get: () => v });
const reg = { pins: { 'mcp-remote': '0.18.1' }, clients: {}, connectors: [] };

test('local ok reports tool count', async () => {
  const r = await checkLocal(conn(), { keychain: kc('SECRET'), state: {}, reg });
  assert.equal(r.status, 'ok');
  assert.equal(r.detail, '3 tools');
  assert.equal(r.tools, 3);
});

test('local broken: stderr shown but secret redacted', async () => {
  const r = await checkLocal(conn({ FAKE_MCP_EXIT: '1' }), { keychain: kc('SECRET'), state: {}, reg });
  assert.equal(r.status, 'broken');
  assert.match(r.detail, /boom token=\*\*\*/);
  assert.doesNotMatch(r.detail, /SECRET/);
});

test('missing and expired secrets', async () => {
  assert.equal((await checkLocal(conn(), { keychain: kc(null), state: {}, reg })).status, 'missing-secret');
  const state = { secrets: { 'fake.FAKE_SECRET': { expiresAt: '2000-01-01T00:00:00Z' } } };
  const r = await checkLocal(conn(), { keychain: kc('SECRET'), state, reg });
  assert.equal(r.status, 'expired');
  assert.match(r.fix, /growth-studio secret set fake/);
});

test('remote status mapping', async () => {
  let code = 401;
  const srv = http.createServer((req, res) => { res.statusCode = code; res.end('{}'); });
  await new Promise(r => srv.listen(0, r));
  const url = `http://127.0.0.1:${srv.address().port}/mcp`;
  assert.equal((await checkRemote(url)).status, 'needs-sign-in');
  assert.equal((await checkRemote(url, { headers: { Authorization: 'Bearer x' } })).status, 'no-access');
  code = 403; assert.equal((await checkRemote(url)).status, 'no-access');
  code = 200; assert.equal((await checkRemote(url)).status, 'ok');
  srv.close();
  assert.equal((await checkRemote('http://127.0.0.1:9/mcp')).status, 'offline');
});

test('tool limit warning', () => {
  const rows = toolLimitRows({ antigravity: { name: 'Antigravity', toolLimit: 100 } }, { antigravity: [{ id: 'tiktok-ads', tools: 400 }] });
  assert.equal(rows.length, 1);
  assert.match(rows[0].detail, /~400 tools > limit 100/);
});

test('formatRows never prints secrets', () => {
  const out = formatRows([{ client: 'codex', id: 'x', status: 'broken', detail: 'got EAAtok123', fix: 'f' }], ['EAAtok123']);
  assert.doesNotMatch(out, /EAAtok123/);
  assert.match(out, /got \*\*\*/);
});

test('doctor flags a node path that no longer exists', async () => {
  tempHome();
  const c = { ...conn(), id: 'gone' };
  const { REPO } = await import('../lib/registry.mjs');
  upsert('gemini', 'gone', { command: '/nope/node', args: [path.join(REPO, 'bin', 'growth-studio.mjs'), 'run', 'gone'] });
  const rows = await doctor({ clients: ['gemini'], connectors: [c], reg: { ...reg, clients: { gemini: { name: 'Gemini CLI', remote: 'http' } } }, keychain: kc('S'), state: {} });
  const row = rows.find(r => r.id === 'gone');
  assert.equal(row.status, 'broken');
  assert.match(row.fix, /re-run growth-studio setup/);
});

test('env rows: missing uv and old node give one-line fixes', async () => {
  const { envRows } = await import('../lib/doctor.mjs');
  const rows = envRows({ needUv: true, nodeVersion: 'v18.1.0', version: bin => (bin === 'python3' ? 'Python 3.9.6' : null) });
  const byId = Object.fromEntries(rows.map(r => [r.id, r]));
  assert.equal(byId.node.status, 'broken');
  assert.match(byId.node.fix, /Node 20/);
  assert.match(byId.uvx.fix, /brew install uv/);
  assert.match(byId.python.fix, /3\.10/);
});

test('--smoke calls the read tool and keeps the tool count', async () => {
  const c = { ...conn(), smokeTest: { tool: 'echo_env', args: { name: 'FAKE_SECRET' } } };
  const r = await checkLocal(c, { keychain: kc('SECRET'), state: {}, reg, smoke: true });
  assert.equal(r.status, 'ok');
  assert.equal(r.detail, '3 tools, smoke ok');
});

const realReg = (await import('../lib/registry.mjs')).loadRegistry();

test('legacy entries are flagged, not judged by studio rules', async () => {
  tempHome();
  upsert('gemini', 'gtm', { httpUrl: 'https://gtm-mcp.stape.ai/mcp' });
  upsert('gemini', 'clarity', { command: 'npx', args: ['@microsoft/clarity-mcp-server'] });
  const pick = ids => realReg.connectors.filter(c => ids.includes(c.id));
  const rows = await doctor({ clients: ['gemini'], connectors: pick(['gtm', 'clarity']), reg: realReg, keychain: kc(null), state: {} });
  for (const id of ['gtm', 'clarity']) {
    const r = rows.find(x => x.id === id);
    assert.equal(r.status, 'legacy', id);
    assert.match(r.fix, new RegExp(`growth-studio connect ${id} --client gemini`));
  }
});

test('unsupported row reads "not in v1"', async () => {
  tempHome();
  const rows = await doctor({ clients: ['codex'], connectors: realReg.connectors.filter(c => c.id === 'calendar'), reg: realReg, keychain: kc(null), state: {} });
  assert.equal(rows.find(r => r.id === 'calendar').detail, 'not in v1');
});

test('a rejected key points at secret set; old system python only warns', async () => {
  const srv = http.createServer((req, res) => { res.statusCode = 401; res.end('{}'); });
  await new Promise(r => srv.listen(0, r));
  const r = await checkRemote(`http://127.0.0.1:${srv.address().port}/mcp`, { headers: { Authorization: 'Bearer x' } });
  srv.close();
  assert.match(r.fix, /secret set/);
  const py = envRows({ needUv: true, version: b => (b === 'uvx' ? 'uv 0.5.0' : 'Python 3.9.6') }).find(x => x.id === 'python');
  assert.equal(py.status, 'warn');
});
