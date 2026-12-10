import { HEARTBEAT_VERSION } from '../src/shared/machine-heartbeat.ts';
import type { Participant } from './machine-member-capability.ts';
import type { Peer } from './machine-peer-access.ts';
import { activePresences, peerSeat } from './machine-peer-presence.ts';

// Welcome first, then the live claims of others, so a late joiner sees who holds what.
export function welcomePeer(
  ctx: DurableObjectState,
  sockets: WebSocket[],
  server: WebSocket,
  member?: Participant,
  frameAck = false,
) {
  const seat = peerSeat(sockets, member);
  ctx.acceptWebSocket(server);
  const id = crypto.randomUUID();
  const frameWindow = frameAck ? { sent: 0, acknowledged: 0 } : undefined;
  server.serializeAttachment({ id, last: 0, cursor: 0, member, frameWindow, seat } satisfies Peer);
  server.send(JSON.stringify({ t: 'welcome', id, member, frameAck, heartbeat: HEARTBEAT_VERSION }));
  for (const presence of activePresences(sockets, server, Date.now())) server.send(JSON.stringify(presence));
}
