import { describe, expect, it } from 'vitest';
import { encodeCorrectionMask, validateCorrectionMask } from './engine/color-correction-mask';
import { correctionMaskTile } from './engine/color-correction-mask-tiles';
import { renderColorCorrection } from './engine/color-correction-raster';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import { createLayerCorrection, layerCorrectionChanged } from './engine/color-correction-layer';
import { prepareCorrectionProject, restoreCorrectionLayers } from './engine/color-correction-project';

const rectangle = { x: 1, y: 2, width: 3, height: 2 };
const sample = () => Uint8Array.from([0, 128, 255, 255, 64, 0]);

describe('P25 alpha-accurate non-destructive selection masks', () => {
  it('round-trips cropped masks and copies only their overlap with a dirty tile', () => {
    const mask = encodeCorrectionMask(rectangle, sample(), { width: 8, height: 6 });
    expect(validateCorrectionMask(JSON.parse(JSON.stringify(mask)), { width: 8, height: 6 })).toEqual(mask);
    expect(correctionMaskTile(mask, { x: 1, y: 2, w: 3, h: 2 })).toEqual(sample());
    expect(correctionMaskTile(mask, { x: 2, y: 2, w: 2, h: 2 })).toEqual(Uint8Array.from([128, 255, 64, 0]));
    expect(correctionMaskTile(mask, { x: 0, y: 1, w: 3, h: 3 })).toEqual(
      Uint8Array.from([0, 0, 0, 0, 0, 128, 0, 255, 64]),
    );
    expect(correctionMaskTile(mask, { x: 5, y: 5, w: 2, h: 2 })).toEqual(new Uint8Array(4));
  });

  it('rejects invalid, oversized, incorrectly padded and out-of-document masks', () => {
    const valid = encodeCorrectionMask(rectangle, sample());
    expect(() => validateCorrectionMask({ ...valid, data: '@@@@' })).toThrow();
    expect(() => validateCorrectionMask({ ...valid, data: 'AAAA' })).toThrow();
    expect(() => validateCorrectionMask({ ...valid, format: 'png' })).toThrow();
    expect(() => validateCorrectionMask({ ...valid, x: -1 })).toThrow();
    expect(() => validateCorrectionMask({ ...valid, width: 8192, height: 8192 })).toThrow();
    expect(() => validateCorrectionMask(valid, { width: 3, height: 3 })).toThrow();
    expect(() => correctionMaskTile(valid, { x: 0, y: 0, w: 999, h: 999 })).toThrow();
    expect(() => encodeCorrectionMask(rectangle, new Uint8Array(5))).toThrow();
  });

  it('retains mask coverage and source pixels through a portable project round-trip', () => {
    const mask = encodeCorrectionMask(rectangle, sample());
    const recipe = defaultAdvancedCorrection();
    recipe.values.exposure = 1;
    const corrected = createLayerCorrection(recipe, true, mask)!;
    expect(corrected.version).toBe(2);
    const file = {
      format: 'workbench-paint',
      version: 2,
      width: 8,
      height: 6,
      layers: [{ colorCorrection: corrected }],
    };
    const loaded = prepareCorrectionProject(JSON.parse(JSON.stringify(file)));
    const layers = restoreCorrectionLayers([{ canvas: {}, colorCorrection: undefined }], loaded.corrections);
    expect(layers[0].colorCorrection).toEqual(corrected);
    const alpha = correctionMaskTile(mask, { x: 1, y: 2, w: 3, h: 2 });
    const source = Uint8ClampedArray.from(Array(6).fill([90, 90, 90, 255]).flat());
    const result = renderColorCorrection(source, recipe, alpha);
    expect(result.slice(0, 4)).toEqual(source.slice(0, 4));
    expect(result[4]).toBeGreaterThan(source[4]);
    expect(result[4]).toBeLessThan(result[8]);
    expect(result.slice(20)).toEqual(source.slice(20));
    expect(layerCorrectionChanged(corrected, createLayerCorrection(recipe, true, mask))).toBe(false);
  });
});
