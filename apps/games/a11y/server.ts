import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

export async function gamesServer() {
  const child = spawn(process.execPath, [fileURLToPath(new URL('./worker-child.ts', import.meta.url))], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' },
  });
  let output = '';
  child.stderr.on('data', (chunk) => {
    output = (output + String(chunk)).slice(-30_000);
  });
  const close = async () => {
    if (!child.pid || child.exitCode !== null || child.signalCode !== null) return;
    const stopped = once(child, 'exit');
    child.kill('SIGTERM');
    const timer = setTimeout(() => child.kill('SIGKILL'), 5000);
    try {
      await stopped;
    } finally {
      clearTimeout(timer);
    }
  };
  try {
    const origin = await new Promise<string>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Local Worker startup timed out: ' + output)), 30_000);
      const fail = (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      };
      child.once('error', fail);
      child.once('exit', (code) => fail(new Error(`Local Worker exited ${code}: ${output}`)));
      child.stdout.on('data', (chunk) => {
        output = (output + String(chunk)).slice(-30_000);
        const address = /A11Y_WORKER (http:\/\/127\.0\.0\.1:\d+)/.exec(output)?.[1];
        if (address) {
          clearTimeout(timer);
          resolve(address);
        }
      });
    });
    return { origin, close };
  } catch (error) {
    await close();
    throw error;
  }
}
