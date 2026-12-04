import * as Y from 'yjs';
import { SharedRoomFailure } from './room-api';
import { readDocumentV2 } from './document-v2-read';
import { initialRoomDocumentV2 } from './room-project-document-v2';
import { savePreparedRecord } from './room-project-record';
import type { RoomPreparation } from './room-project-types';

export async function bindRoomInitialAuthor(context: RoomPreparation) {
  if (context.record.documentVersion !== 2) return;
  const doc = new Y.Doc();
  try {
    const { record } = context;
    Y.applyUpdate(doc, record.document);
    const snapshot = readDocumentV2(doc);
    if (snapshot.epoch !== 1 || snapshot.operations.length || !record.member || record.member.role !== 'owner')
      throw new SharedRoomFailure('operation');
    const author = record.member.id;
    if (snapshot.layers.every((layer) => layer.createdBy === author)) return;
    const document = initialRoomDocumentV2(
      snapshot.header,
      snapshot.layers.map((layer) => ({ ...layer, createdBy: author })),
    );
    // The service never sees the provisional author. Persist exact owner-bound bytes before the first initialize request.
    await savePreparedRecord(context, { ...record, document, updatedAt: Date.now() });
  } finally {
    doc.destroy();
  }
}
