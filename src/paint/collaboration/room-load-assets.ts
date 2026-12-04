import { SharedRoomFailure } from './room-api';
import { loadRoomAssets } from './room-assets';
import { createRoomAssetCache } from './room-assets-cache';
import { createRoomAssetWriter } from './room-assets-writer';
import { createRoomBaseReader } from './room-assets-reader';
import { isRoomV2 } from './room-load-version';
import type { RoomAssetContext } from './room-assets-fetch';
import type { PreparedRoomAssets, RoomSnapshot } from './room-project-types';

export async function prepareRoomAssets(
  context: RoomAssetContext,
  document: RoomSnapshot,
  canonical?: RoomSnapshot,
  options: { cacheOnly?: boolean; writable?: boolean } = {},
): Promise<PreparedRoomAssets> {
  if (!isRoomV2(document)) return createRoomBaseReader(document, await loadRoomAssets({ ...context, document }));
  const cache = createRoomAssetCache(context);
  const writer =
    context.api && options.writable !== false
      ? createRoomAssetWriter(context, canonical && isRoomV2(canonical) ? canonical : undefined)
      : undefined;
  try {
    const assets = new Map(document.assets);
    if (canonical && isRoomV2(canonical))
      for (const [digest, ref] of canonical.assets) {
        const previous = assets.get(digest);
        if (previous && (previous.kind !== ref.kind || previous.width !== ref.width || previous.height !== ref.height))
          throw new SharedRoomFailure('operation');
        assets.set(digest, ref);
      }
    await cache.ensure({ ...document, assets }, undefined, options.cacheOnly);
    return {
      readBase() {
        throw new SharedRoomFailure('operation');
      },
      ensureAssets: cache.ensure,
      readAsset: cache.read,
      stageAsset: writer?.stage,
      uploadAssets: writer?.upload,
      dispose() {
        cache.dispose();
        writer?.dispose();
      },
    };
  } catch (error) {
    cache.dispose();
    writer?.dispose();
    throw error;
  }
}
