import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { realUpscaleFixture } from './paint-browser-upscale-real-fixture.mjs';
import { measureRealUpscale } from './paint-browser-upscale-real-metrics.mjs';
import { resourceArtwork } from './paint-browser-upscale-resources-support.mjs';
import { verifyRealUpscaleApplication } from './paint-browser-upscale-real-apply.mjs';
import { saveRealUpscalePng } from './paint-browser-upscale-real-export.mjs';

export async function runRealUpscaleCase(
  page,
  { model, scale, photo, name, directory, width = 64, height = 48, tiled = false, apply = false, exportOnly = false },
) {
  const reference = await realUpscaleFixture(page, photo, name, { width, height });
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
    await page.locator('#upscalePreview').waitFor({ state: 'visible', timeout: exportOnly ? 480_000 : 240_000 });
    await page.waitForFunction(() => document.querySelector('#upscaleStatus').textContent.startsWith('Ready:'));
    const durationMs = performance.now() - start;
    const statuses = await page.evaluate(() => window.paintRealUpscaleStatuses);
    const preview = await page.locator('#upscalePreview').evaluate((canvas) => ({
      width: canvas.width,
      height: canvas.height,
    }));
    const previewScale = Math.min(1, 768 / (Math.max(width, height) * scale));
    assert.deepEqual(preview, {
      width: Math.round(width * scale * previewScale),
      height: Math.round(height * scale * previewScale),
    });
    if (exportOnly) assert.equal(await page.locator('#upscaleUse').isVisible(), false, 'Export-only result cannot replace the canvas');
    const { exported, saveMs } = await saveRealUpscalePng(page, width * scale, height * scale, directory, name);
    const metricsStart = performance.now();
    const { images, ...metrics } = await measureRealUpscale(page, reference, scale, exported);
    const metricsMs = performance.now() - metricsStart;
    for (const [kind, png] of Object.entries(images))
      await writeFile(join(directory, name + '-' + kind + '.png'), Buffer.from(png.split(',')[1], 'base64'));
    const completed = statuses
      .map((status) => /^(GPU|CPU) · tile (\d+) \/ (\d+)$/.exec(status))
      .findLast((match) => match && Number(match[2]) === Number(match[3]));
    const tileCount = completed ? Number(completed[3]) : null;
    const provider = completed?.[1] ?? null;
    const result = {
      name,
      model,
      scale,
      sourceWidth: width,
      sourceHeight: height,
      durationMs,
      saveMs,
      metricsMs,
      statuses,
      tileCount,
      provider,
      preview,
      ...metrics,
    };
    await writeFile(join(directory, name + '.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify(result));
    assert.equal(metrics.width, width * scale);
    assert.equal(metrics.height, height * scale);
    if (tiled) assert.ok(tileCount !== null && tileCount > 1, 'Actual model must complete multiple tiles');
    assert.ok(metrics.maxAlphaError <= 1, 'Alpha follows expected interpolation');
    assert.ok(metrics.neural.mae <= 45 && metrics.neural.range > 40, 'Nondegenerate color fidelity sanity bound');
    assert.deepEqual(await resourceArtwork(page), before, 'Preview does not alter source document or history');
    if (apply) {
      const application = await verifyRealUpscaleApplication(page, before, exported, metrics);
      await writeFile(join(directory, name + '-apply.json'), JSON.stringify(application, null, 2) + '\n');
      console.log(JSON.stringify({ name, application }));
      return { ...result, application };
    }
    await page.locator('#upscaleClose').click();
    await page.locator('#upscaleDialog').waitFor({ state: 'hidden' });
    if (exportOnly) assert.deepEqual(await resourceArtwork(page), before, 'Closing export-only result preserves artwork');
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
