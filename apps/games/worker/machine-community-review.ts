import { CommunityStorage } from './machine-community-storage.ts';
import { isReviewState, type ReviewState } from '../src/shared/machine-community-rules.ts';
import {
  COMMUNITY_LIMIT,
  COMMUNITY_OWNER_LIMIT,
  COMMUNITY_REPORT_LIMIT,
  communityRevisionKey,
  isReportReason,
  type CommunityRecord,
  type ReportReason,
} from './machine-community-record.ts';
import { communitySummary } from '../src/shared/machine-community-summary.ts';
import { communitySnapshot } from './machine-community-snapshot.ts';
import { isCustomRevisionId } from '../src/shared/machine-custom-revision-id.ts';
import { hashMemberToken, newMemberToken } from './machine-member-capability.ts';
import { validProfileId } from './machine-profile-credential.ts';
import { decodeCustomRevision } from './machine-custom-publication-record.ts';
import type { CustomPublicationStore } from './machine-custom-publication-store.ts';

export class CommunityReview {
  constructor(private readonly storage: CommunityStorage) {}

  // Internal callers must authenticate the owner and supply their own publication store.
  submit(ownerId: string, revisionId: string, publications: Pick<CustomPublicationStore, 'read'>) {
    if (!validProfileId(ownerId) || !isCustomRevisionId(revisionId)) throw Error('Invalid listing request.');
    return this.storage.run(async (records) => {
      const existing = records.find((r) => r.ownerId === ownerId && r.summary.revisionId === revisionId);
      if (existing) return { listingId: existing.summary.listingId, state: existing.state };
      if (
        records.length >= COMMUNITY_LIMIT ||
        records.filter((r) => r.ownerId === ownerId).length >= COMMUNITY_OWNER_LIMIT
      )
        throw Error('Community review capacity reached.');
      const revision = await decodeCustomRevision(await publications.read(revisionId), revisionId);
      const listingId = newMemberToken();
      if (records.some((r) => r.summary.listingId === listingId)) throw Error('Duplicate listing ID.');
      const record: CommunityRecord = {
        ownerId,
        summary: communitySummary(listingId, revisionId, revision.challenge),
        state: 'pending',
        reports: [],
      };
      await this.storage.save([...records, record], { [communityRevisionKey(listingId)]: revision });
      return { listingId, state: record.state };
    });
  }

  // Only a trusted moderator boundary may call this method. There is no public route.
  decide(listingId: string, decision: 'approved' | 'rejected', expectedReports?: number, expectedState?: ReviewState) {
    if (!isCustomRevisionId(listingId) || (decision !== 'approved' && decision !== 'rejected'))
      throw Error('Invalid moderation decision.');
    return this.storage.run(async (records) => {
      const record = records.find((r) => r.summary.listingId === listingId);
      if (!record || !isReviewState(record.state)) return false;
      if (expectedState !== undefined && record.state !== expectedState) return false;
      if (expectedReports !== undefined && record.reports.length !== expectedReports) return false;
      // Approval always revalidates the exact immutable snapshot, even if a client skips inspection.
      if (decision === 'approved') await communitySnapshot(this.storage, record);
      await this.storage.save(records.map((r) => (r === record ? { ...r, state: decision } : r)));
      return true;
    });
  }

  withdraw(ownerId: string, listingId: string) {
    return this.storage.run(async (records) => {
      const record = records.find((r) => r.ownerId === ownerId && r.summary.listingId === listingId);
      if (!record) return false;
      await this.storage.save(records.map((r) => (r === record ? { ...r, state: 'withdrawn' } : r)));
      return true;
    });
  }

  report(reporterId: string, listingId: string, reason: ReportReason) {
    if (!validProfileId(reporterId) || !isCustomRevisionId(listingId) || !isReportReason(reason))
      throw Error('Invalid report.');
    return this.storage.run(async (records) => {
      const record = records.find((r) => r.summary.listingId === listingId);
      if (!record || (record.state !== 'approved' && record.state !== 'flagged')) return 'unavailable';
      const reporterHash = await hashMemberToken(listingId + ':' + reporterId);
      if (record.reports.some((r) => r.reporterHash === reporterHash)) return 'duplicate';
      if (record.reports.length >= COMMUNITY_REPORT_LIMIT) return 'capacity';
      const next: CommunityRecord = {
        ...record,
        state: 'flagged',
        reports: [...record.reports, { reporterHash, reason }],
      };
      await this.storage.save(records.map((r) => (r === record ? next : r)));
      return 'recorded';
    });
  }
}
