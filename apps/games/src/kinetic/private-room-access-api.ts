import { isParticipant } from '../shared/machine-participant.ts';
import { post } from './private-room-api.ts';
import { privateRoom, roomEndpoint } from './room-address.ts';

export type PendingInvitation = { id: string; role: 'editor' | 'viewer'; expiresAt: number };
const validInvitation = (value: unknown): value is PendingInvitation => {
  const entry = value as PendingInvitation;
  return (
    !!entry &&
    /^[a-f0-9]{16}$/.test(entry.id) &&
    (entry.role === 'editor' || entry.role === 'viewer') &&
    Number.isSafeInteger(entry.expiresAt)
  );
};

export async function listInvitations(room: string): Promise<PendingInvitation[]> {
  const data: unknown = await (await post(roomEndpoint(room) + '/invitations')).json();
  if (!Array.isArray(data) || data.length > 32 || !data.every(validInvitation)) throw Error('Invalid invitation list.');
  return data.map(({ id, role, expiresAt }) => ({ id, role, expiresAt }));
}

export async function cancelInvitation(room: string, id: string) {
  if (!/^[a-f0-9]{16}$/.test(id)) throw Error('Invalid invitation.');
  await post(roomEndpoint(room) + '/cancel-invite', { id });
}

export type OwnerRecovery = 'recovered' | 'member' | 'not-linked' | 'unavailable';

// Rotates the owner cookie for this device; other owner devices must recover again.
export async function recoverOwnership(room: string, request: typeof fetch = fetch): Promise<OwnerRecovery> {
  if (!privateRoom(room)) return 'unavailable';
  const response = await request(roomEndpoint(room) + '/owner-recover', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  if (response.status === 409) return 'member';
  if (response.status === 403) return 'not-linked';
  if (response.status !== 201) return 'unavailable';
  const member: unknown = await response.json().catch(() => undefined);
  if (!isParticipant(member) || member.role !== 'owner') throw Error('Invalid owner recovery response.');
  return 'recovered';
}
