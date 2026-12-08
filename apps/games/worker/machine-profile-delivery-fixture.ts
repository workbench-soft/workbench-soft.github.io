import { TranslationStorage } from './machine-translate-fixture.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { linkProfile, profileCreditWrites } from './machine-profile-delivery-record.ts';
import { creditKey } from './machine-personal-credit.ts';
import type { VerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';

export const ACTOR = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
export const PROFILE = 'b'.repeat(32);

export class DeliveryStorage extends TranslationStorage {
  alarmAt: number | null = null;
  async list(options: { prefix: string; limit: number }) {
    return new Map([...this.values].filter(([key]) => key.startsWith(options.prefix)).slice(0, options.limit));
  }
  async getAlarm() {
    return this.alarmAt;
  }
  async setAlarm(when: number) {
    this.alarmAt = when;
  }
}

export function earned(levels: number[]): VerifiedCredits {
  return { schemaVersion: 1, catalogVersion: 1, completed: levels };
}

export async function deliveryFixture() {
  const storage = new DeliveryStorage();
  const queue = new RoomQueue();
  await linkProfile(storage, ACTOR, PROFILE);
  const award = (levels: number[]) =>
    queue.run(async () => {
      const credits = { [creditKey(ACTOR)]: earned(levels) };
      await storage.put({ ...credits, ...(await profileCreditWrites(storage, credits)) });
    });
  return { storage, queue, award };
}
