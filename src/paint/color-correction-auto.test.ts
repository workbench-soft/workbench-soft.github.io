import { describe, expect, it } from 'vitest';
import { defaultCorrection } from './engine/color-correction-schema';
import { proposeAutoCorrection } from './engine/color-correction-auto';
import { renderColorCorrection } from './engine/color-correction-raster';

function gradient(start: number, end: number, redOffset = 0, blueOffset = 0) {
  const data = new Uint8ClampedArray(256 * 4);
  for (let pixel = 0; pixel < 256; pixel++) {
    const value = start + Math.round(((end - start) * pixel) / 255);
    data.set([value + redOffset, value, value + blueOffset, 255], pixel * 4);
  }
  return data;
}

describe('Paint P25 offline content-aware Auto proposals', () => {
  it('proposes positive exposure for an underexposed image and remains deterministic', () => {
    const source = gradient(25, 180);
    const first = proposeAutoCorrection(source);
    expect(first.proposed.values.exposure).toBeGreaterThan(0);
    expect(first.proposed.values.exposure).toBeLessThanOrEqual(0.8);
    expect(first.reasons).toContain('exposure');
    expect(proposeAutoCorrection(source).proposed).toEqual(first.proposed);
  });

  it('uses underlying source without compounding Auto, while respecting locked controls', () => {
    const source = gradient(25, 180);
    const manual = defaultCorrection();
    manual.values.exposure = -0.6;
    manual.values.shadows = 40;
    const first = proposeAutoCorrection(source, manual, new Set(['shadows']));
    expect(first.proposed.values.shadows).toBe(40);
    expect(first.proposed.values.exposure).toBeGreaterThan(0);
    const repeat = proposeAutoCorrection(source, first.proposed, new Set(['shadows']));
    expect(repeat.proposed).toEqual(first.proposed);
  });

  it('preserves flat, transparent, and intentionally low-key inputs without invented adjustments', () => {
    for (const source of [gradient(100, 100), new Uint8ClampedArray(256 * 4), gradient(0, 90)]) {
      const result = proposeAutoCorrection(source);
      expect(result.proposed.values).toEqual(defaultCorrection().values);
    }
  });

  it('calculates image-specific neutral white balance instead of applying a fixed preset', () => {
    const warm = gradient(60, 185, 8, -8);
    const cool = gradient(60, 185, -8, 8);
    const one = proposeAutoCorrection(warm),
      two = proposeAutoCorrection(cool);
    expect(one.proposed.values.temperature).toBeLessThanOrEqual(0);
    expect(two.proposed.values.temperature).toBeGreaterThanOrEqual(0);
    expect(one.proposed.values.temperature).not.toBe(two.proposed.values.temperature);
  });

  it('Auto output equals manual rendering of displayed parameters pixel-for-pixel', () => {
    const source = gradient(25, 180);
    const proposal = proposeAutoCorrection(source).proposed;
    const manual = defaultCorrection();
    manual.values = { ...proposal.values };
    expect(renderColorCorrection(source, proposal)).toEqual(renderColorCorrection(source, manual));
  });
});
