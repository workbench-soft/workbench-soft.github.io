import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { openRoomV3Journal } from './room-v3-journal';
import { roomV3DraftKey } from './room-v3-draft';
import { decodeRoomBytes } from './room-bytes';
import { readDocumentV3 } from './document-v3-read';
import { prepareCachedV3Projection } from './room-v3-cached-projection';
import { projectLocalStrokes } from './room-v3-queue-projection';
import type { QueuedStroke } from './room-v3-queue-types';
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
  let cacheId: string | undefined;
  let rejectedId: string | undefined;
  let revision = record.revision,
    pending = 0,
    loaded = false;
  let queue: QueuedStroke[] = [];
  try {
    if (record.member) {
      const identity = v3MembershipIdentity(record);
      cacheId = roomV3DraftKey(identity);
      const journal = await openRoomV3Journal(identity, options.journalName);
      try {
        const draft = await journal.read();
        queue = await journal.readQueue();
        const generation = await journal.readGeneration();
        const checkpoint = await journal.latestCheckpoint();
        if (checkpoint && checkpoint.epoch < record.epoch) throw new SharedRoomFailure('generation');
        if (draft && (!draft.receipt || !checkpoint || checkpoint.revision < draft.receipt.revision)) {
          // Recover the exact original draft, never rebase onto a later peer state.
          Y.applyUpdate(doc, decodeRoomBytes(draft.draft.base, limits.documentBytes));
          Y.applyUpdate(doc, decodeRoomBytes(draft.draft.commit.update, limits.updateBytes));
          revision = draft.draft.commit.expectedRevision;
          pending = 1;
          loaded = true;
          if (draft.rejected && !draft.receipt) rejectedId = draft.draft.commit.id;
        } else if (generation) {
          Y.applyUpdate(doc, decodeRoomBytes(generation.draft.base, limits.documentBytes));
          revision = generation.draft.request.expectedRevision;
          pending = 1;
          loaded = true;
        } else if (checkpoint) {
          Y.applyUpdate(doc, decodeRoomBytes(checkpoint.update, limits.documentBytes));
          revision = checkpoint.revision;
          pending = Number(!!draft);
          loaded = true;
        }
      } finally {
        journal.close();
      }
    }
    if (!loaded && record.initialization) {
      Y.applyUpdate(doc, record.initialization.document);
      pending = Number(!record.initialized);
      loaded = true;
    }
    if (!loaded) throw new SharedRoomFailure('storage');
    signal.throwIfAborted();
    const snapshot = readDocumentV3(doc);
    if (snapshot.raster.epoch < record.epoch) throw new SharedRoomFailure('generation');
    const confirmed = await prepareCachedV3Projection({ ...options, record, storage, snapshot, cacheId, signal });
    // Strokes behind the first request belong to the copy as well.
    return { projection: projectLocalStrokes(confirmed, queue), revision, pending: pending + queue.length, rejectedId };
  } finally {
    doc.destroy();
  }
}
