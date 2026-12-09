import assert from 'node:assert/strict';
import { once } from 'node:events';
import { resourceArtwork } from './paint-browser-upscale-resources-support.mjs';

async function openRealUpscale(page, model, scale) {
  await page.locator('#upscale').click();
  await page.locator('#upscaleModel').selectOption(model);
  await page.locator('#upscaleFactor').selectOption(String(scale));
}

async function cancelRealUpscale(page, before) {
  const workers = [];
  const watch = (worker) => {
    if (new URL(worker.url()).pathname === '/paint/upscale-worker.js') workers.push(worker);
  };
  page.on('worker', watch);
  try {
    const started = performance.now();
    await page.locator('#upscaleStart').click();
    await page.locator('#upscaleClose').focus();
    const statusHandle = await page.waitForFunction(
      () => {
        const status = document.getElementById('upscaleStatus').textContent;
        const tile = /^(GPU|CPU) · tile (\d+) \/ (\d+)$/.exec(status);
        return tile && Number(tile[2]) > 0 && Number(tile[2]) < Number(tile[3]) ? status : false;
      },
      null,
      { timeout: 120_000 },
    );
    const status = await statusHandle.jsonValue();
    await statusHandle.dispose();
    assert.equal(workers.length, 1, 'Exactly one actual inference worker started');
    const close = page.locator('#upscaleClose');
    assert.equal(await close.textContent(), 'Cancel');
    assert.equal(await page.locator('#upscalePreview').isVisible(), false, 'There is no completed preview at cancel');
    const cancelling = performance.now();
    await Promise.all([
      once(workers[0], 'close', { signal: AbortSignal.timeout(5_000) }),
      page.keyboard.press('Enter'),
    ]);
    const workerCloseMs = performance.now() - cancelling;
    await page.locator('#upscaleDialog').waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.id === 'upscale');
    assert.deepEqual(await resourceArtwork(page), before, 'Cancelled real inference preserves artwork and history');
    return { status, timeToCancelMs: cancelling - started, workerCloseMs, focusRestored: true };
  } finally {
    page.off('worker', watch);
  }
}

export async function prepareRealUpscale(page, { model, scale, cancel }, before) {
  await openRealUpscale(page, model, scale);
  const cancellation = cancel ? await cancelRealUpscale(page, before) : null;
  if (cancellation) {
    await openRealUpscale(page, model, scale);
    assert.equal(
      await page.locator('#upscalePreview').isVisible(),
      false,
      'Cancelled worker has no preview on restart',
    );
  }
  await page.locator('#upscaleStatus').evaluate((node) => {
    window.paintRealUpscaleStatuses = [node.textContent];
    const observer = new MutationObserver(() => {
      const history = window.paintRealUpscaleStatuses;
      if (history.at(-1) !== node.textContent) history.push(node.textContent);
    });
    observer.observe(node, { childList: true, characterData: true, subtree: true });
    window.paintRealUpscaleObserver = observer;
  });
  return cancellation;
}
