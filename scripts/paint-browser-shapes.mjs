import assert from 'node:assert/strict';
import { drag, pixel } from './paint-browser-move.mjs';

export async function verifyShapePixels(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const white = [255, 255, 255, 255];
    const from = { x: 300, y: 200 };
    const to = { x: 500, y: 400 };
    const center = { x: 400, y: 300 };
    const sample = (p) => pixel(page, p.x, p.y);
    const fixtures = [
      { tool: 'rect', filled: false, ink: { x: 400, y: 200 }, blank: center },
      { tool: 'rect', filled: true, ink: center, blank: { x: 280, y: 300 } },
      { tool: 'ellipse', filled: false, ink: { x: 400, y: 200 }, blank: center },
      { tool: 'ellipse', filled: true, ink: center, blank: { x: 305, y: 205 } },
      { tool: 'line', filled: false, ink: center, blank: { x: 400, y: 260 } },
      { tool: 'arrow', filled: false, ink: center, blank: { x: 400, y: 260 } },
    ];
    for (const { tool, filled, ink, blank } of fixtures) {
      await page.locator('[data-tool="' + tool + '"]').click();
      if (tool === 'rect' || tool === 'ellipse') await page.locator('#filled').setChecked(filled);
      await page.locator('#color').fill('#ff0000');
      await page.locator('#size').fill('16');
      await page.locator('#opacity').fill('50');
      assert.deepEqual(await sample(ink), white);
      await drag(page, from, to);
      const painted = await sample(ink);
      assert.equal(painted[0], 255, tool + ' red channel');
      assert.ok(painted[1] >= 125 && painted[1] <= 130, tool + ' opacity');
      assert.equal(painted[2], painted[1]);
      assert.equal(painted[3], 255);
      assert.deepEqual(await sample(blank), white, tool + ' preserves unpainted pixels');
      await page.locator('#undo').click();
      assert.deepEqual(await sample(ink), white, tool + ' undo');
      await page.locator('#redo').click();
      assert.deepEqual(await sample(ink), painted, tool + ' redo');
      await page.locator('#undo').click();
    }
    console.log('Shape outline/fill, opacity, untouched pixels and undo/redo passed for all four shape tools');
  } finally {
    await page.close();
  }
}
