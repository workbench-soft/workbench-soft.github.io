import { documentV2Limits } from '../../../src/paint/collaboration/document-v2-types';
import type { RoomRecord } from './record';

export function provesStaleGeneration(
  record: Pick<RoomRecord, 'epoch' | 'revision' | 'generationReceipts'>,
  expectedEpoch: number,
  expectedRevision: number,
  key: string,
) {
  const epoch = record.epoch;
  if (epoch === undefined || !Number.isSafeInteger(epoch) || !Number.isSafeInteger(record.revision)) return false;
  const distance = epoch - expectedEpoch;
  const keys = record.generationReceipts ?? [];
  return (
    record.revision > expectedRevision &&
    distance >= 0 &&
    distance <= documentV2Limits.generationReceipts &&
    !keys.includes(key) &&
    (distance === 0 ||
      (keys.length === Math.min(epoch - 1, documentV2Limits.generationReceipts) &&
        new Set(keys).size === keys.length))
  );
}
