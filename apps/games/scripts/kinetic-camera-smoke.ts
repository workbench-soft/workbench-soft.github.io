import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Page } from 'playwright';
import { clearWorkshop, connected, place } from './kinetic-smoke-helpers.ts';
import { cameraTouchSmoke } from './kinetic-camera-touch-smoke.ts';
import { cameraViewSmoke } from './kinetic-camera-view-smoke.ts';
import { cameraLayoutSmoke } from './kinetic-camera-layout-smoke.ts';
import { partCount, watchCameraEdits } from './kinetic-camera-support.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';

export async function cameraSmoke(source: Page, peer: Page) {
  const browser = source.context().browser();
  assert.ok(browser);
  const touch = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const desktop = await browser.newContext({ viewport: peer.viewportSize() ?? { width: 1280, height: 800 } });
  let failurePage: Page | undefined;
  try {
    const a = await touch.newPage();
    failurePage = a;
    const b = await desktop.newPage();
    const errors: string[] = [];
    const origin = new URL(source.url()).origin;
    for (const page of [a, b]) {
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push('Console: ' + message.text());
      });
      page.on('response', (response) => {
        if (
          response.status() >= 400 &&
          new URL(response.url()).origin === origin &&
          ['document', 'script', 'stylesheet', 'font', 'image'].includes(response.request().resourceType())
        )
          errors.push(`Asset ${response.status()}: ${new URL(response.url()).pathname}`);
      });
    }
    const edits = watchCameraEdits(a);
    await a.goto(new URL('/games/kinetic/?new=1', source.url()).href);
    await connected(a);
    await b.goto(a.url());
    await connected(b);
    a.once('dialog', (dialog) => void dialog.accept());
    await a.locator('#level').selectOption('-1');
    await b.waitForFunction(() => (document.getElementById('level') as HTMLSelectElement).value === '-1');
    await clearWorkshop(a);
    await partCount(b, 0);
    const driver = await place(a, 'gearDrive', 'Motor gear', 400, 300);
    const gear = await place(a, 'gearSmall', 'Small gear', 456, 300);
    await partCount(b, 2);
    await cameraTouchSmoke(a, b, driver, gear, edits);
    await cameraViewSmoke(a, b, driver);
    await cameraLayoutSmoke(a);
    await accessibilitySmoke([a, b]);
    assert.deepEqual(errors, []);
    console.log(
      'Kinetic camera smoke: native touch, cancellation, peer safety, fit/reset, inertia and six viewports passed.',
    );
  } catch (error) {
    console.error('Kinetic camera smoke failed:', error);
    const directory = process.env.KINETIC_SCREENSHOT_DIR;
    if (directory && failurePage) {
      await mkdir(directory, { recursive: true }).catch(() => undefined);
      await failurePage.screenshot({ path: join(directory, 'w07-camera-failure.png') }).catch(() => undefined);
    }
    throw error;
  } finally {
    await touch.close();
    await desktop.close();
  }
}
