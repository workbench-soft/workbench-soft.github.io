import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { modeMatch, modeMatches } from './kinetic-modes-smoke.ts';

// Complete matches with a Worker restart in the middle, on a local Worker this script owns.
// pnpm build, then: node scripts/kinetic-modes-acceptance.ts [modes] [player counts] [port]
const [modes = Object.keys(modeMatches).join(), counts = '2,4,12', port = '8791'] = process.argv.slice(2);
const origin = 'http://127.0.0.1:' + port;
const state = await mkdtemp(join(tmpdir(), 'kinetic-modes-'));
let worker: ChildProcess;

async function start() {
  const wrangler = ['node_modules/wrangler/bin/wrangler.js', 'dev', '--local', '--persist-to', state];
  const ports = ['--port', port, '--inspector-port', String(Number(port) + 1000)];
  worker = spawn(process.execPath, [...wrangler, ...ports], { detached: true, stdio: 'ignore' });
  for (let i = 0; i < 120; i++) {
    const ready = await fetch(origin + '/games/kinetic/').then(
      (response) => response.ok,
      () => false,
    );
    if (ready) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('The local Worker did not start');
}

// A hard stop: the room keeps only what it already stored.
async function stop() {
  const closed = once(worker, 'exit');
  process.kill(-worker.pid!, 'SIGKILL');
  await closed;
}

async function restart() {
  await stop();
  await start();
}

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
await start();
try {
  for (const count of counts.split(',').map(Number))
    for (const mode of modes.split(',')) {
      const elapsedMs = await modeMatch(browser, origin, mode, count, restart);
      console.log('KINETIC_MODE_MATCH ' + JSON.stringify({ mode, count, restarted: true, elapsedMs }));
    }
} finally {
  await browser.close();
  await stop();
  await rm(state, { recursive: true, force: true });
}
