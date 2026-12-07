import type { RoomRecord } from './record';
import type { V2Schema } from './schema-v2';
import { documentV2Limits } from '../../../src/paint/collaboration/document-v2-types';
import { fail } from './errors';
export function commitV2Record(record: RoomRecord, schema: Pick<V2Schema, 'assets'>, addedOperations: number) {
  const next = structuredClone(record);
  next.initialized = true;
  next.revision++;
  next.receipts++;
  next.updatedAt = Date.now();
  next.operationCount = (record.operationCount ?? 0) + addedOperations;
  next.epochAssets = [...new Set([...(record.epochAssets ?? []), ...schema.assets])];
  for (const digest of schema.assets) next.assets[digest].pinned = true;
  if (
    Object.values(next.assets)
      .filter((asset) => asset.pinned)
      .reduce((sum, asset) => sum + asset.bytes, 0) >
    documentV2Limits.roomAssetBytes - documentV2Limits.stagedAssetBytes
  )
    fail(413, 'history-quota-checkpoint-required');
  return next;
}
