import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { privateMember } from './machine-private-admission.ts';
import { readPrivateBody } from './machine-private-body.ts';
import { changeRole, transferOwner, updateMembers } from './machine-member-roles.ts';
import type { Participant } from './machine-member-capability.ts';
import type { Peer } from './machine-peer-access.ts';
import type { RoomMembers } from './machine-room-members.ts';

type RolePeers = { sockets(): WebSocket[]; send(value: unknown, ws?: WebSocket): void };
const headers = { 'cache-control': 'no-store' };

/**
 * Open sockets keep their connection and take the new role in place, so the
 * room gate applies it to the very next command. The `member` message lets the
 * client update its controls without a reconnect.
 */
export function applyRoles(peers: RolePeers, changed: readonly Participant[]) {
  for (const ws of peers.sockets()) {
    const peer = ws.deserializeAttachment() as Peer | null;
    const member = changed.find((entry) => entry.participantId === peer?.member?.participantId);
    if (!peer || !member) continue;
    ws.serializeAttachment({ ...peer, member } satisfies Peer);
    peers.send({ t: 'member', member }, ws);
  }
}

/** Owner actions `/role` (editor or viewer) and `/transfer` (hand over ownership). */
export async function roleResponse(request: Request, members: RoomMembers, peers: RolePeers, transfer: boolean) {
  const owner = request.method === 'POST' ? await privateMember(request, members) : undefined;
  if (owner?.role !== 'owner') return new Response('room-access-denied', { status: 403 });
  const { participantId, role } = await readPrivateBody(request);
  if (!isCommandId(participantId)) return new Response('invalid-participant', { status: 400, headers });
  // The change checks ownership again inside the members queue, against the stored roster.
  const changed = await updateMembers(members, (records) =>
    transfer
      ? transferOwner(records, owner.participantId, participantId)
      : changeRole(records, owner.participantId, participantId, role),
  );
  if (!changed) return new Response('role-unchanged', { status: 409, headers });
  applyRoles(peers, changed);
  return Response.json(changed, { headers });
}
