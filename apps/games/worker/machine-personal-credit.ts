import { isCampaignMission } from '../src/shared/machine-campaign-ledger.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export const creditKey = (actor: string) => 'room-personal-credit-v1:' + actor;
const LIMIT = 2000;
type CreditLedger = { schemaVersion: 1; completed: number[] };

export function decodeCredit(value: unknown): CreditLedger {
  if (value === undefined) return { schemaVersion: 1, completed: [] };
  const v = value as CreditLedger;
  if (!v || v.schemaVersion !== 1 || !Array.isArray(v.completed) || v.completed.length > LIMIT) {
    throw new Error('Invalid personal credit ledger');
  }
  if (!v.completed.every(isCampaignMission) || new Set(v.completed).size !== v.completed.length) {
    throw new Error('Invalid personal credit ledger');
  }
  return { schemaVersion: 1, completed: [...v.completed] };
}

export async function creditWrites(storage: RoomStorage, level: number, actors: string[]) {
  const writes: Record<string, CreditLedger> = {};
  if (!isCampaignMission(level) || !actors.length) return writes;
  const keys = actors.map(creditKey);
  const stored = await storage.get(keys);
  for (const key of keys) {
    const previous = decodeCredit(stored.get(key));
    if (previous.completed.includes(level) || previous.completed.length >= LIMIT) continue;
    writes[key] = { ...previous, completed: [...previous.completed, level] };
  }
  return writes;
}
