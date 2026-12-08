import { privateMember } from './machine-private-admission.ts';
import { profileCookie, validProfileId } from './machine-profile-credential.ts';
import { PROFILE_DELIVERY_KEY, readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { readCustomOwnerBody } from './machine-custom-owner-body.ts';
import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import type { ProfileAuthorizer } from './machine-profile-link.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { RoomStorage } from './machine-room-storage.ts';

const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
function denied() {
  return new Response('Profile unlink denied', { status: 403, headers });
}

// Under the authoritative room queue, remove only the authenticated actor's link.
export async function unlinkProfile(storage: RoomStorage, actor: string, profileId: string) {
  if (!isCommandId(actor) || !validProfileId(profileId)) throw Error('Invalid profile unlink');
  const entries = await readProfileDeliveries(storage);
  const existing = entries.find((entry) => entry.actor === actor);
  if (!existing) return 'unlinked';
  if (existing.profileId !== profileId) return 'conflict';
  await storage.put({ [PROFILE_DELIVERY_KEY]: entries.filter((entry) => entry.actor !== actor) });
  return 'unlinked';
}

export async function profileUnlinkResponse(
  request: Request,
  members: RoomMembers,
  storage: RoomStorage,
  authorize: ProfileAuthorizer,
) {
  if (request.method !== 'POST') return denied();
  const member = await privateMember(request, members);
  const credential = profileCookie(request);
  if (!member || member.role === 'viewer' || !credential || (await authorize(credential)) !== true) return denied();
  try {
    const body = await readCustomOwnerBody(request, 1024);
    if (Object.keys(body).length !== 1 || !validProfileId(body.expectedProfileId))
      return new Response('Invalid unlink request', { status: 400, headers });
    if (body.expectedProfileId !== credential.profileId)
      return new Response('Profile session changed; refresh before unlinking', { status: 409, headers });
    const result = await unlinkProfile(storage, member.participantId, credential.profileId);
    if (result === 'conflict')
      return new Response('This participant is linked to another profile', { status: 409, headers });
    return Response.json({ profileId: credential.profileId, status: 'unlinked' }, { headers });
  } catch {
    return new Response('Workshop unlink could not be confirmed; check and retry', { status: 503, headers });
  }
}
