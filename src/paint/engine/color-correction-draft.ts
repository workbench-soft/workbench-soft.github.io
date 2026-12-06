import { defaultCorrection, validateCorrection } from './color-correction-schema.js';
import type { CorrectionKey, CorrectionSettings } from './color-correction-schema.js';
import { renderColorCorrection } from './color-correction-raster.js';
import { proposeAutoCorrection } from './color-correction-auto.js';
import { colorCorrectionChanges } from './color-correction-changes.js';

// Captures the immutable source for a preview session. Applying returns a recipe,
// not a baked raster; the document owner must persist it with a revision check.
export function createColorCorrectionDraft(
  source: Uint8ClampedArray,
  revision: string,
  initial: CorrectionSettings = defaultCorrection(),
  mask?: Uint8Array | Uint8ClampedArray,
) {
  if (source.length % 4 || source.length / 4 > 8_000_000) throw new RangeError('Invalid source raster.');
  if (mask && mask.length !== source.length / 4) throw new RangeError('Invalid correction mask.');
  const original = source.slice();
  const coverage = mask?.slice();
  const baseline = validateCorrection(initial);
  let draft = validateCorrection(baseline);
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
      return validateCorrection(draft);
    },
    changes() {
      return colorCorrectionChanges(baseline, draft);
    },
    edit(next: CorrectionSettings, actualRevision: string) {
      assertCurrent(actualRevision);
      draft = validateCorrection(next);
      return validateCorrection(draft);
    },
    auto(actualRevision: string, locked?: ReadonlySet<CorrectionKey>) {
      assertCurrent(actualRevision);
      const result = proposeAutoCorrection(original, draft, locked, coverage);
      draft = validateCorrection(result.proposed);
      return { ...result, changes: colorCorrectionChanges(baseline, draft) };
    },
    preview(actualRevision: string, output?: Uint8ClampedArray) {
      assertCurrent(actualRevision);
      return renderColorCorrection(original, draft, coverage, output);
    },
    apply(actualRevision: string) {
      assertCurrent(actualRevision);
      state = 'applied';
      return { sourceRevision: revision, settings: validateCorrection(draft) };
    },
    cancel() {
      if (state !== 'open') return false;
      state = 'canceled';
      return true;
    },
  };
}
