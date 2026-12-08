import { describe, expect, it } from 'vitest';
import { CommunityStorage } from './machine-community-storage.ts';
import { scheduleCommunityCleanup } from './machine-community-retention.ts';
import { CommunityReview } from './machine-community-review.ts';
import { CommunityCatalog } from './machine-community-catalog.ts';
import { PublicationMemory } from './machine-custom-publication-fixture.ts';
import { communitySummary } from '../src/shared/machine-community-summary.ts';
import { customAttemptFixture } from '../src/kinetic/custom-attempt-fixture.ts';
import { COMMUNITY_REPORT_ADMISSION_KEY, REPORT_WINDOW_MS } from './machine-community-report-admission.ts';

const owner = 'a'.repeat(32);
const actor = 'b'.repeat(32);

describe('Idle report admission expiry', () => {
  it('does not postpone an already-due cleanup alarm', async () => {
    const memory = new PublicationMemory();
    memory.alarmAt = 1000;
    await scheduleCommunityCleanup(memory, 100_000, 2000);
    expect(memory.alarmAt).toBe(1000);
  });
  it('schedules cleanup, prunes only expired admissions and keeps quarantined records hidden', async () => {
    const memory = new PublicationMemory();
    let now = 1000;
    const clock = () => now;
    const storage = new CommunityStorage(memory, clock);
    const ids = ['c'.repeat(64), 'd'.repeat(64)];
    await storage.save(
      ids.map((id) => ({
        ownerId: owner,
        summary: communitySummary(id, id, customAttemptFixture()),
        state: 'approved',
        reports: [],
      })),
    );
    const review = new CommunityReview(storage);
    expect(await review.report(actor, ids[0], 'other', now)).toBe('recorded');
    expect(memory.alarmAt).toBe(now + REPORT_WINDOW_MS);
    now += 1000;
    expect(await review.report(actor, ids[1], 'other', now)).toBe('recorded');
    now = 1000 + REPORT_WINDOW_MS;
    memory.alarmAt = null;
    const restored = new CommunityStorage(memory, clock);
    await restored.alarm();
    expect(memory.entries.get(COMMUNITY_REPORT_ADMISSION_KEY)).toMatchObject([{ at: 2000 }]);
    expect(memory.alarmAt).toBe(2000 + REPORT_WINDOW_MS);
    now = 2000 + REPORT_WINDOW_MS;
    memory.alarmAt = null;
    await restored.alarm();
    expect(memory.entries.has(COMMUNITY_REPORT_ADMISSION_KEY)).toBe(false);
    expect(await new CommunityCatalog(restored).list()).toEqual([]);
    expect(await new CommunityCatalog(restored).reviewQueue()).toMatchObject([
      { state: 'flagged', reasons: ['other'] },
      { state: 'flagged', reasons: ['other'] },
    ]);
  });
});
