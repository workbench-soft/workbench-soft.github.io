import { isMissionRecord, matchesMissionValue } from '../src/shared/machine-custom-canonical.ts';
import { decodeCommunitySummary, type CommunitySummary } from '../src/shared/machine-community-summary.ts';
import { isCustomRevisionId } from '../src/shared/machine-custom-revision-id.ts';
import { validProfileId } from './machine-profile-credential.ts';

export const COMMUNITY_INDEX = 'community-mission-review-v1';
import {
  COMMUNITY_LIMIT,
  COMMUNITY_OWNER_LIMIT,
  COMMUNITY_REPORT_LIMIT,
  COMMUNITY_TERMINAL_RETENTION_MS,
  isReportReason,
  isCommunityState,
  isTerminalCommunityState,
  type ReportReason,
  type CommunityState,
} from '../src/shared/machine-community-rules.ts';
export { COMMUNITY_LIMIT, COMMUNITY_OWNER_LIMIT, isReportReason };
export type { ReportReason, CommunityState };
export { COMMUNITY_REPORT_LIMIT };
export const communityRevisionKey = (id: string) => 'community-mission:' + id;
export type CommunityReport = { reporterHash: string; reason: ReportReason };
export type CommunityRecord = {
  ownerId: string;
  summary: CommunitySummary;
  state: CommunityState;
  reports: CommunityReport[];
  retiredAt?: number;
};

function decodeReport(value: unknown): CommunityReport {
  if (!isMissionRecord(value) || !isCustomRevisionId(value.reporterHash) || !isReportReason(value.reason))
    throw Error('Invalid community report.');
  const report = { reporterHash: value.reporterHash, reason: value.reason };
  if (!matchesMissionValue(value, report)) throw Error('Invalid community report.');
  return report;
}

function decodeRecord(value: unknown): CommunityRecord {
  if (
    !isMissionRecord(value) ||
    typeof value.ownerId !== 'string' ||
    !validProfileId(value.ownerId) ||
    !isCommunityState(value.state) ||
    !Array.isArray(value.reports) ||
    value.reports.length > COMMUNITY_REPORT_LIMIT
  )
    throw Error('Invalid community record.');
  const reports = value.reports.map(decodeReport);
  if (new Set(reports.map((report) => report.reporterHash)).size !== reports.length)
    throw Error('Duplicate community report.');
  const retiredAt = value.retiredAt;
  if (
    retiredAt !== undefined &&
    (!isTerminalCommunityState(value.state) ||
      typeof retiredAt !== 'number' ||
      !Number.isSafeInteger(retiredAt) ||
      retiredAt < 0 ||
      retiredAt > 8.64e15 - COMMUNITY_TERMINAL_RETENTION_MS)
  )
    throw Error('Invalid community retention timestamp.');
  const record = {
    ownerId: value.ownerId,
    summary: decodeCommunitySummary(value.summary),
    state: value.state,
    reports,
    ...(retiredAt !== undefined ? { retiredAt } : {}),
  };
  if (!matchesMissionValue(value, record)) throw Error('Invalid community record.');
  return record;
}

export function decodeCommunityIndex(value: unknown): CommunityRecord[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > COMMUNITY_LIMIT) throw Error('Invalid community index.');
  const records = value.map(decodeRecord);
  const listingIds = new Set<string>();
  const revisions = new Set<string>();
  const owners = new Map<string, number>();
  for (const record of records) {
    const { ownerId, summary } = record;
    const key = ownerId + ':' + summary.revisionId;
    const count = (owners.get(ownerId) ?? 0) + 1;
    if (listingIds.has(summary.listingId) || revisions.has(key) || count > COMMUNITY_OWNER_LIMIT)
      throw Error('Invalid community index.');
    listingIds.add(summary.listingId);
    revisions.add(key);
    owners.set(ownerId, count);
  }
  return records;
}
