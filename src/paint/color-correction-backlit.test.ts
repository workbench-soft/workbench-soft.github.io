import { describe, expect, it } from 'vitest';
import { proposeAutoCorrection } from './engine/color-correction-auto';
import { renderColorCorrection } from './engine/color-correction-raster';
import { defaultCorrection } from './engine/color-correction-schema';

function backlitScene() {
  const pixels = new Uint8ClampedArray(400 * 4);
  for (let i = 0; i < 400; i++) {
    const shade = i < 320 ? 35 + (i % 48) : i === 399 ? 254 : 225 + (i % 24);
    pixels.set([shade, shade, shade, 255], i * 4);
  }
  return pixels;
}

describe('Paint P25 Auto backlit shadow recovery', () => {
  it('brightens a dark foreground without altering bright detail or the original', () => {
    const source = backlitScene();
    const original = source.slice();
    const { proposed, metrics, reasons } = proposeAutoCorrection(source);
    expect(metrics.median).toBeLessThan(0.1);
    expect(proposed.values.exposure).toBe(0);
    expect(proposed.values.highlights).toBe(0);
    expect(proposed.values.shadows).toBeGreaterThan(0);
    expect(reasons).toContain('highlight-headroom');
    expect(reasons).toContain('shadow-detail');
    const output = renderColorCorrection(source, proposed);
    let lift = 0;
    for (let i = 0; i < 320 * 4; i += 4) {
      expect(output[i]).toBeGreaterThan(source[i]);
      expect(output[i]).toBe(output[i + 1]);
      expect(output[i]).toBe(output[i + 2]);
      expect(output[i + 3]).toBe(source[i + 3]);
      lift += output[i] - source[i];
    }
    expect(lift / 320).toBeGreaterThan(5);
    expect(output.slice(320 * 4)).toEqual(source.slice(320 * 4));
    expect(source).toEqual(original);
    expect(proposeAutoCorrection(source, proposed).proposed).toEqual(proposed);
  });

  it('does not override locked shadows or reinterpret a deliberate low-key scene', () => {
    const source = backlitScene();
    const previous = defaultCorrection();
    previous.values.shadows = -5;
    const locked = proposeAutoCorrection(source, previous, new Set(['shadows']));
    expect(locked.proposed.values.shadows).toBe(-5);
    expect(locked.reasons).not.toContain('shadow-detail');
    const mask = new Uint8Array(400);
    mask.fill(255, 0, 320);
    const lowKey = proposeAutoCorrection(source, undefined, new Set(), mask);
    expect(lowKey.proposed.values).toEqual(defaultCorrection().values);
    expect(lowKey.reasons).toContain('insufficient-data');
    const dark = new Uint8ClampedArray(400 * 4);
    for (let i = 0; i < 400; i++) {
      const shade = i % 91;
      dark.set([shade, shade, shade, 255], i * 4);
    }
    const deliberate = proposeAutoCorrection(dark);
    expect(deliberate.reasons).toContain('preserve-low-key');
    expect(deliberate.proposed.values).toEqual(defaultCorrection().values);
  });
});
