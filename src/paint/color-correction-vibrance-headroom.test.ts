import { describe, expect, it } from 'vitest';
import { proposeAutoCorrection } from './engine/color-correction-auto';
import { renderColorCorrection } from './engine/color-correction-raster';
import { defaultCorrection } from './engine/color-correction-schema';
import { ramp, renderAuto } from './color-correction-reference-fixtures';

function colorfulWithHighlight() {
  const source = new Uint8ClampedArray(513 * 4);
  source.set(ramp(60, 185, [15, 0, -15]));
  source.set(ramp(60, 185, [-15, 0, 15]), 1024);
  source.set([254, 190, 190, 255], 2048);
  return source;
}

describe('Paint Auto vibrance highlight headroom', () => {
  it('preserves a rare bright channel that the vibrance proposal would clip', () => {
    const source = colorfulWithHighlight();
    const { pixels, proposed } = renderAuto(source);
    const manual = { ...proposed, values: { ...proposed.values, vibrance: 5 } };
    expect(renderColorCorrection(source, manual)[2048]).toBe(255);
    expect(proposed.values.vibrance).toBe(0);
    expect(pixels[2048]).toBe(254);
  });

  it('retains vibrance when the bright channel is excluded from the selection', () => {
    const source = colorfulWithHighlight();
    const mask = new Uint8Array(513).fill(255);
    mask[512] = 0;
    const { pixels, proposed } = renderAuto(source, mask);
    expect(proposed.values.vibrance).toBe(5);
    expect(pixels.slice(2048)).toEqual(source.slice(2048));
  });

  it('preserves explicit manual vibrance when the control is locked', () => {
    const source = colorfulWithHighlight();
    const previous = defaultCorrection();
    previous.values.vibrance = 5;
    const { proposed } = proposeAutoCorrection(source, previous, new Set(['vibrance']));
    expect(proposed.values.vibrance).toBe(5);
  });
});
