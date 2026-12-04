import * as Y from 'yjs';
import type { PaintRoom } from './room';
import { publicMember, type MemberRecord } from './record';
import { base64, jsonBody } from './bytes';
import { fail, exactKeys } from './errors';
import { requireOwner } from './auth';
import { loadRetained, retainedPrefix, retentionPins } from './generation-storage';
import { deletePrefix } from './storage-batches';
import { validateV2 } from './schema-v2';
export async function generationRecovery(room: PaintRoom, member: MemberRecord, request: Request, suffix: string) {
  const record = room.required();
  if (record.documentVersion !== 2 || !record.initialized) fail(409, 'generation-not-supported');
  const retained = record.retained && record.retained.expiresAt > Date.now() ? record.retained : undefined;
  if (!suffix && request.method === 'GET')
    return Response.json({
      v: 1,
      epoch: record.epoch,
      revision: record.revision,
      retained: retained
        ? [
            {
              epoch: retained.epoch,
              revision: retained.revision,
              expiresAt: retained.expiresAt,
              reason: retained.reason,
              width: retained.width,
              height: retained.height,
              layers: retained.layers,
            },
          ]
        : [],
    });
  if (!/^\/[1-9]\d*$/.test(suffix) || !retained || Number(suffix.slice(1)) !== retained.epoch)
    fail(404, 'generation-not-found');
  if (request.method === 'DELETE') {
    requireOwner(member);
    const body = await jsonBody(request);
    exactKeys(body, ['expectedRevision']);
    if (body.expectedRevision !== record.revision) fail(409, 'revision-conflict');
    const next = structuredClone(record);
    delete next.retained;
    retentionPins(next);
    await room.save(next);
    await deletePrefix(room.ctx.storage, retainedPrefix(retained.epoch));
    await room.schedule();
    return new Response(null, { status: 204 });
  }
  if (request.method !== 'GET') fail(405, 'method-not-allowed');
  const doc = await loadRetained(room.ctx.storage, retained);
  try {
    validateV2(doc, record.assets, retained.epoch);
    return Response.json({
      v: 1,
      type: 'state',
      room: record.room,
      name: record.name,
      member: publicMember(member),
      revision: retained.revision,
      documentVersion: 2,
      epoch: retained.epoch,
      update: base64(Y.encodeStateAsUpdate(doc)),
      durable: true,
      participants: [],
    });
  } finally {
    doc.destroy();
  }
}
