import { describe, expect, it } from 'vitest';
import { sampleWhiteBalance } from './engine/color-correction-white-balance';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import { renderColorCorrection } from './engine/color-correction-raster';

const input = (r: number, g: number, b: number, alpha = 255) => ({
  pixels: Uint8ClampedArray.from([r, g, b, alpha]),
  width: 1,
  height: 1,
});

describe('P25 white balance neutral sample', () => {
  it('derives a cooler ordinary slider setting for a warm sample and improves neutrality', () => {
    const source = input(140, 130, 120);
    const recipe = defaultAdvancedCorrection();
    const result = sampleWhiteBalance(source, recipe, 0, 0);
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('Expected valid sample');
    expect(result.temperature).toBeLessThan(0);
    expect(recipe.values.temperature).toBe(0);
    recipe.values.temperature = result.temperature;
    recipe.values.tint = result.tint;
    const corrected = renderColorCorrection(source.pixels, recipe);
    expect(Math.max(...corrected.slice(0, 3)) - Math.min(...corrected.slice(0, 3))).toBeLessThan(20);
  });

  it('refuses a clipped, transparent, masked-out, saturated or out-of-bounds sample', () => {
    const recipe = defaultAdvancedCorrection();
    expect(sampleWhiteBalance(input(255, 255, 255), recipe, 0, 0)).toEqual({ ok: false, reason: 'clipped' });
    expect(sampleWhiteBalance(input(130, 130, 130, 0), recipe, 0, 0)).toEqual({ ok: false, reason: 'transparent' });
    expect(sampleWhiteBalance({ ...input(130, 130, 130), mask: new Uint8Array(1) }, recipe, 0, 0)).toEqual({
      ok: false,
      reason: 'transparent',
    });
    expect(sampleWhiteBalance(input(200, 40, 100), recipe, 0, 0)).toEqual({ ok: false, reason: 'non-neutral' });
    expect(sampleWhiteBalance(input(130, 130, 130), recipe, -1, 0)).toEqual({ ok: false, reason: 'outside' });
  });

  it('returns neutral settings on gray without changing any other manual control', () => {
    const recipe = defaultAdvancedCorrection();
    recipe.values.exposure = 0.3;
    expect(sampleWhiteBalance(input(128, 128, 128), recipe, 0, 0)).toEqual({
      ok: true,
      temperature: 0,
      tint: 0,
      sampleCount: 1,
    });
    expect(recipe.values.exposure).toBe(0.3);
  });
});
