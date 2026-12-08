import { describe, expect, it } from 'vitest';
import { proposeAutoCorrection } from './engine/color-correction-auto';
import { renderColorCorrection } from './engine/color-correction-raster';
import { defaultCorrection } from './engine/color-correction-schema';
import { srgbToLinear } from './engine/color-correction-space';

function sourceWithHighlights(partiallyClipped = false) {
  const pixels = new Uint8ClampedArray(400 * 4);
  for (let pixel = 0; pixel < 398; pixel++) {
    const shade = 35 + (pixel % 120);
    pixels.set([shade, shade, shade, 255], pixel * 4);
  }
  for (let pixel = 398; pixel < 400; pixel++) {
    const shade = 254 - (pixel - 398);
    pixels.set(partiallyClipped ? [255, shade, 180, 255] : [shade, shade, shade, 255], pixel * 4);
  }
  return pixels;
}

describe('Paint P25 rare Auto exposure highlights', () => {
  it.each([false, true])('preserves rare highlight detail with partially clipped pixels=%s', (partiallyClipped) => {
    const source = sourceWithHighlights(partiallyClipped);
    const { proposed, metrics, reasons } = proposeAutoCorrection(source);
    expect(metrics.peak99).toBeLessThan(srgbToLinear[254]);
    expect(metrics.peakUnclipped).toBe(srgbToLinear[254]);
    expect(proposed.values.exposure).toBe(0);
    expect(reasons).toContain('highlight-headroom');

    const output = renderColorCorrection(source, proposed);
    expect(output[398 * 4 + 1]).toBe(254);
    expect(output[399 * 4 + 1]).toBe(253);

    const unbounded = defaultCorrection();
    unbounded.values.exposure = 0.3;
    const clipped = renderColorCorrection(source, unbounded);
    expect(clipped[398 * 4 + 1]).toBe(255);
    expect(clipped[399 * 4 + 1]).toBe(255);
  });

  it('ignores excluded highlight pixels in the mask or fully transparent source', () => {
    const source = sourceWithHighlights(true);
    const mask = new Uint8Array(400).fill(255);
    mask.fill(0, 398);
    const masked = proposeAutoCorrection(source, undefined, new Set(), mask);
    expect(masked.metrics.peakUnclipped).toBeLessThan(srgbToLinear[254]);
    expect(masked.proposed.values.exposure).toBeGreaterThan(0);
    source[398 * 4 + 3] = source[399 * 4 + 3] = 0;
    expect(proposeAutoCorrection(source).proposed).toEqual(masked.proposed);
  });

  it('preserves the explicitly locked positive exposure', () => {
    const before = defaultCorrection();
    before.values.exposure = 0.7;
    const result = proposeAutoCorrection(sourceWithHighlights(true), before, new Set(['exposure']));
    expect(result.proposed.values.exposure).toBe(0.7);
    expect(result.reasons).not.toContain('highlight-headroom');
  });
});
