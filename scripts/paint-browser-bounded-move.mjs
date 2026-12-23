import assert from 'node:assert/strict';
import { installDrawArea } from './paint-browser-draw-area.mjs';
import { drag, pixel } from './paint-browser-move.mjs';

export async function verifyBoundedMove(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const project = await page.evaluate(() => {
      const layer = (name, draw) => {
        const canvas = document.createElement('canvas');
        canvas.width = 800;
        canvas.height = 600;
        draw(canvas.getContext('2d'));
        return { name, visible: true, locked: false, opacity: 1, blend: 'source-over', png: canvas.toDataURL() };
      };
      return {
        format: 'workbench-paint',
        version: 1,
        width: 800,
        height: 600,
        active: 1,
        layers: [
          layer('White', (ctx) => {
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, 800, 600);
          }),
          layer('Object', (ctx) => {
            ctx.fillStyle = '#f00';
            ctx.fillRect(100, 100, 24, 24);
          }),
        ],
      };
    });
    await page.locator('#projectFile').setInputFiles({
      name: 'bounded-move.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(project)),
    });
    await page.waitForFunction(() => document.getElementById('image').width === 800);
    await page.locator('[data-tool="transform"]').click();
    await page.locator('#snapEnabled').uncheck();
    await page.evaluate(installDrawArea);
    await page.evaluate(() => {
      const original = CanvasRenderingContext2D.prototype.drawImage;
      window.moveDraws = [];
      CanvasRenderingContext2D.prototype.drawImage = function (...args) {
        const display = this.canvas.id === 'image';
        if ((display || args.length === 9) && this.canvas.width === 800 && this.canvas.height === 600) {
          window.moveDraws.push({ display, area: display ? window.paintDrawArea(this, args) : args[3] * args[4] });
        }
        return original.apply(this, args);
      };
    });
    await drag(page, { x: 110, y: 110 }, { x: 210, y: 160 });
    const writes = await page.evaluate(() => window.moveDraws);
    const source = writes.filter((entry) => !entry.display).map((entry) => entry.area);
    const display = writes.filter((entry) => entry.display).map((entry) => entry.area);
    assert.ok(source.length > 0 && Math.max(...source) <= 28 * 28, 'bounded source sampling');
    assert.ok(display.length > 0 && Math.max(...display) < 800 * 600 * 0.05, 'bounded display repaint');
    assert.deepEqual(await pixel(page, 110, 110), [255, 255, 255, 255]);
    assert.deepEqual(await pixel(page, 210, 160), [255, 0, 0, 255]);
    await drag(page, { x: 210, y: 160 }, { x: 310, y: 210 });
    assert.deepEqual(await pixel(page, 210, 160), [255, 255, 255, 255], 'no repeated-drag ghost');
    assert.deepEqual(await pixel(page, 310, 210), [255, 0, 0, 255]);
    const snapshot = () => page.locator('#image').evaluate((canvas) => canvas.toDataURL());
    const beforeRotation = await snapshot();
    await page.locator('#stage').focus();
    await page.keyboard.press(']');
    assert.notEqual(await snapshot(), beforeRotation, 'rotation rendered');
    await page.keyboard.press('Control+z');
    assert.equal(await snapshot(), beforeRotation, 'rotation undo restores exact image');
    await page.keyboard.press('Control+z');
    assert.deepEqual(await pixel(page, 210, 160), [255, 0, 0, 255], 'second move undo');
    assert.deepEqual(await pixel(page, 310, 210), [255, 255, 255, 255]);
    const beforeCancel = await snapshot();
    const box = await page.locator('#stage').boundingBox();
    const x = box.x + (210 * box.width) / 800;
    const y = box.y + (160 * box.height) / 600;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 40, y + 30, { steps: 4 });
    await page.waitForFunction(() => {
      const ctx = document.getElementById('image').getContext('2d');
      return ctx.getImageData(210, 160, 1, 1).data[1] === 255;
    });
    await page.keyboard.press('Escape');
    await page.mouse.up();
    assert.equal(await snapshot(), beforeCancel, 'cancelled drag restores exact image');
    await page.keyboard.press('Control+z');
    assert.deepEqual(await pixel(page, 110, 110), [255, 0, 0, 255], 'cancel creates no undo entry');
    assert.deepEqual(errors, []);
    console.log('Bounded move source/display max pixel area:', Math.max(...source), Math.max(...display));
  } finally {
    await page.close();
  }
}
