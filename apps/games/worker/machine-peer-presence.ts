import {
  PRESENCE,
  PRESENCE_COLOURS,
  PRESENCE_MIN_INTERVAL,
  PRESENCE_TTL,
  emptyClaim,
  parseClientPresence,
  presenceCode,
  type PresenceBroadcast,
  type PresenceClaim,
} from '../src/shared/machine-presence.ts';
import type { Participant } from './machine-member-capability.ts';
import type { Peer } from './machine-peer-access.ts';

type Held = { claim: PresenceClaim; at: number };
// Memory only: presence is ephemeral, never Durable Object storage, and stays out of the 2 KB attachment.
const held = new WeakMap<WebSocket, Held>();
const received = new WeakMap<WebSocket, number>();
const peerOf = (ws: WebSocket) => ws.deserializeAttachment() as Peer | null;

// One seat per participant in join order; the client shows it as a translated player label.
export function peerSeat(sockets: WebSocket[], member?: Participant): number {
  const peers = sockets.map(peerOf);
  const same = member && peers.find((peer) => peer?.seat && peer.member?.participantId === member.participantId);
  if (same?.seat) return same.seat;
  const used = new Set(peers.map((peer) => peer?.seat));
  let seat = 1;
  while (used.has(seat)) seat++;
  return seat;
}

function broadcastOf(peer: Peer, claim: PresenceClaim, at: number): PresenceBroadcast {
  const seat = peer.seat ?? 1;
  const code = presenceCode(peer.member?.participantId ?? peer.id);
  const colorIndex = (seat - 1) % PRESENCE_COLOURS;
  return {
    t: PRESENCE,
    id: peer.id,
    label: seat,
    code,
    colorIndex,
    ...claim,
    expiresAt: at + PRESENCE_TTL,
    ttl: PRESENCE_TTL,
  };
}

export const isPresenceMessage = (msg: { t: string }) => msg.t === PRESENCE;

// Charged before parsing, so a flood of invalid payloads is throttled too.
export function receivePresence(ws: WebSocket, peer: Peer, msg: unknown, now: number) {
  const last = received.get(ws);
  if (last !== undefined && now - last < PRESENCE_MIN_INTERVAL) return;
  received.set(ws, now);
  const parsed = parseClientPresence(msg);
  if (!parsed) return;
  // Viewers MAY show what they look at; only editors hold a drag lease.
  const claim = peer.member?.role === 'viewer' ? { selected: parsed.selected } : parsed;
  if (emptyClaim(claim)) held.delete(ws);
  else held.set(ws, { claim, at: now });
  return broadcastOf(peer, claim, now);
}

export function relayPresence(
  peers: { broadcast(value: unknown, except?: WebSocket): void },
  ws: WebSocket,
  peer: Peer,
  msg: unknown,
  large: boolean,
) {
  const presence = large ? undefined : receivePresence(ws, peer, msg, Date.now());
  if (presence) peers.broadcast(presence, ws);
}

export function activePresences(sockets: WebSocket[], except: WebSocket, now: number): PresenceBroadcast[] {
  const result: PresenceBroadcast[] = [];
  for (const ws of sockets) {
    const entry = held.get(ws);
    const peer = peerOf(ws);
    if (ws === except || !entry || !peer) continue;
    if (now - entry.at >= PRESENCE_TTL) held.delete(ws);
    else result.push(broadcastOf(peer, entry.claim, entry.at));
  }
  return result;
}

export function dropPresence(ws: WebSocket) {
  held.delete(ws);
  received.delete(ws);
}
