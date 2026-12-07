import { describe, expect, it } from 'vitest';
import { calculateColorScopes } from './engine/color-correction-scopes';
import { createColorScopeAccumulator, measureColorScopeRows, scopeStripPixels } from './engine/color-correction-scope-rows';

function strip(width: number, firstRow: number, height: number) {
  const pixels = new Uint8ClampedArray(width * height * 4);
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < mask.length; i++) {
    const pixel = firstRow * width + i;
    pixels.set([pixel % 256, (pixel * 13) % 256, (pixel * 37) % 256, (pixel * 7) % 256], i * 4);
    mask[i] = (pixel * 19) % 256;
  }
  return { width, height, firstRow, pixels, mask };
}

const current = () => {};
const yieldControl = () => Promise.resolve();

describe('Paint P25 full-resolution scope row measurement', () => {
  it.each([
    { width: 257, height: 513 },
    { width: 4000, height: 2000 },
  ])('matches whole-image densities and coverage exactly at $width x $height', async (size) => {
    const expected = calculateColorScopes(strip(size.width, 0, size.height));
    let reads = 0;
    let yields = 0;
    const result = await measureColorScopeRows(size, {
      readRows(firstRow, rowCount) {
        const input = strip(size.width, firstRow, rowCount);
        expect(input.pixels.byteLength + input.mask.byteLength).toBeLessThanOrEqual(scopeStripPixels * 5);
        reads++;
        return input;
      },
      assertCurrent: current,
      yieldControl() {
        yields++;
        return Promise.resolve();
      },
    });
    expect(reads).toBeGreaterThan(1);
    expect(yields).toBe(reads - 1);
    expect(result).toEqual(expected);
  });

  it('refuses missing, repeated, mismatched and oversized strips without advancing the accumulator', () => {
    const accumulator = createColorScopeAccumulator({ width: 256, height: 257 });
    expect(() => accumulator.finish()).toThrow();
    expect(() => accumulator.append(strip(256, 1, 1))).toThrow();
    expect(() => accumulator.append(strip(255, 0, 1))).toThrow();
    expect(() => accumulator.append({ ...strip(256, 0, 1), mask: new Uint8Array(1) })).toThrow();
    expect(() => accumulator.append(strip(256, 0, 257))).toThrow();
    accumulator.append(strip(256, 0, 256));
    expect(() => accumulator.append(strip(256, 0, 256))).toThrow();
    expect(() => accumulator.finish()).toThrow();
    expect(() => accumulator.append(strip(256, 256, 2))).toThrow();
    accumulator.append(strip(256, 256, 1));
    expect(accumulator.finish()).toEqual(calculateColorScopes(strip(256, 0, 257)));
    expect(() => accumulator.append(strip(256, 257, 1))).toThrow();
  });

  it.each(['read', 'yield'] as const)('abandons obsolete work during %s without reading another strip', async (phase) => {
    let active = true;
    let reads = 0;
    const result = measureColorScopeRows(
      { width: 1024, height: 160 },
      {
        async readRows(firstRow, rowCount) {
          reads++;
          await Promise.resolve();
          if (phase === 'read') active = false;
          return strip(1024, firstRow, rowCount);
        },
        assertCurrent() {
          if (!active) throw new Error('Stale scope target.');
        },
        yieldControl() {
          if (phase === 'yield') active = false;
          return Promise.resolve();
        },
      },
    );
    await expect(result).rejects.toThrow('Stale scope target.');
    expect(reads).toBe(1);
  });

  it('refuses a short or reordered response before publishing any result', async () => {
    for (const readRows of [
      (first: number, count: number) => strip(1024, first, count - 1),
      (first: number, count: number) => strip(1024, first + 1, count),
    ]) {
      await expect(
        measureColorScopeRows({ width: 1024, height: 160 }, { readRows, assertCurrent: current, yieldControl }),
      ).rejects.toThrow('Unexpected scope row strip.');
    }
  });
});
