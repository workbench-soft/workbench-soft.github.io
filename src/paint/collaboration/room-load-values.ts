import type { Member } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { sharedProjectName } from './shared-room-input';

export const roomUuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
export function roomObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new SharedRoomFailure('operation');
  return value as Record<string, unknown>;
}
export function roomKeys(value: object, keys: readonly string[]) {
  if (Object.keys(value).length !== keys.length || Object.keys(value).some((key) => !keys.includes(key)))
    throw new SharedRoomFailure('operation');
}
function readMember(value: unknown, cached: boolean): Member {
  const member = roomObject(value);
  roomKeys(member, ['id', 'role', 'expiresAt']);
  if (
    typeof member.id !== 'string' ||
    !roomUuid.test(member.id) ||
    !['owner', 'editor', 'viewer'].includes(member.role as string) ||
    !Number.isSafeInteger(member.expiresAt) ||
    (member.expiresAt as number) <= (cached ? 0 : Date.now())
  )
    throw new SharedRoomFailure('access');
  return { id: member.id, role: member.role as Member['role'], expiresAt: member.expiresAt as number };
}
export const serverMember = (value: unknown) => readMember(value, false);
export const cachedServerMember = (value: unknown) => readMember(value, true);
export function serverName(value: unknown): string {
  const name = typeof value === 'string' ? sharedProjectName(value) : null;
  if (!name) throw new SharedRoomFailure('operation');
  return name;
}
