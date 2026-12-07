import type { RoomStorage } from './machine-room-storage.ts';
import type { ProfileSessions } from './machine-profile-sessions.ts';
import { validProfileId } from './machine-profile-credential.ts';
import { PROFILE_ERASURE_KEY, profileErased } from './machine-profile-erasure-marker.ts';
import { RoomQueue } from './machine-room-queue.ts';

const RETRY_MS = 60_000;
export const PROFILE_DELETE_BATCH = 128;
export const COMMUNITY_ERASURE_PENDING = 'profile-community-erasure-pending-v1';
export const ROOM_ERASURE_PENDING = 'profile-room-erasure-pending-v1';
type ErasureStorage = RoomStorage & {
  list(options: { limit: number }): Promise<Map<string, unknown>>;
  delete(keys: string[]): Promise<number>;
  setAlarm(when: number): Promise<void>;
};

// Revoke under the authoritative profile queue; cleanup outside it so an
// in-flight room link can finish authorization without a circular wait.
export class ProfileErasure {
  private readonly cleanupQueue = new RoomQueue();

  constructor(
    private readonly storage: ErasureStorage,
    private readonly sessions: ProfileSessions,
    private readonly now = Date.now,
    private readonly eraseCommunity?: (profileId: string) => Promise<void>,
    private readonly eraseRooms?: (profileId: string) => Promise<boolean>,
  ) {}

  async revoke(token: unknown, profileId?: string) {
    if ((this.eraseCommunity || this.eraseRooms) && !validProfileId(profileId))
      throw Error('Missing erasure profile identity.');
    if (!(await this.sessions.authenticate(token))) return false;
    // A durable alarm covers interruption between revocation and physical deletion.
    await this.storage.setAlarm(this.now() + RETRY_MS);
    await this.storage.put({
      [PROFILE_ERASURE_KEY]: true,
      ...(this.eraseCommunity ? { [COMMUNITY_ERASURE_PENDING]: profileId } : {}),
      ...(this.eraseRooms ? { [ROOM_ERASURE_PENDING]: profileId } : {}),
    });
    return true;
  }

  // Convenience for isolated callers that do not hold the profile queue.
  async begin(token: unknown, profileId?: string) {
    if (!(await this.revoke(token, profileId))) return false;
    await this.cleanup();
    return true;
  }

  cleanup() {
    return this.cleanupQueue.run(() => this.purge());
  }

  private async purge() {
    if (!(await profileErased(this.storage))) return;
    const pending = (await this.storage.get([COMMUNITY_ERASURE_PENDING])).get(COMMUNITY_ERASURE_PENDING);
    if (pending !== undefined) {
      if (!validProfileId(pending) || !this.eraseCommunity) throw Error('Community erasure requires recovery.');
      await this.storage.setAlarm(this.now() + RETRY_MS);
      await this.eraseCommunity(pending);
      await this.storage.delete([COMMUNITY_ERASURE_PENDING]);
    }
    const rooms = (await this.storage.get([ROOM_ERASURE_PENDING])).get(ROOM_ERASURE_PENDING);
    if (rooms !== undefined) {
      if (!validProfileId(rooms) || !this.eraseRooms) throw Error('Workshop erasure requires recovery.');
      await this.storage.setAlarm(this.now() + RETRY_MS);
      if (!(await this.eraseRooms(rooms))) return;
      await this.storage.delete([ROOM_ERASURE_PENDING]);
    }
    // Enumerate only this isolated ordinary profile namespace. This also
    // removes unindexed references and old schema keys, not just known keys.
    // Reserve one extra result for the permanent revocation marker. Each
    // alarm performs at most one bounded scan and one bounded deletion.
    const page = await this.storage.list({ limit: PROFILE_DELETE_BATCH + 1 });
    const keys = [...page.keys()].filter((key) => key !== PROFILE_ERASURE_KEY).slice(0, PROFILE_DELETE_BATCH);
    if (!keys.length) return;
    await this.storage.setAlarm(this.now() + RETRY_MS);
    await this.storage.delete(keys);
  }
}
