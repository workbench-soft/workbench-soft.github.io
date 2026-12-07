import { describe, expect, it } from 'vitest';
import { CommunityReview } from './machine-community-review.ts';
import { CommunityStorage } from './machine-community-storage.ts';
import { CommunityCatalog } from './machine-community-catalog.ts';
import { PublicationMemory } from './machine-custom-publication-fixture.ts';
import { communitySummary } from '../src/shared/machine-community-summary.ts';
import { customAttemptFixture } from '../src/kinetic/custom-attempt-fixture.ts';
import {
  COMMUNITY_REPORT_ADMISSION_KEY,
  REPORT_WINDOW_MS,
  REPORT_GLOBAL_LIMIT,
} from './machine-community-report-admission.ts';

const reporter = 'a'.repeat(32);
const now = 1000;
const owner = 'b'.repeat(32);

async function fixture(count = 4) {
  const memory = new PublicationMemory();
  const storage = new CommunityStorage(memory);
  const records = Array.from({ length: count }, (_, i) => {
    const id = (i + 1).toString(16).padStart(64, '0');
    return {
      ownerId: owner,
      summary: communitySummary(id, id, customAttemptFixture()),
      state: 'approved' as const,
      reports: [],
    };
  });
  await storage.save(records);
  return { memory, review: new CommunityReview(storage), catalog: new CommunityCatalog(storage), records };
}

describe('Durable community report admission', () => {
  it('deduplicates and limits concurrent reports across listings, including after reconstruction', async () => {
    const { memory, review, catalog, records } = await fixture();
    const ids = records.map((entry) => entry.summary.listingId);
    const results = await Promise.all(ids.map((id) => review.report(reporter, id, 'other', now)));
    expect(results).toEqual(['recorded', 'recorded', 'recorded', 'capacity']);
    expect(await catalog.list()).toEqual([records[3].summary]);
    const restored = new CommunityReview(new CommunityStorage(memory));
    expect(await restored.report(reporter, ids[0], 'unsafe-text', now)).toBe('duplicate');
    expect(await restored.report(reporter, ids[3], 'other', now)).toBe('capacity');
    const ledger = memory.entries.get(COMMUNITY_REPORT_ADMISSION_KEY);
    expect(ledger).toHaveLength(3);
    expect(JSON.stringify(ledger)).not.toContain(reporter);
    expect(await restored.report(reporter, ids[3], 'other', now + REPORT_WINDOW_MS)).toBe('recorded');
    expect(memory.entries.get(COMMUNITY_REPORT_ADMISSION_KEY)).toHaveLength(1);
  });

  it('bounds catalog-wide bursts and leaves denied reports unchanged', async () => {
    const { review, records, catalog } = await fixture(3);
    const ids = records.map((entry) => entry.summary.listingId);
    for (let i = 0; i < REPORT_GLOBAL_LIMIT; i++) {
      const actor = i.toString(16).padStart(32, '0');
      expect(await review.report(actor, ids[i % 2], 'other', now)).toBe('recorded');
    }
    expect(await review.report(reporter, ids[2], 'other', now)).toBe('capacity');
    expect(await catalog.list()).toEqual([records[2].summary]);
    expect(await review.report(reporter, ids[2], 'other', now + REPORT_WINDOW_MS)).toBe('recorded');
  });

  it('commits report and quota together, and fails closed on a corrupt ledger', async () => {
    const { memory, review, catalog, records } = await fixture(1);
    const id = records[0].summary.listingId;
    memory.fail = true;
    await expect(review.report(reporter, id, 'other', now)).rejects.toThrow('Storage write failed');
    expect(memory.entries.has(COMMUNITY_REPORT_ADMISSION_KEY)).toBe(false);
    expect(await catalog.list()).toEqual([records[0].summary]);
    memory.fail = false;
    memory.entries.set(COMMUNITY_REPORT_ADMISSION_KEY, [{ actor: 'invalid', at: now }]);
    await expect(review.report(reporter, id, 'other', now)).rejects.toThrow(
      'Invalid community report admission record',
    );
    expect(await catalog.list()).toEqual([records[0].summary]);
    memory.entries.delete(COMMUNITY_REPORT_ADMISSION_KEY);
    expect(await review.report(reporter, id, 'other', now)).toBe('recorded');
    expect(await catalog.list()).toEqual([]);
  });
});
