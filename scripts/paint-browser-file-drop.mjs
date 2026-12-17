import assert from 'node:assert/strict';
import { pixel } from './paint-browser-move.mjs';

async function drop(page, name, color, width, height) {
  assert.equal(
    await page.evaluate(
      async ({ name, color, width, height }) => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        context.fillStyle = color;
        context.fillRect(0, 0, width, height);
        const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(new File([png], name, { type: 'image/png' }));
        const event = new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer });
        document.getElementById('image').dispatchEvent(event);
        return event.defaultPrevented;
      },
      { name, color, width, height },
    ),
    true,
  );
}

async function widthIs(page, width) {
  await page.waitForFunction((expected) => document.getElementById('image').width === expected, width);
}
async function saved(page, name) {
  await page.waitForFunction(
    (filename) => document.getElementById('recoveryStatus').textContent.startsWith('Saved locally: ' + filename + '.'),
    name,
  );
  return page.evaluate(() => sessionStorage.getItem('paint-recent-project'));
}

export async function verifyFileDrop(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    const layers = page.locator('#layerList .layer-row');
    const choice = page.getByRole('dialog', { name: 'Import dropped image' });
    await layers.first().waitFor();
    await drop(page, 'drop-red.png', '#f00', 32, 24);
    await widthIs(page, 32);
    assert.equal(await choice.isVisible(), false);
    assert.equal(await layers.count(), 1);
    assert.deepEqual(await pixel(page, 1, 1), [255, 0, 0, 255]);
    await page.locator('#undo').click();
    await widthIs(page, 960);
    assert.deepEqual(await pixel(page, 1, 1), [255, 255, 255, 255]);
    await page.locator('#redo').click();
    await widthIs(page, 32);
    const firstId = await saved(page, 'drop-red.png');
    await drop(page, 'drop-green.png', '#0f0', 8, 8);
    await choice.waitFor();
    await choice.getByRole('button', { name: 'Cancel' }).click();
    await choice.waitFor({ state: 'hidden' });
    assert.equal(await layers.count(), 1);
    await drop(page, 'drop-green.png', '#0f0', 8, 8);
    await choice.getByRole('button', { name: 'New layer', exact: true }).click();
    await layers.nth(1).waitFor();
    assert.deepEqual(await pixel(page, 16, 12), [0, 255, 0, 255]);
    await page.locator('#undo').click();
    assert.equal(await layers.count(), 1);
    await page.locator('#redo').click();
    assert.equal(await layers.count(), 2);
    assert.equal(await saved(page, 'drop-red.png'), firstId);
    await page.setViewportSize({ width: 390, height: 844 });
    await drop(page, 'drop-blue.png', '#00f', 16, 12);
    await choice.waitFor();
    const bounds = await choice.boundingBox();
    assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 391, 'choice fits narrow viewport');
    await choice.getByRole('button', { name: 'Replace all' }).click();
    await widthIs(page, 16);
    assert.equal(await layers.count(), 1);
    const secondId = await saved(page, 'drop-blue.png');
    assert.ok(firstId && secondId && firstId !== secondId, 'replacement starts a separate Recent entry');
    await page.reload();
    await widthIs(page, 16);
    await page.locator('#undo').click();
    await widthIs(page, 32);
    assert.equal(await layers.count(), 2);
    assert.deepEqual(await pixel(page, 16, 12), [0, 255, 0, 255]);
    await page.locator('#redo').click();
    await widthIs(page, 16);
    assert.deepEqual(await pixel(page, 1, 1), [0, 0, 255, 255]);
    await page.locator('#recentFiles').click();
    await page.getByRole('button', { name: 'Open drop-red.png' }).waitFor();
    assert.deepEqual(errors, []);
    console.log('Canvas file drop, cancellation, layer/replace, narrow dialog and durable Undo/Redo passed');
  } finally {
    await page.close();
  }
}
