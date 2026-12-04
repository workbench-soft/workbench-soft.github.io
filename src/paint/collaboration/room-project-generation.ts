import type { GenerationReason } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { validateLayerId } from './layer-metadata';
import { captureRoomSourceV2 } from './room-project-source-v2';
import type { DocumentV2Snapshot } from './document-v2-read';
import type { PreparedRoom } from './room-project-types';
import type { ShareSource } from './share-source-types';
import type { StoredRoom } from './room-storage-types';

export type RoomGenerationDraft = Omit<NonNullable<StoredRoom['pendingGeneration']>, 'rejected'>;
export async function captureRoomGeneration({
  source,
  previous,
  record,
  reason,
  stageAsset,
}: {
  source: ShareSource;
  previous: DocumentV2Snapshot;
  record: StoredRoom;
  reason: GenerationReason;
  stageAsset: NonNullable<PreparedRoom['stageAsset']>;
}): Promise<RoomGenerationDraft> {
  if (
    record.documentVersion !== 2 ||
    record.epoch !== previous.epoch ||
    !record.initialized ||
    record.rejected ||
    record.pending.length ||
    record.confirmed?.revision !== record.revision ||
    record.confirmed.epoch !== record.epoch
  )
    throw new SharedRoomFailure('changed');
  if (
    !record.member ||
    record.member.expiresAt <= Date.now() ||
    record.member.role === 'viewer' ||
    (reason === 'checkpoint' && record.member.role !== 'owner')
  )
    throw new SharedRoomFailure('access');
  if (!['checkpoint', 'resize', 'restore'].includes(reason)) throw new SharedRoomFailure('operation');
  const active = new Map(previous.layers.filter((layer) => !layer.deleted).map((layer) => [layer.id, layer]));
  if (
    reason === 'checkpoint' &&
    (source.width !== previous.header.width ||
      source.height !== previous.header.height ||
      source.layers.length !== active.size)
  )
    throw new SharedRoomFailure('changed');
  const author = record.member.id;
  const expectedEpoch = previous.epoch,
    expectedRevision = record.revision;
  const captured = await captureRoomSourceV2(source, record.id, author, {
    epoch: previous.epoch + 1,
    identify(layer, index) {
      const id = validateLayerId(layer.id!);
      const prior = active.get(id);
      if (reason === 'checkpoint' && (!prior || (layer.order !== undefined && layer.order !== prior.order)))
        throw new SharedRoomFailure('changed');
      return {
        id,
        order: reason === 'checkpoint' ? prior!.order : (layer.order ?? prior?.order ?? index),
        createdBy: prior?.createdBy ?? author,
      };
    },
  });
  for (const asset of captured.assets.values()) {
    const digest = await stageAsset({ kind: 'rgba', width: asset.width, height: asset.height, bytes: asset.bytes });
    if (digest !== asset.digest) throw new SharedRoomFailure('operation');
  }
  return { id: crypto.randomUUID(), expectedEpoch, expectedRevision, reason, document: captured.document };
}
