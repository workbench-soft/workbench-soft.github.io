import { limits } from '../src/protocol';
import { requireOwner, requireWriter } from './auth';
import { decode, hash, idPattern } from './bytes';
import { exactKeys, object, fail } from './errors';
import type { MemberRecord } from './record';
import type { PaintRoom } from './room';
import type { CommitKind } from './commit-input';
export async function readCommitV2(room: PaintRoom, member: MemberRecord, input: unknown, kind: CommitKind) {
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
  return { body, id: body.id, record, checkpoint, update, fingerprint };
}
