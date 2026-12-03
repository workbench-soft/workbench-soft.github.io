import { memberCookie, memberCookieHeader, membershipOrigin } from './machine-member-cookie.ts';
import { MEMBER_LIMIT } from './machine-member-capability.ts';
import type { RoomMembers } from './machine-room-members.ts';

const denied = () => new Response('Membership not authorized', { status: 403 });

export async function membershipResponse(request: Request, members: RoomMembers): Promise<Response> {
  if (request.method !== 'POST' || !membershipOrigin(request)) return denied();
  const token = memberCookie(request);
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  if (token !== undefined) {
    const member = await members.authenticate(token);
    return member ? Response.json(member, { headers }) : denied();
  }
  // Public legacy rooms have no established owner. Joining never grants ownership.
  if ((await members.roster()).length >= MEMBER_LIMIT) {
    return new Response('Room membership limit reached', { status: 429, headers });
  }
  const issued = await members.issue('editor');
  const path = new URL(request.url).pathname.replace(/\/membership$/, '');
  headers.set('Set-Cookie', memberCookieHeader(path, issued.token));
  return Response.json(issued.member, { headers, status: 201 });
}
