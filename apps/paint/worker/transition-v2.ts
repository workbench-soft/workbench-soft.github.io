import * as Y from 'yjs';
import { documentV2Roots as roots } from '../../../src/paint/collaboration/document-v2-types';
import type { PaintRoom } from './room';
import type { MemberRecord, OperationRecord } from './record';
import type { V2Schema } from './schema-v2';
import { fail } from './errors';
import { itemIdentity, checkGuards } from './guards-v2';
import { orderedItems, operationFingerprint } from './operation-v2';
import { limits } from '../src/protocol';

export async function transitionV2(
  room: PaintRoom,
  candidate: Y.Doc,
  before: V2Schema | null,
  next: V2Schema,
  member: MemberRecord,
  body: Record<string, unknown>,
) {
  const record = room.required();
  const puts: Record<string, OperationRecord> = {};
  const requireRevision = () => {
    if (body.expectedRevision !== record.revision) fail(409, 'revision-conflict');
  };
  if (!before) {
    if (next.operations.length || next.layers.some((layer) => layer.createdBy !== member.id || layer.deleted))
      fail(400, 'invalid-initial-document');
    return puts;
  }
  checkGuards(room.doc, body.guards);
  if (JSON.stringify(before.header) !== JSON.stringify(next.header)) fail(409, 'generation-required');
  const oldLayers = room.doc.getMap<Y.Map<unknown>>(roots.layers),
    newLayers = candidate.getMap<Y.Map<unknown>>(roots.layers);
  for (const layer of before.layers) {
    const oldMap = oldLayers.get(layer.id)!,
      newMap = newLayers.get(layer.id);
    if (!newMap || itemIdentity(oldMap._item) !== itemIdentity(newMap._item)) fail(409, 'stable-layer-required');
    for (const key of ['asset', 'createdBy', 'object'])
      if (itemIdentity(oldMap._map.get(key)) !== itemIdentity(newMap._map.get(key))) fail(409, 'immutable-layer-base');
    if (itemIdentity(oldMap._map.get('deleted')) !== itemIdentity(newMap._map.get('deleted'))) requireRevision();
  }
  for (const layer of next.layers)
    if (!oldLayers.has(layer.id) && (layer.createdBy !== member.id || layer.deleted)) fail(403, 'invalid-layer-author');
  const oldOps = orderedItems(room.doc.getArray(roots.raster)),
    newOps = orderedItems(candidate.getArray(roots.raster));
  for (const [id, prior] of oldOps)
    if (newOps.get(id)?.identity !== prior.identity) {
      if (prior.operation.author !== member.id) fail(403, 'peer-operation-protected');
      if (prior.operation.kind === 'result') requireRevision();
    }
  for (const [id, entry] of newOps) {
    if (oldOps.get(id)?.identity === entry.identity) continue;
    const op = entry.operation;
    if (op.author !== member.id) fail(403, 'invalid-operation-author');
    const key = `op:${record.epoch}:${id}`;
    const previous = await room.ctx.storage.get<OperationRecord>(key);
    const fingerprint = await operationFingerprint(op);
    if (previous && (previous.author !== member.id || previous.fingerprint !== fingerprint))
      fail(409, 'immutable-operation');
    if (op.kind === 'result') {
      requireRevision();
      if (!previous && op.basedOnRevision !== record.revision) fail(409, 'revision-conflict');
    }
    if (!previous) puts[key] = { author: member.id, fingerprint };
  }
  if ((record.operationCount ?? 0) + Object.keys(puts).length > limits.receipts)
    fail(413, 'operation-history-quota-checkpoint-required');
  return puts;
}
