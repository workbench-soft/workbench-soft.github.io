import type { PaintRoom } from './room';
import { hash, jsonBody, tokenPattern, roomPattern } from './bytes';
import { activeMember } from './auth';
import { exactKeys, fail } from './errors';
import { freshRecord, type MemberRecord } from './record';
const day = 24 * 60 * 60 * 1000;
export async function reserve(room: PaintRoom, request: Request) {
  const body = await jsonBody(request);
  exactKeys(body, ['v', 'room', 'token', 'name', 'documentVersion']);
  if (
    body.v !== 1 ||
    (body.documentVersion !== undefined && ![1, 2, 3].includes(body.documentVersion as number)) ||
    typeof body.room !== 'string' ||
    !roomPattern.test(body.room) ||
    typeof body.token !== 'string' ||
    !tokenPattern.test(body.token) ||
    typeof body.name !== 'string' ||
    !body.name.trim() ||
    body.name.length > 120 ||
    [...body.name].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)
  )
    fail(400, 'invalid-reservation');
  if ((body.documentVersion === 3) !== (request.headers.get('X-Paint-Document-Version') === '3'))
    fail(409, 'document-version-conflict');
  const digest = await hash(body.token);
  if (room.record) {
    const owner = room.record.members.find(
      (member) => member.hash === digest && member.role === 'owner' && activeMember(room.record, member.id),
    );
    if (!owner || room.record.deleted) fail(409, 'room-unavailable');
    if ((room.record.documentVersion ?? 1) !== (body.documentVersion ?? 1)) fail(409, 'document-version-conflict');
    return room.info(owner);
  }
  if (body.documentVersion === 3 && room.env.PAINT_ENABLE_V3 !== 'true') fail(409, 'document-version-not-enabled');
  const owner: MemberRecord = {
    id: crypto.randomUUID(),
    role: 'owner',
    hash: digest,
    expiresAt: Date.now() + 365 * day,
  };
  await room.save(
    freshRecord(body.room, body.name.trim(), owner, (body.documentVersion as 1 | 2 | 3 | undefined) ?? 1),
  );
  await room.schedule();
  return room.info(owner, 201);
}
