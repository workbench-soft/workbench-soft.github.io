import { SharedRoomFailure } from './room-api';
import { validateStoredRoom } from './room-load-record';
import type { RoomStorage, StoredRoom } from './room-storage-types';

export async function storedGenerationRecord(storage: RoomStorage, input: StoredRoom, origin = input.origin) {
  let record: StoredRoom | undefined;
  try {
    record = await storage.get(input.id);
  } catch {
    throw new SharedRoomFailure('storage');
  }
  if (!record) throw new SharedRoomFailure('storage');
  validateStoredRoom(record, origin, false);
  if (record.room !== input.room || record.token !== input.token || record.documentVersion !== 2 || !record.initialized)
    throw new SharedRoomFailure('access');
  return record;
}
export async function saveGenerationRecord(storage: RoomStorage, record: StoredRoom) {
  const snapshot = { ...record, active: false, updatedAt: Date.now() };
  try {
    await storage.save(snapshot);
  } catch {
    throw new SharedRoomFailure('storage');
  }
  return snapshot;
}
export async function discardRoomGenerationDraft({
  storage,
  record: input,
}: {
  storage: RoomStorage;
  record: StoredRoom;
}) {
  const record = await storedGenerationRecord(storage, input);
  const { pendingGeneration: _draft, ...original } = record;
  return saveGenerationRecord(storage, original);
}
