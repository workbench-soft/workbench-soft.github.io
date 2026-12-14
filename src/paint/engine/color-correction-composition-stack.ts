import { plainCorrectionObject } from './color-correction-schema.js';
import { validateCorrectionStack, maxCorrectionRecords, type CorrectionStack } from './color-correction-stack.js';

export function validateCompositionStack(value: unknown, size: { width: number; height: number }): CorrectionStack {
  // Reject masked records before validating any potentially large mask data.
  const records = plainCorrectionObject(value) && value.records;
  if (
    Array.isArray(records) &&
    records.length <= maxCorrectionRecords &&
    records.some((item: unknown) => Object.hasOwn(item ?? {}, 'mask'))
  )
    throw new TypeError('Composition corrections cannot contain selection masks.');
  return validateCorrectionStack(value, size);
}
