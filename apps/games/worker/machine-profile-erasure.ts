import type { RoomStorage } from './machine-room-storage.ts';
import type { ProfileSessions } from './machine-profile-sessions.ts';
import { validProfileId } from './machine-profile-credential.ts';
import { PROFILE_ERASURE_KEY, profileErased } from './machine-profile-erasure-marker.ts';

const RETRY_MS = 60_000;
const DELETE_BATCH = 128;
export const COMMUNITY_ERASURE_PENDING = 'profile-community-erasure-pending-v1';
type ErasureStorage = RoomStorage & {
  list(): Promise<Map<string, unknown>>;
  delete(keys: string[]): Promise<number>;
  setAlarm(when: number): Promise<void>;
};

// Ordinary profile objects only, serialized by their authoritative profile queue.
// No public route calls begin until community and cross-room cleanup are wired.
export class ProfileErasure {
  constructor(
    private readonly storage: ErasureStorage,
    private readonly sessions: ProfileSessions,
    private readonly now = Date.now,
    private readonly eraseCommunity?: (profileId: string) => Promise<void>,
  ) {}

  async begin(token: unknown, profileId?: string) {
    if (this.eraseCommunity && !validProfileId(profileId)) throw Error('Missing erasure profile identity.');
    if (!(await this.sessions.authenticate(token))) return false;
    // A durable alarm covers interruption between revocation and physical deletion.
    await this.storage.setAlarm(this.now() + RETRY_MS);
    await this.storage.put({
      [PROFILE_ERASURE_KEY]: true,
      ...(this.eraseCommunity ? { [COMMUNITY_ERASURE_PENDING]: profileId } : {}),
    });
    await this.cleanup();
    return true;
  }

  async cleanup() {
    if (!(await profileErased(this.storage))) return;
    const pending = (await this.storage.get([COMMUNITY_ERASURE_PENDING])).get(COMMUNITY_ERASURE_PENDING);
    if (pending !== undefined) {
      if (!validProfileId(pending) || !this.eraseCommunity) throw Error('Community erasure requires recovery.');
      await this.storage.setAlarm(this.now() + RETRY_MS);
      await this.eraseCommunity(pending);
      await this.storage.delete([COMMUNITY_ERASURE_PENDING]);
    }
    // Enumerate only this isolated ordinary profile namespace. This also
    // removes unindexed references and old schema keys, not just known keys.
    const keys = [...(await this.storage.list()).keys()].filter((key) => key !== PROFILE_ERASURE_KEY);
    if (!keys.length) return;
    await this.storage.setAlarm(this.now() + RETRY_MS);
    for (let i = 0; i < keys.length; i += DELETE_BATCH) {
      await this.storage.delete(keys.slice(i, i + DELETE_BATCH));
    }
  }
}
