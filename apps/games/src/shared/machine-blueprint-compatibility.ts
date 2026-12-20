import { decodeBackup, type BlueprintBackup } from './machine-blueprint-backup.ts';
import { currentMissionProgressIdentity, decodeMissionProgressIdentity } from './machine-mission-progress.ts';
import { spaceOf } from './machine-space.ts';
import { SPATIAL_ENGINE } from './spatial/rapier-load.ts';

export async function matchesBlueprintMission(backup: BlueprintBackup): Promise<boolean> {
  if (backup.mission === undefined) return true;
  const saved = decodeMissionProgressIdentity(backup.mission);
  if (!saved || saved.missionId !== backup.level) return false;
  const current = await currentMissionProgressIdentity(backup.level);
  if (!current || current.missionRevision !== saved.missionRevision) return false;
  if (current.solverVersion === saved.solverVersion) return true;

  // Older spatial blueprints carried a Planck label even though their runs used Rapier.
  // This exception opens the design only. Run checkpoints and earned credit validate separately.
  return (
    spaceOf(backup.design) === 'spatial' &&
    current.solverVersion === SPATIAL_ENGINE &&
    saved.solverVersion.startsWith('kinetic-planck-')
  );
}

// Import is explicit; an older stored backup remains readable and exportable.
export async function importableBackup(value: BlueprintBackup): Promise<BlueprintBackup> {
  const backup = decodeBackup(value);
  if (!(await matchesBlueprintMission(backup))) {
    throw Error(
      'This blueprint uses a different mission or physics version. Keep the file and use its matching Kinetic version to recover it.',
    );
  }
  return backup;
}
