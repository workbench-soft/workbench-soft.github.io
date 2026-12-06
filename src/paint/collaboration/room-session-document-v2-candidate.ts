import * as Y from 'yjs';
import { SharedRoomFailure } from './room-api';
import { readDocumentV2, type DocumentV2Snapshot } from './document-v2-read';
import { validateDocumentV2Transition } from './document-v2-transition';
import { validateRoomPending } from './room-load-pending';
import type { PendingRoomUpdate, StoredRoom } from './room-storage-types';

export const sameRoomDocumentBytes = (a: Uint8Array, b: Uint8Array) =>
  a.length === b.length && a.every((byte, index) => byte === b[index]);

export function createRoomDocumentV2Candidates(doc: Y.Doc, record: StoredRoom, current: () => DocumentV2Snapshot) {
  const read = (candidate: Y.Doc) => {
    const snapshot = readDocumentV2(candidate);
    if (snapshot.epoch !== record.epoch || JSON.stringify(snapshot.header) !== JSON.stringify(current().header))
      throw new SharedRoomFailure('operation');
    return snapshot;
  };
  const validate = (candidate: Y.Doc) => {
    const snapshot = read(candidate);
    validateDocumentV2Transition(current(), snapshot);
    return snapshot;
  };
  const canonical = (base: Uint8Array, update?: Uint8Array) => {
    const candidate = new Y.Doc();
    try {
      Y.applyUpdate(candidate, base);
      if (update) Y.applyUpdate(candidate, update);
      const snapshot = read(candidate);
      return { bytes: Y.encodeStateAsUpdate(candidate), snapshot };
    } finally {
      candidate.destroy();
    }
  };
  const merged = (server: Uint8Array, pending: readonly PendingRoomUpdate[]) => {
    validateRoomPending({ ...record, pending: [...pending] });
    const candidate = new Y.Doc();
    try {
      Y.applyUpdate(candidate, server);
      for (const entry of pending) Y.applyUpdate(candidate, entry.update);
      const snapshot = validate(candidate);
      const bytes = Y.encodeStateAsUpdate(candidate);
      Y.applyUpdate(candidate, Y.encodeStateAsUpdate(doc));
      if (!sameRoomDocumentBytes(bytes, Y.encodeStateAsUpdate(candidate))) throw new SharedRoomFailure('operation');
      return { bytes, snapshot };
    } finally {
      candidate.destroy();
    }
  };
  return { validate, canonical, merged };
}
