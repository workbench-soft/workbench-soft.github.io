import { renderColorCorrection } from './color-correction-raster.js';
import { validateCorrectionRecipe } from './color-correction-recipe.js';
import { measureColorScopeRows } from './color-correction-scope-rows.js';
import type { CorrectionRecipe } from './color-correction-advanced-types.js';

type RowReader = Parameters<typeof measureColorScopeRows>[1];
export type ScopeDraft = { settings: CorrectionRecipe; enabled: boolean };
export type ScopeTargetGuard = Pick<RowReader, 'assertCurrent' | 'yieldControl'>;

export function checkedScopeTargetSize({ width, height }: { width: number; height: number }) {
  if (
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > 8192 ||
    height > 8192 ||
    width * height > 8_000_000
  )
    throw new RangeError('Invalid scope target dimensions.');
  return { width, height };
}

// Apply exactly the selected record's draft, not later adjustments or a prior preview.
export function measureDraftScopeRows(size: { width: number; height: number }, reader: RowReader, view: ScopeDraft) {
  reader.assertCurrent();
  const settings = validateCorrectionRecipe(view.settings);
  const enabled = view.enabled;
  if (typeof enabled !== 'boolean') throw new TypeError('Invalid scope draft enabled state.');
  return measureColorScopeRows(size, {
    ...reader,
    async readRows(firstRow, rowCount) {
      const strip = await reader.readRows(firstRow, rowCount);
      reader.assertCurrent();
      return enabled ? { ...strip, pixels: renderColorCorrection(strip.pixels, settings, strip.mask) } : strip;
    },
  });
}
