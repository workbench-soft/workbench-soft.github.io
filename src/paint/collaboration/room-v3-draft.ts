import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { readDocumentV3 } from './document-v3-read';
import { validateDocumentV3CorrectionTransition } from './document-v3-correction-transition';
import { newCorrectionAssets } from './room-v3-asset-manifest';
import { roomKeys, roomObject, roomUuid } from './room-load-values';

export type RoomV3DraftIdentity = { origin: string; room: string; memberId: string };
export type RoomV3DraftEnvelope<Version extends 1 | 2 | 3> = RoomV3DraftIdentity & {
  version: Version;
  base: string;
  commit: { v: 1; type: 'commit'; id: string; epoch: number; expectedRevision: number; update: string };
};
export type RoomV3CorrectionDraft = RoomV3DraftEnvelope<1>;

export function roomV3DraftKey(identity: RoomV3DraftIdentity) {
  if (!/^[a-f0-9]{32}$/.test(identity.room) || !roomUuid.test(identity.memberId)) throw new SharedRoomFailure('access');
  return JSON.stringify([identity.origin, identity.room, identity.memberId]);
}

export function readRoomV3DraftEnvelope<Version extends 1 | 2 | 3>(
  raw: unknown,
  identity: RoomV3DraftIdentity,
  version: Version,
) {
  const value = roomObject(raw);
  roomKeys(value, ['version', 'origin', 'room', 'memberId', 'base', 'commit']);
  if (
    value.version !== version ||
    value.origin !== identity.origin ||
    value.room !== identity.room ||
    value.memberId !== identity.memberId
  )
    throw new SharedRoomFailure('access');
  roomV3DraftKey(identity);
  const commit = roomObject(value.commit);
  roomKeys(commit, ['v', 'type', 'id', 'epoch', 'expectedRevision', 'update']);
  if (
    commit.v !== 1 ||
    commit.type !== 'commit' ||
    typeof commit.id !== 'string' ||
    !roomUuid.test(commit.id) ||
    !Number.isSafeInteger(commit.epoch) ||
    (commit.epoch as number) < 1 ||
    !Number.isSafeInteger(commit.expectedRevision) ||
    (commit.expectedRevision as number) < 1
  )
    throw new SharedRoomFailure('operation');
  return structuredClone(value) as RoomV3DraftEnvelope<Version>;
}

// Re-admit the persisted delta against its exact original base, never against
// a newer peer revision. No tokens or unbounded asset buffers enter the journal.
export function admitRoomV3Draft(raw: unknown, identity: RoomV3DraftIdentity) {
  const draft = readRoomV3DraftEnvelope(raw, identity, 1);
  const before = new Y.Doc(),
    after = new Y.Doc();
  try {
    const base = decodeRoomBytes(draft.base, limits.documentBytes);
    Y.applyUpdate(before, base);
    Y.applyUpdate(after, base);
    Y.applyUpdate(after, decodeRoomBytes(draft.commit.update, limits.updateBytes));
    const previous = readDocumentV3(before);
    const next = readDocumentV3(after);
    const edit = validateDocumentV3CorrectionTransition(
      before,
      after,
      {
        memberId: identity.memberId,
        role: 'editor',
        revision: draft.commit.expectedRevision,
      },
      draft.commit.expectedRevision,
    );
    if (previous.raster.epoch !== draft.commit.epoch || !edit || edit.entry.id !== draft.commit.id)
      throw new SharedRoomFailure('operation');
    return { draft, assets: newCorrectionAssets(next.assets, previous.assets), edit, basis: previous };
  } finally {
    before.destroy();
    after.destroy();
  }
}
