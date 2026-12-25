import assert from 'node:assert/strict';
import { observePublishedStartup, readStartupFiles } from './paint-perf-startup-page.mjs';

// A new browser context has an empty cache and empty storage.
export async function sampleStartup(browser, url, slowdown) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    serviceWorkers: 'block',
    locale: 'en-US',
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const session = await context.newCDPSession(page);
    if (slowdown > 1) await session.send('Emulation.setCPUThrottlingRate', { rate: slowdown });
    await page.addInitScript(observePublishedStartup);
    await page.goto(url, { waitUntil: 'load' });
    // The browser reports its paints a moment after they happen.
    await page.waitForFunction(
      () => ['reactMs', 'firstPaintMs', 'largestPaintMs'].every((key) => window.paintStartup[key] > 0),
      undefined,
      { timeout: 30_000 },
    );
    const files = await page.evaluate(readStartupFiles);
    const timing = await page.evaluate(() => window.paintStartup);
    await drawStroke(page);
    assert.deepEqual(errors, [], 'the editor starts without errors');
    return { timing, files };
  } finally {
    await context.close();
  }
}

async function drawStroke(page) {
  const box = await page.locator('#image').boundingBox();
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const pixel = () =>
    page.locator('#image').evaluate((canvas) => {
      const { width, height } = canvas;
      return Array.from(canvas.getContext('2d').getImageData(width / 2, height / 2, 1, 1).data);
    });
  const before = await pixel();
  await page.mouse.move(middle.x - 12, middle.y);
  await page.mouse.down();
  await page.mouse.move(middle.x + 12, middle.y, { steps: 4 });
  await page.mouse.up();
  assert.notDeepEqual(await pixel(), before, 'the first brush stroke draws');
}
