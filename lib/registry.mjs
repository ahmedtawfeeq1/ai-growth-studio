import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const REGISTRY_FILE = path.join(REPO, 'connectors', 'registry.json');
export const IDS_FILE = path.join(REPO, 'connectors', 'ids.json');

export const loadRegistry = (file = REGISTRY_FILE) => JSON.parse(fs.readFileSync(file, 'utf8'));
export const loadIds = () => JSON.parse(fs.readFileSync(IDS_FILE, 'utf8'));

// npx -y pkg@1.2.3  |  uvx pkg@1.2.3 / pkg==1.2.3
function unpinned(c) {
  const a = c.args || [];
  const pkg = c.command === 'npx' ? a.find(x => !x.startsWith('-')) : c.command === 'uvx' ? a[0] : null;
  if (!pkg) return null;
  const body = pkg.startsWith('@') ? pkg.slice(1) : pkg;
  return body.includes('@') || body.includes('==') ? null : pkg;
}

export function validateRegistry(reg) {
  const errs = [];
  const ids = new Set();
  for (const c of reg.connectors || []) {
    if (!c.id) { errs.push('connector without id'); continue; }
    if (ids.has(c.id)) errs.push(`${c.id}: duplicate id`);
    ids.add(c.id);
    for (const f of ['name', 'transport', 'auth', 'access']) if (!c[f]) errs.push(`${c.id}: missing ${f}`);
    if (c.transport === 'local' && !c.command) errs.push(`${c.id}: local connector needs command`);
    if (c.transport === 'remote' && !c.url && !c.clients) errs.push(`${c.id}: remote connector needs url`);
    const p = unpinned(c);
    if (p) errs.push(`${c.id}: unpinned package "${p}"`);
    for (const k of Object.keys(c.clients || {})) if (reg.clients && !reg.clients[k]) errs.push(`${c.id}: unknown client "${k}"`);
  }
  for (const [name, list] of Object.entries(reg.profiles || {}))
    for (const id of list) if (!ids.has(id)) errs.push(`profile ${name}: unknown connector "${id}"`);
  return errs;
}

export function getConnector(reg, id) {
  const c = reg.connectors.find(x => x.id === id);
  if (!c) throw new Error(`unknown connector "${id}"`);
  return c;
}

export function resolveProfile(reg, name) {
  if (name === 'all') return reg.connectors;
  const list = reg.profiles[name];
  if (!list) throw new Error(`unknown profile "${name}" (${['all', ...Object.keys(reg.profiles)].join(', ')})`);
  return list.map(id => getConnector(reg, id));
}
