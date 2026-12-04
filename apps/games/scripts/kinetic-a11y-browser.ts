import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, type BrowserContext } from 'playwright';
import { nativeBrowserState } from './kinetic-a11y-native.ts';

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
  let context: BrowserContext | undefined;
  try {
    context = await chromium.launchPersistentContext(join(directory, 'profile'), {
      channel: 'chromium',
      headless: false,
      viewport: null,
      args: [
        '--enable-unsafe-swiftshader',
        '--window-size=1280,1024',
        '--disable-extensions-except=' + extension,
        '--load-extension=' + extension,
      ],
    });
    context.setDefaultTimeout(10_000);
    const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'));
    const page = context.pages()[0] ?? (await context.newPage());
    const nativeFocus = await context.newCDPSession(page);
    // Playwright's focus emulation suppresses actual browser fullscreen; use this sole native window's focus.
    await nativeFocus.send('Emulation.setFocusEmulationEnabled', { enabled: false });
    await page.bringToFront();
    await nativeBrowserState(worker, { zoom: 1, normalWindow: true });
    return {
      context,
      worker,
      page,
      close: async () => {
        try {
          await context!.close();
        } finally {
          await rm(directory, { recursive: true, force: true });
        }
      },
    };
  } catch (error) {
    await context?.close().catch(() => undefined);
    await rm(directory, { recursive: true, force: true });
    throw error;
  }
}
