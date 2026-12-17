import { post } from './private-room-api.ts';
import { roomEndpoint } from './room-address.ts';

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
