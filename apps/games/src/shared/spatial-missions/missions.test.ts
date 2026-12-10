import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from '../machine-authored.ts';
import type { CuratedMission } from '../machine-curated-types.ts';
import { resolveTerrain } from '../machine-terrain-resolve.ts';
import { verifyReference } from '../machine-reference-verification.ts';
import type { Part } from '../machine.ts';
import { spatialFinal } from './final-hints.ts';
import { pose, rampPose } from './geometry.ts';
import { SPATIAL_MISSIONS } from './missions.ts';

const idOf = (mission: CuratedMission) => authoredId(AUTHORED.findIndex(({ level }) => level === mission.level));
const withSolution = (mission: CuratedMission, solution: Part[]) => ({ ...structuredClone(mission), solution });

// 'refused' means the server rejected the placement before the run.
async function outcome(mission: CuratedMission, solution: Part[]) {
  try {
    return (await verifyReference(idOf(mission), withSolution(mission, solution))).won ? 'won' : 'lost';
  } catch {
    return 'refused';
  }
}

describe('S3D07 chapter 12, Into the Depth', () => {
  it('appends six spatial chapter 12 missions after every earlier ID', () => {
    const ids = SPATIAL_MISSIONS.map(idOf);
    // Published at -357 to -362; later families append after them.
    expect(ids).toEqual([-357, -358, -359, -360, -361, -362]);
    for (const { metadata, level } of SPATIAL_MISSIONS) {
      expect([metadata.chapter, level.space, level.goals[0].z === undefined]).toEqual([12, 'spatial', false]);
    }
  });

  describe.each(SPATIAL_MISSIONS.map((mission) => [mission.level.title, mission] as const))('%s', (_title, mission) => {
    const goal = mission.level.goals[0];
    const ramps = mission.solution;
    const without = ramps.map((part) => ramps.filter((item) => item !== part));
    const onCup = ramps.map((part) =>
      ramps.map((item) => (item === part ? { ...part, x: goal.x, y: goal.y - 30, z: goal.z } : item)),
    );
    const nudged = ramps.flatMap((part) =>
      (['x', 'y', 'z'] as const).flatMap((key) =>
        [4, -4].map((delta) =>
          ramps.map((item) => (item === part ? { ...part, [key]: (part[key] ?? 0) + delta } : item)),
        ),
      ),
    );

    it('wins with the reference and loses with an empty board', async () => {
      expect(await outcome(mission, ramps)).toBe('won');
      expect(await outcome(mission, [])).not.toBe('won');
    });

    it('loses with any ramp missing or dropped over the cup', async () => {
      for (const solution of [...without, ...onCup]) expect(await outcome(mission, solution)).not.toBe('won');
    });

    it('still wins with each ramp nudged 4 px along x, y or z', async () => {
      for (const solution of nudged) expect(await outcome(mission, solution)).toBe('won');
    });

    it('names every ramp in the inspector terms of the construction hint', () => {
      expect(spatialFinal(ramps.map(rampPose))[0]).toBe(mission.metadata.hints[2]);
      expect(mission.metadata.hints[2].match(/Set a ramp/g)).toHaveLength(ramps.length);
    });
  });

  it('loses the fork when the ramp turns toward the near lane', async () => {
    const fork = SPATIAL_MISSIONS[2];
    const [ramp] = fork.solution;
    expect(await outcome(fork, [{ ...ramp, z: -(ramp.z ?? 0), q: pose(-Math.PI / 6, Math.PI / 12) }])).toBe('lost');
  });

  it('walls the cup in depth, so a ball beside it in z misses', () => {
    const cup = resolveTerrain(SPATIAL_MISSIONS[5].level).terrain.filter((piece) => piece.id.startsWith('hole-'));
    expect(cup.map((piece) => [piece.id.slice(-1), piece.z])).toEqual([
      ['l', -322],
      ['r', -322],
      ['b', -322],
      ['f', -288],
      ['k', -356],
    ]);
  });
});
