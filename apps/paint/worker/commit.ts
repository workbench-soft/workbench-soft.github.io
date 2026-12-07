import * as Y from 'yjs';
import { limits, type Ack } from '../src/protocol';
import { activeMember } from './auth';
import { base64 } from './bytes';
import { fail, RoomError } from './errors';
import type { MemberRecord } from './record';
import type { PaintRoom } from './room';
import { validateDocument, validateTransition } from './schema';
import { limitCommit } from './rate';
import { assetKey, assetMatches } from './assets';
import { commitV2 } from './commit-v2';

import { readCommit } from './commit-input';
import type { CommitKind } from './commit-input';

export async function commit(room: PaintRoom, member: MemberRecord, input: unknown, kind: CommitKind): Promise<Ack> {
  if ((room.required().documentVersion ?? 1) >= 2) return commitV2(room, member, input, kind);
  const { body, id, record, checkpoint, update, fingerprint } = await readCommit(room, member, input, kind);
  const previous = await room.store.receipt(member.id, id);
  if (previous) {
    if (previous.fingerprint !== fingerprint) fail(409, 'id-reused');
    return { v: 1, type: 'ack', id: id, revision: previous.revision, durable: true };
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
      await room.store.commit(record, next, candidate, update, 'receipt:' + member.id + ':' + id, receipt, checkpoint);
    } catch (error) {
      await room.reload();
      throw error;
    }
    room.doc.destroy();
    room.doc = candidate;
    room.record = next;
    const ack: Ack = { v: 1, type: 'ack', id: id, revision: next.revision, durable: true };
    if (kind !== 'initialize')
      room.peers.broadcast({
        v: 1,
        type: 'update',
        id: id,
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
