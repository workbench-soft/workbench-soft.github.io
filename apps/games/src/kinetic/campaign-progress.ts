import { FIRST_CAMPAIGN } from '../shared/machine-levels.ts';
import { campaignAddress } from './campaign-navigation.ts';

const key = 'kinetic-completed';
const limit = 2000;
type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>;

export function recordCompletion(storage: StorageAccess | undefined, level: number, won: boolean): number | null {
  if (!storage) return null;
  try {
    const data: unknown = JSON.parse(storage.getItem(key) ?? '[]');
    const completed = new Set<number>(
      Array.isArray(data) ? data.filter((value): value is number => Number.isSafeInteger(value)) : [],
    );
    const address = campaignAddress(level);
    const id = address?.kind === 'training' ? address.number : level;
    if (won && (level >= FIRST_CAMPAIGN || level < -1) && !completed.has(id)) {
      completed.add(id);
      const retained = [...completed].slice(-limit);
      storage.setItem(key, JSON.stringify(retained));
      return retained.length;
    }
    return completed.size;
  } catch {
    return null;
  }
}
