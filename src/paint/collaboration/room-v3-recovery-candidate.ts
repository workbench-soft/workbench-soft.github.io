import * as Y from 'yjs';
import { SharedRoomFailure } from './room-api';
import { openRoomV3Journal } from './room-v3-journal';
import { roomV3DraftKey } from './room-v3-draft';
import { decodeRoomBytes } from './room-bytes';
import { readDocumentV3 } from './document-v3-read';
import { prepareCachedV3Projection } from './room-v3-cached-projection';
import { v3MembershipIdentity, type V3RecoveryOptions } from './room-v3-recovery';
import type { V3Membership, V3MembershipStorage } from './room-v3-membership-types';

export async function recoverV3GenerationCandidate(
  record: V3Membership,
  storage: V3MembershipStorage,
  options: V3RecoveryOptions,
  signal: AbortSignal,
) {
  const identity = v3MembershipIdentity(record);
  const journal = await openRoomV3Journal(identity, options.journalName);
  const doc = new Y.Doc();
  try {
    const entry = await journal.readGeneration();
    if (!entry) throw new SharedRoomFailure('operation');
    signal.throwIfAborted();
    Y.applyUpdate(doc, decodeRoomBytes(entry.draft.request.update, 524_288));
    const snapshot = readDocumentV3(doc);
    const epoch = entry.draft.request.expectedEpoch + 1;
    if (snapshot.raster.epoch !== epoch) throw new SharedRoomFailure('generation');
    const projection = await prepareCachedV3Projection({
      ...options,
      record,
      storage,
      cacheId: roomV3DraftKey(identity),
      snapshot,
      signal,
    });
    signal.throwIfAborted();
    return { state: { name: record.name, epoch }, projection, replacementDraft: true as const };
  } finally {
    doc.destroy();
    journal.close();
  }
}
