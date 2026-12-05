import { loadRoomAssets } from './room-assets';
import { createRoomAssetCache } from './room-assets-cache';
import { isRoomV2 } from './room-load-version';
import type { RoomPreparation, RoomSnapshot } from './room-project-types';

export async function uploadRoomAssets(context: RoomPreparation, document: RoomSnapshot) {
  const { api, storage, record } = context;
  if (!isRoomV2(document)) {
    const assets = await loadRoomAssets({ storage, record, document });
    for (const asset of assets.values()) await api.asset(record, asset.digest, document.header, asset.bytes);
    return;
  }
  const cache = createRoomAssetCache({ storage, record });
  try {
    await cache.ensure(document);
    for (const [digest, ref] of document.assets)
      await api.asset(record, digest, { ...ref, documentVersion: 2 }, await cache.read(digest));
  } finally {
    cache.dispose();
  }
}
