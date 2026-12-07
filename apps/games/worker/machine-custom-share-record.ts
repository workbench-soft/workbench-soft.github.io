import { isMissionRecord, matchesMissionValue } from '../src/shared/machine-custom-canonical.ts';
import { validToken } from './machine-member-capability.ts';
import { CUSTOM_REVISION_LIMIT, isRevisionId } from './machine-custom-publication-record.ts';

export const CUSTOM_SHARES_KEY = 'custom-player-shares-v1';
export const CUSTOM_SHARE_LIFETIME = 7 * 24 * 60 * 60 * 1000;
export type CustomShare = { revisionId: string; hash: string; expiresAt: number };

function validShare(value: unknown): value is CustomShare {
  if (!isMissionRecord(value)) return false;
  const { revisionId, hash, expiresAt } = value;
  return (
    isRevisionId(revisionId) &&
    validToken(hash) &&
    typeof expiresAt === 'number' &&
    Number.isSafeInteger(expiresAt) &&
    expiresAt > 0 &&
    matchesMissionValue(value, { revisionId, hash, expiresAt })
  );
}

export function decodeCustomShares(value: unknown): CustomShare[] {
  if (value === undefined) return [];
  if (
    !Array.isArray(value) ||
    value.length > CUSTOM_REVISION_LIMIT ||
    !value.every(validShare) ||
    new Set(value.map((entry) => entry.revisionId)).size !== value.length ||
    new Set(value.map((entry) => entry.hash)).size !== value.length
  )
    throw Error('Invalid custom mission shares.');
  return value;
}
