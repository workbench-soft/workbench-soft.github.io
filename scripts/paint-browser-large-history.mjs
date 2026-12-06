import assert from 'node:assert/strict';
import { drag, pixel } from './paint-browser-move.mjs';

export async function verifyLargeHistory(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await page.locator('#recentFiles').click();
    await page.locator('#recoveryEnabled').uncheck();
    await page.locator('#recentClose').click();
    const project = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 3200;
      canvas.height = 2400;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      return {
        format: 'workbench-paint',
        version: 1,
        width: canvas.width,
        height: canvas.height,
        active: 0,
        layers: [
          { name: 'Paper', png: canvas.toDataURL(), visible: true, locked: false, opacity: 1, blend: 'source-over' },
        ],
      };
    });
    await page.locator('#projectFile').setInputFiles({
      name: 'large-history.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(project)),
    });
    await page.waitForFunction(() => document.getElementById('status').textContent === 'Layered project opened.');
    await page.locator('[data-tool="brush"]').click();
    await page.locator('#size').fill('32');
    await page.locator('#opacity').fill('100');
    await page.locator('#brushFeather').fill('0');
    await page.locator('#color').fill('#000000');
    const black = [0, 0, 0, 255];
    const white = [255, 255, 255, 255];
    const timings = [];
    for (let i = 0; i < 12; i++) {
      const y = 700 + i * 80;
      const start = performance.now();
      await drag(page, { x: 1300, y }, { x: 1800, y });
      timings.push(performance.now() - start);
      assert.deepEqual(await pixel(page, 1500, y), black, 'stroke ' + i);
    }
    // Each edited 7.68 MP canvas costs 30.72 MB. The 96 MiB history budget retains three prior surfaces.
    for (let i = 11; i >= 9; i--) {
      await page.locator('#undo').click();
      assert.deepEqual(await pixel(page, 1500, 700 + i * 80), white, 'undo stroke ' + i);
    }
    assert.equal(await page.locator('#undo').isDisabled(), true, 'large history trims old surfaces');
    assert.deepEqual(await pixel(page, 1500, 700 + 8 * 80), black, 'older strokes remain in image');
    for (let i = 9; i < 12; i++) {
      await page.locator('#redo').click();
      assert.deepEqual(await pixel(page, 1500, 700 + i * 80), black, 'redo stroke ' + i);
    }
    assert.equal(await page.locator('#redo').isDisabled(), true);
    await page.locator('#undo').click();
    await drag(page, { x: 1300, y: 1700 }, { x: 1800, y: 1700 });
    assert.equal(await page.locator('#redo').isDisabled(), true, 'new edit clears divergent redo');
    assert.deepEqual(await pixel(page, 1500, 1580), white, 'discarded stroke stays undone');
    assert.deepEqual(await pixel(page, 1500, 1700), black);
    assert.deepEqual(errors, []);
    console.log(
      'Large history: 12 sequential 7.68 MP strokes, 3 retained undo states, exact redo and divergence; driver elapsed ms:',
      timings.map(Math.round),
    );
  } finally {
    await page.close();
  }
}
