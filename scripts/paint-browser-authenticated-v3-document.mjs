import * as Y from 'yjs';
import { createRoomV3Api } from '../src/paint/collaboration/room-v3-api.ts';
import { openV3MembershipStorage } from '../src/paint/collaboration/room-v3-membership-storage.ts';
import { readDocumentV3 } from '../src/paint/collaboration/document-v3-read.ts';
import { decodeRoomBytes } from '../src/paint/collaboration/room-bytes.ts';
import { limits } from '../apps/paint/src/protocol.ts';

export async function authorizedV3ServerDocument() {
  const storage = await openV3MembershipStorage();
  const doc = new Y.Doc();
  try {
    const records = await storage.list();
    if (records.length !== 1 || !records[0].member) throw new Error('Expected one authorized v3 membership.');
    const record = records[0];
    const api = createRoomV3Api({ origin: record.origin });
    const state = await api.state(record, {
      memberId: record.member.id,
      epoch: record.epoch,
      revision: record.revision,
    });
    Y.applyUpdate(doc, decodeRoomBytes(state.update, limits.documentBytes));
    const { raster, entries } = readDocumentV3(doc);
    return {
      epoch: state.epoch,
      revision: state.revision,
      memberId: state.member.id,
      operations: raster.operations.length,
      layers: raster.layers.map((layer) => layer.id),
      properties: raster.layers,
      objects: Object.fromEntries(raster.objects),
      results: raster.operations.flatMap((op) => (op.kind === 'result' ? [op] : [])),
      entries: [...entries].sort(([a], [b]) => a.localeCompare(b)),
    };
  } finally {
    doc.destroy();
    storage.close();
  }
}
