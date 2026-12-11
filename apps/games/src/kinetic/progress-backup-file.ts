import { progressBackupCopy } from './progress-backup-copy.ts';
import {
  decodeProgressBackup,
  parseProgressBackup,
  PROGRESS_BYTES,
  type ProgressBackup,
} from './progress-backup-record.ts';

export async function readProgressBackup(file: File) {
  if (file.size > PROGRESS_BYTES) throw Error(progressBackupCopy().tooLarge);
  return parseProgressBackup(await file.text());
}

export function exportProgressBackup(value: ProgressBackup) {
  const raw = JSON.stringify(decodeProgressBackup(value), null, 2);
  parseProgressBackup(raw);
  const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'kinetic-progress.json';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
