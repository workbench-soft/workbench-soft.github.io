import { describe, expect, it } from 'vitest';
import { calculateColorScopes } from './engine/color-correction-scopes';
import { scopeBins, scopeColumns, vectorBins } from './engine/color-correction-scope-types';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import { renderColorCorrection } from './engine/color-correction-raster';

const sum = (values: Float64Array) => values.reduce((total, value) => total + value, 0);

describe('P25 real pixel scopes', () => {
  it('counts only covered pixels and represents exact histogram and clipping bins', () => {
    const pixels = Uint8ClampedArray.from([0, 0, 0, 255, 255, 255, 255, 255, 255, 0, 0, 128, 12, 34, 56, 0]);
    const scopes = calculateColorScopes({ pixels, width: 4, height: 1, mask: new Uint8Array([255, 0, 128, 255]) });
    const weightedRed = (128 / 255) ** 2;
    expect(scopes.coveredPixels).toBeCloseTo(1 + weightedRed);
    expect(scopes.histograms.red[0]).toBe(1);
    expect(scopes.histograms.red[255]).toBeCloseTo(weightedRed);
    expect(scopes.clipping.black).toBe(1);
    expect(scopes.clipping.white).toBe(0);
    expect(scopes.clipping.channelHigh).toBeCloseTo(weightedRed);
    for (const density of [
      ...Object.values(scopes.histograms),
      ...Object.values(scopes.parade),
      scopes.waveform,
      scopes.vectorscope,
    ])
      expect(sum(density)).toBeCloseTo(scopes.coveredPixels);
  });

  it('locates samples in horizontal columns and neutral chroma at the center', () => {
    const pixels = Uint8ClampedArray.from([0, 0, 0, 255, 255, 255, 255, 255]);
    const scopes = calculateColorScopes({ pixels, width: 2, height: 1 });
    expect(scopes.waveform[0]).toBe(1);
    expect(scopes.waveform[(scopeColumns / 2) * scopeBins + 255]).toBe(1);
    const center = Math.round((vectorBins - 1) / 2);
    expect(scopes.vectorscope[center * vectorBins + center]).toBe(2);
  });

  it('reflects before and corrected output rather than mutating or caching the source', () => {
    const pixels = Uint8ClampedArray.from([100, 100, 100, 255]);
    const recipe = defaultAdvancedCorrection();
    recipe.values.exposure = 1;
    const output = renderColorCorrection(pixels, recipe);
    const before = calculateColorScopes({ pixels, width: 1, height: 1 });
    const after = calculateColorScopes({ pixels: output, width: 1, height: 1 });
    expect(before.histograms.red[100]).toBe(1);
    expect(after.histograms.red[output[0]]).toBe(1);
    expect(output[0]).toBeGreaterThan(100);
    expect(pixels[0]).toBe(100);
  });

  it('returns empty scopes for transparent images and rejects mismatched masks or dimensions', () => {
    const pixels = new Uint8ClampedArray(4);
    expect(calculateColorScopes({ pixels, width: 1, height: 1 }).coveredPixels).toBe(0);
    expect(() => calculateColorScopes({ pixels, width: 2, height: 1 })).toThrow();
    expect(() => calculateColorScopes({ pixels, width: 1, height: 1, mask: new Uint8Array(2) })).toThrow();
  });
});
