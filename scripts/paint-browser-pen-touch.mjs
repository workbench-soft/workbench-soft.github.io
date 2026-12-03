import assert from 'node:assert/strict';
import { pixel } from './paint-browser-move.mjs';

export async function verifyPenAndTouch(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, hasTouch: true });
  const client = await page.context().newCDPSession(page);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await page.locator('[data-tool="brush"]').click();
    await page.locator('#size').fill('40');
    await page.locator('#color').fill('#000000');
    await page.locator('#opacity').fill('100');
    await page.locator('#brushFeather').fill('0');
    const point = async (x, y) => {
      const box = await page.locator('#stage').boundingBox();
      const size = await page.locator('#image').evaluate((c) => ({ w: c.width, h: c.height }));
      return { x: box.x + (x * box.width) / size.w, y: box.y + (y * box.height) / size.h };
    };
    const pen = async (type, x, y, force) =>
      client.send('Input.dispatchMouseEvent', {
        type,
        ...(await point(x, y)),
        pointerType: 'pen',
        button: type === 'mouseMoved' ? 'none' : 'left',
        buttons: type === 'mouseReleased' ? 0 : 1,
        clickCount: 1,
        force,
      });
    const black = [0, 0, 0, 255];
    const white = [255, 255, 255, 255];
    const snapshot = () => page.locator('#image').evaluate((c) => c.toDataURL());
    const original = await snapshot();
    await pen('mousePressed', 300, 200, 0.2);
    await pen('mouseMoved', 450, 200, 0.2);
    await pen('mouseReleased', 450, 200, 0);
    assert.deepEqual(await pixel(page, 375, 200), black, 'light pen stroke center');
    assert.deepEqual(await pixel(page, 375, 211), white, 'light pressure narrows the brush');
    await pen('mousePressed', 300, 300, 1);
    await pen('mouseMoved', 450, 300, 1);
    await pen('mouseReleased', 450, 300, 0);
    assert.deepEqual(await pixel(page, 375, 311), black, 'full pen pressure uses full brush width');
    await page.locator('#undo').click();
    await page.locator('#undo').click();
    assert.equal(await snapshot(), original, 'both pen gestures can be undone');
    const touch = async (type, coords) =>
      client.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: await Promise.all(coords.map(async ([x, y, id]) => ({ ...(await point(x, y)), id }))),
      });
    await touch('touchStart', [[300, 200, 1]]);
    await touch('touchMove', [[450, 200, 1]]);
    await touch('touchEnd', []);
    assert.deepEqual(await pixel(page, 375, 211), black, 'finger draws with full brush width');
    await page.locator('#undo').click();
    assert.equal(await snapshot(), original);
    await touch('touchStart', [[300, 200, 1]]);
    await touch('touchStart', [
      [300, 200, 1],
      [450, 250, 2],
    ]);
    await touch('touchMove', [
      [280, 180, 1],
      [470, 270, 2],
    ]);
    await touch('touchEnd', []);
    assert.equal(await snapshot(), original, 'pinch cancels provisional drawing without altering pixels');
    assert.equal(await page.locator('#undo').isDisabled(), true, 'pinch adds no edit history');
    assert.deepEqual(errors, []);
    console.log('Chromium pen pressure, touch drawing and pinch cancellation passed');
  } finally {
    await page.close();
  }
}
