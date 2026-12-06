import { correctionFields } from './color-correction-schema.js';
import type { AdvancedCorrectionSettings, CorrectionRecipe } from './color-correction-advanced-types.js';
import { defaultAdvancedCorrection, upgradeCorrection } from './color-correction-recipe.js';

export type LayerColorCorrection = { version: 1; enabled: boolean; recipe: AdvancedCorrectionSettings };
export type CorrectableLayer = { colorCorrection?: LayerColorCorrection };

export function validateLayerCorrection(value: unknown): LayerColorCorrection {
  if (
    !correctionFields(value, ['version', 'enabled', 'recipe']) ||
    value.version !== 1 ||
    typeof value.enabled !== 'boolean'
  )
    throw new TypeError('Unsupported layer correction.');
  const record = value as Record<string, unknown> & { enabled: boolean };
  return { version: 1, enabled: record.enabled, recipe: upgradeCorrection(record.recipe) };
}

// Validation normalizes the field and channel order; no UI delta construction is needed here.
function sameRecipe(before: AdvancedCorrectionSettings, after: AdvancedCorrectionSettings) {
  return JSON.stringify(before) === JSON.stringify(after);
}

export function createLayerCorrection(recipe: CorrectionRecipe, enabled: boolean): LayerColorCorrection | undefined {
  const validated = upgradeCorrection(recipe);
  if (sameRecipe(defaultAdvancedCorrection(), validated)) return undefined;
  if (typeof enabled !== 'boolean') throw new TypeError('Unsupported layer correction.');
  return { version: 1, enabled, recipe: validated };
}

export function layerCorrectionChanged(
  before: LayerColorCorrection | undefined,
  after: LayerColorCorrection | undefined,
) {
  if (!before || !after) return before !== after;
  return before.enabled !== after.enabled || !sameRecipe(before.recipe, after.recipe);
}

export function hasLayerCorrection(layers: readonly CorrectableLayer[]) {
  return layers.some((layer) => layer.colorCorrection !== undefined);
}

export function canMergeCorrectedLayers(layers: readonly (CorrectableLayer & { id: number })[], activeId: number) {
  const index = layers.findIndex((layer) => layer.id === activeId);
  return index > 0 && !hasLayerCorrection([layers[index - 1], layers[index]]);
}
