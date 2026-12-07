import { accumulateScopeRows, createScopeDensities } from './color-correction-scopes.js';
import { validateScopeInput, type ColorScopeInput } from './color-correction-scope-types.js';

export const scopeStripPixels = 65_536;
export type ScopeRowStrip = ColorScopeInput & { firstRow: number };
type Size = { width: number; height: number };

export function createColorScopeAccumulator({ width, height }: Size) {
  if (
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > scopeStripPixels ||
    width * height > 8_000_000
  )
    throw new RangeError('Invalid scope image dimensions.');
  const result = createScopeDensities();
  let nextRow = 0;
  return {
    append(strip: ScopeRowStrip) {
      validateScopeInput(strip);
      if (
        strip.firstRow !== nextRow ||
        strip.width !== width ||
        strip.width * strip.height > scopeStripPixels ||
        nextRow + strip.height > height
      )
        throw new RangeError('Invalid scope row strip.');
      accumulateScopeRows(result, strip);
      nextRow += strip.height;
    },
    finish() {
      if (nextRow !== height) throw new Error('Incomplete scope image.');
      return result;
    },
  };
}

type ScopeRowReader = {
  readRows: (firstRow: number, rowCount: number) => ScopeRowStrip | Promise<ScopeRowStrip>;
  assertCurrent: () => void;
  yieldControl?: () => Promise<void>;
};

// The caller owns the captured source/recipe and checks both cancellation and revision.
export async function measureColorScopeRows(size: Size, reader: ScopeRowReader) {
  reader.assertCurrent();
  const accumulator = createColorScopeAccumulator(size);
  const rows = Math.floor(scopeStripPixels / size.width);
  for (let first = 0; first < size.height; first += rows) {
    reader.assertCurrent();
    const count = Math.min(rows, size.height - first);
    const strip = await reader.readRows(first, count);
    reader.assertCurrent();
    if (strip.firstRow !== first || strip.height !== count) throw new RangeError('Unexpected scope row strip.');
    accumulator.append(strip);
    if (first + count < size.height) {
      if (reader.yieldControl) await reader.yieldControl();
      else await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  }
  reader.assertCurrent();
  return accumulator.finish();
}
