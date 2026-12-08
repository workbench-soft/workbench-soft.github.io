import { decodePlayerChallenge } from '../src/shared/machine-custom-player-import.ts';
import { isMissionRecord, matchesMissionValue } from '../src/shared/machine-custom-canonical.ts';
import { digest } from '../src/shared/machine-mission-rule-digest.ts';
import type { CustomRevision } from './machine-custom-publication-verify.ts';

import { CUSTOM_REVISION_LIMIT, isCustomRevisionId } from '../src/shared/machine-custom-revision-summary.ts';

export { CUSTOM_REVISION_LIMIT };

export const CUSTOM_REVISION_INDEX = 'custom-revision-index-v1';
export const revisionKey = (id: string) => 'custom-revision-v1:' + id;
export const referenceKey = (id: string) => 'custom-reference-v1:' + id;
export const isRevisionId = isCustomRevisionId;

export function decodeRevisionIndex(value: unknown): string[] {
  if (value === undefined) return [];
  if (
    !Array.isArray(value) ||
    value.length > CUSTOM_REVISION_LIMIT ||
    !value.every(isRevisionId) ||
    new Set(value).size !== value.length
  )
    throw Error('Invalid custom revision index.');
  return value;
}

export async function decodeCustomRevision(value: unknown, id: string): Promise<CustomRevision> {
  if (!isRevisionId(id) || !isMissionRecord(value) || value.schemaVersion !== 1 || value.revisionId !== id)
    throw Error('Invalid custom revision.');
  const challenge = decodePlayerChallenge(value.challenge);
  const revision: CustomRevision = { schemaVersion: 1, revisionId: id, challenge };
  if (!matchesMissionValue(value, revision) || (await digest(challenge)) !== id)
    throw Error('Invalid custom revision.');
  return revision;
}
