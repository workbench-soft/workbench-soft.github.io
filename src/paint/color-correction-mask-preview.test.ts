import { describe, expect, it } from 'vitest';
import { encodeCorrectionMask } from './engine/color-correction-mask';
import { correctionMaskPreview } from './engine/color-correction-mask-preview';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import { renderColorCorrection } from './engine/color-correction-raster';

describe('P25 selected-region preview fidelity', () => {
  it('keeps full-resolution feathered coverage aligned with the original pixels', () => {
    const mask = encodeCorrectionMask(
      { x: 1, y: 1, width: 2, height: 2 },
      Uint8Array.from([255, 128, 64, 0]),
      { width: 4, height: 4 },
    );
    const coverage = correctionMaskPreview(mask, { width: 4, height: 4 }, { width: 4, height: 4 });
    expect(coverage).toEqual(Uint8Array.from([
      0, 0, 0, 0,
      0, 255, 128, 0,
      0, 64, 0, 0,
      0, 0, 0, 0,
    ]));
    const source = Uint8ClampedArray.from(Array(16).fill([100, 100, 100, 255]).flat());
    const recipe = defaultAdvancedCorrection();
    recipe.values.exposure = 1;
    const result = renderColorCorrection(source, recipe, coverage);
    expect(result.slice(0, 4)).toEqual(source.slice(0, 4));
    expect(result[4 * 5]).toBeGreaterThan(result[4 * 6]);
    expect(result[4 * 10]).toBe(100);
    expect(source[4 * 5]).toBe(100);
  });

  it('smoothly downsamples selected coverage and refuses oversized preview buffers', () => {
    const mask = encodeCorrectionMask({ x: 1, y: 1, width: 2, height: 2 }, Uint8Array.from([255, 0, 0, 0]));
    const preview = correctionMaskPreview(mask, { width: 4, height: 4 }, { width: 2, height: 2 });
    expect(preview[0]).toBeGreaterThan(0);
    expect(preview[0]).toBeLessThan(255);
    expect(preview[3]).toBe(0);
    expect(() => correctionMaskPreview(mask, { width: 4, height: 4 }, { width: 2048, height: 2048 })).toThrow();
  });
});
