import { privateMember } from './machine-private-admission.ts';
import { profileCookie, type ProfileCredential } from './machine-profile-credential.ts';
import { linkProfile } from './machine-profile-delivery-record.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export type ProfileAuthorizer = (credential: ProfileCredential) => Promise<boolean>;
const headers = { 'Cache-Control': 'no-store' };
const denied = () => new Response('Profile link denied', { status: 403, headers });

// An explicit link requires BOTH the authenticated room member and the
// authenticated profile session. Ignore any IDs or credits in the body.
export async function profileLinkResponse(
  request: Request,
  members: RoomMembers,
  storage: RoomStorage,
  authorize: ProfileAuthorizer,
) {
  if (request.method !== 'POST') return denied();
  const member = await privateMember(request, members);
  const credential = profileCookie(request);
  if (!member || member.role === 'viewer' || !credential || !(await authorize(credential))) return denied();
  const result = await linkProfile(storage, member.participantId, credential.profileId);
  if (result === 'conflict')
    return new Response('This participant is already linked to another profile', { status: 409, headers });
  if (result === 'full') return new Response('Room profile limit reached', { status: 429, headers });
  return Response.json({ profileId: credential.profileId, status: 'linked' }, { headers });
}
