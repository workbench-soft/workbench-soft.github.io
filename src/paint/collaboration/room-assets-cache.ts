import { SharedRoomFailure } from './room-api';
import { documentV2Limits, type DocumentV2AssetRef } from './document-v2-types';
import { fetchRoomAsset, type RoomAssetContext } from './room-assets-fetch';
import { roomAssetTask } from './room-assets-task';
import type { DocumentV2Snapshot } from './document-v2-read';

// Retain only the bounded manifest. Pixel buffers are read, verified and released sequentially.
export function createRoomAssetCache(context: RoomAssetContext) {
  if (context.api && context.api.origin !== context.record.origin) throw new SharedRoomFailure('access');
  const owner = new AbortController();
  let manifest = new Map<string, DocumentV2AssetRef>();
  let pending = Promise.resolve();
  function ensure(snapshot: Pick<DocumentV2Snapshot, 'assets'>, signal?: AbortSignal, cacheOnly = false) {
    const requested = new Map([...snapshot.assets].map(([digest, ref]) => [digest, { ...ref }]));
    const operation = pending.then(() =>
      roomAssetTask(owner.signal, signal, async (task) => {
        // Transport and canvas may prepare different snapshots concurrently. Verified
        // immutable references remain readable until this generation is disposed.
        const next = new Map(manifest);
        for (const [digest, ref] of requested) {
          const previous = manifest.get(digest);
          if (
            previous &&
            (previous.width !== ref.width || previous.height !== ref.height || previous.kind !== ref.kind)
          )
            throw new SharedRoomFailure('operation');
          next.set(digest, ref);
        }
        const bytes = [...next.values()].reduce(
          (sum, ref) => sum + ref.width * ref.height * (ref.kind === 'rgba' ? 4 : 1),
          0,
        );
        if (next.size > documentV2Limits.assets || bytes > documentV2Limits.roomAssetBytes)
          throw new SharedRoomFailure('limit');
        for (const [digest, ref] of requested) {
          await fetchRoomAsset(cacheOnly ? { ...context, api: undefined } : context, digest, ref, task);
        }
        task.throwIfAborted();
        manifest = next;
      }),
    );
    pending = operation.catch(() => {});
    return operation;
  }
  return {
    ensure,
    read: (digest: string, signal?: AbortSignal) =>
      roomAssetTask(owner.signal, signal, async (task) => {
        const ref = manifest.get(digest);
        if (!ref) throw new SharedRoomFailure('operation');
        return (await fetchRoomAsset({ ...context, api: undefined }, digest, ref, task)).bytes;
      }),
    dispose() {
      owner.abort();
      manifest.clear();
    },
  };
}
