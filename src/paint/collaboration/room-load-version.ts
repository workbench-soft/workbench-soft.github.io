import type * as Y from 'yjs';
import { SharedRoomFailure } from './room-api';
import { readDocumentV2, type DocumentV2Snapshot } from './document-v2-read';
import { validateDocumentV2Transition } from './document-v2-transition';
import { validateRoomDocument, validateRoomTransition } from './room-load-document';
import type { RoomSnapshot } from './room-project-types';

export type RoomVersion = { documentVersion?: 1 | 2; epoch?: number };
export const isRoomV2 = (value: RoomSnapshot): value is DocumentV2Snapshot => 'version' in value && value.version === 2;

export function readRoomDocument(doc: Y.Doc, version: RoomVersion): RoomSnapshot {
  if (version.documentVersion !== 2) return validateRoomDocument(doc);
  const snapshot = readDocumentV2(doc);
  if (snapshot.epoch !== version.epoch) throw new SharedRoomFailure('operation');
  return snapshot;
}

export function validateRoomSnapshotTransition(before: RoomSnapshot, after: RoomSnapshot) {
  if (isRoomV2(before) && isRoomV2(after)) return validateDocumentV2Transition(before, after);
  if (isRoomV2(before) || isRoomV2(after)) throw new SharedRoomFailure('operation');
  validateRoomTransition(before, after);
}
