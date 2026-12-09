import assert from 'node:assert/strict';
import { drag, pixel } from './paint-browser-move.mjs';

export async function verifyDisconnectedIllustration(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const png = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 200;
      canvas.height = 260;
      const c = canvas.getContext('2d');
      c.fillStyle = '#18202a';
      c.fillRect(0, 0, 200, 260);
      c.fillStyle = '#c8a573';
      for (const rect of [
        [60, 10, 80, 4],
        [60, 35, 4, 130],
        [135, 40, 4, 125],
        [80, 55, 35, 4],
        [80, 128, 40, 4],
        [45, 195, 4, 28],
        [55, 195, 4, 28],
        [70, 195, 4, 28],
        [85, 195, 4, 28],
      ]) {
        c.fillRect(...rect);
      }
      c.fillStyle = '#3b3b39';
      c.fillRect(86, 90, 24, 3);
      return canvas.toDataURL('image/png');
    });
    const project = {
      format: 'workbench-paint',
      version: 1,
      width: 200,
      height: 260,
      active: 0,
      layers: [{ name: 'Illustration', png, visible: true, locked: false, opacity: 1, blend: 'source-over' }],
    };
    await page.locator('#projectFile').setInputFiles({
      name: 'disconnected-illustration.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(project)),
    });
    await page.waitForFunction(() => document.getElementById('image').width === 200);
    const snapshot = () => page.locator('#image').evaluate((canvas) => canvas.toDataURL('image/png'));
    const original = await snapshot();
    const ink = [200, 165, 115, 255];
    const bg = [24, 32, 42, 255];
    const faint = [59, 59, 57, 255];
    const select = async (x, y) => {
      await page.locator('[data-tool="smart"]').click();
      await page.locator('#smartMethod').selectOption('fast');
      await page.locator('#smartX').fill(String(x));
      await page.locator('#smartY').fill(String(y));
      await page.locator('#smartSelectPoint').click();
      await page.waitForFunction(() => document.getElementById('status').textContent.includes('Object selected.'));
    };
    await select(61, 80);
    await page.locator('#stage').focus();
  assert.equal(await page.locator('[data-tool="transform"]').getAttribute('aria-pressed'), 'true');
    await drag(page, { x: 61, y: 80 }, { x: 91, y: 80 });
  assert.equal(await page.locator('#layerList .layer-row').count(), 2, 'one layer for disconnected artwork');
    for (const [x, y] of [
      [61, 80],
      [136, 80],
      [95, 91],
    ]) {
      assert.deepEqual(await pixel(page, x, y), bg, 'original artwork removed ' + x + ',' + y);
    }
    for (const [x, y] of [
      [91, 80],
      [166, 80],
      [125, 56],
      [125, 129],
    ]) {
      assert.deepEqual(await pixel(page, x, y), ink, 'disconnected stroke moved ' + x + ',' + y);
    }
    const detail = await pixel(page, 125, 91);
    assert.ok(
      detail.every((value, i) => Math.abs(value - faint[i]) <= 2),
      'faint detail retains color',
    );
    assert.deepEqual(await pixel(page, 130, 75), bg, 'interior remains transparent');
    assert.deepEqual(await pixel(page, 80, 11), ink, 'header untouched');
    assert.deepEqual(await pixel(page, 46, 205), ink, 'caption untouched');
  const moved = await snapshot();
    await page.locator('#undo').click();
  assert.equal(await snapshot(), original, 'undo restores the full illustration exactly');
    await page.locator('#redo').click();
  assert.equal(await snapshot(), moved, 'redo restores the moved illustration exactly');
    assert.deepEqual(errors, []);
    console.log('Disconnected smart illustration moves all strokes and faint details without moving captions');
  } finally {
    await page.close();
  }
}
