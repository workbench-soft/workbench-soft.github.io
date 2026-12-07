import { describe, expect, it, vi } from 'vitest';
import { COMMUNITY_ERASURE_PENDING, ProfileErasure } from './machine-profile-erasure.ts';
import { PROFILE_ERASURE_KEY } from './machine-profile-erasure-marker.ts';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { PublicationMemory } from './machine-custom-publication-fixture.ts';
import { communityProfileStatus, PROFILE_COMMUNITY_STATUS } from './machine-community-profile-guard.ts';

const profileId = 'a'.repeat(32);

class Memory extends PublicationMemory {
  async list() {
    return new Map(this.entries);
  }
}

describe('Profile-to-community erasure recovery', () => {
  it('commits revocation and pending identity before cleanup, then retries after restart', async () => {
    const storage = new Memory();
    const sessions = new ProfileSessions(storage);
    const token = (await sessions.create())!;
    const check = () => communityProfileStatus(new Request(PROFILE_COMMUNITY_STATUS, { method: 'POST' }), storage);
    expect((await check()).status).toBe(204);
    const purge = vi.fn<(id: string) => Promise<void>>().mockRejectedValueOnce(Error('Catalog unavailable'));
    const erasure = new ProfileErasure(storage, sessions, Date.now, purge);
    await expect(erasure.begin(token, profileId)).rejects.toThrow('Catalog unavailable');
    expect(storage.entries.get(PROFILE_ERASURE_KEY)).toBe(true);
    expect(storage.entries.get(COMMUNITY_ERASURE_PENDING)).toBe(profileId);
    expect(storage.alarmAt).not.toBeNull();
    expect((await check()).status).toBe(410);
    expect(await sessions.authenticate(token)).toBe(false);
    purge.mockResolvedValueOnce(undefined);
    await new ProfileErasure(storage, new ProfileSessions(storage), Date.now, purge).cleanup();
    expect(purge.mock.calls).toEqual([[profileId], [profileId]]);
    expect([...storage.entries]).toEqual([[PROFILE_ERASURE_KEY, true]]);
    expect((await check()).status).toBe(410);
  });
});
