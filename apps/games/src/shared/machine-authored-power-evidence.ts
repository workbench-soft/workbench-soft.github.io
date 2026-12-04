import { mission, part } from './machine-puzzle-builder.ts';
import type { EventPattern } from './machine-goal-evidence.ts';

const flow: EventPattern = {
  type: 'transmission-power',
  sourceId: 'role-drive',
  targetId: 'challenge-load',
  sourcePort: 'axle',
  targetPort: 'axle',
  minDuration: 12,
};

const puzzle = mission(
  'Power against resistance',
  'Drive the opposing motor in reverse while transferring power to it for at least 12 consecutive ticks.',
  'Mesh the high-torque motor at (480, 300) with the opposing motor and run the machine.',
  [part('challenge-load', 'gearDrive', 544, 300)],
  [
    {
      id: 'challenge-load',
      kind: 'spin',
      x: 544,
      y: 300,
      spin: -2.7,
      evidence: {
        schemaVersion: 1,
        sequence: [flow],
      },
    },
  ],
  { gearTorqueHeavy: 1 },
  [part('solution-drive', 'gearTorqueHeavy', 480, 300)],
);
puzzle.level.evidenceRoles = [{ id: 'role-drive', kind: 'gearTorqueHeavy' }];
puzzle.level.transmissions = 1;
puzzle.solutionWires = [['solution-drive', 'challenge-load']];

export const POWER_EVIDENCE_EXAMPLE = puzzle;
