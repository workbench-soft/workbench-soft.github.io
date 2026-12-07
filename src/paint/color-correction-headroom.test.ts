import { describe, expect, it } from 'vitest';
import { proposeAutoCorrection } from './engine/color-correction-auto';
import { defaultCorrection } from './engine/color-correction-schema';
import { renderColorCorrection } from './engine/color-correction-raster';

function image(peak: number, saturated = false) {
  const data = new Uint8ClampedArray(400 * 4);
  for (let pixel = 0; pixel < 400; pixel++) {
    const value = pixel < 380 ? 35 + (pixel % 120) : peak - (pixel % 4);
    data.set(pixel >= 380 && saturated ? [value, 65, 40, 255] : [value, value, value, 255], pixel * 4);
  }
  return data;
}

describe('Paint P25 Auto exposure headroom', () => {
  it.each([false, true])('retains bright detail with saturated highlights=%s', (saturated) => {
    const source = image(saturated ? 250 : 254, saturated);
    const { proposed, reasons } = proposeAutoCorrection(source);
    expect(proposed.values.exposure).toBe(0);
    expect(reasons).toContain('highlight-headroom');
    const output = renderColorCorrection(source, proposed);
    expect(output[380 * 4]).toBeLessThan(255);
    expect(output[380 * 4]).toBeGreaterThan(output[381 * 4]);
    const unbounded = defaultCorrection();
    unbounded.values.exposure = 0.3;
    const clipped = renderColorCorrection(source, unbounded);
    expect(clipped[380 * 4]).toBe(255);
    expect(clipped[381 * 4]).toBe(255);
  });

  it('rounds positive gain down to a safe displayed EV step', () => {
    const { proposed, reasons, metrics } = proposeAutoCorrection(image(230));
    expect(proposed.values.exposure).toBe(0.2);
    expect(metrics.peak99 * 2 ** proposed.values.exposure).toBeLessThanOrEqual(0.97);
    expect(reasons).toContain('highlight-headroom');
  });

  it('does not constrain exposure using masked-out or transparent highlights', () => {
    const source = image(254);
    const mask = Uint8Array.from({ length: 400 }, (_, pixel) => (pixel < 380 ? 255 : 0));
    expect(proposeAutoCorrection(source, undefined, new Set(), mask).proposed.values.exposure).toBeGreaterThan(0);
    for (let pixel = 380; pixel < 400; pixel++) source[pixel * 4 + 3] = 0;
    expect(proposeAutoCorrection(source).proposed.values.exposure).toBeGreaterThan(0);
  });

  it('preserves locked exposure and still reduces exposure on bright images', () => {
    const previous = defaultCorrection();
    previous.values.exposure = 0.7;
    const locked = proposeAutoCorrection(image(254), previous, new Set(['exposure']));
    expect(locked.proposed.values.exposure).toBe(0.7);
    expect(locked.reasons).not.toContain('highlight-headroom');
    const bright = Uint8ClampedArray.from(image(254), (value) => (value === 255 ? 255 : Math.max(value, 170)));
    for (let pixel = 0; pixel < 380; pixel++) {
      const value = 170 + (pixel % 76);
      bright.set([value, value, value, 255], pixel * 4);
    }
    expect(proposeAutoCorrection(bright).proposed.values.exposure).toBeLessThan(0);
  });
});
