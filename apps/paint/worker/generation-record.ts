import type { RoomRecord } from './record';
import type { GenerationReason } from '../src/protocol';
import type { V2Schema } from './schema-v2';
import { documentV2Limits } from '../../../src/paint/collaboration/document-v2-types';
import { retentionPins } from './generation-storage';
import { fail } from './errors';
export function generationRecord(
  record: RoomRecord,
  before: V2Schema,
  schema: V2Schema,
  archive: Uint8Array | null,
  key: string,
  reason: GenerationReason,
) {
  const next = { ...structuredClone(record), epoch: record.epoch! + 1 };
  next.revision++;
  next.updatedAt = Date.now();
  next.receipts = 0;
  next.operationCount = 0;
  next.epochAssets = [...schema.assets];
  next.retained = archive
    ? {
        epoch: record.epoch!,
        revision: record.revision,
        assets: [...before.assets],
        expiresAt: Date.now() + documentV2Limits.retentionMs,
        bytes: archive.length,
        chunks: Math.ceil(archive.length / (64 * 1024)),
        reason,
        width: before.header.width,
        height: before.header.height,
        layers: before.layers.filter((layer) => !layer.deleted).length,
      }
    : undefined;
  next.generationReceipts = [...(record.generationReceipts ?? []), key].slice(-documentV2Limits.generationReceipts);
  retentionPins(next);
  if (
    Object.values(next.assets)
      .filter((asset) => asset.pinned)
      .reduce((sum, asset) => sum + asset.bytes, 0) >
    documentV2Limits.roomAssetBytes - documentV2Limits.stagedAssetBytes
  )
    fail(413, 'retained-generation-quota');
  return next;
}
