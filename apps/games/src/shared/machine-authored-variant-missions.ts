import { PARTS, type Kind } from './machine.ts';
import { mission, part, type Authored } from './machine-puzzle-builder.ts';

export function landing(kind: Kind): Authored {
  const name = PARTS[kind].name;
  const puzzle = mission(
    'Soft landing: ' + name,
    'Catch the falling ' + name.toLowerCase() + ' on the impact cushion and bring it to rest in the receiver.',
    'Place a cushion below the payload.',
    [part('challenge-payload', kind, 480, 100)],
    [
      {
        id: 'challenge-payload',
        kind: 'deliver',
        x: 480,
        y: 350 - (PARTS.cushion.h + PARTS[kind].h) / 2,
        maxSpeed: 35,
        viaIds: ['role-cushion'],
      },
    ],
    { cushion: 1 },
    [part('solution-cushion', 'cushion', 480, 350)],
  );
  puzzle.level.evidenceRoles = [{ id: 'role-cushion', kind: 'cushion' }];
  return puzzle;
}

export function support(kind: Kind, title: string, hint: string, offset = 0): Authored {
  const name = PARTS[kind].name;
  const puzzle = mission(
    title,
    'Catch the falling crate with the ' + name.toLowerCase() + ' and keep it inside the receiver.',
    hint,
    [part('challenge-crate', 'crate', 480 + offset, 100)],
    [
      {
        id: 'challenge-crate',
        kind: 'deliver',
        x: 480 + offset,
        y: 350 - (PARTS[kind].h + PARTS.crate.h) / 2,
        maxSpeed: 35,
        viaIds: ['role-support'],
      },
    ],
    { [kind]: 1 },
    [part('solution-support', kind, 480, 350)],
  );
  puzzle.level.evidenceRoles = [{ id: 'role-support', kind }];
  return puzzle;
}

export const VARIANT_MISSIONS = [
  landing('woodBall'),
  landing('hardwoodCube'),
  support('extendedRail', 'Reach beyond the standard rail', 'Use the long rail to reach the offset load.', 95),
  support('thinGuide', 'Thin guide landing', 'Support the crate with a narrow vertical profile.'),
  support('rubberBrake', 'Rubber brake landing', 'Use the high-grip surface to settle the falling load.'),
  support('feltBrake', 'Felt pad landing', 'Place the low-rebound pad below the crate.'),
];
