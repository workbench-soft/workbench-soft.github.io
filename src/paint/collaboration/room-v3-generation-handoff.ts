import * as Y from 'yjs';
import type { IDBPTransaction } from 'idb';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { decodeRoomBytes, encodeRoomBytes } from './room-bytes';
import { readDocumentV3 } from './document-v3-read';
import { historyStores, type CorrectionJournalSchema } from './room-v3-journal-types';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import type { RoomV3State } from './room-v3-state';
import { queueRange } from './room-v3-queue-types';
import { admitV3Checkpoint, requireCheckpointReceipt } from './room-v3-checkpoint-draft';

type Stores = ['checkpoint', 'generation', 'pending', 'queue', ...typeof historyStores];
export async function requireGenerationHandoff(
  tx: IDBPTransaction<CorrectionJournalSchema, Stores, 'readwrite'>,
  key: string,
  identity: RoomV3DraftIdentity,
  previous: RoomV3State,
  next: RoomV3State,
) {
  // Old strokes aren't replayed into a new generation. The cached copy exports them.
  if (
    next.revision <= previous.revision ||
    (await tx.objectStore('pending').get(key)) ||
    (await tx.objectStore('queue').count(queueRange(key)))
  )
    throw new SharedRoomFailure('conflict');
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, decodeRoomBytes(next.update, limits.documentBytes));
    if (readDocumentV3(doc).raster.epoch !== next.epoch) throw new SharedRoomFailure('generation');
    const entry = await tx.objectStore('generation').get(key);
    if (entry) {
      const { draft } = admitV3Checkpoint(entry.draft, identity);
      if (!entry.receipt) throw new SharedRoomFailure('conflict');
      requireCheckpointReceipt(draft, entry.receipt);
      if (next.epoch < entry.receipt.epoch || next.revision < entry.receipt.revision)
        throw new SharedRoomFailure('generation');
      if (
        next.revision === entry.receipt.revision &&
        (next.epoch !== entry.receipt.epoch || encodeRoomBytes(Y.encodeStateAsUpdate(doc)) !== draft.request.update)
      )
        throw new SharedRoomFailure('conflict');
      await tx.objectStore('generation').delete(key);
    }
    for (const name of historyStores) await tx.objectStore(name).delete(key);
  } finally {
    doc.destroy();
  }
}
