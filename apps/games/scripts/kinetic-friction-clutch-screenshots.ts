import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { closePanels, paint, selectPart } from './kinetic-panel-smoke-support.ts';

export async function clutchScreenshots(a: Page, b: Page, clutch: string) {
  for (const page of [a, b]) {
    await selectPart(page, clutch);
    const details = page.locator('#part-properties');
    if (!(await details.evaluate((node) => (node as HTMLDetailsElement).open)))
      await details.locator('summary').click();
  }
  const directory = process.env.KINETIC_SCREENSHOT_DIR;
  if (directory) await mkdir(directory, { recursive: true });
  if ((await a.locator('#orbit').getAttribute('aria-pressed')) === 'true') await a.locator('#orbit').click();
  if (directory) await a.screenshot({ path: join(directory, 'w03-clutch-desktop-2d.png'), fullPage: true });
  await a.locator('#orbit').click();
  await a.locator('canvas.kinetic-3d').waitFor({ state: 'visible' });
  await paint(a);
  await a.waitForFunction(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('canvas.kinetic-3d');
    const context = canvas?.getContext('webgl2');
    return (
      canvas?.isConnected &&
      context &&
      !context.isContextLost() &&
      context.drawingBufferWidth > 0 &&
      context.drawingBufferHeight > 0 &&
      getComputedStyle(canvas).display !== 'none'
    );
  });
  assert.doesNotMatch((await a.locator('#notice').textContent()) ?? '', /3D acceleration unavailable/);
  if (directory) await a.screenshot({ path: join(directory, 'w03-clutch-desktop-3d.png'), fullPage: true });
  await a.locator('#orbit').click();
  await a.locator('canvas.kinetic-3d').waitFor({ state: 'hidden' });
  if (directory) await b.screenshot({ path: join(directory, 'w03-clutch-mobile.png'), fullPage: true });
  await closePanels(b);
  await paint(b);
  if (directory) await b.screenshot({ path: join(directory, 'w03-clutch-mobile-board.png'), fullPage: true });
}
