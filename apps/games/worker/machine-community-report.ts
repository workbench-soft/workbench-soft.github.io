import type { CommunityProfileGuard } from './machine-community-profile-guard.ts';
import type { CommunityStorage } from './machine-community-storage.ts';
import {
  COMMUNITY_REPORT_LIMIT,
  isReportReason,
  type CommunityRecord,
  type ReportReason,
} from './machine-community-record.ts';
import type { ReportResult } from '../src/shared/machine-community-rules.ts';
import { isCustomRevisionId } from '../src/shared/machine-custom-revision-id.ts';
import { validProfileId } from './machine-profile-credential.ts';
import { hashMemberToken } from './machine-member-capability.ts';
import { admitCommunityReport, COMMUNITY_REPORT_ADMISSION_KEY } from './machine-community-report-admission.ts';

export function reportCommunityMission(
  storage: CommunityStorage,
  reporterId: string,
  listingId: string,
  reason: ReportReason,
  now: number,
  profileGuard?: CommunityProfileGuard,
): Promise<ReportResult> {
  if (!validProfileId(reporterId) || !isCustomRevisionId(listingId) || !isReportReason(reason))
    throw Error('Invalid report.');
  return storage.run(async (records) => {
    if (profileGuard && (await profileGuard(reporterId)) !== 'active') return 'unavailable';
    const record = records.find((r) => r.summary.listingId === listingId);
    if (!record || (record.state !== 'approved' && record.state !== 'flagged')) return 'unavailable';
    const reporterHash = await hashMemberToken(listingId + ':' + reporterId);
    if (record.reports.some((r) => r.reporterHash === reporterHash)) return 'duplicate';
    if (record.reports.length >= COMMUNITY_REPORT_LIMIT) return 'capacity';

    // Use a separate, bounded pseudonym ledger, not raw profile IDs or credentials.
    const actor = await hashMemberToken(COMMUNITY_REPORT_ADMISSION_KEY + ':' + reporterId);
    const admission = admitCommunityReport(await storage.snapshot(COMMUNITY_REPORT_ADMISSION_KEY), actor, now);
    if (!admission) return 'capacity';

    const next: CommunityRecord = {
      ...record,
      state: 'flagged',
      reports: [...record.reports, { reporterHash, reason }],
    };
    await storage.save(
      records.map((r) => (r === record ? next : r)),
      { [COMMUNITY_REPORT_ADMISSION_KEY]: admission },
    );
    return 'recorded';
  });
}
