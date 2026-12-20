import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { REPLAY_ENGINE } from './machine-checkpoint.ts';
import { SPATIAL_ENGINE } from './spatial/rapier-load.ts';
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

  it('distinguishes spatial solver upgrades without rewriting earned credit', async () => {
    const index = AUTHORED.findIndex(({ level }) => level.space === 'spatial');
    expect(index).toBeGreaterThanOrEqual(0);
    const id = authoredId(index);
    const identity = (await currentMissionProgressIdentity(id))!;
    expect(identity.solverVersion).toBe(SPATIAL_ENGINE);
    expect(decodeMissionProgressIdentity(identity)).toEqual(identity);
    expect(await missionProgressCompatibility(id, identity)).toBe('current');
    const oldSolver = { ...identity, solverVersion: REPLAY_ENGINE };
    expect(await missionProgressCompatibility(id, oldSolver)).toBe('historical');
    expect(await missionProgressCompatibility(id, undefined)).toBe('legacy');
    expect(decodeMissionProgressIdentity({ ...identity, solverVersion: 'kinetic-rapier3d-unknown' })).toBeDefined();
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
