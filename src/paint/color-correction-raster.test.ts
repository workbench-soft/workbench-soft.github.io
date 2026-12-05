import { describe, expect, it } from 'vitest';
import { defaultCorrection } from './engine/color-correction-schema';
import { renderColorCorrection } from './engine/color-correction-raster';

const source = Uint8ClampedArray.from([
  0, 0, 0, 255, 255, 255, 255, 255, 12, 40, 225, 127,
  89, 38, 211, 0, 126, 126, 126, 255,
]);

describe('Paint P25 deterministic linear-light rendering', () => {
  it('preserves every original pixel, channel and hidden transparent color at neutral', () => {
    const result = renderColorCorrection(source, defaultCorrection());
    expect(result).toEqual(source);
    expect(result).not.toBe(source);
  });

  it('keeps original untouched, alpha unchanged and transparent RGB intact after changes', () => {
    const settings = defaultCorrection();
    settings.values.exposure = 1;
    settings.values.temperature = 15;
    const frozen = source.slice();
    const output = renderColorCorrection(source, settings);
    expect(source).toEqual(frozen);
    for (let i = 3; i < source.length; i += 4) expect(output[i]).toBe(source[i]);
    expect(output.slice(12, 16)).toEqual(source.slice(12, 16));
    expect(output[8]).toBeGreaterThan(source[8]);
  });

  it('strength and feathered selection interpolate results without changing unrelated pixels', () => {
    const settings = defaultCorrection();
    settings.values.brightness = 40;
    const full = renderColorCorrection(source, settings);
    const mask = Uint8Array.from([0, 0, 128, 0, 255]);
    const feathered = renderColorCorrection(source, settings, mask);
    expect(feathered.slice(0, 8)).toEqual(source.slice(0, 8));
    expect(feathered[8]).toBeGreaterThan(source[8]);
    expect(feathered[8]).toBeLessThan(full[8]);
    expect(feathered.slice(16)).toEqual(full.slice(16));
    settings.strength = 0;
    expect(renderColorCorrection(source, settings, mask)).toEqual(source);
  });

  it('reuses a supplied output buffer and never feeds the previous preview back', () => {
    const settings = defaultCorrection();
    settings.values.contrast = 50;
    const result = new Uint8ClampedArray(source.length);
    expect(renderColorCorrection(source, settings, undefined, result)).toBe(result);
    const first = result.slice();
    result.fill(255);
    expect(renderColorCorrection(source, settings, undefined, result)).toEqual(first);
  });

  it('refuses output aliasing, mismatched masks, oversized images and invalid settings', () => {
    const settings = defaultCorrection();
    expect(() => renderColorCorrection(source, settings, undefined, source)).toThrow();
    expect(() => renderColorCorrection(source, settings, new Uint8Array(4))).toThrow();
    expect(() => renderColorCorrection(source, settings, undefined, new Uint8ClampedArray(4))).toThrow();
    expect(() => renderColorCorrection(new Uint8ClampedArray(5), settings)).toThrow();
    expect(() => renderColorCorrection(source, { ...settings, strength: Number.NaN })).toThrow();
  });
});
