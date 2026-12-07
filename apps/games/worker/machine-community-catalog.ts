import { CommunityStorage } from './machine-community-storage.ts';
import { communitySnapshot } from './machine-community-snapshot.ts';
import { isReviewState } from '../src/shared/machine-community-rules.ts';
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
      return communitySnapshot(this.storage, record);
    });
  }

  reviewRead(listingId: string) {
    if (!isCustomRevisionId(listingId)) throw Error('Invalid community listing ID.');
    return this.storage.run(async (records) => {
      const record = records.find((r) => r.summary.listingId === listingId);
      if (!record || !isReviewState(record.state)) return;
      const review = {
        summary: record.summary,
        state: record.state,
        reasons: record.reports.map((report) => report.reason),
      };
      return { review, revision: await communitySnapshot(this.storage, record) };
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
        .filter((r) => isReviewState(r.state))
        .map(({ summary, state, reports }) => ({
          summary,
          state,
          reasons: reports.map((report) => report.reason),
        })),
    );
  }
}
