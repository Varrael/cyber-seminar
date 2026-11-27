import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../backend/', import.meta.url));
if (!existsSync(new URL('../backend/dist/index.js', import.meta.url))) {
  console.error('Download the backend build branch into ./backend. See README.md.');
  process.exit(1);
}

const server = spawn(process.execPath, ['dist/index.js'], {
  cwd,
  stdio: 'inherit',
  env: { ...process.env, DATABASE_URL: 'file:./dev.db' },
});
server.on('exit', code => { process.exitCode = code ?? 1; });
