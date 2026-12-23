import assert from 'node:assert/strict';
import { openCombinedProject } from './paint-browser-combined-project.mjs';

// Three translucent layers cover every alpha level, so a one-level rounding error cannot hide.
export async function openExactProject(page) {
  const project = await page.evaluate(() => {
    const [width, height] = [120, 100];
    const layer = (name, seed, opacity, blend) => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      const pixels = new ImageData(width, height);
      for (let i = 0; i < width * height; i++) {
        const x = i % width;
        const y = Math.floor(i / width);
        pixels.data.set([x * 2 + seed, y * 5 + x * seed, (x * y + seed) % 256, (x * 13 + y * 7 * seed) % 256], i * 4);
      }
      canvas.getContext('2d').putImageData(pixels, 0, 0);
      return { name, png: canvas.toDataURL(), visible: true, locked: false, opacity, blend };
    };
    return {
      format: 'workbench-paint',
      version: 1,
      width,
      height,
      active: 1,
      layers: [
        layer('Wash', 1, 1, 'source-over'),
        layer('Ink', 3, 0.65, 'source-over'),
        layer('Glow', 5, 0.8, 'multiply'),
      ],
    };
  });
  await openCombinedProject(page, Buffer.from(JSON.stringify(project)));
}

// One string crosses to Node much faster than an array of 48,000 numbers.
export async function readArtwork(page) {
  const bytes = await page.locator('#image').evaluate((canvas) => {
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    return String.fromCharCode(...data);
  });
  return Buffer.from(bytes, 'latin1');
}

export function pixelDifference(actual, expected) {
  let count = 0;
  let largest = 0;
  for (let i = 0; i < expected.length; i += 4) {
    const levels = [0, 1, 2, 3].map((channel) => Math.abs(actual[i + channel] - expected[i + channel]));
    if (levels.some(Boolean)) count++;
    largest = Math.max(largest, ...levels);
  }
  return { count, largest };
}

export function assertExactPixels(actual, expected, label) {
  assert.equal(actual.length, expected.length, label + ': same raster size');
  assert.deepEqual(pixelDifference(actual, expected), { count: 0, largest: 0 }, label);
}
