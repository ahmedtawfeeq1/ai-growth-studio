#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { REPO, loadRegistry, getConnector } from '../lib/registry.mjs';
import { makeKeychain, loadState, saveState } from '../lib/keychain.mjs';
import { CLIENTS, detectClients, remove } from '../lib/clients.mjs';
import { doctor, formatRows, exitCode, claudeMcpList } from '../lib/doctor.mjs';
import { run, neededSecrets } from '../lib/run.mjs';
import { setup, prompter, connectOne, askSecrets, renderDocs } from '../lib/setup.mjs';

const HELP = `growth-studio — connect your AI tool to every growth connector with your own keys

  setup [--client x,y] [--profile p]      guided setup for the tool(s) you use
  connect <id> [--client x] [--advanced]  add one connector
  remove <id> [--client x]                remove a connector from your tools
  secret set|rm <id>                      save/delete your own key in the macOS keychain
  doctor [--client x] [--smoke]           check every connector in every tool
  run <id>                                (used inside tool configs) start a server with your keys
  docs                                    regenerate connectors/README.md
  help

Tools: ${CLIENTS.join(', ')}    Profiles: all, ads, analytics, lifecycle, revenue`;

const argv = process.argv.slice(2);
const flags = {};
const pos = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--')) { const k = a.slice(2); flags[k] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; } else pos.push(a);
}
const clientsFlag = () => {
  if (typeof flags.client !== 'string') return null;
  const list = flags.client.split(',');
  for (const c of list) if (!CLIENTS.includes(c)) throw new Error(`unknown tool "${c}" — pick from: ${CLIENTS.join(', ')}`);
  return list;
};
const io = { input: process.stdin, output: process.stdout };
const out = s => console.log(s);

async function main() {
  const [cmd, a1, a2] = pos;
  const reg = loadRegistry();
  switch (cmd) {
    case 'setup':
      await setup(io, { clients: clientsFlag(), profile: typeof flags.profile === 'string' ? flags.profile : undefined });
      return 0;
    case 'connect': {
      const c = getConnector(reg, a1);
      if (flags.advanced) { out(`${c.name} — advanced path:\n  ${c.advanced || 'none; the simple path is the only one.'}`); return 0; }
      const explicit = clientsFlag();
      const clients = explicit || detectClients();
      if (!clients.length) { out(`No AI tools found on this Mac — pass --client <${CLIENTS.join('|')}>`); return 1; }
      const p = prompter(io);
      try {
        if (!explicit && (await p.ask(`Write ${c.name} to ${clients.map(x => reg.clients[x].name).join(', ')}? [Y/n] `)).toLowerCase() === 'n') { out('Nothing written. Pick tools with --client.'); return 0; }
        const state = { secrets: {}, ...loadState(), nodePath: process.execPath, path: process.env.PATH };
        saveState(state);
        await connectOne(c, clients, { reg, ask: p.ask, out, keychain: makeKeychain(), state });
      } finally { p.close(); }
      return 0;
    }
    case 'remove': {
      const c = getConnector(reg, a1);
      for (const client of clientsFlag() || CLIENTS) for (const n of [c.id, ...(c.aliases || [])]) remove(client, n);
      out(`✔ removed ${c.id}`);
      return 0;
    }
    case 'secret': {
      const c = getConnector(reg, a2);
      const kc = makeKeychain();
      const keys = c.secrets?.map(s => s.key) || neededSecrets(c);
      if (!keys.length) { out(`${c.id} has no keys — it signs in from your tool.`); return 0; }
      if (a1 === 'rm') { for (const k of keys) kc.del(c.id, k); out(`✔ deleted ${keys.join(', ')}`); return 0; }
      if (a1 !== 'set') throw new Error('usage: growth-studio secret set|rm <id>');
      const p = prompter(io);
      try { await askSecrets(c, keys, { ask: p.ask, out, keychain: kc }); } finally { p.close(); }
      return 0;
    }
    case 'run':
      return run(a1);
    case 'doctor': {
      const kc = makeKeychain();
      const clients = clientsFlag() || detectClients();
      const claudeList = clients.includes('claude-code') ? claudeMcpList() : undefined;
      const rows = await doctor({ clients, connectors: reg.connectors, reg, keychain: kc, state: loadState(), smoke: !!flags.smoke, claudeList });
      out(formatRows(rows));
      return exitCode(rows);
    }
    case 'docs':
      fs.writeFileSync(path.join(REPO, 'connectors', 'README.md'), renderDocs(reg));
      out('✔ connectors/README.md');
      return 0;
    case 'help': case undefined:
      out(HELP);
      return 0;
    default:
      out(`unknown command "${cmd}"\n\n${HELP}`);
      return 1;
  }
}

main().then(code => { process.exitCode = code; }, e => { console.error(e.message.startsWith('✖') || e.message.startsWith('growth-studio') ? e.message : `✖ ${e.message}`); process.exitCode = 1; });
