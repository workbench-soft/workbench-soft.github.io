import { SharedRoomFailure, type RoomApi } from './room-api';
import { captureRoomSource } from './room-project-source';
import { newStoredRoom } from './room-project-record';
import { loadSharedRoom } from './room-load';
import type { PresenceIdentity } from './presence-types';
import type { RoomStorage, StoredRoom } from './room-storage-types';
import type { ShareSource } from './share-source-types';

export async function createSharedRoom({
  api,
  storage,
  source,
  name,
  identity,
  consent,
  onRecord,
  documentVersion = 1,
}: {
  api: RoomApi;
  storage: RoomStorage;
  source: ShareSource;
  name: string;
  identity: PresenceIdentity;
  consent: true;
  onRecord?: (record: StoredRoom) => Promise<void>;
  documentVersion?: 1 | 2;
}) {
  if (consent !== true || ![1, 2].includes(documentVersion)) throw new SharedRoomFailure('operation');
  const record = newStoredRoom(api, name, identity);
  record.documentVersion = documentVersion;
  if (documentVersion === 2) record.epoch = 1;
  const captured = await captureRoomSource(source, record.id, documentVersion);
  record.document = captured.document;
  record.initializationId = crypto.randomUUID();
  await onRecord?.(record);
  try {
    // No request occurs until every base and the credentials/initialization receipt are safely cached.
    for (const asset of captured.assets.values()) await storage.saveAsset(asset);
    await storage.save(record);
  } catch {
    // There has been no network request, so this record cannot own a remote membership yet.
    try {
      await storage.remove(record.id);
    } catch {
      /* The caller can retry local cleanup after storage recovers. */
    }
    throw new SharedRoomFailure('storage');
  }
  return loadSharedRoom({ api, storage, record });
}
