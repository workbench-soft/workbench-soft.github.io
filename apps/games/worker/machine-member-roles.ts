import { decodeMembers, publicMember, type MemberRecord, type Participant } from './machine-member-capability.ts';
import type { RoomMembers } from './machine-room-members.ts';

export type RoleChange = { records: MemberRecord[]; result: Participant[] };

/** Makes a member an editor or a viewer. The owner's own role never changes here. */
export function changeRole(
  records: MemberRecord[],
  ownerId: string,
  targetId: string,
  role: unknown,
): RoleChange | undefined {
  if (role !== 'editor' && role !== 'viewer') return;
  if (!records.some((entry) => entry.participantId === ownerId && entry.role === 'owner')) return;
  const target = records.find((entry) => entry.participantId === targetId);
  if (!target || target.role === 'owner') return;
  const changed: MemberRecord = { ...target, role };
  return {
    records: records.map((entry) => (entry === target ? changed : entry)),
    result: [publicMember(changed)],
  };
}

/** Hands ownership to another member; the previous owner stays as an editor. */
export function transferOwner(records: MemberRecord[], ownerId: string, targetId: string): RoleChange | undefined {
  const owner = records.find((entry) => entry.participantId === ownerId && entry.role === 'owner');
  const target = records.find((entry) => entry.participantId === targetId);
  if (!owner || !target || target === owner) return;
  const next = { ...target, role: 'owner' as const };
  const previous = { ...owner, role: 'editor' as const };
  return {
    records: records.map((entry) => (entry === owner ? previous : entry === target ? next : entry)),
    result: [publicMember(next), publicMember(previous)],
  };
}

/** Applies a validated change in one write inside the members queue; undefined refuses it. */
export function updateMembers(members: RoomMembers, change: (records: MemberRecord[]) => RoleChange | undefined) {
  return members.queue.run(async () => {
    const next = change(await members.load());
    if (!next) return;
    await members.save(decodeMembers(next.records));
    return next.result;
  });
}
