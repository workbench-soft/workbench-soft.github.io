import { correctionFields } from '../engine/color-correction-schema';
import { validateCorrectionRecord, maxCorrectionRecords } from '../engine/color-correction-stack';
import type { CorrectionRecord } from '../engine/color-correction-stack';
import { validateDocumentV2Header } from './document-v2-schema';
import { validateSharedCorrectionMask } from './shared-correction-mask';
import type { SharedCorrectionMask } from './shared-correction-mask';

type Size = { width: number; height: number };
export type CorrectionTarget = 'layer' | 'composition';
export type SharedCorrectionRecord = Omit<CorrectionRecord, 'mask'> & { mask?: SharedCorrectionMask };
export type SharedCorrectionStack = { version: 3; records: SharedCorrectionRecord[] };

function validateRecord(value: unknown, size: Size, target: CorrectionTarget): SharedCorrectionRecord {
  const masked = correctionFields(value, ['id', 'enabled', 'recipe', 'mask']);
  if (!masked && !correctionFields(value, ['id', 'enabled', 'recipe']))
    throw new TypeError('Invalid shared correction record.');
  if (masked && target === 'composition') throw new TypeError('Composition corrections cannot have masks.');
  const { id, enabled, recipe, mask } = value as Record<string, unknown>;
  const record = validateCorrectionRecord({ id, enabled, recipe });
  return {
    id: record.id,
    enabled: record.enabled,
    recipe: record.recipe,
    ...(masked ? { mask: validateSharedCorrectionMask(mask, size) } : {}),
  };
}

// This is a bounded transport contract, not a change to the active room
// protocol. The same finite recipe validator is used by local projects.
export function validateSharedCorrectionStack(
  value: unknown,
  size: Size,
  target: CorrectionTarget,
): SharedCorrectionStack {
  validateDocumentV2Header({ version: 1, width: size.width, height: size.height });
  if (target !== 'layer' && target !== 'composition') throw new TypeError('Invalid correction target.');
  if (!correctionFields(value, ['version', 'records']) || value.version !== 3 || !Array.isArray(value.records))
    throw new TypeError('Invalid shared correction stack.');
  if (!value.records.length || value.records.length > maxCorrectionRecords)
    throw new RangeError('Invalid correction stack length.');
  const records = Array.from(value.records, (record: unknown) => validateRecord(record, size, target));
  if (new Set(records.map((record) => record.id)).size !== records.length)
    throw new TypeError('Duplicate correction record identity.');
  return { version: 3, records };
}
