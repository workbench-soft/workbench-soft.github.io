import { socketProtocol, limits } from '../src/protocol';
import { hash, token, tokenPattern } from './bytes';
import { activeMember } from './auth';
import { fail } from './errors';
import type { PaintRoom } from './room';
import type { MemberRecord } from './record';

export async function issueTicket(room: PaintRoom, request: Request, member: MemberRecord) {
  const next = structuredClone(room.required());
  if (!next.initialized) fail(409, 'not-initialized');
  next.tickets = next.tickets.filter((value) => value.expiresAt > Date.now());
  if (next.tickets.length >= limits.peers * 2) fail(429, 'ticket-quota');
  const raw = token();
  const expiresAt = Math.min(Date.now() + 30_000, member.expiresAt);
  next.tickets.push({ hash: await hash(raw), memberId: member.id, origin: request.headers.get('Origin')!, expiresAt });
  await room.save(next);
  return Response.json({ v: 1, ticket: raw, expiresAt });
}
export async function admitSocket(room: PaintRoom, request: Request) {
  if (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket')
    fail(426, 'expected-websocket');
  const protocol = room.required().documentVersion === 3 ? 'paint.v3' : socketProtocol;
  const protocols = (request.headers.get('Sec-WebSocket-Protocol') ?? '').split(',').map((value) => value.trim());
  if (
    protocols.length !== 2 ||
    protocols[0] !== protocol ||
    !protocols[1].startsWith('ticket.') ||
    !tokenPattern.test(protocols[1].slice(7))
  )
    fail(403, 'access-denied');
  const next = structuredClone(room.required());
  const digest = await hash(protocols[1].slice(7));
  const ticket = next.tickets.find(
    (value) => value.hash === digest && value.expiresAt > Date.now() && value.origin === request.headers.get('Origin'),
  );
  const member = ticket && activeMember(next, ticket.memberId);
  if (!ticket || !member || !next.initialized) fail(403, 'access-denied');
  if (room.ctx.getWebSockets().length >= limits.peers) fail(429, 'room-full');
  next.tickets = next.tickets.filter((value) => value.hash !== digest);
  await room.save(next);
  const [client, server] = Object.values(new WebSocketPair());
  room.peers.accept(server, member);
  server.send(JSON.stringify(room.state(member)));
  return new Response(null, { status: 101, webSocket: client, headers: { 'Sec-WebSocket-Protocol': protocol } });
}
