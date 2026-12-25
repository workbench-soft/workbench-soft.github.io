import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { size } from './paint-browser-soak-photo-source.mjs';

/** Saves a full-size PNG and compares all its pixels with the picture on the canvas. */
export async function verifyExactExport(page, expected) {
  await page.locator('#save[data-paint-react]').click();
  await page.locator('#exportDialog[data-paint-modal]').waitFor();
  await page.locator('#exportFormat').selectOption('image/png');
  const start = performance.now();
  const download = page.waitForEvent('download');
  await page.locator('#exportConfirm').click();
  const png = await readFile(await (await download).path());
  const exportMs = performance.now() - start;
  assert.equal(png.readUInt32BE(16), size.width);
  assert.equal(png.readUInt32BE(20), size.height);
  const saved = await page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
    return [...hash].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }, png.toString('base64'));
  assert.equal(saved, expected, 'The PNG holds the exact pixels of the canvas');
  return { exportMs, bytes: png.length };
}
