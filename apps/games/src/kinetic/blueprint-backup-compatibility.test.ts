import { describe, expect, it } from 'vitest';
import { readBackupFile } from './blueprint-backup-file.ts';
import { importableBackup } from '../shared/machine-blueprint-compatibility.ts';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { levelBlueprint } from '../shared/machine-levels.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';

const backup: BlueprintBackup = {
  schemaVersion: 1,
  catalogVersion: 1,
  name: 'Mission backup',
  savedAt: 1,
  level: 0,
  design: levelBlueprint(0),
};
const file = (value: unknown) =>
  new File([JSON.stringify(value)], 'project.kinetic.json', { type: 'application/json' });

describe('blueprint import compatibility', () => {
  it('accepts current mission metadata and legacy files without adding revision claims', async () => {
    const current = { ...backup, mission: (await currentMissionProgressIdentity(0))! };
    expect(await readBackupFile(file(current))).toEqual(current);
    expect(await readBackupFile(file(backup))).toEqual(backup);
  });

  it('rejects a known different mission revision before any import can be confirmed', async () => {
    const mission = { ...(await currentMissionProgressIdentity(0))!, missionRevision: '0'.repeat(64) };
    await expect(readBackupFile(file({ ...backup, mission }))).rejects.toThrow('different mission or physics version');
  });

  it('rejects a known different solver and a mismatched mission ID', async () => {
    const mission = (await currentMissionProgressIdentity(0))!;
    await expect(
      importableBackup({ ...backup, mission: { ...mission, solverVersion: 'kinetic-planck-older' } }),
    ).rejects.toThrow('matching Kinetic version');
    await expect(readBackupFile(file({ ...backup, mission: { ...mission, missionId: 1 } }))).rejects.toThrow(
      'Invalid blueprint backup',
    );
  });
});
