import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes } from './room-bytes';
import { roomKeys, roomObject, roomUuid } from './room-load-values';
import { readDocumentV3 } from './document-v3-read';
import { roomV3DraftKey, type RoomV3DraftIdentity } from './room-v3-draft';
import { requireCheckpointShape } from './room-v3-checkpoint-shape';
import { newCorrectionAssets } from './room-v3-asset-manifest';
import { isV3Resize } from './document-v3-resize';

export type V3CheckpointDraft = RoomV3DraftIdentity & {
  version: 1;
  base: string;
  retained?: { epoch: number; revision: number; update: string };
  request: {
    v: 1;
    id: string;
    expectedEpoch: number;
    expectedRevision: number;
    reason: 'checkpoint' | 'restore' | 'resize';
    update: string;
    retainPrevious: true;
  };
};
export type V3CheckpointReceipt = { id: string; epoch: number; revision: number };

function snapshot(update: unknown, epoch: number, max: number = limits.documentBytes) {
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, decodeRoomBytes(update, max));
    const value = readDocumentV3(doc);
    if (value.raster.epoch !== epoch) throw new SharedRoomFailure('generation');
    return value;
  } finally {
    doc.destroy();
  }
}

export function admitV3Checkpoint(raw: unknown, identity: RoomV3DraftIdentity) {
  const value = roomObject(raw);
  const request = roomObject(value.request);
  const restoring = request.reason === 'restore';
  const keys = ['version', 'origin', 'room', 'memberId', 'base', 'request'];
  roomKeys(value, restoring ? [...keys, 'retained'] : keys);
  if (value.version !== 1 || roomV3DraftKey(identity) !== roomV3DraftKey(value as RoomV3DraftIdentity))
    throw new SharedRoomFailure('access');
  roomKeys(request, ['v', 'id', 'expectedEpoch', 'expectedRevision', 'reason', 'update', 'retainPrevious']);
  if (
    request.v !== 1 ||
    typeof request.id !== 'string' ||
    !roomUuid.test(request.id) ||
    (request.reason !== 'checkpoint' && !restoring && request.reason !== 'resize') ||
    request.retainPrevious !== true ||
    !Number.isSafeInteger(request.expectedEpoch) ||
    (request.expectedEpoch as number) < 1 ||
    (request.expectedEpoch as number) >= Number.MAX_SAFE_INTEGER ||
    !Number.isSafeInteger(request.expectedRevision) ||
    (request.expectedRevision as number) < 1 ||
    (request.expectedRevision as number) >= Number.MAX_SAFE_INTEGER
  )
    throw new SharedRoomFailure('operation');
  const epoch = request.expectedEpoch as number;
  const previous = snapshot(value.base, epoch);
  const candidate = snapshot(request.update, epoch + 1, 524_288);
  let basis = previous;
  if (restoring) {
    const retained = roomObject(value.retained);
    roomKeys(retained, ['epoch', 'revision', 'update']);
    if (
      !Number.isSafeInteger(retained.epoch) ||
      (retained.epoch as number) < 1 ||
      (retained.epoch as number) >= epoch ||
      !Number.isSafeInteger(retained.revision) ||
      (retained.revision as number) < 1 ||
      (retained.revision as number) >= (request.expectedRevision as number)
    )
      throw new SharedRoomFailure('generation');
    basis = snapshot(retained.update, retained.epoch as number);
  }
  if (request.reason === 'resize') {
    if (!isV3Resize(basis, candidate, identity.memberId)) throw new SharedRoomFailure('generation');
  } else requireCheckpointShape(basis, candidate, epoch + 1);
  return {
    draft: structuredClone(value) as V3CheckpointDraft,
    assets: newCorrectionAssets(candidate.assets, previous.assets),
  };
}

export function requireCheckpointReceipt(draft: V3CheckpointDraft, receipt: V3CheckpointReceipt) {
  if (
    receipt.id !== draft.request.id ||
    receipt.epoch !== draft.request.expectedEpoch + 1 ||
    receipt.revision !== draft.request.expectedRevision + 1
  )
    throw new SharedRoomFailure('operation');
}
