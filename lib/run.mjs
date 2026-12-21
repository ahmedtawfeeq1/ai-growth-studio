import { spawn } from 'node:child_process';
import os from 'node:os';
import { REPO, loadRegistry, getConnector } from './registry.mjs';
import { makeKeychain, loadState } from './keychain.mjs';

const expandHome = (p, home) => (p.startsWith('~/') ? home + p.slice(1) : p);

// Secret keys a launch needs: remote+secret → the auth key; local → every declared secret.
export function neededSecrets(c) {
  if (c.transport === 'remote') return c.secretAuth ? [c.secretAuth.key] : [];
  return (c.secrets || []).map(s => s.key);
}

// Pure: what to exec. Secret values go only into env; argv gets non-secret paths (argSecrets) and REPO.
export function buildLaunch(c, secrets, { repo = REPO, state = {}, home = os.homedir(), pins = loadRegistry().pins } = {}) {
  const env = { ...process.env, ...(c.env || {}) };
  if (state.path) env.PATH = `${state.path}:${process.env.PATH || ''}`;
  if (c.transport === 'remote') {
    const a = c.secretAuth;
    env.AUTH_HEADER = (a.prefix || '') + secrets[a.key];
    return { cmd: 'npx', args: ['-y', `mcp-remote@${pins['mcp-remote']}`, c.url, '--header', `${a.header}:\${AUTH_HEADER}`], env };
  }
  const argKeys = new Set(c.argSecrets || []);
  for (const [k, v] of Object.entries(secrets)) env[k] = argKeys.has(k) ? expandHome(v, home) : v;
  const args = (c.args || []).map(a => a.replace(/\$\{(\w+)\}/g, (m, k) =>
    k === 'REPO' ? repo : argKeys.has(k) ? expandHome(secrets[k], home) : m));
  return { cmd: c.command, args, env };
}

export function run(id, { reg = loadRegistry(), keychain = makeKeychain(), state = loadState(), stderr = process.stderr } = {}) {
  const c = getConnector(reg, id);
  const secrets = {};
  const missing = [];
  for (const k of neededSecrets(c)) {
    const v = keychain.get(id, k);
    if (v == null || v === '') missing.push(k); else secrets[k] = v;
  }
  if (missing.length) {
    stderr.write(`✖ ${id}: missing ${missing.join(', ')}. Run: growth-studio secret set ${id}\n`);
    return Promise.resolve(2);
  }
  const { cmd, args, env } = buildLaunch(c, secrets, { state, pins: reg.pins });
  const child = spawn(cmd, args, { stdio: 'inherit', env });
  for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => child.kill(sig));
  return new Promise(resolve => {
    child.on('error', e => { stderr.write(`✖ ${id}: cannot start ${cmd}: ${e.message}\n`); resolve(127); });
    child.on('exit', code => resolve(code ?? 1));
  });
}
