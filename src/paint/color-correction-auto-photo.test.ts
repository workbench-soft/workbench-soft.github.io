import { describe, expect, it } from 'vitest';
import { ramp, relativeChroma, renderAuto } from './color-correction-reference-fixtures';
import { correctionKeys, defaultCorrection, type CorrectionKey } from './engine/color-correction-schema';
import { proposeAutoCorrection } from './engine/color-correction-auto';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import { calculateAutoWork } from './ui/color-correction-auto-job';
import { admitAutoReply } from './ui/color-correction-auto-reply';

function muted() {
  const pixels = new Uint8ClampedArray(2048);
  pixels.set(ramp(85, 165, [14, 0, -14]));
  pixels.set(ramp(85, 165, [-14, 0, 14]), 1024);
  return pixels;
}

function intense() {
  const pixels = ramp(60, 220);
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i + 1] = Math.round(pixels[i] * 0.55);
    pixels[i + 2] = Math.round(pixels[i] * 0.1);
  }
  return pixels;
}

describe('Adaptive photo correction', () => {
  it('adds color to muted tones and calms excessive color in the rendered result', () => {
    const flat = muted(),
      strong = intense();
    const a = renderAuto(flat),
      b = renderAuto(strong);
    expect(a.proposed.values.contrast).toBeGreaterThan(10);
    expect(a.proposed.values.saturation).toBeGreaterThan(5);
    expect(b.proposed.values.saturation).toBeLessThan(-5);
    expect(relativeChroma(a.pixels)).toBeGreaterThan(relativeChroma(flat) * 1.1);
    expect(relativeChroma(b.pixels)).toBeLessThan(relativeChroma(strong));
  });
  it('can drive every basic slider and accepts the same recipes across the worker boundary', () => {
    const controls = new Set<CorrectionKey>();
    for (const pixels of [
      muted(),
      intense(),
      ramp(0, 220),
      ramp(78, 158, [7, 0, -7]),
      ramp(78, 158, [0, 12, 0]),
      ramp(180, 255),
      ramp(75, 225, [15, 0, -15]),
    ]) {
      const work = {
        source: { pixels, width: pixels.length / 4, height: 1 },
        settings: defaultAdvancedCorrection(),
        locked: [],
      };
      const result = calculateAutoWork(work);
      expect(admitAutoReply(work, result)).toEqual(result);
      for (const key of correctionKeys) if (result.proposed.values[key]) controls.add(key);
    }
    expect(controls).toEqual(new Set(correctionKeys));
  });
  it('ignores excluded colors and honors a locked saturation value', () => {
    const pixels = new Uint8ClampedArray(3072);
    pixels.set(muted());
    pixels.set(intense(), 2048);
    const mask = new Uint8Array(768).fill(255, 0, 512);
    expect(renderAuto(pixels, mask).proposed).toEqual(renderAuto(muted()).proposed);
    const previous = defaultCorrection();
    previous.values.saturation = -9;
    expect(proposeAutoCorrection(pixels, previous, new Set(['saturation']), mask).proposed.values.saturation).toBe(-9);
  });
});
