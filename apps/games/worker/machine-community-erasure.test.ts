import { describe, expect, it } from 'vitest';
import { CommunityStorage } from './machine-community-storage.ts';
import { CommunityReview } from './machine-community-review.ts';
import { CommunityCatalog } from './machine-community-catalog.ts';
import { COMMUNITY_INDEX, communityRevisionKey } from './machine-community-record.ts';
import { COMMUNITY_REPORT_ADMISSION_KEY } from './machine-community-report-admission.ts';
import { hashMemberToken } from './machine-member-capability.ts';
import { CustomPublicationStore } from './machine-custom-publication-store.ts';
import { PublicationMemory, publicationFixture } from './machine-custom-publication-fixture.ts';
import type { CommunityProfileGuard } from './machine-community-profile-guard.ts';

const owner = 'a'.repeat(32);
const other = 'b'.repeat(32);
const now = 1000;

async function fixture() {
  const erased = new Set<string>();
  const guard: CommunityProfileGuard = async (id) => (erased.has(id) ? 'erased' : 'active');
  const memory = new PublicationMemory();
  const storage = new CommunityStorage(memory, () => now);
  const review = new CommunityReview(storage, guard);
  const catalog = new CommunityCatalog(storage);
  const publications = new CustomPublicationStore(new PublicationMemory());
  const saved = await publications.submit(publicationFixture());
  if (saved.kind !== 'stored') throw Error('Expected verified revision');
  const revisionId = saved.revision.revisionId;
  const own = (await review.submit(owner, revisionId, publications)).listingId;
  const unrelated = (await review.submit(other, revisionId, publications)).listingId;
  await review.decide(own, 'approved');
  await review.decide(unrelated, 'approved');
  await review.report(owner, unrelated, 'unsafe-text', now);
  await review.report(other, own, 'other', now);
  return { erased, guard, memory, storage, review, catalog, publications, revisionId, own, unrelated };
}

describe('Community profile erasure', () => {
  it('purges owned snapshots and pseudonyms, retains anonymous safety evidence and rejects delayed writes', async () => {
    const { erased, guard, memory, storage, review, catalog, publications, revisionId, own, unrelated } = await fixture();
    const reporterHash = await hashMemberToken(unrelated + ':' + owner);
    const actorHash = await hashMemberToken(COMMUNITY_REPORT_ADMISSION_KEY + ':' + owner);
    await expect(storage.eraseProfile(owner, guard)).rejects.toThrow('not authorized');
    erased.add(owner);
    memory.failDelete = true;
    await expect(storage.eraseProfile(owner, guard)).rejects.toThrow('Storage delete failed');
    expect(await catalog.read(own)).toBeUndefined();
    expect(await catalog.reviewRead(own)).toBeUndefined();
    expect(await catalog.reviewQueue()).toMatchObject([{ state: 'flagged', reasons: ['unsafe-text'] }]);
    const staged = await storage.run(async (records) => records);
    expect(staged.find((record) => record.ownerId === owner)?.state).toBe('withdrawn');
    expect(JSON.stringify(staged)).not.toContain(reporterHash);
    expect(JSON.stringify(memory.entries.get(COMMUNITY_REPORT_ADMISSION_KEY))).not.toContain(actorHash);
    await expect(review.submit(owner, revisionId, publications)).rejects.toThrow('Profile unavailable');
    expect(await review.report(owner, unrelated, 'other', now)).toBe('unavailable');
    memory.failDelete = false;
    const restored = new CommunityStorage(memory, () => now);
    await restored.eraseProfile(owner, guard);
    expect(memory.entries.has(communityRevisionKey(own))).toBe(false);
    expect(memory.entries.has(communityRevisionKey(unrelated))).toBe(true);
    expect(await new CommunityCatalog(restored).ownerListings(owner)).toEqual([]);
    const retained = memory.entries.get(COMMUNITY_INDEX);
    expect(JSON.stringify(retained)).not.toContain(owner);
    await restored.eraseProfile(owner, guard);
    expect(memory.entries.get(COMMUNITY_INDEX)).toEqual(retained);
    expect(await publications.read(revisionId)).toBeDefined();
  });
});
