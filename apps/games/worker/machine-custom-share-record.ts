import { isMissionRecord, matchesMissionValue } from '../src/shared/machine-custom-canonical.ts';
import { isCustomShareMode, type CustomShareMode } from '../src/shared/machine-custom-share-mode.ts';
import { validToken } from './machine-member-capability.ts';
import { CUSTOM_REVISION_LIMIT, isRevisionId } from './machine-custom-publication-record.ts';

export const CUSTOM_SHARES_KEY = 'custom-player-shares-v1';
export const CUSTOM_SHARE_LIFETIME = 7 * 24 * 60 * 60 * 1000;
export const CUSTOM_SHARE_LIMIT = CUSTOM_REVISION_LIMIT * 3;
export type CustomShare = { revisionId: string; hash: string; expiresAt: number; mode: CustomShareMode };

function decodeShare(value: unknown): CustomShare {
  if (!isMissionRecord(value)) throw Error('Invalid custom mission share.');
  const { revisionId, hash, expiresAt } = value;
  const mode = Object.hasOwn(value, 'mode') ? value.mode : 'player';
  if (
    !isRevisionId(revisionId) ||
    !validToken(hash) ||
    typeof expiresAt !== 'number' ||
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= 0 ||
    !isCustomShareMode(mode)
  )
    throw Error('Invalid custom mission share.');
  const entry = { revisionId, hash, expiresAt, mode };
  // Older stored capabilities always represented player links.
  const expected = Object.hasOwn(value, 'mode') ? entry : { revisionId, hash, expiresAt };
  if (!matchesMissionValue(value, expected)) throw Error('Invalid custom mission share.');
  return entry;
}

export function decodeCustomShares(value: unknown): CustomShare[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > CUSTOM_SHARE_LIMIT) throw Error('Invalid custom mission shares.');
  const entries = value.map(decodeShare);
  if (
    new Set(entries.map((entry) => entry.revisionId + ':' + entry.mode)).size !== entries.length ||
    new Set(entries.map((entry) => entry.hash)).size !== entries.length
  )
    throw Error('Invalid custom mission shares.');
  return entries;
}
