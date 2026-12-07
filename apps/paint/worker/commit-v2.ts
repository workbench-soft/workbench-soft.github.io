import * as Y from 'yjs';
import { limits, type Ack } from '../src/protocol';
import { commitV2Record } from './commit-v2-record';
import { activeMember } from './auth';
import { base64 } from './bytes';
import { fail, RoomError } from './errors';
import type { PaintRoom } from './room';
import type { MemberRecord } from './record';
import { admitVersionedCommit } from './versioned-commit-schema';
import { limitCommit } from './rate';
import { assetKey, assetMatches } from './assets';
import { receiptKey } from './store';

import { readCommitV2 } from './commit-v2-input';
import type { CommitKind } from './commit-input';

export async function commitV2(room: PaintRoom, member: MemberRecord, input: unknown, kind: CommitKind): Promise<Ack> {
  const { body, id, record, checkpoint, update, fingerprint } = await readCommitV2(room, member, input, kind);
  const previous = await room.store.receipt(member.id, id, record.epoch);
  if (previous) {
    if (previous.fingerprint !== fingerprint) fail(409, 'id-reused');
    return { v: 1, type: 'ack', id: id, revision: previous.revision, epoch: previous.epoch, durable: true };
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
      const current = Y.encodeStateAsUpdate(room.doc);
      Y.applyUpdate(candidate, current);
      if (!checkpoint) Y.applyUpdate(candidate, update);
      if (record.documentVersion === 3 && kind === 'commit') {
        const next = Y.encodeStateAsUpdate(candidate);
        if (next.length === current.length && next.every((byte, index) => byte === current[index]))
          fail(409, 'empty-versioned-commit');
      }
    } catch (error) {
      if (error instanceof RoomError) throw error;
      fail(400, 'malformed-document');
    }
    const { schema, before, puts } = await admitVersionedCommit(room, candidate, member, body);
    for (const digest of schema.assets)
      if (!before?.assets.has(digest))
        if (
          !assetMatches(await room.env.PAINT_ASSETS.head(assetKey(record.room, digest)), record.assets[digest], digest)
        )
          fail(503, 'asset-integrity');
    const next = commitV2Record(record, schema, Object.keys(puts).length);
    if (!activeMember(room.record, member.id)) fail(403, 'access-denied');
    const receipt = { fingerprint, revision: next.revision, epoch: next.epoch };
    try {
      await room.store.commit(
        record,
        next,
        candidate,
        update,
        receiptKey(member.id, id, record.epoch),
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
        id: id,
        epoch: next.epoch,
        revision: next.revision,
        update: checkpoint ? base64(update) : (body.update as string),
        durable: true,
      });
    return { v: 1, type: 'ack', id: id, epoch: next.epoch, revision: next.revision, durable: true };
  } catch (error) {
    if (room.doc !== candidate) candidate.destroy();
    if (error instanceof RoomError) throw error;
    if (error instanceof RangeError || error instanceof TypeError || error instanceof SyntaxError)
      fail(400, 'malformed-document');
    throw error;
  }
}
