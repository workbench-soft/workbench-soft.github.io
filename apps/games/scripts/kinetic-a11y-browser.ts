import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { nativeBrowserState } from './kinetic-a11y-native.ts';
import { nativeChromium } from './kinetic-a11y-process.ts';

export async function launchAccessibilityBrowser() {
  assert.ok(process.env.DISPLAY, 'Run the native browser harness inside its isolated Xvfb session');
  const directory = await mkdtemp(join(tmpdir(), 'kinetic-a11y-'));
  const extension = join(directory, 'extension');
  await mkdir(extension);
  await Promise.all([
    writeFile(
      join(extension, 'manifest.json'),
      JSON.stringify({
        manifest_version: 3,
        name: 'Kinetic CI native zoom',
        version: '1.0',
        background: { service_worker: 'background.js' },
      }),
    ),
    writeFile(join(extension, 'background.js'), 'chrome.runtime.onInstalled.addListener(() => {});\n'),
  ]);
  let native: Awaited<ReturnType<typeof nativeChromium>> | undefined;
  try {
    native = await nativeChromium(join(directory, 'profile'), extension);
    const context = native.browser.contexts()[0];
    context.setDefaultTimeout(10_000);
    const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'));
    const page = context.pages()[0] ?? (await context.newPage());
    await page.bringToFront();
    await nativeBrowserState(worker, { zoom: 1, normalWindow: true });
    return {
      context,
      worker,
      page,
      close: async () => {
        try {
          await native!.browser.close();
        } finally {
          await native!.stop();
          await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
        }
      },
    };
  } catch (error) {
    await native?.browser.close().catch(() => undefined);
    await native?.stop();
    await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    throw error;
  }
}
