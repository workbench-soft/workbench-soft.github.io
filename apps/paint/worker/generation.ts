import * as Y from 'yjs';
import type { PaintRoom } from './room';
import type { MemberRecord, Receipt } from './record';
import { limits, type Ack, type GenerationReason } from '../src/protocol';
import { documentV2Limits } from '../../../src/paint/collaboration/document-v2-types';
import { requireWriter, requireOwner, activeMember } from './auth';
import { decode, hash, idPattern } from './bytes';
import { exactKeys, object, fail, RoomError } from './errors';
import { validateV2 } from './schema-v2';
import { assetKey, assetMatches } from './assets';
import { verifyCheckpoint } from './generation-verify';
import { storeGeneration, retentionPins } from './generation-storage';
import { limitCommit } from './rate';

export async function generation(room: PaintRoom, member: MemberRecord, input: unknown): Promise<Ack> {
  requireWriter(member);
  const record = room.required(),
    body = object(input);
  exactKeys(body, ['v', 'id', 'expectedEpoch', 'expectedRevision', 'update', 'reason', 'retainPrevious']);
  if (record.documentVersion !== 2 || !record.initialized) fail(409, 'generation-not-supported');
  if (
    body.v !== 1 ||
    typeof body.id !== 'string' ||
    !idPattern.test(body.id) ||
    !['resize', 'checkpoint', 'restore'].includes(body.reason as string) ||
    (body.retainPrevious !== undefined && typeof body.retainPrevious !== 'boolean')
  )
    fail(400, 'invalid-generation');
  if (body.reason === 'checkpoint' || body.retainPrevious === false) requireOwner(member);
  const update = decode(body.update, limits.documentBytes);
  const fingerprint = await hash(
    JSON.stringify([
      body.expectedEpoch,
      body.expectedRevision,
      body.reason,
      body.retainPrevious ?? true,
      await hash(update),
    ]),
  );
  const key = `generation:${member.id}:${body.id}`;
  const previous = await room.ctx.storage.get<Receipt>(key);
  if (previous) {
    if (previous.fingerprint !== fingerprint) fail(409, 'id-reused');
    return { v: 1, type: 'ack', id: body.id, revision: previous.revision, epoch: previous.epoch, durable: true };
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
    const next = structuredClone(record),
      archive = body.retainPrevious === false ? null : Y.encodeStateAsUpdate(room.doc);
    next.epoch = record.epoch! + 1;
    next.revision++;
    next.updatedAt = Date.now();
    next.receipts = 0;
    next.operationCount = 0;
    next.epochAssets = [...schema.assets];
    next.retained = archive
      ? {
          epoch: record.epoch!,
          revision: record.revision,
          assets: [...before.assets],
          expiresAt: Date.now() + documentV2Limits.retentionMs,
          bytes: archive.length,
          chunks: Math.ceil(archive.length / (64 * 1024)),
          reason: body.reason as GenerationReason,
          width: before.header.width,
          height: before.header.height,
          layers: before.layers.filter((layer) => !layer.deleted).length,
        }
      : undefined;
    next.generationReceipts = [...(record.generationReceipts ?? []), key].slice(-documentV2Limits.generationReceipts);
    retentionPins(next);
    if (
      Object.values(next.assets)
        .filter((asset) => asset.pinned)
        .reduce((sum, asset) => sum + asset.bytes, 0) >
      documentV2Limits.roomAssetBytes - documentV2Limits.stagedAssetBytes
    )
      fail(413, 'retained-generation-quota');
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
      id: body.id,
      epoch: next.epoch,
      revision: next.revision,
      documentVersion: 2,
      reason: body.reason as GenerationReason,
      durable: true,
    });
    await room.schedule();
    return { v: 1, type: 'ack', id: body.id, epoch: next.epoch, revision: next.revision, durable: true };
  } catch (error) {
    if (room.doc !== candidate) candidate.destroy();
    if (error instanceof RoomError) throw error;
    if (error instanceof TypeError || error instanceof RangeError || error instanceof SyntaxError)
      fail(400, 'malformed-document');
    throw error;
  }
}
