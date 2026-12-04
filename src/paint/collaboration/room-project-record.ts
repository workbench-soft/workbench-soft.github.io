import { SharedRoomFailure, type RoomApi } from './room-api';
import { randomHex } from './room-bytes';
import { sharedProjectName, sharedRoomIdentity } from './shared-room-input';
import type { PresenceIdentity } from './presence-types';
import type { RoomPreparation } from './room-project-types';
import type { StoredRoom } from './room-storage-types';
import { RoomGenerationChanged } from './room-load-identity';
export { validateStoredRoom } from './room-load-record';

export function newStoredRoom(
  api: RoomApi,
  name: string,
  identity: PresenceIdentity,
  room = randomHex(16),
): StoredRoom {
  const user = sharedRoomIdentity(identity);
  const title = sharedProjectName(name);
  if (!user || !title) throw new SharedRoomFailure('operation');
  return {
    id: crypto.randomUUID(),
    origin: api.origin,
    room,
    token: randomHex(32),
    name: title,
    identity: user,
    member: null,
    initialized: false,
    revision: 0,
    document: new Uint8Array([0, 0]),
    pending: [],
    active: false,
    updatedAt: Date.now(),
  };
}

export async function savePreparedRecord(context: RoomPreparation, record: StoredRoom) {
  try {
    await context.storage.save(record);
  } catch {
    throw new SharedRoomFailure('storage');
  }
  context.record = record;
}

export async function preserveRoomFailure(context: RoomPreparation, cause: unknown): Promise<never> {
  const error = cause instanceof SharedRoomFailure ? cause : new SharedRoomFailure('operation');
  if (error.code !== 'network') {
    const rejected =
      error.code === 'access' || error.code === 'invitation'
        ? 'access'
        : error.code === 'storage'
          ? 'storage'
          : 'commit';
    // Retain the full last cached artwork and original FIFO. A failed reconstruction must never replace either.
    await savePreparedRecord(context, {
      ...context.record,
      rejected,
      ...(cause instanceof RoomGenerationChanged ? { latestEpoch: cause.latestEpoch } : {}),
      updatedAt: Date.now(),
    });
  }
  throw error;
}
