import type { CorrectionRecipe } from './color-correction-advanced-types.js';
import { defaultAdvancedCorrection, upgradeCorrection, validateCorrectionRecipe } from './color-correction-recipe.js';
import { detailedCorrectionChanges } from './color-correction-detailed-changes.js';

export type LayerColorCorrection = { version: 1; enabled: boolean; recipe: CorrectionRecipe };
export type CorrectableLayer = { colorCorrection?: LayerColorCorrection };

export function validateLayerCorrection(value: unknown): LayerColorCorrection {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Invalid layer correction.');
  const prototype: unknown = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) throw new TypeError('Invalid layer correction.');
  const record = value as Record<string, unknown>;
  if (
    Object.keys(record).length !== 3 ||
    !Object.hasOwn(record, 'version') ||
    !Object.hasOwn(record, 'enabled') ||
    !Object.hasOwn(record, 'recipe') ||
    record.version !== 1 ||
    typeof record.enabled !== 'boolean'
  )
    throw new TypeError('Unsupported layer correction.');
  return { version: 1, enabled: record.enabled, recipe: validateCorrectionRecipe(record.recipe) };
}

export function createLayerCorrection(recipe: CorrectionRecipe, enabled: boolean): LayerColorCorrection | undefined {
  const validated = upgradeCorrection(recipe);
  if (!detailedCorrectionChanges(defaultAdvancedCorrection(), validated).length) return undefined;
  return validateLayerCorrection({ version: 1, enabled, recipe: validated });
}

export function layerCorrectionChanged(before: LayerColorCorrection | undefined, after: LayerColorCorrection | undefined) {
  if (!before || !after) return before !== after;
  return before.enabled !== after.enabled || detailedCorrectionChanges(before.recipe, after.recipe).length > 0;
}

export function hasLayerCorrection(layers: readonly CorrectableLayer[]) {
  return layers.some((layer) => layer.colorCorrection !== undefined);
}

export function canMergeCorrectedLayers(layers: readonly (CorrectableLayer & { id: number })[], activeId: number) {
  const index = layers.findIndex((layer) => layer.id === activeId);
  return index > 0 && !hasLayerCorrection([layers[index - 1], layers[index]]);
}
