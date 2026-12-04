import type { PaintRoom } from './room';
import { jsonBody, idPattern } from './bytes';
import { requireOwner } from './auth';
import { exactKeys, fail } from './errors';
import { publicMember, type MemberRecord } from './record';
export { reserve } from './room-reservation';
export { join } from './room-join';
export { createInvite, revokeInvite } from './invitations';
const day = 24 * 60 * 60 * 1000;
export async function manageMember(room: PaintRoom, request: Request, owner: MemberRecord, id: string) {
  requireOwner(owner);
  if (!idPattern.test(id) || id === owner.id) fail(400, 'invalid-member');
  const next = structuredClone(room.required());
  const member = next.members.find((value) => value.id === id);
  if (!member) fail(404, 'member-not-found');
  if (request.method === 'DELETE') next.members = next.members.filter((value) => value.id !== id);
  else {
    const body = await jsonBody(request);
    exactKeys(body, ['role', 'expiresAt']);
    if (
      (body.role !== 'editor' && body.role !== 'viewer') ||
      !Number.isSafeInteger(body.expiresAt) ||
      (body.expiresAt as number) <= Date.now() ||
      (body.expiresAt as number) > Date.now() + 30 * day
    )
      fail(400, 'invalid-membership');
    member.role = body.role;
    member.expiresAt = body.expiresAt as number;
  }
  next.tickets = next.tickets.filter((ticket) => ticket.memberId !== id);
  await room.save(next);
  room.peers.revoke(id);
  await room.schedule();
  return request.method === 'DELETE' ? new Response(null, { status: 204 }) : Response.json(publicMember(member));
}
