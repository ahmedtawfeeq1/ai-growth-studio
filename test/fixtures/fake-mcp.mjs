// Minimal stdio MCP server for tests. FAKE_MCP_EXIT=1 → print a secret-looking line to stderr and exit 1.
import readline from 'node:readline';
if (process.env.FAKE_MCP_EXIT) { console.error(`boom token=${process.env.FAKE_SECRET || ''}`); process.exit(1); }
const tools = [{ name: 'a' }, { name: 'b' }, { name: 'echo_env', description: 'returns env var' }];
const rl = readline.createInterface({ input: process.stdin });
const send = (id, result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
rl.on('line', line => {
  const m = JSON.parse(line);
  if (m.method === 'initialize') send(m.id, { protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'fake', version: '1' } });
  else if (m.method === 'tools/list') send(m.id, { tools });
  else if (m.method === 'tools/call' && m.params.name === 'expired') send(m.id, { isError: true, content: [{ type: 'text', text: '{"status":401,"message":"Session expired, please log in again."}' }] });
  else if (m.method === 'tools/call') send(m.id, { content: [{ type: 'text', text: String(process.env[m.params.arguments.name] ?? '') }] });
});
