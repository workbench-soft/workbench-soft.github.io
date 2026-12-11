import { linkRoomProfile } from './machine-room-profile-runtime.ts';
import { eraseRoomProfile } from './machine-room-profile-erasure.ts';
import { recoverRoomOwner } from './machine-room-owner-runtime.ts';
import { cancelInvitationResponse, invitationsResponse } from './machine-private-invite-manage.ts';
import { bootstrapFork } from './machine-private-fork.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import { personalCreditResponse } from './machine-credit-http.ts';
import { membershipResponse } from './machine-member-admission.ts';
import { admitRoomSocket } from './machine-member-socket.ts';
import { bootstrapPrivateRoom } from './machine-private-admission.ts';
import { inviteResponse, joinPrivateRoom, revokeInvitationsResponse } from './machine-private-invite-http.ts';
import { rosterResponse, revokeResponse } from './machine-private-management.ts';
import { roleResponse } from './machine-private-roles.ts';
import { PrivateInvites } from './machine-private-invites.ts';
import { privateRoomRoute } from './machine-private-path.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { MachinePeers } from './machine-peers.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { spaceUpgradeSocket } from './machine-space-gate.ts';

export async function fetchMachineRoom(
  request: Request,
  members: RoomMembers,
  peers: MachinePeers,
  storage: RoomStorage,
  sendState: (ws: WebSocket) => void,
  session: MachineRoomSession,
  env?: Env,
): Promise<Response> {
  const url = new URL(request.url);
  if (url.origin === 'https://kinetic-room.internal') return eraseRoomProfile(request, storage, env);
  const path = url.pathname;
  if (path.endsWith('/profile-link') || path.endsWith('/profile-unlink'))
    return env ? linkRoomProfile(request, members, storage, env) : new Response('Not found', { status: 404 });
  if (path.endsWith('/credits')) return personalCreditResponse(request, members, storage);
  if (path.startsWith('/games/ws/machine-private/')) {
    if (path.endsWith('/bootstrap-fork')) return bootstrapFork(request, members, session);
    if (path.endsWith('/bootstrap')) return bootstrapPrivateRoom(request, members);
    const route = privateRoomRoute(path);
    if (!route) return new Response('Not found', { status: 404 });
    if (route.action === '/roster') return rosterResponse(request, members);
    if (route.action === '/revoke') return revokeResponse(request, members, (id) => peers.revoke(id));
    if (route.action === '/role' || route.action === '/transfer')
      return roleResponse(request, members, peers, route.action === '/transfer');
    const invites = new PrivateInvites(storage, members);
    if (route.action === '/invite') return inviteResponse(request, members, invites);
    if (route.action === '/revoke-invitations') return revokeInvitationsResponse(request, members, invites);
    if (route.action === '/invitations') return invitationsResponse(request, members, invites);
    if (route.action === '/cancel-invite') return cancelInvitationResponse(request, members, invites);
    if (route.action === '/owner-recover')
      return recoverRoomOwner(request, members, storage, (id) => peers.revoke(id), env);
    if (route.action === '/membership') return joinPrivateRoom(request, members, invites, peers);
  }
  if (path.endsWith('/membership')) return membershipResponse(request, members, peers);
  return spaceUpgradeSocket(request, session.record.design) ?? admitRoomSocket(request, members, peers, sendState);
}
