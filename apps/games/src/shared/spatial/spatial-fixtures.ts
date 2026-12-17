import { bodies, type Blueprint, type Body, type Kind, type Part } from '../machine.ts';
import { normalQuat, type Quat } from '../machine-space.ts';
import { stepSpatial } from './spatial-world.ts';
import { positionHash, restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { poweredRotorFixture, POWERED_ROTOR_CHECKPOINTS } from './spatial-powered-rotor-fixture.ts';
import { transmissionFixture } from './spatial-transmission-fixture.ts';
import { clutchFixture } from './spatial-clutch-fixture.ts';
import { rockerFixture } from './spatial-rocker-fixture.ts';
import { generatorFixture } from './spatial-generator-fixture.ts';

/** Ticks where every platform must report the same position hash (1 s, 10 s, 60 s). */
export const DETERMINISM_TICKS = [60, 600, 3600] as const;
export const FIXTURE_COUNT = 20;
const MOVERS: Kind[] = ['ball', 'marble', 'domino', 'crate', 'block'];

function lcg(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

const tilt = (r: () => number): Quat => normalQuat([(r() - 0.5) * 0.6, (r() - 0.5) * 0.6, (r() - 0.5) * 0.8, 1]);

export function spatialFixture(n: number): Blueprint {
  const r = lcg(n * 7919 + 17);
  const parts: Part[] = [];
  for (let i = 0; i < 6; i++)
    parts.push({ id: `floor-${i}`, kind: 'beam', x: 200 + i * 140, y: 900, z: (i % 3) * 40 - 40, a: 0 });
  const ramps = 2 + (n % 4);
  for (let i = 0; i < ramps; i++) {
    const q = tilt(r);
    parts.push({
      id: `ramp-${i}`,
      kind: 'ramp',
      x: 220 + r() * 600,
      y: 400 + r() * 380,
      z: (r() - 0.5) * 200,
      a: 0,
      q,
    });
  }
  const movers = 4 + (n % 9);
  for (let i = 0; i < movers; i++) {
    const kind = MOVERS[(n + i) % MOVERS.length];
    parts.push({
      id: `${kind}-${i}`,
      kind,
      x: 220 + r() * 600,
      y: 80 + r() * 260,
      z: (r() - 0.5) * 160,
      a: 0,
      q: tilt(r),
    });
  }
  return { parts, links: [], space: 'spatial' };
}

export function fixtureHashes(design: Blueprint, checkpoints: readonly number[] = []): string[] {
  const live: Body[] = bodies(design);
  const hashes: string[] = [];
  for (let tick = 1; tick <= DETERMINISM_TICKS.at(-1)!; tick++) {
    stepSpatial(live, design.links);
    if (checkpoints.includes(tick)) restoreSpatialSnapshot(live, takeSpatialSnapshot(live), design.links);
    if ((DETERMINISM_TICKS as readonly number[]).includes(tick)) hashes.push(positionHash(live));
  }
  return hashes;
}

export function determinismReport(): Record<string, string[]> {
  return {
    ...Object.fromEntries(
      Array.from({ length: FIXTURE_COUNT }, (_, n) => [`fixture-${n}`, fixtureHashes(spatialFixture(n))]),
    ),
    'fixture-clock': fixtureHashes({
      space: 'spatial',
      parts: [
        { id: 'clock', kind: 'clock', x: 120, y: 120, z: 60, a: 0 },
        { id: 'belt', kind: 'switchedBelt', x: 400, y: 400, z: 60, a: 0 },
        { id: 'ball', kind: 'ball', x: 400, y: 365, z: 60, a: 0 },
      ],
      links: [{ id: 'power', from: 'clock', to: 'belt', type: 'wire', length: 0 }],
    }),
    'fixture-conveyor': fixtureHashes({
      space: 'spatial',
      parts: [
        { id: 'belt', kind: 'conveyor', x: 400, y: 400, z: 60, a: 0, q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] },
        { id: 'ball', kind: 'ball', x: 400, y: 365, z: 60, a: 0 },
      ],
      links: [],
    }),
    'fixture-powered-rotors': fixtureHashes(poweredRotorFixture, POWERED_ROTOR_CHECKPOINTS),
    'fixture-transmissions': fixtureHashes(transmissionFixture, POWERED_ROTOR_CHECKPOINTS),
    'fixture-clutches': fixtureHashes(clutchFixture('lightFrictionClutch', 'clock'), POWERED_ROTOR_CHECKPOINTS),
    'fixture-impact-panel': fixtureHashes(rockerFixture('impactPanel'), [55, 100]),
    'fixture-weighted-rocker': fixtureHashes(rockerFixture('rockerSwitch'), [55, 100]),
    'fixture-belt-generator': fixtureHashes(generatorFixture(3, 'clock'), POWERED_ROTOR_CHECKPOINTS),
  };
}
