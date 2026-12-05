import { limits } from '../src/protocol';
import { requireOwner, requireWriter } from './auth';
import { decode, hash, idPattern } from './bytes';
import { exactKeys, object, fail } from './errors';
import type { MemberRecord } from './record';
import type { PaintRoom } from './room';
export type CommitKind = 'initialize' | 'commit' | 'checkpoint';
export async function readCommit(room: PaintRoom, member: MemberRecord, input: unknown, kind: CommitKind) {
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
  return { body, id: body.id, record, checkpoint, update, fingerprint };
}
