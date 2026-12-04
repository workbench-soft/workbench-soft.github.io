import { mission, part, type Authored } from './machine-puzzle-builder.ts';

const puzzle = mission(
  'Rigid cargo lift',
  'Attach the ball rigidly to the supplied powered bracket and carry it upward without sliding.',
  'Connect the lifting bracket to the ball beside it, then run the machine.',
  [part('challenge-ball', 'ball', 480, 340), part('challenge-bracket', 'rigidLift', 430, 340, -Math.PI / 2)],
  [{ id: 'challenge-ball', kind: 'deliver', x: 480, y: 240, motion: 'up' }],
  {},
  [],
);

export const WELD_MISSION: Authored = {
  ...puzzle,
  level: { ...puzzle.level, welds: 1 },
  solutionWires: [['challenge-bracket', 'challenge-ball']],
};

const mount = mission(
  'Brace a landing platform',
  'Weld the loose crate to a bracket beside it so it supports the falling ball. Keep the bracket clear of both loads.',
  'Place the rigid mounting bracket at (430, 340), then connect it to the crate on its right.',
  [part('challenge-ball', 'ball', 480, 100), part('challenge-crate', 'crate', 480, 340)],
  [{ id: 'challenge-ball', kind: 'deliver', x: 480, y: 294, maxSpeed: 5, viaIds: ['challenge-crate'] }],
  { rigidMount: 1 },
  [part('solution-bracket', 'rigidMount', 430, 340)],
);

export const RIGID_MOUNT_MISSION: Authored = {
  ...mount,
  level: {
    ...mount.level,
    welds: 1,
    evidenceRoles: [{ id: 'role-bracket', kind: 'rigidMount' }],
    goals: [
      {
        ...mount.level.goals[0],
        evidence: {
          schemaVersion: 1,
          sequence: [{ type: 'contact', sourceId: 'challenge-crate', targetId: 'challenge-ball' }],
          forbidden: [
            { type: 'contact', sourceId: 'role-bracket', targetId: 'challenge-crate' },
            { type: 'contact', sourceId: 'role-bracket', targetId: 'challenge-ball' },
          ],
        },
      },
    ],
  },
  solutionWires: [['solution-bracket', 'challenge-crate']],
};

export const WELD_MISSIONS = [WELD_MISSION, RIGID_MOUNT_MISSION];
