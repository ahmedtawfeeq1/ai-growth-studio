// Runs lib/run.mjs against fake-mcp with a fake keychain holding FAKE_SECRET.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from '../../lib/run.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const reg = { connectors: [{ id: 'fake', transport: 'local', auth: 'secret', command: process.execPath, args: [path.join(here, 'fake-mcp.mjs')], secrets: [{ key: 'FAKE_SECRET' }] }] };
const keychain = { get: () => 's3cr3t' };
process.exitCode = await run('fake', { reg, keychain, state: {} });
