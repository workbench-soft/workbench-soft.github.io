import { describe, expect, it } from 'vitest';
import { proposeAutoCorrection } from './engine/color-correction-auto';
import { defaultCorrection } from './engine/color-correction-schema';

type Cast = readonly [red: number, green: number, blue: number];

const warm: Cast = [7, 0, -7];
const cool: Cast = [-7, 0, 7];
const neutral: Cast = [0, 0, 0];
const green: Cast = [0, 12, 0];
const magenta: Cast = [0, -12, 0];

function scene(casts: readonly Cast[]) {
  const pixels = new Uint8ClampedArray(casts.length * 256 * 4);
  for (const [index, cast] of casts.entries()) {
    for (let i = 0; i < 256; i++) {
      const shade = 78 + Math.round((80 * i) / 255);
      pixels.set([shade + cast[0], shade + cast[1], shade + cast[2], 255], (index * 256 + i) * 4);
    }
  }
  return pixels;
}

describe('Paint P25 conservative global Auto white balance', () => {
  it('corrects coherent warm, cool, green and magenta casts in opposite directions', () => {
    expect(proposeAutoCorrection(scene([warm])).proposed.values.temperature).toBeLessThan(0);
    expect(proposeAutoCorrection(scene([cool])).proposed.values.temperature).toBeGreaterThan(0);
    expect(proposeAutoCorrection(scene([green])).proposed.values.tint).toBeLessThan(0);
    expect(proposeAutoCorrection(scene([magenta])).proposed.values.tint).toBeGreaterThan(0);
  });

  it('preserves mixed lighting even when one cast is more frequent', () => {
    for (const casts of [
      [warm, warm, cool],
      [green, green, magenta],
    ]) {
      const result = proposeAutoCorrection(scene(casts));
      expect(result.proposed.values.temperature).toBe(0);
      expect(result.proposed.values.tint).toBe(0);
      expect(result.reasons).not.toContain('white-balance');
    }
  });

  it('does not tint a mostly neutral image to compensate for a local cast', () => {
    const result = proposeAutoCorrection(scene([neutral, neutral, neutral, warm]));
    expect(result.proposed.values.temperature).toBe(0);
    expect(result.reasons).not.toContain('white-balance');
  });

  it('weights agreement by the selected feathered coverage instead of raw pixel count', () => {
    const source = scene([warm, cool, cool]);
    const mask = new Uint8Array(source.length / 4).fill(16);
    mask.fill(255, 0, 256);
    const result = proposeAutoCorrection(source, defaultCorrection(), new Set(), mask);
    expect(result.proposed.values.temperature).toBeLessThan(0);
    expect(result.reasons).toContain('white-balance');
  });

  it('preserves a locked temperature without advertising an unapplied correction', () => {
    const before = defaultCorrection();
    before.values.temperature = 30;
    const result = proposeAutoCorrection(scene([warm]), before, new Set(['temperature', 'tint']));
    expect(result.proposed.values.temperature).toBe(30);
    expect(result.proposed.values.tint).toBe(0);
    expect(result.reasons).not.toContain('white-balance');
  });
});
