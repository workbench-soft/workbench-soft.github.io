import {
  COMMUNITY_INDEX,
  communityRevisionKey,
  decodeCommunityIndex,
  type CommunityRecord,
} from './machine-community-record.ts';
import {
  COMMUNITY_REPORT_ADMISSION_KEY,
  expireCommunityReportAdmission,
} from './machine-community-report-admission.ts';
import { scheduleCommunityCleanup, stampRetired, type CommunityBackend } from './machine-community-retention.ts';
import { hashMemberToken, newMemberToken } from './machine-member-capability.ts';
import { validProfileId } from './machine-profile-credential.ts';
import type { CommunityProfileGuard } from './machine-community-profile-guard.ts';

async function anonymizeReports(record: CommunityRecord, profileId: string) {
  const hash = await hashMemberToken(record.summary.listingId + ':' + profileId);
  // Keep the bounded anonymous safety reason and report count. Erasing a
  // reporter must not automatically unquarantine or invalidate safety evidence.
  return record.reports.map((report) =>
    report.reporterHash === hash ? { ...report, reporterHash: newMemberToken() } : report,
  );
}

// Called only inside the serialized catalog queue, after durable profile revocation.
export async function eraseCommunityRecords(
  storage: CommunityBackend,
  records: CommunityRecord[],
  profileId: string,
  now: number,
  guard: CommunityProfileGuard,
) {
  if (!validProfileId(profileId) || (await guard(profileId)) !== 'erased')
    throw Error('Profile erasure is not authorized.');
  const own = records.filter((record) => record.ownerId === profileId);
  const sanitized = await Promise.all(
    records.map(async (record) =>
      record.ownerId === profileId
        ? { ...record, state: 'withdrawn' as const, reports: [] }
        : { ...record, reports: await anonymizeReports(record, profileId) },
    ),
  );
  const actor = await hashMemberToken(COMMUNITY_REPORT_ADMISSION_KEY + ':' + profileId);
  const value = (await storage.get([COMMUNITY_REPORT_ADMISSION_KEY])).get(COMMUNITY_REPORT_ADMISSION_KEY);
  const { active } = expireCommunityReportAdmission(value, now);
  const remaining = active.filter((entry) => entry.actor !== actor);
  const staged = decodeCommunityIndex(stampRetired(sanitized, now));
  if (own.length) await scheduleCommunityCleanup(storage, now + 60_000, now);
  // Hide owned records before deleting their blobs; a failed second write
  // leaves a terminal indexed record that can be safely retried.
  await storage.put({
    [COMMUNITY_INDEX]: staged,
    [COMMUNITY_REPORT_ADMISSION_KEY]: remaining,
  });
  if (own.length) {
    await storage.delete(own.map((record) => communityRevisionKey(record.summary.listingId)));
    await storage.put({ [COMMUNITY_INDEX]: staged.filter((record) => record.ownerId !== profileId) });
  }
  if (!remaining.length) await storage.delete([COMMUNITY_REPORT_ADMISSION_KEY]);
}
