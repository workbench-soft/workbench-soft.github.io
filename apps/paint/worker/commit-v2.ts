import * as Y from 'yjs';
import { limits, type Ack } from '../src/protocol';
import { documentV2Limits } from '../../../src/paint/collaboration/document-v2-types';
import { requireOwner, requireWriter, activeMember } from './auth';
import { base64, decode, hash, idPattern } from './bytes';
import { exactKeys, object, fail, RoomError } from './errors';
import type { PaintRoom } from './room';
import type { MemberRecord } from './record';
import { validateV2 } from './schema-v2';
import { transitionV2 } from './transition-v2';
import { limitCommit } from './rate';
import { assetKey, assetMatches } from './assets';
import { receiptKey } from './store';

export async function commitV2(
  room: PaintRoom,
  member: MemberRecord,
  input: unknown,
  kind: 'initialize' | 'commit' | 'checkpoint',
): Promise<Ack> {
  requireWriter(member);
  if (kind !== 'commit') requireOwner(member);
  const body = object(input),
    record = room.required();
  exactKeys(
    body,
    kind === 'commit'
      ? ['v', 'type', 'id', 'update', 'epoch', 'expectedRevision', 'guards']
      : ['v', 'id', 'update', 'epoch', 'expectedRevision'],
  );
  if (
    body.v !== 1 ||
    typeof body.id !== 'string' ||
    !idPattern.test(body.id) ||
    (kind === 'commit' && body.type !== 'commit')
  )
    fail(400, 'invalid-commit');
  if (body.epoch !== record.epoch) fail(409, 'epoch-changed');
  const checkpoint = kind === 'checkpoint';
  if (checkpoint && body.update !== undefined) fail(400, 'checkpoint-cannot-replace-document');
  const update = checkpoint
    ? new Uint8Array([0, 0])
    : decode(body.update, kind === 'initialize' ? limits.documentBytes : limits.updateBytes);
  const fingerprint = await hash(
    JSON.stringify([kind, body.epoch, body.expectedRevision, body.guards, await hash(update)]),
  );
  const previous = await room.store.receipt(member.id, body.id, record.epoch);
  if (previous) {
    if (previous.fingerprint !== fingerprint) fail(409, 'id-reused');
    return { v: 1, type: 'ack', id: body.id, revision: previous.revision, epoch: previous.epoch, durable: true };
  }
  await limitCommit(room.ctx.storage, member.id, update.length);
  if (record.receipts >= limits.receipts) fail(413, 'receipt-quota-checkpoint-required');
  if (kind === 'initialize' ? record.initialized : !record.initialized)
    fail(409, kind === 'initialize' ? 'already-initialized' : 'not-initialized');
  if ((checkpoint || body.expectedRevision !== undefined) && body.expectedRevision !== record.revision)
    fail(409, 'revision-conflict');
  const candidate = new Y.Doc();
  try {
    try {
      Y.applyUpdate(candidate, Y.encodeStateAsUpdate(room.doc));
      if (!checkpoint) Y.applyUpdate(candidate, update);
    } catch {
      fail(400, 'malformed-document');
    }
    const schema = validateV2(candidate, record.assets, record.epoch!);
    const before = record.initialized ? validateV2(room.doc, record.assets, record.epoch!) : null;
    const puts = await transitionV2(room, candidate, before, schema, member, body);
    for (const digest of schema.assets)
      if (!before?.assets.has(digest))
        if (
          !assetMatches(await room.env.PAINT_ASSETS.head(assetKey(record.room, digest)), record.assets[digest], digest)
        )
          fail(503, 'asset-integrity');
    const next = structuredClone(record);
    next.initialized = true;
    next.revision++;
    next.receipts++;
    next.updatedAt = Date.now();
    next.operationCount = (record.operationCount ?? 0) + Object.keys(puts).length;
    next.epochAssets = [...new Set([...(record.epochAssets ?? []), ...schema.assets])];
    for (const digest of schema.assets) next.assets[digest].pinned = true;
    if (
      Object.values(next.assets)
        .filter((asset) => asset.pinned)
        .reduce((sum, asset) => sum + asset.bytes, 0) >
      documentV2Limits.roomAssetBytes - documentV2Limits.stagedAssetBytes
    )
      fail(413, 'history-quota-checkpoint-required');
    if (!activeMember(room.record, member.id)) fail(403, 'access-denied');
    const receipt = { fingerprint, revision: next.revision, epoch: next.epoch };
    try {
      await room.store.commit(
        record,
        next,
        candidate,
        update,
        receiptKey(member.id, body.id, record.epoch),
        receipt,
        checkpoint,
        { put: puts },
      );
    } catch (error) {
      await room.reload();
      throw error;
    }
    room.doc.destroy();
    room.doc = candidate;
    room.record = next;
    if (kind !== 'initialize')
      room.peers.broadcast({
        v: 1,
        type: 'update',
        id: body.id,
        epoch: next.epoch,
        revision: next.revision,
        update: checkpoint ? base64(update) : (body.update as string),
        durable: true,
      });
    return { v: 1, type: 'ack', id: body.id, epoch: next.epoch, revision: next.revision, durable: true };
  } catch (error) {
    if (room.doc !== candidate) candidate.destroy();
    if (error instanceof RoomError) throw error;
    if (error instanceof RangeError || error instanceof TypeError || error instanceof SyntaxError)
      fail(400, 'malformed-document');
    throw error;
  }
}
