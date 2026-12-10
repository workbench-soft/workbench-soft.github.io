import { decodeProgressBackup, type ProgressBackup } from '../src/kinetic/progress-backup-record.ts';
import { mergeProgressDocuments } from '../src/kinetic/progress-sync-merge.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { profileErased } from './machine-profile-erasure-marker.ts';

export const PROFILE_PERSONAL_KEY = 'profile-personal-progress-v1';
export class ProfileErasedError extends Error {}

// One personal, unverified progress document per authenticated profile.
// It is separate from the verified room-credit ledger and never feeds it.
export class ProfilePersonal {
  private readonly queue = new RoomQueue();
  constructor(private readonly storage: RoomStorage) {}

  private async load(): Promise<ProgressBackup | undefined> {
    const value = (await this.storage.get([PROFILE_PERSONAL_KEY])).get(PROFILE_PERSONAL_KEY);
    return value === undefined ? undefined : decodeProgressBackup(value);
  }

  // Writes only when the merge changes the stored content, to spare the daily write budget.
  sync(incoming: unknown, now = Date.now()) {
    return this.queue.run(async () => {
      if (await profileErased(this.storage)) throw new ProfileErasedError('Profile erased.');
      const next = mergeProgressDocuments(await this.load(), decodeProgressBackup(incoming), now);
      if (next.changed) await this.storage.put({ [PROFILE_PERSONAL_KEY]: next.value });
      return next.value;
    });
  }
}
