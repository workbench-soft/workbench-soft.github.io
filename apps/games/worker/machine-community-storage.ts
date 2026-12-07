import { RoomQueue } from './machine-room-queue.ts';
import { eraseCommunityRecords } from './machine-community-erasure.ts';
import type { CommunityProfileGuard } from './machine-community-profile-guard.ts';
import { COMMUNITY_INDEX, decodeCommunityIndex, type CommunityRecord } from './machine-community-record.ts';
import {
  COMMUNITY_REPORT_ADMISSION_KEY,
  expireCommunityReportAdmission,
} from './machine-community-report-admission.ts';
import {
  cleanReportAdmissions,
  cleanRetired,
  retirementDeadline,
  scheduleCommunityCleanup,
  stampRetired,
  type CommunityBackend,
} from './machine-community-retention.ts';

// Serialize catalog transitions, physical cleanup and immutable snapshot writes.
export class CommunityStorage {
  private readonly queue = new RoomQueue();
  constructor(
    private readonly storage: CommunityBackend,
    private readonly now = Date.now,
  ) {}

  private async load() {
    const records = decodeCommunityIndex((await this.storage.get([COMMUNITY_INDEX])).get(COMMUNITY_INDEX));
    return cleanRetired(this.storage, records, this.now());
  }

  run<T>(operation: (records: CommunityRecord[]) => Promise<T>): Promise<T> {
    return this.queue.run(async () => operation(await this.load()));
  }

  async save(records: CommunityRecord[], extra: Record<string, unknown> = {}) {
    const now = this.now();
    const stamped = decodeCommunityIndex(stampRetired(records, now));
    await scheduleCommunityCleanup(this.storage, retirementDeadline(stamped), now);
    if (Object.hasOwn(extra, COMMUNITY_REPORT_ADMISSION_KEY)) {
      const { next } = expireCommunityReportAdmission(extra[COMMUNITY_REPORT_ADMISSION_KEY], now);
      // Do not change the admission ledger supplied by the report transaction.
      const deadline = next ?? now + 1;
      await scheduleCommunityCleanup(this.storage, deadline, now);
    }
    await this.storage.put({ ...extra, [COMMUNITY_INDEX]: stamped });
  }

  eraseProfile(profileId: string, guard: CommunityProfileGuard) {
    return this.run((records) => eraseCommunityRecords(this.storage, records, profileId, this.now(), guard));
  }

  alarm() {
    return this.queue.run(async () => {
      await this.load();
      await cleanReportAdmissions(this.storage, this.now());
    });
  }

  async snapshot(key: string) {
    return (await this.storage.get([key])).get(key);
  }
}
