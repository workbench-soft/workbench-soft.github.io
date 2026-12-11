import { memberCookie, memberCookieHeader, membershipOrigin } from './machine-member-cookie.ts';
import { PARTICIPANT_LIMIT } from './machine-member-capability.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { AdmissionPeers } from './machine-peer-admission.ts';
import { peerAdmission, peerAdmissionResponse } from './machine-peer-admission.ts';
import { SERVER_TEXT } from './machine-run-notices.ts';

const denied = () => new Response('Membership not authorized', { status: 403 });

export async function membershipResponse(
  request: Request,
  members: RoomMembers,
  peers: AdmissionPeers,
): Promise<Response> {
  if (request.method !== 'POST' || !membershipOrigin(request)) return denied();
  const token = memberCookie(request);
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  if (token !== undefined) {
    const member = await members.authenticate(token);
    if (!member) return denied();
    return peerAdmissionResponse(peerAdmission(peers.sockets(), member)) ?? Response.json(member, { headers });
  }
  const full = peerAdmissionResponse(peerAdmission(peers.sockets()));
  if (full) return full;
  // Public legacy rooms have no established owner. Joining never grants ownership.
  if ((await members.roster()).length >= PARTICIPANT_LIMIT) {
    return new Response(SERVER_TEXT.membershipLimit, { status: 429, headers });
  }
  let issued: Awaited<ReturnType<RoomMembers['issue']>>;
  try {
    issued = await members.issue('editor', undefined, PARTICIPANT_LIMIT);
  } catch (error) {
    if (error instanceof Error && error.message === 'Kinetic room membership limit reached')
      return new Response(SERVER_TEXT.membershipLimit, { status: 429, headers });
    throw error;
  }
  const path = new URL(request.url).pathname.replace(/\/membership$/, '');
  headers.set('Set-Cookie', memberCookieHeader(path, issued.token));
  return Response.json(issued.member, { headers, status: 201 });
}
