import { SharedRoomFailure } from './room-api';
import { createRoomV3Api } from './room-v3-api';
import { openRoomV3Journal } from './room-v3-journal';
import { openV3SessionQueue } from './room-v3-session-queue';
import { roomV3DraftKey } from './room-v3-draft';
import { openRoomStorage } from './room-storage';
import { createRoomAssetCache } from './room-assets-cache';
import { createRoomAssetWriter } from './room-assets-writer';
import type { V3SessionOptions } from './room-v3-session-types';

export async function openV3SessionResources(options: V3SessionOptions, signal: AbortSignal) {
  options.assertActive();
  signal.throwIfAborted();
  if (options.consent !== true || !Number.isSafeInteger(options.epoch) || options.epoch < 1)
    throw new SharedRoomFailure('access');
  const api = createRoomV3Api({ origin: options.origin, fetch: options.fetch, signal });
  const credential = { ...options.credential };
  api.path(credential);
  const identity = { room: credential.room, origin: api.origin, memberId: options.memberId };
  const id = roomV3DraftKey(identity);
  const journal = await openRoomV3Journal(identity, options.journalName);
  try {
    const queue = await openV3SessionQueue(journal, identity);
    const storage = await openRoomStorage(options.assetDatabase ?? 'paint:authorized-shared:v3-assets');
    try {
      options.assertActive();
      signal.throwIfAborted();
      const context = { storage, api, record: { ...credential, origin: api.origin, id } };
      const cache = createRoomAssetCache(context);
      const writer = createRoomAssetWriter(context);
      return {
        identity,
        credential,
        api,
        journal,
        queue,
        cache,
        writer,
        close() {
          writer.dispose();
          cache.dispose();
          storage.close();
          journal.close();
        },
      };
    } catch (error) {
      storage.close();
      throw error;
    }
  } catch (error) {
    journal.close();
    throw error;
  }
}
export type V3SessionResources = Awaited<ReturnType<typeof openV3SessionResources>>;
