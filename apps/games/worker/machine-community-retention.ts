import { COMMUNITY_TERMINAL_RETENTION_MS, isTerminalCommunityState } from '../src/shared/machine-community-rules.ts';
import { COMMUNITY_INDEX, communityRevisionKey, type CommunityRecord } from './machine-community-record.ts';
import {
  COMMUNITY_REPORT_ADMISSION_KEY,
  expireCommunityReportAdmission,
} from './machine-community-report-admission.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export type CommunityBackend = RoomStorage & {
  delete(keys: string[]): Promise<number>;
  getAlarm(): Promise<number | null>;
  setAlarm(when: number): Promise<void>;
};

export function stampRetired(records: CommunityRecord[], now: number) {
  return records.map((record) =>
    isTerminalCommunityState(record.state) && record.retiredAt === undefined ? { ...record, retiredAt: now } : record,
  );
}

export function retirementDeadline(records: CommunityRecord[]) {
  const deadlines = records.flatMap((record) =>
    record.retiredAt === undefined ? [] : [record.retiredAt + COMMUNITY_TERMINAL_RETENTION_MS],
  );
  return deadlines.length ? Math.min(...deadlines) : undefined;
}

export async function scheduleCommunityCleanup(storage: CommunityBackend, deadline: number | undefined, now: number) {
  if (deadline === undefined) return;
  const target = Math.max(deadline, now + 1);
  const alarm = await storage.getAlarm();
  // Never postpone an already-due alarm: Cloudflare clears the running alarm before its handler.
  if (alarm === null || alarm > target) await storage.setAlarm(target);
}

// Delete only terminal snapshots. If the index write fails, terminal records remain
// invisible and the same deletion is safe to retry; never orphan an unindexed blob.
export async function cleanRetired(storage: CommunityBackend, records: CommunityRecord[], now: number) {
  const stamped = stampRetired(records, now);
  const expired = stamped.filter(
    (record) => record.retiredAt !== undefined && now - record.retiredAt >= COMMUNITY_TERMINAL_RETENTION_MS,
  );
  const expiredIds = new Set(expired.map((record) => record.summary.listingId));
  const retained = stamped.filter((record) => !expiredIds.has(record.summary.listingId));
  await scheduleCommunityCleanup(storage, retirementDeadline(retained), now);
  if (expired.length) await storage.delete(expired.map((record) => communityRevisionKey(record.summary.listingId)));
  if (expired.length || stamped.some((record, index) => record !== records[index]))
    await storage.put({ [COMMUNITY_INDEX]: retained });
  return retained;
}

export async function cleanReportAdmissions(storage: CommunityBackend, now: number) {
  const value = (await storage.get([COMMUNITY_REPORT_ADMISSION_KEY])).get(COMMUNITY_REPORT_ADMISSION_KEY);
  if (value === undefined) return;
  const { active, changed, next } = expireCommunityReportAdmission(value, now);
  await scheduleCommunityCleanup(storage, next, now);
  if (!active.length) await storage.delete([COMMUNITY_REPORT_ADMISSION_KEY]);
  else if (changed) await storage.put({ [COMMUNITY_REPORT_ADMISSION_KEY]: active });
}
