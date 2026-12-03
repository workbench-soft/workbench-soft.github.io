import { PARTS, type Kind } from './machine.ts';
import { mission, part, type Authored } from './machine-puzzle-builder.ts';

function platform(kind: Kind, angle = 0): Authored {
  const name = PARTS[kind].name;
  const height = angle ? PARTS[kind].w : PARTS[kind].h;
  const puzzle = mission(
    'Support the load: ' + name,
    'Catch the falling crate with the ' + name.toLowerCase() + ' and keep it inside the receiver.',
    'Place the support at (480, 350)' + (angle ? ' and rotate it by 90 degrees.' : '.'),
    [part('challenge-crate', 'crate', 480, 100)],
    [
      {
        id: 'challenge-crate',
        kind: 'deliver',
        x: 480,
        y: 350 - (height + PARTS.crate.h) / 2,
        maxSpeed: 35,
        viaIds: ['role-support'],
      },
    ],
    { [kind]: 1 },
    [part('solution-support', kind, 480, 350, angle)],
  );
  puzzle.level.evidenceRoles = [{ id: 'role-support', kind }];
  return puzzle;
}

export const SURFACE_EXAMPLES = [
  platform('rail'),
  platform('timber'),
  platform('grip'),
  platform('ice'),
  platform('shortBeam'),
  platform('wall', Math.PI / 2),
  platform('peg'),
  platform('post'),
];
