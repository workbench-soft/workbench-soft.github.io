import { plainCorrectionObject } from './color-correction-schema.js';
import { validateCorrectionStack, maxCorrectionRecords, type CorrectionStack } from './color-correction-stack.js';

export function validateCompositionStack(value: unknown, size: { width: number; height: number }): CorrectionStack {
  // Whole-composition records are unmasked. Selection masks remain layer-owned.
  if (plainCorrectionObject(value) && Array.isArray(value.records) && value.records.length <= maxCorrectionRecords) {
    for (const record of value.records as unknown[]) {
      if (!plainCorrectionObject(record)) throw new TypeError('Invalid composition correction record.');
      if (Object.hasOwn(record, 'mask')) throw new TypeError('Composition corrections cannot contain selection masks.');
    }
  }
  return validateCorrectionStack(value, size);
}
