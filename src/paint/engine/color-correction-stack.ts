import { correctionFields } from './color-correction-schema.js';
import { upgradeCorrection } from './color-correction-recipe.js';
import { validateCorrectionMask } from './color-correction-mask.js';
import type { CorrectionMask } from './color-correction-mask.js';
import type { AdvancedCorrectionSettings } from './color-correction-advanced-types.js';

export type CorrectionRecord = {
  id: string;
  enabled: boolean;
  recipe: AdvancedCorrectionSettings;
  mask?: CorrectionMask;
};
export type CorrectionStack = { version: 3; records: CorrectionRecord[] };
export const maxCorrectionRecords = 8;
export const legacyCorrectionId = '00000000000000000000000000000000';

export function validateCorrectionRecord(value: unknown, size?: { width: number; height: number }): CorrectionRecord {
  const plain = correctionFields(value, ['id', 'enabled', 'recipe']);
  const masked = correctionFields(value, ['id', 'enabled', 'recipe', 'mask']);
  if (!plain && !masked) throw new TypeError('Invalid color correction record.');
  const record = value as Record<string, unknown>;
  const { id, enabled } = record;
  if (typeof id !== 'string' || !/^[a-f0-9]{32}$/.test(id) || typeof enabled !== 'boolean')
    throw new TypeError('Invalid color correction record.');
  const recipe = upgradeCorrection(record.recipe);
  return masked ? { id, enabled, recipe, mask: validateCorrectionMask(record.mask, size) } : { id, enabled, recipe };
}

export function validateCorrectionStack(value: unknown, size?: { width: number; height: number }): CorrectionStack {
  if (!correctionFields(value, ['version', 'records']) || value.version !== 3 || !Array.isArray(value.records))
    throw new TypeError('Unsupported color correction stack.');
  if (!value.records.length || value.records.length > maxCorrectionRecords)
    throw new RangeError('Invalid correction stack length.');
  const records = Array.from(value.records, (record: unknown) => validateCorrectionRecord(record, size));
  if (new Set(records.map((record) => record.id)).size !== records.length)
    throw new TypeError('Duplicate correction record identity.');
  return { version: 3, records };
}

export function createCorrectionRecord(
  recipe: AdvancedCorrectionSettings,
  enabled: boolean,
  mask?: CorrectionMask,
): CorrectionRecord {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  );
  return validateCorrectionRecord({ id, enabled, recipe, ...(mask ? { mask } : {}) });
}
