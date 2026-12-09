import assert from 'node:assert/strict';
import { drag, pixel } from './paint-browser-move.mjs';
import { openSoakDocument } from './paint-browser-soak-document.mjs';

export async function verifyFillAndEyedropper(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await page.locator('[data-tool="rect"]').click();
    await page.locator('#filled').check();
    await page.locator('#color').fill('#ff0000');
    await drag(page, { x: 300, y: 200 }, { x: 500, y: 400 });
    await page.locator('#stage').focus();
    await page.keyboard.press('o');
    await drag(page, { x: 400, y: 300 }, { x: 400, y: 300 });
    assert.equal(await page.locator('#color').inputValue(), '#ff0000');
    await drag(page, { x: 600, y: 300 }, { x: 600, y: 300 });
    assert.equal(await page.locator('#color').inputValue(), '#ffffff');
    await page.keyboard.press('g');
    await page.locator('#color').fill('#0000ff');
    await page.locator('#tolerance').fill('0');
    await page.locator('#contiguous').check();
    await page.locator('#opacity').fill('100');
    await drag(page, { x: 400, y: 300 }, { x: 400, y: 300 });
    assert.deepEqual(await pixel(page, 400, 300), [0, 0, 255, 255]);
    assert.deepEqual(await pixel(page, 600, 300), [255, 255, 255, 255]);
    await drag(page, { x: 400, y: 300 }, { x: 400, y: 300 });
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(page, 400, 300), [255, 0, 0, 255]);
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 400, 300), [0, 0, 255, 255]);
    await verifyLargeFillFrontier(page);
    assert.deepEqual(errors, []);
    console.log('Fill and eyedropper: palette shortcuts, color sampling, flood boundary and history passed');
  } finally {
    await page.close();
  }
}

async function verifyLargeFillFrontier(page) {
  await openSoakDocument(page);
  await page.locator('[data-tool="rect"]').click();
  await page.locator('#filled').check();
  await page.locator('#color').fill('#ff0000');
  await drag(page, { x: 1600, y: 800 }, { x: 2100, y: 1200 });
  await page.locator('[data-tool="fill"]').click();
  await page.locator('#color').fill('#0000ff');
  await page.locator('#tolerance').fill('0');
  await page.locator('#contiguous').check();
  await page.evaluate(() => {
    const NativeArray = window.Int32Array;
    const allocations = [];
    window.Int32Array = new Proxy(NativeArray, {
      construct(target, args) {
        const array = Reflect.construct(target, args);
        allocations.push(array.byteLength);
        return array;
      },
    });
    window.stopPaintFillProbe = () => {
      window.Int32Array = NativeArray;
      delete window.stopPaintFillProbe;
      return allocations;
    };
  });
  const seed = { x: 1850, y: 1000 };
  await drag(page, seed, seed);
  const allocations = await page.evaluate(() => window.stopPaintFillProbe());
  assert.ok(allocations.length > 0, 'observed typed frontier storage for the actual fill');
  assert.ok(Math.max(...allocations) <= 16_384, '500 × 400 fill on an 8 MP canvas keeps the queue below 16 KiB');
  assert.deepEqual(await pixel(page, 1850, 1000), [0, 0, 255, 255]);
  assert.deepEqual(await pixel(page, 1900, 1000), [0, 0, 255, 255]);
  assert.deepEqual(await pixel(page, 1500, 1000), [255, 255, 255, 255]);
  await page.locator('#undo').click();
  assert.deepEqual(await pixel(page, 1850, 1000), [255, 0, 0, 255]);
  await page.locator('#redo').click();
  assert.deepEqual(await pixel(page, 1850, 1000), [0, 0, 255, 255]);
  console.log('8 MP fill queue allocations (bytes): ' + allocations.join(', '));
}
