import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { dirname as require_dirname } from 'node:path';
import { PassThrough } from 'node:stream';
import { spawnSync } from 'node:child_process';
import { tempHome, fakeSecurity } from './helpers.mjs';
import { setup, renderDocs } from '../lib/setup.mjs';
import { makeKeychain, loadState } from '../lib/keychain.mjs';
import { configPath } from '../lib/clients.mjs';
import { loadRegistry } from '../lib/registry.mjs';

async function session(answers, extra = {}) {
  const input = new PassThrough();
  const output = new PassThrough();
  let text = '';
  output.on('data', d => { text += d; });
  input.end(answers.join('\n') + '\n');
  const sec = extra.sec || fakeSecurity();
  const calls = [];
  await setup({ input, output }, {
    keychain: makeKeychain({ exec: sec.exec, platform: 'darwin' }),
    exec: (cmd, args) => { calls.push([cmd, ...args]); return ''; },
    detect: () => [],
    doctor: async () => [],
    ...extra.deps,
  });
  return { text, sec, calls };
}

test('antigravity + analytics writes entries, stores clarity token only in keychain', async () => {
  tempHome();
  const { text, sec } = await session(['antigravity', 'analytics', '', 'tok-clarity-123']);
  const cfgText = fs.readFileSync(configPath('antigravity'), 'utf8');
  const servers = JSON.parse(cfgText).mcpServers;
  for (const id of ['gtm', 'ga4', 'clarity']) assert.ok(servers[id], `missing ${id}`);
  assert.match(text, /Data export/);
  assert.ok(sec.store.has('ai-growth-studio/clarity.CLARITY_API_TOKEN'));
  assert.doesNotMatch(cfgText, /tok-clarity-123/);
  assert.doesNotMatch(text, /tok-clarity-123/);
  assert.equal(loadState().nodePath, process.execPath);
  assert.match(text, /onboarding-setup/);
});

test('antigravity + ads shows the EMPLOYEE notice before asking for the token', async () => {
  tempHome();
  const { text } = await session(['antigravity', 'ads', '', 'EAAtoken123']);
  const notice = text.indexOf('EMPLOYEE');
  const prompt = text.indexOf('META_SYSTEM_USER_TOKEN');
  assert.ok(notice >= 0 && prompt > notice, 'notice must come before the prompt');
});

test('claude code + claude.ai connectors: meta-ads is not written locally', async () => {
  tempHome();
  const { text, calls } = await session(['claude-code', 'Y', 'ads', '']);
  assert.ok(!calls.some(c => c.includes('add-json') && c.includes('meta-ads')));
  assert.match(text, /claude\.ai/);
});

test('running the same session twice gives the same config', async () => {
  tempHome();
  const sec = fakeSecurity();
  await session(['antigravity', 'analytics', '', 'tok-clarity-123'], { sec });
  const first = fs.readFileSync(configPath('antigravity'), 'utf8');
  await session(['antigravity', 'analytics', '', ''], { sec });
  assert.equal(fs.readFileSync(configPath('antigravity'), 'utf8'), first);
  assert.ok(sec.store.has('ai-growth-studio/clarity.CLARITY_API_TOKEN'), 'enter keeps the current key');
});

test('docs table lists every connector', () => {
  const md = renderDocs(loadRegistry());
  for (const c of loadRegistry().connectors) assert.ok(md.includes(c.name), c.name);
});

test('cli help exits 0, unknown command exits 1 with help', () => {
  const ok = spawnSync(process.execPath, ['bin/growth-studio.mjs', 'help'], { encoding: 'utf8' });
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /setup/);
  const bad = spawnSync(process.execPath, ['bin/growth-studio.mjs', 'nope'], { encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.match(bad.stdout + bad.stderr, /setup/);
});

test('a broken config skips only that tool, the others are written', async () => {
  tempHome();
  fs.mkdirSync(require_dirname(configPath('gemini')), { recursive: true });
  fs.writeFileSync(configPath('gemini'), '{ broken');
  const { text } = await session(['antigravity,gemini', 'analytics', '', 'tok-clarity-123']);
  const servers = JSON.parse(fs.readFileSync(configPath('antigravity'), 'utf8')).mcpServers;
  for (const id of ['gtm', 'ga4', 'clarity']) assert.ok(servers[id], `missing ${id}`);
  assert.match(text, /settings\.json is not valid JSON/);
  assert.equal(fs.readFileSync(configPath('gemini'), 'utf8'), '{ broken');
});

test('no claude CLI skips Claude Code with a fix, setup goes on', async () => {
  tempHome();
  const exec = (cmd) => { if (cmd === 'claude') { const e = new Error('ENOENT'); e.code = 'ENOENT'; throw e; } return ''; };
  const { text } = await session(['claude-code,antigravity', 'n', 'analytics', '', 'tok'], { deps: { exec } });
  assert.match(text, /Claude Code CLI not found/);
  assert.ok(JSON.parse(fs.readFileSync(configPath('antigravity'), 'utf8')).mcpServers.gtm);
});

test('claude.ai route removes the old local entry and its aliases', async () => {
  tempHome();
  const { calls } = await session(['claude-code', 'Y', 'analytics', 'gtm']);
  assert.ok(calls.some(c => c.join(' ') === 'claude mcp remove gtm -s user'));
  assert.ok(calls.some(c => c.join(' ') === 'claude mcp remove google-tag-manager -s user'));
  assert.ok(!calls.some(c => c.includes('add-json')));
});
