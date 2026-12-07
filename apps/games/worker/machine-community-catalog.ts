import { CommunityStorage } from './machine-community-storage.ts';
import { communityRevisionKey } from './machine-community-record.ts';
import { decodeCustomRevision } from './machine-custom-publication-record.ts';
import { communitySummary } from '../src/shared/machine-community-summary.ts';
import { matchesMissionValue } from '../src/shared/machine-custom-canonical.ts';
import { isCustomRevisionId } from '../src/shared/machine-custom-revision-id.ts';

export class CommunityCatalog {
  constructor(private readonly storage: CommunityStorage) {}

  list() {
    return this.storage.run(async (records) =>
      records.filter((record) => record.state === 'approved').map((record) => record.summary),
    );
  }

  read(listingId: string) {
    if (!isCustomRevisionId(listingId)) throw Error('Invalid community listing ID.');
    return this.storage.run(async (records) => {
      const record = records.find((r) => r.summary.listingId === listingId && r.state === 'approved');
      if (!record) return;
      const revision = await decodeCustomRevision(
        await this.storage.snapshot(communityRevisionKey(listingId)),
        record.summary.revisionId,
      );
      if (!matchesMissionValue(communitySummary(listingId, revision.revisionId, revision.challenge), record.summary))
        throw Error('Inconsistent community revision.');
      return revision;
    });
  }

  ownerListings(ownerId: string) {
    return this.storage.run(async (records) =>
      records.filter((r) => r.ownerId === ownerId).map(({ summary, state }) => ({ summary, state })),
    );
  }

  // Internal moderation queue only. Never expose reporter identities or owner credentials.
  reviewQueue() {
    return this.storage.run(async (records) =>
      records
        .filter((r) => r.state === 'pending' || r.state === 'flagged')
        .map(({ summary, state, reports }) => ({
          summary,
          state,
          reasons: reports.map((report) => report.reason),
        })),
    );
  }
}
