import { privateMember } from './machine-private-admission.ts';
import { readPrivateBody } from './machine-private-body.ts';
import type { PrivateInvites } from './machine-private-invites.ts';
import type { RoomMembers } from './machine-room-members.ts';

const noStore = { 'Cache-Control': 'no-store' };
const denied = () => new Response('Private room access denied', { status: 403, headers: noStore });

async function owner(request: Request, members: RoomMembers) {
  return request.method === 'POST' && (await privateMember(request, members))?.role === 'owner';
}

// Owners see unused invitations without their secret tokens.
export async function invitationsResponse(request: Request, members: RoomMembers, invites: PrivateInvites) {
  if (!(await owner(request, members))) return denied();
  return Response.json(await invites.list(), { headers: noStore });
}

// Cancel one unused invitation; other invitations and existing participants stay.
export async function cancelInvitationResponse(request: Request, members: RoomMembers, invites: PrivateInvites) {
  if (!(await owner(request, members))) return denied();
  const { id } = await readPrivateBody(request);
  return (await invites.cancel(id))
    ? new Response(null, { status: 204, headers: noStore })
    : new Response('Invitation not found or already used', { status: 404, headers: noStore });
}
