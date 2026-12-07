import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const nextBin = require.resolve('next/dist/bin/next');
const [major, minor] = process.versions.node.split('.').map(Number);

// Node 20.17–20.18 and 22.0–22.11 require --experimental-require-module for @tailwindcss/turbopack.
const needsFlag = (major === 20 && minor >= 17 && minor < 19) || (major === 22 && minor < 12);
const env = { ...process.env };
if (needsFlag && !String(env.NODE_OPTIONS || '').includes('--experimental-require-module')) {
  env.NODE_OPTIONS = `${env.NODE_OPTIONS ? `${env.NODE_OPTIONS} ` : ''}--experimental-require-module`;
}

const child = spawn(process.execPath, [nextBin, ...process.argv.slice(2)], {
  stdio: 'inherit',
  env,
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
