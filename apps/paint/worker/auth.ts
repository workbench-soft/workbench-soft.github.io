import { hash, tokenPattern } from './bytes';
import { fail } from './errors';
import type { MemberRecord, RoomRecord } from './record';
import { authorizeCapability, isCapabilityRecord } from './capability';

export function activeMember(record: RoomRecord | null, id: string, now = Date.now()) {
  if (!record || record.deleted) return;
  return record.members.find(
    (member) =>
      member.id === id &&
      member.expiresAt > now &&
      isCapabilityRecord({ ...member, room: record.room, kind: 'member' }),
  );
}
export async function authorize(record: RoomRecord | null, request: Request): Promise<MemberRecord> {
  if (!record || record.deleted) fail(403, 'access-denied');
  const token = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if (!token || !tokenPattern.test(token)) fail(403, 'access-denied');
  const digest = await hash(token);
  const member = record.members.find((value) => value.hash === digest && value.expiresAt > Date.now());
  if (
    !member ||
    !(await authorizeCapability(
      { ...member, room: record.room, kind: 'member' },
      token,
      record.room,
      'read',
      Date.now(),
    ))
  )
    fail(403, 'access-denied');
  return member;
}
export function requireWriter(member: MemberRecord) {
  if (member.role === 'viewer') fail(403, 'read-only');
}
export function requireOwner(member: MemberRecord) {
  if (member.role !== 'owner') fail(403, 'owner-required');
}
