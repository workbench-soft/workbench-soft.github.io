import * as Y from 'yjs';
import { limits, type Ack } from '../src/protocol';
import { requireOwner, requireWriter, activeMember } from './auth';
import { base64, decode, hash, idPattern } from './bytes';
import { exactKeys, fail, object, RoomError } from './errors';
import type { MemberRecord } from './record';
import type { PaintRoom } from './room';
import { validateDocument, validateTransition } from './schema';
import { limitCommit } from './rate';
import { assetKey, assetMatches } from './assets';
import { commitV2 } from './commit-v2';

export async function commit(
  room: PaintRoom,
  member: MemberRecord,
  input: unknown,
  kind: 'initialize' | 'commit' | 'checkpoint',
): Promise<Ack> {
  if (room.required().documentVersion === 2) return commitV2(room, member, input, kind);
  requireWriter(member);
  if (kind !== 'commit') requireOwner(member);
  const body = object(input);
  exactKeys(
    body,
    kind === 'commit' ? ['v', 'type', 'id', 'update', 'expectedRevision'] : ['v', 'id', 'update', 'expectedRevision'],
  );
  if (
    body.v !== 1 ||
    typeof body.id !== 'string' ||
    !idPattern.test(body.id) ||
    (kind === 'commit' && body.type !== 'commit')
  )
    fail(400, 'invalid-commit');
  const record = room.required();
  const checkpoint = kind === 'checkpoint';
  const update = checkpoint
    ? new Uint8Array([0, 0])
    : decode(body.update, kind === 'initialize' ? limits.documentBytes : limits.updateBytes);
  if (checkpoint && body.update !== undefined) fail(400, 'checkpoint-cannot-replace-document');
  const fingerprint = await hash(kind + ':' + String(body.expectedRevision ?? '') + ':' + (await hash(update)));
  const previous = await room.store.receipt(member.id, body.id);
  if (previous) {
    if (previous.fingerprint !== fingerprint) fail(409, 'id-reused');
    return { v: 1, type: 'ack', id: body.id, revision: previous.revision, durable: true };
  }
  await limitCommit(room.ctx.storage, member.id, update.length);
  if (record.receipts >= limits.receipts) fail(413, 'receipt-quota-export-required');
  if (kind === 'initialize' && record.initialized) fail(409, 'already-initialized');
  if (kind !== 'initialize' && !record.initialized) fail(409, 'not-initialized');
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
    const schema = validateDocument(candidate, record.assets);
    if (record.initialized) validateTransition(validateDocument(room.doc, record.assets), schema);
    else
      for (const digest of schema.assets) {
        if (
          !assetMatches(await room.env.PAINT_ASSETS.head(assetKey(record.room, digest)), record.assets[digest], digest)
        )
          fail(503, 'asset-integrity');
      }
    if (!activeMember(room.record, member.id)) fail(403, 'access-denied');
    const next = structuredClone(record);
    next.initialized = true;
    next.revision++;
    next.receipts++;
    next.updatedAt = Date.now();
    for (const digest of schema.assets) next.assets[digest].pinned = true;
    const receipt = { fingerprint, revision: next.revision };
    try {
      await room.store.commit(
        record,
        next,
        candidate,
        update,
        'receipt:' + member.id + ':' + body.id,
        receipt,
        checkpoint,
      );
    } catch (error) {
      await room.reload();
      throw error;
    }
    room.doc.destroy();
    room.doc = candidate;
    room.record = next;
    const ack: Ack = { v: 1, type: 'ack', id: body.id, revision: next.revision, durable: true };
    if (kind !== 'initialize')
      room.peers.broadcast({
        v: 1,
        type: 'update',
        id: body.id,
        revision: next.revision,
        update: checkpoint ? base64(update) : (body.update as string),
        durable: true,
      });
    return ack;
  } catch (error) {
    if (room.doc !== candidate) candidate.destroy();
    if (error instanceof RoomError) throw error;
    if (error instanceof RangeError || error instanceof TypeError || error instanceof SyntaxError)
      fail(400, 'malformed-document');
    throw error;
  }
}
