import { describe, expect, it } from 'vitest';
import { readBackupFile } from './blueprint-backup-file.ts';
import { importableBackup } from '../shared/machine-blueprint-compatibility.ts';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { levelBlueprint } from '../shared/machine-levels.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { REPLAY_ENGINE } from '../shared/machine-checkpoint.ts';
import { localRunCompatibility } from './local-run-compatibility.ts';
import { AUTHORED, authoredId } from '../shared/machine-authored.ts';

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

  it('reopens a saved spatial mission with the old Planck label and keeps its provenance', async () => {
    const level = authoredId(AUTHORED.findIndex((puzzle) => puzzle.level.space === 'spatial'));
    const current = (await currentMissionProgressIdentity(level))!;
    const saved = {
      ...backup,
      level,
      design: levelBlueprint(level),
      mission: { ...current, solverVersion: REPLAY_ENGINE },
    };
    const imported = await readBackupFile(file(saved));
    expect(imported).toEqual(saved);
    expect(await localRunCompatibility(imported)).toBeUndefined();
    await expect(readBackupFile(file({ ...saved, design: { parts: [], links: [] } }))).rejects.toThrow(
      'different mission or physics version',
    );

    for (const mission of [
      { ...saved.mission, missionRevision: '0'.repeat(64) },
      { ...saved.mission, solverVersion: 'kinetic-rapier3d-old' },
    ]) {
      await expect(readBackupFile(file({ ...saved, mission }))).rejects.toThrow('different mission or physics version');
      expect(await localRunCompatibility({ ...saved, mission })).toMatch(/different mission or physics version/);
    }
  });
});
