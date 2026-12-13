import { memberCookie, memberCookieHeader, membershipOrigin } from './machine-member-cookie.ts';
import { inviteRole, type PrivateInvites } from './machine-private-invites.ts';
import { privateMember, privateMembershipResponse } from './machine-private-admission.ts';
import type { RoomMembers } from './machine-room-members.ts';
import { readPrivateBody } from './machine-private-body.ts';
import type { AdmissionPeers } from './machine-peer-admission.ts';
import { peerAdmission, peerAdmissionResponse } from './machine-peer-admission.ts';
import { SERVER_TEXT } from './machine-run-notices.ts';

const denied = () => new Response('Private room access denied', { status: 403 });
const noStore = { 'Cache-Control': 'no-store' };

export async function inviteResponse(request: Request, members: RoomMembers, invites: PrivateInvites) {
  if (request.method !== 'POST' || (await privateMember(request, members))?.role !== 'owner') return denied();
  const { role } = await readPrivateBody(request);
  if (!inviteRole(role)) return new Response('Invalid invitation role', { status: 400 });
  const invite = await invites.create(role);
  return invite
    ? Response.json(invite, { status: 201, headers: noStore })
    : new Response('Invitation limit reached', { status: 429 });
}

export async function revokeInvitationsResponse(request: Request, members: RoomMembers, invites: PrivateInvites) {
  if (request.method !== 'POST' || (await privateMember(request, members))?.role !== 'owner') return denied();
  await invites.revokeAll();
  return new Response(null, { status: 204, headers: noStore });
}

export async function joinPrivateRoom(
  request: Request,
  members: RoomMembers,
  invites: PrivateInvites,
  peers: AdmissionPeers,
) {
  if (request.method !== 'POST' || !membershipOrigin(request)) return denied();
  if (memberCookie(request) !== undefined) return privateMembershipResponse(request, members, peers);
  const full = peerAdmissionResponse(peerAdmission(peers.sockets()));
  if (full) return full;
  const { invite } = await readPrivateBody(request);
  let issued;
  try {
    issued = await invites.redeem(invite);
  } catch (error) {
    if (error instanceof Error && error.message === 'Kinetic room membership limit reached')
      return new Response(SERVER_TEXT.participantLimit, { status: 429, headers: noStore });
    throw error;
  }
  if (!issued) return denied();
  const path = new URL(request.url).pathname.replace(/\/membership$/, '');
  const headers = new Headers(noStore);
  headers.set('Set-Cookie', memberCookieHeader(path, issued.token));
  return Response.json(issued.member, { status: 201, headers });
}
