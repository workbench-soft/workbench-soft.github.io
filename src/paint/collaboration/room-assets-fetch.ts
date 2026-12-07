import { SharedRoomFailure, type RoomApi } from './room-api';
import { verifiedRoomAsset } from './room-assets-verify';
import type { DocumentV2AssetRef } from './document-v2-types';
import type { RoomStorage, StoredRoom } from './room-storage-types';

export type RoomAssetContext = {
  storage: RoomStorage;
  record: Pick<StoredRoom, 'id' | 'origin' | 'room' | 'token'>;
  api?: RoomApi;
};
export async function fetchRoomAsset(
  context: RoomAssetContext,
  digest: string,
  ref: DocumentV2AssetRef,
  signal: AbortSignal,
) {
  const { storage, record, api } = context;
  signal.throwIfAborted();
  let cached;
  try {
    cached = await storage.asset(record.id, digest);
  } catch {
    throw new SharedRoomFailure('storage');
  }
  signal.throwIfAborted();
  if (cached) {
    try {
      const asset = await verifiedRoomAsset(cached, record.id, digest, ref, 2);
      signal.throwIfAborted();
      return asset;
    } catch (error) {
      signal.throwIfAborted();
      if (!api) throw error;
    }
  }
  if (!api) throw new SharedRoomFailure('storage');
  const bytes = await api.asset(record, digest, { ...ref, documentVersion: 2 }, undefined, signal);
  signal.throwIfAborted();
  const asset = await verifiedRoomAsset(
    { id: record.id + ':' + digest, roomId: record.id, digest, ...ref, bytes },
    record.id,
    digest,
    ref,
    2,
  );
  signal.throwIfAborted();
  try {
    await storage.saveAsset(asset);
  } catch {
    throw new SharedRoomFailure('storage');
  }
  signal.throwIfAborted();
  return asset;
}
