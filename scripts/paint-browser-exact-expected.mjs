import assert from 'node:assert/strict';
import { openCombinedProject } from './paint-browser-combined-project.mjs';
import { blendPixel, premultiplied } from './paint-browser-exact-formulas.mjs';

export const size = { width: 120, height: 100 };
const count = size.width * size.height;

/** Known pixels for a layer. Each channel visits all 256 values, and so does alpha unless it is opaque. */
export function knownPixels(seed, opaque) {
  return Array.from({ length: count }, (_, i) => {
    const at = i * (seed * 2 + 1) + Math.floor(i / size.width) * seed;
    return [at * 37 + seed * 11, at * 53 + seed * 91, at * 71 + seed * 29, opaque ? 255 : at * 89 + seed * 7].map(
      (value) => value % 256,
    );
  });
}

export async function openKnownLayers(page, layers) {
  const project = await page.evaluate(
    ({ width, height, layers }) => ({
      format: 'workbench-paint',
      version: 1,
      width,
      height,
      active: layers.length - 1,
      layers: layers.map((data, index) => {
        const canvas = Object.assign(document.createElement('canvas'), { width, height });
        canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data), width, height), 0, 0);
        const name = 'Known ' + (index + 1);
        return { name, png: canvas.toDataURL(), visible: true, locked: false, opacity: 1, blend: 'source-over' };
      }),
    }),
    { ...size, layers: layers.map((pixels) => pixels.flat()) },
  );
  await openCombinedProject(page, Buffer.from(JSON.stringify(project)));
}

const distance = (a, b) => Math.max(...a.map((value, i) => Math.abs(value - b[i])));

/**
 * How far the result moves when an input moves by the half level that 8-bit storage already rounds away.
 * Color dodge, Color burn and Hue are steep for faint colors, so they need this instead of a wider limit.
 */
export function inputRounding(backdrop, source, mode, coverage) {
  const expected = blendPixel(backdrop, source, mode, coverage);
  const inputs = [backdrop, source];
  let total = 0;
  inputs.forEach((pixel, input) => {
    for (const channel of [0, 1, 2]) {
      const moves = [-1, 1].map((sign) => {
        const next = [...pixel];
        next[channel] = Math.max(0, Math.min(255, next[channel] + (sign * 0.5 * 255) / Math.max(1, pixel[3])));
        return distance(expected, blendPixel(...inputs.with(input, next), mode, coverage));
      });
      total += Math.max(...moves);
    }
  });
  return total;
}

/** Compares artwork with calculated premultiplied levels. `slack` adds a reasoned allowance for one pixel. */
export function assertCalculated(artwork, expected, label, limit, slack = () => 0) {
  assert.equal(artwork.length, count * 4, label + ': same raster size');
  let largest = 0;
  for (let i = 0; i < count; i++) {
    const actual = [...artwork.subarray(i * 4, i * 4 + 4)];
    const levels = expected(i);
    const error = distance(premultiplied(actual), levels);
    largest = Math.max(largest, error);
    if (error <= limit || error <= limit + slack(i)) continue;
    const at = (i % size.width) + ', ' + Math.floor(i / size.width);
    assert.fail(`${label} at ${at}: calculated ${levels.map((v) => v.toFixed(1))}, painted ${premultiplied(actual)}`);
  }
  return largest;
}
