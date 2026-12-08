import { describe, expect, it } from 'vitest';
import { ProfileErasure } from './machine-profile-erasure.ts';
import { PROFILE_ERASURE_KEY } from './machine-profile-erasure-marker.ts';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { ProfileProgress } from './machine-profile-progress.ts';
import { CustomPublicationStore } from './machine-custom-publication-store.ts';
import { CustomShareStore } from './machine-custom-share-store.ts';
import { internalProfileResponse, PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import { PublicationMemory, publicationFixture } from './machine-custom-publication-fixture.ts';
import { earned } from './machine-profile-delivery-fixture.ts';

class Memory extends PublicationMemory {
  async list() {
    return new Map(this.entries);
  }
}

describe('Profile-local erasure boundary', () => {
  it('revokes every capability before deletion and resumes interrupted physical cleanup', async () => {
    const storage = new Memory();
    const sessions = new ProfileSessions(storage);
    const owner = (await sessions.create())!;
    const device = (await sessions.redeem((await sessions.transfer(owner))!.secret))!;
    const transfer = (await sessions.transfer(device))!;
    const progress = new ProfileProgress(storage);
    await progress.mergeEarned(earned([3]));
    const publications = new CustomPublicationStore(storage);
    const saved = await publications.submit(publicationFixture());
    if (saved.kind !== 'stored') throw Error('Expected verified revision');
    const id = saved.revision.revisionId;
    const shares = new CustomShareStore(storage, publications);
    const share = (await shares.issue(id))!;
    await storage.put({ 'obsolete-schema-private-data': 'remove me' });
    const erasure = new ProfileErasure(storage, sessions);
    expect(await erasure.begin('f'.repeat(64))).toBe(false);
    expect(await sessions.authenticate(owner)).toBe(true);
    storage.failDelete = true;
    await expect(erasure.begin(owner)).rejects.toThrow('Storage delete failed');
    expect(storage.entries.get(PROFILE_ERASURE_KEY)).toBe(true);
    expect(storage.alarmAt).not.toBeNull();
    const restored = new ProfileSessions(storage);
    expect(await restored.authenticate(owner)).toBe(false);
    expect(await restored.authenticate(device)).toBe(false);
    expect(await restored.redeem(transfer.secret)).toBeUndefined();
    expect(await restored.create()).toBeUndefined();
    expect(await shares.read(share.token)).toBeUndefined();
    expect(await publications.list()).toEqual([]);
    expect(await publications.read(id)).toBeUndefined();
    expect(await progress.read()).toEqual(earned([]));
    await expect(publications.submit(publicationFixture())).rejects.toThrow('Profile erased');
    const credit = new Request(PROFILE_INTERNAL_ORIGIN + '/credit', {
      method: 'POST',
      body: JSON.stringify(earned([4])),
    });
    expect((await internalProfileResponse(credit, storage, restored, progress)).status).toBe(410);
    storage.failDelete = false;
    await new ProfileErasure(storage, restored).cleanup();
    expect([...storage.entries]).toEqual([[PROFILE_ERASURE_KEY, true]]);
    await new ProfileErasure(storage, restored).cleanup();
    expect(await restored.create()).toBeUndefined();
  });

  it('does not delete ordinary profiles without a committed erasure marker', async () => {
    const storage = new Memory();
    const sessions = new ProfileSessions(storage);
    const token = (await sessions.create())!;
    const erasure = new ProfileErasure(storage, sessions);
    storage.fail = true;
    await expect(erasure.begin(token)).rejects.toThrow('Storage write failed');
    storage.fail = false;
    await erasure.cleanup();
    expect(await sessions.authenticate(token)).toBe(true);
    expect(storage.entries.has(PROFILE_ERASURE_KEY)).toBe(false);
  });
});
