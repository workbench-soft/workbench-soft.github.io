import assert from 'node:assert/strict';

export async function pixel(page, x, y) {
  return page
    .locator('#image')
    .evaluate((canvas, point) => [...canvas.getContext('2d').getImageData(point.x, point.y, 1, 1).data], { x, y });
}

export async function drag(page, from, to) {
  const box = await page.locator('#stage').boundingBox();
  const size = await page.locator('#image').evaluate((canvas) => ({ w: canvas.width, h: canvas.height }));
  const point = (p) => ({ x: box.x + (p.x * box.width) / size.w, y: box.y + (p.y * box.height) / size.h });
  const a = point(from);
  const b = point(to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 8 });
  await page.mouse.up();
}

export async function verifyMoveTool(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const project = await page.evaluate(() => {
      const png = (fill) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 100;
        fill(canvas.getContext('2d'));
        return canvas.toDataURL('image/png');
      };
      const layer = (name, png) => ({ name, png, visible: true, locked: false, opacity: 1, blend: 'source-over' });
      return {
        format: 'workbench-paint',
        version: 1,
        width: 100,
        height: 100,
        active: 1,
        layers: [
          layer(
            'White',
            png((c) => {
              c.fillStyle = '#fff';
              c.fillRect(0, 0, 100, 100);
            }),
          ),
          layer(
            'Red',
            png((c) => {
              c.fillStyle = '#f00';
              c.fillRect(0, 0, 100, 100);
            }),
          ),
        ],
      };
    });
    await page.locator('#projectFile').setInputFiles({
      name: 'move-test.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(project)),
    });
    await page.waitForFunction(() => document.getElementById('image').width === 100);
    await page.locator('[data-tool="transform"]').click();
    assert.deepEqual(await pixel(page, 5, 5), [255, 0, 0, 255]);
    await drag(page, { x: 40, y: 40 }, { x: 60, y: 60 });
    assert.deepEqual(await pixel(page, 5, 5), [255, 255, 255, 255], 'old position reveals lower layer');
    assert.deepEqual(await pixel(page, 50, 50), [255, 0, 0, 255], 'red layer moved');
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(page, 5, 5), [255, 0, 0, 255], 'Undo restores original pixels');
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 5, 5), [255, 255, 255, 255], 'Redo reapplies translation');
    await page.locator('#moveAutoSelect').uncheck();
    await drag(page, { x: 5, y: 5 }, { x: 15, y: 15 });
    assert.deepEqual(await pixel(page, 25, 25), [255, 255, 255, 255], 'locked target moves from transparent area');
    assert.deepEqual(await pixel(page, 50, 50), [255, 0, 0, 255]);
    // Undo, reload, then redo must recover the exact edited pixels.
    await page.locator('#undo').click();
    await page.waitForFunction(() =>
      document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'),
    );
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#image').width === 100);
    assert.equal(await page.locator('#redo').isEnabled(), true, 'Redo survives reload');
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 25, 25), [255, 255, 255, 255]);
    await page.locator('#recentFiles').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#recentFiles').getAttribute('aria-expanded'), 'true');
    assert.equal(await page.locator('#recoveryPanel summary').evaluate((el) => el === document.activeElement), true);
    page.once('dialog', (dialog) => dialog.accept());
    await page.locator('#resetOriginal').click();
    assert.deepEqual(await pixel(page, 5, 5), [255, 0, 0, 255], 'Revert restores original');
    await page.waitForFunction(() =>
      document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'),
    );
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#image').width === 100);
    assert.deepEqual(await pixel(page, 5, 5), [255, 0, 0, 255], 'Revert survives reload');
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(page, 25, 25), [255, 255, 255, 255], 'Undo revert restores edits');
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 5, 5), [255, 0, 0, 255], 'Redo revert restores original');
    assert.deepEqual(errors, [], 'no uncaught Move tool errors');
    console.log('Move tool real-pointer, pixel, Undo/Redo and Auto-select regressions passed');
  } finally {
    await page.close();
  }
}
