import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { encodeRoomBytes } from './room-bytes';
import { loadRoomAssets } from './room-assets';
import { applyRoomPending } from './room-load-merge';
import { preparedRoom } from './room-load-prepare';
import { serverState } from './room-load-state';
import { savePreparedRecord } from './room-project-record';
import type { RoomPreparation } from './room-project-types';

export async function prepareOfflineRoom(context: RoomPreparation) {
  const { record, storage } = context;
  const confirmed = record.confirmed;
  if (
    !record.initialized ||
    record.rejected ||
    !record.member ||
    record.member.expiresAt <= Date.now() ||
    !confirmed ||
    confirmed.revision !== record.revision
  )
    return null;
  if (
    !Number.isSafeInteger(confirmed.revision) ||
    confirmed.revision < 1 ||
    !(confirmed.document instanceof Uint8Array) ||
    !confirmed.document.length ||
    confirmed.document.length > limits.documentBytes
  )
    throw new SharedRoomFailure('operation');
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, confirmed.document, 'cached-confirmed');
    const document = applyRoomPending(doc, record.pending, record.member.role);
    const assets = await loadRoomAssets({ storage, record, document });
    // This is the historical authorized baseline, never a new acknowledgement or a claim of current connectivity.
    const state = serverState(
      {
        v: 1,
        type: 'state',
        room: record.room,
        name: record.name,
        member: record.member,
        revision: confirmed.revision,
        documentVersion: 1,
        update: encodeRoomBytes(confirmed.document),
        durable: true,
        participants: [],
      },
      record,
      document.header,
    );
    await savePreparedRecord(context, { ...record, document: Y.encodeStateAsUpdate(doc), updatedAt: Date.now() });
    return { ...preparedRoom(context.record, doc, state, document, assets), offline: true as const };
  } catch (error) {
    doc.destroy();
    throw error;
  }
}
