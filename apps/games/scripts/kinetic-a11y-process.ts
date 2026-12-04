import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { closeSync, openSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { accessibilityDirectory } from './kinetic-a11y-evidence.ts';

export async function nativeChromium(profile: string, extension: string) {
  await mkdir(accessibilityDirectory, { recursive: true });
  const log = openSync(join(accessibilityDirectory, 'browser.log'), 'w');
  const process = spawn(
    chromium.executablePath(),
    [
      '--no-sandbox',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-infobars',
      '--test-type=',
      '--disable-dev-shm-usage',
      '--enable-unsafe-swiftshader',
      '--window-size=1280,1024',
      '--remote-debugging-address=127.0.0.1',
      '--remote-debugging-port=0',
      '--user-data-dir=' + profile,
      '--disable-extensions-except=' + extension,
      '--load-extension=' + extension,
      'about:blank',
    ],
    { stdio: ['ignore', log, log] },
  );
  closeSync(log);
  let launchError: Error | undefined;
  process.once('error', (error) => {
    launchError = error;
  });
  const exited = new Promise<void>((resolve) => process.once('close', () => resolve()));
  const stop = async () => {
    if (process.exitCode === null) process.kill('SIGTERM');
    const timeout = setTimeout(() => process.kill('SIGKILL'), 3000);
    await exited;
    clearTimeout(timeout);
  };
  try {
    let port = '';
    const deadline = performance.now() + 10_000;
    while (!port && performance.now() < deadline) {
      if (launchError) throw launchError;
      assert.equal(process.exitCode, null, 'The isolated native Chromium process is running');
      port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '')).split('\n')[0];
      if (!port) await new Promise((resolve) => setTimeout(resolve, 50));
    }
    assert.match(port, /^\d+$/, 'Chromium publishes its own loopback debugging port');
    const browser = await chromium.connectOverCDP('http://127.0.0.1:' + port, { noDefaults: true, isLocal: true });
    return { browser, stop };
  } catch (error) {
    await stop();
    throw error;
  }
}
