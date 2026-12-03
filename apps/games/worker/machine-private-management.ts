import { privateMember } from './machine-private-admission.ts';
import type { RoomMembers } from './machine-room-members.ts';
import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { readPrivateBody } from './machine-private-body.ts';

const denied = () => new Response('Private room access denied', { status: 403 });
const headers = { 'Cache-Control': 'no-store' };

export async function rosterResponse(request: Request, members: RoomMembers) {
  if (request.method !== 'POST' || (await privateMember(request, members))?.role !== 'owner') return denied();
  return Response.json(await members.roster(), { headers });
}

export async function revokeResponse(
  request: Request,
  members: RoomMembers,
  disconnect: (participantId: string) => void,
) {
  if (request.method !== 'POST' || (await privateMember(request, members))?.role !== 'owner') return denied();
  const { participantId } = await readPrivateBody(request);
  if (!isCommandId(participantId)) return new Response('Invalid participant', { status: 400, headers });
  if (!(await members.revoke(participantId))) {
    return new Response('Participant cannot be revoked', { status: 404, headers });
  }
  disconnect(participantId);
  return new Response(null, { status: 204, headers });
}
