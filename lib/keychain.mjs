import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const SERVICE = 'ai-growth-studio';

const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], ...opts });

// Values are stored base64 ("b64:" prefix) and written via `security -i` on stdin,
// so tokens of any length/characters never appear in argv (ps) and survive exactly.
export function makeKeychain({ exec = run, platform = process.platform } = {}) {
  const guard = () => { if (platform !== 'darwin') throw new Error('growth-studio: keychain needs macOS (security CLI)'); };
  const acct = (id, key) => `${id}.${key}`;
  return {
    get(id, key) {
      guard();
      try {
        const raw = exec('security', ['find-generic-password', '-s', SERVICE, '-a', acct(id, key), '-w']).replace(/\n$/, '');
        return raw.startsWith('b64:') ? Buffer.from(raw.slice(4), 'base64').toString('utf8') : raw;
      } catch (e) {
        if (e.status === 44) return null;
        throw e;
      }
    },
    set(id, key, value) {
      guard();
      const b64 = 'b64:' + Buffer.from(String(value), 'utf8').toString('base64');
      // `security -i` splits lines at ~4 KB and echoes the rest: refuse instead of storing half a key.
      if (b64.length > 3900) throw new Error(`growth-studio: ${key} is too long for the keychain (${String(value).length} characters; max about 2900)`);
      exec('security', ['-i'], { input: `add-generic-password -U -s ${SERVICE} -a ${acct(id, key)} -w ${b64}\n` });
    },
    del(id, key) {
      guard();
      try { exec('security', ['delete-generic-password', '-s', SERVICE, '-a', acct(id, key)]); } catch (e) { if (e.status !== 44) throw e; }
    },
  };
}

// Non-secret metadata only: expiry dates, PATH and node path recorded at setup.
export const statePath = () => path.join(os.homedir(), '.config', 'ai-growth-studio', 'state.json');

export function loadState() {
  try { return JSON.parse(fs.readFileSync(statePath(), 'utf8')); } catch { return { secrets: {} }; }
}

export function saveState(state) {
  fs.mkdirSync(path.dirname(statePath()), { recursive: true });
  fs.writeFileSync(statePath(), JSON.stringify(state, null, 2) + '\n', { mode: 0o600 });
}

export function recordSecret(id, key, expiresDays, now = new Date()) {
  const s = loadState();
  s.secrets ||= {};
  s.secrets[`${id}.${key}`] = {
    setAt: now.toISOString(),
    expiresAt: expiresDays ? new Date(now.getTime() + expiresDays * 864e5).toISOString() : null,
  };
  saveState(s);
}
