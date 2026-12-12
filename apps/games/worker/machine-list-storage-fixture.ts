import { TranslationStorage } from './machine-translate-fixture.ts';
import type { VerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';

/** In-memory room storage with prefix listing and an alarm slot. */
export class ListStorage extends TranslationStorage {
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
