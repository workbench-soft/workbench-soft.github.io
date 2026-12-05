import { decodeBackup, type BlueprintBackup } from './machine-blueprint-backup.ts';
import { missionProgressCompatibility } from './machine-mission-progress.ts';

// Import is explicit; an older stored backup remains readable and exportable.
export async function importableBackup(value: BlueprintBackup): Promise<BlueprintBackup> {
  const backup = decodeBackup(value);
  if (backup.mission && (await missionProgressCompatibility(backup.level, backup.mission)) !== 'current') {
    throw Error(
      'This blueprint uses a different mission or physics version. Keep the file and use its matching Kinetic version to recover it.',
    );
  }
  return backup;
}
