import assert from 'node:assert/strict';
import { loadPicture } from './paint-browser-picture-asset.mjs';

// The official NASA portrait of Ellen Ochoa, 3,000 x 4,000, in the public domain:
// https://images.nasa.gov/details/jsc2014e037863
const portrait = {
  url: 'https://images-assets.nasa.gov/image/jsc2014e037863/jsc2014e037863~orig.jpg',
  sha256: '08240d413affedc6632d0d417fa2e2c3d67e7d49fad85f70663c9c9001fa8e12',
};
export const size = { width: 2448, height: 3264 };

/** Opens the portrait at 2,448 x 3,264, the 8 MP size of a phone camera. */
export async function openPhoto(page) {
  const jpeg = (await loadPicture(portrait)).toString('base64');
  const png = await page.evaluate(
    async ({ jpeg, size }) => {
      const image = await (await fetch('data:image/jpeg;base64,' + jpeg)).blob();
      const canvas = Object.assign(document.createElement('canvas'), size);
      const context = canvas.getContext('2d');
      context.imageSmoothingQuality = 'high';
      context.drawImage(await createImageBitmap(image), 0, 0, size.width, size.height);
      return canvas.toDataURL().split(',')[1];
    },
    { jpeg, size },
  );
  await page
    .locator('#file')
    .setInputFiles({ name: 'portrait.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await page.waitForFunction(({ width }) => document.querySelector('#image').width === width, size);
  assert.equal(await page.locator('#image').evaluate((canvas) => canvas.height), size.height);
}

/** The SHA-256 of all pixels, so 8 MP compare without leaving the page. */
export function digest(page) {
  return page.locator('#image').evaluate(async (canvas) => {
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
    return [...hash].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  });
}
