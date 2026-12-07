import { isMissionRecord, matchesMissionValue } from '../src/shared/machine-custom-canonical.ts';
import { validToken } from './machine-member-capability.ts';

export const CREATION_LEDGER = 'profile-creation-admission-v1';
export const CREATION_WINDOW = 60 * 60 * 1000;
export const CREATION_SOURCE_LIMIT = 4;
export const CREATION_GLOBAL_LIMIT = 32;
type Reservation = { source: string; at: number };

function decode(value: unknown): Reservation[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > CREATION_GLOBAL_LIMIT)
    throw Error('Invalid profile creation ledger.');
  const result: Reservation[] = [];
  for (const item of value) {
    if (
      !isMissionRecord(item) ||
      !validToken(item.source) ||
      typeof item.at !== 'number' ||
      !Number.isSafeInteger(item.at) ||
      item.at < (result.at(-1)?.at ?? 0)
    )
      throw Error('Invalid profile creation ledger.');
    const entry = { source: item.source, at: item.at };
    if (!matchesMissionValue(item, entry)) throw Error('Invalid profile creation ledger.');
    result.push(entry);
  }
  return result;
}

export function activeCreations(value: unknown, now: number) {
  if (!Number.isSafeInteger(now) || now < 0) throw Error('Invalid admission clock.');
  const records = decode(value);
  if ((records.at(-1)?.at ?? 0) > now) throw Error('Profile creation clock moved backwards.');
  return records.filter((entry) => now - entry.at < CREATION_WINDOW);
}

export function reserveCreation(value: unknown, source: string, now: number) {
  if (!validToken(source)) throw Error('Invalid creation source.');
  const active = activeCreations(value, now);
  if (
    active.length >= CREATION_GLOBAL_LIMIT ||
    active.filter((entry) => entry.source === source).length >= CREATION_SOURCE_LIMIT
  )
    return;
  return [...active, { source, at: now }];
}
