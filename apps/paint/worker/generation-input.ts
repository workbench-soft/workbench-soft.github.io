import type { PaintRoom } from './room';
import type { MemberRecord } from './record';
import { limits } from '../src/protocol';
import { requireWriter, requireOwner } from './auth';
import { decode, hash, idPattern } from './bytes';
import { exactKeys, object, fail } from './errors';
import { generationEnabled } from './generation-version';
export async function readGeneration(room: PaintRoom, member: MemberRecord, input: unknown) {
  requireWriter(member);
  const record = room.required(),
    body = object(input);
  exactKeys(body, ['v', 'id', 'expectedEpoch', 'expectedRevision', 'update', 'reason', 'retainPrevious']);
  if (!record.initialized || !generationEnabled(room, record.documentVersion)) fail(409, 'generation-not-supported');
  if (record.documentVersion === 3 && body.reason !== 'checkpoint' && body.reason !== 'restore')
    fail(409, 'generation-not-supported');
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
  return { record, body, id: body.id, update, fingerprint, key };
}
