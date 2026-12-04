import * as Y from 'yjs';
import type { Role } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { validateRoomDocument, validateRoomTransition } from './room-load-document';
import type { PendingRoomUpdate } from './room-storage-types';

export function applyRoomPending(doc: Y.Doc, pending: readonly PendingRoomUpdate[], role: Role) {
  const before = validateRoomDocument(doc);
  if (pending.length && role === 'viewer') throw new SharedRoomFailure('access');
  for (const operation of pending) {
    Y.applyUpdate(doc, operation.update, 'pending');
    if (doc.store.pendingStructs || doc.store.pendingDs) throw new SharedRoomFailure('operation');
  }
  const document = validateRoomDocument(doc);
  validateRoomTransition(before, document);
  return document;
}
