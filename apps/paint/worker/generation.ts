import * as Y from 'yjs';
import type { PaintRoom } from './room';
import type { MemberRecord, Receipt } from './record';
import type { Ack, GenerationReason } from '../src/protocol';
import { activeMember } from './auth';
import { fail, RoomError } from './errors';
import { validateV2 } from './schema-v2';
import { assetKey, assetMatches } from './assets';
import { verifyCheckpoint } from './generation-verify';
import { storeGeneration } from './generation-storage';
import { limitCommit } from './rate';

import { readGeneration } from './generation-input';
import { generationRecord } from './generation-record';

export async function generation(room: PaintRoom, member: MemberRecord, input: unknown): Promise<Ack> {
  const { record, body, id, update, fingerprint, key } = await readGeneration(room, member, input);
  const previous = await room.ctx.storage.get<Receipt>(key);
  if (previous) {
    if (previous.fingerprint !== fingerprint) fail(409, 'id-reused');
    return { v: 1, type: 'ack', id: id, revision: previous.revision, epoch: previous.epoch, durable: true };
  }
  if (body.expectedEpoch !== record.epoch) fail(409, 'epoch-changed');
  if (body.expectedRevision !== record.revision) fail(409, 'revision-conflict');
  await limitCommit(room.ctx.storage, member.id, update.length);
  const candidate = new Y.Doc();
  try {
    try {
      Y.applyUpdate(candidate, update);
    } catch {
      fail(400, 'malformed-document');
    }
    const schema = validateV2(candidate, record.assets, record.epoch! + 1),
      before = validateV2(room.doc, record.assets, record.epoch!);
    if (schema.operations.length || schema.layers.some((layer) => layer.deleted) || update.length > 512 * 1024)
      fail(400, 'fresh-generation-required');
    for (const layer of schema.layers)
      if (
        layer.createdBy !== member.id &&
        !before.layers.some((old) => old.id === layer.id && old.createdBy === layer.createdBy)
      )
        fail(403, 'invalid-layer-author');
    for (const digest of schema.assets)
      if (!assetMatches(await room.env.PAINT_ASSETS.head(assetKey(record.room, digest)), record.assets[digest], digest))
        fail(503, 'asset-integrity');
    if (body.reason === 'checkpoint') await verifyCheckpoint(room, before, schema);
    if (!activeMember(room.record, member.id)) fail(403, 'access-denied');
    const archive = body.retainPrevious === false ? null : Y.encodeStateAsUpdate(room.doc);
    const next = generationRecord(record, before, schema, archive, key, body.reason as GenerationReason);
    const receipt = { fingerprint, epoch: next.epoch, revision: next.revision };
    try {
      await room.store.commit(record, next, candidate, new Uint8Array([0, 0]), key, receipt, true, {
        prepare: (txn) => storeGeneration(txn, record, next, archive),
      });
    } catch (error) {
      await room.reload();
      throw error;
    }
    room.doc.destroy();
    room.doc = candidate;
    room.record = next;
    room.peers.clearPresence();
    room.peers.broadcast({
      v: 1,
      type: 'generation',
      id: id,
      epoch: next.epoch,
      revision: next.revision,
      documentVersion: 2,
      reason: body.reason as GenerationReason,
      durable: true,
    });
    await room.schedule();
    return { v: 1, type: 'ack', id: id, epoch: next.epoch, revision: next.revision, durable: true };
  } catch (error) {
    if (room.doc !== candidate) candidate.destroy();
    if (error instanceof RoomError) throw error;
    if (error instanceof TypeError || error instanceof RangeError || error instanceof SyntaxError)
      fail(400, 'malformed-document');
    throw error;
  }
}
