import readline from 'node:readline';
import path from 'node:path';
import { Writable } from 'node:stream';
import { REPO, loadRegistry, resolveProfile } from './registry.mjs';
import { makeKeychain, loadState, saveState, recordSecret } from './keychain.mjs';
import { CLIENTS, ClientSkip, detectClients, entryFor, upsert, remove } from './clients.mjs';
import { doctor as runDoctor, formatRows, claudeMcpList } from './doctor.mjs';
import { neededSecrets } from './run.mjs';

const CLAUDE_APPS = ['claude-code', 'claude-desktop'];

// Line prompter that works on a TTY (hidden secrets) and on piped input (tests).
export function prompter(io) {
  let muted = false;
  const sink = new Writable({ write(chunk, enc, cb) { if (!muted) io.output.write(chunk); cb(); } });
  const rl = readline.createInterface({ input: io.input, output: sink, terminal: !!io.input.isTTY });
  const it = rl[Symbol.asyncIterator]();
  return {
    async ask(q, { hidden = false } = {}) {
      io.output.write(q);
      muted = hidden;
      const { value, done } = await it.next();
      muted = false;
      if (hidden && io.input.isTTY) io.output.write('\n');
      return done ? '' : value.trim();
    },
    close: () => rl.close(),
  };
}

const pick = (answer, list) => answer.split(/[\s,]+/).filter(Boolean).map(a => {
  const v = /^\d+$/.test(a) ? list[Number(a) - 1] : list.find(x => x === a);
  if (!v) throw new Error(`unknown choice "${a}" — pick from: ${list.join(', ')}`);
  return v;
});

const isLauncher = r => r.entry?.args?.includes('run');

function mark(r) {
  if (r.skip === 'claude-ai') return '↗ claude.ai';
  if (r.skip === 'unsupported') return '✖ not in v1';
  if (r.skip === 'skill') return '✔ skill';
  return r.notice && isLauncher(r) ? '⚠ needs token' : '✔ works';
}

export async function askSecrets(c, keys, { ask, out, keychain }) {
  for (const key of keys) {
    const s = (c.secrets || []).find(x => x.key === key) || { key };
    const has = keychain.get(c.id, key) != null;
    const hint = has ? ' [enter = keep current]' : s.default ? ` [enter = ${s.default}]` : '';
    const v = (await ask(`  Paste your own ${key}${s.help ? ` (${s.help})` : ''}${hint}: `, { hidden: !s.default })) || (has ? '' : s.default || '');
    if (v) { keychain.set(c.id, key, v); recordSecret(c.id, key, s.expiresDays); out(`  ✔ ${key} saved to your keychain`); }
    else if (!has) out(`  · ${key} skipped — later: growth-studio secret set ${c.id}`);
  }
}

// Write one connector into the chosen clients, asking for the person's own keys where needed.
export async function connectOne(c, clients, { reg, ask, out, keychain, exec, state, skipped = new Set() }) {
  clients = clients.filter(cl => !skipped.has(cl));
  out(`\n— ${c.name}`);
  out(`  You need: ${c.access}`);
  const ctx = { repo: REPO, nodePath: state.nodePath, pins: reg.pins };
  const results = clients.map(client => [client, entryFor(c, client, reg.clients[client], { ...ctx, useClaudeAi: !!state.useClaudeAi?.[client] })]);
  for (const n of new Set(results.map(([, r]) => r.notice).filter(Boolean))) out(`  ⚠ ${n}`);
  if (results.some(([, r]) => isLauncher(r))) await askSecrets(c, neededSecrets(c), { ask, out, keychain });
  for (const [client, r] of results) {
    const name = reg.clients[client].name;
    if (r.skip === 'claude-ai') {
      // claude.ai serves it now: drop any old local copy so the tool doesn't load it twice.
      try { for (const n of [...(c.aliases || []), c.id]) remove(client, n, { exec }); }
      catch (e) { if (!(e instanceof ClientSkip)) throw e; skipped.add(client); out(`  ✖ ${name}: ${e.message}`); continue; }
      out(`  ↗ ${name}: add it in claude.ai (syncs to Claude Code/Desktop): ${r.notice}`); continue;
    }
    if (r.skip === 'unsupported') { out(`  ✖ ${name}: not available in v1`); continue; }
    if (r.skip === 'skill') { out(`  ✔ ${name}: works as a skill, nothing to install`); continue; }
    try { upsert(client, c.id, r.entry, c.aliases || [], { exec }); }
    catch (e) { if (!(e instanceof ClientSkip)) throw e; skipped.add(client); out(`  ✖ ${name}: ${e.message}`); continue; }
    out(`  ✔ ${name}: written`);
    if (c.transport === 'remote' && !isLauncher(r))
      out(`    → sign in: ${client === 'claude-code' ? 'run /mcp in Claude Code' : client === 'codex' ? `codex mcp login ${c.id}` : `open ${name}'s MCP panel`} → ${c.id} → sign in with your own account`);
    if (c.auth === 'own-keychain') out(`    → sign in via this connector's own CLI login`);
  }
}

export async function setup(io, deps = {}) {
  const reg = deps.reg || loadRegistry();
  const keychain = deps.keychain || makeKeychain();
  const exec = deps.exec;
  const out = s => io.output.write(s + '\n');
  const { ask, close } = prompter(io);
  try {
    const detected = (deps.detect || detectClients)();
    out('AI Growth Studio setup — your own keys and sign-ins, stored only in your macOS keychain.\n');
    CLIENTS.forEach((c, i) => out(`  ${i + 1}. ${reg.clients[c].name}${detected.includes(c) ? '  (found on this Mac)' : ''}`));
    const clients = deps.clients || pick((await ask(`Which tool are you setting up? ${detected.length ? `[enter = ${detected.join(', ')}] ` : ''}`)) || detected.join(','), CLIENTS);
    if (!clients.length) throw new Error('no tool chosen');

    const state = { secrets: {}, ...loadState(), nodePath: process.execPath, path: process.env.PATH };
    state.useClaudeAi ||= {};
    if (clients.some(c => CLAUDE_APPS.includes(c))) {
      const a = (await ask('Use claude.ai connectors for sign-in connectors (recommended)? [Y/n] ')).toLowerCase();
      for (const c of clients.filter(x => CLAUDE_APPS.includes(x))) state.useClaudeAi[c] = a !== 'n';
    }
    saveState(state);

    const profiles = ['all', ...Object.keys(reg.profiles)];
    const profile = deps.profile || (await ask(`Which profile? ${profiles.join(' / ')} [enter = all] `)) || 'all';
    const list = resolveProfile(reg, profile);

    const ctx = { repo: REPO, nodePath: state.nodePath, pins: reg.pins };
    out(`\n${'#'.padStart(3)}  ${'Connector'.padEnd(34)} ${clients.map(c => reg.clients[c].name.padEnd(16)).join('')} What you need`);
    const usable = [];
    list.forEach((c, i) => {
      const marks = clients.map(client => mark(entryFor(c, client, reg.clients[client], { ...ctx, useClaudeAi: !!state.useClaudeAi[client] })));
      if (marks.some(m => !m.startsWith('✖'))) usable.push(c);
      out(`${String(i + 1).padStart(3)}  ${c.name.padEnd(34)} ${marks.map(m => m.padEnd(16)).join('')} ${c.access}`);
    });
    const ans = await ask('\nConnect which? numbers or ids [enter = all that work] ');
    const chosen = ans ? pick(ans, list.map(c => c.id)).map(id => list.find(c => c.id === id)) : usable;

    const skipped = new Set();
    for (const c of chosen) await connectOne(c, clients, { reg, ask, out, keychain, exec, state, skipped });

    out('\nChecking everything (growth-studio doctor)…');
    const claudeList = clients.includes('claude-code') ? (deps.claudeMcpList || claudeMcpList)() : undefined;
    const rows = await (deps.doctor || runDoctor)({ clients, connectors: chosen, reg, keychain, state, claudeList });
    if (rows.length) out(formatRows(rows));
    out(`\nNext: open ${clients.map(c => reg.clients[c].name).join(' / ')} in this repo and run the "onboarding-setup" skill or check your connectors.`);
  } finally {
    close();
  }
}

export function renderDocs(reg) {
  const cols = CLIENTS.map(c => reg.clients[c].name);
  const ctx = { repo: '<repo>', nodePath: 'node', pins: reg.pins };
  const rows = reg.connectors.map(c => {
    const profiles = Object.entries(reg.profiles).filter(([, l]) => l.includes(c.id)).map(([p]) => p).join(', ') || 'all';
    const simple = c.transport === 'remote' ? `remote ${c.url || '(claude.ai)'}` : c.transport === 'skill' ? 'skill (no server)' : `local \`${c.command} ${(c.args || []).join(' ')}\``;
    const marks = CLIENTS.map(cl => mark(entryFor(c, cl, reg.clients[cl], { ...ctx, useClaudeAi: true })));
    return `| ${c.name} | ${profiles} | ${simple} | ${c.access} | ${marks.join(' | ')} | ${c.advanced || '—'} |`;
  });
  return [
    '# Connectors',
    '',
    'Generated by `npm run growth -- docs` from `connectors/registry.json`. Do not edit by hand.',
    '',
    `| Connector | Profiles | Simple path | What you need | ${cols.join(' | ')} | Advanced path |`,
    `|${'---|'.repeat(5 + cols.length)}`,
    ...rows,
    '',
    'Marks assume Claude apps use claude.ai connectors (↗). ⚠ = needs your own token in that tool. ✖ = not in v1.',
    '',
    '## Verified client support',
    '',
    '- Antigravity: remote servers use `serverUrl`; OAuth (dynamic client registration) is automatic. Source: antigravity.google/docs/mcp (checked 2026-12-09).',
    '- Codex: remote servers use `url`; sign in with `codex mcp login <id>`. Source: developers.openai.com/codex/mcp (checked 2026-12-09).',
    '- Gemini CLI: remote servers use `httpUrl` with automatic OAuth.',
    '- Claude Desktop: local config is stdio only, so remote servers run through `mcp-remote` (or use claude.ai connectors).',
    '- Tool limits (approx.): Antigravity 100, Codex 128. Claude Code loads tools on demand.',
    '',
  ].join('\n');
}
