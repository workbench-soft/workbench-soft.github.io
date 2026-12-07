import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure, type RoomApi } from './room-api';
import { verifiedRoomAsset } from './room-assets-verify';
import type { RoomDocument } from './room-project-types';
import type { RoomStorage, StoredRoom, StoredRoomAsset } from './room-storage-types';

export async function loadRoomAssets({
  storage,
  record,
  document,
  api,
}: {
  storage: RoomStorage;
  record: Pick<StoredRoom, 'id' | 'room' | 'token'>;
  document: RoomDocument;
  api?: RoomApi;
}): Promise<Map<string, StoredRoomAsset>> {
  if (
    document.assets.size > limits.assets ||
    document.assets.size * document.header.width * document.header.height * 4 > limits.roomAssetBytes
  )
    throw new SharedRoomFailure('limit');
  const assets = new Map<string, StoredRoomAsset>();
  for (const digest of document.assets) {
    let cached: StoredRoomAsset | undefined;
    try {
      cached = await storage.asset(record.id, digest);
    } catch {
      throw new SharedRoomFailure('storage');
    }
    if (cached) {
      try {
        assets.set(digest, await verifiedRoomAsset(cached, record.id, digest, document.header));
      } catch {
        if (!api) throw new SharedRoomFailure('operation');
      }
    }
    if (assets.has(digest)) continue;
    if (!api) throw new SharedRoomFailure('storage');
    const bytes = await api.asset(record, digest, document.header);
    const asset = await verifiedRoomAsset(
      {
        id: record.id + ':' + digest,
        roomId: record.id,
        digest,
        width: document.header.width,
        height: document.header.height,
        bytes,
      },
      record.id,
      digest,
      document.header,
    );
    try {
      await storage.saveAsset(asset);
    } catch {
      throw new SharedRoomFailure('storage');
    }
    assets.set(digest, asset);
  }
  return assets;
}
