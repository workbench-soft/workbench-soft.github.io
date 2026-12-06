import { SharedRoomFailure } from './room-api';
import { readRoomGeneration } from './room-generation-validation';
import { storedGenerationRecord } from './room-generation-storage';
import { prepareRoomAssets } from './room-load-assets';
import { preparedRoom } from './room-load-prepare';
import type { RoomStorage, StoredRoom } from './room-storage-types';
import type { RoomGenerationDraft } from './room-project-generation';

// A failed record write must still leave a completed candidate available for export.
// This copy is deliberately never saved back over the original cache record.
export async function recoverUnsavedRoomGeneration({
  storage,
  record,
  draft,
}: {
  storage: RoomStorage;
  record: StoredRoom;
  draft: RoomGenerationDraft;
}) {
  const candidate = readRoomGeneration(draft);
  try {
    const assets = await prepareRoomAssets({ storage, record }, candidate.snapshot);
    return {
      ...preparedRoom({ ...record, pendingGeneration: draft }, candidate.doc, null, assets),
      recovery: 'generation' as const,
      volatile: true,
    };
  } catch (error) {
    candidate.doc.destroy();
    throw error;
  }
}

export async function recoverRoomGenerationDraft({
  storage,
  record: input,
}: {
  storage: RoomStorage;
  record: StoredRoom;
}) {
  const record = await storedGenerationRecord(storage, input);
  if (!record.pendingGeneration) throw new SharedRoomFailure('operation');
  const candidate = readRoomGeneration(record.pendingGeneration);
  try {
    const assets = await prepareRoomAssets({ storage, record }, candidate.snapshot);
    return { ...preparedRoom(record, candidate.doc, null, assets), recovery: 'generation' as const };
  } catch (error) {
    candidate.doc.destroy();
    throw error;
  }
}
