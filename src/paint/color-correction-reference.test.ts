import { describe, expect, it } from 'vitest';
import { renderColorCorrection } from './engine/color-correction-raster';
import { meanError, ramp, relativeChroma, renderAuto } from './color-correction-reference-fixtures';

describe('Paint P25 synthetic rendered reference scenes', () => {
  it('moves underexposed and overexposed ramps toward fixed neutral references without clipping', () => {
    for (const [source, reference] of [
      [ramp(35, 155), ramp(50, 185)],
      [ramp(150, 240), ramp(120, 195)],
    ]) {
      const { pixels } = renderAuto(source);
      expect(meanError(pixels, reference)).toBeLessThan(meanError(source, reference) * 0.6);
      for (let i = 0; i < pixels.length; i += 4) {
        expect(pixels[i]).toBeGreaterThan(0);
        expect(pixels[i]).toBeLessThan(255);
        expect(pixels[i]).toBe(pixels[i + 1]);
        expect(pixels[i]).toBe(pixels[i + 2]);
      }
    }
  });

  it('reduces coherent warm, cool, green and magenta casts by at least 20% without clipping', () => {
    for (const cast of [
      [7, 0, -7],
      [-7, 0, 7],
      [0, 12, 0],
      [0, -12, 0],
    ]) {
      const source = ramp(78, 158, cast);
      const { proposed, pixels } = renderAuto(source);
      expect(proposed.values.vibrance).toBe(0);
      expect(relativeChroma(pixels)).toBeLessThan(relativeChroma(source) * 0.8);
      for (let i = 0; i < pixels.length; i += 4) {
        for (let c = 0; c < 3; c++) {
          expect(pixels[i + c]).toBeGreaterThan(0);
          expect(pixels[i + c]).toBeLessThan(255);
        }
        expect(pixels[i + 3]).toBe(source[i + 3]);
      }
    }
  });

  it('preserves intentional low-key and balanced grayscale plus varied skin-like patches', () => {
    const chart = new Uint8ClampedArray(4096);
    for (let block = 0; block < 3; block++) chart.set(ramp(80, 175), block * 1024);
    const patches = [
      [93, 60, 45, 255],
      [155, 105, 82, 255],
      [221, 177, 148, 255],
    ];
    for (let i = 768; i < 1024; i++) chart.set(patches[i % patches.length], i * 4);
    for (const source of [ramp(0, 90), ramp(80, 175), chart]) expect(renderAuto(source).pixels).toEqual(source);
  });

  it('keeps mixed neutral lighting distinct but still permits color enhancement on colorful artwork', () => {
    const mixed = new Uint8ClampedArray(2048);
    mixed.set(ramp(78, 158, [7, 0, -7]));
    mixed.set(ramp(78, 158, [-7, 0, 7]), 1024);
    const { proposed } = renderAuto(mixed);
    expect(proposed.values.temperature).toBe(0);
    expect(proposed.values.tint).toBe(0);
    expect(proposed.values.vibrance).toBe(0);
    mixed.set(ramp(60, 185, [15, 0, -15]));
    mixed.set(ramp(60, 185, [-15, 0, 15]), 1024);
    expect(renderAuto(mixed).proposed.values.vibrance).toBe(5);
  });

  it('preserves hidden RGB and excluded regions and matches manual rendering with feather coverage', () => {
    const source = ramp(35, 155);
    source[3] = 0;
    const mask = Uint8Array.from({ length: 256 }, (_, i) => (i < 32 ? 0 : i < 64 ? 128 : 255));
    const original = source.slice();
    const { proposed, pixels } = renderAuto(source, mask);
    expect(source).toEqual(original);
    expect(pixels.slice(0, 128)).toEqual(original.slice(0, 128));
    expect(pixels).toEqual(renderColorCorrection(original, proposed, mask));
    for (let i = 3; i < pixels.length; i += 4) expect(pixels[i]).toBe(original[i]);
  });
});
