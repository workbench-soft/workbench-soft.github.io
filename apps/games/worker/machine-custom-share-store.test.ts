import { describe, expect, it } from 'vitest';
import { CustomShareStore } from './machine-custom-share-store.ts';
import { CustomPublicationStore } from './machine-custom-publication-store.ts';
import { hashMemberToken } from './machine-member-capability.ts';
import { CUSTOM_SHARES_KEY, CUSTOM_SHARE_LIFETIME } from './machine-custom-share-record.ts';
import { PublicationMemory, publicationFixture } from './machine-custom-publication-fixture.ts';

async function fixture() {
  const storage = new PublicationMemory();
  const publications = new CustomPublicationStore(storage);
  const result = await publications.submit(publicationFixture());
  if (result.kind !== 'stored') throw Error('Expected stored revision');
  return { storage, publications, revision: result.revision };
}

describe('Revocable custom player capabilities', () => {
  it('is private by default and grants only the immutable solution-free revision', async () => {
    const { storage, publications, revision } = await fixture();
    const store = new CustomShareStore(storage, publications);
    expect(await store.read('a'.repeat(64), 1)).toBeUndefined();
    expect(await store.issue('b'.repeat(64), 1)).toBeUndefined();
    const share = (await store.issue(revision.revisionId, 1))!;
    expect(JSON.stringify(storage.entries.get(CUSTOM_SHARES_KEY))).not.toContain(share.token);
    const restored = new CustomShareStore(storage, new CustomPublicationStore(storage));
    expect(await restored.read(share.token, 2)).toEqual({ mode: 'player', revision });
    expect(JSON.stringify(await restored.read(share.token, 2))).not.toContain('player-0');
    expect(JSON.stringify(await restored.read(share.token, 2))).not.toContain('Private hint');
    expect(await restored.read(share.token, 1 + CUSTOM_SHARE_LIFETIME)).toBeUndefined();
  });

  it('preserves legacy player links and isolates viewer rotation and revocation', async () => {
    const { storage, publications, revision } = await fixture();
    const token = 'a'.repeat(64);
    await storage.put({
      [CUSTOM_SHARES_KEY]: [{ revisionId: revision.revisionId, hash: await hashMemberToken(token), expiresAt: 100 }],
    });
    const store = new CustomShareStore(storage, publications);
    const viewer = (await store.issue(revision.revisionId, 1, 'viewer'))!;
    expect(await store.read(token, 2)).toEqual({ mode: 'player', revision });
    expect(await store.read(viewer.token, 2)).toEqual({ mode: 'viewer', revision });
    const editor = (await store.issue(revision.revisionId, 2, 'editor'))!;
    expect(await store.read(editor.token, 2)).toEqual({ mode: 'editor', revision });
    const replacement = (await store.issue(revision.revisionId, 3, 'viewer'))!;
    expect(await store.read(viewer.token, 4)).toBeUndefined();
    expect(await store.revoke(revision.revisionId, 5, 'viewer')).toBe(true);
    expect(await store.read(replacement.token, 6)).toBeUndefined();
    expect(await store.read(token, 6)).toEqual({ mode: 'player', revision });
    expect(await store.read(editor.token, 6)).toEqual({ mode: 'editor', revision });
  });

  it('rotates and revokes capabilities without changing the verified mission', async () => {
    const { storage, publications, revision } = await fixture();
    const store = new CustomShareStore(storage, publications);
    const original = (await store.issue(revision.revisionId, 1))!;
    const replacement = (await store.issue(revision.revisionId, 2))!;
    expect(replacement.token).not.toBe(original.token);
    expect(await store.read(original.token, 3)).toBeUndefined();
    expect(await store.read(replacement.token, 3)).toEqual({ mode: 'player', revision });
    expect(await store.revoke(revision.revisionId, 4)).toBe(true);
    expect(await store.revoke(revision.revisionId, 4)).toBe(true);
    expect(await store.read(replacement.token, 5)).toBeUndefined();
    expect(await publications.read(revision.revisionId)).toEqual(revision);
  });
});
