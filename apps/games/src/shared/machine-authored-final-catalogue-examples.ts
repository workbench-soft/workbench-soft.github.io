import { PARTS, type Kind } from './machine.ts';
import { mission, part, source, type Authored } from './machine-puzzle-builder.ts';

function intercept(kind: Kind): Authored {
  const spec = PARTS[kind];
  const radius = spec.round ? spec.w / 2 : spec.h / 2;
  const target = 300 - radius - PARTS.ball.w / 2;
  const puzzle = mission(
    'Intercept with ' + spec.name.toLowerCase(),
    'Intercept the falling ball with the rotating mechanism and reach the marked receiver after contact.',
    'Place the rotating mechanism at (480, 300), below the falling ball.',
    [source(480, target - 50)],
    [
      {
        id: 'challenge-ball',
        kind: 'deliver',
        x: 480,
        y: kind === 'spinner' ? 240 : target,
        ...(kind === 'spinner' ? { tolerance: { x: 65, y: 35 } } : {}),
        viaIds: ['role-rotor'],
      },
    ],
    { [kind]: 1 },
    [part('solution-rotor', kind, 480, 300)],
  );
  puzzle.level.evidenceRoles = [{ id: 'role-rotor', kind }];
  return puzzle;
}

const carriage = mission(
  'Gravity carriage',
  'Use a vertical free carriage to catch the falling ball at the lower end of its travel.',
  'Place the carriage at (480, 300) with its slide axis pointing down.',
  [source(480, 100)],
  [
    {
      id: 'challenge-ball',
      kind: 'deliver',
      x: 480,
      y: 361,
      maxSpeed: 35,
      viaIds: ['role-carriage'],
    },
  ],
  { slideCarriage: 1 },
  [part('solution-carriage', 'slideCarriage', 480, 300, Math.PI / 2)],
);
carriage.level.evidenceRoles = [{ id: 'role-carriage', kind: 'slideCarriage' }];

export const FINAL_CATALOGUE_EXAMPLES = [
  intercept('wheel'),
  intercept('paddle'),
  intercept('reverseWheel'),
  intercept('fastWheel'),
  intercept('slowWheel'),
  intercept('reverseArm'),
  intercept('longArm'),
  intercept('spinner'),
  carriage,
];
