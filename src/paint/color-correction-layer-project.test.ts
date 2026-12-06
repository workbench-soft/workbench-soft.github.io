import { describe, expect, it } from 'vitest';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import {
  canMergeCorrectedLayers,
  createLayerCorrection,
  layerCorrectionChanged,
  validateLayerCorrection,
} from './engine/color-correction-layer';
import {
  prepareCorrectionProject,
  restoreCorrectionLayers,
  versionCorrectionProject,
} from './engine/color-correction-project';
import { correctionRegion } from './engine/color-correction-layer-render';

function adjusted() {
  const recipe = defaultAdvancedCorrection();
  recipe.values.exposure = 0.7;
  return createLayerCorrection(recipe, true)!;
}

describe('P25 non-destructive layer recipes', () => {
  it('clones a validated editable recipe and keeps settings when disabled', () => {
    const correction = adjusted();
    const disabled = createLayerCorrection(correction.recipe, false)!;
    expect(disabled.enabled).toBe(false);
    expect(disabled.recipe).toEqual(correction.recipe);
    expect(disabled.recipe).not.toBe(correction.recipe);
    expect(layerCorrectionChanged(correction, disabled)).toBe(true);
    expect(layerCorrectionChanged(correction, validateLayerCorrection(correction))).toBe(false);
    expect(createLayerCorrection(defaultAdvancedCorrection(), true)).toBeUndefined();
  });

  it('preserves original raster identity while restoring independently validated metadata', () => {
    const original = { id: 1, canvas: {} };
    const correction = adjusted();
    const file = { format: 'workbench-paint', version: 1, layers: [{ name: 'Photo', colorCorrection: correction }] };
    const stored = versionCorrectionProject(file, file.layers);
    expect(stored.version).toBe(2);
    expect(file.version).toBe(1);
    const prepared = prepareCorrectionProject(JSON.parse(JSON.stringify(stored)));
    expect(prepared.project).toMatchObject({ version: 1 });
    const restored = restoreCorrectionLayers([{ ...original, colorCorrection: undefined }], prepared.corrections);
    expect(restored[0].canvas).toBe(original.canvas);
    expect(restored[0].colorCorrection).toEqual(correction);
  });

  it('preserves old projects unchanged and rejects malformed versioned correction metadata', () => {
    const old = { format: 'workbench-paint', version: 1, layers: [{ name: 'Old' }] };
    expect(prepareCorrectionProject(old).project).toBe(old);
    expect(versionCorrectionProject(old, [{}])).toBe(old);
    expect(() => prepareCorrectionProject({ ...old, layers: [{ colorCorrection: adjusted() }] })).toThrow();
    expect(() =>
      prepareCorrectionProject({ ...old, version: 2, layers: [{ colorCorrection: { version: 2 } }] }),
    ).toThrow();
    expect(() => validateLayerCorrection({ ...adjusted(), enabled: 'true' })).toThrow();
  });

  it('refuses to flatten either member of an adjusted pair', () => {
    const lower = { id: 1, colorCorrection: undefined };
    const upper = { id: 2, colorCorrection: undefined };
    expect(canMergeCorrectedLayers([lower, upper], 2)).toBe(true);
    expect(canMergeCorrectedLayers([{ ...lower, colorCorrection: adjusted() }, upper], 2)).toBe(false);
    expect(canMergeCorrectedLayers([lower, { ...upper, colorCorrection: adjusted() }], 2)).toBe(false);
  });

  it('rounds and clips correction tiles to the dirty image region', () => {
    expect(correctionRegion({ width: 10, height: 10 }, { x: -1, y: 1.2, w: 5.1, h: 20 })).toEqual({
      x: 0,
      y: 1,
      w: 5,
      h: 9,
    });
  });
});
