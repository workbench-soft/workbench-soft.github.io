import * as Y from 'yjs';
import { readRoomDocument } from './room-load-version';
import type { StoredRoom } from './room-storage-types';

export function validateRejectedRoomDocument(document: Uint8Array, record: StoredRoom) {
  const candidate = new Y.Doc();
  try {
    Y.applyUpdate(candidate, document);
    readRoomDocument(candidate, record);
  } finally {
    candidate.destroy();
  }
}
