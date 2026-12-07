import { validToken } from './machine-member-capability.ts';
import { PROFILE_SESSION_LIMIT } from './machine-profile-credential.ts';

export const PROFILE_ACCESS_KEY = 'profile-access-v1';
export type Session = { hash: string; expiresAt: number };
export type Transfer = Session & { issuer: string };
export type ProfileAccess = { schemaVersion: 1; sessions: Session[]; transfer?: Transfer };

function validSession(value: unknown): value is Session {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const entry = value as Session;
  return validToken(entry.hash) && Number.isSafeInteger(entry.expiresAt) && entry.expiresAt > 0;
}

export function decodeProfileAccess(value: unknown): ProfileAccess | undefined {
  if (value === undefined) return;
  const record = value as ProfileAccess;
  if (
    !record ||
    record.schemaVersion !== 1 ||
    !Array.isArray(record.sessions) ||
    record.sessions.length > PROFILE_SESSION_LIMIT ||
    !record.sessions.every(validSession) ||
    new Set(record.sessions.map((session) => session.hash)).size !== record.sessions.length ||
    (record.transfer !== undefined &&
      (!validSession(record.transfer) ||
        !validToken(record.transfer.issuer) ||
        !record.sessions.some((session) => session.hash === record.transfer!.issuer)))
  )
    throw Error('Invalid profile access record');
  return record;
}

export function activeProfileAccess(record: ProfileAccess, now: number): ProfileAccess {
  const sessions = record.sessions.filter((entry) => entry.expiresAt > now);
  const transfer = record.transfer;
  return {
    schemaVersion: 1,
    sessions,
    ...(transfer && transfer.expiresAt > now && sessions.some((entry) => entry.hash === transfer.issuer)
      ? { transfer }
      : {}),
  };
}
