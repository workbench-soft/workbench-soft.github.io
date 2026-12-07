import { correctionFields } from './color-correction-schema.js';
import type { AdvancedCorrectionSettings, CorrectionRecipe } from './color-correction-advanced-types.js';
import { defaultAdvancedCorrection, upgradeCorrection } from './color-correction-recipe.js';
import { validateCorrectionMask } from './color-correction-mask.js';
import { validateCorrectionStack } from './color-correction-stack.js';
import type { CorrectionStack } from './color-correction-stack.js';
import type { CorrectionMask } from './color-correction-mask.js';

type BasicLayerCorrection = { version: 1; enabled: boolean; recipe: AdvancedCorrectionSettings };
type MaskedLayerCorrection = { version: 2; enabled: boolean; recipe: AdvancedCorrectionSettings; mask: CorrectionMask };
export type SingleLayerCorrection = BasicLayerCorrection | MaskedLayerCorrection;
export type LayerColorCorrection = SingleLayerCorrection | CorrectionStack;
export type CorrectableLayer = { colorCorrection?: LayerColorCorrection };

export function hasEnabledCorrection(source?: LayerColorCorrection) {
  return !!source && (source.version === 3 ? source.records.some((record) => record.enabled) : source.enabled);
}

export function validateLayerCorrection(
  value: unknown,
  size?: { width: number; height: number },
): LayerColorCorrection {
  if (correctionFields(value, ['version', 'records'])) return validateCorrectionStack(value, size);
  const basic = correctionFields(value, ['version', 'enabled', 'recipe']) && value.version === 1;
  const masked = correctionFields(value, ['version', 'enabled', 'recipe', 'mask']) && value.version === 2;
  if ((!basic && !masked) || typeof value.enabled !== 'boolean') throw new TypeError('Unsupported layer correction.');
  const recipe = upgradeCorrection(value.recipe);
  if (masked) return { version: 2, enabled: value.enabled, recipe, mask: validateCorrectionMask(value.mask, size) };
  return { version: 1, enabled: value.enabled, recipe };
}

function sameRecipe(before: AdvancedCorrectionSettings, after: AdvancedCorrectionSettings) {
  return JSON.stringify(before) === JSON.stringify(after);
}

export function createLayerCorrection(
  recipe: CorrectionRecipe,
  enabled: boolean,
  mask?: CorrectionMask,
): SingleLayerCorrection | undefined {
  const validated = upgradeCorrection(recipe);
  if (sameRecipe(defaultAdvancedCorrection(), validated)) return undefined;
  if (typeof enabled !== 'boolean') throw new TypeError('Unsupported layer correction.');
  return mask
    ? { version: 2, enabled, recipe: validated, mask: validateCorrectionMask(mask) }
    : { version: 1, enabled, recipe: validated };
}

export function layerCorrectionChanged(
  before: LayerColorCorrection | undefined,
  after: LayerColorCorrection | undefined,
) {
  if (!before || !after) return before !== after;
  if (before.version !== after.version) return true;
  if (before.version === 3 && after.version === 3)
    return JSON.stringify(before.records) !== JSON.stringify(after.records);
  if (before.version === 3 || after.version === 3) return true;
  if (before.enabled !== after.enabled || !sameRecipe(before.recipe, after.recipe)) return true;
  if (before.version === 1 || after.version === 1) return false;
  return (
    before.mask.data !== after.mask.data ||
    ['x', 'y', 'width', 'height'].some(
      (key) => before.mask[key as 'x' | 'y' | 'width' | 'height'] !== after.mask[key as 'x' | 'y' | 'width' | 'height'],
    )
  );
}

export function hasLayerCorrection(layers: readonly CorrectableLayer[]) {
  return layers.some((layer) => layer.colorCorrection !== undefined);
}

export function canMergeCorrectedLayers(layers: readonly (CorrectableLayer & { id: number })[], activeId: number) {
  const index = layers.findIndex((layer) => layer.id === activeId);
  return index > 0 && !hasLayerCorrection([layers[index - 1], layers[index]]);
}
