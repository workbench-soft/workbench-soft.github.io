import { decodeBackup, type BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { localBackupCopy } from './local-backup-copy.ts';

export const AUTOSAVE_LIMIT = 32;
export type Autosave = { schemaVersion: 1; room: string; rev: number; backup: BlueprintBackup };

// Private designs require explicit local backup consent; do not cache them silently.
export function publicAutosaveRoom(room: unknown): room is string {
  return typeof room === 'string' && /^[a-f0-9]{24}$/.test(room);
}

export function decodeAutosave(value: unknown): Autosave {
  if (!value || typeof value !== 'object') throw new Error(localBackupCopy().invalidAutosave);
  const entry = value as Autosave;
  if (
    entry.schemaVersion !== 1 ||
    !publicAutosaveRoom(entry.room) ||
    !Number.isSafeInteger(entry.rev) ||
    entry.rev < 0
  ) {
    throw new Error(localBackupCopy().invalidAutosave);
  }
  return { schemaVersion: 1, room: entry.room, rev: entry.rev, backup: decodeBackup(entry.backup) };
}
