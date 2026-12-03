import { copyPart } from './machine-part-settings.ts';
import { isRoomBlueprint } from './machine-room-record.ts';
import { isLevel } from './machine-levels.ts';
import type { Blueprint } from './machine.ts';

export const BACKUP_BYTES = 256 * 1024;
export type BlueprintBackup = {
  schemaVersion: 1;
  catalogVersion: 1;
  name: string;
  savedAt: number;
  level: number;
  design: Blueprint;
};

export function decodeBackup(value: unknown): BlueprintBackup {
  if (!value || typeof value !== 'object') throw new Error('Invalid blueprint backup');
  const b = value as BlueprintBackup;
  if (
    b.schemaVersion !== 1 ||
    b.catalogVersion !== 1 ||
    typeof b.name !== 'string' ||
    !b.name.trim() ||
    b.name.length > 80 ||
    !Number.isSafeInteger(b.savedAt) ||
    b.savedAt < 0 ||
    b.savedAt > 8640000000000000 ||
    !isLevel(b.level) ||
    !isRoomBlueprint(b.design)
  ) {
    throw new Error('Invalid blueprint backup');
  }
  // Whitelist portable fields. No room credentials, receipts, live state or victory.
  const parts = b.design.parts.map(copyPart);
  const links = b.design.links.map(({ id, from, to, length, type }) => ({
    id,
    from,
    to,
    length,
    ...(type ? { type } : {}),
  }));
  return {
    schemaVersion: 1,
    catalogVersion: 1,
    name: b.name.trim(),
    savedAt: b.savedAt,
    level: b.level,
    design: { parts, links },
  };
}

export function parseBackup(raw: string) {
  if (new TextEncoder().encode(raw).length > BACKUP_BYTES) throw new Error('Blueprint file too large');
  return decodeBackup(JSON.parse(raw));
}
