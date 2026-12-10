import { memberCookie, memberCookieHeader, membershipOrigin } from './machine-member-cookie.ts';
import { profileCookie } from './machine-profile-credential.ts';
import { readProfileDeliveries } from './machine-profile-delivery-record.ts';
import type { ProfileAuthorizer } from './machine-profile-link.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { RoomStorage } from './machine-room-storage.ts';

const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
const denied = () => new Response('Owner recovery denied', { status: 403, headers });

export type OwnerRecoveryResult =
  | { kind: 'denied' | 'member' | 'no-owner' }
  | { kind: 'recovered'; member: { participantId: string; role: 'owner' }; token: string };

// Runs under the room queue. Only the profile linked to the owner participant may
// recover ownership; recovery rotates the owner token so the lost cookie stops working.
export async function recoverOwner(
  request: Request,
  members: RoomMembers,
  storage: RoomStorage,
  authorize: ProfileAuthorizer,
): Promise<OwnerRecoveryResult> {
  if (request.method !== 'POST' || !membershipOrigin(request)) return { kind: 'denied' };
  if (await members.authenticate(memberCookie(request))) return { kind: 'member' };
  const credential = profileCookie(request);
  if (!credential || (await authorize(credential)) !== true) return { kind: 'denied' };
  const owner = (await members.roster()).find((member) => member.role === 'owner');
  if (!owner) return { kind: 'no-owner' };
  const link = (await readProfileDeliveries(storage)).find((entry) => entry.actor === owner.participantId);
  if (link?.profileId !== credential.profileId) return { kind: 'denied' };
  const rotated = await members.rotate(owner.participantId);
  if (!rotated || rotated.member.role !== 'owner') return { kind: 'denied' };
  return {
    kind: 'recovered',
    member: { participantId: rotated.member.participantId, role: 'owner' },
    token: rotated.token,
  };
}

export async function ownerRecoveryResponse(
  request: Request,
  members: RoomMembers,
  storage: RoomStorage,
  authorize: ProfileAuthorizer,
  revokeSockets: (participantId: string) => void,
) {
  const result = await recoverOwner(request, members, storage, authorize);
  if (result.kind === 'member')
    return new Response('This device already has workshop access', { status: 409, headers });
  if (result.kind === 'no-owner') return new Response('This workshop has no owner', { status: 404, headers });
  if (result.kind !== 'recovered') return denied();
  // Close sockets opened with the lost owner cookie; they cannot reconnect with it.
  revokeSockets(result.member.participantId);
  const path = new URL(request.url).pathname.replace(/\/owner-recover$/, '');
  const cookie = memberCookieHeader(path, result.token);
  return Response.json(result.member, { status: 201, headers: { ...headers, 'Set-Cookie': cookie } });
}
