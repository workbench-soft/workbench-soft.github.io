import { SharedRoomFailure } from './room-api';
import { prepareRoomAssets } from './room-load-assets';
import { readRoomGeneration, sameRoomGeneration } from './room-generation-validation';
import { saveGenerationRecord, storedGenerationRecord } from './room-generation-storage';
import type { RoomGenerationDraft } from './room-project-generation';
import type { RoomStorage, StoredRoom } from './room-storage-types';

export async function persistRoomGeneration({
  storage,
  record: input,
  draft,
}: {
  storage: RoomStorage;
  record: StoredRoom;
  draft: RoomGenerationDraft;
}) {
  const record = await storedGenerationRecord(storage, input);
  const candidate = readRoomGeneration(draft);
  try {
    if (record.pendingGeneration) {
      if (sameRoomGeneration(record.pendingGeneration, candidate.draft)) return record;
      throw new SharedRoomFailure('generation');
    }
    const assets = await prepareRoomAssets({ storage, record }, candidate.snapshot);
    assets.dispose();
    const denied =
      !record.member ||
      record.member.expiresAt <= Date.now() ||
      record.member.role === 'viewer' ||
      ((draft.reason === 'checkpoint' || draft.retainPrevious === false) && record.member.role !== 'owner');
    const changed =
      record.rejected ||
      record.pending.length ||
      record.epoch !== draft.expectedEpoch ||
      record.revision !== draft.expectedRevision ||
      record.confirmed?.epoch !== record.epoch ||
      record.confirmed?.revision !== record.revision;
    return saveGenerationRecord(storage, {
      ...record,
      pendingGeneration: {
        ...candidate.draft,
        ...(denied ? { rejected: 'access' as const } : changed ? { rejected: 'commit' as const } : {}),
      },
    });
  } finally {
    candidate.doc.destroy();
  }
}
