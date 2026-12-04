import * as Y from 'yjs';
import type { Role } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { readRoomDocument, validateRoomSnapshotTransition, type RoomVersion } from './room-load-version';
import type { PendingRoomUpdate } from './room-storage-types';

export function applyRoomPending(
  doc: Y.Doc,
  pending: readonly PendingRoomUpdate[],
  role: Role,
  version: RoomVersion = {},
) {
  const before = readRoomDocument(doc, version);
  if (pending.length && role === 'viewer') throw new SharedRoomFailure('access');
  for (const operation of pending) {
    if (version.documentVersion === 2 && operation.epoch !== version.epoch) throw new SharedRoomFailure('generation');
    Y.applyUpdate(doc, operation.update, 'pending');
    if (doc.store.pendingStructs || doc.store.pendingDs) throw new SharedRoomFailure('operation');
    validateRoomSnapshotTransition(before, readRoomDocument(doc, version));
  }
  const document = readRoomDocument(doc, version);
  validateRoomSnapshotTransition(before, document);
  return document;
}
