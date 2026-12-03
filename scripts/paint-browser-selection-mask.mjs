import assert from 'node:assert/strict';
import { drag, pixel } from './paint-browser-move.mjs';

export async function verifySelectionMask(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const white = [255, 255, 255, 255];
    const red = [255, 0, 0, 255];
    const select = async (tool, mode, from, to) => {
      await page.locator('[data-tool="' + tool + '"]').click();
      await page.locator('#selectionMode').selectOption(mode);
      await drag(page, from, to);
    };
    await select('rectSelect', 'replace', { x: 100, y: 100 }, { x: 300, y: 300 });
    await select('ellipseSelect', 'add', { x: 400, y: 100 }, { x: 600, y: 300 });
    await select('rectSelect', 'subtract', { x: 180, y: 70 }, { x: 220, y: 330 });
    await page.locator('[data-tool="lasso"]').click();
    await page.locator('#selectionMode').selectOption('add');
    const box = await page.locator('#stage').boundingBox();
    const size = await page.locator('#image').evaluate((canvas) => ({ w: canvas.width, h: canvas.height }));
    const move = (x, y) => page.mouse.move(box.x + (x * box.width) / size.w, box.y + (y * box.height) / size.h);
    await move(350, 350);
    await page.mouse.down();
    await move(550, 350);
    await move(450, 500);
    await move(350, 350);
    await page.mouse.up();
    await page.locator('[data-tool="rect"]').click();
    await page.locator('#filled').check();
    await page.locator('#color').fill('#ff0000');
    await page.locator('#opacity').fill('100');
    await drag(page, { x: 60, y: 60 }, { x: 650, y: 530 });
    for (const [x, y] of [
      [140, 200],
      [260, 200],
      [500, 200],
      [450, 400],
    ]) {
      assert.deepEqual(await pixel(page, x, y), red, 'selected interior ' + x + ',' + y);
    }
    for (const [x, y] of [
      [200, 200],
      [350, 200],
      [405, 105],
      [360, 490],
    ]) {
      assert.deepEqual(await pixel(page, x, y), white, 'excluded interior ' + x + ',' + y);
    }
    const partial = await page.locator('#image').evaluate((canvas) => {
      const data = canvas.getContext('2d').getImageData(395, 95, 210, 210).data;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] === 255 && data[i + 1] > 0 && data[i + 1] < 255) return true;
      }
      return false;
    });
    assert.equal(partial, true, 'ellipse preserves antialiased selection coverage');
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(page, 500, 200), white);
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 500, 200), red);
    assert.deepEqual(await pixel(page, 200, 200), white);
    console.log(
      'Combined rectangular, elliptical and freehand selection masks preserve holes, antialiasing and history',
    );
  } finally {
    await page.close();
  }
}
