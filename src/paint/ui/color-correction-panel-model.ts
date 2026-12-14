import type { AdvancedCorrectionSettings, CorrectionRecipe } from '../engine/color-correction-advanced-types';
import type { CorrectionKey } from '../engine/color-correction-schema';
import { basicCorrection, upgradeCorrection } from '../engine/color-correction-recipe';
import { choosePhotoStyle } from '../engine/color-correction-photo-choice';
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
  mode?: number,
) {
  const result = proposeAutoCorrection(source.pixels, basicCorrection(current), locked, source.mask);
  const proposed = upgradeCorrection({ ...current, values: result.proposed.values });
  if (mode !== undefined) {
    const choice =
      mode === -1 ? undefined : choosePhotoStyle(source, proposed, result.metrics, mode, locked.has('saturation'));
    if (choice) {
      proposed.advanced.photo = choice.photo;
      proposed.values.saturation = choice.saturation;
      result.reasons = result.reasons.filter((reason) => reason !== 'saturation' && reason !== 'already-balanced');
      if (!locked.has('saturation') && choice.saturation) result.reasons.push('saturation');
      if (!result.reasons.length) result.reasons.push('photoStyle');
    } else delete proposed.advanced.photo;
  }
  const reasons = result.reasons;
  return { proposed, reasons, changes: detailedCorrectionChanges(current, proposed) };
}

export function renderPanelPreview(source: ColorScopeInput, settings: CorrectionRecipe, output?: Uint8ClampedArray) {
  return renderColorCorrection(source.pixels, settings, source.mask, output, source.width);
}
