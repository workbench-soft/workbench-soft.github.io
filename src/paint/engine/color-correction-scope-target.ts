import { detailRadius } from './color-correction-photo-filter.js';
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
export function measureDraftScopeRows(
  size: { width: number; height: number },
  reader: RowReader,
  view: ScopeDraft,
  padding = 0,
) {
  reader.assertCurrent();
  const settings = validateCorrectionRecipe(view.settings);
  const enabled = view.enabled;
  if (typeof enabled !== 'boolean') throw new TypeError('Invalid scope draft enabled state.');
  return measureColorScopeRows(size, {
    ...reader,
    async readRows(firstRow, rowCount) {
      const pad = padding + (enabled && settings.version === 2 && settings.advanced.photo?.amount ? detailRadius : 0);
      const start = Math.max(0, firstRow - pad);
      const strip = await reader.readRows(start, Math.min(size.height, firstRow + rowCount + pad) - start);
      reader.assertCurrent();
      const pixels = enabled
        ? renderColorCorrection(strip.pixels, settings, strip.mask, undefined, size.width)
        : strip.pixels;
      if (!pad) return { ...strip, pixels };
      const offset = (firstRow - start) * size.width,
        end = offset + rowCount * size.width;
      return {
        firstRow,
        width: size.width,
        height: rowCount,
        pixels: pixels.subarray(offset * 4, end * 4),
        ...(strip.mask ? { mask: strip.mask.subarray(offset, end) } : {}),
      };
    },
  });
}
