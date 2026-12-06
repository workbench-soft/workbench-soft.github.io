import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { realUpscaleFixture } from './paint-browser-upscale-real-fixture.mjs';
import { measureRealUpscale } from './paint-browser-upscale-real-metrics.mjs';
import { resourceArtwork } from './paint-browser-upscale-resources-support.mjs';

export async function runRealUpscaleCase(page, { model, scale, photo, name, directory }) {
  const reference = await realUpscaleFixture(page, photo, name);
  const before = await resourceArtwork(page);
  await page.locator('#upscale').click();
  await page.locator('#upscaleModel').selectOption(model);
  await page.locator('#upscaleFactor').selectOption(String(scale));
  await page.locator('#upscaleStatus').evaluate((node) => {
    window.paintRealUpscaleStatuses = [node.textContent];
    const observer = new MutationObserver(() => {
      const history = window.paintRealUpscaleStatuses;
      if (history.at(-1) !== node.textContent) history.push(node.textContent);
    });
    observer.observe(node, { childList: true, characterData: true, subtree: true });
    window.paintRealUpscaleObserver = observer;
  });
  const start = performance.now();
  try {
    await page.locator('#upscaleStart').click();
    await page.locator('#upscalePreview').waitFor({ state: 'visible', timeout: 240_000 });
    await page.waitForFunction(() => document.querySelector('#upscaleStatus').textContent.startsWith('Ready:'));
    const durationMs = performance.now() - start;
    const { images, ...metrics } = await measureRealUpscale(page, reference, scale);
    const statuses = await page.evaluate(() => window.paintRealUpscaleStatuses);
    for (const [kind, png] of Object.entries(images))
      await writeFile(join(directory, name + '-' + kind + '.png'), Buffer.from(png.split(',')[1], 'base64'));
    const result = { name, model, scale, durationMs, statuses, ...metrics };
    await writeFile(join(directory, name + '.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify(result));
    assert.equal(metrics.width, 64 * scale);
    assert.equal(metrics.height, 48 * scale);
    assert.ok(metrics.maxAlphaError <= 1, 'Alpha follows expected interpolation');
    assert.ok(metrics.neural.mae <= 45 && metrics.neural.range > 40, 'Nondegenerate color fidelity sanity bound');
    assert.deepEqual(await resourceArtwork(page), before, 'Preview does not alter source document or history');
    await page.locator('#upscaleClose').click();
    await page.locator('#upscaleDialog').waitFor({ state: 'hidden' });
    return result;
  } catch (error) {
    const statuses = await page.evaluate(() => window.paintRealUpscaleStatuses);
    console.error('Actual neural inference status:', statuses);
    await page.screenshot({ path: join(directory, name + '-failure.png') }).catch(() => {});
    throw error;
  } finally {
    await page.evaluate(() => window.paintRealUpscaleObserver?.disconnect());
  }
}
