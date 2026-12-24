import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

/** Starts Chromium as our own process on a profile, so a check can kill it without a clean shutdown. */
export async function launchKillable(chromium, profile) {
  const portFile = join(profile, 'DevToolsActivePort');
  await rm(portFile, { force: true });
  const child = spawn(
    chromium.executablePath(),
    [
      '--headless',
      '--no-sandbox',
      '--no-first-run',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  );
  const exited = once(child, 'exit');
  const kill = async () => {
    child.kill('SIGKILL');
    await exited;
  };
  try {
    let port;
    for (let i = 0; i < 100 && !port; i++) {
      await delay(100);
      port = (await readFile(portFile, 'utf8').catch(() => '')).split('\n')[0];
    }
    if (!port) throw new Error('Chromium did not open its debugging port.');
    const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`);
    return { context: browser.contexts()[0], kill };
  } catch (error) {
    await kill();
    throw error;
  }
}
