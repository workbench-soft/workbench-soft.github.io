import { isParticipant, type Participant, type RoomRole } from '../src/shared/machine-participant.ts';
import { PLAYER_LIMIT } from '../src/shared/machine-mode-types.ts';
export type { Participant, RoomRole };
export type MemberRecord = Participant & { tokenHash: string };

export const MEMBER_LIMIT = 64;
// Admission shares the mode state cap, so every admitted roster still validates.
export const PARTICIPANT_LIMIT = PLAYER_LIMIT;
const tokenPattern = /^[a-f0-9]{64}$/;

function hex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export const validToken = (value: unknown): value is string => typeof value === 'string' && tokenPattern.test(value);
export const validRole = (value: unknown): value is RoomRole =>
  value === 'owner' || value === 'editor' || value === 'viewer';

export function newMemberToken() {
  return hex(crypto.getRandomValues(new Uint8Array(32)));
}

export async function hashMemberToken(token: string) {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))));
}

function validRecord(value: unknown): value is MemberRecord {
  if (!value || typeof value !== 'object') return false;
  const entry = value as MemberRecord;
  return isParticipant(entry) && validToken(entry.tokenHash);
}

export function decodeMembers(value: unknown): MemberRecord[] {
  if (value === undefined) return [];
  if (
    !Array.isArray(value) ||
    value.length > MEMBER_LIMIT ||
    !value.every(validRecord) ||
    new Set(value.map((entry) => entry.participantId)).size !== value.length ||
    new Set(value.map((entry) => entry.tokenHash)).size !== value.length ||
    value.filter((entry) => entry.role === 'owner').length > 1
  )
    throw new Error('Invalid Kinetic room membership');
  return value;
}

export function publicMember(record: MemberRecord): Participant {
  return { participantId: record.participantId, role: record.role };
}
