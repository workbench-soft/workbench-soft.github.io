import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

/** A real local workerd with its own storage folder, killed without any shutdown. */
export function crashWorker(port: number) {
  const storage = mkdtempSync(join(tmpdir(), 'kinetic-crash-'));
  const origin = `http://127.0.0.1:${port}`;
  const args = ['exec', 'wrangler', 'dev', '--local', '--port', `${port}`, '--inspector-port', `${port + 1000}`];
  let group: number | undefined;

  async function start() {
    const began = Date.now();
    // Its own process group, so one signal reaches wrangler and every workerd child.
    group = spawn('pnpm', [...args, '--persist-to', storage], { detached: true, stdio: 'ignore' }).pid;
    while (Date.now() - began < 60_000) {
      if (
        await fetch(origin + '/games/kinetic/').then(
          (r) => r.ok,
          () => false,
        )
      )
        return Date.now() - began;
      await delay(100);
    }
    throw new Error('The local Worker did not start');
  }

  async function kill() {
    if (group === undefined) return;
    process.kill(-group, 'SIGKILL');
    group = undefined;
    while (
      await fetch(origin).then(
        () => true,
        () => false,
      )
    )
      await delay(50);
  }

  async function dispose() {
    await kill();
    rmSync(storage, { recursive: true, force: true });
  }
  return { origin, start, kill, dispose };
}
