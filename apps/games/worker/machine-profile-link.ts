import { privateMember } from './machine-private-admission.ts';
import { profileCookie, type ProfileCredential } from './machine-profile-credential.ts';
import { linkProfile, pendingDelivery, readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { readPrivateBody } from './machine-private-body.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export type ProfileAuthorizer = (credential: ProfileCredential) => Promise<boolean | 'full'>;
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
  if (!member || member.role === 'viewer' || !credential) return denied();
  const authorized = await authorize(credential);
  if (authorized === 'full') return new Response('Profile workshop limit reached', { status: 429, headers });
  if (!authorized) return denied();
  const body = await readPrivateBody(request);
  if (body.expectedProfileId !== undefined && body.expectedProfileId !== credential.profileId)
    return new Response('Profile session changed; refresh before linking', { status: 409, headers });
  const result = await linkProfile(storage, member.participantId, credential.profileId);
  if (result === 'conflict')
    return new Response('This participant is already linked to another profile', { status: 409, headers });
  if (result === 'full') return new Response('Room profile limit reached', { status: 429, headers });
  const entry = (await readProfileDeliveries(storage)).find((item) => item.actor === member.participantId);
  return Response.json(
    { profileId: credential.profileId, status: 'linked', pending: !!entry && pendingDelivery(entry) },
    { headers },
  );
}
