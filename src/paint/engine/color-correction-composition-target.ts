import { defaultAdvancedCorrection, upgradeCorrection } from './color-correction-recipe.js';
import { validateCompositionStack } from './color-correction-composition-stack.js';
import { createCorrectionRecord, maxCorrectionRecords, type CorrectionStack } from './color-correction-stack.js';
import { upsertCorrectionRecord } from './color-correction-stack-ops.js';
import type { AdvancedCorrectionSettings } from './color-correction-advanced-types.js';

type Size = { width: number; height: number };
export type CompositionOpenOptions = { index?: number; mode?: 'edit' | 'append' | 'duplicate' };

export function planCompositionRecord(
  source: CorrectionStack | undefined,
  size: Size,
  options: CompositionOpenOptions = {},
) {
  const stack = source === undefined ? undefined : validateCompositionStack(source, size);
  const records = stack?.records ?? [];
  const mode = options.mode ?? 'edit';
  if (mode !== 'edit' && mode !== 'append' && mode !== 'duplicate')
    throw new RangeError('Unknown correction mode.');
  const index = mode === 'edit' ? (options.index ?? Math.max(0, records.length - 1)) : records.length;
  const originalIndex = options.index ?? records.length - 1;
  if (
    !Number.isSafeInteger(index) ||
    index < 0 ||
    index > records.length ||
    (mode === 'edit' && index === records.length && records.length > 0) ||
    (mode === 'duplicate' &&
      (!Number.isSafeInteger(originalIndex) || originalIndex < 0 || originalIndex >= records.length))
  )
    throw new RangeError('Unknown correction record.');
  if (index === records.length && records.length >= maxCorrectionRecords)
    throw new RangeError('Correction stack is full.');
  const current = mode === 'duplicate' ? records[originalIndex] : records[index];
  const preceding = records.slice(0, index);
  return {
    stack,
    preceding: preceding.length ? ({ version: 3, records: preceding } as const) : undefined,
    index,
    count: records.length,
    mode,
    forceDirty: mode === 'duplicate',
    initial: current ? upgradeCorrection(current.recipe) : defaultAdvancedCorrection(),
    enabled: current?.enabled ?? true,
  };
}

export function applyCompositionRecord(
  source: CorrectionStack | undefined,
  size: Size,
  index: number,
  recipe: AdvancedCorrectionSettings,
  enabled: boolean,
): CorrectionStack | undefined {
  const before = source === undefined ? undefined : validateCompositionStack(source, size);
  if (typeof enabled !== 'boolean') throw new TypeError('Invalid correction enabled state.');
  const next = upsertCorrectionRecord(before, index, recipe, enabled);
  if (!next) return undefined;
  // The document-level contract always uses stable ordered records, including the first edit.
  if (next.version === 2) throw new TypeError('Composition corrections cannot contain selection masks.');
  const stack = next.version === 3 ? next : { version: 3, records: [createCorrectionRecord(next.recipe, enabled)] };
  return validateCompositionStack(stack, size);
}
