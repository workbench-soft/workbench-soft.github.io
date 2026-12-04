import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { installUpscaleFixture } from './paint-browser-upscale-fixture.mjs';

export async function verifyUpscaleResults(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const errors = [];
  const downloads = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('download', (download) => downloads.push(download));
  const snapshot = () => page.evaluate(() => window.paintUpscaleFixture.document());
  const preview = page.locator('#upscalePreview');
  const previewRaster = () => preview.evaluate((node) => window.paintUpscaleFixture.raster(node));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const project = await installUpscaleFixture(page);
    await page.locator('#projectFile').setInputFiles({
      name: 'upscale-source.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(project)),
    });
    await page.waitForFunction(() => document.getElementById('status').textContent === 'Layered project opened.');
    await page.locator('#layerOpacity').fill('60');
    await page.locator('#upscale').click();
    const before = await snapshot();
    const expected = await page.evaluate(() => window.paintUpscaleFixture.complete());
    await preview.waitFor();
    await preview.evaluate((node) => {
      window.paintUpscalePreviewNode = node;
    });
    assert.deepEqual(await previewRaster(), expected, 'enhanced preview retains transparent pixels');
    await page.locator('#upscaleCompare').click();
    assert.deepEqual(await previewRaster(), before.raster, 'original preview matches the document');
    await page.locator('#upscaleCompare').click();
    assert.deepEqual(await previewRaster(), expected);
    assert.equal(await preview.evaluate((node) => node === window.paintUpscalePreviewNode), true);
    const saving = page.waitForEvent('download');
    await page.locator('#upscaleSave').click();
    const saved = await saving;
    assert.equal(saved.suggestedFilename(), 'paint-upscaled-6x4.png');
    const bytes = [...(await readFile(await saved.path()))];
    assert.deepEqual(await page.evaluate((data) => window.paintUpscaleFixture.decode(data), bytes), expected);
    assert.deepEqual(await snapshot(), before, 'PNG save leaves layers, pixels and unsaved status intact');
    page.once('dialog', (dialog) => dialog.dismiss());
    await page.locator('#upscaleUse').click();
    assert.deepEqual(await snapshot(), before, 'declining replacement preserves the whole document');
    const stale = await verifyStaleUpscaleSaves(page, downloads);
    assert.equal(stale.pending, 1, 'duplicate save uses one encoder');
    assert.equal(stale.downloads, 0, 'closed and replaced results cannot download late');
    assert.notEqual(stale.status, 'Could not encode the PNG.', 'stale error cannot overwrite new result status');
    assert.deepEqual(await snapshot(), before);
    page.once('dialog', (dialog) => dialog.accept());
    await page.locator('#upscaleUse').click();
    await page.locator('#upscaleDialog').waitFor({ state: 'hidden' });
    const applied = await snapshot();
    assert.deepEqual(applied.raster, expected, 'applying result preserves exact RGBA pixels');
    assert.equal(applied.layers.length, 1);
    assert.equal(applied.layers[0].name, 'Upscaled image');
    assert.equal(applied.layers[0].active, true);
    assert.equal(applied.opacity, '100');
    assert.equal(applied.blend, 'source-over');
    await page.locator('#undo').click();
    assert.deepEqual(await snapshot(), before, 'Undo restores dimensions, layer metadata and pixels');
    await page.locator('#redo').click();
    assert.deepEqual(await snapshot(), applied, 'Redo restores the upscaled document');
    assert.equal(downloads.length, 1, 'only the explicitly completed PNG save downloads a file');
    assert.deepEqual(errors, [], 'Upscale result actions have no uncaught browser errors');
    console.log('Synthetic upscale compare, PNG save, cancellation, apply and history passed');
  } finally {
    await page.close();
  }
}

async function verifyStaleUpscaleSaves(page, downloads) {
  const start = downloads.length;
  await page.evaluate(() => {
    const fixture = window.paintUpscaleFixture;
    fixture.hold();
    void fixture.upscale.actions.save();
    void fixture.upscale.actions.save();
  });
  const pending = await page.evaluate(() => window.paintUpscaleFixture.pending.length);
  await page.locator('#upscaleClose').click();
  await page.locator('#upscale').click();
  await page.evaluate(() => {
    const fixture = window.paintUpscaleFixture;
    fixture.complete();
    fixture.hold();
    void fixture.upscale.actions.save();
    fixture.release(0, false);
  });
  await page.evaluate(() => {
    const fixture = window.paintUpscaleFixture;
    fixture.complete();
    fixture.release(1, true);
  });
  return { pending, downloads: downloads.length - start, status: await page.locator('#upscaleStatus').textContent() };
}
