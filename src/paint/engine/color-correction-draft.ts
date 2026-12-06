import { defaultCorrection } from './color-correction-schema.js';
import type { CorrectionKey } from './color-correction-schema.js';
import type { CorrectionRecipe } from './color-correction-advanced-types.js';
import { basicCorrection, validateCorrectionRecipe } from './color-correction-recipe.js';
import { renderColorCorrection } from './color-correction-raster.js';
import { proposeAutoCorrection } from './color-correction-auto.js';
import { colorCorrectionChanges } from './color-correction-changes.js';
import { detailedCorrectionChanges } from './color-correction-detailed-changes.js';

// Captures the immutable source for a preview session. Applying returns a recipe,
// not a baked raster; the document owner must persist it with a revision check.
export function createColorCorrectionDraft(
  source: Uint8ClampedArray,
  revision: string,
  initial: CorrectionRecipe = defaultCorrection(),
  mask?: Uint8Array | Uint8ClampedArray,
) {
  if (source.length % 4 || source.length / 4 > 8_000_000) throw new RangeError('Invalid source raster.');
  if (mask && mask.length !== source.length / 4) throw new RangeError('Invalid correction mask.');
  const original = source.slice();
  const coverage = mask?.slice();
  const baseline = validateCorrectionRecipe(initial);
  let draft = validateCorrectionRecipe(baseline);
  let state: 'open' | 'applied' | 'canceled' = 'open';

  function assertCurrent(actualRevision: string) {
    if (state !== 'open') throw new Error('Color correction session is already closed.');
    if (revision !== actualRevision)
      throw new Error('Image changed. Reopen color correction for the current revision.');
  }

  return {
    get state() {
      return state;
    },
    get settings() {
      return validateCorrectionRecipe(draft);
    },
    changes() {
      return colorCorrectionChanges(basicCorrection(baseline), basicCorrection(draft));
    },
    detailedChanges() {
      return detailedCorrectionChanges(baseline, draft);
    },
    edit(next: CorrectionRecipe, actualRevision: string) {
      assertCurrent(actualRevision);
      draft = validateCorrectionRecipe(next);
      return validateCorrectionRecipe(draft);
    },
    auto(actualRevision: string, locked?: ReadonlySet<CorrectionKey>) {
      assertCurrent(actualRevision);
      const before = draft;
      const result = proposeAutoCorrection(original, basicCorrection(before), locked, coverage);
      draft = validateCorrectionRecipe(
        draft.version === 2 ? { ...draft, values: result.proposed.values } : result.proposed,
      );
      return {
        ...result,
        proposed: validateCorrectionRecipe(draft),
        changes: colorCorrectionChanges(basicCorrection(before), basicCorrection(draft)),
        detailedChanges: detailedCorrectionChanges(before, draft),
      };
    },
    preview(actualRevision: string, output?: Uint8ClampedArray) {
      assertCurrent(actualRevision);
      return renderColorCorrection(original, draft, coverage, output);
    },
    apply(actualRevision: string) {
      assertCurrent(actualRevision);
      state = 'applied';
      return { sourceRevision: revision, settings: validateCorrectionRecipe(draft) };
    },
    cancel() {
      if (state !== 'open') return false;
      state = 'canceled';
      return true;
    },
  };
}
