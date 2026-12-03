import { memberCookie, memberCookieHeader, membershipOrigin } from './machine-member-cookie.ts';
import { MEMBER_LIMIT, type Participant } from './machine-member-capability.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { MachinePeers } from './machine-peers.ts';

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

export async function admitRoomSocket(
  request: Request,
  members: RoomMembers,
  peers: MachinePeers,
  sendState: (ws: WebSocket) => void,
): Promise<Response> {
  let member: Participant | undefined;
  const token = memberCookie(request);
  if (token !== undefined) {
    if (!membershipOrigin(request)) return denied();
    member = await members.authenticate(token);
    if (!member) return denied();
  }
  if (peers.sockets().length >= 12) return new Response('Room full', { status: 429 });
  const [client, server] = Object.values(new WebSocketPair());
  peers.accept(server, member);
  sendState(server);
  peers.announce();
  return new Response(null, { status: 101, webSocket: client });
}
