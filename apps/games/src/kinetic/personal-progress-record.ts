import { FIRST_CAMPAIGN, isLevel } from '../shared/machine-levels.ts';
import { REMIX_START } from '../shared/machine-remix-builder.ts';

export type DeviceCompletion = {
  schemaVersion: 1;
  catalogVersion: 1;
  level: number;
  source: 'legacy-device' | 'observed-device' | 'room-credit';
};

export function deviceCompletion(level: number, source: DeviceCompletion['source']): DeviceCompletion {
  if (!isLevel(level) || level === -1) throw new Error('Invalid completed mission');
  return { schemaVersion: 1, catalogVersion: 1, level, source };
}

export function migrateDeviceHistory(raw: string | null): DeviceCompletion[] {
  if (raw === null) return [];
  const values: unknown = JSON.parse(raw);
  if (!Array.isArray(values) || values.length > 2000) throw new Error('Invalid legacy campaign history');
  const levels = new Set<number>();
  for (const id of values) {
    if (typeof id !== 'number' || !Number.isSafeInteger(id)) continue;
    // The legacy training counter was one-based rather than the actual level ID.
    const level = id >= 1 && id < REMIX_START ? id + FIRST_CAMPAIGN - 1 : id;
    if (id === 0 || (id > 0 && id < REMIX_START && level >= REMIX_START)) continue;
    if (isLevel(level) && level !== -1) levels.add(level);
  }
  return [...levels].map((level) => deviceCompletion(level, 'legacy-device'));
}
