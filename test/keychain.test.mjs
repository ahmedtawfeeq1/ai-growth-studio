import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tempHome, fakeSecurity } from './helpers.mjs';
import { makeKeychain, loadState, recordSecret, statePath } from '../lib/keychain.mjs';

test('round trip keeps odd characters exact and out of argv', () => {
  const sec = fakeSecurity();
  const kc = makeKeychain({ exec: sec.exec, platform: 'darwin' });
  const value = 'a b"$c\nd' + 'x'.repeat(400);
  kc.set('clarity', 'CLARITY_API_TOKEN', value);
  assert.equal(kc.get('clarity', 'CLARITY_API_TOKEN'), value);
  for (const c of sec.calls) assert.ok(!c.args.join(' ').includes('a b'), 'value leaked into argv');
});

test('missing key returns null', () => {
  const kc = makeKeychain({ exec: fakeSecurity().exec, platform: 'darwin' });
  assert.equal(kc.get('clarity', 'NOPE'), null);
});

test('non-mac throws a clear error', () => {
  const kc = makeKeychain({ exec: fakeSecurity().exec, platform: 'linux' });
  assert.throws(() => kc.get('x', 'Y'), /keychain needs macOS \(security CLI\)/);
});

test('del removes the value', () => {
  const kc = makeKeychain({ exec: fakeSecurity().exec, platform: 'darwin' });
  kc.set('n8n', 'N8N_API_KEY', 'k');
  kc.del('n8n', 'N8N_API_KEY');
  assert.equal(kc.get('n8n', 'N8N_API_KEY'), null);
});

test('recordSecret stores expiry but never the value', () => {
  tempHome();
  recordSecret('svc', 'API_TOKEN', 7);
  const s = loadState();
  const rec = s.secrets['svc.API_TOKEN'];
  const days = (Date.parse(rec.expiresAt) - Date.parse(rec.setAt)) / 864e5;
  assert.equal(Math.round(days), 7);
  assert.deepEqual(Object.keys(rec).sort(), ['expiresAt', 'setAt']);
  assert.ok(fs.existsSync(statePath()));
});
