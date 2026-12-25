import type * as Y from 'yjs';
import { admitCorrectionTransition } from '../../../src/paint/collaboration/document-v3-correction-transition-core';
import { documentV3CorrectionRoot } from '../../../src/paint/collaboration/document-v3-correction-schema';
import type { CorrectionEntry } from '../../../src/paint/collaboration/document-v3-correction-schema';
import type { PaintRoom } from './room';
import type { MemberRecord, OperationRecord } from './record';
import type { V3Schema } from './schema-v3';
import { transitionV2 } from './transition-v2';
import { requireUnchangedRaster } from './correction-raster-identity';
import { requireV3RasterAppend } from './raster-append-v3';
import { appendsResult, changesLayers, requireV3LayerEdit } from './layer-edit-v3';
import { verifyV3CorrectionAssets } from './correction-assets-v3';
import { limits } from '../src/protocol';
import { hash } from './bytes';
import { fail, RoomError } from './errors';

const raster = (schema: V3Schema) => ({ ...schema.raster, assets: new Set(schema.raster.assets.keys()) });

export async function transitionV3(
  room: PaintRoom,
  candidate: Y.Doc,
  before: V3Schema | null,
  next: V3Schema,
  member: MemberRecord,
  body: Record<string, unknown>,
) {
  const record = room.required();
  const puts = await transitionV2(room, candidate, before ? raster(before) : null, raster(next), member, body);
  async function remember(key: string, entry: CorrectionEntry) {
    if (entry.author !== member.id) fail(403, 'invalid-correction-author');
    const storageKey = `op:${record.epoch}:correction:${entry.id}`;
    if (await room.ctx.storage.get<OperationRecord>(storageKey)) fail(409, 'correction-id-reused');
    puts[storageKey] = { author: member.id, fingerprint: await hash(JSON.stringify([key, entry])) };
  }
  if (!before) {
    for (const [key, entry] of next.entries) {
      if (!entry.stack) fail(400, 'invalid-initial-document');
      await remember(key, entry);
    }
  } else if (body.type === 'commit' && (changesLayers(room.doc, candidate) || appendsResult(before, next))) {
    const correction = requireV3LayerEdit(room.doc, candidate, before, next, member, record.revision, body);
    if (correction) await remember(correction.key, correction.entry);
  } else {
    let edit;
    try {
      edit = admitCorrectionTransition(
        before,
        next,
        room.doc.getMap(documentV3CorrectionRoot),
        candidate.getMap(documentV3CorrectionRoot),
        { memberId: member.id, role: member.role, revision: record.revision },
        body.expectedRevision,
      );
    } catch (error) {
      if (error instanceof RoomError) throw error;
      if (error instanceof Error && error.message === 'Correction author mismatch.')
        fail(403, 'invalid-correction-author');
      fail(409, 'correction-conflict');
    }
    if (edit) {
      requireUnchangedRaster(room.doc, candidate);
      await remember(edit.key, edit.entry);
    } else if (body.type === 'commit') {
      requireV3RasterAppend(room.doc, candidate, before, next, member, record.revision, body);
    }
  }
  if ((record.operationCount ?? 0) + Object.keys(puts).length > limits.receipts)
    fail(413, 'operation-history-quota-checkpoint-required');
  await verifyV3CorrectionAssets(room, record, before, next);
  return puts;
}
