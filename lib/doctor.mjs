import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from './registry.mjs';
import { neededSecrets, buildLaunch } from './run.mjs';
import { entryFor, listEntries } from './clients.mjs';

const redact = (text, secrets) => secrets.filter(s => s && s.length >= 3).reduce((t, s) => t.split(s).join('***'), text);

// Spawn a stdio MCP server, initialize, list tools (and optionally call one). Never throws.
export function handshake(cmd, args, env, { timeoutMs = 15000, smoke } = {}) {
  return new Promise(resolve => {
    let out = '', err = '', done = false, toolCount = 0;
    const child = spawn(cmd, args, { env, stdio: ['pipe', 'pipe', 'pipe'] });
    const finish = r => { if (done) return; done = true; clearTimeout(t); child.kill(); resolve({ ...r, stderr: err }); };
    const t = setTimeout(() => finish({ ok: false, error: `no answer in ${timeoutMs / 1000}s` }), timeoutMs);
    const send = m => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n');
    child.on('error', e => finish({ ok: false, error: `cannot start ${cmd}: ${e.message}` }));
    child.on('exit', code => finish({ ok: false, error: `exited with code ${code}` }));
    child.stderr.on('data', d => { err += d; });
    child.stdout.on('data', d => {
      out += d;
      let i;
      while ((i = out.indexOf('\n')) >= 0) {
        const line = out.slice(0, i); out = out.slice(i + 1);
        let m; try { m = JSON.parse(line); } catch { continue; }
        if (m.id === 1) { send({ method: 'notifications/initialized' }); send({ id: 2, method: 'tools/list', params: {} }); }
        if (m.id === 2) {
          const tools = m.result?.tools?.length ?? 0;
          if (!smoke) return finish({ ok: true, tools });
          send({ id: 3, method: 'tools/call', params: { name: smoke.tool, arguments: smoke.args || {} } });
          toolCount = tools;
        }
        if (m.id === 3) {
          const text = (m.result?.content || []).map(x => x.text || '').join(' ').replace(/\s+/g, ' ').slice(0, 300);
          return finish({ ok: !m.error && !m.result?.isError, tools: toolCount, smoke: m.error?.message || (m.result?.isError ? text : 'smoke ok') });
        }
      }
    });
    send({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'growth-studio-doctor', version: '1' } } });
  });
}

// npx/uvx download the server on first start; give them time.
export const startTimeout = c => (['npx', 'uvx'].includes(c.command) ? 90000 : 15000);

// Claude Code's own view of its servers, incl. claude.ai connectors; undefined if unavailable.
export function claudeMcpList() {
  try { return execFileSync('claude', ['mcp', 'list'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000 }); } catch { return undefined; }
}

export function secretState(c, keychain, state, now = Date.now()) {
  const secrets = {};
  let warn;
  for (const k of neededSecrets(c)) {
    const v = keychain.get(c.id, k);
    if (v == null || v === '') return { result: { status: 'missing-secret', detail: `missing ${k}`, fix: `growth-studio secret set ${c.id}` } };
    const exp = state.secrets?.[`${c.id}.${k}`]?.expiresAt;
    if (exp && Date.parse(exp) < now) return { result: { status: 'expired', detail: `${k} expired ${exp.slice(0, 10)}`, fix: `growth-studio secret set ${c.id}` } };
    if (exp && Date.parse(exp) - now < 864e5) warn = `${k} expires ${exp.slice(0, 16).replace('T', ' ')} UTC`;
    secrets[k] = v;
  }
  return { secrets, warn };
}

export async function checkLocal(c, { keychain, state = {}, reg, smoke = false }) {
  const s = c.auth === 'own-keychain' ? { secrets: {} } : secretState(c, keychain, state);
  if (s.result) return s.result;
  const launch = c.auth === 'own-keychain'
    ? { cmd: c.command === 'node' ? process.execPath : c.command, args: c.args.map(a => a.replace('${REPO}', REPO)), env: process.env }
    : buildLaunch(c, s.secrets, { state, pins: reg.pins });
  if (c.auth === 'own-keychain' && launch.args[0] && !fs.existsSync(launch.args[0]))
    return { status: 'broken', detail: `${path.relative(REPO, launch.args[0])} not found`, fix: `install or initialize ${c.id}` };
  const doSmoke = smoke && c.smokeTest;
  const r = await handshake(launch.cmd, launch.args, launch.env, { smoke: doSmoke, timeoutMs: startTimeout(c) });
  const vals = Object.values(s.secrets);
  if (!r.ok) {
    const tail = redact(r.stderr.trim().split('\n').slice(-5).join(' | '), vals);
    const fix = `check the key with growth-studio secret set ${c.id}; then growth-studio doctor`;
    return { status: 'broken', detail: redact(`${r.error || `read call failed: ${r.smoke}`}${tail ? ` — ${tail}` : ''}`, vals), fix };
  }
  const detail = `${r.tools} tools${r.smoke ? `, ${redact(r.smoke, vals)}` : ''}`;
  if (s.warn) return { status: 'warn', detail: `${detail} — ${s.warn}`, fix: `make a new one now: growth-studio secret set ${c.id}`, tools: r.tools };
  return { status: 'ok', detail, tools: r.tools };
}

export async function checkRemote(url, { headers = {}, fetchFn = fetch } = {}) {
  let res;
  try {
    res = await fetchFn(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'growth-studio-doctor', version: '1' } } }),
      signal: AbortSignal.timeout(10000),
    });
  } catch (e) {
    return { status: 'offline', detail: `cannot reach ${new URL(url).host}`, fix: 'check your internet / VPN, then retry' };
  }
  const hasKey = Object.keys(headers).some(h => h.toLowerCase() === 'authorization');
  if (res.status === 403 || (res.status === 401 && hasKey)) return { status: 'no-access', detail: `HTTP ${res.status}`, fix: 'key rejected or no access — re-create your key (growth-studio secret set <connector>), or ask an admin for access' };
  if (res.status === 401) return { status: 'needs-sign-in', detail: 'reachable', fix: 'sign in from this tool\'s MCP menu if you have not yet (Claude Code: /mcp)' };
  if (res.ok) return { status: 'ok', detail: 'reachable' };
  return { status: 'broken', detail: `HTTP ${res.status}`, fix: 'server error — retry later' };
}

export function toolLimitRows(caps, configuredByClient) {
  const rows = [];
  for (const [client, list] of Object.entries(configuredByClient)) {
    const limit = caps[client]?.toolLimit;
    const total = list.reduce((n, c) => n + (c.tools || 0), 0);
    if (limit && total > limit) rows.push({ client, id: '(tools)', status: 'warn', detail: `~${total} tools > limit ${limit}`, fix: 'use a smaller --profile, or Claude Code for "all"' });
  }
  return rows;
}

const defaultVersion = bin => { try { return execFileSync(bin, ['--version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); } catch { return null; } };

export function envRows({ needUv = false, nodeVersion = process.version, version = defaultVersion } = {}) {
  const rows = [];
  const major = Number(nodeVersion.replace(/^v/, '').split('.')[0]);
  rows.push(major >= 20 ? { client: 'machine', id: 'node', status: 'ok', detail: nodeVersion }
    : { client: 'machine', id: 'node', status: 'broken', detail: nodeVersion, fix: 'install Node 20+: brew install node (or nvm install 20)' });
  if (needUv) {
    const uv = version('uvx');
    rows.push(uv ? { client: 'machine', id: 'uvx', status: 'ok', detail: uv } : { client: 'machine', id: 'uvx', status: 'broken', detail: 'not found', fix: 'brew install uv' });
    const py = version('python3');
    const [maj, min] = (py?.match(/(\d+)\.(\d+)/) || []).slice(1).map(Number);
    rows.push(maj > 3 || (maj === 3 && min >= 10) ? { client: 'machine', id: 'python', status: 'ok', detail: py }
      : { client: 'machine', id: 'python', status: 'warn', detail: py || 'not found', fix: 'uvx brings its own Python, so connectors work; the repo\'s Python scripts need 3.10+: brew install python@3.12' });
  }
  return rows;
}

const urlOf = e => e.url || e.serverUrl || e.httpUrl || e.args?.find(a => /^https?:\/\//.test(a));
// Was this entry written by growth-studio for the current registry? (else: legacy, replace it)
const sameEntry = (have, want) => (urlOf(want) ? urlOf(have) === urlOf(want) : JSON.stringify(have.args) === JSON.stringify(want.args));

const SKIP_STATUS = { 'claude-ai': 'check-in-claude-ai', unsupported: 'unsupported', skill: 'ok' };

// Doctor fails on these; sign-in, legacy and warn rows are to-dos, not failures.
export const exitCode = rows => (rows.some(r => ['broken', 'expired', 'missing-secret', 'no-access', 'offline'].includes(r.status)) ? 1 : 0);

// Claude Code knows the real state of claude.ai connectors (`claude mcp list`); match by URL.
function claudeAiStatus(c, list) {
  const line = c.url && list.split('\n').find(l => l.startsWith('claude.ai ') && l.includes(`: ${c.url} - `));
  if (!line) return { status: 'not-configured', detail: 'not added in claude.ai', fix: c.claudeAiUrl || `claude.ai → Settings → Connectors → Add custom connector → ${c.url}` };
  const name = line.slice(0, line.indexOf(':'));
  if (line.includes('✔')) return { status: 'ok', detail: `${name} connected` };
  if (/needs auth/i.test(line)) return { status: 'needs-sign-in', detail: name, fix: `in Claude Code run /mcp → ${name} → sign in with your own account` };
  return { status: 'broken', detail: line.slice(line.lastIndexOf(' - ') + 3), fix: `in Claude Code run /mcp → ${name} → reconnect` };
}

export async function doctor({ clients, connectors, reg, keychain, state = {}, smoke = false, claudeList }) {
  const rows = envRows({ needUv: connectors.some(c => c.command === 'uvx') });
  const cache = new Map();
  const configured = {};
  const ctx = { repo: REPO, nodePath: state.nodePath || process.execPath, pins: reg.pins };
  for (const client of clients) {
    const caps = reg.clients[client] || {};
    let entries;
    try { entries = listEntries(client); } catch (e) { rows.push({ client, id: '(config)', status: 'broken', detail: e.message, fix: 'fix or move that file' }); continue; }
    configured[client] = [];
    for (const c of connectors) {
      const r = entryFor(c, client, caps, { ...ctx, useClaudeAi: !!state.useClaudeAi?.[client] });
      const fixCmd = `growth-studio connect ${c.id} --client ${client}`;
      const aliasHits = (c.aliases || []).filter(a => entries[a]);
      const have = entries[c.id];
      if (r.skip) {
        const local = [...(have ? [c.id] : []), ...aliasHits];
        if (r.skip === 'claude-ai' && local.length) rows.push({ client, id: c.id, status: 'legacy', detail: `also configured locally (${local.join(', ')}) — loads twice`, fix: fixCmd });
        if (r.skip === 'claude-ai' && client === 'claude-code' && claudeList != null) { rows.push({ client, id: c.id, ...claudeAiStatus(c, claudeList) }); continue; }
        rows.push({ client, id: c.id, status: SKIP_STATUS[r.skip], detail: r.skip === 'skill' ? 'skill (no server)' : r.notice || 'not in v1' });
        continue;
      }
      if (have && aliasHits.length) rows.push({ client, id: c.id, status: 'legacy', detail: `duplicate: also configured as ${aliasHits.join(', ')}`, fix: fixCmd });
      if (!have && aliasHits.length) { rows.push({ client, id: c.id, status: 'legacy', detail: `configured under old name "${aliasHits[0]}"`, fix: fixCmd }); continue; }
      if (!have) { rows.push({ client, id: c.id, status: 'not-configured', detail: '', fix: fixCmd }); continue; }
      configured[client].push(c);
      if (!sameEntry(have, r.entry)) {
        rows.push({ client, id: c.id, status: 'legacy', detail: `not set up by growth-studio (${urlOf(have) || have.command})`, fix: `growth-studio connect ${c.id} --client ${client}` });
        continue;
      }
      if (have.command && path.isAbsolute(have.command) && !fs.existsSync(have.command)) {
        rows.push({ client, id: c.id, status: 'broken', detail: `${have.command} no longer exists`, fix: 're-run growth-studio setup' });
        continue;
      }
      const remoteOauth = c.transport === 'remote' && (c.clients?.[client]?.auth ?? c.auth) === 'oauth';
      // Claude Code holds the sign-in itself: its own list is the truth, a bare URL probe cannot see it.
      const own = remoteOauth && client === 'claude-code' && claudeList != null && claudeList.split('\n').find(l => l.startsWith(`${c.id}: ${c.url} `));
      if (own) {
        rows.push({ client, id: c.id, ...(own.includes('✔') ? { status: 'ok', detail: 'connected in Claude Code' }
          : /needs auth/i.test(own) ? { status: 'needs-sign-in', detail: 'not signed in yet', fix: `in Claude Code run /mcp → ${c.id} → sign in with your own account` }
          : { status: 'broken', detail: own.slice(own.lastIndexOf(' - ') + 3), fix: `in Claude Code run /mcp → ${c.id} → reconnect` }) });
        continue;
      }
      const key = `${c.id}:${remoteOauth ? 'oauth' : 'local'}`;
      if (!cache.has(key)) {
        cache.set(key, remoteOauth ? checkRemote(c.url)
          : c.transport === 'remote' ? (async () => {
            const s = secretState(c, keychain, state);
            return s.result || checkRemote(c.url, { headers: { Authorization: (c.secretAuth.prefix || '') + s.secrets[c.secretAuth.key] } });
          })()
          : checkLocal(c, { keychain, state, reg, smoke }));
      }
      rows.push({ client, id: c.id, ...(await cache.get(key)) });
    }
  }
  return rows.concat(toolLimitRows(reg.clients, configured));
}

const ICON = { legacy: '⚠', ok: '✔', 'check-in-claude-ai': '↗', unsupported: '–', 'not-configured': '·', 'needs-sign-in': '⚠', warn: '⚠' };

export function formatRows(rows, secrets = []) {
  const lines = rows.map(r => `${ICON[r.status] || '✖'} ${r.client.padEnd(15)} ${r.id.padEnd(14)} ${r.status}${r.detail ? ` — ${r.detail}` : ''}${r.fix ? `\n    → ${r.fix}` : ''}`);
  return redact(lines.join('\n'), secrets);
}
