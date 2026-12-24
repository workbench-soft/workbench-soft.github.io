import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { saveCombinedProject } from './paint-browser-combined-project.mjs';

/** Hashes the pixels a PNG holds, the same way `digest` hashes the canvas. */
function pngDigest(page, png) {
  return page.evaluate(async (source) => {
    const bitmap = await createImageBitmap(await (await fetch(source)).blob());
    const canvas = Object.assign(document.createElement('canvas'), { width: bitmap.width, height: bitmap.height });
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', pixels));
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  }, png);
}

/** Saves the project file and reads each layer: its settings and the hash of its own pixels. */
export async function savedLayers(page) {
  const file = await saveCombinedProject(page);
  const project = JSON.parse(file);
  const layers = [];
  for (const { name, visible, locked, opacity, blend, png } of project.layers)
    layers.push({ name, visible, locked, opacity, blend, pixels: await pngDigest(page, png) });
  return { file, layers };
}

/** Exports the artwork as PNG at its own size and hashes the pixels of the file. */
export async function exportedPixels(page) {
  await page.locator('#save[data-paint-react]').click();
  const dialog = page.locator('#exportDialog[data-paint-modal]');
  await dialog.waitFor();
  assert.equal(await page.locator('#exportFormat').inputValue(), 'image/png');
  const downloading = page.waitForEvent('download');
  await page.locator('#exportConfirm').click();
  const png = await readFile(await (await downloading).path());
  await dialog.waitFor({ state: 'hidden' });
  return pngDigest(page, 'data:image/png;base64,' + png.toString('base64'));
}

/**
 * Records every request that could change the room, so a read-only step can prove it sent none.
 * A ticket only opens the live connection, so it is not a room write.
 */
export function watchRoomWrites(page) {
  const writes = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    const action = pathname.replace(/^\/v1\/rooms\/[^/]+/, '');
    const reads = ['GET', 'HEAD', 'OPTIONS'].includes(request.method()) || action === '/tickets';
    if (pathname.startsWith('/v1/rooms') && !reads) writes.push(request.method() + ' ' + action);
  });
  return writes;
}
