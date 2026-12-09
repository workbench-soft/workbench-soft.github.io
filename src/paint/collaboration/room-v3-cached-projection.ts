import { SharedRoomFailure } from './room-api';
import { openRoomStorage } from './room-storage';
import { prepareDocumentV3Projection } from './document-v3-projection';
import { verifiedRoomAsset } from './room-assets-verify';
import type { readDocumentV3 } from './document-v3-read';
import type { V3Membership, V3MembershipStorage } from './room-v3-membership-types';

export async function prepareCachedV3Projection(options: {
  record: V3Membership;
  storage: V3MembershipStorage;
  assetDatabase?: string;
  cacheId?: string;
  snapshot: ReturnType<typeof readDocumentV3>;
  signal: AbortSignal;
}) {
  const { record, storage, cacheId, snapshot, signal } = options;
  const cache = cacheId
    ? await openRoomStorage(options.assetDatabase ?? 'paint:authorized-shared:v3-assets')
    : undefined;
  try {
    return await prepareDocumentV3Projection(
      snapshot,
      async (digest) => {
        signal.throwIfAborted();
        const ref = snapshot.assets.get(digest);
        if (!ref) throw new SharedRoomFailure('storage');
        const staged = await storage.asset(record.id, digest);
        if (staged) return (await verifiedRoomAsset(staged, record.id, digest, ref, 2)).bytes;
        const cached = cacheId && (await cache?.asset(cacheId, digest));
        if (!cached || !cacheId) throw new SharedRoomFailure('storage');
        return (await verifiedRoomAsset(cached, cacheId, digest, ref, 2)).bytes;
      },
      signal,
    );
  } finally {
    cache?.close();
  }
}
