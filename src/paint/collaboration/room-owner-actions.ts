import type { SharedInviteRole, SharedRoomMember, SharedRoomInvite } from './shared-room-types';
import { roomInvitationUrl } from './room-invitation';
import { SharedRoomFailure, type RoomApi } from './room-api';
import type { RoomCredential } from './room-api';
import type { SharedRoomRole } from './shared-room-types';
type OwnerRoom = { record: RoomCredential; session: { role: () => SharedRoomRole } | null; documentVersion?: 3 };

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
function member(value: SharedRoomMember) {
  if (
    !value ||
    !uuid.test(value.id) ||
    !['owner', 'editor', 'viewer'].includes(value.role) ||
    !Number.isSafeInteger(value.expiresAt)
  )
    throw new SharedRoomFailure('operation');
  return { id: value.id, role: value.role, expiresAt: value.expiresAt };
}
function invite(value: SharedRoomInvite) {
  const result = member(value);
  if (result.role === 'owner') throw new SharedRoomFailure('operation');
  return { ...result, role: result.role as SharedInviteRole };
}
export function createOwnerActions(api: RoomApi, active: () => OwnerRoom | null) {
  const owner = () => {
    const room = active();
    if (!room?.session || room.session.role() !== 'owner') throw new SharedRoomFailure('access');
    return room;
  };
  async function request(suffix: string, method = 'GET', body?: unknown) {
    const room = owner();
    const result = await api.room(room.record, suffix, method, body);
    if (active() !== room) throw new SharedRoomFailure('access');
    return result;
  }
  const members = async () => {
    const result = await request('/members');
    if (result?.v !== 1 || !Array.isArray(result.members) || result.members.length > 64)
      throw new SharedRoomFailure('operation');
    return result.members.map(member) as SharedRoomMember[];
  };
  return {
    members,
    async invites() {
      const result = await request('/invites');
      if (result?.v !== 1 || !Array.isArray(result.invites) || result.invites.length > 64)
        throw new SharedRoomFailure('operation');
      return result.invites.map(invite) as SharedRoomInvite[];
    },
    async invite(role: SharedInviteRole, expiresInSeconds: number) {
      const room = owner();
      const result = await request('/invites', 'POST', { role, expiresInSeconds });
      return { ...invite(result), url: roomInvitationUrl(room.record.room, result.token, room.documentVersion) };
    },
    async updateMember(id: string, role: SharedInviteRole) {
      const current = (await members()).find((value) => value.id === id && value.role !== 'owner');
      if (!current) throw new SharedRoomFailure('access');
      await request('/members/' + id, 'PATCH', { role, expiresAt: current.expiresAt });
    },
    revokeMember: async (id: string) => {
      if (!uuid.test(id)) throw new SharedRoomFailure('operation');
      await request('/members/' + id, 'DELETE');
    },
    revokeInvite: async (id: string) => {
      if (!uuid.test(id)) throw new SharedRoomFailure('operation');
      await request('/invites/' + id, 'DELETE');
    },
  };
}
