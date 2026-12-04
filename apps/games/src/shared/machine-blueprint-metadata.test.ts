import { describe, expect, it } from 'vitest';
import { decodeBackup, parseBackup, type BlueprintBackup } from './machine-blueprint-backup.ts';
import { currentMissionProgressIdentity } from './machine-mission-progress.ts';
import { levelBlueprint } from './machine-levels.ts';

const projectId = '01234567-0123-4012-8012-0123456789ab';
const legacy: BlueprintBackup = {
  schemaVersion: 1,
  catalogVersion: 1,
  name: 'Portable project',
  savedAt: 1,
  level: 0,
  design: levelBlueprint(0),
};

describe('portable blueprint identity', () => {
  it('keeps legacy v1 files unchanged without assigning a current mission revision', () => {
    expect(parseBackup(JSON.stringify(legacy))).toEqual(legacy);
    expect(decodeBackup(legacy)).not.toHaveProperty('mission');
    expect(decodeBackup(legacy)).not.toHaveProperty('projectId');
  });

  it('round-trips source identity while excluding credentials and result claims', async () => {
    const mission = (await currentMissionProgressIdentity(0))!;
    const value = { ...legacy, projectId, mission };
    const decoded = decodeBackup({
      ...value,
      room: 'private room',
      token: 'secret',
      won: true,
      mission: { ...mission, token: 'secret', verified: true },
    });
    expect(decoded).toEqual(value);
    expect(parseBackup(JSON.stringify(decoded))).toEqual(value);
  });

  it.each([null, '', 'room-id', 'p-' + projectId])('rejects invalid source project identity %s', (id) => {
    expect(() => decodeBackup({ ...legacy, projectId: id })).toThrow('Invalid blueprint backup');
  });

  it('rejects malformed, mismatched and sandbox mission metadata', async () => {
    const mission = (await currentMissionProgressIdentity(0))!;
    for (const invalid of [
      null,
      {},
      { ...mission, missionId: 1 },
      { ...mission, missionRevision: 'unknown' },
      { ...mission, schemaVersion: 99 },
    ]) {
      expect(() => decodeBackup({ ...legacy, mission: invalid })).toThrow('Invalid blueprint backup');
    }
    expect(() => decodeBackup({ ...legacy, level: -1, mission })).toThrow('Invalid blueprint backup');
  });

  it('preserves valid historical provenance during decoding instead of relabeling it current', async () => {
    const current = (await currentMissionProgressIdentity(0))!;
    const mission = { ...current, missionRevision: '0'.repeat(64), solverVersion: 'kinetic-planck-legacy' };
    expect(decodeBackup({ ...legacy, mission }).mission).toEqual(mission);
  });
});
