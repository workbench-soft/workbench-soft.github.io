import { createLayerCorrection } from './color-correction-layer.js';
import type { LayerColorCorrection } from './color-correction-layer.js';
import { createCorrectionRecord, legacyCorrectionId, maxCorrectionRecords } from './color-correction-stack.js';
import type { CorrectionRecord } from './color-correction-stack.js';
import type { AdvancedCorrectionSettings } from './color-correction-advanced-types.js';
import type { CorrectionMask } from './color-correction-mask.js';

export function correctionRecords(source?: LayerColorCorrection): readonly CorrectionRecord[] {
  if (!source) return [];
  if (source.version === 3) return source.records;
  return [
    {
      id: legacyCorrectionId,
      enabled: source.enabled,
      recipe: source.recipe,
      ...(source.version === 2 ? { mask: source.mask } : {}),
    },
  ];
}

export function hasEnabledCorrection(source?: LayerColorCorrection) {
  return !!source && (source.version === 3 ? source.records.some((record) => record.enabled) : source.enabled);
}

export function upsertCorrectionRecord(
  before: LayerColorCorrection | undefined,
  index: number,
  recipe: AdvancedCorrectionSettings,
  enabled: boolean,
  mask?: CorrectionMask,
): LayerColorCorrection | undefined {
  const records = correctionRecords(before);
  if (!Number.isSafeInteger(index) || index < 0 || index > records.length)
    throw new RangeError('Unknown correction record.');
  const next = createLayerCorrection(recipe, enabled, mask);
  if (before?.version !== 3 && index === 0 && records.length <= 1) {
    if (!before || !next || index < records.length) return next;
  }
  if (!next) return index === records.length ? before : removeCorrectionRecord(before, index);
  if (index === records.length && records.length >= maxCorrectionRecords)
    throw new RangeError('Correction stack is full.');
  const record = createCorrectionRecord(next.recipe, enabled, next.version === 2 ? next.mask : undefined);
  const updated = records.slice();
  if (index < updated.length) updated[index] = { ...record, id: updated[index]!.id };
  else updated.push(record);
  return { version: 3, records: updated };
}

export function removeCorrectionRecord(source: LayerColorCorrection | undefined, index: number) {
  const records = correctionRecords(source);
  if (!Number.isSafeInteger(index) || index < 0 || index >= records.length)
    throw new RangeError('Unknown correction record.');
  if (source?.version !== 3) return undefined;
  const next = records.filter((_, offset) => offset !== index);
  return next.length ? ({ version: 3, records: next } as const) : undefined;
}

export function reorderCorrectionRecord(source: LayerColorCorrection | undefined, index: number, direction: -1 | 1) {
  const records = correctionRecords(source);
  const target = index + direction;
  if (
    source?.version !== 3 ||
    !Number.isSafeInteger(index) ||
    ![-1, 1].includes(direction) ||
    target < 0 ||
    target >= records.length
  )
    throw new RangeError('Correction record cannot be reordered.');
  const updated = records.slice();
  [updated[index]!, updated[target]!] = [updated[target]!, updated[index]!];
  return { version: 3 as const, records: updated };
}
