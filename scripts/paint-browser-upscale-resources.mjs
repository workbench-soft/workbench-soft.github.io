import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { createPaintAudit } from './paint-browser-quality-audit.mjs';
import { installUpscaleResourceFixture } from './paint-browser-upscale-resources-fixture.mjs';
import { importUpscaleResourceProject, resourceArtwork } from './paint-browser-upscale-resources-support.mjs';
import { resourceCancelRestart, resourceFailureRetry } from './paint-browser-upscale-resources-scenarios.mjs';

// Actual UI, worker, transport, tiling and cleanup with deterministic inference assets.
// This establishes resource/error semantics, not neural image quality or physical GPU memory use.
export async function verifyUpscaleResources(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const fixture = await installUpscaleResourceFixture(context, url);
  const page = await context.newPage();
  const errors = [];
  const workers = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('worker', (worker) => {
    if (worker.url().endsWith('/upscale-worker.js')) workers.push(worker);
  });
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await importUpscaleResourceProject(page);
    const before = await resourceArtwork(page);
    const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
    const audit = await createPaintAudit(page, require.resolve('axe-core/axe.min.js'));
    await page.locator('#upscale').click();
    await page.locator('#upscaleModel').selectOption('general');
    await page.locator('#upscaleFactor').selectOption('2');
    await resourceFailureRetry(page, fixture, before, audit);
    await resourceCancelRestart(page, fixture, before, audit, workers);
    await verifyMalformedReply(context, page, url, before, audit);
    assert.deepEqual(errors, [], 'Upscale resource scenarios have no uncaught browser errors.');
    console.log(
      'Upscale resources: actual worker failure/retry, tensor/session cleanup, cancellation and reply limits passed.',
    );
  } catch (error) {
    const status = await page.evaluate(() =>
      ['status', 'upscaleStatus'].map((id) => document.getElementById(id)?.textContent),
    );
    console.error('Upscale resource failure:', status, fixture.events.slice(-8), errors);
    throw error;
  } finally {
    await fixture.release();
    await context.close();
  }
}

async function verifyMalformedReply(context, page, url, before, audit) {
  // Only this receiving-boundary case substitutes a worker, with no large allocation.
  await context.route(new URL('./upscale-worker.js', url).href, (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: 'self.onmessage = () => self.postMessage({ result: { width: 8193, height: 1, pixels: new Uint8ClampedArray(4) } });',
    }),
  );
  await page.locator('#upscaleStart').click();
  await page.waitForFunction(() => {
    const status = document.getElementById('upscaleStatus').textContent;
    return !document.getElementById('upscaleStart').disabled && /invalid|unexpected|malformed/i.test(status);
  });
  assert.equal(await page.locator('#upscalePreview').isVisible(), false);
  assert.deepEqual(await resourceArtwork(page), before, 'Oversized worker reply cannot replace artwork.');
  await audit('Upscale malformed reply recovery');
}
