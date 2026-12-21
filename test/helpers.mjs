import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Temp HOME so state/config writes never touch the real machine.
export function tempHome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gh home '));
  process.env.HOME = dir;
  return dir;
}

// In-memory stand-in for the macOS `security` CLI (same argv/stdin contract).
export function fakeSecurity() {
  const store = new Map();
  const calls = [];
  const exec = (cmd, args, opts = {}) => {
    calls.push({ cmd, args, opts });
    if (opts.shell) throw new Error('shell must not be used');
    const flag = (a, f) => a[a.indexOf(f) + 1];
    if (args[0] === '-i') {
      const a = opts.input.trim().split(/\s+/);
      store.set(`${flag(a, '-s')}/${flag(a, '-a')}`, flag(a, '-w'));
      return '';
    }
    const k = `${flag(args, '-s')}/${flag(args, '-a')}`;
    if (args[0] === 'find-generic-password') {
      if (!store.has(k)) { const e = new Error('not found'); e.status = 44; throw e; }
      return store.get(k) + '\n';
    }
    if (args[0] === 'delete-generic-password') { store.delete(k); return ''; }
    throw new Error('unexpected ' + args[0]);
  };
  return { exec, store, calls };
}
