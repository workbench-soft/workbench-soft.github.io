import { BACKUP_BYTES, decodeBackup, parseBackup, type BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { importableBackup } from '../shared/machine-blueprint-compatibility.ts';
import { localBackupCopy } from './local-backup-copy.ts';

export async function readBackupFile(file: File) {
  if (file.size > BACKUP_BYTES) throw new Error(localBackupCopy().tooLarge);
  return importableBackup(parseBackup(await file.text()));
}

export function exportBackup(value: BlueprintBackup) {
  const backup = decodeBackup(value);
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = (backup.name.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'kinetic') + '.kinetic.json';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
