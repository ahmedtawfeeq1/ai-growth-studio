import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadRegistry, validateRegistry, resolveProfile, getConnector, loadIds, REGISTRY_FILE } from '../lib/registry.mjs';

const SPEC_IDS = ['calendar', 'clarity', 'customerio', 'ga4', 'gtm', 'meta-ads', 'n8n', 'odoo', 'pagespeed', 'tiktok-ads', 'tiktok-social'];

test('registry is valid', () => {
  assert.deepEqual(validateRegistry(loadRegistry()), []);
});

test('has the 11 universal connectors', () => {
  assert.deepEqual(loadRegistry().connectors.map(c => c.id).sort(), SPEC_IDS);
});

test('validate catches bad entries', () => {
  const reg = { profiles: {}, clients: {}, connectors: [
    { id: 'x', name: 'X', profiles: [], transport: 'local', auth: 'none', access: 'a' },
    { id: 'y', name: 'Y', profiles: [], transport: 'local', auth: 'none', access: 'a', command: 'npx', args: ['-y', 'foo'] },
    { id: 'z', name: 'Z', profiles: [], transport: 'local', auth: 'none', access: 'a', command: 'uvx', args: ['bar'] },
  ] };
  const errs = validateRegistry(reg);
  assert.ok(errs.includes('x: local connector needs command'), errs.join('\n'));
  assert.ok(errs.includes('y: unpinned package "foo"'), errs.join('\n'));
  assert.ok(errs.includes('z: unpinned package "bar"'), errs.join('\n'));
});

test('profiles resolve', () => {
  const reg = loadRegistry();
  assert.deepEqual(resolveProfile(reg, 'ads').map(c => c.id), ['meta-ads', 'tiktok-ads', 'tiktok-social']);
  assert.deepEqual(resolveProfile(reg, 'analytics').map(c => c.id), ['gtm', 'ga4', 'clarity', 'pagespeed']);
  assert.deepEqual(resolveProfile(reg, 'lifecycle').map(c => c.id), ['customerio', 'n8n']);
  assert.deepEqual(resolveProfile(reg, 'revenue').map(c => c.id), ['odoo', 'calendar']);
  assert.equal(resolveProfile(reg, 'all').length, 11);
  assert.throws(() => getConnector(reg, 'nope'), /unknown connector "nope"/);
});

test('ids.json has agnostic placeholder structure', () => {
  const ids = loadIds();
  assert.equal(ids.meta.adAccountId, '');
  assert.equal(ids.tiktok.advertiserId, '');
  assert.equal(ids.gtm.containerId, '');
});

test('no secrets in registry', () => {
  assert.doesNotMatch(fs.readFileSync(REGISTRY_FILE, 'utf8'), /EAA[A-Za-z0-9]{20}|sk_[A-Za-z0-9]{20}|glsa_/);
});
