import { BACKUP_BYTES, decodeBackup, parseBackup, type BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { importableBackup } from '../shared/machine-blueprint-compatibility.ts';
import { blueprintBackupsCopy } from '../components/kinetic/blueprint-backups-copy.ts';
import { localBackupCopy } from './local-backup-copy.ts';
import { loadMissionData } from './mission-data.ts';

export async function readBackupFile(file: File) {
  if (file.size > BACKUP_BYTES) throw new Error(localBackupCopy().tooLarge);
  const backup = parseBackup(await file.text());
  if (backup.mission) {
    try {
      await loadMissionData();
    } catch (cause) {
      throw new Error(blueprintBackupsCopy().readFailed, { cause });
    }
  }
  return importableBackup(backup);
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
