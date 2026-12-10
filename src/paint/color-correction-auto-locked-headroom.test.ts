import { describe, expect, it } from 'vitest';
import { proposeAutoCorrection } from './engine/color-correction-auto';
import { renderColorCorrection } from './engine/color-correction-raster';
import { defaultCorrection, type CorrectionKey } from './engine/color-correction-schema';
import { ramp } from './color-correction-reference-fixtures';

function scene(blue: number) {
  const source = new Uint8ClampedArray(257 * 4);
  source.set(ramp(78, 158, [7, 0, -7]));
  source.set([180, 180, blue, 255], 1024);
  return source;
}

describe('Paint Auto white balance with locked manual headroom', () => {
  it.each([
    { key: 'exposure', value: 0.5, blue: 216 },
    { key: 'brightness', value: 20, blue: 246 },
  ] satisfies { key: CorrectionKey; value: number; blue: number }[])(
    'reduces the automatic color gain to preserve detail with locked $key',
    ({ key, value, blue }) => {
      const source = scene(blue);
      const original = source.slice();
      const before = defaultCorrection();
      before.values[key] = value;
      const locked = new Set<CorrectionKey>([key]);
      const { proposed, reasons } = proposeAutoCorrection(source, before, locked);
      const baseline = { ...proposed, values: { ...proposed.values, temperature: 0, tint: 0 } };
      const unguarded = { ...baseline, values: { ...baseline.values, temperature: -45 } };
      const baselinePixels = renderColorCorrection(source, baseline);
      const corrected = renderColorCorrection(source, proposed);
      expect(baselinePixels[1026]).toBeLessThan(255);
      expect(renderColorCorrection(source, unguarded)[1026]).toBe(255);
      expect(corrected[1026]).toBeLessThan(255);
      expect(proposed.values.temperature).toBeGreaterThan(-45);
      expect(proposed.values.temperature).toBeLessThan(0);
      expect(proposed.values[key]).toBe(value);
      expect(reasons).toContain('white-balance');
      expect(source).toEqual(original);
      expect(proposeAutoCorrection(source, before, locked).proposed).toEqual(proposed);
    },
  );

  it('retains the full safe proposal with an excluded highlight and an explicitly locked exposure', () => {
    const source = scene(216);
    const before = defaultCorrection();
    before.values.exposure = 0.5;
    const locked = new Set<CorrectionKey>(['exposure']);
    const mask = new Uint8Array(257).fill(255);
    mask[256] = 0;
    const { proposed } = proposeAutoCorrection(source, before, locked, mask);
    expect(proposed.values.exposure).toBe(0.5);
    expect(proposed.values.temperature).toBe(-45);
    expect(renderColorCorrection(source, proposed, mask).slice(1024)).toEqual(source.slice(1024));
    source[1027] = 0;
    expect(proposeAutoCorrection(source, before, locked).proposed).toEqual(proposed);
  });
});
