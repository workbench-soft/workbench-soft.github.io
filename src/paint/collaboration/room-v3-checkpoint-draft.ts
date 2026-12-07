import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { roomKeys, roomObject, roomUuid } from './room-load-values';
import { readDocumentV3 } from './document-v3-read';
import { roomV3DraftKey, type RoomV3DraftIdentity } from './room-v3-draft';
import { requireCheckpointShape } from './room-v3-checkpoint-shape';
import { newCorrectionAssets } from './room-v3-asset-manifest';

export type V3CheckpointDraft = RoomV3DraftIdentity & {
  version: 1;
  base: string;
  request: {
    v: 1;
    id: string;
    expectedEpoch: number;
    expectedRevision: number;
    reason: 'checkpoint';
    update: string;
    retainPrevious: true;
  };
};
export type V3CheckpointReceipt = { id: string; epoch: number; revision: number };

export function admitV3Checkpoint(raw: unknown, identity: RoomV3DraftIdentity) {
  const value = roomObject(raw);
  roomKeys(value, ['version', 'origin', 'room', 'memberId', 'base', 'request']);
  if (value.version !== 1 || roomV3DraftKey(identity) !== roomV3DraftKey(value as RoomV3DraftIdentity))
    throw new SharedRoomFailure('access');
  const request = roomObject(value.request);
  roomKeys(request, ['v', 'id', 'expectedEpoch', 'expectedRevision', 'reason', 'update', 'retainPrevious']);
  if (
    request.v !== 1 ||
    typeof request.id !== 'string' ||
    !roomUuid.test(request.id) ||
    request.reason !== 'checkpoint' ||
    request.retainPrevious !== true ||
    !Number.isSafeInteger(request.expectedEpoch) ||
    (request.expectedEpoch as number) < 1 ||
    (request.expectedEpoch as number) >= Number.MAX_SAFE_INTEGER ||
    !Number.isSafeInteger(request.expectedRevision) ||
    (request.expectedRevision as number) < 1 ||
    (request.expectedRevision as number) >= Number.MAX_SAFE_INTEGER
  )
    throw new SharedRoomFailure('operation');
  const before = new Y.Doc(),
    after = new Y.Doc();
  try {
    Y.applyUpdate(before, decodeRoomBytes(value.base, limits.documentBytes));
    Y.applyUpdate(after, decodeRoomBytes(request.update, 524_288));
    const previous = readDocumentV3(before),
      candidate = readDocumentV3(after);
    if (previous.raster.epoch !== request.expectedEpoch) throw new SharedRoomFailure('generation');
    requireCheckpointShape(previous, candidate);
    return {
      draft: structuredClone(value) as V3CheckpointDraft,
      assets: newCorrectionAssets(candidate.assets, previous.assets),
    };
  } finally {
    before.destroy();
    after.destroy();
  }
}

export function requireCheckpointReceipt(draft: V3CheckpointDraft, receipt: V3CheckpointReceipt) {
  if (
    receipt.id !== draft.request.id ||
    receipt.epoch !== draft.request.expectedEpoch + 1 ||
    receipt.revision !== draft.request.expectedRevision + 1
  )
    throw new SharedRoomFailure('operation');
}
