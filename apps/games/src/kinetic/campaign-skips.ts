import { curatedMission } from '../shared/machine-curated-campaign.ts';

const KEY = 'kinetic-campaign-skips-v1';
export const SKIP_LIMIT = 200;

/** Curated missions the player set aside on this device. A skipped mission stays playable. */
export function readSkips(storage: Pick<Storage, 'getItem'> = localStorage): number[] {
  try {
    const value: unknown = JSON.parse(storage.getItem(KEY) ?? '[]');
    if (!Array.isArray(value)) return [];
    return value.filter((id): id is number => Number.isSafeInteger(id) && !!curatedMission(id)).slice(-SKIP_LIMIT);
  } catch {
    return [];
  }
}

function write(ids: number[], storage: Pick<Storage, 'setItem'>) {
  try {
    storage.setItem(KEY, JSON.stringify(ids.slice(-SKIP_LIMIT)));
    return true;
  } catch {
    return false;
  }
}

export function skipMission(id: number, storage: Storage = localStorage): boolean {
  if (!curatedMission(id)) return false;
  const ids = readSkips(storage).filter((entry) => entry !== id);
  const saved = write([...ids, id], storage);
  if (saved && typeof window !== 'undefined') window.dispatchEvent(new Event('kinetic-campaign-updated'));
  return saved;
}

export function unskipMission(id: number, storage: Storage = localStorage): void {
  const ids = readSkips(storage);
  if (ids.includes(id))
    write(
      ids.filter((entry) => entry !== id),
      storage,
    );
}
