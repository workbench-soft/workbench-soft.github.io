import { describe, expect, it } from 'vitest';
import { PROFILE_DELETE_BATCH, ProfileErasure } from './machine-profile-erasure.ts';
import { PROFILE_ERASURE_KEY } from './machine-profile-erasure-marker.ts';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { PublicationMemory } from './machine-custom-publication-fixture.ts';

class BoundedMemory extends PublicationMemory {
  readonly scans: number[] = [];
  readonly removals: number[] = [];
  async list(options: { limit: number }) {
    this.scans.push(options.limit);
    return new Map([...this.entries].toSorted(([a], [b]) => a.localeCompare(b)).slice(0, options.limit));
  }
  async delete(keys: string[]) {
    this.removals.push(keys.length);
    return super.delete(keys);
  }
}

describe('Bounded profile-local erasure', () => {
  it('cleans multiple pages across alarms and restarts without losing revocation', async () => {
    const storage = new BoundedMemory();
    const sessions = new ProfileSessions(storage);
    const token = (await sessions.create())!;
    const keys = Array.from({ length: 2 * PROFILE_DELETE_BATCH + 3 }, (_, i) => 'z-legacy-' + i);
    await storage.put(Object.fromEntries(keys.map((key) => [key, 'private'])));
    const erasure = new ProfileErasure(storage, sessions);
    expect(await erasure.begin(token)).toBe(true);
    expect(storage.removals).toEqual([PROFILE_DELETE_BATCH]);
    expect(storage.entries.get(PROFILE_ERASURE_KEY)).toBe(true);
    expect(await sessions.authenticate(token)).toBe(false);
    expect(storage.alarmAt).not.toBeNull();

    const restarted = new ProfileErasure(storage, new ProfileSessions(storage));
    storage.failDelete = true;
    await expect(restarted.cleanup()).rejects.toThrow('Storage delete failed');
    expect(storage.entries.get(PROFILE_ERASURE_KEY)).toBe(true);
    storage.failDelete = false;
    await restarted.cleanup();
    expect(storage.entries.size).toBe(5);
    await restarted.cleanup();
    expect([...storage.entries]).toEqual([[PROFILE_ERASURE_KEY, true]]);
    await restarted.cleanup();
    expect(storage.scans).toEqual(Array<number>(5).fill(PROFILE_DELETE_BATCH + 1));
    expect(storage.removals).toEqual([PROFILE_DELETE_BATCH, PROFILE_DELETE_BATCH, PROFILE_DELETE_BATCH, 4]);
    expect(await sessions.create()).toBeUndefined();
  });
});
