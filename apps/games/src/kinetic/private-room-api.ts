import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { isParticipant } from '../shared/machine-participant.ts';
import { roomEndpoint, privateRoom } from './room-address.ts';
import { privateRoomLimitCopy } from './private-room-limit-copy.ts';

export async function post(path: string, data: object = {}) {
  const response = await fetch(path, {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify(data),
  });
  if (response.status === 429) throw new Error(privateRoomLimitCopy().limit);
  if (!response.ok) throw new Error('Room request failed (' + response.status + ').');
  return response;
}

async function createOwnedRoom(action: 'create' | 'fork', data: object = {}) {
  const response = await post('/games/ws/machine-private/' + action, data);
  const result = await response.json();
  const room = 'p-' + result?.room;
  if (!privateRoom(room) || !isParticipant(result?.member) || result.member.role !== 'owner') {
    throw new Error('Invalid private room response.');
  }
  return room;
}

export function createPrivateRoom() {
  return createOwnedRoom('create');
}

export function forkPrivateRoom(backup: BlueprintBackup) {
  const { schemaVersion, catalogVersion, level, design } = backup;
  return createOwnedRoom('fork', { schemaVersion, catalogVersion, level, design });
}

export async function createInvitation(room: string, role: 'editor' | 'viewer') {
  const response = await post(roomEndpoint(room) + '/invite', { role });
  const result = await response.json();
  if (!/^[a-f0-9]{64}$/.test(result?.token) || result.role !== role) throw new Error('Invalid invitation response.');
  return result.token as string;
}

export async function revokeInvitations(room: string) {
  await post(roomEndpoint(room) + '/revoke-invitations');
}

export async function getRoster(room: string) {
  const response = await post(roomEndpoint(room) + '/roster');
  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.every(isParticipant)) throw new Error('Invalid participant list.');
  return data;
}

export async function revokeMember(room: string, participantId: string) {
  await post(roomEndpoint(room) + '/revoke', { participantId });
}

export async function changeMemberRole(room: string, participantId: string, role: 'editor' | 'viewer') {
  await post(roomEndpoint(room) + '/role', { participantId, role });
}

export async function transferOwnership(room: string, participantId: string) {
  await post(roomEndpoint(room) + '/transfer', { participantId });
}
