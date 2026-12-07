import type { RoomStorage } from './machine-room-storage.ts';
import type { ProfileSessions } from './machine-profile-sessions.ts';
import { PROFILE_ERASURE_KEY, profileErased } from './machine-profile-erasure-marker.ts';

const RETRY_MS = 60_000;
const DELETE_BATCH = 128;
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
  ) {}

  async begin(token: unknown) {
    if (!(await this.sessions.authenticate(token))) return false;
    // A durable alarm covers interruption between revocation and physical deletion.
    await this.storage.setAlarm(this.now() + RETRY_MS);
    await this.storage.put({ [PROFILE_ERASURE_KEY]: true });
    await this.cleanup();
    return true;
  }

  async cleanup() {
    if (!(await profileErased(this.storage))) return;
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
