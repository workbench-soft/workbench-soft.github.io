import { structure, type PartSpec } from './machine-materials.ts';
import type { RunnerProfile } from './machine-runner-profile.ts';
import { runnerCopy } from '../kinetic/runner-copy.ts';

const en = runnerCopy('en');

// A belt axle with a torque cap: its belts slip once the load needs more.
function axle(
  kind: keyof typeof en.detail,
  diameter: number,
  color: string,
  runner: RunnerProfile,
  grip: number,
): PartSpec {
  return {
    ...structure(en[kind], diameter, diameter, color, 0.9, 0.12, true),
    category: 'Power',
    transmission: 'belt',
    clutchTorque: grip,
    runner,
    detail: en.detail[kind],
  };
}

export const RUNNER_PARTS = {
  runnerWheel: {
    ...axle('runnerWheel', 94, '#e2b98a', { mode: 'runner' }, 12),
    drive: -2.6,
    driveTorque: 40,
  },
  bumpRunner: {
    ...axle('bumpRunner', 56, '#c9b1d6', { mode: 'bump', charge: 240, impulse: 0.6 }, 10),
    drive: -4,
    driveTorque: 30,
  },
  drumTreadmill: {
    ...axle('drumTreadmill', 140, '#a9c7a6', { mode: 'treadmill', grip: 40 }, 12),
    friction: 1.4,
  },
  windmill: {
    ...axle('windmill', 84, '#b6d2e6', { mode: 'windmill', torque: 0.08, top: 4 }, 8),
  },
  handCrank: {
    ...axle('handCrank', 48, '#d8b48f', { mode: 'crank' }, 20),
    drive: -3,
    driveTorque: 60,
    signal: 'manual',
  },
  beltGenerator: {
    ...axle('beltGenerator', 64, '#a8b7e4', { mode: 'generator', threshold: 1.2, load: 0.6 }, 12),
    signal: 'sensor',
    remoteSensor: true,
  },
  beltFan: {
    ...axle('beltFan', 64, '#9fd0cf', { mode: 'fan', full: 3, range: 6, strength: 80, cone: 0.6 }, 10),
  },
} as const satisfies Record<string, PartSpec>;
