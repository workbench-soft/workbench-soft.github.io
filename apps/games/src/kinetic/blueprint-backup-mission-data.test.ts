import { afterEach, describe, expect, it, vi } from 'vitest';
import { readBackupFile } from './blueprint-backup-file.ts';
import { loadMissionData } from './mission-data.ts';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { levelBlueprint } from '../shared/machine-levels.ts';

vi.mock('./mission-data.ts', () => ({ loadMissionData: vi.fn<typeof loadMissionData>() }));

const file = (value: unknown) => new File([JSON.stringify(value)], 'blueprint.kinetic.json');
const backup = {
  schemaVersion: 1,
  catalogVersion: 1,
  name: 'Project',
  savedAt: 1,
  level: 0,
  design: levelBlueprint(0),
};
const versioned = async () => ({ ...backup, mission: await currentMissionProgressIdentity(backup.level) });

afterEach(() => vi.resetAllMocks());

describe('mission data for blueprint imports', () => {
  it('waits for deferred mission data before accepting a versioned blueprint', async () => {
    const catalogue = Promise.withResolvers<void>();
    vi.mocked(loadMissionData).mockReturnValue(catalogue.promise);
    const saved = await versioned();
    const settled = vi.fn<(value: BlueprintBackup) => void>();
    const imported = readBackupFile(file(saved)).then(settled);
    await vi.waitFor(() => expect(loadMissionData).toHaveBeenCalledOnce());
    expect(settled).not.toHaveBeenCalled();
    catalogue.resolve();
    await imported;
    expect(settled).toHaveBeenCalledWith(saved);
  });

  it('imports a blueprint without version metadata while mission data is unavailable', async () => {
    vi.mocked(loadMissionData).mockRejectedValue(Error('offline'));
    expect(await readBackupFile(file(backup))).toEqual(backup);
    expect(loadMissionData).not.toHaveBeenCalled();
  });

  it('reports a read failure and retries when the player selects the file again', async () => {
    vi.mocked(loadMissionData).mockRejectedValueOnce(Error('offline')).mockResolvedValueOnce(undefined);
    const saved = await versioned();
    await expect(readBackupFile(file(saved))).rejects.toThrow('Could not read the blueprint.');
    expect(await readBackupFile(file(saved))).toEqual(saved);
  });
});
