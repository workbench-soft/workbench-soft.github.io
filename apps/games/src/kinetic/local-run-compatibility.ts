import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { missionProgressCompatibility } from '../shared/machine-mission-progress.ts';
import { forkRecord } from '../shared/machine-fork-design.ts';

export const SLOW_RUN_NOTICE =
  'Simulation paused because this device fell behind. Resume to continue from the saved tick.';

export async function localRunCompatibility(backup: BlueprintBackup) {
  if (backup.mission && (await missionProgressCompatibility(backup.level, backup.mission)) !== 'current')
    return 'This project uses a different mission or physics version. Its design is safe to export or edit; choose a current mission before running.';
  if (!forkRecord(backup))
    return 'This design does not match the mission’s fixed parts, inventory or connection rules. Export it or select a fresh mission before running.';
}
