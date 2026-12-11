import { describe, expect, it } from 'vitest';
import { CommunityStorage } from './machine-community-storage.ts';
import { CommunityReview } from './machine-community-review.ts';
import { CommunityCatalog } from './machine-community-catalog.ts';
import { COMMUNITY_INDEX, communityRevisionKey } from './machine-community-record.ts';
import { CustomPublicationStore } from './machine-custom-publication-store.ts';
import { PublicationMemory, publicationFixture } from './machine-custom-publication-fixture.ts';

const owner = 'a'.repeat(32);
const reporter = 'b'.repeat(32);

async function fixture(title = 'Catch') {
  const privateStore = new CustomPublicationStore(new PublicationMemory());
  const saved = await privateStore.submit(publicationFixture(title));
  if (saved.kind !== 'stored') throw Error('Expected verified revision');
  const memory = new PublicationMemory();
  const storage = new CommunityStorage(memory);
  return {
    privateStore,
    revision: saved.revision,
    memory,
    review: new CommunityReview(storage),
    catalog: new CommunityCatalog(storage),
  };
}

describe('Community publication review', () => {
  it('keeps missions private until explicit approval, then quarantines and withdraws them', async () => {
    const { privateStore, revision, memory, review, catalog } = await fixture();
    expect(await catalog.list()).toEqual([]);
    const submitted = await review.submit(owner, revision.revisionId, privateStore);
    expect(submitted.state).toBe('pending');
    const id = submitted.listingId;
    expect(await review.submit(owner, revision.revisionId, privateStore)).toEqual(submitted);
    expect(await catalog.read(id)).toBeUndefined();
    expect(await catalog.list()).toEqual([]);
    expect(await catalog.reviewQueue()).toHaveLength(1);
    expect(await catalog.reviewRead(id)).toMatchObject({ revision, review: { state: 'pending', reasons: [] } });
    expect(await review.decide(id, 'approved')).toBe(true);
    const restored = new CommunityCatalog(new CommunityStorage(memory));
    expect(await restored.read(id)).toEqual(revision);
    expect(await restored.list()).toMatchObject([{ listingId: id, title: 'Catch', kinds: ['ball', 'beam'] }]);
    expect(JSON.stringify(await restored.list())).not.toContain(owner);
    expect(await review.report(reporter, id, 'unsafe-text')).toBe('recorded');
    expect(await review.report(reporter, id, 'other')).toBe('duplicate');
    expect(await review.decide(id, 'approved', 0)).toBe(false);
    expect(await review.decide(id, 'approved', 1, 'pending')).toBe(false);
    expect(await restored.list()).toEqual([]);
    expect(await restored.read(id)).toBeUndefined();
    expect(await restored.reviewQueue()).toMatchObject([{ state: 'flagged', reasons: ['unsafe-text'] }]);
    expect(JSON.stringify(memory.entries.get(COMMUNITY_INDEX))).not.toContain(reporter);
    expect(await review.decide(id, 'approved')).toBe(true);
    expect(await review.withdraw(reporter, id)).toBe(false);
    expect(await review.withdraw(owner, id)).toBe(true);
    expect(await review.decide(id, 'approved')).toBe(false);
    expect(await restored.read(id)).toBeUndefined();
    expect(await privateStore.read(revision.revisionId)).toEqual(revision);
  });

  it('rejects unsafe text and never indexes a failed storage write', async () => {
    const unsafe = await fixture('<script>bad</script>');
    await expect(unsafe.review.submit(owner, unsafe.revision.revisionId, unsafe.privateStore)).rejects.toThrow(
      'custom-error:plainText',
    );
    expect(await unsafe.catalog.list()).toEqual([]);
    const { privateStore, revision, memory, review, catalog } = await fixture();
    memory.fail = true;
    await expect(review.submit(owner, revision.revisionId, privateStore)).rejects.toThrow('Storage write failed');
    expect(await catalog.reviewQueue()).toEqual([]);
    memory.fail = false;
    const { listingId } = await review.submit(owner, revision.revisionId, privateStore);
    const snapshot = memory.entries.get(communityRevisionKey(listingId));
    memory.entries.delete(communityRevisionKey(listingId));
    await expect(review.decide(listingId, 'approved', 0, 'pending')).rejects.toThrow('Invalid custom revision');
    expect(await catalog.list()).toEqual([]);
    memory.entries.set(communityRevisionKey(listingId), snapshot);
    await review.decide(listingId, 'approved');
    memory.entries.delete(communityRevisionKey(listingId));
    await expect(catalog.read(listingId)).rejects.toThrow('Invalid custom revision');
  });
});
