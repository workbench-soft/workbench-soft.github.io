import { isMissionRecord, matchesMissionValue } from '../src/shared/machine-custom-canonical.ts';
import { decodeCommunitySummary, type CommunitySummary } from '../src/shared/machine-community-summary.ts';
import { isCustomRevisionId } from '../src/shared/machine-custom-revision-id.ts';
import { validProfileId } from './machine-profile-credential.ts';

export const COMMUNITY_INDEX = 'community-mission-review-v1';
export const COMMUNITY_LIMIT = 64;
export const COMMUNITY_OWNER_LIMIT = 8;
export const COMMUNITY_REPORT_LIMIT = 16;
export const communityRevisionKey = (id: string) => 'community-mission:' + id;
export type CommunityState = 'pending' | 'approved' | 'flagged' | 'rejected' | 'withdrawn';
export type ReportReason = 'unsafe-text' | 'personal-information' | 'inappropriate-content' | 'other';
export type CommunityReport = { reporterHash: string; reason: ReportReason };
export type CommunityRecord = {
  ownerId: string;
  summary: CommunitySummary;
  state: CommunityState;
  reports: CommunityReport[];
};

export function isReportReason(value: unknown): value is ReportReason {
  return value === 'unsafe-text' || value === 'personal-information' || value === 'inappropriate-content' || value === 'other';
}

function isState(value: unknown): value is CommunityState {
  return value === 'pending' || value === 'approved' || value === 'flagged' || value === 'rejected' || value === 'withdrawn';
}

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
    !isState(value.state) ||
    !Array.isArray(value.reports) ||
    value.reports.length > COMMUNITY_REPORT_LIMIT
  )
    throw Error('Invalid community record.');
  const reports = value.reports.map(decodeReport);
  if (new Set(reports.map((report) => report.reporterHash)).size !== reports.length)
    throw Error('Duplicate community report.');
  const record = { ownerId: value.ownerId, summary: decodeCommunitySummary(value.summary), state: value.state, reports };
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
