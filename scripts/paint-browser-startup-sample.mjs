import assert from 'node:assert/strict';
import { observeEditorStartup, readStartupResources } from './paint-browser-startup-observer.mjs';
import { observeStartupNetwork } from './paint-browser-startup-network.mjs';

export async function measureStartup(browser, server, frozen, variant) {
  server.select(variant);
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
    serviceWorkers: 'block',
    reducedMotion: 'reduce',
    locale: 'en-US',
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('requestfailed', (request) => errors.push(request.url() + ': ' + request.failure()?.errorText));
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(response.status() + ': ' + response.url());
    });
    const collect = await observeStartupNetwork(context, page);
    await page.addInitScript(observeEditorStartup);
    await page.goto(server.url, { waitUntil: 'domcontentloaded' });
    await page
      .waitForFunction(() => window.paintStartupBenchmark, undefined, { timeout: 20000 })
      .catch((cause) => {
        throw new Error(`${variant} editor did not become ready: ${errors.join('; ')}`, { cause });
      });
    const measured = await page.evaluate(readStartupResources);
    const resources = collect(measured.resources, frozen.assets, frozen.engines[variant]);
    assert.ok(resources.some((resource) => resource.path === '/paint/editor-engine.js'));
    const box = await page.locator('#image').boundingBox();
    assert.ok(box && box.width > 0 && box.height > 0, 'Editor canvas is visible.');
    const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await page.mouse.move(center.x, center.y);
    await page.mouse.down();
    await page.mouse.move(center.x + 12, center.y + 8, { steps: 3 });
    await page.mouse.up();
    const drawn = await page.evaluate(() => {
      const canvas = document.getElementById('image');
      const pixel = canvas.getContext('2d').getImageData(480, 300, 1, 1).data;
      return pixel[0] < 250 || pixel[1] < 250 || pixel[2] < 250;
    });
    assert.equal(drawn, true, 'A real brush stroke works immediately after the readiness mark.');
    assert.deepEqual(errors, [], 'No startup or interaction errors.');
    const sum = (key) => resources.reduce((total, resource) => total + resource[key], 0);
    return {
      variant,
      readyMs: measured.readyMs,
      frameReadyMs: measured.frameReadyMs,
      requests: resources.length,
      transferredBytes: sum('transferredBytes'),
      encodedBodyBytes: sum('encodedBodyBytes'),
      decodedBodyBytes: sum('decodedBodyBytes'),
      resources,
    };
  } finally {
    await context.close();
  }
}
