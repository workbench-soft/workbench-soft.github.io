import assert from 'node:assert/strict';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import { openAdmissionFile, readAdmissionPixels } from './paint-browser-project-admission-state.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';
import { abortNextRecentRefresh } from './paint-browser-recent-refresh-failure.mjs';
import { pixel } from './paint-browser-move.mjs';

async function createBlank(page) {
  if (process.env.PAINT_BROWSER_DIST === '1') {
    await page.locator('#new').click();
    const dialog = page.getByRole('dialog', { name: 'New image' });
    await dialog.getByLabel('Canvas width (px)').fill('32');
    await dialog.getByLabel('Canvas height (px)').fill('24');
    await dialog.getByRole('button', { name: 'Create image' }).click();
  } else {
    const dimensions = ['32', '24'];
    const prompt = (dialog) => dialog.accept(dimensions.shift());
    page.on('dialog', prompt);
    try {
      await page.locator('#new').click();
      // The New command loads its form after the click returns.
      await page.waitForFunction(() => document.querySelector('#image').width === 32);
    } finally {
      page.off('dialog', prompt);
    }
    assert.deepEqual(dimensions, []);
  }
}

async function assertPausedAfterAbort(page) {
  await page.waitForFunction(() => window.paintRecentRefreshAborted === true);
  await page.evaluate(() => Promise.resolve());
  assert.equal(
    await page.locator('#recoveryStatus').textContent(),
    'Autosave paused. Existing recent projects are retained.',
  );
}

export async function verifyLocalCreationRecentFailure(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    const fixture = await projectAdmissionFixture(page);
    await openAdmissionFile(page, fixture, 'preserved.paint.json');
    await page.waitForFunction(() =>
      document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'),
    );
    const previous = await durableRecord(page);
    const original = await readAdmissionPixels(page);
    await page.locator('#recentFiles').click();
    const dialog = page.locator('#recoveryPanel');
    await dialog.getByRole('checkbox', { name: 'Automatically save projects locally' }).uncheck();
    await dialog.locator('#recentClose').click();

    await abortNextRecentRefresh(page);
    await page.locator('#file').setInputFiles({
      name: 'imported.png',
      mimeType: 'image/png',
      buffer: Buffer.from(fixture.layers[0].originalRaster.png.split(',')[1], 'base64'),
    });
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Image opened locally.');
    await assertPausedAfterAbort(page);
    assert.deepEqual(await pixel(page, 10, 10), [38, 59, 105, 255]);
    assert.equal(await page.locator('#image').evaluate((canvas) => canvas.width), 80);
    assert.deepEqual(await durableRecord(page), previous);

    await abortNextRecentRefresh(page);
    await createBlank(page);
    await page.waitForFunction(() => document.querySelector('#image').width === 32);
    await assertPausedAfterAbort(page);
    assert.deepEqual(await readAdmissionPixels(page), {
      width: 32,
      height: 24,
      pixels: Array(32 * 24 * 4).fill(255),
    });
    assert.deepEqual(await durableRecord(page), previous);
    await page.locator('#recentFiles').click();
    await dialog.getByRole('button', { name: 'Open preserved.paint.json' }).click();
    await dialog.waitFor({ state: 'hidden' });
    assert.deepEqual(await readAdmissionPixels(page), original);
    assert.deepEqual(await durableRecord(page), previous);
    assert.deepEqual(errors, []);
    console.log('Paint local import and blank creation survive Recent read aborts without false autosave failure');
  } finally {
    await page.close();
  }
}
