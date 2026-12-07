import { describe, expect, it } from 'vitest';
import { measureColorCorrection } from './engine/color-correction-measure';
import { proposeAutoCorrection } from './engine/color-correction-auto';

function stripes(pixels: number) {
  const source = new Uint8ClampedArray(pixels * 4);
  for (let pixel = 0; pixel < pixels; pixel++) {
    const value = pixel % 2 ? 224 : 32;
    source.set([value, value, value, 255], pixel * 4);
  }
  return source;
}

describe('Paint P25 bounded Auto analysis sampling', () => {
  it('retains both ends of repeating tonal detail at two common preview sizes', () => {
    for (const pixels of [32768, 512 * 512]) {
      const source = stripes(pixels);
      const metrics = measureColorCorrection(source);
      expect(metrics.count).toBe(16384);
      expect(metrics.low).toBeLessThan(0.03);
      expect(metrics.high).toBeGreaterThan(0.7);
      expect(measureColorCorrection(source)).toEqual(metrics);
      expect(proposeAutoCorrection(source).reasons).not.toContain('insufficient-data');
    }
  });

  it('strictly bounds analysis even just above the budget and at the document limit', () => {
    for (const pixels of [16385, 32767, 8_000_000]) {
      const source = new Uint8ClampedArray(pixels * 4).fill(255);
      expect(measureColorCorrection(source).count).toBe(16384);
    }
  });

  it('samples feathered repeating selections rather than treating them as empty', () => {
    const pixels = 512 * 512;
    const mask = Uint8Array.from({ length: pixels }, (_, pixel) => (pixel % 2 ? 128 : 0));
    const metrics = measureColorCorrection(stripes(pixels), mask);
    expect(metrics.count).toBeGreaterThan(3900);
    expect(metrics.count).toBeLessThan(4300);
    expect(metrics.low).toBeGreaterThan(0.7);
    expect(metrics.high).toBeGreaterThan(0.7);
  });

  it('examines all small-image pixels with exact alpha and selection weights', () => {
    const source = Uint8ClampedArray.from([30, 30, 30, 255, 200, 200, 200, 128]);
    const mask = Uint8Array.from([255, 128]);
    expect(measureColorCorrection(source, mask).count).toBe(1 + (128 / 255) ** 2);
  });
});
