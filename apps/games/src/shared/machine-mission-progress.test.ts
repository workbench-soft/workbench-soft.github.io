import { describe, expect, it } from 'vitest';
import { authoredId } from './machine-authored.ts';
import {
  currentMissionProgressIdentity,
  decodeMissionProgressIdentity,
  missionProgressCompatibility,
} from './machine-mission-progress.ts';

describe('W02 authored mission progress compatibility', () => {
  it('recognizes the exact current mission and solver revision', async () => {
    const id = authoredId(0);
    const identity = (await currentMissionProgressIdentity(id))!;
    expect(decodeMissionProgressIdentity(identity)).toEqual(identity);
    expect(await missionProgressCompatibility(id, identity)).toBe('current');
  });

  it('retains old verified revisions as historical credit without claiming current verification', async () => {
    const id = authoredId(0);
    const identity = (await currentMissionProgressIdentity(id))!;
    const prior = { ...identity, missionRevision: '0'.repeat(64) };
    expect(await missionProgressCompatibility(id, prior)).toBe('historical');
    const oldSolver = { ...identity, solverVersion: 'kinetic-planck-old' };
    expect(await missionProgressCompatibility(id, oldSolver)).toBe('historical');
    expect(await missionProgressCompatibility(id, undefined)).toBe('legacy');
  });

  it('rejects malformed, mismatched and unsupported identities', async () => {
    const id = authoredId(0);
    const identity = (await currentMissionProgressIdentity(id))!;
    for (const value of [
      null,
      [],
      { ...identity, schemaVersion: 2 },
      { ...identity, missionRevision: 'bad' },
      { ...identity, solverVersion: 'unknown' },
      { ...identity, missionId: authoredId(1) },
    ]) {
      expect(await missionProgressCompatibility(id, value)).toBe('invalid');
    }
    expect(await missionProgressCompatibility(-1, undefined)).toBe('invalid');
    expect(await currentMissionProgressIdentity(-1)).toBeUndefined();
  });
});
