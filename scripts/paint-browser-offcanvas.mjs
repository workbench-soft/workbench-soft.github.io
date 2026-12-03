import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { drag, pixel } from './paint-browser-move.mjs';

async function projectFixture(page) {
  return page.evaluate(() => {
    const layer = (name, draw) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 100;
      draw(canvas.getContext('2d'));
      return { name, visible: true, locked: false, opacity: 1, blend: 'source-over', png: canvas.toDataURL() };
    };
    return {
      format: 'workbench-paint',
      version: 1,
      width: 100,
      height: 100,
      active: 1,
      layers: [
        layer('Background', (ctx) => {
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, 100, 100);
        }),
        layer('Two-color object', (ctx) => {
          ctx.fillStyle = '#f00';
          ctx.fillRect(20, 30, 10, 20);
          ctx.fillStyle = '#00f';
          ctx.fillRect(30, 30, 10, 20);
        }),
      ],
    };
  });
}

export async function verifyOffCanvasMove(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const white = [255, 255, 255, 255];
  const red = [255, 0, 0, 255];
  const blue = [0, 0, 255, 255];
  const snapshot = () => page.locator('#image').evaluate((canvas) => canvas.toDataURL());
  const move = async (direction, count) => {
    await page.locator('#stage').focus();
    for (let i = 0; i < count; i++) await page.keyboard.press('Shift+Arrow' + direction);
  };
  const open = async (buffer) => {
    await page.locator('#projectFile').setInputFiles({
      name: 'offcanvas.paint.json',
      mimeType: 'application/json',
      buffer,
    });
    await page.waitForFunction(() => document.getElementById('status').textContent === 'Layered project opened.');
    await page.locator('[data-tool="transform"]').click();
  };
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await open(Buffer.from(JSON.stringify(await projectFixture(page))));
    const initial = await snapshot();
    await page.locator('#snapEnabled').uncheck();
    await drag(page, { x: 25, y: 40 }, { x: -5, y: 40 });
    assert.deepEqual(await pixel(page, 5, 35), blue, 'partially hidden object still visible');
    await drag(page, { x: 5, y: 40 }, { x: 35, y: 40 });
    assert.equal(await snapshot(), initial, 'moving back restores exact pixels');
    await move('Left', 5);
    assert.deepEqual(await pixel(page, 0, 35), white);
    assert.equal(await page.locator('#transformFrame').getAttribute('data-offcanvas'), '');
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#projectSave').click();
    const download = await downloadPromise;
    const saved = await readFile(await download.path());
    assert.ok(JSON.parse(saved.toString()).layers[1].originalRaster, 'saved project retains original raster');
    await open(saved);
    await page.locator('#centerMoveLayer').click();
    assert.deepEqual(await pixel(page, 45, 45), red, 'hidden red half survives saved project');
    assert.deepEqual(await pixel(page, 55, 45), blue, 'hidden blue half survives saved project');
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(page, 45, 45), white);
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 45, 45), red);
    await move('Left', 7);
    await page.waitForFunction(() =>
      document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'),
    );
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#image').width === 100);
    await page.locator('[data-tool="transform"]').click();
    await page.locator('#centerMoveLayer').click();
    assert.deepEqual(await pixel(page, 45, 45), red, 'original survives autosave reload');
    assert.deepEqual(await pixel(page, 55, 45), blue);
    assert.deepEqual(errors, []);
    console.log('Off-canvas move, exact restoration, project save/reopen and autosave recovery passed');
  } finally {
    await page.close();
  }
}
