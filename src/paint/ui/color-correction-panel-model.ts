import type { AdvancedCorrectionSettings, CorrectionRecipe } from '../engine/color-correction-advanced-types';
import type { CorrectionKey } from '../engine/color-correction-schema';
import { basicCorrection, upgradeCorrection } from '../engine/color-correction-recipe';
import { proposeAutoCorrection } from '../engine/color-correction-auto';
import { detailedCorrectionChanges } from '../engine/color-correction-detailed-changes';
import { validateScopeInput } from '../engine/color-correction-scope-types';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import { renderColorCorrection } from '../engine/color-correction-raster';

export const previewPixelBudget = 512 * 512;

export function snapshotCorrectionPreview(input: ColorScopeInput): ColorScopeInput {
  validateScopeInput(input);
  if (input.width * input.height > previewPixelBudget) throw new RangeError('Correction preview exceeds its budget.');
  return { ...input, pixels: input.pixels.slice(), ...(input.mask ? { mask: input.mask.slice() } : {}) };
}

export function autoPanelCorrection(
  source: ColorScopeInput,
  current: AdvancedCorrectionSettings,
  locked: ReadonlySet<CorrectionKey>,
) {
  const result = proposeAutoCorrection(source.pixels, basicCorrection(current), locked, source.mask);
  const proposed = upgradeCorrection({ ...current, values: result.proposed.values });
  return { proposed, reasons: result.reasons, changes: detailedCorrectionChanges(current, proposed) };
}

export function renderPanelPreview(source: ColorScopeInput, settings: CorrectionRecipe, output?: Uint8ClampedArray) {
  return renderColorCorrection(source.pixels, settings, source.mask, output);
}
