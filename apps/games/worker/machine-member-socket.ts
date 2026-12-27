import { nativeMember } from './machine-native-member.ts';
import { memberCookie, membershipOrigin } from './machine-member-cookie.ts';
import type { Participant } from './machine-member-capability.ts';
import type { RoomMembers } from './machine-room-members.ts';
import { privateRoomRoute } from './machine-private-path.ts';
import type { MachinePeers } from './machine-peers.ts';
import { peerAdmission, peerAdmissionResponse } from './machine-peer-admission.ts';
import { roomEvent } from './kinetic-room-telemetry.ts';

function rejected(peers: MachinePeers, reason: string, response: Response) {
  roomEvent(peers, 'socket_reject', { reason, status: response.status, sockets: peers.sockets().length });
  return response;
}

export async function admitRoomSocket(
  request: Request,
  members: RoomMembers,
  peers: MachinePeers,
  sendState: (ws: WebSocket) => void,
): Promise<Response> {
  let member: Participant | undefined;
  const denied = () => rejected(peers, 'membership', new Response('Membership not authorized', { status: 403 }));
  const native = nativeMember(request);
  if (!native && request.headers.get('Sec-WebSocket-Protocol')?.includes('kinetic.v1')) return denied();
  const token = memberCookie(request);
  if (token !== undefined) {
    if (!membershipOrigin(request)) return denied();
    member = await members.authenticate(token);
    if (!member) return denied();
  }
  if (privateRoomRoute(new URL(request.url).pathname) && !member) return denied();
  const limit = peerAdmission(peers.sockets(), member);
  const full = peerAdmissionResponse(limit);
  if (full) return rejected(peers, limit ?? 'full', full);
  const [client, server] = Object.values(new WebSocketPair());
  const frameAck = new URL(request.url).searchParams.get('frameAck') === '1';
  peers.accept(server, member, frameAck);
  roomEvent(peers, 'socket_join', { member: !!member, frameAck, sockets: peers.sockets().length });
  sendState(server);
  peers.announce();
  const headers = native ? { 'Sec-WebSocket-Protocol': 'kinetic.v1' } : undefined;
  return new Response(null, { status: 101, webSocket: client, headers });
}
