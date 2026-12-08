import { isMissionRecord, matchesMissionValue } from '../src/shared/machine-custom-canonical.ts';
import { validToken } from './machine-member-capability.ts';

export const COMMUNITY_REPORT_ADMISSION_KEY = 'community-report-admission-v1';
export const REPORT_WINDOW_MS = 10 * 60 * 1000;
export const REPORT_PROFILE_LIMIT = 3;
export const REPORT_GLOBAL_LIMIT = 16;

type Admission = { actor: string; at: number };

function decodeAdmission(value: unknown): Admission[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > REPORT_GLOBAL_LIMIT)
    throw Error('Invalid community report admission record.');
  let previous = 0;
  const admissions: Admission[] = [];
  for (const entry of value) {
    if (
      !isMissionRecord(entry) ||
      !validToken(entry.actor) ||
      typeof entry.at !== 'number' ||
      !Number.isSafeInteger(entry.at) ||
      entry.at < previous
    )
      throw Error('Invalid community report admission record.');
    const admission = { actor: entry.actor, at: entry.at };
    if (!matchesMissionValue(entry, admission)) throw Error('Invalid community report admission record.');
    admissions.push(admission);
    previous = admission.at;
  }
  return admissions;
}

// Compute the next ledger without mutating storage. The caller commits it
// atomically with the report, so failures cannot consume quota or hide a listing.
export function admitCommunityReport(value: unknown, actor: string, now: number): Admission[] | undefined {
  if (!validToken(actor) || !Number.isSafeInteger(now) || now < 0)
    throw Error('Invalid community report admission request.');
  const records = decodeAdmission(value);
  // Fail closed during a backwards clock jump rather than resetting quotas.
  if ((records.at(-1)?.at ?? 0) > now) return;
  const active = records.filter((entry) => now - entry.at < REPORT_WINDOW_MS);
  if (
    active.length >= REPORT_GLOBAL_LIMIT ||
    active.filter((entry) => entry.actor === actor).length >= REPORT_PROFILE_LIMIT
  )
    return;
  return [...active, { actor, at: now }];
}

// The alarm only removes expired admissions, never resets a live quota.
export function expireCommunityReportAdmission(value: unknown, now: number) {
  const records = decodeAdmission(value);
  const active = records.filter((entry) => now - entry.at < REPORT_WINDOW_MS);
  return {
    active,
    changed: active.length !== records.length,
    next: active.length ? active[0].at + REPORT_WINDOW_MS : undefined,
  };
}
