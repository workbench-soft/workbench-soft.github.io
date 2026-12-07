import type { CommunityStorage } from './machine-community-storage.ts';
import { communityRevisionKey, type CommunityRecord } from './machine-community-record.ts';
import { decodeCustomRevision } from './machine-custom-publication-record.ts';
import { communitySummary } from '../src/shared/machine-community-summary.ts';
import { matchesMissionValue } from '../src/shared/machine-custom-canonical.ts';

export async function communitySnapshot(storage: CommunityStorage, record: CommunityRecord) {
  const listingId = record.summary.listingId;
  const revision = await decodeCustomRevision(
    await storage.snapshot(communityRevisionKey(listingId)),
    record.summary.revisionId,
  );
  if (!matchesMissionValue(communitySummary(listingId, revision.revisionId, revision.challenge), record.summary))
    throw Error('Inconsistent community revision.');
  return revision;
}
