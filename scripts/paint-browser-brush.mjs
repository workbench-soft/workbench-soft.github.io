import assert from 'node:assert/strict';
import { engine } from './paint-browser-engine-steps.mjs';
import { verifyLargeRasterStrokes } from './paint-browser-large-strokes.mjs';
import { drag, pixel } from './paint-browser-move.mjs';

export async function verifyBrushFeather(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => {
    // WebKit reports a picture that the reload below stops as an error of the page.
    if (engine === 'webkit' && error.message.endsWith('due to access control checks.')) return;
    errors.push(error.message);
  });
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const feather = page.locator('#brushFeather');
    if (process.env.PAINT_BROWSER_DIST === '1') {
      await page.locator('#brushFeather[data-paint-react]').waitFor();
      assert.equal(await page.locator('#color[data-paint-react]').count(), 1);
      assert.equal(await page.locator('#opacity[data-paint-react]').count(), 1);
    }
    assert.equal(await feather.inputValue(), '0');
    await feather.fill('100');
    assert.equal(await page.locator('#brushFeatherValue').textContent(), '100%');
    await page.locator('[data-tool="clone"]').click();
    assert.equal(await feather.isVisible(), false);
    assert.equal(await page.locator('#feather').inputValue(), '50');
    await page.locator('#feather').fill('25');
    await page.locator('[data-tool="brush"]').click();
    assert.equal(await feather.inputValue(), '100');
    await page.locator('#size').fill('80');
    await page.locator('#color').fill('#000000');
    await page.locator('#opacity').fill('50');
    const original = await pixel(page, 450, 300);
    assert.deepEqual(original, [255, 255, 255, 255]);
    await drag(page, { x: 400, y: 300 }, { x: 500, y: 300 });
    const center = await pixel(page, 450, 300);
    const edge = await pixel(page, 450, 325);
    assert.ok(center[0] >= 126 && center[0] <= 135, 'center respects 50% opacity');
    assert.ok(edge[0] > center[0] && edge[0] < 255, 'soft edge has partial coverage');
    assert.deepEqual(await pixel(page, 450, 345), original, 'outside brush remains unchanged');
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(page, 450, 300), original);
    assert.deepEqual(await pixel(page, 450, 325), original);
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 450, 300), center);
    assert.deepEqual(await pixel(page, 450, 325), edge);
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    assert.equal(await feather.inputValue(), '100', 'brush Feather survives reload');
    assert.deepEqual(errors, [], 'no uncaught Brush errors');
    await verifyLargeRasterStrokes(page);
    console.log('Brush feather controls, real-pointer pixels, opacity, history and persistence passed');
  } finally {
    await page.close();
  }
}
