import { decodeVerifiedCredits, type VerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';
import { mergeVerifiedCredits } from '../src/shared/machine-verified-credit-merge.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { PROFILE_ERASURE_KEY, profileErased } from './machine-profile-erasure-marker.ts';

export const PROFILE_CREDITS_KEY = 'profile-verified-credits-v1';

// Internal adapter for a single authenticated profile namespace.
// Never expose mergeEarned to a browser-provided credit ledger.
export class ProfileProgress {
  private readonly queue = new RoomQueue();
  constructor(private readonly storage: RoomStorage) {}

  private async load() {
    const entries = await this.storage.get([PROFILE_CREDITS_KEY, PROFILE_ERASURE_KEY]);
    return decodeVerifiedCredits(entries.has(PROFILE_ERASURE_KEY) ? undefined : entries.get(PROFILE_CREDITS_KEY));
  }
  read() {
    return this.queue.run(() => this.load());
  }
  mergeEarned(earned: VerifiedCredits) {
    return this.queue.run(async () => {
      if (await profileErased(this.storage)) throw Error('Profile erased.');
      const previous = await this.load();
      const next = mergeVerifiedCredits(previous, earned);
      if (next !== previous) await this.storage.put({ [PROFILE_CREDITS_KEY]: next });
      return next;
    });
  }
}
