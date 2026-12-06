import { describe, expect, it } from 'vitest';
import { defaultCorrection } from './engine/color-correction-schema';
import {
  defaultAdvancedCorrection,
  upgradeCorrection,
  validateCorrectionRecipe,
} from './engine/color-correction-recipe';
import { renderColorCorrection } from './engine/color-correction-raster';
import { createColorCorrectionDraft } from './engine/color-correction-draft';

const source = Uint8ClampedArray.from([40, 80, 120, 255, 220, 200, 180, 128, 30, 20, 10, 0]);

describe('P25 advanced recipe compatibility', () => {
  it('migrates version one without changing a single output byte', () => {
    const legacy = defaultCorrection();
    legacy.values.exposure = 0.7;
    const upgraded = upgradeCorrection(legacy);
    expect(upgraded.version).toBe(2);
    expect(renderColorCorrection(source, upgraded)).toEqual(renderColorCorrection(source, legacy));
    expect(renderColorCorrection(source, defaultAdvancedCorrection())).toEqual(source);
  });

  it('round-trips advanced settings and never shares editable curve points', () => {
    const recipe = defaultAdvancedCorrection();
    recipe.advanced.curves.red.splice(1, 0, { x: 0.5, y: 0.7 });
    const stored = validateCorrectionRecipe(JSON.parse(JSON.stringify(recipe)));
    recipe.advanced.curves.red[1].y = 0.1;
    expect(stored.version === 2 && stored.advanced.curves.red[1].y).toBe(0.7);
    expect(defaultAdvancedCorrection().advanced.curves.red).toHaveLength(2);
  });

  it('refuses invalid levels, curve ordering, unknown fields and nonfinite advanced values', () => {
    const recipe = defaultAdvancedCorrection();
    const bad = defaultAdvancedCorrection();
    bad.advanced.levels.gamma = 0;
    expect(() => validateCorrectionRecipe(bad)).toThrow();
    bad.advanced.levels.gamma = 1;
    bad.advanced.curves.master.splice(1, 0, { x: 0, y: 0.2 });
    expect(() => validateCorrectionRecipe(bad)).toThrow();
    recipe.advanced.mixer.red.hue = Infinity;
    expect(() => validateCorrectionRecipe(recipe)).toThrow();
    expect(() => validateCorrectionRecipe({ ...defaultAdvancedCorrection(), hidden: true })).toThrow();
  });

  it('preserves advanced manual edits during Auto and applies through the same renderer', () => {
    const recipe = defaultAdvancedCorrection();
    recipe.advanced.levels.gamma = 1.4;
    recipe.advanced.mixer.blue.hue = 15;
    const draft = createColorCorrectionDraft(source, 'revision', recipe);
    const proposal = draft.auto('revision').proposed;
    expect(proposal.version === 2 && proposal.advanced).toEqual(recipe.advanced);
    expect(draft.preview('revision')).toEqual(renderColorCorrection(source, proposal));
    expect(draft.apply('revision').settings).toEqual(proposal);
  });

  it('retains original alpha and hidden RGB when using advanced adjustments', () => {
    const recipe = defaultAdvancedCorrection();
    recipe.advanced.levels.gamma = 2;
    const output = renderColorCorrection(source, recipe, new Uint8Array([255, 0, 255]));
    expect(output[0]).toBeGreaterThan(source[0]);
    expect(output[3]).toBe(source[3]);
    expect(output.slice(4)).toEqual(source.slice(4));
    recipe.strength = 0;
    expect(renderColorCorrection(source, recipe)).toEqual(source);
  });
});
