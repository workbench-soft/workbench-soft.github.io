import * as Y from 'yjs';
import { readDocumentV2, type DocumentV2Snapshot } from './document-v2-read';
import { SharedRoomFailure } from './room-api';
import type { StoredRoom } from './room-storage-types';

// Upload only the durable FIFO prefix about to be sent. The canonical snapshot
// may already contain this command after a lost ACK; replay remains idempotent.
export async function prepareRoomUpdateAssets(
  record: StoredRoom,
  id: string,
  upload: (snapshot: DocumentV2Snapshot, signal?: AbortSignal) => Promise<void>,
  signal?: AbortSignal,
) {
  if (record.documentVersion !== 2) return;
  if (!record.confirmed || record.confirmed.epoch !== record.epoch) throw new SharedRoomFailure('operation');
  const candidate = new Y.Doc();
  try {
    Y.applyUpdate(candidate, record.confirmed.document);
    let found = false;
    for (const pending of record.pending) {
      Y.applyUpdate(candidate, pending.update);
      if (pending.id === id) {
        found = true;
        break;
      }
    }
    if (!found) throw new SharedRoomFailure('operation');
    const snapshot = readDocumentV2(candidate);
    if (snapshot.epoch !== record.epoch) throw new SharedRoomFailure('operation');
    signal?.throwIfAborted();
    await upload(snapshot, signal);
    signal?.throwIfAborted();
  } finally {
    candidate.destroy();
  }
}
