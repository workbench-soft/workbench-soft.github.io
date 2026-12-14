import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { drag, pixel } from './paint-browser-move.mjs';

function jpegSize(bytes) {
  assert.equal(bytes.readUInt16BE(0), 0xffd8);
  for (let offset = 2; offset + 9 < bytes.length && bytes[offset] === 255;) {
    const marker = bytes[offset + 1];
    if ([0xc0, 0xc1, 0xc2].includes(marker))
      return [bytes.readUInt16BE(offset + 7), bytes.readUInt16BE(offset + 5)];
    offset += 2 + bytes.readUInt16BE(offset + 2);
  }
  throw Error('JPEG size marker missing.');
}

async function dropD850(page) {
  await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 8256;
    canvas.height = 5504;
    const context = canvas.getContext('2d');
    context.fillStyle = '#4a82bd';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#eacc42';
    context.fillRect(canvas.width - 128, canvas.height - 128, 128, 128);
    const jpeg = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.95));
    canvas.width = canvas.height = 0;
    const transfer = new DataTransfer();
    transfer.items.add(new File([jpeg], 'nikon-d850.jpg', { type: 'image/jpeg' }));
    const region = document.getElementById('imageImportFeedback');
    window.paintLargePhotoLoading = false;
    const observer = new MutationObserver(() => {
      if (region.hasAttribute('data-loading')) {
        window.paintLargePhotoLoading = true;
        observer.disconnect();
      }
    });
    observer.observe(region, { attributes: true });
    document.getElementById('image').dispatchEvent(
      new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }),
    );
  });
}

export async function verifyLargePhoto(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    await dropD850(page);
    await page.waitForFunction(
      () => document.getElementById('image').width === 8256 && document.getElementById('image').height === 5504,
      undefined,
      { timeout: 60_000 },
    );
    assert.equal(await page.evaluate(() => window.paintLargePhotoLoading), true);
    await page.waitForFunction(() => document.getElementById('imageImportProgress').hidden);
    const corner = await pixel(page, 8255, 5503);
    assert.ok(corner[0] > 200 && corner[1] > 170 && corner[2] < 100 && corner[3] === 255, 'Far corner retained');
    const original = await pixel(page, 4128, 2752);
    await page.locator('[data-tool="brush"]').click();
    await page.locator('#size').fill('80');
    await page.locator('#color').fill('#000000');
    await page.locator('#opacity').fill('100');
    await drag(page, { x: 4000, y: 2752 }, { x: 4256, y: 2752 });
    const edited = await pixel(page, 4128, 2752);
    assert.notDeepEqual(edited, original);
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(page, 4128, 2752), original);
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, 4128, 2752), edited);
    await page.waitForFunction(
      () => document.getElementById('recoveryStatus').textContent.startsWith('Saved locally: nikon-d850.jpg.'),
      undefined,
      { timeout: 90_000 },
    );
    await page.reload();
    await page.waitForFunction(() => document.getElementById('image').width === 8256, undefined, { timeout: 90_000 });
    assert.deepEqual(await pixel(page, 4128, 2752), edited, 'Full-resolution Recent restore');
    assert.deepEqual(await pixel(page, 8255, 5503), corner);
    await page.locator('#save').click();
    const dialog = page.getByRole('dialog', { name: 'Export image' });
    await dialog.waitFor();
    assert.equal(await dialog.locator('#exportWidth').inputValue(), '8256');
    assert.equal(await dialog.locator('#exportHeight').inputValue(), '5504');
    await dialog.locator('#exportFormat').selectOption('image/jpeg');
    const downloaded = page.waitForEvent('download', { timeout: 90_000 });
    await dialog.locator('#exportConfirm').click();
    const download = await downloaded;
    assert.deepEqual(jpegSize(await readFile(await download.path())), [8256, 5504]);
    assert.deepEqual(errors, []);
    console.log('D850-size JPEG import, editing, Undo/Redo, Recent and full-size export passed');
  } finally {
    await page.close();
  }
}
