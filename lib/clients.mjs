import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const CLIENTS = ['claude-code', 'claude-desktop', 'antigravity', 'gemini', 'codex'];

// A problem with one tool's setup: skip that tool, keep going with the others.
export class ClientSkip extends Error {}
export class ConfigParseError extends ClientSkip {
  constructor(file) { super(`${file} is not valid JSON — this tool was skipped and the file left unchanged; fix or move it, then re-run`); this.file = file; }
}

const run = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

export function configPath(client) {
  const h = os.homedir();
  return {
    'claude-code': path.join(h, '.claude.json'),
    'claude-desktop': path.join(h, 'Library', 'Application Support', 'Claude', 'claude_desktop_config.json'),
    antigravity: path.join(h, '.gemini', 'config', 'mcp_config.json'),
    gemini: path.join(h, '.gemini', 'settings.json'),
    codex: path.join(h, '.codex', 'config.toml'),
  }[client];
}

const onPath = bin => (process.env.PATH || '').split(':').some(d => d && fs.existsSync(path.join(d, bin)));

export function detectClients() {
  const h = os.homedir();
  const has = {
    'claude-code': onPath('claude') || fs.existsSync(path.join(h, '.claude.json')),
    'claude-desktop': fs.existsSync(path.dirname(configPath('claude-desktop'))),
    antigravity: fs.existsSync(path.join(h, '.gemini', 'antigravity')) || fs.existsSync(path.dirname(configPath('antigravity'))),
    gemini: onPath('gemini') || fs.existsSync(configPath('gemini')),
    codex: onPath('codex') || fs.existsSync(path.join(h, '.codex')),
  };
  return CLIENTS.filter(c => has[c]);
}

// What to write for one connector in one client, or why to skip it.
export function entryFor(c, client, caps, { repo, nodePath, useClaudeAi = false, pins }) {
  const ov = c.clients?.[client] || {};
  const notice = ov.notice;
  if (c.transport === 'skill') return { skip: 'skill', notice };
  if (ov.mode === 'unsupported') return { skip: 'unsupported', notice };
  if (ov.mode === 'claude-ai') return { skip: 'claude-ai', notice: c.claudeAiUrl || notice };
  if (c.transport === 'remote' && useClaudeAi && caps.claudeAi)
    return { skip: 'claude-ai', notice: `claude.ai → Settings → Connectors → Add custom connector → ${c.url}` };

  const stdio = (command, args, env) => ({ entry: { ...(client === 'claude-code' ? { type: 'stdio' } : {}), command, args, ...(env ? { env } : {}) }, notice });
  const auth = ov.auth ?? c.auth;
  if (c.transport === 'remote' && auth === 'oauth') {
    // GUI apps start with a bare PATH; npx and mcp-remote are `#!/usr/bin/env node` scripts, so put node's dir first.
    if (caps.remote === 'mcp-remote') return stdio(path.join(path.dirname(nodePath), 'npx'), ['-y', `mcp-remote@${pins['mcp-remote']}`, c.url], { PATH: `${path.dirname(nodePath)}:/usr/bin:/bin` });
    const entry = { 'claude-code': { type: 'http', url: c.url }, antigravity: { serverUrl: c.url }, gemini: { httpUrl: c.url }, codex: { url: c.url } }[client];
    return { entry, notice };
  }
  if (c.auth === 'own-keychain')
    return stdio(c.command === 'node' ? nodePath : c.command, c.args.map(a => a.replace('${REPO}', repo)));
  return stdio(nodePath, [path.join(repo, 'bin', 'growth-studio.mjs'), 'run', c.id]);
}

// ---------- JSON clients ----------
function readJson(file) {
  if (!fs.existsSync(file)) return {};
  const raw = fs.readFileSync(file, 'utf8');
  if (!raw.trim()) return {};
  try { return JSON.parse(raw); } catch { throw new ConfigParseError(file); }
}

// One backup per file per run, under a name that never collides with the user's own .bak.
const backedUp = new Set();
const runStamp = new Date().toISOString().replace(/[:.]/g, '-');

function writeAtomic(file, text) {
  if (fs.existsSync(file)) file = fs.realpathSync(file); // write through symlinks (dotfiles repos)
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const mode = fs.existsSync(file) ? fs.statSync(file).mode & 0o777 : 0o600;
  if (fs.existsSync(file) && !backedUp.has(file)) { fs.copyFileSync(file, `${file}.growth-studio-${runStamp}.bak`); backedUp.add(file); }
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, text, { mode });
  fs.chmodSync(tmp, mode);
  fs.renameSync(tmp, file);
}

function editJson(client, fn) {
  const file = configPath(client);
  const cfg = readJson(file);
  cfg.mcpServers ||= {};
  fn(cfg.mcpServers);
  writeAtomic(file, JSON.stringify(cfg, null, 2) + '\n');
  return { path: file };
}

// ---------- Codex TOML (block-level edit; we never parse TOML) ----------
const tomlStr = v => (Array.isArray(v) ? `[${v.map(x => JSON.stringify(x)).join(', ')}]` : JSON.stringify(v));
const isServerHeader = (line, name) =>
  [`[mcp_servers.${name}]`, `[mcp_servers."${name}"]`].includes(line.trim()) ||
  line.trim().startsWith(`[mcp_servers.${name}.`) || line.trim().startsWith(`[mcp_servers."${name}".`);

function tomlBlocks(text) {
  const blocks = [];
  let cur = { header: null, lines: [] };
  for (const line of text.split('\n')) {
    if (/^\s*\[/.test(line)) { blocks.push(cur); cur = { header: line, lines: [line] }; } else cur.lines.push(line);
  }
  blocks.push(cur);
  return blocks;
}

function editToml(names, add) {
  const file = configPath('codex');
  const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = tomlBlocks(text).filter(b => !(b.header && names.some(n => isServerHeader(b.header, n))));
  let out = kept.map(b => b.lines.join('\n')).join('\n').replace(/\s*$/, '\n');
  if (add) {
    const [name, entry] = add;
    out += `${out.trim() ? '\n' : ''}[mcp_servers.${name}]\n${Object.entries(entry).map(([k, v]) => `${k} = ${tomlStr(v)}`).join('\n')}\n`;
  }
  writeAtomic(file, out.replace(/^\n+/, ''));
  return { path: file };
}

// ---------- public ----------
export function upsert(client, name, entry, aliases = [], { exec = run } = {}) {
  if (client === 'claude-code') {
    let old;
    try { old = listEntries(client)[name]; } catch { /* unreadable: nothing to restore */ }
    try {
      for (const n of [...aliases, name]) { try { exec('claude', ['mcp', 'remove', n, '-s', 'user']); } catch (e) { if (e.code === 'ENOENT') throw e; /* not present */ } }
      try { exec('claude', ['mcp', 'add-json', name, JSON.stringify(entry), '-s', 'user']); }
      catch (e) { if (old && e.code !== 'ENOENT') { try { exec('claude', ['mcp', 'add-json', name, JSON.stringify(old), '-s', 'user']); } catch { /* best effort */ } } throw e; }
    } catch (e) {
      if (e.code === 'ENOENT') throw new ClientSkip('Claude Code CLI not found — install it (npm i -g @anthropic-ai/claude-code) or pick another tool');
      throw e;
    }
    return { path: configPath(client) };
  }
  if (client === 'codex') return editToml([...aliases, name], [name, entry]);
  return editJson(client, s => { for (const a of aliases) delete s[a]; s[name] = entry; });
}

export function remove(client, name, { exec = run } = {}) {
  if (client === 'claude-code') { try { exec('claude', ['mcp', 'remove', name, '-s', 'user']); } catch { /* not present */ } return; }
  if (!(name in listEntries(client))) return; // nothing to remove: don't create or rewrite the file
  if (client === 'codex') { editToml([name], null); return; }
  editJson(client, s => { delete s[name]; });
}

export function listEntries(client) {
  if (client === 'codex') {
    const file = configPath('codex');
    if (!fs.existsSync(file)) return {};
    const out = {};
    for (const b of tomlBlocks(fs.readFileSync(file, 'utf8'))) {
      const m = b.header?.trim().match(/^\[mcp_servers\.(?:"([^"]+)"|([A-Za-z0-9_-]+))\]$/);
      if (m) out[m[1] || m[2]] = Object.fromEntries(b.lines.slice(1).map(l => l.match(/^(\w+)\s*=\s*(.+)$/)).filter(Boolean).map(x => { try { return [x[1], JSON.parse(x[2])]; } catch { return [x[1], x[2]]; } }));
    }
    return out;
  }
  return readJson(configPath(client)).mcpServers || {};
}
