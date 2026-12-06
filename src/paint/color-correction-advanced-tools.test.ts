import { describe, expect, it } from 'vitest';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import { evaluateCurve, evaluateLevels } from './engine/color-correction-curves';
import { hslToRgb, rgbToHsl } from './engine/color-correction-hsl-space';
import { renderColorCorrection } from './engine/color-correction-raster';

describe('P25 advanced rendering tools', () => {
  it('interpolates curves exactly at and between control points', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 0.5, y: 0.8 },
      { x: 1, y: 1 },
    ];
    expect(evaluateCurve(points, 0.5)).toBe(0.8);
    expect(evaluateCurve(points, 0.25)).toBeCloseTo(0.4);
    expect(evaluateCurve(points, 0.75)).toBeCloseTo(0.9);
    expect(evaluateCurve(points, -1)).toBe(0);
    expect(evaluateCurve(points, 2)).toBe(1);
  });

  it('maps levels endpoints, gamma and output limits', () => {
    const levels = { inputBlack: 0.2, inputWhite: 0.8, gamma: 2, outputBlack: 0.1, outputWhite: 0.9 };
    expect(evaluateLevels(levels, 0)).toBeCloseTo(0.1);
    expect(evaluateLevels(levels, 1)).toBeCloseTo(0.9);
    expect(evaluateLevels(levels, 0.35)).toBeCloseTo(0.5);
  });

  it('applies master and individual channels without altering untouched channels or alpha', () => {
    const recipe = defaultAdvancedCorrection();
    recipe.advanced.curves.red = [
      { x: 0, y: 0 },
      { x: 1, y: 0.4 },
    ];
    const source = Uint8ClampedArray.from([170, 170, 170, 200]);
    const result = renderColorCorrection(source, recipe);
    expect(result[0]).toBeLessThan(170);
    expect(result.slice(1)).toEqual(source.slice(1));
    recipe.advanced.curves.master = [
      { x: 0, y: 0 },
      { x: 1, y: 0.5 },
    ];
    expect(renderColorCorrection(source, recipe)[1]).toBeLessThan(170);
  });

  it('rotates red hue to green, preserves uncolored grays and wraps the hue', () => {
    const recipe = defaultAdvancedCorrection();
    recipe.advanced.mixer.red.hue = 120;
    const image = Uint8ClampedArray.from([255, 0, 0, 255, 90, 90, 90, 255]);
    const corrected = renderColorCorrection(image, recipe);
    expect(corrected).toEqual(Uint8ClampedArray.from([0, 255, 0, 255, 90, 90, 90, 255]));
    const hsl = Float64Array.from([360, 1, 0.5]);
    const rgb = new Float64Array(3);
    hslToRgb(hsl, rgb);
    rgbToHsl(rgb, hsl);
    expect(hsl[0]).toBeCloseTo(0);
    expect(hsl[1]).toBeCloseTo(1);
  });

  it('grades shadows independently and keeps neutral grading an identity', () => {
    const recipe = defaultAdvancedCorrection();
    const source = Uint8ClampedArray.from([45, 45, 45, 255, 245, 245, 245, 255]);
    recipe.advanced.grading.shadows = { hue: 240, saturation: 50, luminance: 0 };
    const graded = renderColorCorrection(source, recipe);
    expect(graded[2]).toBeGreaterThan(graded[0]);
    expect(graded.slice(4)).toEqual(source.slice(4));
    recipe.advanced.grading.shadows.saturation = 0;
    expect(renderColorCorrection(source, recipe)).toEqual(source);
  });
});
