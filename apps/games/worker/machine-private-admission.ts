import { memberCookie, memberCookieHeader, membershipOrigin } from './machine-member-cookie.ts';
import type { RoomMembers } from './machine-room-members.ts';
import { privateRoomRoute } from './machine-private-path.ts';
import type { AdmissionPeers } from './machine-peer-admission.ts';
import { peerAdmission, peerAdmissionResponse } from './machine-peer-admission.ts';

const denied = () => new Response('Private room access denied', { status: 403 });

export async function bootstrapPrivateRoom(
  request: Request,
  members: RoomMembers,
): Promise<Response> {
  const path = new URL(request.url).pathname.replace(/\/bootstrap$/, '');
  const route = privateRoomRoute(path);
  if (
    !route ||
    route.action ||
    request.method !== 'POST' ||
    !membershipOrigin(request)
  )
    return denied();
  if ((await members.roster()).length) return new Response('Room already exists', { status: 409 });
  const issued = await members.issue('owner');
  const headers = new Headers({
    'Cache-Control': 'no-store',
    'Set-Cookie': memberCookieHeader(path, issued.token),
  });
  return Response.json({ room: route.room, member: issued.member }, { status: 201, headers });
}

export async function privateMember(request: Request, members: RoomMembers) {
  if (!membershipOrigin(request)) return;
  return members.authenticate(memberCookie(request));
}

export async function privateMembershipResponse(
  request: Request,
  members: RoomMembers,
  peers: AdmissionPeers,
): Promise<Response> {
  if (request.method !== 'POST') return denied();
  const member = await privateMember(request, members);
  if (!member) return denied();
  return (
    peerAdmissionResponse(peerAdmission(peers.sockets(), member)) ??
    Response.json(member, { headers: { 'Cache-Control': 'no-store' } })
  );
}
