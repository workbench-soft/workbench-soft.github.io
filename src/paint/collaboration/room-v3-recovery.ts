import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { openRoomV3Journal } from './room-v3-journal';
import { roomV3DraftKey } from './room-v3-draft';
import { decodeRoomBytes } from './room-bytes';
import { openRoomStorage } from './room-storage';
import { readDocumentV3 } from './document-v3-read';
import { prepareDocumentV3Projection } from './document-v3-projection';
import { verifiedRoomAsset } from './room-assets-verify';
import type { V3Membership, V3MembershipStorage } from './room-v3-membership-types';

export type V3RecoveryOptions = { journalName?: string; assetDatabase?: string };
export function v3MembershipIdentity(record: V3Membership) {
  if (!record.member) throw new SharedRoomFailure('access');
  return { origin: record.origin, room: record.room, memberId: record.member.id };
}
export async function recoverV3Projection(
  record: V3Membership,
  storage: V3MembershipStorage,
  options: V3RecoveryOptions,
  signal: AbortSignal,
) {
  const doc = new Y.Doc();
  let cache: Awaited<ReturnType<typeof openRoomStorage>> | undefined;
  let cacheId: string | undefined;
  let rejectedId: string | undefined;
  let revision = record.revision,
    pending = false,
    loaded = false;
  try {
    if (record.member) {
      const identity = v3MembershipIdentity(record);
      cacheId = roomV3DraftKey(identity);
      const journal = await openRoomV3Journal(identity, options.journalName);
      try {
        const draft = await journal.read();
        const generation = await journal.readGeneration();
        const checkpoint = await journal.latestCheckpoint();
        if (checkpoint && checkpoint.epoch < record.epoch) throw new SharedRoomFailure('generation');
        if (draft && (!draft.receipt || !checkpoint || checkpoint.revision < draft.receipt.revision)) {
          // Recover the exact original draft, never rebase onto a later peer state.
          Y.applyUpdate(doc, decodeRoomBytes(draft.draft.base, limits.documentBytes));
          Y.applyUpdate(doc, decodeRoomBytes(draft.draft.commit.update, limits.updateBytes));
          revision = draft.draft.commit.expectedRevision;
          pending = loaded = true;
          if (draft.rejected && !draft.receipt) rejectedId = draft.draft.commit.id;
        } else if (checkpoint) {
          Y.applyUpdate(doc, decodeRoomBytes(checkpoint.update, limits.documentBytes));
          revision = checkpoint.revision;
          pending = !!draft || !!generation;
          loaded = true;
        }
      } finally {
        journal.close();
      }
      cache = await openRoomStorage(options.assetDatabase ?? 'paint:authorized-shared:v3-assets');
    }
    if (!loaded && record.initialization) {
      Y.applyUpdate(doc, record.initialization.document);
      pending = !record.initialized;
      loaded = true;
    }
    if (!loaded) throw new SharedRoomFailure('storage');
    signal.throwIfAborted();
    const snapshot = readDocumentV3(doc);
    if (snapshot.raster.epoch < record.epoch) throw new SharedRoomFailure('generation');
    const projection = await prepareDocumentV3Projection(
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
    return { projection, revision, pending, rejectedId };
  } finally {
    cache?.close();
    doc.destroy();
  }
}
