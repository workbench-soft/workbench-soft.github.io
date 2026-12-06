import * as Y from 'yjs';
import { SharedRoomFailure } from './room-api';
import { readDocumentV2 } from './document-v2-read';
import { roomUuid } from './room-load-values';
import type { StoredRoom } from './room-storage-types';

export type PendingRoomGeneration = NonNullable<StoredRoom['pendingGeneration']>;
export function validateRoomGeneration(value: PendingRoomGeneration): PendingRoomGeneration {
  if (
    !value ||
    !roomUuid.test(value.id) ||
    !Number.isSafeInteger(value.expectedEpoch) ||
    value.expectedEpoch < 1 ||
    value.expectedEpoch >= Number.MAX_SAFE_INTEGER ||
    !Number.isSafeInteger(value.expectedRevision) ||
    value.expectedRevision < 1 ||
    value.expectedRevision >= Number.MAX_SAFE_INTEGER ||
    !['resize', 'checkpoint', 'restore'].includes(value.reason) ||
    !(value.document instanceof Uint8Array) ||
    !value.document.length ||
    value.document.length > 524_288 ||
    (value.retainPrevious !== undefined && typeof value.retainPrevious !== 'boolean') ||
    (value.rejected !== undefined && value.rejected !== 'access' && value.rejected !== 'commit') ||
    Object.keys(value).some(
      (key) =>
        !['id', 'expectedEpoch', 'expectedRevision', 'reason', 'document', 'retainPrevious', 'rejected'].includes(key),
    )
  )
    throw new SharedRoomFailure('operation');
  return structuredClone(value);
}
export function readRoomGeneration(value: PendingRoomGeneration) {
  const draft = validateRoomGeneration(value),
    doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, draft.document);
    const snapshot = readDocumentV2(doc);
    if (
      snapshot.epoch !== draft.expectedEpoch + 1 ||
      snapshot.operations.length ||
      snapshot.layers.some((layer) => layer.deleted)
    )
      throw new SharedRoomFailure('operation');
    return { draft, doc, snapshot };
  } catch (error) {
    doc.destroy();
    throw error;
  }
}
export function sameRoomGeneration(a: PendingRoomGeneration, b: PendingRoomGeneration) {
  return (
    a.id === b.id &&
    a.expectedEpoch === b.expectedEpoch &&
    a.expectedRevision === b.expectedRevision &&
    a.reason === b.reason &&
    (a.retainPrevious ?? true) === (b.retainPrevious ?? true) &&
    a.document.length === b.document.length &&
    a.document.every((byte, index) => byte === b.document[index])
  );
}
