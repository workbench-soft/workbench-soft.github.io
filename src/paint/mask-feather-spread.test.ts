import { describe, expect, it } from 'vitest';
import { featherCoverage } from './engine/mask-feather';

/** The share of a unit Gaussian below `limit`, by Simpson's rule. */
function gaussianShare(limit: number) {
  const [low, steps] = [-6, 600];
  const width = (limit - low) / steps;
  let sum = 0;
  for (let i = 0; i <= steps; i++) {
    const weight = i === 0 || i === steps ? 1 : i % 2 ? 4 : 2;
    sum += weight * Math.exp(-((low + i * width) ** 2) / 2);
  }
  return (sum * width) / 3 / Math.sqrt(2 * Math.PI);
}

/** Alpha from the left edge of a mask that fills the lower right part of a large canvas. */
function edgeAlpha(radius: number) {
  const size = radius * 14;
  const edge = radius * 4;
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = edge; x < size; x++) data[(y * size + x) * 4 + 3] = 255;
  featherCoverage(data, size, size, radius);
  const row = (size / 2) * size;
  return Array.from({ length: radius * 3 }, (_, x) => data[(row + edge + x) * 4 + 3]);
}

describe('Paint portable feather spread', () => {
  // Canvas `blur(r)` is a Gaussian with a standard deviation of r. The fallback has to match it.
  it.each([
    [2, 8],
    [4, 4],
    [8, 3],
    [16, 3],
    [32, 3],
  ])('fades a %i px edge like a Gaussian of that radius, within %i levels', (radius, limit) => {
    const errors = edgeAlpha(radius).map((alpha, x) => Math.abs(alpha - 255 * gaussianShare((x + 0.5) / radius)));
    expect(Math.max(...errors)).toBeLessThanOrEqual(limit);
  });
});
