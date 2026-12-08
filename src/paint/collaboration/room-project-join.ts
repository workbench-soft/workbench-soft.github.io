import { SharedRoomFailure, type RoomApi } from './room-api';
import { parseRoomInvitation } from './room-invitation';
import { newStoredRoom } from './room-project-record';
import { loadSharedRoom } from './room-load';
import { sharedRoomIdentity } from './shared-room-input';
import type { PresenceIdentity } from './presence-types';
import type { RoomStorage, StoredRoom } from './room-storage-types';

export async function joinSharedRoom({
  api,
  storage,
  invitation,
  identity,
  onRecord,
}: {
  api: RoomApi;
  storage: RoomStorage;
  invitation: string;
  identity: PresenceIdentity;
  onRecord?: (record: StoredRoom) => Promise<void>;
}) {
  const parsed = parseRoomInvitation(invitation);
  if (parsed.documentVersion === 3) throw new SharedRoomFailure('invitation');
  if (!sharedRoomIdentity(identity)) throw new SharedRoomFailure('operation');
  let records: StoredRoom[];
  try {
    records = await storage.list();
  } catch {
    throw new SharedRoomFailure('storage');
  }
  let record = records.find(
    (record) => record.origin === api.origin && record.room === parsed.room && record.joinInvite === parsed.invite,
  );
  if (!record) {
    record = { ...newStoredRoom(api, 'Shared project', identity, parsed.room), joinInvite: parsed.invite };
    await onRecord?.(record);
    try {
      await storage.save(record);
    } catch {
      throw new SharedRoomFailure('storage');
    }
  } else await onRecord?.(record);
  return loadSharedRoom({ api, storage, record });
}
