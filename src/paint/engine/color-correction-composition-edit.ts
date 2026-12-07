import { upsertCorrectionRecord } from './color-correction-stack-ops.js';
import { createCorrectionRecord, type CorrectionStack } from './color-correction-stack.js';
import type { AdvancedCorrectionSettings } from './color-correction-advanced-types.js';

// A document adjustment is always a version-3 stack, even with a single record.
export function upsertCompositionRecord(
  before: CorrectionStack | undefined,
  index: number,
  recipe: AdvancedCorrectionSettings,
  enabled: boolean,
): CorrectionStack | undefined {
  const next = upsertCorrectionRecord(before, index, recipe, enabled);
  if (!next || next.version === 3) return next;
  if (next.version !== 1) throw new Error('Composition corrections cannot contain selection masks.');
  return { version: 3, records: [createCorrectionRecord(next.recipe, next.enabled)] };
}
