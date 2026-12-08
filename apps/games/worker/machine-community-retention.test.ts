import { describe, expect, it } from 'vitest';
import { CommunityStorage } from './machine-community-storage.ts';
import { CommunityReview } from './machine-community-review.ts';
import { CommunityCatalog } from './machine-community-catalog.ts';
import { COMMUNITY_INDEX, communityRevisionKey } from './machine-community-record.ts';
import { COMMUNITY_TERMINAL_RETENTION_MS as RETENTION } from '../src/shared/machine-community-rules.ts';
import { CustomPublicationStore } from './machine-custom-publication-store.ts';
import { PublicationMemory, publicationFixture } from './machine-custom-publication-fixture.ts';

const owner = 'a'.repeat(32);
const start = 1_000_000;

async function fixture() {
  const memory = new PublicationMemory();
  const privateStore = new CustomPublicationStore(new PublicationMemory());
  const saved = await privateStore.submit(publicationFixture());
  if (saved.kind !== 'stored') throw Error('Expected verified revision');
  let now = start;
  const clock = () => now;
  const storage = new CommunityStorage(memory, clock);
  const review = new CommunityReview(storage);
  const { listingId } = await review.submit(owner, saved.revision.revisionId, privateStore);
  return {
    memory,
    privateStore,
    revision: saved.revision,
    storage,
    review,
    listingId,
    clock,
    advance: (time: number) => {
      now = time;
    },
  };
}

describe('Community retirement retention', () => {
  it('removes the retired community snapshot after 30 days, not the private revision', async () => {
    const { memory, privateStore, revision, review, listingId, clock, advance } = await fixture();
    expect(await review.decide(listingId, 'approved', 0, 'pending')).toBe(true);
    expect(await review.withdraw(owner, listingId)).toBe(true);
    expect(memory.alarmAt).toBe(start + RETENTION);
    advance(start + RETENTION - 1);
    expect(await review.withdraw(owner, listingId)).toBe(true);
    expect(memory.alarmAt).toBe(start + RETENTION);
    const restored = new CommunityStorage(memory, clock);
    expect(await new CommunityCatalog(restored).read(listingId)).toBeUndefined();
    expect(memory.entries.has(communityRevisionKey(listingId))).toBe(true);
    advance(start + RETENTION);
    memory.alarmAt = null;
    await restored.alarm();
    expect(memory.entries.has(communityRevisionKey(listingId))).toBe(false);
    expect(await new CommunityCatalog(restored).ownerListings(owner)).toEqual([]);
    expect(await privateStore.read(revision.revisionId)).toEqual(revision);
    const resubmitted = await new CommunityReview(restored).submit(owner, revision.revisionId, privateStore);
    expect(resubmitted.state).toBe('pending');
    expect(resubmitted.listingId).not.toBe(listingId);
    expect(await new CommunityCatalog(restored).list()).toEqual([]);
    expect(await new CommunityCatalog(restored).read(listingId)).toBeUndefined();
  });

  it('keeps terminal metadata for retry if deleting or updating storage fails', async () => {
    const { memory, storage, review, listingId, advance } = await fixture();
    await review.decide(listingId, 'rejected', 0, 'pending');
    advance(start + RETENTION);
    memory.failDelete = true;
    await expect(storage.alarm()).rejects.toThrow('Storage delete failed');
    expect(memory.entries.has(communityRevisionKey(listingId))).toBe(true);
    memory.failDelete = false;
    memory.fail = true;
    await expect(storage.alarm()).rejects.toThrow('Storage write failed');
    expect(memory.entries.has(communityRevisionKey(listingId))).toBe(false);
    expect(memory.entries.get(COMMUNITY_INDEX)).toHaveLength(1);
    memory.fail = false;
    await storage.alarm();
    expect(memory.entries.get(COMMUNITY_INDEX)).toEqual([]);
  });

  it('stamps legacy terminal records once and preserves active listings', async () => {
    const { memory, storage, review, listingId, advance } = await fixture();
    await review.withdraw(owner, listingId);
    const records = await storage.run(async (items) => items);
    const { retiredAt: _retiredAt, ...legacy } = records[0];
    const active = {
      ...legacy,
      state: 'pending',
      summary: { ...legacy.summary, listingId: 'b'.repeat(64), revisionId: 'c'.repeat(64) },
    };
    await memory.put({ [COMMUNITY_INDEX]: [legacy, active] });
    advance(start + 100);
    await storage.alarm();
    expect(memory.entries.get(COMMUNITY_INDEX)).toMatchObject([{ retiredAt: start + 100 }, { state: 'pending' }]);
    advance(start + 100 + RETENTION);
    await storage.alarm();
    expect(memory.entries.get(COMMUNITY_INDEX)).toEqual([active]);
  });
});
