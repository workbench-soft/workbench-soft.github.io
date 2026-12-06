import * as Y from 'yjs';
import { createRoomApi } from '../src/paint/collaboration/room-api.ts';
import { readRoomDocument } from '../src/paint/collaboration/room-load-version.ts';
import { decodeRoomBytes } from '../src/paint/collaboration/room-bytes.ts';
import { limits } from '../apps/paint/src/protocol.ts';
import { withRecord } from './paint-browser-authenticated-records.mjs';

function describeDocument(bytes, record) {
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, bytes);
    const snapshot = readRoomDocument(doc, record);
    return {
      recordId: record.id,
      documentVersion: record.documentVersion ?? 1,
      epoch: record.epoch,
      revision: record.revision,
      header: snapshot.header,
      layers: snapshot.layers,
      operations: 'operations' in snapshot ? snapshot.operations : [],
      assets: snapshot.assets instanceof Map ? [...snapshot.assets.values()] : [...snapshot.assets],
    };
  } finally {
    doc.destroy();
  }
}

export const authorizedDocument = (which = 'cached') =>
  withRecord((record) => describeDocument(which === 'confirmed' ? record.confirmed.document : record.document, record));

export const authorizedServerDocument = () =>
  withRecord(async (record) => {
    const api = createRoomApi({ origin: record.origin });
    const state = await api.room(record, '/state');
    return describeDocument(decodeRoomBytes(state.update, limits.documentBytes), state);
  });
