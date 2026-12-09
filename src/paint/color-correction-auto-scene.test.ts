import { describe, expect, it } from 'vitest';
import { autoVibrance } from './engine/color-correction-auto-vibrance';
import { proposeAutoCorrection } from './engine/color-correction-auto';
import { renderColorCorrection } from './engine/color-correction-raster';
import { defaultCorrection } from './engine/color-correction-schema';
import { ramp, renderAuto } from './color-correction-reference-fixtures';

describe('Paint Auto preserves established photographic tones', () => {
  it('retains diffuse high-key detail without darkening the entire image', () => {
    const source = ramp(170, 251);
    source.set(ramp(170, 182).subarray(0, 192 * 4));
    const { pixels, proposed } = renderAuto(source);
    expect(proposed.values.exposure).toBe(0);
    expect(pixels).toEqual(source);
    expect(proposeAutoCorrection(ramp(176, 255)).proposed.values.highlights).toBeLessThan(0);
  });

  it('makes a small exposure recovery when a low-key image has tonal structure and headroom', () => {
    const source = new Uint8ClampedArray(256 * 4);
    for (let pixel = 0; pixel < 256; pixel++) {
      const shade = pixel < 205 ? 25 + (pixel % 45) : 109 + Math.round(((pixel - 205) * 61) / 50);
      source.set([shade, shade, shade, 255], pixel * 4);
    }
    source.set([0, 0, 0, 255]);
    const { metrics, proposed } = proposeAutoCorrection(source);
    expect(metrics.median).toBeLessThan(0.085);
    expect(metrics.high).toBeLessThan(0.3);
    expect(metrics.nearWhite).toBeLessThan(0.45);
    expect(proposed.values.exposure).toBe(0.3);
    const pixels = renderColorCorrection(source, proposed);
    const highChannel = source.length - 4;
    expect(pixels[highChannel]).toBeGreaterThan(source[highChannel]);
    expect(pixels.subarray(0, 4)).toEqual(source.subarray(0, 4));
  });

  it('retains a black floor in an otherwise balanced image', () => {
    const source = ramp(70, 248);
    source.set(ramp(0, 0).subarray(0, 32 * 4), 0);
    const { pixels, proposed } = renderAuto(source);
    expect(proposed.values.shadows).toBe(0);
    expect(pixels.slice(0, 32 * 4)).toEqual(source.slice(0, 32 * 4));
  });

  it('suppresses Auto vibrance that crushes a sampled dark channel', () => {
    const source = new Uint8ClampedArray([1, 90, 90, 255]);
    const settings = defaultCorrection();
    const manual = { ...settings, values: { ...settings.values, vibrance: 5 } };
    expect(renderColorCorrection(source, manual)[0]).toBe(0);
    expect(autoVibrance(source, undefined, settings.values)).toBe(0);
    expect(autoVibrance(source, new Uint8Array([0]), settings.values)).toBe(5);
  });
});
