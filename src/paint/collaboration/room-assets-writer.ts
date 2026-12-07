import { SharedRoomFailure } from './room-api';
import { documentV2Limits, type DocumentV2AssetRef } from './document-v2-types';
import { roomAssetTask } from './room-assets-task';
import { fetchRoomAsset, type RoomAssetContext } from './room-assets-fetch';
import { stageRoomAsset } from './room-assets-stage';
import type { RoomAssetInput } from './room-project-types';
import type { DocumentV2Snapshot } from './document-v2-read';

export function createRoomAssetWriter(context: RoomAssetContext, canonical?: Pick<DocumentV2Snapshot, 'assets'>) {
  const owner = new AbortController();
  const uploaded = new Map(canonical?.assets);
  const staged = new Map<string, DocumentV2AssetRef>();
  let inFlightBytes = 0;
  const length = (ref: DocumentV2AssetRef) => ref.width * ref.height * (ref.kind === 'rgba' ? 4 : 1);
  const matches = (a: DocumentV2AssetRef, b: DocumentV2AssetRef) =>
    a.kind === b.kind && a.width === b.width && a.height === b.height;
  return {
    stage: (input: RoomAssetInput, signal?: AbortSignal) =>
      roomAssetTask(owner.signal, signal, async (task) => {
        const bytes = input.bytes?.length ?? 0;
        const queued = [...staged.values()].reduce((sum, ref) => sum + length(ref), 0);
        if (
          queued + inFlightBytes + bytes > documentV2Limits.stagedAssetBytes ||
          staged.size >= documentV2Limits.assets
        )
          throw new SharedRoomFailure('limit');
        inFlightBytes += bytes;
        try {
          const asset = await stageRoomAsset(context, input, task, (digest, ref) => {
            const previous = uploaded.get(digest) ?? staged.get(digest);
            if (previous && !matches(previous, ref)) throw new SharedRoomFailure('operation');
            if (!uploaded.has(digest)) staged.set(digest, ref);
          });
          return asset.digest;
        } finally {
          inFlightBytes -= bytes;
        }
      }),
    upload: (snapshot: Pick<DocumentV2Snapshot, 'assets'>, signal?: AbortSignal) =>
      roomAssetTask(owner.signal, signal, async (task) => {
        if (!context.api) throw new SharedRoomFailure('access');
        if (
          snapshot.assets.size > documentV2Limits.assets ||
          [...snapshot.assets.values()].reduce((sum, ref) => sum + length(ref), 0) > documentV2Limits.roomAssetBytes
        )
          throw new SharedRoomFailure('limit');
        for (const [digest, ref] of snapshot.assets) {
          task.throwIfAborted();
          const previous = uploaded.get(digest);
          if (previous) {
            if (!matches(previous, ref)) throw new SharedRoomFailure('operation');
            continue;
          }
          const asset = await fetchRoomAsset({ ...context, api: undefined }, digest, ref, task);
          await context.api.asset(context.record, digest, { ...ref, documentVersion: 2 }, asset.bytes, task);
          task.throwIfAborted();
          uploaded.set(digest, { ...ref });
          staged.delete(digest);
        }
      }),
    dispose() {
      owner.abort();
      uploaded.clear();
      staged.clear();
    },
  };
}
