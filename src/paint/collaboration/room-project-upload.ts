import * as Y from 'yjs';
import { SharedRoomFailure } from './room-api';
import { encodeRoomBytes } from './room-bytes';
import { readRoomDocument } from './room-load-version';
import { roomKeys, roomObject } from './room-load-values';
import { bindRoomInitialAuthor } from './room-project-author';
import { uploadRoomAssets } from './room-project-upload-assets';
import { savePreparedRecord } from './room-project-record';
import type { RoomPreparation } from './room-project-types';

export async function initializeRoom(context: RoomPreparation) {
  if (!context.record.initializationId || context.record.member?.role !== 'owner')
    throw new SharedRoomFailure('access');
  await bindRoomInitialAuthor(context);
  const { api, record } = context;
  const epoch = record.documentVersion === 2 ? { epoch: record.epoch } : {};
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, record.document);
    const document = readRoomDocument(doc, record);
    await uploadRoomAssets(context, document);
    const ack = roomObject(
      await api.room(record, '/initialize', 'POST', {
        v: 1,
        id: record.initializationId,
        update: encodeRoomBytes(record.document),
        ...epoch,
      }),
    );
    roomKeys(ack, ['v', 'type', 'id', 'revision', 'durable', ...Object.keys(epoch)]);
    if (
      ack.v !== 1 ||
      ack.type !== 'ack' ||
      ack.id !== record.initializationId ||
      ack.durable !== true ||
      !Number.isSafeInteger(ack.revision) ||
      (ack.revision as number) < Math.max(1, record.revision) ||
      (record.documentVersion === 2 && ack.epoch !== record.epoch)
    )
      throw new SharedRoomFailure('operation');
    await savePreparedRecord(context, {
      ...record,
      initialized: true,
      revision: ack.revision as number,
      confirmed: { revision: ack.revision as number, document: new Uint8Array(record.document), ...epoch },
      updatedAt: Date.now(),
    });
  } finally {
    doc.destroy();
  }
}
